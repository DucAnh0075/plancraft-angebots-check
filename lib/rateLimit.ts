/**
 * Best-effort, in-memory sliding-window rate limit per client IP.
 *
 * HONEST LIMITATION: this state lives in the memory of one server instance.
 * Serverless instances (Vercel) do not share memory, are created and
 * destroyed on demand and lose this state on cold start, so the real limit
 * across a deployment is higher than configured. It only stops a single
 * client hammering one warm instance. For real protection use a platform
 * rate limit (Vercel WAF rule) or a shared store. The route applies it
 * only when the server's own key is used: with "bring your own key" the
 * caller pays for their own provider usage (and reviewers share office IPs).
 */

export const RATE_LIMIT_MAX_REQUESTS = 10;
export const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
/** Hard cap on tracked IPs so a flood of spoofed IPs cannot grow memory. */
const MAX_TRACKED_KEYS = 5_000;

const hits = new Map<string, number[]>();

export interface RateLimitResult {
  allowed: boolean;
  /** Seconds until a request is allowed again (0 when allowed). */
  retryAfterSeconds: number;
}

export function checkRateLimit(
  key: string,
  now: number = Date.now(),
  max: number = RATE_LIMIT_MAX_REQUESTS,
  windowMs: number = RATE_LIMIT_WINDOW_MS,
): RateLimitResult {
  const cutoff = now - windowMs;
  const recent = (hits.get(key) ?? []).filter((t) => t > cutoff);

  if (recent.length >= max) {
    hits.set(key, recent);
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((recent[0] + windowMs - now) / 1000),
    );
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  hits.delete(key); // re-insert so Map order approximates least recently used
  hits.set(key, recent);

  if (hits.size > MAX_TRACKED_KEYS) {
    for (const k of hits.keys()) {
      hits.delete(k);
      if (hits.size <= MAX_TRACKED_KEYS) break;
    }
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

/** First entry of x-forwarded-for, else a shared bucket. */
export function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  return first ? first.slice(0, 64) : "unknown";
}

/** Test helper. */
export function resetRateLimit(): void {
  hits.clear();
}
