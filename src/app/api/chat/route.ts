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
  const blocked = await guard(req, "chat", 15, 600);
  if (blocked) return blocked;
  const daily = await rateLimit("chat-day", clientIp(req), 60, 86_400);
  if (!daily.ok) return json({ ok: false, error: "Das Tageslimit für den Chat ist erreicht. Rufen Sie uns gern an." }, 429);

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

  const system = await chatSystemPrompt();
  const contents = messages.map((m) => ({ role: m.role === "user" ? "user" : "model", parts: [{ text: m.text }] }));
  const models = [process.env.GEMINI_MODEL || "gemini-3.8-flash", process.env.GEMINI_FALLBACK_MODEL || "gemini-3.5-flash-lite"].filter(
    (m, i, all): m is string => !!m && all.indexOf(m) === i,
  );

  const call = (model: string) =>
    fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents,
        generationConfig: {
          temperature: 0.4,
          // Thinking tokens count towards this limit, so leave room beyond the short answer.
          maxOutputTokens: 2048,
          // Short customer answers need little reasoning: keep it fast and cheap.
          thinkingConfig: model.startsWith("gemini-2.5") ? { thinkingBudget: 0 } : { thinkingLevel: "low" },
        },
      }),
      signal: AbortSignal.timeout(45_000),
    }).catch((err) => {
      console.error(`Gemini (${model}):`, err);
      return null;
    });

  // Busy (429/503) or unreachable: retry twice with a short backoff, then try the fallback model.
  let upstream: Response | null = null;
  let busy = false;
  attempts: for (const model of models) {
    for (let attempt = 0; attempt < 3; attempt++) {
      if (attempt > 0) await new Promise((r) => setTimeout(r, attempt * 800 + Math.random() * 300));
      upstream = await call(model);
      if (upstream?.ok && upstream.body) break attempts;
      const status = upstream?.status ?? 0;
      if (upstream) console.error(`Gemini (${model}):`, status, await upstream.text().catch(() => ""));
      busy = !upstream || status === 429 || status === 503 || status >= 500;
      upstream = null;
      if (!busy) break; // e.g. 400/404: retrying the same model won't help
    }
  }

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
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}
