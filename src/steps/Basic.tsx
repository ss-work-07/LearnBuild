import { useEffect, useRef, useState } from 'preact/hooks';
import { Play, Pause, Lightbulb } from 'lucide-preact';
import type { Step } from '../lib/content';
import { LINES, MSG } from '../lib/content';
import { checkBlank } from '../lib/checker';
import { play, stop, buzz, prefetch } from '../lib/audio';
import { t, log, get, set, profile, steps, unitSections } from '../lib/store';
import { analyze } from '../lib/checker';
import { UNITS, SLIPS, ALL_STAGES } from '../lib/content';
import { Said } from '../screens/Report';
import { Line, Sentence, Timeline, Legend, Say, BusScene } from '../components/ui';
import type { StepProps } from './types';

type Of<K extends Step['kind']> = Extract<Step, { kind: K }>;
const NS = { hi: 'Pata nahi', en: 'Not sure' };
const NEXT = { hi: 'Aage', en: 'Next' };
const CONT = { hi: 'Aage badho', en: 'Continue' };
const CHECK = { hi: 'Check karo', en: 'Check' };
const msg = (code: string, v?: string, fix?: string) => t(MSG[code].m).replace('{v}', v || '').replace('{fix}', fix || '');

/** Number keys pick options on a laptop. */
function useKeys(n: number, pick: (k: number) => void, on = true) {
  useEffect(() => {
    if (!on) return;
    const h = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT' || (e.target as HTMLElement)?.tagName === 'TEXTAREA') return;
      const k = +e.key; if (k >= 1 && k <= n) { e.preventDefault(); pick(k - 1); }
    };
    addEventListener('keydown', h); return () => removeEventListener('keydown', h);
  }, [n, pick, on]);
}

function Stem({ step }: { step: { stem: string; say?: string } }) {
  const html = step.stem.split(/(_{4,})/).map((p, i) => /_{4,}/.test(p) ? <span key={i} class="blank" aria-label="blank" /> : p);
  return <div class="stem-row">{step.say && <Say id={step.say} />}<p class="stem">{html}</p></div>;
}

/* ---------- multiple choice (test + lesson) ---------- */
export function Choice({ step, act, fb, record, next, desktop }: StepProps<Of<'choice'>>) {
  const [sel, setSel] = useState<number | null>(null);
  const [bad, setBad] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const pick = (k: number) => {
    if (step.test) { setSel(k); return; }
    if (done) return;
    const o = step.opts[k];
    if (k === step.ans) {
      setDone(true); buzz('ok'); record({ a: o.t, ok: bad.length === 0, tries: bad.length + 1 });
      fb({ kind: 'ok', title: t(MSG.ok.t), body: o.why ? t(o.why).replace(/^(Bilkul|Exactly|Sahi|Right)[.!]s*/, '') : undefined });
    } else {
      const nb = [...bad, k]; setBad(nb); buzz('bad');
      if (nb.length >= 2) { setDone(true); record({ a: o.t, ok: false, tries: nb.length }); fb({ kind: 'bad', title: t({ hi: 'Koi baat nahi', en: 'No problem' }), body: `${o.why ? t(o.why) + ' ' : ''}${t({ hi: 'Sahi jawab:', en: 'Answer:' })} ${step.opts[step.ans].t}` }); }
      else fb({ kind: 'bad', title: t({ hi: 'Almost! Ek baar aur', en: 'Almost! Try once more' }), body: o.why ? t(o.why) : undefined });
    }
  };
  useKeys(step.opts.length + (step.test ? 1 : 0), k => pick(step.test && k === step.opts.length ? -1 : k));
  useEffect(() => {
    if (step.test) act({ label: t(NEXT), disabled: sel === null, hint: t({ hi: 'Pehle ek option chuno', en: 'Choose an option first' }), onClick: () => {
      record({ a: sel === -1 ? '(not sure)' : step.opts[sel!].t, ok: sel === step.ans }); next();
    } });
    else act({ label: t(CONT), disabled: !done, hint: t({ hi: 'Sahi option chuno', en: 'Choose the right option' }), onClick: next });
  }, [sel, done, get().lang]);
  const cls = (k: number) => step.test ? (sel === k ? 'sel' : '') : done && k === step.ans ? 'ok' : bad.includes(k) ? 'bad' : '';
  return (
    <div>
      <Stem step={step} />
      {step.note && <p class="note">{t(step.note)}</p>}
      <p class="ask">{t(step.ask)}</p>
      <div class="opts" role="radiogroup">
        {step.opts.map((o, k) => <button role="radio" aria-checked={sel === k} class={`opt ${cls(k)}`} onClick={() => pick(k)}>{desktop && <kbd>{k + 1}</kbd>}{o.t}</button>)}
        {step.test && <button role="radio" aria-checked={sel === -1} class={`opt ns ${sel === -1 ? 'sel' : ''}`} onClick={() => setSel(-1)}>{desktop && <kbd>{step.opts.length + 1}</kbd>}{t(NS)}</button>}
      </div>
    </div>
  );
}

