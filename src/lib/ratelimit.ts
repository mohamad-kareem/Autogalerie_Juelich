import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

type Result = { ok: boolean; retryAfter: number };

const memory = new Map<string, number[]>();

function memoryLimit(key: string, limit: number, windowSec: number): Result {
  const now = Date.now();
  const hits = (memory.get(key) ?? []).filter((t) => now - t < windowSec * 1000);
  if (hits.length >= limit) {
    return { ok: false, retryAfter: Math.ceil((hits[0] + windowSec * 1000 - now) / 1000) };
  }
  hits.push(now);
  memory.set(key, hits);
  if (memory.size > 5000) memory.clear();
  return { ok: true, retryAfter: 0 };
}

const limiters = new Map<string, Ratelimit>();
function upstash(name: string, limit: number, windowSec: number): Ratelimit | null {
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) return null;
  const id = `${name}:${limit}:${windowSec}`;
  let l = limiters.get(id);
  if (!l) {
    l = new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(limit, `${windowSec} s`),
      prefix: `ag:${name}`,
      analytics: false,
    });
    limiters.set(id, l);
  }
  return l;
}

/**
 * Per-IP rate limit. Uses Upstash Redis when configured (shared across all serverless instances),
 * otherwise a per-instance memory fallback.
 */
export async function rateLimit(name: string, ip: string, limit: number, windowSec: number): Promise<Result> {
  const l = upstash(name, limit, windowSec);
  if (!l) return memoryLimit(`${name}:${ip}`, limit, windowSec);
  try {
    const r = await l.limit(ip);
    return { ok: r.success, retryAfter: r.success ? 0 : Math.max(1, Math.ceil((r.reset - Date.now()) / 1000)) };
  } catch (err) {
    console.error("Rate limit store unavailable, using memory fallback:", err);
    return memoryLimit(`${name}:${ip}`, limit, windowSec);
  }
}

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] ?? req.headers.get("x-real-ip") ?? "unknown").trim();
}
