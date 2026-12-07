import { guard, json } from './_lib/guard.js';

// POST /api/transcribe  { audio: base64 WAV (8 kHz mono, silence trimmed), mime, question, lang }
// Gemini does ONE job here: write down exactly what the learner said, without fixing it.
// Browser speech-to-text "corrects" grammar (it turns "had went" into "had gone"), which would hide
// the very error we teach, so we send raw audio instead. Scoring happens in the app's own checker.
// The suggested "corrected" sentence and "tip" are shown only after that checker approves them.

export const maxDuration = 30;

// What the answer is practising. Only the transcript is ever scored (by the app's own checker); the suggestion
// and tip must match the skill, or Gemini would "fix" an "I have…" answer by adding "had".
const FOCUS = {
  pp: { topic: 'the past perfect (had + 3rd form)', fix: 'uses had + 3rd form for the action that happened first, and simple past for the later one' },
  state: { topic: 'state verbs: "I have / I know", not "I am having / I am knowing"', fix: 'uses "have/has/know" instead of "am/is/are having/knowing"' },
  since: { topic: '"for" + a length of time, "since" + a starting point', fix: 'uses "for" with a length of time (for 2 years) and "since" only with a starting point (since 2022)' },
  overuse: { topic: 'simple past for a single past event (no "had")', fix: 'uses simple past instead of "had + 3rd form" for a single past event' },
  diag: { topic: 'a mock job interview answer', fix: '' },
} as const;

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
  const focus: keyof typeof FOCUS = body?.focus in FOCUS ? body.focus : 'pp';

  // Gemini is sometimes slow or overloaded (in testing, 2 of 8 identical calls timed out or errored). So each call gets a
  // time limit, and a slow, failed or rate-limited call is retried once on a lighter model with its own quota, all inside
  // Vercel's 30 s function limit.
  const PRIMARY = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const BACKUP = process.env.GEMINI_BACKUP_MODEL || 'gemini-3.5-flash-lite';
  const BUDGET_MS = 26000, FIRST_TRY_MS = 12000;
  const configFor = (model: string) => {
    const c: Record<string, unknown> = {
      temperature: 0,
      maxOutputTokens: 400,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: { transcript: { type: 'STRING' }, corrected: { type: 'STRING' }, tip: { type: 'STRING' } },
        required: ['transcript', 'corrected', 'tip'],
      },
    };
    if (/2\.5-flash/.test(model)) c.thinkingConfig = { thinkingBudget: 0 }; // fast + cheap; only some models accept this
    return c;
  };

  const f = FOCUS[focus];
  // The question is context for the tip only. Scored items send none: a scene description lets the model "hear" the
  // ideal answer in noise (seen in testing), which would inflate exactly the spoken scores we measure.
  const instruction = `You are helping an adult Indian English learner (intermediate) practise ${f.topic}.
${question ? `They were asked: "${question}".\n` : ''}1. "transcript": write EXACTLY the English words they said, verbatim. Do NOT correct grammar, verb forms, tense, prepositions or word order.
   If they said "had went", "I am having" or "since 2 years", write exactly that. Leave out fillers (um, uh) and Hindi words.
   Write only words you can actually hear. Never guess, complete or invent words from the question or the topic.
   If there is no clear human speech (silence, noise, a tone, music, or too unclear to make out), return "".
2. "corrected": ${f.fix ? `their sentence with the smallest change that ${f.fix}. Keep their words.` : 'return "".'}
3. "tip": ${f.fix ? `at most 20 words in ${LANG[lang]}. Praise one specific thing they did well. Never comment on accent or pronunciation.` : 'return "".'}`;

  type Try = { ok: true; out: any } | { ok: false; status: number };
  const attempt = async (model: string, ms: number): Promise<Try> => {
    const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), ms);
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST', signal: ctl.signal,
        headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: instruction }, { inlineData: { mimeType: 'audio/wav', data: audio } }] }],
          generationConfig: configFor(model),
        }),
      });
      if (!r.ok) { console.error('gemini', model, r.status, (await r.text()).slice(0, 300)); return { ok: false, status: r.status }; }
      const j: any = await r.json();
      return { ok: true, out: JSON.parse(j?.candidates?.[0]?.content?.parts?.[0]?.text || '{}') };
    } catch (e) {
      console.error('gemini', model, ctl.signal.aborted ? `timed out after ${ms} ms` : e);
      return { ok: false, status: ctl.signal.aborted ? 504 : 502 };
    } finally { clearTimeout(tm); }
  };

  const t0 = Date.now();
  let res = await attempt(PRIMARY, FIRST_TRY_MS);
  if (!res.ok && BACKUP && BACKUP !== PRIMARY) res = await attempt(BACKUP, Math.max(4000, BUDGET_MS - (Date.now() - t0)));
  if (!res.ok) return res.status === 429 ? json({ error: 'AI busy' }, 429) : json({ error: 'AI unavailable' }, 502);
  const out = res.out;
  return json({ transcript: String(out.transcript || '').trim(), corrected: String(out.corrected || ''), tip: String(out.tip || '') });
}
