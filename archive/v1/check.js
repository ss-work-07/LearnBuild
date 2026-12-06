// Vercel serverless function: POST /api/check  { sentence, task, lang }
// Keeps the Gemini key on the server. Used only for coaching feedback on the learner's
// free sentence in the lesson. Test scores never depend on it (they use the in-page rule checker),
// so pre/post scores stay comparable even if the model changes or the free quota runs out.

const SYSTEM = `You are a kind English coach for adult Indian learners (intermediate, often Hindi speakers).
Today's lesson covers ONE thing: past perfect (had + 3rd form) for the earlier of two past actions,
in the pattern "When I reached X, Y had already happened."
Judge ONLY that. Ignore small spelling, article and punctuation slips unless they change the meaning.
Verdicts:
- "correct": uses had + correct 3rd form for the earlier action, and the later action is simple past (or clearly implied).
- "almost": right idea but one slip (wrong 3rd form like "had went", "had" on the later action, "has" instead of "had", or no later action).
- "incorrect": no past perfect, or meaning is unclear.
"corrected": the learner's own sentence with the smallest fix (same words where possible). If correct, repeat it.
"tip": at most 25 words. Praise one specific thing, then give at most one fix. No grammar jargon beyond "had", "3rd form", "simple past".
Write the tip in LANG_STYLE.`;

const LANG = {
  hi: 'friendly Hinglish in Roman script (e.g. "Bahut badhiya! Bas \'had went\' ki jagah \'had gone\' bolo.")',
  en: 'simple, friendly English (CEFR A2 words)'
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ error: 'GEMINI_API_KEY not set' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  const sentence = String(body?.sentence || '').slice(0, 300).trim();
  const task = String(body?.task || '').slice(0, 200);
  const lang = body?.lang === 'en' ? 'en' : 'hi';
  if (sentence.length < 3) return res.status(400).json({ error: 'empty sentence' });

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM.replace('LANG_STYLE', LANG[lang]) }] },
        contents: [{ role: 'user', parts: [{ text: `Task: ${task}\nLearner sentence: """${sentence}"""` }] }],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 300,
          thinkingConfig: { thinkingBudget: 0 },
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              verdict: { type: 'STRING', enum: ['correct', 'almost', 'incorrect'] },
              corrected: { type: 'STRING' },
              tip: { type: 'STRING' }
            },
            required: ['verdict', 'corrected', 'tip']
          }
        }
      })
    });
    if (!r.ok) return res.status(502).json({ error: 'gemini ' + r.status });
    const j = await r.json();
    const text = j?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const out = JSON.parse(text);
    res.setHeader('cache-control', 'no-store');
    return res.status(200).json({
      verdict: out.verdict, corrected: String(out.corrected || ''), tip: String(out.tip || '')
    });
  } catch (e) {
    return res.status(502).json({ error: 'coach unavailable' });
  }
}
