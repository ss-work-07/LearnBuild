// Client for the two server endpoints. Every call has a timeout and a typed fallback,
// so the lesson and scoring never depend on the AI being up.
import type { Lang } from './content';

export interface Heard { transcript: string; corrected?: string; tip?: string }
export type AiStatus = 'unknown' | 'on' | 'off';
let status: AiStatus = 'unknown';
const listeners = new Set<(s: AiStatus) => void>();
export const aiStatus = () => status;
export const onAiStatus = (f: (s: AiStatus) => void) => { listeners.add(f); return () => listeners.delete(f); };
const setStatus = (s: AiStatus) => { status = s; listeners.forEach(f => f(s)); };

export async function checkHealth() {
  try {
    const r = await fetch('/api/health', { cache: 'no-store' });
    const j = r.ok ? await r.json() : null;
    setStatus(j?.ai ? 'on' : 'off');
  } catch { setStatus('off'); }
}

export class AiError extends Error { constructor(public kind: 'busy' | 'off' | 'net' | 'empty') { super(kind); } }

/** focus: what this answer is practising, so the suggestion and tip match it ('diag' = transcript only). */
export type Focus = 'pp' | 'state' | 'since' | 'overuse' | 'diag';
export async function transcribe(wav64: string, ctx: { question: string; lang: Lang; focus?: Focus }): Promise<Heard> {
  const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 29000);   // the server may retry on a backup model within 26 s
  try {
    const r = await fetch('/api/transcribe', {
      method: 'POST', headers: { 'content-type': 'application/json' }, signal: ctl.signal,
      body: JSON.stringify({ audio: wav64, mime: 'audio/wav', ...ctx }),
    });
    if (r.status === 429) throw new AiError('busy');
    if (r.status === 503) { setStatus('off'); throw new AiError('off'); }
    if (!r.ok) throw new AiError('net');
    const j = await r.json() as Heard;
    if (!j.transcript?.trim()) throw new AiError('empty');
    return j;
  } catch (e) {
    if (e instanceof AiError) throw e;
    throw new AiError('net');
  } finally { clearTimeout(tm); }
}
