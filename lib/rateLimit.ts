// ---------------------------------------------------------------------------
// RATE LIMITING LAYER
//
// This in-memory version is fine for local development and for a single
// long-running server. On Vercel's serverless functions, each function
// instance has its own memory, so this would NOT reliably catch an attacker
// spreading requests across many instances.
//
// PRODUCTION NOTE: replace the Map below with Upstash Redis
// (`@upstash/ratelimit` + `@upstash/redis`) — same function signature,
// shared state across every instance. Nothing else in the codebase needs
// to change if you keep the `checkRateLimit` function name and shape.
// ---------------------------------------------------------------------------

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || existing.resetAt < now) {
    const resetAt = now + windowMs;
    buckets.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: limit - 1, resetAt };
  }

  if (existing.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }

  existing.count += 1;
  return { allowed: true, remaining: limit - existing.count, resetAt: existing.resetAt };
}

// Periodically clear expired buckets so memory doesn't grow forever
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets.entries()) {
    if (bucket.resetAt < now) buckets.delete(key);
  }
}, 5 * 60 * 1000).unref?.();

export function getClientIp(headers: Headers): string {
  // Vercel/Cloudflare populate this; falls back to a placeholder locally
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return headers.get("x-real-ip") ?? "unknown";
}
