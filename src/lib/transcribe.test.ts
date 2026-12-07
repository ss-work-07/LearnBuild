import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
// The serverless function lives in /api (Vercel turns every file there into an endpoint, so its test lives here).
import { POST } from '../../api/transcribe';

const reply = (transcript: string) => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify({ transcript, corrected: '', tip: '' }) }] } }] }), { status: 200 });
const req = () => new Request('http://app.test/api/transcribe', {
  method: 'POST', headers: { 'content-type': 'application/json', origin: 'http://app.test', host: 'app.test', 'x-forwarded-for': `10.0.0.${Math.floor(Math.random() * 250)}` },
  body: JSON.stringify({ audio: 'UklGRg==', question: '', lang: 'en', focus: 'pp' }),
});
const modelOf = (url: string) => url.match(/models\/([^:]+):/)![1];

describe('transcription retries on a backup model (Gemini was slow or failing 1 call in 4 in testing)', () => {
  beforeEach(() => { process.env.GEMINI_API_KEY = 'test'; delete process.env.GEMINI_MODEL; delete process.env.GEMINI_BACKUP_MODEL; });
  afterEach(() => { vi.unstubAllGlobals(); });

  it('uses the main model when it answers', async () => {
    const calls: string[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string) => { calls.push(modelOf(url)); return reply('I had went home.'); }));
    const r = await POST(req());
    expect(await r.json()).toMatchObject({ transcript: 'I had went home.' });
    expect(calls).toEqual(['gemini-2.5-flash']);
  });

  it('falls back when the main model errors (503 overloaded)', async () => {
    const calls: string[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string) => { calls.push(modelOf(url)); return calls.length === 1 ? new Response('overloaded', { status: 503 }) : reply('I am having lunch.'); }));
    const r = await POST(req());
    expect(r.status).toBe(200);
    expect(await r.json()).toMatchObject({ transcript: 'I am having lunch.' });
    expect(calls).toEqual(['gemini-2.5-flash', 'gemini-3.5-flash-lite']);
  });

  it('reports "busy" (429) only when both models are rate-limited', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('quota', { status: 429 })));
    expect((await POST(req())).status).toBe(429);
  });

  it('reports 502 when both models fail, so the app switches to typing', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('down', { status: 500 })));
    expect((await POST(req())).status).toBe(502);
  });
});
