import { LINES, plain } from './content';

/* ---------- Listening: pre-made Gemini TTS files, else the phone's own voice ---------- */
let manifest: { ids: string[]; ext: string } | null = null;
let manifestTried: Promise<void> | null = null;
function loadManifest() {
  manifestTried ??= fetch('/audio/manifest.json').then(r => (r.ok ? r.json() : null)).then(j => { manifest = j; }).catch(() => {});
  return manifestTried;
}
loadManifest();
export const voiceSource = () => (manifest ? 'gemini' : 'device');

let current: HTMLAudioElement | null = null;
let rate = 1;
export const setRate = (r: number) => { rate = r; };

function deviceSpeak(text: string, meera: boolean): Promise<void> {
  return new Promise(res => {
    if (!('speechSynthesis' in window)) return res();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text), vs = speechSynthesis.getVoices();
    const en = vs.filter(v => /^en[-_]IN/i.test(v.lang));
    u.voice = (meera ? en.find(v => /female|heera|veena/i.test(v.name)) : null) || en[0] || vs.find(v => /^en/i.test(v.lang)) || null;
    u.lang = u.voice?.lang || 'en-IN'; u.rate = 0.9 * rate; u.pitch = meera ? 1.2 : 0.95; // keep Meera distinct even on a device voice
    u.onend = () => res(); u.onerror = () => res();
    speechSynthesis.speak(u);
  });
}

/** Play one line. Resolves when it finishes (used for the sequential story player). */
export async function play(id: string): Promise<void> {
  stop();
  await loadManifest();
  const text = plain(LINES[id] || '');
  if (manifest?.ids.includes(id)) {
    const a = new Audio(`/audio/${id}.${manifest.ext}`); a.playbackRate = rate; current = a;
    return new Promise(res => { a.onended = () => res(); a.onerror = () => deviceSpeak(text, id.startsWith('m')).then(res); a.play().catch(() => deviceSpeak(text, id.startsWith('m')).then(res)); });
  }
  return deviceSpeak(text, id.startsWith('m'));
}
export function stop() {
  if (current) { current.pause(); current = null; }
  if ('speechSynthesis' in window) speechSynthesis.cancel();
}
/** Warm the cache for the lines on the next screen, so a tap plays instantly on 3G. */
export async function prefetch(ids: string[]) {
  await loadManifest();
  if (!manifest) return;
  ids.filter(i => manifest!.ids.includes(i)).forEach(i => { fetch(`/audio/${i}.${manifest!.ext}`).catch(() => {}); });
}

/* ---------- Speaking: record, then convert to 16 kHz mono WAV for Gemini ---------- */
export interface Recording { blob: Blob; wav64: string; ms: number; voicedMs: number }
export class Recorder {
  private rec?: MediaRecorder; private chunks: Blob[] = []; private stream?: MediaStream;
  private ctx?: AudioContext; private an?: AnalyserNode; private t0 = 0; private timer?: number;
  onLevel?: (v: number) => void;
  static supported() { return !!(typeof navigator.mediaDevices?.getUserMedia === 'function' && 'MediaRecorder' in window); }
  async start(maxMs = 12000, onAuto?: () => void) {
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    this.chunks = [];
    this.rec = new MediaRecorder(this.stream);
    this.rec.ondataavailable = e => { if (e.data.size) this.chunks.push(e.data); };
    this.rec.start();
    this.t0 = Date.now();
    this.ctx = new AudioContext();
    this.an = this.ctx.createAnalyser(); this.an.fftSize = 256;
    this.ctx.createMediaStreamSource(this.stream).connect(this.an);
    const buf = new Uint8Array(this.an.fftSize);
    const loop = () => {
      if (!this.an) return;
      this.an.getByteTimeDomainData(buf);
      let sum = 0; for (const b of buf) { const x = (b - 128) / 128; sum += x * x; }
      this.onLevel?.(Math.min(1, Math.sqrt(sum / buf.length) * 4));
      requestAnimationFrame(loop);
    };
    loop();
    this.timer = window.setTimeout(() => onAuto?.(), maxMs);
  }
  async stop(): Promise<Recording> {
    clearTimeout(this.timer);
    const rec = this.rec!;
    const done = new Promise<void>(r => { rec.onstop = () => r(); });
    rec.stop(); await done;
    this.stream?.getTracks().forEach(t => t.stop());
    this.an = undefined; this.ctx?.close();
    const blob = new Blob(this.chunks, { type: rec.mimeType || 'audio/webm' });
    const { b64, voicedMs } = await toWav64(blob);
    return { blob, wav64: b64, ms: Date.now() - this.t0, voicedMs };
  }
  cancel() { clearTimeout(this.timer); try { this.rec?.stop(); } catch { /* already stopped */ } this.stream?.getTracks().forEach(t => t.stop()); this.an = undefined; this.ctx?.close(); }
}

async function toWav64(blob: Blob): Promise<{ b64: string; voicedMs: number }> {
  const ac = new AudioContext();
  const src = await ac.decodeAudioData(await blob.arrayBuffer());
  ac.close();
  const rate = 8000, len = Math.ceil(src.duration * rate); // telephone-quality speech is enough to transcribe
  const off = new OfflineAudioContext(1, len, rate);
  const node = off.createBufferSource(); node.buffer = src; node.connect(off.destination); node.start();
  const full = (await off.startRendering()).getChannelData(0);
  // Trim leading/trailing silence (keeps 0.25 s padding) so uploads stay small on 3G.
  let a = 0, b = full.length - 1; const th = 0.02;
  while (a < b && Math.abs(full[a]) < th) a++;
  while (b > a && Math.abs(full[b]) < th) b--;
  const pcm = full.subarray(Math.max(0, a - rate / 4), Math.min(full.length, b + rate / 4));
  let voiced = 0; for (let i = a; i <= b; i++) if (Math.abs(full[i]) >= th) voiced++;   // samples with some sound in them
  const out = new DataView(new ArrayBuffer(44 + pcm.length * 2));
  const w = (o: number, s: string) => [...s].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); out.setUint32(4, 36 + pcm.length * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
  out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true);
  out.setUint32(24, rate, true); out.setUint32(28, rate * 2, true); out.setUint16(32, 2, true); out.setUint16(34, 16, true);
  w(36, 'data'); out.setUint32(40, pcm.length * 2, true);
  for (let i = 0; i < pcm.length; i++) out.setInt16(44 + i * 2, Math.max(-1, Math.min(1, pcm[i])) * 0x7fff, true);
  const bytes = new Uint8Array(out.buffer); let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return { b64: btoa(bin), voicedMs: voiced / rate * 1000 };
}

export function buzz(kind: 'ok' | 'bad') { try { navigator.vibrate?.(kind === 'ok' ? 15 : [30, 40, 30]); } catch { /* unsupported */ } }
