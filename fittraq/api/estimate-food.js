// POST /api/estimate-food  { food, meal }  ->  { cal, protein, portion }
import { verifyUser, isAllowed } from '../lib/verify-user.js';
import { askGemini } from '../lib/gemini.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  // 1. Only signed-in (and allowed) users
  const user = await verifyUser(req);
  if (!user) return res.status(401).json({ error: 'Sign in first' });
  if (!isAllowed(user)) return res.status(403).json({ error: 'Not allowed' });

  // 2. Read the meal
  const food = String(req.body?.food || '').slice(0, 300);
  const meal = String(req.body?.meal || 'meal').slice(0, 20).toLowerCase();
  if (!food) return res.status(400).json({ error: 'No food given' });

  // 3. Ask Gemini
  const prompt = `Estimate the calories and protein in this ${meal} eaten by a young adult man in Nigeria. Food: "${food}". If no portion is given, assume a typical Nigerian portion. Reply with JSON only: {"cal": integer kcal, "protein": integer grams, "portion": "short description of the portion you assumed"}`;

  let result;
  try {
    result = await askGemini(prompt);
  } catch {
    return res.status(502).json({ error: 'Could not read estimate' });
  }
  if (!result.ok) return res.status(result.status === 429 || result.status === 503 ? 429 : 502).json({ error: 'Gemini error' });

  // 4. Send the result back to the app
  const v = result.value;
  res.json({ cal: Math.round(Number(v.cal)), protein: Math.round(Number(v.protein)), portion: String(v.portion || '') });
}
