// Per-process protection for this local classroom app. Use a shared,
// durable rate limiter and HTTPS before exposing it beyond a demo.
const windows = new Map();
const interval = 5 * 60 * 1000;
const maxAttempts = 20;
const cleanup = setInterval(() => {
  const now = Date.now();
  for (const [key, value] of windows) if (value.until <= now) windows.delete(key);
}, interval);
cleanup.unref();

module.exports = (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  const key = req.ip;
  const now = Date.now();
  let entry = windows.get(key);
  if (!entry || entry.until <= now) {
    entry = { count: 0, until: now + interval };
    windows.set(key, entry);
  }
  if (++entry.count > maxAttempts) {
    return res.set('Retry-After', String(Math.ceil((entry.until - now) / 1000)))
      .status(429).json({ message: 'Too many authentication attempts. Please wait and try again.' });
  }
  next();
};
