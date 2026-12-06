import { guard, json } from './_lib/guard';

// POST /api/transcribe  { audio: base64 WAV (8 kHz mono, silence trimmed), mime, question, lang }
// Gemini does ONE job here: write down exactly what the learner said, without fixing it.
// Browser speech-to-text "corrects" grammar (it turns "had went" into "had gone"), which would hide
// the very error we teach, so we send raw audio instead. Scoring happens in the app's own checker.
// The suggested "corrected" sentence and "tip" are shown only after that checker approves them.

export const maxDuration = 30;

const LANG = {
  hi: 'friendly Hinglish in Roman script, like a WhatsApp message (e.g. "Badhiya! \'had already left\' bilkul sahi laga.")',
  en: 'simple, friendly English with A2-level words',
};

export async function POST(req: Request) {
  const blocked = guard(req); if (blocked) return blocked;
  const key = process.env.GEMINI_API_KEY;
  if (!key) return json({ error: 'AI not configured' }, 503);

  let body: any;
  try { body = await req.json(); } catch { return json({ error: 'bad json' }, 400); }
  const audio = String(body?.audio || '');
  if (!audio || audio.length > 900_000) return json({ error: 'audio missing or too long' }, 400); // ~12 s of 8 kHz WAV, base64
  const lang: 'hi' | 'en' = body?.lang === 'en' ? 'en' : 'hi';
  const question = String(body?.question || '').slice(0, 300);

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const generationConfig: Record<string, unknown> = {
    temperature: 0,
    maxOutputTokens: 400,
    responseMimeType: 'application/json',
    responseSchema: {
      type: 'OBJECT',
      properties: { transcript: { type: 'STRING' }, corrected: { type: 'STRING' }, tip: { type: 'STRING' } },
      required: ['transcript', 'corrected', 'tip'],
    },
  };
  if (/2\.5-flash/.test(model)) generationConfig.thinkingConfig = { thinkingBudget: 0 }; // fast + cheap; only some models accept this

  const instruction = `You are helping an adult Indian English learner (intermediate) practise the past perfect (had + 3rd form).
They were asked: "${question}".
1. "transcript": write EXACTLY the English words they said, verbatim. Do NOT correct grammar, verb forms, tense or word order.
   If they said "had went", write "had went". Leave out fillers (um, uh) and Hindi words. If nothing clear was said, return "".
2. "corrected": their sentence with the smallest change that uses had + 3rd form for the action that happened first. Keep their words.
3. "tip": at most 20 words in ${LANG[lang]}. Praise one specific thing they did well. Never comment on accent or pronunciation.`;

  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: instruction }, { inlineData: { mimeType: 'audio/wav', data: audio } }] }],
        generationConfig,
      }),
    });
    if (r.status === 429) return json({ error: 'AI busy' }, 429);
    if (!r.ok) { console.error('gemini', r.status, (await r.text()).slice(0, 300)); return json({ error: 'AI error' }, 502); }
    const j: any = await r.json();
    const out = JSON.parse(j?.candidates?.[0]?.content?.parts?.[0]?.text || '{}');
    return json({ transcript: String(out.transcript || '').trim(), corrected: String(out.corrected || ''), tip: String(out.tip || '') });
  } catch (e) {
    console.error('transcribe failed', e);
    return json({ error: 'AI unavailable' }, 502);
  }
}
