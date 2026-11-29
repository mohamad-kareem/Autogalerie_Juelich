import "server-only";
import { clientIp, rateLimit } from "./ratelimit";

export type ApiError = { ok: false; error: string; fields?: Record<string, string> };

export const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Honeypot + minimum fill time. Returns true if the submission looks like a bot. */
export function looksLikeBot(data: { website?: string; startedAt?: number }): boolean {
  if (data.website) return true;
  const elapsed = Date.now() - Number(data.startedAt ?? 0);
  return !Number.isFinite(elapsed) || elapsed < 3000 || elapsed > 1000 * 60 * 60 * 24;
}

export async function guard(req: Request, name: string, limit = 5, windowSec = 600): Promise<Response | null> {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) {
    return json({ ok: false, error: "Ungültige Anfrage." } satisfies ApiError, 403);
  }
  const rl = await rateLimit(name, clientIp(req), limit, windowSec);
  if (!rl.ok) {
    return Response.json(
      { ok: false, error: `Zu viele Anfragen. Bitte versuchen Sie es in ${Math.ceil(rl.retryAfter / 60)} Minuten erneut oder rufen Sie uns an.` } satisfies ApiError,
      { status: 429, headers: { "Retry-After": String(rl.retryAfter), "Cache-Control": "no-store" } },
    );
  }
  return null;
}

export async function readJson(req: Request): Promise<unknown> {
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > 64 * 1024) throw new Error("too large");
  const text = await req.text();
  if (text.length > 64 * 1024) throw new Error("too large");
  return JSON.parse(text);
}

/** "2026-12-03" + "10:00" in Europe/Berlin → "2026-12-03T10:00:00+01:00" */
export function berlinIso(date: string, time: string): string {
  const guess = new Date(`${date}T${time}:00Z`);
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Berlin", timeZoneName: "longOffset" })
    .formatToParts(guess)
    .find((p) => p.type === "timeZoneName")?.value;
  const offset = parts?.replace("GMT", "") || "+01:00";
  return `${date}T${time}:00${offset === "" ? "+00:00" : offset}`;
}
