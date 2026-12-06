// Protects the Gemini key from being used as a free proxy.
// 1. Origin check: only this app's own pages (or ALLOWED_ORIGINS) may call.
// 2. Per-IP rate limit and a daily cap. In-memory, so best-effort per server instance:
//    fine for a free-tier demo; use Vercel KV / Upstash if traffic grows.

const hits = new Map<string, number[]>();
let day = new Date().toDateString(), dayCount = 0;

export function guard(req: Request): Response | null {
  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || '';
  const allowed = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  // Browsers always send Origin on POST. No Origin = a script, not our app.
  if (!origin) return json({ error: 'origin required' }, 403);
  let oh = ''; try { oh = new URL(origin).host; } catch { /* bad origin */ }
  if (oh !== host && !allowed.includes(origin)) return json({ error: 'origin not allowed' }, 403);
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < 60_000);
  const perMin = +(process.env.RATE_PER_MIN || 12);
  if (list.length >= perMin) return json({ error: 'slow down' }, 429);
  list.push(now); hits.set(ip, list);
  if (new Date().toDateString() !== day) { day = new Date().toDateString(); dayCount = 0; }
  if (++dayCount > +(process.env.DAILY_CAP || 800)) return json({ error: 'daily cap reached' }, 429);
  return null;
}

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
