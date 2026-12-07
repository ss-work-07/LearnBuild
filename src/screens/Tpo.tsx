import { useState } from 'preact/hooks';
import { Copy, Download, Users, Link2, Trash2 } from 'lucide-preact';
import { SLIPS } from '../lib/content';
import type { SlipId } from '../lib/slips';
import { log } from '../lib/store';
import { Btn, Bar } from '../components/ui';

/* Placement-officer pilot. Deliberately serverless (a concierge MVP): students send a consented code over WhatsApp,
   the officer pastes the chat here. Replace with a backend once one paid pilot is signed (PRODUCT-STRATEGY.md §8). */
type Row = { n: string; c: string; t: number; s: Record<SlipId, string> };
const KEY = 'chuka-tpo';
const SLIP_IDS: SlipId[] = ['pp', 'state', 'since'];
const STATUS: Record<string, string> = { s: 'Slip', c: 'Clean', u: 'Not heard' };
const UNIT: Record<string, string> = { n: 'not started', s: 'in progress', f: 'fixed', p: 'proven', '-': 'no unit yet' };

export function parseCodes(text: string): Row[] {
  const out: Row[] = [];
  for (const m of text.matchAll(/CHK1\.([A-Za-z0-9_-]+)/g)) {
    try {
      const b = m[1].replace(/-/g, '+').replace(/_/g, '/');
      const j = JSON.parse(decodeURIComponent(escape(atob(b + '==='.slice((b.length + 3) % 4)))));
      if (j && j.s) out.push({ n: String(j.n || '—').slice(0, 60), c: String(j.c || ''), t: +j.t || 0, s: j.s });
    } catch { /* skip a damaged code */ }
  }
  return out;
}
const load = (): Row[] => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
/** Ready = every slip we can teach is proven a week later (a student with no slips is ready). */
/** Ready = every slip heard is proven a week later. A slip with no unit yet is still open, so the student is not ready. */
const proven = (r: Row) => SLIP_IDS.every(k => r.s[k]?.[0] !== 's' || r.s[k]?.[1] === 'p');

