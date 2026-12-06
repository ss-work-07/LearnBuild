// One-time: turn every lesson sentence into Gemini TTS audio (public/audio/<id>.<ext>).
// Why pre-generate: zero cost per learner, instant playback on 3G, same voice every time,
// and learners can never exhaust the free TTS quota.
//
//   PowerShell:  $env:GEMINI_API_KEY="..."; npm run audio
//
// - Meera's lines (ids starting with "m") use GEMINI_VOICE_MEERA; the rest use GEMINI_VOICE_NARRATOR.
// - Retries with backoff on 429/5xx; the manifest is rewritten after EVERY file, so a failed run is resumable.
// - If ffmpeg is installed, files are encoded to 32 kbps mono MP3 (~4 KB per second) instead of WAV (~48 KB per second).
import { readFile, writeFile, mkdir, access, unlink } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';

const key = process.env.GEMINI_API_KEY;
if (!key) { console.error('Set GEMINI_API_KEY first (see .env.example).'); process.exit(1); }
const MODEL = process.env.GEMINI_TTS_MODEL || 'gemini-2.5-flash-preview-tts'; // preview model: override if retired
const NARRATOR = process.env.GEMINI_VOICE_NARRATOR || 'Puck';
const MEERA = process.env.GEMINI_VOICE_MEERA || 'Kore';
const STYLE_OK = /2\.5-.*preview-tts/.test(MODEL);
const GAP_MS = +(process.env.TTS_DELAY_MS || 7000);

const src = await readFile(new URL('../src/lib/content.ts', import.meta.url), 'utf8');
const block = src.match(/export const LINES[^=]*=\s*\{([\s\S]*?)\n\};/)[1];
const lines = Object.fromEntries([...block.matchAll(/^\s*(\w+):\s*(['"])(.*)\2,\s*$/gm)].map(m => [m[1], m[3].replace(/\\'/g, "'")]));
// The past perfect lesson's lines first (the assignment's module), then the product-preview lines (mock interview, Unit 2),
// so a tight free-tier TTS quota is spent where learners are first.
const preview = id => /dq|u2/.test(id);
const ids = Object.keys(lines).sort((a, b) => Number(preview(a)) - Number(preview(b)));
if (!ids.length) { console.error('Could not read LINES from src/lib/content.ts'); process.exit(1); }

let ffmpeg = false;
try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); ffmpeg = true; } catch { console.warn('ffmpeg not found: saving WAV (bigger). Install ffmpeg for ~10x smaller MP3.'); }
const ext = ffmpeg ? 'mp3' : 'wav';
const dir = new URL('../public/audio/', import.meta.url);
await mkdir(dir, { recursive: true });
const exists = async f => { try { await access(f); return true; } catch { return false; } };
const done = [];
const saveManifest = () => writeFile(new URL('manifest.json', dir), JSON.stringify({ ids: done, ext, model: MODEL, voices: { narrator: NARRATOR, meera: MEERA } }, null, 1));

const wav = (pcm, rate = 24000) => {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
};

async function tts(text, voice) {
  const style = voice === MEERA
    ? 'Say this as a friendly, professional HR manager from India, at a calm pace:'
    : 'Read this clearly and a little slowly, in a warm Indian English voice, like a teacher:';
  for (let attempt = 1; attempt <= 5; attempt++) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      // Only the 2.5 preview TTS model treats the prefix as direction; newer TTS models READ IT ALOUD. Send plain text there.
      body: JSON.stringify({ contents: [{ parts: [{ text: STYLE_OK ? `${style} ${text}` : text }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } } }),
    });
    if (r.ok) {
      const j = await r.json();
      const b64 = j?.candidates?.[0]?.content?.parts?.find(p => p.inlineData)?.inlineData?.data;
      if (b64) return Buffer.from(b64, 'base64');
      throw new Error('no audio in response');
    }
    if (r.status === 404) throw new Error(`model ${MODEL} not found: set GEMINI_TTS_MODEL to the current TTS model`);
    if (r.status !== 429 && r.status < 500) throw new Error(`${r.status} ${await r.text()}`);
    const wait = Math.min(60000, 2 ** attempt * 4000);
    console.warn(`  ${r.status}, retrying in ${wait / 1000}s`); await new Promise(s => setTimeout(s, wait));
  }
  throw new Error('gave up after 5 attempts');
}

let failed = 0;
for (const id of ids) {
  const out = new URL(`${id}.${ext}`, dir);
  if (await exists(out)) { done.push(id); continue; }
  const text = lines[id].replace(/\[\[|\]\]|\{\{|\}\}/g, '');
  try {
    const pcm = await tts(text, id.startsWith('m') ? MEERA : NARRATOR); // same rule as src/lib/audio.ts: ids starting with "m" are Meera
    // Sanity check: a clip much longer than its text means the model spoke something else (e.g. read the instructions).
    const secs = pcm.length / 2 / 24000, max = text.split(/\s+/).length * 0.6 + 2.5;
    if (secs > max) throw new Error(`audio is ${secs.toFixed(1)}s, expected under ${max.toFixed(1)}s: probably spoke extra words; not saved`);
    const w = wav(pcm);
    if (ffmpeg) {
      const tmp = new URL(`${id}.tmp.wav`, dir); await writeFile(tmp, w);
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp.pathname.replace(/^\/([A-Z]:)/, '$1'), '-ac', '1', '-b:a', '32k', out.pathname.replace(/^\/([A-Z]:)/, '$1')]);
      await unlink(tmp);
    } else await writeFile(out, w);
    done.push(id); await saveManifest();
    console.log('ok  ', id, text);
  } catch (e) { failed++; console.error('FAIL', id, e.message); }
  await new Promise(s => setTimeout(s, GAP_MS));
}
await saveManifest();
console.log(`\n${done.length}/${ids.length} lines have audio (${ext}).${failed ? ` ${failed} failed: run again to retry them.` : ''}`);
if (failed) process.exit(1);
