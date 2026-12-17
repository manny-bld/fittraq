// Asks Gemini for a JSON answer. If a model is busy (503), rate-limited (429) or not found (404),
// it waits a moment and tries again, then falls back to the lighter Flash-Lite model.
const sleep = ms => new Promise(r => setTimeout(r, ms));

export async function askGemini(prompt) {
  const main = process.env.GEMINI_MODEL || 'gemini-3.5-flash';
  const models = [main, main, 'gemini-3.5-flash-lite'];
  let lastStatus = 502;

  for (let i = 0; i < models.length; i++) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${models[i]}:generateContent`, {
      method: 'POST',
      headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json' }
      })
    });

    if (r.ok) {
      const data = await r.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return { ok: true, value: JSON.parse(text) };
    }

    lastStatus = r.status;
    console.error(`Gemini ${models[i]} error`, r.status, (await r.text()).slice(0, 300));
    if (![429, 503, 500, 404].includes(r.status)) break;   // other errors won't fix themselves
    await sleep(800);
  }
  return { ok: false, status: lastStatus };
}
