import { chatSystemPrompt } from "@/lib/chat-context";
import { site } from "@/lib/site";
import { guard, json, readJson } from "@/lib/spam";
import { rateLimit, clientIp } from "@/lib/ratelimit";

export const maxDuration = 60;

const MAX_MESSAGE = 600;
const MAX_HISTORY = 12;

type Msg = { role: "user" | "assistant"; text: string };

function parseMessages(raw: unknown): Msg[] | null {
  if (!raw || typeof raw !== "object" || !Array.isArray((raw as { messages?: unknown }).messages)) return null;
  const list = (raw as { messages: unknown[] }).messages
    .filter((m): m is Msg => {
      const r = m as Msg;
      return !!r && (r.role === "user" || r.role === "assistant") && typeof r.text === "string" && r.text.trim().length > 0;
    })
    .slice(-MAX_HISTORY)
    .map((m) => ({ role: m.role, text: m.text.slice(0, m.role === "user" ? MAX_MESSAGE : 2000) }));
  if (list.length === 0 || list[list.length - 1].role !== "user") return null;
  return list;
}

export async function POST(req: Request) {
  // 15 messages per 10 minutes and 60 per day per visitor.
  const t0 = Date.now();
  const blocked = await guard(req, "chat", 15, 600);
  if (blocked) return blocked;
  const daily = await rateLimit("chat-day", clientIp(req), 60, 86_400);
  if (!daily.ok) return json({ ok: false, error: "Das Tageslimit für den Chat ist erreicht. Rufen Sie uns gern an." }, 429);

  const tGuard = Date.now() - t0;

  const key = process.env.GEMINI_API_KEY;
  if (!key) return json({ ok: false, error: `Der Chat ist gerade nicht verfügbar. Rufen Sie uns gern an: ${site.phone}` }, 503);

  let raw: unknown;
  try {
    raw = await readJson(req);
  } catch {
    return json({ ok: false, error: "Ungültige Anfrage." }, 400);
  }
  const messages = parseMessages(raw);
  if (!messages) return json({ ok: false, error: "Ungültige Anfrage." }, 400);
  const last = (raw as { messages: Msg[] }).messages.at(-1);
  if (last && typeof last.text === "string" && last.text.length > MAX_MESSAGE) {
    return json({ ok: false, error: `Bitte maximal ${MAX_MESSAGE} Zeichen pro Nachricht.` }, 400);
  }

  const tPrep = Date.now();
  const system = await chatSystemPrompt();
  const prepMs = Date.now() - tPrep;
  const contents = messages.map((m) => ({ role: m.role === "user" ? "user" : "model", parts: [{ text: m.text }] }));
  const models = [process.env.GEMINI_MODEL || "gemini-3.8-flash", process.env.GEMINI_FALLBACK_MODEL || "gemini-3.5-flash-lite"].filter(
    (m, i, all): m is string => !!m && all.indexOf(m) === i,
  );

  // One request to Gemini. Gives up if no answer has started after `headerMs`, so a slow or overloaded
  // model never keeps the visitor waiting: we move on to the next one instead.
  const call = async (model: string, thinkingLevel: "minimal" | "low", headerMs: number) => {
    const ctrl = new AbortController();
    let timer = setTimeout(() => ctrl.abort(), headerMs);
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents,
          generationConfig: {
            temperature: 0.4,
            // Thinking tokens count towards this limit, so leave room beyond the short answer.
            maxOutputTokens: 2048,
            // Short customer answers need next to no reasoning: keep it fast and cheap.
            thinkingConfig: model.startsWith("gemini-2.5") ? { thinkingBudget: 0 } : { thinkingLevel },
          },
        }),
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      timer = setTimeout(() => ctrl.abort(), 45_000); // whole answer
      return res;
    } catch (err) {
      clearTimeout(timer);
      console.error(`Gemini (${model}):`, ctrl.signal.aborted ? `no answer within ${headerMs} ms` : err);
      return null;
    }
  };

  // The fast model answers first (measured live: the bigger one often needs far longer than 6 s to start).
  // If it fails or stalls, the bigger model gets a turn, then the fast one once more.
  const fast = models[1] ?? models[0];
  const plan: { model: string; headerMs: number }[] = [
    { model: fast, headerMs: 8_000 },
    { model: models[0], headerMs: 10_000 },
    { model: fast, headerMs: 12_000 },
  ];
  const trace: string[] = [];
  const tStart = Date.now();
  let upstream: Response | null = null;
  let busy = false;
  for (const step of plan) {
    let t = Date.now();
    let res = await call(step.model, "minimal", step.headerMs);
    trace.push(`${step.model}/minimal/${res?.status ?? "timeout"}/${Date.now() - t}`);
    // A model that does not know "minimal" answers 400: ask again with "low".
    if (res && res.status === 400) {
      console.error(`Gemini (${step.model}): 400`, await res.text().catch(() => ""));
      t = Date.now();
      res = await call(step.model, "low", step.headerMs);
      trace.push(`${step.model}/low/${res?.status ?? "timeout"}/${Date.now() - t}`);
    }
    if (res?.ok && res.body) {
      upstream = res;
      break;
    }
    const status = res?.status ?? 0;
    if (res) console.error(`Gemini (${step.model}):`, status, await res.text().catch(() => ""));
    busy = !res || status === 429 || status === 503 || status >= 500;
  }
  const llmMs = Date.now() - tStart;

  if (!upstream?.body) {
    return json(
      {
        ok: false,
        error: busy
          ? `Der Assistent ist gerade ausgelastet, bitte gleich nochmal versuchen. Oder rufen Sie uns an: ${site.phone}`
          : `Der Assistent ist gerade nicht erreichbar. Rufen Sie uns gern an: ${site.phone}`,
      },
      busy ? 503 : 502,
    );
  }

  // Turn Gemini's SSE stream into a plain text stream for the browser.
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";
  const stream = upstream.body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        buffer += decoder.decode(chunk, { stream: true });
        const events = buffer.split(/\r?\n\r?\n/);
        buffer = events.pop() ?? "";
        for (const ev of events) {
          for (const line of ev.split(/\r?\n/)) {
            if (!line.startsWith("data:")) continue;
            try {
              const data = JSON.parse(line.slice(5));
              const parts = data?.candidates?.[0]?.content?.parts ?? [];
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const text = parts.filter((p: any) => !p.thought).map((p: { text?: string }) => p.text ?? "").join("");
              if (text) controller.enqueue(encoder.encode(text));
            } catch {
              /* ignore malformed chunk */
            }
          }
        }
      },
    }),
  );

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      // timing only (no secrets): helps to see where a slow answer comes from
      "Server-Timing": `guard;dur=${tGuard}, prep;dur=${prepMs}, llm;dur=${llmMs};desc="${trace.join(" ").replace(/[^\w./ -]/g, "")}"`,
    },
  });
}
