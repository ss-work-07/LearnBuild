import { useEffect, useState } from 'preact/hooks';
import type { Lang, Section, Step } from './content';
import { FORMS, LEARN, SPEAK, DAY2, DAY3, DAY7, LEARN_SKILL, REPAIR, DIAG, DIAG_B, U2LEARN, U2SPEAK, U2POST, U2DAY2, U2DAY7, UNITS, SLIPS, LINES, FIX_MODEL, ALL_STAGES } from './content';
import { diagnose, type SlipId, type SlipResult, type CheckKind } from './slips';

export interface Answer { a: string; ok: boolean; score?: number; code?: string | null; ms: number; src?: 'gemini' | 'typed' | 'none'; tries?: number }
export interface State {
  v: 2;
  onboarded: boolean;
  lang: Lang;
  mic: 'yes' | 'no' | null;
  inputPref?: 'type' | 'mic';
  learnSkipped?: boolean;               // aced the quick check and went straight to Meera           // last choice between speaking and typing, kept across steps
  form: 'A' | 'B';                     // which form is the pre-test (counterbalanced)
  pos: Partial<Record<Section, number>>;
  done: Partial<Record<Section, number>>; // finished-at timestamps
  ans: Record<string, Answer>;          // keys like "pre:M1", "post:M1", "day2:X1"
  learn: Record<string, { first: boolean; a?: string }>;
  conf: { pre?: number; post?: number };
  started: number;
  secTime: Partial<Record<Section, number>>; // ms spent per section
  retForced?: boolean;
  goal?: 'week' | 'month' | 'work';     // why they are here (asked in onboarding); drives the plan on Home
  uses: { at: number; where: string }[]; // real-world uses they report (the transfer metric)
  plan?: string;                         // implementation intention: where they will use it next
  via?: string;                          // came from a shared mock-interview link
  preview?: boolean;                     // Product preview: mock interview + Unit 2 (off = the assignment's single past-perfect module)
  labs?: boolean;                        // show parked v3 features (memory curve, habit, badge, calendar)
  cohort?: string;                       // placement-cell batch code from the link (?c=CODE)
  name?: string;                         // only if they choose to send their report to a placement officer
  diagRound?: number;                    // 0 = first mock interview; each re-diagnosis alternates form A/B
  plans?: Partial<Record<'1' | '2', { anchor: string; hour: number }>>; // if-then plan per unit: "after <anchor>, at <hour>"
  exp?: { fb: 'prompt' | 'recast' };     // A/B: first-miss feedback style (logged with every miss)
  ratings?: Partial<Record<string, number>>; // Kirkpatrick L1: usefulness 1-3 per unit
  outcome?: { interview?: 'yes' | 'no'; callback?: 'yes' | 'no' | 'waiting'; at?: number }; // Kirkpatrick L4 (self-report)
  events: { k: string; id?: string; at: number; [x: string]: unknown }[];
}
const KEY = 'chuka-v2';
const phoneLangs = (): string[] => (typeof navigator === 'undefined' ? [] : [...(navigator.languages || []), navigator.language]).filter(Boolean);
/** Phone set to a Hindi-belt language (hi, mr, ur, bho, mai): we can confidently suggest Hinglish. */
export const hindiPhone = () => phoneLangs().some(l => /^(hi|mr|ur|bho|mai)(-|$)/i.test(l));
/** Phone set to another Indian language: suggest English, since we only have a Hindi bridge so far. */
export const otherIndianPhone = () => phoneLangs().some(l => /^(ta|te|kn|ml|bn|gu|pa|or|as)(-|$)/i.test(l));
/** Pre-selection: most Indian phones say en-IN even for Hindi speakers, so en-IN keeps the Hinglish default
 *  of the target learner; other Indian languages get English. The learner confirms on the first screen. */
