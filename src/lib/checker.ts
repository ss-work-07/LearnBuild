// Deterministic grammar checker for the one structure this unit teaches:
// had + 3rd form for an action that was already done before a past moment.
// It is the single source of truth for scores and verdicts. AI output (transcripts,
// suggested corrections) is passed THROUGH this checker before a learner sees it.

export type Code = 'ok' | 'form' | 'nohad' | 'order' | 'both' | 'has' | 'nolater' | 'short' | 'state' | 'nohave' | 'since' | 'nosince' | 'overuse' | 'scene';
export interface Verdict { code: Code; v?: string; fix?: string; score: number /* 0-3 rubric */; at?: number; len?: number /* word span of the slip, for underlining */ }
/** first: verbs of the earlier action; later: verbs of the past moment.
 *  about: word stems from the scene (scored checks only). An answer with none of them is about a different situation. */
export interface SceneCfg { first: string[]; later: string[]; about?: string[] }

const IRR = 'be was been|go went gone|eat ate eaten|see saw seen|come came come|take took taken|write wrote written|give gave given|begin began begun|drink drank drunk|run ran run|speak spoke spoken|break broke broken|forget forgot forgotten|choose chose chosen|do did done|fall fell fallen|get got got|leave left left|buy bought bought|bring brought brought|catch caught caught|teach taught taught|think thought thought|find found found|lose lost lost|make made made|pay paid paid|say said said|send sent sent|sleep slept slept|spend spent spent|tell told told|meet met met|sell sold sold|sit sat sat|stand stood stood|win won won|hear heard heard|keep kept kept|feel felt felt|put put put|cut cut cut|shut shut shut|read read read|become became become|drive drove driven|ride rode ridden|wake woke woken|fly flew flown|grow grew grown|know knew known|throw threw thrown|wear wore worn|steal stole stolen|hide hid hidden|ring rang rung|sing sang sung|swim swam swum|lead led led|build built built|hold held held|understand understood understood|show showed shown'
  .split('|').map(x => x.split(' ') as [string, string, string]);

const VT: Record<string, [string, string, string]> = {};
IRR.forEach(f => { VT[f[0]] = f; });
export const reg = (b: string) =>
  /e$/.test(b) ? b + 'd' : /[^aeiou]y$/.test(b) ? b.slice(0, -1) + 'ied'
  : /^(stop|plan|drop|shop|skip)$/.test(b) ? b + b.slice(-1) + 'ed' : b + 'ed';
export const forms = (b: string): [string, string, string] => VT[b] || [b, reg(b), reg(b)];

const V3 = new Set(IRR.map(f => f[2]));
const V2 = new Set(IRR.map(f => f[1]));
const BADP = new Map(IRR.filter(f => f[1] !== f[2]).map(f => [f[1], f[2]]));   // went -> gone
const BASE = new Map(IRR.filter(f => f[0] !== f[2]).map(f => [f[0], f[2]]));   // go -> gone
'start finish close reach arrive open call end stop die cook miss decide move happen wait play watch work clean complete board depart pass reply book order join land rain log train expire check change plan'
  .split(' ').forEach(b => { if (!BASE.has(b)) BASE.set(b, reg(b)); });
BASE.delete('be'); // "had be" is too rare to coach; avoid false hits on "had been"
// Irregular verbs given a regular ending: "had payed", "had goed", "had eated" -> the real 3rd form.
const WRONG_REG = new Map(IRR.filter(f => reg(f[0]) !== f[2] && reg(f[0]) !== f[1]).map(f => [reg(f[0]), f[2]]));
['payed', 'layed', 'sayed'].forEach((w, i) => WRONG_REG.set(w, ['paid', 'laid', 'said'][i]));

const isV3 = (w: string) => !WRONG_REG.has(w) && (V3.has(w) || (/ed$/.test(w) && w.length > 3));
const isPast = (w: string) => (V2.has(w) && w !== 'had') || (/ed$/.test(w) && w.length > 3);
const SKIP = new Set(['already', 'just', 'not', 'never', 'all', 'also', 'completely', 'fully', 'even', 'only']);