export function Tpo({ desktop }: { desktop: boolean }) {
  const [rows, setRows] = useState<Row[]>(load());
  const [paste, setPaste] = useState('');
  const [batch, setBatchRaw] = useState(() => localStorage.getItem(KEY + '-batch') || '');
  const setBatch = (v: string) => { setBatchRaw(v); try { localStorage.setItem(KEY + '-batch', v); } catch { /* private mode */ } };
  const [copied, setCopied] = useState('');
  const save = (r: Row[]) => { setRows(r); localStorage.setItem(KEY, JSON.stringify(r)); };
  const code = batch.trim() ? batch.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '-').slice(0, 24) : '';
  const link = code ? `${location.origin}/?c=${encodeURIComponent(code)}#/learn/diag` : '';

  const add = () => {
    const found = parseCodes(paste);
    const by = new Map(rows.map(r => [r.n + '|' + r.c, r]));
    found.forEach(r => { const k = r.n + '|' + r.c; if (!by.has(k) || by.get(k)!.t < r.t) by.set(k, r); }); // keep each student's latest
    save([...by.values()]); setPaste(''); log('tpo_import', { n: found.length });
  };
  const n = rows.length;
  const pct = (f: (r: Row) => boolean) => n ? Math.round(rows.filter(f).length / n * 100) : 0;
  const csv = () => {
    const head = ['name', 'batch', 'updated', ...SLIP_IDS.flatMap(k => [`${k}_found`, `${k}_unit`])].join(',');
    const body = rows.map(r => [r.n, r.c, new Date(r.t).toISOString().slice(0, 10), ...SLIP_IDS.flatMap(k => [STATUS[r.s[k]?.[0]] || '', UNIT[r.s[k]?.[1]] || ''])].map(x => `"${String(x).replace(/"/g, '""')}"`).join(','));
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([[head, ...body].join('\n')], { type: 'text/csv' })); a.download = 'batch-readiness.csv'; a.click();
  };

  return (
    <div class={`page tpo ${desktop ? 'desk' : ''}`}>
      <header class="page-head"><div><p class="eyebrow">{'For placement officers · pilot'}</p><h1 class="page-title">Batch interview readiness</h1></div></header>

      <section class="card">
        <p class="eyebrow"><Link2 size={14} /> 1. Send your batch the mock interview</p>
        <div class="row wrap"><input class="field sm" value={batch} placeholder="Batch name, e.g. BCom 2026 Section A" onInput={e => setBatch((e.target as HTMLInputElement).value)} /></div>
        {link && <><p class="tpo-link">{link}</p>
          <div class="row wrap"><Btn kind="secondary" class="sm" onClick={async () => { await navigator.clipboard?.writeText(`3-minute interview English check before placements. Answer Meera's 5 questions out loud, then send your report back to me. ${link}`); setCopied('Copied. Paste it in your batch WhatsApp group.'); log('tpo_link'); }}><Copy size={15} />Copy message for WhatsApp</Btn></div>
          {copied && <p class="muted">{copied}</p>}</>}
      </section>

      <section class="card">
        <p class="eyebrow"><Users size={14} /> 2. Paste the reports students send you</p>
        <p class="muted">Paste whole WhatsApp messages or an exported chat. Each report is a code starting CHK1. Students choose whether to send it. It contains slip status only: no audio, no sentences.</p>
        <textarea class="field" rows={4} value={paste} placeholder="Chuka interview-readiness report from Asha… CHK1.eyJu…" onInput={e => setPaste((e.target as HTMLTextAreaElement).value)} />
        <div class="row"><Btn class="sm" disabled={!/CHK1\./.test(paste)} onClick={add}>Add {parseCodes(paste).length || ''} report{parseCodes(paste).length === 1 ? '' : 's'}</Btn></div>
      </section>

      {n > 0 && <>
        <section class="score-row">
          <div class="card score"><p class="eyebrow">Students</p><p class="big-num">{n}</p></div>
          <div class="card score accent"><p class="eyebrow">Ready</p><p class="big-num">{pct(proven)}<small>%</small></p><p class="muted">every slip heard, proven a week later</p></div>
          <div class="card score"><p class="eyebrow">Started fixing</p><p class="big-num">{pct(r => SLIP_IDS.some(k => r.s[k]?.[0] === 's' && 'sfp'.includes(r.s[k]?.[1])))}<small>%</small></p></div>
        </section>
        <section class="card">
          <p class="eyebrow">Where the batch slips</p>
          <div class="skills">{SLIP_IDS.map(k => { const c = rows.filter(r => r.s[k]?.[0] === 's').length; return (
            <div class="skill"><p class="skill-name">{SLIPS[k].name.en}</p><div class="skill-bar"><span>Has slip</span><Bar value={c} total={n} /><em>{c}/{n}</em></div>
              {SLIPS[k].unit && c > 0 && (() => { const f = rows.filter(r => r.s[k]?.[0] === 's' && 'fp'.includes(r.s[k]?.[1])).length, p = rows.filter(r => r.s[k] === 'sp').length; return <>
                <div class="skill-bar"><span>Fixed</span><Bar value={f} total={c} /><em>{f}/{c}</em></div><div class="skill-bar"><span>Proven</span><Bar value={p} total={c} /><em>{p}/{c}</em></div></>; })()}
              <p class="muted">e.g. <s>{SLIPS[k].wrong}</s></p></div>); })}</div>
        </section>
        <section class="card table-wrap">
          <table>
            <thead><tr><th>Student</th><th>Batch</th>{SLIP_IDS.map(k => <th>{SLIPS[k].name.en}</th>)}<th>Updated</th></tr></thead>
            <tbody>{rows.sort((a, b) => a.n.localeCompare(b.n)).map(r => <tr><td>{r.n}</td><td>{r.c}</td>{SLIP_IDS.map(k => <td><span class={`pill ${r.s[k]?.[0] !== 's' ? 'neutral' : r.s[k]?.[1] === 'p' ? 'ok' : r.s[k]?.[1] === 'f' ? 'fixed' : 'bad'}`}>{STATUS[r.s[k]?.[0]]}{r.s[k]?.[0] === 's' ? ` · ${UNIT[r.s[k]?.[1]]}` : ''}</span></td>)}<td>{new Date(r.t).toLocaleDateString()}</td></tr>)}</tbody>
          </table>
        </section>
        <div class="row wrap"><Btn kind="secondary" class="sm" onClick={csv}><Download size={15} />Export CSV</Btn><Btn kind="danger" class="sm" onClick={() => { if (confirm('Remove all reports from this device?')) save([]); }}><Trash2 size={15} />Clear</Btn></div>
      </>}
      <p class="note">Pilot: reports stay in this browser only. We never use results to screen candidates: they are for training, with each student's consent.</p>
    </div>
  );
}
