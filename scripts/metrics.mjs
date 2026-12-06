// Pilot metrics from exported sessions (Settings → tester tools → "Download session").
//   node scripts/metrics.mjs <folder-with-session-json-files>
// One definition per metric, written down in docs/METRICS.md. Small-n pilot tool: prints counts, not just percentages.
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const dir = process.argv[2];
if (!dir) { console.error('Usage: node scripts/metrics.mjs <folder>'); process.exit(1); }
const files = (await readdir(dir)).filter(f => f.endsWith('.json'));
const S = [];
for (const f of files) { try { const j = JSON.parse(await readFile(join(dir, f), 'utf8')); if (j && j.v === 2) S.push(j); } catch { console.warn('skip', f); } }
const n = S.length; if (!n) { console.error('No sessions found.'); process.exit(1); }
const DAY = 864e5;
const pct = (a, b) => b ? `${a}/${b} (${Math.round(a / b * 100)}%)` : '0/0';
const ev = (s, k) => s.events.filter(e => e.k === k);
const first = s => Math.min(s.started || Infinity, ...s.events.map(e => e.at));
const out = [];
const row = (name, v) => out.push(`${name.padEnd(54)} ${v}`);

/* 1. First-session value: a corrected utterance (quick fix solved) within 30 minutes of starting */
const fixed30 = S.filter(s => ev(s, 'solved').some(e => e.sec === 'fix' && e.at - first(s) < 30 * 60e3)).length;
row('Activation: corrected own sentence in first 30 min', pct(fixed30, n));
row('Diagnostic completed', pct(S.filter(s => s.done?.diag || ev(s, 'section_done').some(e => e.sec === 'diag')).length, n));

/* 2. Retention: ONE definition. Active in week k = at least one answered item (any section) in days [7k, 7k+7). */
for (const k of [1, 2, 3]) {
  const eligible = S.filter(s => Date.now() - first(s) >= (k + 1) * 7 * DAY);
  const active = eligible.filter(s => ev(s, 'answer').some(e => e.at - first(s) >= k * 7 * DAY && e.at - first(s) < (k + 1) * 7 * DAY));
  row(`Retention: active in week ${k} (of eligible)`, pct(active.length, eligible.length));
}
const reached = (sec) => S.filter(s => s.done?.[sec]).length;
row('Core loop: day-7 proof completed (Unit 1 | Unit 2)', `${reached('day7')} | ${reached('u2day7')}  (of ${reached('post')} | ${reached('u2post')} who finished the final check)`);
row('Re-diagnosed after a proof (loop continues)', pct(S.filter(s => ev(s, 'rediagnose').length).length, n));
row('If-then plan set | of those, day-7 done', `${S.filter(s => s.plans && Object.keys(s.plans).length).length} | ${S.filter(s => s.plans && (s.done?.day7 || s.done?.u2day7)).length}`);

/* 3. Per-Gagné-event reach: learners who entered at least one screen tagged with event g */
const g = Array.from({ length: 9 }, (_, i) => S.filter(s => ev(s, 'step_enter').some(e => (e.g || []).includes(i + 1))).length);
row('Gagné reach, events 1→9 (learners)', g.join(' → '));

/* 4. Measurement quality: "we heard you wrong" disputes per spoken answer (false-positive proxy; validate with human transcripts) */
const spoken = S.reduce((a, s) => a + ev(s, 'answer').filter(e => e.src === 'gemini').length, 0);
const disputes = S.reduce((a, s) => a + ev(s, 'transcript_dispute').length, 0);
row('Transcript disputes / spoken answers', pct(disputes, spoken));

/* 5. A/B: prompts-first vs recast — self-repair = solved on the 2nd try after a first-miss feedback */
for (const arm of ['prompt', 'recast']) {
  let misses = 0, repaired = 0;
  S.filter(s => s.exp?.fb === arm).forEach(s => ev(s, 'feedback').filter(e => e.n === 1).forEach(f => { misses++; if (ev(s, 'solved').some(x => x.id === f.id && x.tries === 2 && x.at > f.at)) repaired++; }));
  row(`A/B feedback=${arm}: self-repair on 2nd try`, pct(repaired, misses));
}

/* 6. Kirkpatrick, each level measured on its own (levels do not predict each other) */
const ratings = S.flatMap(s => Object.values(s.ratings || {}));
row('L1 Reaction: mean usefulness (1–3)', ratings.length ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(2) + ` (n=${ratings.length})` : 'n/a');
const ok = (s, k) => s.ans?.[k]?.ok;
const l2 = S.filter(s => s.ans?.['post:P1'] || s.ans?.['u2post:V3']);
row('L2 Learning: spoken item right on final check', pct(l2.filter(s => ok(s, 'post:P1') || ok(s, 'u2post:V3')).length, l2.length));
const l3 = S.filter(s => s.ans?.['day7:Z4'] || s.ans?.['u2day7:W2']);
row('L3 Behaviour: spoken item right 7 days later (new question)', pct(l3.filter(s => ok(s, 'day7:Z4') || ok(s, 'u2day7:W2')).length, l3.length));
const iv = S.filter(s => s.outcome?.interview === 'yes');
row('L4 Results (self-report): callback after a real interview', pct(iv.filter(s => s.outcome?.callback === 'yes').length, iv.length));

console.log(`Chuka pilot metrics · ${n} learners · ${new Date().toISOString().slice(0, 10)}\n`);
console.log(out.join('\n'));
