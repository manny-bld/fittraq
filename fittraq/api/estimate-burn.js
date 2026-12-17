// POST /api/estimate-burn  { type, exercise, sets, reps, kg, min, bodyweight }  ->  { burned, minutes }
import { verifyUser, isAllowed } from '../lib/verify-user.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  // 1. Only signed-in (and allowed) users
  const user = await verifyUser(req);
  if (!user) return res.status(401).json({ error: 'Sign in first' });
  if (!isAllowed(user)) return res.status(403).json({ error: 'Not allowed' });

  // 2. Read the workout
  const b = req.body || {};
  const type = String(b.type || '').slice(0, 30);
  const exercise = String(b.exercise || '').slice(0, 200);
  const n = v => (Number.isFinite(Number(v)) && v !== null && v !== '' ? Number(v) : null);
  const sets = n(b.sets), reps = n(b.reps), kg = n(b.kg), min = n(b.min), bodyweight = n(b.bodyweight);
  if (!type) return res.status(400).json({ error: 'No workout type given' });

  // 3. Ask Gemini
  const prompt = `Estimate the calories burned in this workout by a young adult man${bodyweight ? ' weighing ' + bodyweight + ' kg' : ''}. Type: ${type}. Exercise: ${exercise || 'not given'}. Sets: ${sets ?? '?'}, reps: ${reps ?? '?'}, weight used: ${kg ?? '?'} kg. Duration: ${min ? min + ' minutes' : 'not given, assume a typical session for this type'}. Count only this workout's activity, not resting burn. Reply with JSON only: {"burned": integer kcal, "minutes": integer minutes you assumed}`;

  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash';
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: {
      'x-goog-api-key': process.env.GEMINI_API_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json' }
    })
  });

  if (!r.ok) {
    console.error('Gemini error', r.status, await r.text());
    return res.status(r.status === 429 ? 429 : 502).json({ error: 'Gemini error' });
  }

  // 4. Send the number back to the app
  const data = await r.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  try {
    const v = JSON.parse(text);
    res.json({ burned: Math.round(Number(v.burned)), minutes: Math.round(Number(v.minutes)) });
  } catch {
    res.status(502).json({ error: 'Could not read estimate' });
  }
}
