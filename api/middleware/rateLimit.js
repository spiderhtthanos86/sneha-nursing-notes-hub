/**
 * Lightweight per-IP sliding-window rate limiter to protect checkout/recovery endpoints.
 * Each limiter instance maintains its own isolated bucket map.
 */
function createRateLimiter({ windowMs = 60_000, max = 20, message } = {}) {
  const buckets = new Map();

  return function rateLimiter(req, res, next) {
    const forwarded = req.headers["x-forwarded-for"];
    const ip = (Array.isArray(forwarded) ? forwarded[0] : String(forwarded || ""))
      .split(",")[0]
      .trim() || req.ip || "unknown";

    const now = Date.now();
    const record = buckets.get(ip);

    if (!record || now - record.start > windowMs) {
      buckets.set(ip, { start: now, count: 1 });
      if (buckets.size > 2000) {
        // Prevent unbounded memory growth across warm serverless runs
        for (const [key, val] of buckets.entries()) {
          if (now - val.start > windowMs) buckets.delete(key);
        }
      }
      return next();
    }

    record.count += 1;
    if (record.count > max) {
      return res.status(429).json({
        error: message || "Too many requests. Please wait a minute and try again.",
      });
    }

    return next();
  };
}

module.exports = { createRateLimiter };