/* ---------- gap fill ---------- */
export function Blank({ step, act, fb, record, next }: StepProps<Of<'blank'>>) {
  const [v, setV] = useState('');
  const [ns, setNs] = useState(false);
  const [tries, setTries] = useState(0);
  const [done, setDone] = useState(false);
  const check = () => {
    const r = checkBlank(v, step.accept, step.verb); const n = tries + 1; setTries(n);
    if (r.code === 'ok') { setDone(true); buzz('ok'); record({ a: v, ok: n === 1, tries: n }); fb({ kind: 'ok', title: t(MSG.ok.t), body: t(MSG.ok.m) }); return; }
    buzz('bad');
    if (n >= 2) { setDone(true); record({ a: v, ok: false, code: r.code, tries: n }); fb({ kind: 'bad', title: t({ hi: 'Koi baat nahi', en: 'No problem' }), body: `${msg(r.code, r.v, r.fix)} ${t({ hi: 'Sahi jawab:', en: 'Answer:' })} ${step.accept[0]}` }); }
    else fb({ kind: 'bad', title: t(MSG[r.code].t), body: msg(r.code, r.v, r.fix) });
  };
  useEffect(() => {
    if (step.test) act({ label: t(NEXT), disabled: !v.trim() && !ns, hint: t({ hi: 'Jawab likho ya "Pata nahi" chuno', en: 'Type an answer or choose "Not sure"' }), onClick: () => {
      if (ns) record({ a: '(not sure)', ok: false });
      else { const r = checkBlank(v, step.accept, step.verb); record({ a: v, ok: r.code === 'ok', code: r.code }); }
      next();
    } });
    else act(done ? { label: t(CONT), onClick: next } : { label: t(CHECK), disabled: !v.trim(), onClick: check });
  }, [v, ns, done, tries, get().lang]);
  return (
    <div>
      <Stem step={step} />
      <p class="ask">{t({ hi: 'Khaali jagah bharo. Verb:', en: 'Fill the gap. Verb:' })} <span class="verb">{step.verb}</span></p>
      <input class="field" value={v} disabled={done} autocomplete="off" autocapitalize="off" spellcheck={false} enterkeyhint="done"
        placeholder={t({ hi: 'Yahan likho', en: 'Type here' })} aria-label="Your answer"
        onInput={e => { setV((e.target as HTMLInputElement).value); setNs(false); }}
        onKeyDown={e => { if (e.key === 'Enter' && v.trim()) { e.preventDefault(); (document.querySelector('.act .btn.primary') as HTMLButtonElement)?.click(); } }} />
      <div class="row">
        {step.test
          ? <button class={`chip-btn ${ns ? 'sel' : ''}`} aria-pressed={ns} onClick={() => { setNs(!ns); setV(''); }}>{t(NS)}</button>
          : step.hint && !done && <button class="chip-btn" onClick={() => { fb({ kind: 'info', title: 'Hint', body: t(step.hint!) }); log('hint', { id: step.id }); }}><Lightbulb size={16} />Hint</button>}
      </div>
    </div>
  );
}

