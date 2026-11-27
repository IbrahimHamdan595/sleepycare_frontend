// shortcut: counts live in this server's memory, so each serverless instance
// keeps its own count; move them to a shared store (e.g. Vercel KV) if spam
// still gets through.
const buckets = new Map<string, { count: number; resetAt: number }>();

/** True when `key` (a visitor's address) has already used its `max` requests in this window. */
export function isRateLimited(key: string, max: number, windowMs: number, now = Date.now()): boolean {
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    if (buckets.size > 10_000) {
      buckets.forEach((b, k) => b.resetAt <= now && buckets.delete(k));
    }
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  bucket.count += 1;
  return bucket.count > max;
}

/** The visitor's address as the host (Vercel) reports it. */
export const clientAddress = (request: Request) =>
  request.headers.get('x-forwarded-for')?.split(',')[0].trim() || request.headers.get('x-real-ip') || 'unknown';

export function resetRateLimitsForTests() {
  buckets.clear();
}