export function deviceLang(): Lang { return otherIndianPhone() && !hindiPhone() ? 'en' : 'hi'; }
const fresh = (): State => ({
  v: 2, onboarded: false, lang: deviceLang(), mic: null, form: Math.random() < 0.5 ? 'A' : 'B',
  pos: {}, done: {}, ans: {}, learn: {}, conf: {}, started: Date.now(), secTime: {}, events: [], uses: [], exp: { fb: 'prompt' },
});
function load(): State {
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.v === 2) return { uses: [], ...s, exp: { fb: 'prompt' } }; } catch { /* private mode */ } // prompts-first for everyone: the A/B is a planned experiment, not live
  return fresh();
}
let S: State = load();
const subs = new Set<() => void>();
export const get = () => S;
export function set(fn: (s: State) => void) {
  fn(S); S = { ...S };
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* quota / private mode */ }
  subs.forEach(f => f());
}
export function reset() { const lang = S.lang; S = fresh(); S.lang = lang; set(() => {}); }
export function useStore(): State {
  const [, tick] = useState(0);
  useEffect(() => { const f = () => tick(x => x + 1); subs.add(f); return () => { subs.delete(f); }; }, []);
  return S;
}
export function log(k: string, extra: Record<string, unknown> = {}) {
  set(s => { s.events.push({ k, at: Date.now(), ...extra }); if (s.events.length > 500) s.events.shift(); });
}
export const t = (o: { hi: string; en: string } | string) => typeof o === 'string' ? o : o[S.lang] ?? o.en;

/* ---------- sections ---------- */
export function steps(sec: Section): Step[] {
  if (sec === 'pre') return [...FORMS[S.form], { kind: 'conf', id: 'confPre' }];
  if (sec === 'post') return [...FORMS[S.form === 'A' ? 'B' : 'A'], { kind: 'conf', id: 'confPost' }];
  if (sec === 'learn') return [...LEARN, ...missedSkills().map(k => REPAIR[k])];
  if (sec === 'speak') return SPEAK;
  if (sec === 'day3') return DAY3;
  if (sec === 'day7') return DAY7;
  if (sec === 'diag') return (S.diagRound || 0) % 2 ? DIAG_B : DIAG;
  if (sec === 'fix') return quickFix();
  if (sec === 'u2day2') return U2DAY2;
  if (sec === 'u2learn') return U2LEARN;
  if (sec === 'u2speak') return U2SPEAK;
  if (sec === 'u2post') return U2POST;
  if (sec === 'u2day7') return U2DAY7;
  return DAY2;
}
/** Mastery loop: skills where any Learn item was missed on the first try get one fresh item at the end of Learn. */
export function missedSkills(): ('M' | 'F' | 'D')[] {
  const miss = new Set<'M' | 'F' | 'D'>();
  Object.entries(S.learn).forEach(([k, v]) => { const m = k.match(/^learn:(\w+)/); const sk = m && LEARN_SKILL[m[1]]; if (sk && !v.first) miss.add(sk); });
  // Overuse is this learner's main error: a missed "when to use had" item in the quick check also earns the extra item.
  if (['D1', 'D2', 'D3'].some(id => S.ans[`pre:${id}`] && !S.ans[`pre:${id}`].ok)) miss.add('D');
  return (['M', 'F', 'D'] as const).filter(k => miss.has(k));
}
export const ORDER: Section[] = ['pre', 'learn', 'speak', 'post', 'day2', 'day3', 'day7'];
export const ROUTABLE: Section[] = ['diag', 'fix', ...UNITS.flatMap(u => u.sections)];
export const unitOf = (sec: Section) => UNITS.find(u => u.sections.includes(sec)) ?? null;
export const DAY_MS = 20 * 3600e3;
/** Expanding intervals after the final check: ~1 day, ~3 days, ~7 days (each gap counted from the previous check). */
const GAP: Partial<Record<Section, [Section, number]>> = { day2: ['post', DAY_MS], day3: ['day2', 44 * 3600e3], day7: ['day3', 92 * 3600e3], u2day2: ['u2post', 44 * 3600e3], u2day7: ['u2post', 164 * 3600e3] };
/** A spaced check opens at the start of the calendar day its gap ends on, and never on the same day as the previous step.
 *  Day-level, so "tomorrow" in a reminder and the time the check opens always agree. */
