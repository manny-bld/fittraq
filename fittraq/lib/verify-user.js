// Checks the sign-in token the app sends, so only signed-in users can use your Gemini key.
import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

if (!getApps().length) {
  initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID });
}

// Returns the user (with .email) if the token is valid, otherwise null.
export async function verifyUser(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7);
  try {
    return await getAuth().verifyIdToken(token);
  } catch {
    return null;
  }
}

// If ALLOWED_EMAILS is set (comma-separated), only those emails may use estimates.
export function isAllowed(user) {
  const list = (process.env.ALLOWED_EMAILS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  if (list.length === 0) return true;
  return list.includes((user.email || '').toLowerCase());
}
