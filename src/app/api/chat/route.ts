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

  type Level = "minimal" | "low";
  type Attempt = { res: Response | null; status: number; abort: () => void };
  const trace: string[] = [];

  // One request to Gemini. Gives up if no answer has started after `headerMs`.
  const call = async (model: string, level: Level, headerMs: number, signal: AbortSignal): Promise<Attempt> => {
    const ctrl = new AbortController();
    const abort = () => ctrl.abort();
    signal.addEventListener("abort", abort, { once: true });
    const timer = setTimeout(abort, headerMs);
    const t = Date.now();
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
            thinkingConfig: model.startsWith("gemini-2.5") ? { thinkingBudget: 0 } : { thinkingLevel: level },
          },
        }),
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      trace.push(`${model}/${level}/${res.status}/${Date.now() - t}`);
      if (res.ok && res.body) {
        signal.removeEventListener("abort", abort);
        setTimeout(abort, 45_000); // whole answer
        return { res, status: res.status, abort };
      }
      console.error(`Gemini (${model}):`, res.status, await res.text().catch(() => ""));
      return { res: null, status: res.status, abort };
    } catch (err) {
      clearTimeout(timer);
      if (!signal.aborted) {
        trace.push(`${model}/${level}/timeout/${Date.now() - t}`);
        console.error(`Gemini (${model}):`, ctrl.signal.aborted ? `no answer within ${headerMs} ms` : err);
      }
      return { res: null, status: 0, abort };
    }
  };

  // Google's time to the first word varies a lot from request to request (measured live: 1.4 s to over 8 s,
  // and the bigger model is often overloaded). So we do not wait on one slow request: the fast model starts
  // at once, a second request follows if nothing has come after 2.5 s, the bigger model after 5 s, and one more
  // fast one after 9 s. The first that answers wins; the others are cancelled.
  const fast = models[1] ?? models[0];
  const plan: { model: string; level: Level; after: number }[] = [
    { model: fast, level: "minimal", after: 0 },
    { model: fast, level: "minimal", after: 2_500 },
    { model: models[0], level: "low", after: 5_000 },
    { model: fast, level: "low", after: 9_000 },
  ];
  const tStart = Date.now();
  const stopAll = new AbortController();
  let busy = false;
  const upstream = await new Promise<Response | null>((resolve) => {
    let pending = plan.length;
    let done = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const launch = (i: number) => {
      const step = plan[i];
      void call(step.model, step.level, 14_000, stopAll.signal).then((a) => {
        if (done) {
          if (a.res) a.abort();
          return;
        }
        if (a.res) {
          done = true;
          timers.forEach(clearTimeout);
          resolve(a.res);
          stopAll.abort(); // cancels the requests that have not answered yet (the winner is detached)
          return;
        }
        busy = busy || a.status === 0 || a.status === 429 || a.status >= 500;
        pending--;
        // A failed request starts the next waiting one straight away.
        const next = plan.findIndex((_, j) => j > i && !started[j]);
        if (next !== -1) start(next);
        if (pending === 0) {
          done = true;
          resolve(null);
        }
      });
    };
    const started = plan.map(() => false);
    const start = (i: number) => {
      if (started[i] || done) return;
      started[i] = true;
      launch(i);
    };
    plan.forEach((step, i) => timers.push(setTimeout(() => start(i), step.after)));
  });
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
