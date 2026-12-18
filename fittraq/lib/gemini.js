// Asks Gemini for a JSON answer, fast.
// 1. Tries the quick Flash-Lite model with thinking turned down (calorie guesses don't need deep reasoning).
// 2. Each try gets 12 seconds. If a model is slow, busy (503), rate-limited (429) or missing (404),
//    it moves on to the next model.
const MODELS = [
  process.env.GEMINI_MODEL_FAST || 'gemini-3.5-flash-lite',
  process.env.GEMINI_MODEL || 'gemini-3.5-flash'
];

async function callModel(model, prompt, lowThinking) {
  const generationConfig = { responseMimeType: 'application/json', temperature: 0.2 };
  if (lowThinking) generationConfig.thinkingConfig = { thinkingLevel: 'low' };
  return fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig }),
    signal: AbortSignal.timeout(12000)
  });
}

export async function askGemini(prompt) {
  let lastStatus = 502;
  for (const model of MODELS) {
    const started = Date.now();
    try {
      let r = await callModel(model, prompt, true);
      // If this model doesn't accept the thinking setting, ask again without it
      if (r.status === 400) r = await callModel(model, prompt, false);

      if (r.ok) {
        const data = await r.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
        console.log(`Gemini ok: ${model} in ${Date.now() - started} ms`);
        return { ok: true, value: JSON.parse(text) };
      }
      lastStatus = r.status;
      console.error(`Gemini ${model} error`, r.status, (await r.text()).slice(0, 300));
      if (![429, 500, 503, 404].includes(r.status)) break;
    } catch (e) {
      lastStatus = 504;
      console.error(`Gemini ${model} failed after ${Date.now() - started} ms:`, e.name);
    }
  }
  return { ok: false, status: lastStatus };
}
