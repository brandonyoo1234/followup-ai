// ─────────────────────────────────────────────────────────────
// Lightweight fixed-window rate limiter for /api routes.
//
// This in-memory implementation is correct for a single instance
// (dev, single-region). For multi-instance production, swap the
// store for @upstash/ratelimit (Redis) — the limit() signature is
// intentionally compatible so only this file changes.
// ─────────────────────────────────────────────────────────────

interface Bucket {
  count: number;
  resetAt: number;
}

const store = new Map<string, Bucket>();

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  resetAt: number;
}

/**
 * @param key      unique identifier (e.g. `extract:${userId}` or ip)
 * @param limit    max requests per window
 * @param windowMs window length in ms (default 10s)
 */
export function limit(
  key: string,
  max: number,
  windowMs = 10_000,
): RateLimitResult {
  const now = Date.now();
  const bucket = store.get(key);

  if (!bucket || bucket.resetAt < now) {
    const resetAt = now + windowMs;
    store.set(key, { count: 1, resetAt });
    return { success: true, remaining: max - 1, resetAt };
  }

  if (bucket.count >= max) {
    return { success: false, remaining: 0, resetAt: bucket.resetAt };
  }

  bucket.count += 1;
  return { success: true, remaining: max - bucket.count, resetAt: bucket.resetAt };
}

/** Best-effort cleanup so the map doesn't grow unbounded. */
export function sweepExpired() {
  const now = Date.now();
  store.forEach((bucket, key) => {
    if (bucket.resetAt < now) store.delete(key);
  });
}

/** Derive a client key from a request (best-effort IP). */
export function clientKey(req: Request, prefix: string): string {
  const fwd =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";
  return `${prefix}:${fwd}`;
}

/**
 * Convenience guard for route handlers. Returns a 429 Response if the caller
 * is over the limit, or null to continue. Usage:
 *
 *   const limited = enforce(req, "extract", 10, 60_000);
 *   if (limited) return limited;
 */
export function enforce(
  req: Request,
  prefix: string,
  max: number,
  windowMs = 10_000,
): Response | null {
  const { success, resetAt } = limit(clientKey(req, prefix), max, windowMs);
  if (success) return null;
  const retryAfter = Math.max(1, Math.ceil((resetAt - Date.now()) / 1000));
  return new Response(
    JSON.stringify({ error: "Too many requests. Please slow down." }),
    {
      status: 429,
      headers: {
        "content-type": "application/json",
        "retry-after": String(retryAfter),
      },
    },
  );
}