/* ---------- several small questions on one screen ---------- */
export function Rows({ step, act, fb, record, next, desktop }: StepProps<Of<'rows'>>) {
  const [st, setSt] = useState<{ ok?: boolean; bad: number[] }[]>(step.rows.map(() => ({ bad: [] })));
  const pick = (i: number, k: number) => {
    const r = step.rows[i]; const s = st[i]; if (s.ok) return;
    const n = st.slice();
    if (k === r.ans) { n[i] = { ...s, ok: true }; buzz('ok'); record({ a: `${i}:${r.opts[k]}`, ok: s.bad.length === 0 }); }
    else { n[i] = { ...s, bad: [...s.bad, k] }; buzz('bad'); }
    setSt(n); fb(null);
  };
  const all = st.every(s => s.ok);
  const tried = st.every(s => s.ok || s.bad.length > 0);
  useEffect(() => { act({ label: t(CONT), disabled: !all, hint: tried ? t({ hi: 'Jahan ↺ hai, wahan phir se chuno', en: 'Choose again where you see ↺' }) : t({ hi: 'Har sawaal ka jawab do', en: 'Answer each one' }), onClick: next }); }, [all, tried, get().lang]);
  useEffect(() => { prefetch(step.rows.map(r => r.say!).filter(Boolean)); }, []);
  return (
    <div>
      <h2>{t(step.title)}</h2>
      {step.intro && <p class="lead">{t(step.intro)}</p>}
      {step.rows.map((r, i) => (
        <div class={`card rowq ${st[i].ok ? 'is-ok' : ''}`}>
          {r.say ? <Line id={r.say} marks={!!st[i].ok} /> : <p class="stem sm">{r.text}</p>}
          <div class="opts two">
            {r.opts.map((o, k) => <button class={`opt ${st[i].ok && k === r.ans ? 'ok' : st[i].bad.includes(k) ? 'bad' : ''}`} onClick={() => pick(i, k)}>{o}</button>)}
          </div>
          {(st[i].ok || st[i].bad.length > 0) && <p class={`row-hint ${st[i].ok ? '' : 'warn'}`}>{t(r.hint)}</p>}
          {st[i].ok && r.tl && <Timeline a={r.tl[0]} b={r.tl[1]} compact plain={r.tlPlain} />}
        </div>
      ))}
      {desktop && <p class="kbd-hint">Tip: use your mouse or tap. Press <kbd>Enter</kbd> to continue.</p>}
    </div>
  );
}

/* ---------- story with sequential playback ---------- */
export function Story({ step, act, fb, record, next }: StepProps<Of<'story'>>) {
  const [cur, setCur] = useState(-1);
  const [run, setRun] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [bad, setBad] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const stopRef = useRef(false);
  useEffect(() => { prefetch(step.lines); return () => { stopRef.current = true; stop(); }; }, []);
  const playAll = async () => {
    if (playing) { stopRef.current = true; stop(); setPlaying(false); setCur(-1); return; }
    stopRef.current = false; setPlaying(true); setRun(r => r + 1); log('story_play');
    for (let i = 0; i < step.lines.length; i++) { if (stopRef.current) break; setCur(i); await play(step.lines[i]); await new Promise(r => setTimeout(r, 250)); }
    setPlaying(false); setCur(-1);
  };
  const pick = (k: number) => {
    if (done) return;
    if (k === step.ans) { setDone(true); buzz('ok'); record({ a: t(step.opts[k]), ok: bad.length === 0 }); fb({ kind: 'ok', title: t(MSG.ok.t), body: t(step.ok) }); }
    else { setBad([...bad, k]); buzz('bad'); fb({ kind: 'bad', title: t({ hi: 'Ek baar aur', en: 'Once more' }), body: t(step.bad) }); }
  };
  useKeys(step.opts.length, pick);
  useEffect(() => { act({ label: t(CONT), disabled: !done, hint: t({ hi: 'Neeche wale sawaal ka jawab do', en: 'Answer the question below' }), onClick: next }); }, [done, get().lang]);
  return (
    <div>
      <div class="story-head">
        <div><p class="eyebrow">{t({ hi: 'Ek kahani', en: 'A short story' })}</p><h2>{step.title ?? "Rahul's interview day"}</h2></div>
        <button class="play-all" onClick={playAll}>{playing ? <Pause size={18} /> : <Play size={18} />}{playing ? t({ hi: 'Roko', en: 'Stop' }) : t({ hi: 'Kahani suno', en: 'Play story' })}</button>
      </div>
      {step.scene === 'bus' && <>
        <div class="card scene-card">
          <BusScene run={run} />
          <Timeline a="bus left" b="Rahul reached" ta="9:00" tb="9:05" compact anim key={run} />
        </div>
        <Legend />
      </>}
      <div class="card story">
        {step.lines.map((id, i) => <div class={`story-line ${cur === i ? 'now' : ''}`}><Line id={id} /></div>)}
      </div>
      <p class="ask">{t(step.ask)}</p>
      <div class="opts two">
        {step.opts.map((o, k) => <button class={`opt ${done && k === step.ans ? 'ok' : bad.includes(k) ? 'bad' : ''}`} onClick={() => pick(k)}>{t(o)}</button>)}
      </div>
    </div>
  );
}

