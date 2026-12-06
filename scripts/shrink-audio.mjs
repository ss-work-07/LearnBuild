// Make the lesson audio lighter for low-cost phones on mobile data, with no native tools (no ffmpeg needed).
// For each public/audio/*.wav (16-bit mono PCM): trim leading/trailing silence, then resample 24 kHz → 16 kHz
// (speech stays clear; telephone audio is 8 kHz). Roughly halves the size. Safe to run more than once.
//   node scripts/shrink-audio.mjs
import { readdir, readFile, writeFile } from 'node:fs/promises';

const dir = new URL('../public/audio/', import.meta.url);
const TARGET = 16000, PAD_MS = 120, THRESH = 500; // silence threshold on 16-bit samples (~-36 dBFS)

function parse(buf) {
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') throw new Error('not a WAV');
  let p = 12, fmt = null, data = null;
  while (p + 8 <= buf.length) {
    const id = buf.toString('ascii', p, p + 4), size = buf.readUInt32LE(p + 4);
    if (id === 'fmt ') fmt = { ch: buf.readUInt16LE(p + 10), rate: buf.readUInt32LE(p + 12), bits: buf.readUInt16LE(p + 22) };
    if (id === 'data') data = buf.subarray(p + 8, p + 8 + size);
    p += 8 + size + (size % 2);
  }
  if (!fmt || !data || fmt.ch !== 1 || fmt.bits !== 16) throw new Error('expected 16-bit mono PCM');
  const s = new Int16Array(data.length / 2);
  for (let i = 0; i < s.length; i++) s[i] = data.readInt16LE(i * 2);
  return { rate: fmt.rate, s };
}
function wav(samples, rate) {
  const pcm = Buffer.alloc(samples.length * 2);
  samples.forEach((v, i) => pcm.writeInt16LE(v, i * 2));
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}
function trim(s, rate) {
  const pad = Math.round(rate * PAD_MS / 1000);
  let a = 0, b = s.length - 1;
  while (a < s.length && Math.abs(s[a]) < THRESH) a++;
  while (b > a && Math.abs(s[b]) < THRESH) b--;
  return s.subarray(Math.max(0, a - pad), Math.min(s.length, b + pad));
}
function resample(s, from, to) {
  if (from <= to) return s;
  // Light low-pass (moving average over the ratio) before linear-interpolation downsampling, to limit aliasing.
  const k = Math.max(1, Math.round(from / to)), lp = new Float32Array(s.length);
  for (let i = 0; i < s.length; i++) { let sum = 0, n = 0; for (let j = i - (k >> 1); j <= i + (k >> 1); j++) if (j >= 0 && j < s.length) { sum += s[j]; n++; } lp[i] = sum / n; }
  const n = Math.floor(s.length * to / from), out = new Int16Array(n);
  for (let i = 0; i < n; i++) { const x = i * from / to, i0 = Math.floor(x), f = x - i0; const v = lp[i0] * (1 - f) + (lp[i0 + 1] ?? lp[i0]) * f; out[i] = Math.max(-32768, Math.min(32767, Math.round(v))); }
  return out;
}

let before = 0, after = 0, n = 0;
for (const f of (await readdir(dir)).filter(f => f.endsWith('.wav'))) {
  const url = new URL(f, dir), buf = await readFile(url);
  try {
    const { rate, s } = parse(buf);
    const out = wav(resample(trim(s, rate), rate, Math.min(rate, TARGET)), Math.min(rate, TARGET));
    if (out.length < buf.length) { await writeFile(url, out); before += buf.length; after += out.length; n++; }
  } catch (e) { console.warn('skip', f, e.message); }
}
console.log(n ? `${n} files: ${Math.round(before / 1024)} KB → ${Math.round(after / 1024)} KB (${Math.round((1 - after / before) * 100)}% smaller)` : 'Nothing to shrink.');
