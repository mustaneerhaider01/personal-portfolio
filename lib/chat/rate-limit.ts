import "server-only";

type Window = { hits: number[]; dayStart: number; dayCount: number };

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

const RATE_LIMITS = { perMinute: 8, perDay: 60 } as const;

const buckets = new Map<string, Window>();

/**
 * In-memory sliding-window limiter, keyed by IP. It is per server instance,
 * which is enough to stop casual abuse on a portfolio. For a strict global
 * limit across serverless instances, back this with Redis (e.g. Upstash).
 */
export function checkRateLimit(key: string, now = Date.now()): { ok: true } | { ok: false; retryAfter: number } {
  let bucket = buckets.get(key);
  if (!bucket || now - bucket.dayStart >= DAY) {
    bucket = { hits: [], dayStart: now, dayCount: 0 };
    buckets.set(key, bucket);
  }

  bucket.hits = bucket.hits.filter((time) => now - time < MINUTE);

  if (bucket.dayCount >= RATE_LIMITS.perDay) {
    return { ok: false, retryAfter: Math.ceil((bucket.dayStart + DAY - now) / 1000) };
  }
  if (bucket.hits.length >= RATE_LIMITS.perMinute) {
    const oldest = bucket.hits[0] ?? now;
    return { ok: false, retryAfter: Math.max(1, Math.ceil((oldest + MINUTE - now) / 1000)) };
  }

  bucket.hits.push(now);
  bucket.dayCount += 1;

  if (buckets.size > 5_000) sweep(now);
  return { ok: true };
}

function sweep(now: number) {
  for (const [key, bucket] of buckets) {
    if (now - bucket.dayStart >= DAY || (bucket.hits.length === 0 && bucket.dayCount === 0)) buckets.delete(key);
  }
}

/**
 * The visitor's IP as reported by the hosting proxy. On Vercel both headers are set
 * by the edge network and can't be spoofed; x-real-ip is preferred because it never
 * carries client-supplied hops.
 */
export function clientIp(headers: Headers): string {
  return headers.get("x-real-ip")?.trim() || headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
