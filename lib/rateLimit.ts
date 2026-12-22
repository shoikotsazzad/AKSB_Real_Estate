// Light in-memory rate limit, counted per server instance.

export function rateLimiter(limit: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  const recent = (key: string) => (hits.get(key) ?? []).filter((t) => Date.now() - t < windowMs);
  return {
    /** True once `limit` hits are already recorded inside the window. */
    blocked: (key: string) => recent(key).length >= limit,
    hit(key: string) {
      // Drop expired visitors now and then so the map cannot grow for ever.
      if (hits.size > 1000) for (const k of hits.keys()) if (!recent(k).length) hits.delete(k);
      hits.set(key, [...recent(key), Date.now()]);
    },
    clear: (key: string) => void hits.delete(key),
  };
}

export const clientIp = (request: Request) => request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