export function dueFrom(prev: number, gapMs: number): number {
  const day = (n: number) => { const d = new Date(n); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const nextDay = new Date(day(prev)); nextDay.setDate(nextDay.getDate() + 1);
  return Math.max(day(prev + gapMs), nextDay.getTime());
}
export function dueAt(sec: Section): number | null { const g = GAP[sec]; return g && S.done[g[0]] ? dueFrom(S.done[g[0]]!, g[1]) : null; }
/** Minutes to finish a unit now (the spaced checks come later and are 1 minute each). */
export const unitMins = (id: 1 | 2) => unitSections(id).filter(k => !GAP[k]).reduce((n, k) => n + (ALL_STAGES.find(x => x.key === k)?.mins || 0), 0);
export function unlocked(sec: Section): boolean {
  if (sec === 'diag') return true;
  if (sec === 'fix') return !!S.done.diag;
  const order = unitOf(sec)?.sections ?? ORDER;
  const i = order.indexOf(sec);
  if (i === 0) return true;
  const g = GAP[sec];
  if (g) return !!S.done[g[0]] && (Date.now() >= dueAt(sec)! || !!S.retForced);
  return !!S.done[order[i - 1]];
}
/** Next open section inside a unit (default: Unit 1). */
/** Default (assignment) mode keeps Unit 1 to pre → lesson → post → next-day check; day 3 and day 7 belong to the product preview. */
export const unitSections = (unit: 1 | 2): Section[] => UNITS.find(u => u.id === unit)!.sections.filter(k => S.preview || (k !== 'day3' && k !== 'day7'));
export const nextSection = (unit: 1 | 2 = 1): Section | null => unitSections(unit).find(k => !S.done[k] && unlocked(k)) || null;

/* ---------- diagnose → fix → prove ---------- */
export function profile(): Record<SlipId, SlipResult> | null {
  if (!S.done.diag) return null;
  return diagnose(steps('diag').map(d => {
    const q = d as Extract<Step, { kind: 'speak' }>;
    return { q: q.ask!, said: S.ans[`diag:${q.id}`]?.a || '', probes: q.probes || [], cfg: q.cfg };
  }));
}
export type UnitState = 'none' | 'started' | 'fixed' | 'proven';
/** fixed = spoken item right on the final check; proven = spoken item right again a week later. */
export function unitState(id: 1 | 2): UnitState {
  const u = UNITS.find(x => x.id === id)!;
  if (S.ans[u.proofKey]?.ok) return 'proven';
  if (S.ans[u.fixKey]?.ok) return 'fixed';
  return u.sections.some(k => S.pos[k] || S.done[k]) ? 'started' : 'none';
}
/** Readiness = slips found that we can teach, and how many are proven a week later. */
export function readiness() {
  const p = profile(); if (!p) return null;
  const found = (Object.keys(p) as SlipId[]).filter(k => p[k].status === 'slip');
  const teachable = found.filter(k => SLIPS[k].unit);
  const proven = teachable.filter(k => unitState(SLIPS[k].unit!) === 'proven');
  const fixed = teachable.filter(k => ['fixed', 'proven'].includes(unitState(SLIPS[k].unit!)));
  return { p, found, teachable, fixed, proven, ready: teachable.length > 0 ? proven.length === teachable.length : found.length === 0 };
}
/** The slip to fix first: the first one found, preferring slips we have a unit for. */
export function topSlip(): { slip: SlipId; ev: SlipResult['evidence'][number] } | null {
  const p = profile(); if (!p) return null;
  const order: SlipId[] = (['pp', 'state', 'since'] as SlipId[]).filter(k => p[k].status === 'slip').sort((a, b) => (SLIPS[a].unit ? 0 : 1) - (SLIPS[b].unit ? 0 : 1));
  return order.length ? { slip: order[0], ev: p[order[0]].evidence[0] } : null;
}
/** Gagné events 6-7 in the first session: say your own answer again, fixed. Built from the learner's own diagnostic sentence. */
function quickFix(): Step[] {
  const top = topSlip(); if (!top) return [];
  const { slip, ev } = top;
  let model = FIX_MODEL[ev.q] || '';
  if (ev.hit) { const w = ev.said.trim().split(/\s+/); w.splice(ev.hit.at, ev.hit.len, ev.hit.fix); model = w.join(' '); }
  LINES.fixmodel = model;   // so the model can be played aloud (device voice)
  const check: CheckKind | undefined = slip === 'state' ? 'state' : slip === 'since' ? 'since' : ev.hit ? 'overuse' : undefined;
  const d = steps('diag').find(x => x.kind === 'speak' && x.ask === ev.q) as Extract<Step, { kind: 'speak' }> | undefined;
  return [{ kind: 'speak', id: 'F1', mode: 'roleplay', ask: ev.q, check, cfg: check ? null : d?.cfg ?? null, model: model ? 'fixmodel' : undefined,
    starter: model ? model.split(/\s+/).slice(0, 3).join(' ') + ' …' : undefined,
    prompt: { hi: 'Wahi jawab phir se bolo, is baar sahi. Pichli baar underline wala hissa galat tha.', en: 'Say the same answer again, this time fixed. Last time, the underlined part was the slip.' } }];
}
/** Re-diagnosis after a day-7 proof: switch to the parallel form and start fresh (the previous profile is logged). */
export function startRediagnosis() {
  const p = profile();
  log('rediagnose', { round: (S.diagRound || 0) + 1, prev: p ? { pp: p.pp.status, state: p.state.status, since: p.since.status } : null });
  set(x => { x.diagRound = (x.diagRound || 0) + 1; delete x.done.diag; delete x.done.fix; x.pos.diag = 0; x.pos.fix = 0;
    Object.keys(x.ans).filter(k => k.startsWith('diag:') || k.startsWith('fix:')).forEach(k => delete x.ans[k]); });
}

/** A compact, consented summary a learner can send to their placement officer (no audio, no answers). */
export function reportCode(): string {
  const r = readiness(); if (!r) return '';
  const st = (k: SlipId) => r.p[k].status[0];                       // s | c | u
  const un = (k: SlipId) => SLIPS[k].unit ? unitState(SLIPS[k].unit!)[0] : '-'; // n | s | f | p
  const data = { n: S.name || '', c: S.cohort || '', t: Date.now(), s: { pp: st('pp') + un('pp'), state: st('state') + un('state'), since: st('since') + un('since') } };
  const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(data)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return 'CHK1.' + b64;
}
export function day2Due(): number | null { return dueAt('day2'); }
/** The next spaced check that is scheduled but not done yet. */
export function nextReview(): { sec: Section; at: number } | null {
  for (const k of (S.preview ? ['day2', 'day3', 'day7'] : ['day2']) as Section[]) { if (!S.done[k]) { const at = dueAt(k); return at ? { sec: k, at } : null; } }
  return null;
}

/* ---------- memory strength: a simple forgetting curve R = exp(-t / S) ----------
   Stability S starts at 1 day after the final check, grows x2.5 with each passed spaced check, shrinks x0.6 with a failed one.
   Shown on Home so the learner can see why the next check is timed when it is. Illustrative, not a clinical model. */
export function memory(now = Date.now()) {
  if (!S.done.post) return null;
  let S0 = 1.2, last = S.done.post;
  for (const k of ['day2', 'day3', 'day7'] as const) {
    if (!S.done[k]) break;
    const sc = score(k); S0 *= sc.right / Math.max(1, sc.total) >= 0.75 ? 2.5 : 0.6; last = S.done[k]!;
  }
  const days = (now - last) / 864e5;
  return { r: Math.exp(-days / S0), stability: S0, last, curve: (d: number) => Math.exp(-d / S0) };
}

/* ---------- scoring ---------- */
export function score(sec: Section) {
  const items = steps(sec).filter(x => 'test' in x && x.test) as (Step & { id: string; skill: string })[];
  const by: Record<string, [number, number]> = {};
  let right = 0;
  items.forEach(q => {
    const a = S.ans[`${sec}:${q.id}`]; by[q.skill] = by[q.skill] || [0, 0]; by[q.skill][1]++;
    if (a?.ok) { by[q.skill][0]++; right++; }
  });
  return { right, total: items.length, by, answered: items.filter(q => S.ans[`${sec}:${q.id}`]).length };
}
