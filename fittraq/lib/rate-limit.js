// Simple per-user limit so one person can't use up the shared free Gemini quota.
// It lives in the server's memory, so it resets when Vercel starts a fresh server; good enough for a small app.
const hits = new Map(); // uid -> [timestamps]
const WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_PER_HOUR = 40;

export function tooMany(uid) {
  const now = Date.now();
  const recent = (hits.get(uid) || []).filter(t => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_HOUR) {
    hits.set(uid, recent);
    return true;
  }
  recent.push(now);
  hits.set(uid, recent);
  return false;
}
