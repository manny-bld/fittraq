// Checks the sign-in token the app sends, so only signed-in users can use your Gemini key.
// Uses the small `jose` library to check the token against Google's public keys.
import { createRemoteJWKSet, jwtVerify } from 'jose';

const GOOGLE_KEYS = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com')
);

// Returns the user ({ uid, email }) if the token is valid, otherwise null.
export async function verifyUser(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7);
  const projectId = process.env.FIREBASE_PROJECT_ID;
  try {
    const { payload } = await jwtVerify(token, GOOGLE_KEYS, {
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId
    });
    if (!payload.sub) return null;
    return { uid: payload.sub, email: payload.email || '' };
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