/* ---------- a generic teaching card (Unit 2 onwards: content, not code) ---------- */
export function Card({ step, act, next }: StepProps<Of<'card'>>) {
  useEffect(() => { act({ label: t(CONT), onClick: next }); }, [get().lang]);
  return (
    <div>
      <p class="eyebrow">{t(step.eyebrow)}</p>
      <h2>{t(step.title)}</h2>
      <p class="lead">{t(step.body)}</p>
      {step.lines && <div class="card story">{step.lines.map(id => <div class="story-line"><Line id={id} marks={false} /></div>)}</div>}
      {step.pairs && <div class="card pairs">{step.pairs.map(p => <div class="pair"><p class="l1">{t(p.l1)}</p><Line id={p.line} marks={false} /></div>)}</div>}
      {step.callout && <div class="callout warn"><p>{t(step.callout)}</p>{step.calloutLine && <Line id={step.calloutLine} marks={false} />}</div>}
    </div>
  );
}

/* ---------- teaching screens ---------- */
export function Teach({ step, act, next }: StepProps<Of<'teach'>>) {
  useEffect(() => { act({ label: step.view === 'recap' ? t({ hi: 'Final check shuru karo', en: 'Start the final check' }) : t(CONT), onClick: next }); }, [get().lang]);
  const hi = get().lang === 'hi';
  if (step.view === 'rule') return (
    <div>
      <p class="eyebrow">{t({ hi: 'Ek rule', en: 'The one rule' })}</p>
      <h2>{t({ hi: 'Past moment se PEHLE kya ho chuka tha?', en: 'What was already done BEFORE a past moment?' })}</h2>
      <div class="card rule-card">
        <BusScene still />
        <Timeline a="bus left" b="Rahul reached" ta="9:00" tb="9:05" />
        <Line id="n3" big />
      </div>
      <div class="formula" aria-label="had plus 3rd form"><span class="g1 chip lg"><i>1</i>had</span><b>+</b><span class="g1 chip lg">3rd form</span></div>
      <p class="lead">{t({ hi: '"When he reached" ek past moment hai ②. Bus us moment se pehle ja chuki thi ①. Us pehle wale kaam ke liye: had + 3rd form.', en: '"When he reached" is a past moment ②. The bus had left before that moment ①. For that earlier action: had + 3rd form.' })}</p>
      <p class="note">{t({ hi: '"By the time I left…" bhi ek past moment hai, bilkul "When I left…" jaisa.', en: '"By the time I left…" marks a past moment too, just like "When I left…".' })}</p>
    </div>
  );
  if (step.view === 'bridge') return hi ? (
    <div>
      <p class="eyebrow">Hindi se jodo</p>
      <h2>Yeh idea aap pehle se jaante hain</h2>
      <p class="lead">Hindi mein hum <b>"chuka tha / chuki thi / chuke the"</b> bolte hain. English mein wahi hai <b>had + 3rd form</b>.</p>
      <div class="card pairs">
        <div class="pair"><p class="l1">Bus ja <b>chuki thi</b>.</p><Line id="b1" /></div>
        <div class="pair"><p class="l1">Interview shuru ho <b>chuka tha</b>.</p><Line id="b2" /></div>
      </div>
      <div class="callout warn"><p><b>Dhyaan do:</b> "Main Goa gaya/gayi <b>tha</b>" ka matlab "had gone" nahi hai. Woh bas simple past hai:</p><Line id="d1" /><p>"had" tabhi, jab matlab ho <b>"pehle hi ho chuka tha"</b>.</p></div>
    </div>
  ) : (
    <div>
      <p class="eyebrow">A simple way to think</p>
      <h2>"had" means: already, before that moment</h2>
      <p class="lead">Read <b>had + 3rd form</b> as "this was already finished before the other thing happened".</p>
      <div class="card pairs">
        <div class="pair"><Line id="b1" /><p class="l1">= It was already gone when Rahul arrived.</p></div>
        <div class="pair"><Line id="b2" /><p class="l1">= It was already going on when he arrived.</p></div>
      </div>
      <div class="callout warn"><p><b>Careful:</b> "had" does not mean "very old past". With no other past moment, use simple past:</p><Line id="d1" /></div>
    </div>
  );
  if (step.view === 'table') return (
    <div>
      <p class="eyebrow">{t({ hi: 'Banane ka tareeka', en: 'How to make it' })}</p>
      <h2>had + 3rd form</h2>
      <p class="lead">{t({ hi: 'Good news: "had" kabhi nahi badalta. I had, she had, they had. Sab ke liye same.', en: 'Good news: "had" never changes. I had, she had, they had. Same for everyone.' })}</p>
      <div class="card table-wrap"><table>
        <thead><tr><th>1st form</th><th>2nd form</th><th>3rd form <small>(after had)</small></th></tr></thead>
        <tbody>{[['start', 'started', 'started'], ['finish', 'finished', 'finished'], ['leave', 'left', 'left'], ['go', 'went', 'gone'], ['eat', 'ate', 'eaten'], ['see', 'saw', 'seen'], ['come', 'came', 'come']]
          .map(r => <tr class={r[1] !== r[2] ? 'diff' : ''}><td>{r[0]}</td><td>{r[1]}</td><td class="v3">{r[2]}</td></tr>)}</tbody>
      </table></div>
      <p class="note">{t({ hi: 'Zyaadatar verbs aasaan hain (started, finished). Galti wahan hoti hai jahan 2nd aur 3rd form alag hain: went/gone, ate/eaten. Agli screen pe bina table ke practice.', en: 'Most verbs are easy (started, finished). Mistakes happen where the 2nd and 3rd forms differ: went/gone, ate/eaten. Next screen: practice without the table.' })}</p>
    </div>
  );
  return (
    <div>
      <p class="eyebrow">{t({ hi: 'Yaad rakho', en: 'Remember' })}</p>
      <h2>{t({ hi: '3 cheezein', en: '3 things' })}</h2>
      <ol class="steps-list">
        <li><b>1</b><span>{t({ hi: 'Kisi past moment se pehle ho chuka kaam: ', en: 'Already done before a past moment: ' })}<span class="g1 chip"><i>1</i>had + 3rd form</span></span></li>
        <li><b>2</b><span>{t({ hi: '3rd form: had gone, had eaten, had seen. "had went" nahi.', en: '3rd form: had gone, had eaten, had seen. Never "had went".' })}</span></li>
        <li><b>3</b><span>{t({ hi: 'Koi doosra past moment nahi, ya kaam order mein bata rahe ho? Simple past: I went, I ate.', en: 'No other past moment, or telling actions in order? Simple past: I went, I ate.' })}</span></li>
      </ol>
      <div class="card"><Timeline a="team started" b="you joined" ta="Jan" tb="Jun" compact /><Line id="r2" /></div>
    </div>
  );
}

