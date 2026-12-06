// Generates one WAV per lesson sentence with Gemini TTS, ONCE, at build time.
// Why pre-generate: zero cost per learner, no waiting on a slow 3G/4G connection,
// the same clear voice every time, and the free-tier TTS quota is never hit by learners.
//
// Usage (PowerShell):  $env:GEMINI_API_KEY="..."; node scripts/gen-audio.mjs
// Re-running skips files that already exist. Delete a file to regenerate it.

import { readFile, writeFile, mkdir, access } from 'node:fs/promises';

const key = process.env.GEMINI_API_KEY;
if (!key) { console.error('Set GEMINI_API_KEY first.'); process.exit(1); }
const MODEL = process.env.GEMINI_TTS_MODEL || 'gemini-2.5-flash-preview-tts';
const VOICE = process.env.GEMINI_VOICE || 'Kore';
const DELAY_MS = +(process.env.TTS_DELAY_MS || 7000); // stay under free-tier requests-per-minute

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const json = html.match(/<script id="lines" type="application\/json">([\s\S]*?)<\/script>/)[1];
const lines = JSON.parse(json);
const outDir = new URL('../audio/', import.meta.url);
await mkdir(outDir, { recursive: true });

const wav = (pcm, rate = 24000) => {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
};

const ids = Object.keys(lines);
for (const id of ids) {
  const file = new URL(`${id}.wav`, outDir);
  try { await access(file); console.log('skip', id); continue; } catch {}
  const text = lines[id].replace(/\[\[|\]\]|\{\{|\}\}/g, '');
  const prompt = `Read this clearly and a little slowly, in a warm, friendly Indian English voice, like a teacher speaking to an adult learner: ${text}`;
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } }
      }
    })
  });
  if (!r.ok) { console.error(id, r.status, await r.text()); process.exit(1); }
  const j = await r.json();
  const b64 = j?.candidates?.[0]?.content?.parts?.find(p => p.inlineData)?.inlineData?.data;
  if (!b64) { console.error(id, 'no audio in response'); process.exit(1); }
  await writeFile(file, wav(Buffer.from(b64, 'base64')));
  console.log('ok', id, text);
  await new Promise(s => setTimeout(s, DELAY_MS));
}
await writeFile(new URL('manifest.json', outDir), JSON.stringify({ ids, voice: VOICE, model: MODEL }, null, 1));
console.log('Done. Wrote audio/manifest.json — the app now plays these files instead of the phone voice.');