export function normalize(s: string): string[] {
  let t = String(s || '').toLowerCase().replace(/[’`´]/g, "'");
  // Expand 'd only when it means "had": followed by (adverb +) a 3rd form. "I'd like" stays as is.
  t = t.replace(/\b([a-z]+)'d\s+((?:already|just|not|never)\s+)?([a-z]+)/g,
    (m, p, adv = '', v) => (isV3(v) || BADP.has(v) || BASE.has(v)) ? `${p} had ${adv}${v}` : m);
  t = t.replace(/\bhadn't\b/g, 'had not');
  return t.replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
}

/** Analyse a free sentence. With a scene config we also check WHICH action carries "had". */
export function analyze(text: string, cfg?: SceneCfg | null): Verdict {
  const w = normalize(text);
  if (w.length < 3) return { code: 'short', score: 0 };
  // An answer about a different situation can't show the scene's order (scored checks only).
  if (cfg?.about?.length && !w.some(x => cfg.about!.some(a => x.startsWith(a)))) return { code: 'scene', score: 0 };
  // The scene decides: a verb named as the earlier action is never also "the past moment" (e.g. "leave" in "the bus had left").
  const later = cfg ? cfg.later.filter(b => !cfg.first.includes(b)) : [];
  let first = false, laterHad = false, generic = false, hads = 0;
  let form: { v: string; fix: string } | null = null;
  w.forEach((x, i) => {
    if (x !== 'had') return;
    hads++;
    let j = i + 1; while (SKIP.has(w[j])) j++;
    const v = w[j] || '';
    if (BADP.has(v)) { form = form || { v, fix: BADP.get(v)! }; return; }
    if (WRONG_REG.has(v)) { form = form || { v, fix: WRONG_REG.get(v)! }; return; }
    if (BASE.has(v)) { form = form || { v, fix: BASE.get(v)! }; return; }
    if (cfg && cfg.first.some(b => forms(b)[2] === v)) { first = true; return; }
    if (cfg && later.some(b => forms(b).includes(v))) { laterHad = true; return; }
    if (isV3(v)) generic = true;
  });
  const prevOk = (i: number) => w[i - 1] !== 'had' && !SKIP.has(w[i - 1]);
  const hasLater = cfg
    ? w.some((x, i) => prevOk(i) && later.some(b => forms(b)[1] === x))
    : w.some((x, i) => prevOk(i) && isPast(x));
  const hasPP = /\b(has|have)\s+(already\s+)?[a-z]+(ed|en|one|ft|ne|ht|wn)\b/.test(w.join(' '));

  // Rubric (0-3): +1 had on the earlier action, +1 correct 3rd form, +1 later action in simple past
  if (form) { const f = form as { v: string; fix: string }; return { code: 'form', v: f.v, fix: f.fix, score: 1 + (hasLater ? 1 : 0) }; }
  if (cfg) {
    if (first && laterHad) return { code: 'both', score: 2 };
    if (laterHad) return { code: 'order', score: 1 };
    if (first || generic) return hasLater ? { code: 'ok', score: 3 } : { code: 'nolater', score: 2 };
  } else {
    if (hads > 1) return { code: 'both', score: 2 };
    if (generic) return hasLater ? { code: 'ok', score: 3 } : { code: 'nolater', score: 2 };
  }
  return { code: hasPP ? 'has' : 'nohad', score: hasLater ? 1 : 0 };
}

/** Edit distance <= 2 between longer words: "answerd" ~ "answered". */
function near(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 2 || a.length < 4) return false;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length] <= 2;
}

/** Check a gap-fill answer against accepted answers, with a diagnosis when wrong. */
export function checkBlank(input: string, accept: string[], verb?: string): Verdict {
  const n = normalize(input).join(' ');
  if (accept.some(a => n === a || (' ' + n + ' ').includes(' ' + a + ' '))) return { code: 'ok', score: 3 };
  // "had answer": we know the verb, so name its 3rd form even when it isn't in our irregular list.
  if (verb && new RegExp(`\\bhad (already )?${verb}\\b`).test(n)) return { code: 'form', v: verb, fix: forms(verb)[2], score: 1 };
  // A small spelling slip in the right form ("had answerd") is a spelling issue, not a missing "had".
  const typo = verb ? n.match(/\bhad (?:already )?([a-z]+)\b/) : null;
  if (verb && typo && typo[1] !== forms(verb)[2] && near(typo[1], forms(verb)[2])) return { code: 'form', v: typo[1], fix: forms(verb)[2], score: 2 };
  const r = analyze('x when y ' + n, null);
  return r.code === 'form' || r.code === 'has' ? r : { code: 'nohad', score: 0 };
}

/** Simple past of a 3rd form ("joined" -> "joined", "gone" -> "went"). Used to write the fix for "had" overuse. */
export function v2of(w: string): string {
  const f = IRR.find(x => x[2] === w && x[2] !== x[0]); if (f) return f[1];
  if (BADP.has(w)) return w;          // "had went": the simple past is already there
  return w;
}
export { isV3, BADP, BASE };