/* ---------- tap tiles to build a sentence ---------- */
// Names carry their own capitals; the sentence's first word is lowercase on its tile so casing can't give away the order.
const fmt = (s: string) => s.charAt(0).toUpperCase() + s.slice(1) + '.';
export function Build({ step, act, fb, record, next }: StepProps<Of<'build'>>) {
  const [pick, setPick] = useState<number[]>([]);
  const [tries, setTries] = useState(0);
  const [done, setDone] = useState(false);
  const s = pick.map(k => step.tiles[k]).join(' ');
  const check = () => {
    const n = tries + 1; setTries(n);
    if ([step.target, ...step.alt].includes(s)) { setDone(true); buzz('ok'); record({ a: s, ok: n === 1, tries: n }); fb({ kind: 'ok', title: t(MSG.ok.t), body: t({ hi: 'HR ne CV pehle hi padh liya tha, Rahul baad mein baitha.', en: 'The HR manager read the CV first; Rahul sat down later.' }) }); return; }
    buzz('bad');
    const hadOnLater = / had (already )?sat down/.test(' ' + s);
    const why = pick.some(k => step.tiles[k] === 'has') ? t(MSG.has.m) : hadOnLater ? t({ hi: '"had" kis kaam pe hai? Rahul baad mein baitha. "had" sirf us kaam pe jo pehle ho chuka tha.', en: 'Which action has "had"? Rahul sat down later. "had" goes only on what was already done.' }) : t({ hi: 'Order dobara dekho. "When Rahul sat down" se shuru karo, phir batao kya ho chuka tha.', en: 'Check the order. Start with "When Rahul sat down", then say what was already done.' });
    if (n >= 3) { setDone(true); record({ a: s, ok: false, tries: n }); fb({ kind: 'bad', title: t({ hi: 'Koi baat nahi', en: 'No problem' }), body: `${t({ hi: 'Sahi sentence:', en: 'Correct sentence:' })} ${fmt(step.target)}` }); }
    else fb({ kind: 'bad', title: t({ hi: 'Almost! Ek baar aur', en: 'Almost! Try once more' }), body: why });
  };
  useEffect(() => { act(done ? { label: t(CONT), onClick: next } : { label: t(CHECK), disabled: pick.length < 4, hint: t({ hi: 'Words tap karo', en: 'Tap the words' }), onClick: check }); }, [pick, done, tries, get().lang]);
  return (
    <div>
      <h2>{t({ hi: 'Sentence banao', en: 'Build the sentence' })}</h2>
      <p class="lead">{t({ hi: 'Words ko sahi order mein tap karo. Ek word extra hai, aur "already" chaho toh chhod sakte ho.', en: 'Tap the words in the right order. One word does not belong, and "already" is optional.' })}</p>
      <div class="answer-zone" aria-live="polite">
        {pick.length ? pick.map(k => <button class="tile in" disabled={done} onClick={() => { setPick(pick.filter(x => x !== k)); fb(null); }}>{step.tiles[k]}</button>) : <span class="ph">{t({ hi: 'Yahan sentence banega', en: 'Your sentence appears here' })}</span>}
      </div>
      <div class="tiles">{step.tiles.map((w, k) => pick.includes(k) ? <span class="tile ghost" aria-hidden="true">{w}</span> : <button class="tile" disabled={done} onClick={() => { setPick([...pick, k]); fb(null); }}>{w}</button>)}</div>
      {done && <div class="card"><Line id={step.say} /></div>}
    </div>
  );
}

