// Detectors for the grammar slips the diagnostic listens for. Deterministic, like checker.ts: AI only transcribes.
// Each detector works on the learner's own words (split on spaces) so the UI can underline exactly what they said.
import { analyze, normalize, isV3, BADP, BASE, v2of, type Verdict, type SceneCfg } from './checker';

export type SlipId = 'pp' | 'state' | 'since';
export interface Hit { at: number; len: number; wrong: string; fix: string }

const clean = (w: string) => w.toLowerCase().replace(/[’`´]/g, "'").replace(/[^a-z0-9']/g, '');
const words = (s: string) => s.trim().split(/\s+/).filter(Boolean);

/* ---------- 1. stative verbs in the progressive: "I am having 2 years of experience" ---------- */
const STATIVE: Record<string, [string, string]> = { // -ing: [base, 3rd person]
  having: ['have', 'has'], knowing: ['know', 'knows'], understanding: ['understand', 'understands'], wanting: ['want', 'wants'],
  liking: ['like', 'likes'], belonging: ['belong', 'belongs'], needing: ['need', 'needs'], owning: ['own', 'owns'],
  preferring: ['prefer', 'prefers'], believing: ['believe', 'believes'], possessing: ['possess', 'possesses'],
};
const PAST: Record<string, string> = { have: 'had', know: 'knew', understand: 'understood', want: 'wanted', like: 'liked', belong: 'belonged', need: 'needed', own: 'owned', prefer: 'preferred', believe: 'believed', possess: 'possessed' };
const DYNAMIC_HAVE = /^(lunch|dinner|breakfast|tea|coffee|fun|food|a|an)$/;
const DYNAMIC_AFTER_A = /^(meeting|call|party|good|great|hard|tough|bad|chat|discussion|baby|look|bath|shower|rest|break)$/;
export function detectState(text: string): Hit | null {
  const w = words(text), c = w.map(clean);
  for (let i = 0; i < c.length - 1; i++) {
    let be = c[i], subj = '';
    const m = be.match(/^([a-z]+)'(m|s|re)$/); if (m) { subj = w[i].slice(0, w[i].indexOf("'")); be = m[2] === 'm' ? 'am' : m[2] === 's' ? 'is' : 'are'; }
    if (!['am', 'is', 'are', 'was', 'were'].includes(be)) continue;
    let j = i + 1; while (['also', 'really', 'still', 'currently', 'now'].includes(c[j])) j++;
    const v = STATIVE[c[j]]; if (!v) continue;
    if (c[j] === 'having' && DYNAMIC_HAVE.test(c[j + 1] || '') && (!/^(a|an)$/.test(c[j + 1]) || DYNAMIC_AFTER_A.test(c[j + 2] || ''))) continue;
    const past = be === 'was' || be === 'were';
    const verb = past ? PAST[v[0]] : (be === 'is' ? v[1] : v[0]);
    return { at: i, len: j - i + 1, wrong: w.slice(i, j + 1).join(' '), fix: subj ? `${subj} ${verb}` : verb };
  }
  return null;
}
/** Did they use the stative verb the right way ("I have 2 years", "I know Java")? */
export const usesStateRight = (text: string) => !detectState(text) && /\b(i|we|you|they|he|she)\s+(also\s+)?(have|has|know|knows|understand|own)\b/i.test(text);

/* ---------- 2. "since" + a length of time: "I am working here since 2 years" ---------- */
const NUM = /^(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|a|an|many|few|several|couple)$/;
const UNIT = /^(years?|months?|weeks?|days?|hours?|yrs?)$/;
export function detectSince(text: string): Hit | null {
  const w = words(text), c = w.map(clean);
  for (let i = 0; i < c.length; i++) {
    if (c[i] !== 'since') continue;
    let j = i + 1, last = false;
    if (['the', 'last', 'past'].includes(c[j])) { while (['the', 'last', 'past'].includes(c[j])) j++; last = true; }
    if (!NUM.test(c[j] || '')) continue;
    let k = j + 1; while (['of', 'half', 'couple', 'few', 'more', 'and', 'a'].includes(c[k])) k++;
    if (!UNIT.test(c[k] || '')) continue;
    const fr = last ? 'for the last' : 'for';
    // "I am doing MBA since 2 years": swapping only the preposition leaves "I am doing MBA for 2 years", still wrong.
    // With am/is/are + -ing before it, the fix covers the verb too: "have been doing MBA for".
    for (let b = i - 1; b >= Math.max(0, i - 7); b--) {
      const m = c[b].match(/^([a-z]+)'(m|s|re)$/), be = m ? (m[2] === 'm' ? 'am' : m[2] === 's' ? 'is' : 'are') : c[b];
      if (!['am', 'is', 'are'].includes(be)) continue;
      if (!/ing$/.test(c[b + 1] || '') || STATIVE[c[b + 1]]) break;   // stative "-ing" is the other slip; leave it to detectState
      const subj = m ? w[b].slice(0, w[b].indexOf("'")) + ' ' : '';
      const mid = w.slice(b + 1, i).join(' ');
      return { at: b, len: j - b, wrong: w.slice(b, j).join(' '), fix: `${subj}${be === 'is' ? 'has' : 'have'} been ${mid} ${fr}` };
    }
    return { at: i, len: j - i, wrong: w.slice(i, j).join(' '), fix: fr };
  }
  return null;
}
export const usesSinceRight = (text: string) => !detectSince(text) && /\b(for\s+(\d+|one|two|three|four|five|six|seven|eight|nine|ten|a|an|the\s+(last|past))\b|since\s+(19|20)\d\d|since\s+(january|february|march|april|may|june|july|august|september|october|november|december|last\s+year|college|childhood))/i.test(text);

/* ---------- 3. "had" for a single past event: "I had joined TCS in 2022" ---------- */
export function detectHadOveruse(text: string): Hit | null {
  // A real past moment ("when I reached", "by the time", "before", "after I…") can license "had": stay quiet.
  // But "after that", "and then", "first … then" only tell events in order, so "had" there is overuse.
  if (/\b(when|by the time|before|already)\b/i.test(text) || /\bafter (?!that\b|this\b)/i.test(text)) return null;
  const w = words(text), c = w.map(clean);
  for (let i = 0; i < c.length - 1; i++) {
    if (c[i] !== 'had' && !/'d$/.test(c[i])) continue;
    const v = c[i + 1];
    if (c[i] !== 'had' && !(isV3(v) || BADP.has(v))) continue;
    if (!(isV3(v) || BADP.has(v) || BASE.has(v))) continue;
    if (v === 'to' || v === 'a' || v === 'an' || v === 'the') continue; // "had to", "had a…" are not past perfect
    const fix = BASE.has(v) && !isV3(v) ? BASE.get(v)! : v2of(v);
    return c[i] === 'had' ? { at: i, len: 2, wrong: `${w[i]} ${w[i + 1]}`, fix } : { at: i, len: 2, wrong: `${w[i]} ${w[i + 1]}`, fix: `${w[i].replace(/'d$/i, '')} ${fix}` };
  }
  return null;
}

/* ---------- Verdicts for the speaking steps of Unit 2 (same shape as checker.ts) ---------- */
export function stateVerdict(text: string): Verdict {
  if (normalize(text).length < 3) return { code: 'short', score: 0 };
  const h = detectState(text);
  if (h) return { code: 'state', v: h.wrong, fix: h.fix, score: 1, at: h.at, len: h.len };
  return usesStateRight(text) ? { code: 'ok', score: 3 } : { code: 'nohave', score: 1 };
}

export function sinceVerdict(text: string): Verdict {
  if (normalize(text).length < 3) return { code: 'short', score: 0 };
  const h = detectSince(text);
  if (h) return { code: 'since', v: h.wrong, fix: h.fix, score: 1, at: h.at, len: h.len };
  return usesSinceRight(text) ? { code: 'ok', score: 3 } : { code: 'nosince', score: 1 };
}
/** For a single past event: any "had + 3rd form" is the slip; plain simple past is right. */
export function overuseVerdict(text: string): Verdict {
  if (normalize(text).length < 3) return { code: 'short', score: 0 };
  const h = detectHadOveruse(text);
  return h ? { code: 'overuse', v: h.wrong, fix: h.fix, score: 1, at: h.at, len: h.len } : { code: 'ok', score: 3 };
}
export type CheckKind = 'pp' | 'state' | 'since' | 'overuse';
export function verdictFor(kind: CheckKind | undefined, text: string, cfg?: SceneCfg | null): Verdict {
  return kind === 'state' ? stateVerdict(text) : kind === 'since' ? sinceVerdict(text) : kind === 'overuse' ? overuseVerdict(text) : analyze(text, cfg);
}

/* ---------- The diagnostic: a slip profile from five spoken answers ---------- */
export type Probe = 'state' | 'since' | 'overuse' | 'ppuse';
export interface Evidence { q: string; said: string; hit?: Hit; verdict?: Verdict }
export interface SlipResult { status: 'slip' | 'clean' | 'unheard'; evidence: Evidence[] }

export function diagnose(answers: { q: string; said: string; probes: Probe[]; cfg?: SceneCfg | null }[]): Record<SlipId, SlipResult> {
  const out: Record<SlipId, SlipResult> = { pp: { status: 'unheard', evidence: [] }, state: { status: 'unheard', evidence: [] }, since: { status: 'unheard', evidence: [] } };
  const mark = (id: SlipId, slip: boolean, ev: Evidence) => {
    const r = out[id];
    if (slip) { if (r.status !== 'slip') r.evidence = []; r.status = 'slip'; r.evidence.push(ev); }
    else if (r.status === 'unheard') { r.status = 'clean'; r.evidence.push(ev); }
  };
  for (const a of answers) {
    const said = (a.said || '').trim(); if (!said || said === '(not sure)') continue;
    if (a.probes.includes('state')) { const h = detectState(said); if (h) mark('state', true, { q: a.q, said, hit: h }); else if (usesStateRight(said)) mark('state', false, { q: a.q, said }); }
    if (a.probes.includes('since')) { const h = detectSince(said); if (h) mark('since', true, { q: a.q, said, hit: h }); else if (usesSinceRight(said)) mark('since', false, { q: a.q, said }); }
    if (a.probes.includes('overuse')) { const h = detectHadOveruse(said); if (h) mark('pp', true, { q: a.q, said, hit: h }); }
    if (a.probes.includes('ppuse')) {
      const v = analyze(said, a.cfg);
      if (v.code === 'ok' || v.code === 'nolater') mark('pp', false, { q: a.q, said, verdict: v });
      else if (v.code !== 'short') mark('pp', true, { q: a.q, said, verdict: v });
    }
  }
  return out;
}