/* ---------- find and fix ---------- */
export function Fix({ step, act, fb, record, next }: StepProps<Of<'fix'>>) {
  const [found, setFound] = useState(false);
  const [miss, setMiss] = useState<number[]>([]);
  const [bad, setBad] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  useEffect(() => { act({ label: t(CONT), disabled: !done, hint: found ? t({ hi: 'Sahi word chuno', en: 'Choose the right word' }) : t({ hi: 'Galat word dhundo', en: 'Find the wrong word' }), onClick: next }); }, [done, found, get().lang]);
  return (
    <div>
      <h2>{t({ hi: 'Galti dhundo', en: 'Find the mistake' })}</h2>
      <p class="lead">{t({ hi: 'Ek word galat hai. Us pe tap karo.', en: 'One word is wrong. Tap it.' })}</p>
      <div class="words">{step.words.map((w, k) => (
        <button class={`word ${k === step.wrong && found ? (done ? 'ok' : 'bad') : miss.includes(k) ? 'miss' : ''}`} disabled={found} onClick={() => {
          if (k === step.wrong) { setFound(true); fb({ kind: 'info', title: t({ hi: 'Haan, yahi word!', en: 'Yes, that one!' }), body: t({ hi: '"had" ke baad 3rd form aata hai: gone, went nahi.', en: 'After "had", use the 3rd form: gone, not went.' }) }); }
          else { setMiss([...miss, k]); buzz('bad'); fb({ kind: 'bad', title: t({ hi: 'Yeh word theek hai', en: 'This word is fine' }), body: t({ hi: '"had" ke just baad wala word dekho.', en: 'Look at the word right after "had".' }) }); }
        }}>{k === step.wrong && done ? step.fix[step.fixAns] : w}</button>
      ))}</div>
      {found && !done && <>
        <p class="ask">{t({ hi: '"went" ki jagah kya aayega?', en: 'What should replace "went"?' })}</p>
        <div class="opts three">{step.fix.map((o, k) => <button class={`opt ${bad.includes(k) ? 'bad' : ''}`} onClick={() => {
          if (k === step.fixAns) { setDone(true); buzz('ok'); record({ a: o, ok: !miss.length && !bad.length }); fb({ kind: 'ok', title: t(MSG.ok.t), body: 'go, went, gone → had gone' }); }
          else { setBad([...bad, k]); buzz('bad'); fb({ kind: 'bad', title: t({ hi: 'Ek baar aur', en: 'Once more' }), body: t({ hi: '"had" ke baad 3rd form: go, went, ...?', en: 'After "had", the 3rd form: go, went, ...?' }) }); }
        }}>{o}</button>)}</div>
      </>}
      {done && <div class="card"><Line id={step.say} /></div>}
    </div>
  );
}

/* ---------- confidence ---------- */
export function Conf({ step, act, next }: StepProps<Of<'conf'>>) {
  const [sel, setSel] = useState<number | null>(null);
  useKeys(3, setSel);
  useEffect(() => { act({ label: t(NEXT), disabled: sel === null, onClick: () => { const k = step.id === 'confPre' ? 'pre' : 'post'; set(s => { s.conf[k] = sel!; }); next(); } }); }, [sel, get().lang]);
  return (
    <div>
      <p class="eyebrow">{t({ hi: 'Ek aakhri sawaal', en: 'One last question' })}</p>
      <h2>{t({ hi: 'Aise sentences bolne mein aap kitne confident hain?', en: 'How confident do you feel saying sentences like this?' })}</h2>
      <div class="card"><p class="stem sm"><Sentence text={LINES.cf} marks={step.id === 'confPost'} /></p></div>
      <div class="opts">{[{ hi: 'Bilkul nahi', en: 'Not confident' }, { hi: 'Thoda sa', en: 'A little' }, { hi: 'Kaafi confident', en: 'Quite confident' }].map((o, k) =>
        <button class={`opt ${sel === k ? 'sel' : ''}`} onClick={() => setSel(k)}>{t(o)}</button>)}</div>
    </div>
  );
}

/* ---------- Unit intro: Gagné events 1-3 in one screen ----------
   1 Gain attention: the learner's OWN sentence from the mock interview, slip underlined.
   2 State the objective, including how and when it will be checked (day 7, new questions).
   3 Recall: "how would you say it now?" is answered by the unit's first practice; here we show what they said before. */
export function Intro({ step, act, next }: StepProps<Of<'intro'>>) {
  useEffect(() => { act({ label: t({ hi: 'Shuru karte hain', en: "Let's start" }), onClick: next }); }, [get().lang]);
  const u = UNITS.find(x => x.id === step.unit)!;
  const pr = profile()?.[u.slip];
  const fromDiag = pr?.status === 'slip' ? pr.evidence.find(e => e.hit || e.verdict) : undefined;
  // Without the mock interview, Unit 1's hook is the learner's own spoken pre-test answer (Gagné event 1).
  const preAns = step.unit === 1 ? get().ans['pre:P1'] : undefined;
  const preStep = step.unit === 1 ? steps('pre').find(x => x.id === 'P1') as Extract<Step, { kind: 'speak' }> | undefined : undefined;
  const fromPre = !fromDiag && preAns && preStep && preAns.a && preAns.a !== '(not sure)' ? { q: t(preStep.prompt), said: preAns.a, verdict: analyze(preAns.a, preStep.cfg) } : null;
  const ev = fromDiag || fromPre;
  const slip = SLIPS[u.slip];
  return (
    <div class="intro">
      <p class="eyebrow">{get().preview || step.unit === 2 ? t(u.title) : 'Past perfect'}</p>
      <h2>{fromPre ? t({ hi: 'Quick check mein aapne yeh kaha tha', en: 'In the quick check, you said' }) : ev ? t({ hi: 'Mock interview mein aapne yeh kaha tha', en: 'In your mock interview, you said' }) : t({ hi: 'Interviewer yeh turant notice karte hain', en: 'Interviewers notice this straight away' })}</h2>
      {ev ? <Said ev={ev} /> : <p class="slip-ex"><s>{slip.wrong}</s><br /><b>{slip.right}</b></p>}
      <div class="card objective">
        <p class="eyebrow">{t({ hi: 'Aapka lakshya', en: 'Your goal' })}</p>
        <p>{t(step.objective)}</p>
        <ol class="obj-steps">{unitSections(step.unit).filter(k => k !== 'pre' && k !== 'day3').map(k => ALL_STAGES.find(x => x.key === k)!).map(s => <li>{t(s.title)} ({s.mins} min)</li>)}</ol>
      </div>
    </div>
  );
}
