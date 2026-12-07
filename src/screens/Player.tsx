import { useEffect, useRef, useState } from 'preact/hooks';
import { X, BookOpen, Lock, CircleCheck, Repeat } from 'lucide-preact';
import type { Section, Step } from '../lib/content';
import { ALL_STAGES, STEP_P, SEC_P, GAGNE, SEC_GAGNE, GAGNE_NAMES, SLIPS, MSG, type PKey } from '../lib/content';
import { verdictFor } from '../lib/slips';
import { useStore, steps, set, log, t, nextSection, unitOf, startRediagnosis, topSlip, get, score } from '../lib/store';
import { PlanPicker, Outcome } from '../components/Plan';
import { stop } from '../lib/audio';
import { Btn, Bar, Timeline, Line, Meera, Why, WhyCard } from '../components/ui';
import type { Action, Feedback, StepProps } from '../steps/types';
import { Choice, Blank, Rows, Story, Teach, Build, Fix, Conf, Card, Intro } from '../steps/Basic';
import { Speak } from '../steps/Speak';
import { go } from '../lib/nav';
import { toTop, smoothContainer } from '../lib/scroll';

const VIEWS: Record<Step['kind'], (p: StepProps<any>) => preact.JSX.Element> = { choice: Choice, blank: Blank, rows: Rows, story: Story, intro: Intro, card: Card, teach: Teach, build: Build, fix: Fix, conf: Conf, speak: Speak };
const isTest = (sec: Section) => !['learn', 'speak', 'u2learn', 'u2speak', 'fix'].includes(sec);
/** Which principle this screen applies: per step in lessons, per section on the first item of a check. */
const principleOf = (sec: Section, step: Step, i: number): PKey | null => STEP_P[step.id] && !isTest(sec) ? STEP_P[step.id] : isTest(sec) && i === 0 ? SEC_P[sec] ?? null : null;

export function Player({ sec, desktop }: { sec: Section; desktop: boolean }) {
  const s = useStore();
  const list = steps(sec);
  const i = Math.min(s.pos[sec] || 0, list.length);
  const step = list[i];
  const [action, setAction] = useState<Action | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [sheet, setSheet] = useState(false);
  const t0 = useRef(Date.now());
  const enter = useRef(Date.now());
  const body = useRef<HTMLDivElement>(null);
  // Laptop: the lesson column is its own scroll area, so it gets its own smooth scroll (re-made per step).
  useEffect(() => desktop ? smoothContainer(body.current) : undefined, [i, sec, desktop]);
  const stage = ALL_STAGES.find(x => x.key === sec)!;
  const u2 = unitOf(sec)?.id === 2;

  useEffect(() => { t0.current = Date.now(); setFeedback(null); toTop(); document.querySelector('.player-body')?.scrollTo(0, 0); }, [i, sec]);
  // Per-step entry, tagged with its Gagné event(s): lets us see where in the 9 events learners drop off.
  useEffect(() => { if (step) log('step_enter', { sec, id: step.id, i, g: GAGNE[step.id] ?? SEC_GAGNE[sec] ?? null }); }, [i, sec]);
  useEffect(() => { enter.current = Date.now(); log('section_enter', { sec, i }); return () => { stop(); set(x => { x.secTime[sec] = (x.secTime[sec] || 0) + (Date.now() - enter.current); }); }; }, [sec]);
  // Enter = primary action on a laptop
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || (e.target as HTMLElement)?.tagName === 'TEXTAREA') return;
      const el = e.target as HTMLElement;
      if (el?.tagName === 'BUTTON' && !el.matches('.opt, .choice-card, .chip-btn, .tile, .word')) return;
      if (action && !action.disabled) { e.preventDefault(); action.onClick(); }
    };
    addEventListener('keydown', h); return () => removeEventListener('keydown', h);
  }, [action]);

  if (!step) return <SectionDone sec={sec} desktop={desktop} />;

  const record: StepProps['record'] = a => {
    const ms = Date.now() - t0.current;
    set(x => {
      if ('test' in step && step.test) x.ans[`${sec}:${step.id}`] = { ...a, ms };
      else {
        const sub = step.kind === 'rows' ? '.' + a.a.split(':')[0] : '';
        const key = `${sec}:${step.id}${sub}`;
        if (!x.learn[key]) x.learn[key] = { first: a.ok, a: a.a };
      }
    });
    log('answer', { sec, id: step.id, ok: a.ok, code: a.code ?? null, ms, src: a.src ?? null, tries: a.tries ?? 1 });
  };
  const next = () => {
    stop(); setAction(null); setFeedback(null);
    set(x => { x.pos[sec] = i + 1; if (i + 1 >= list.length) { x.done[sec] = Date.now(); if (sec === 'learn') x.learnSkipped = false; } });
    if (i + 1 >= list.length) log('section_done', { sec });
    // The recap's button already says "Start the final check": go there, without an extra "interview done" screen.
    if (i + 1 >= list.length && sec === 'speak' && !get().done.post) go('/learn/post');
  };
  const View = VIEWS[step.kind];
  const test = isTest(sec);
  // Extra-practice items (mastery loop) don't lengthen the lesson on screen: a mistake should never look like a penalty.
  const extra = /^R[MFD]$/.test(step.id);
  const counted = list.filter(x => x.kind !== 'conf' && !/^R[MFD]$/.test(x.id));
  const pos = Math.min(counted.findIndex(x => x.id === step.id) + 1, counted.length) || counted.length;

  return (
    <div class={`player ${desktop ? 'is-desktop' : 'is-mobile'} ${test ? 'is-test' : ''}`}>
      <header class="player-top">
        <button class="icon-btn" aria-label="Close lesson (progress is saved)" onClick={() => go('/')}><X size={22} /></button>
        <div class="player-progress">
          <div class="pp-label"><b>{t(stage.title)}</b><span>{step.kind === 'conf' ? '' : extra ? t({ hi: 'Extra practice', en: 'Extra practice' }) : `${pos} / ${counted.length}`}</span></div>
          <Bar value={Math.min(i, counted.length)} total={counted.length} />
        </div>
        {!test && !desktop && <button class="icon-btn" aria-label="Show the rule" onClick={() => setSheet(true)}><BookOpen size={20} /></button>}
        
      </header>

      <div class="player-main">
        <div class="player-col">
        <div class="player-body" key={`${sec}-${i}`} ref={body}>
          <div class="step-in">
            {/^R[MFD]$/.test(step.id) && <div class="callout mastery"><Repeat size={16} /><p>{t({ hi: 'Pehli baar jaisa ek aur sawaal. Ek baar aur karne se yaad pakki hoti hai.', en: 'One more like the one you found tricky. Doing it once more makes it stick.' })}</p></div>}
            {sec === 'diag' && i === 0 && <div class="callout"><p>{t({ hi: 'Meera 5 interview sawaal poochhegi. Jaise asli interview mein bologe, waise bolo. Hum sirf grammar sunte hain, accent kabhi nahi. Abhi koi feedback nahi; end mein aapki report.', en: 'Meera will ask 5 interview questions. Answer as you would in a real interview. We only listen for grammar, never accent. No feedback yet: your report comes at the end.' })}</p></div>}
            {test && i === 0 && (sec === 'post' || sec === 'u2post') && <div class="callout"><p>{t({ hi: 'Naye sawaal, koi marks nahi. Bas dekhna hai kitna seekha. Is baar hints nahi milenge, taaki result sach dikhaye.', en: 'New questions, no marks. Just a look at what you learned. No hints this time, so the result is honest.' })}</p></div>}
            {test && i === 0 && sec === 'pre' && <div class="callout"><p>{t({ hi: 'Jo sahi lage, woh chuno. Nahi pata toh "Pata nahi" dabao. Andaaza lagane se yeh behtar hai. Yahan koi hint nahi milega.', en: 'Pick what feels right. If you don\'t know, choose "Not sure"; that is better than a guess. There are no hints here.' })}</p></div>}
            <View step={step} sec={sec} act={setAction} fb={setFeedback} record={record} next={next} desktop={desktop} />
          </div>
        </div>
      <footer class="act" aria-live="polite">
        <div class="act-in">
          {feedback && <div class={`fb ${feedback.kind}`} role="status">
            <b>{feedback.title}</b>{feedback.body && <p>{feedback.body}</p>}{feedback.extra}
          </div>}
          {action && <>
            {action.disabled && action.hint && <p class="act-hint">{action.hint}</p>}
            <Btn kind="primary" class="wide" disabled={action.disabled} onClick={action.onClick}>{action.label}{desktop && !action.disabled && <kbd class="on-dark">Enter</kbd>}</Btn>
          </>}
        </div>
      </footer>
        </div>
        {desktop && <CoachRail sec={sec} step={step} test={test} p={principleOf(sec, step, i) ?? (test ? SEC_P[sec] ?? null : null)} g={GAGNE[step.id] ?? SEC_GAGNE[sec] ?? null} />}
      </div>

      {sheet && <div class="sheet-backdrop" onClick={() => setSheet(false)}>
        <div class="sheet" role="dialog" aria-label="The rule" onClick={e => e.stopPropagation()}>
          <div class="sheet-grip" />
          <RuleCard kind={ruleKind(sec)} />
          <Btn kind="secondary" class="wide" onClick={() => setSheet(false)}>{t({ hi: 'Band karo', en: 'Close' })}</Btn>
        </div>
      </div>}
    </div>
  );
}

/** The rule for what this screen practises: the quick fix shows the rule for the learner's own slip. */
function ruleKind(sec: Section): 'pp' | 'state' | 'since' {
  if (sec === 'fix') { const s = topSlip()?.slip; return s === 'state' ? 'state' : s === 'since' ? 'since' : 'pp'; }
  return unitOf(sec)?.id === 2 ? 'state' : 'pp';
}
function RuleCard({ kind }: { kind: 'pp' | 'state' | 'since' }) {
  if (kind === 'since') return (
    <div class="rule-mini">
      <p class="eyebrow">{t({ hi: 'Rule', en: 'The rule' })}</p>
      <p class="rule-text">{t({ hi: 'Kitna time → "for". Kab se → "since".', en: 'A length of time → "for". A starting point → "since".' })}</p>
      <p class="rule-text"><s>since 2 years</s> → <b>for 2 years</b> · <b>since 2022</b></p>
      <p class="note">{t({ hi: 'Aur abhi tak chal raha ho toh: "I have been working here for 2 years."', en: 'Still going on? "I have been working here for 2 years."' })}</p>
    </div>
  );
  if (kind === 'state') return (
    <div class="rule-mini">
      <p class="eyebrow">{t({ hi: 'Rule', en: 'The rule' })}</p>
      <p class="rule-text">{t({ hi: 'Jo aapke paas HAI ya aap JAANTE ho: -ing nahi.', en: 'Things you HAVE or KNOW: no -ing.' })}</p>
      <p class="rule-text"><s>I am having</s> → <b>I have</b> · <s>I am knowing</s> → <b>I know</b></p>
      <p class="note">{t({ hi: 'Chal raha kaam? -ing theek: I am having lunch.', en: 'An action in progress? -ing is fine: I am having lunch.' })}</p>
    </div>
  );
  return (
    <div class="rule-mini">
      <p class="eyebrow">{t({ hi: 'Rule', en: 'The rule' })}</p>
      <p class="rule-text"><span class="g1 chip"><i>1</i>had + 3rd form</span> {t({ hi: '= kisi past moment ② se pehle ho chuka tha', en: '= already done before a past moment ②' })}</p>
      <Timeline a="she left the office" b="I called her" compact />
      <Line id="cf" />
      <p class="note">{t({ hi: 'Sirf ek past kaam? Simple past: I went.', en: 'Only one past action? Simple past: I went.' })}</p>
    </div>
  );
}

function CoachRail({ sec, step, test, p, g }: { sec: Section; step: Step; test: boolean; p: PKey | null; g: number[] | null }) {
  if (test) return (
    <aside class="rail">
      {p && <WhyCard p={p} gagne={g ? `Gagné ${g.join('·')} · ${t(GAGNE_NAMES[g[0]])}` : undefined} />}
      <div class="card"><p class="eyebrow"><Lock size={14} /> {t({ hi: 'Test mode', en: 'Test mode' })}</p>
        <p>{t({ hi: 'Check ke dauran hint nahi milte, taaki result sach dikhaye. Nahi pata toh "Pata nahi" chuno.', en: 'No hints during checks, so the result is honest. If you don\'t know, choose "Not sure".' })}</p></div>
      <div class="card shortcuts"><p class="eyebrow">Keyboard</p><p><kbd>1</kbd>–<kbd>5</kbd> choose · <kbd>Enter</kbd> next</p></div>
    </aside>
  );
  return (
    <aside class="rail">
      {p && <WhyCard p={p} gagne={g ? `Gagné ${g.join('·')} · ${t(GAGNE_NAMES[g[0]])}` : undefined} />}
      <div class="card"><RuleCard kind={ruleKind(sec)} /></div>
      {step.kind === 'speak' && <div class="card coach-meera"><Meera size={40} /><p>{t({ hi: 'Sirf grammar check hota hai, accent nahi. Galti karna theek hai, do try milte hain.', en: 'Only grammar is checked, never your accent. Mistakes are fine, you get more than one try.' })}</p></div>}
      <div class="card shortcuts"><p class="eyebrow">Keyboard</p><p><kbd>1</kbd>–<kbd>4</kbd> choose · <kbd>Enter</kbd> continue</p></div>
      {sec === 'learn' && <p class="rail-foot">{t({ hi: 'Progress apne aap save hota hai.', en: 'Progress saves automatically.' })}</p>}
    </aside>
  );
}

const DONE_COPY: Record<Exclude<Section, 'diag'>, { title: { hi: string; en: string }; body: { hi: string; en: string } }> = {
  pre: { title: { hi: 'Starting point save ho gaya', en: 'Your starting point is saved' }, body: { hi: 'Ab Rahul ki kahani se seekhte hain. Score abhi nahi dikhayenge, final check ke baad dono saath mein dekhenge.', en: "Now let's learn with Rahul's story. We'll show your score after the final check, so you can compare." } },
  learn: { title: { hi: 'Rule aa gaya!', en: 'You have the rule!' }, body: { hi: 'Ab asli practice: Meera ke saath interview. Bolkar jawab do, ya type karo.', en: 'Now the real practice: an interview with Meera. Answer out loud, or type.' } },
  speak: { title: { hi: 'Interview ho gaya', en: 'Interview done' }, body: { hi: 'Ab final check. Naye sawaal, koi hint nahi.', en: 'Now the final check. New questions, no hints.' } },
  post: { title: { hi: 'Ho gaya!', en: 'Done!' }, body: { hi: 'Chalo dekhte hain aapne kitna seekha.', en: "Let's see how much you learned." } },
  day2: { title: { hi: 'Shabaash, yaad raha!', en: 'Nice, it stayed with you!' }, body: { hi: 'Ek din baad bhi sab sahi.', en: 'Everything still right, a day later.' } },
  day3: { title: { hi: 'Memory mazboot ho rahi hai', en: 'The memory is getting stronger' }, body: { hi: 'Aakhri check 7th din. Uske baad yeh aapka ho gaya.', en: 'Last check on day 7. After that, it is yours.' } },
  day7: { title: { hi: 'Interview ready!', en: 'Interview ready!' }, body: { hi: 'Ek hafte baad bhi yaad hai. Ab yeh asli skill hai.', en: 'Still there after a week. That is a real skill now.' } },
  fix: { title: { hi: 'Fixed, aapke apne shabdon mein', en: 'Fixed, in your own words' }, body: { hi: 'Ab ise pakka karo: chhota unit, phir 7 din baad proof.', en: 'Now make it stick: a short unit, then proof in 7 days.' } },
  u2day2: { title: { hi: 'Yaad raha!', en: 'It stayed!' }, body: { hi: 'Day 7 pe proof check. Har gap lamba, memory lambi.', en: 'Proof check on day 7. Longer gaps build longer memory.' } },
  u2learn: { title: { hi: 'Rule aa gaya!', en: 'You have the rule!' }, body: { hi: 'Ab Meera ke do sawaal, bolkar.', en: 'Now two questions from Meera, out loud.' } },
  u2speak: { title: { hi: 'Badhiya', en: 'Nice work' }, body: { hi: 'Ab final check: naye sawaal, koi hint nahi.', en: 'Now the final check: new questions, no hints.' } },
  u2post: { title: { hi: 'Fixed! Ab proof baaki hai', en: 'Fixed! Now prove it' }, body: { hi: '2-3 din mein 1-minute drill, phir 7th din spoken proof check. Tab yeh slip pakka "proven" hogi.', en: 'A 1-minute drill in 2–3 days, then a spoken proof check on day 7. Then this slip counts as proven.' } },
  u2day7: { title: { hi: 'Proven!', en: 'Proven!' }, body: { hi: 'Ek hafte baad bhi sahi. Yeh slip ab khatam.', en: 'Still right a week later. This slip is gone.' } },
};

function SectionDone({ sec, desktop }: { sec: Section; desktop: boolean }) {
  if (sec === 'diag') { setTimeout(() => go('/report'), 0); return <div class="player" />; }
  if (sec === 'fix') { const top = topSlip(); const u = top && SLIPS[top.slip].unit; return (
    <div class={`player done-screen ${desktop ? 'is-desktop' : 'is-mobile'}`}><div class="done-card">
      <div class="done-icon"><CircleCheck size={44} /></div>
      <h1>{t(DONE_COPY.fix.title)}</h1><p class="lead">{t(DONE_COPY.fix.body)}</p>
      <div class="done-actions">
        {u ? <Btn class="wide" onClick={() => go(`/unit/${u}`)}>{t({ hi: `Unit ${u} shuru karo`, en: `Start Unit ${u}` })}</Btn> : null}
        <Btn kind="ghost" class="wide" onClick={() => go('/report')}>{t({ hi: 'Report pe wapas', en: 'Back to report' })}</Btn>
      </div>
    </div></div>); }
  const unit = unitOf(sec)!;
  const finalCheck = sec === 'post' || sec === 'u2post';
  const proof = sec === 'day7' || sec === 'u2day7';
  const nx = nextSection(unit.id);
  // Spaced checks: celebrate only when it actually stayed; otherwise say so kindly and show what to fix.
  const spaced = ['day2', 'day3', 'day7', 'u2day2', 'u2day7'].includes(sec);
  const sc = spaced ? score(sec) : null;
  const held = !sc || sc.right / Math.max(1, sc.total) >= 0.75;
  const perfect = !sc || sc.right === sc.total;
  const practiceAgain = sec === 'speak' && !!get().done.post;
  const c = practiceAgain ? { title: { hi: 'Practice ho gayi', en: 'Practice done' }, body: { hi: 'Badhiya. Jab mann ho, phir se Meera se baat karo.', en: 'Nice work. Come back and talk to Meera any time.' } }
    : !held ? { title: { hi: 'Thoda bhool gaye. Yeh normal hai', en: 'Some of it slipped. That is normal' }, body: { hi: `${sc!.right} / ${sc!.total} sahi. Bhoolna seekhne ka hissa hai: abhi neeche wale fix dekhne se yaad wapas pakki hoti hai.`, en: `${sc!.right} of ${sc!.total} right. Forgetting is part of learning: going over the fixes below now makes it stick again.` } }
    : !perfect ? { title: { hi: 'Zyaadatar yaad raha', en: 'Most of it stayed' }, body: { hi: `${sc!.right} / ${sc!.total} sahi. Neeche wali ek cheez dekh lo.`, en: `${sc!.right} of ${sc!.total} right. Have a look at the one below.` } }
    : sec === 'pre' && score('pre').right === score('pre').total ? { title: { hi: 'Sab sahi! Starting point save ho gaya', en: 'Every answer right. Starting point saved' }, body: { hi: 'Aap chaho toh lesson chhod ke seedha Meera ke saath practice kar sakte ho.', en: 'You can do the lesson anyway, or go straight to practice with Meera.' } }
    : sec === 'post' && !get().preview ? { title: { hi: 'Final check ho gaya', en: 'Final check done' }, body: { hi: 'Quick check → final check. Kal ek 1-minute check: kya yaad raha?', en: 'Quick check → final check. Tomorrow, a 1-minute check: did it stay?' } } : DONE_COPY[sec];
  const toResults = sec === 'post' || sec === 'day2' || sec === 'day3' || sec === 'day7' || sec === 'u2post' || sec === 'u2day2' || sec === 'u2day7';
  return (
    <div class={`player done-screen ${desktop ? 'is-desktop' : 'is-mobile'}`}>
      <div class="done-card">
        <div class={`done-icon ${held ? '' : 'again'}`}>{held ? <CircleCheck size={44} /> : <Repeat size={40} />}</div>
        <h1>{t(c.title)}</h1>
        <p class="lead">{t(c.body)}</p>
        {sec === 'post' && <p class="big-num done-score">{score('pre').right} → {score('post').right}<small> / {score('post').total}</small></p>}
        {spaced && <Review sec={sec} />}
        {finalCheck && <div class="card done-extra"><PlanPicker unit={unit.id} compact={unit.id === 1 && !get().preview} /></div>}
        {sec === 'pre' && score('pre').right === score('pre').total && <div class="card done-extra">
          <Btn kind="secondary" class="wide" onClick={() => { set(x => { x.done.learn = Date.now(); x.learnSkipped = true; }); log('learn_skipped', { pre: score('pre').right }); go('/learn/speak'); }}>{t({ hi: 'Seedha Meera se baat karo', en: 'Go straight to Meera' })}</Btn>
        </div>}
        {proof && <div class="card done-extra">
          {get().preview && <>
          <p class="goal-q">{t({ hi: 'Loop jaari rakho: naye sawaalon ke saath mock interview dobara, agli slip dhundne ke liye.', en: 'Keep the loop going: a new mock interview (new questions) finds your next slip.' })}</p>
          <Btn class="wide" onClick={() => { startRediagnosis(); go('/learn/diag'); }}>{t({ hi: 'Naya mock interview (3 min)', en: 'New mock interview (3 min)' })}</Btn>
          </>}
          <Outcome />
        </div>}
        <div class="done-actions">
          {practiceAgain ? <Btn class="wide" onClick={() => go('/results')}>{t({ hi: 'Result dekho', en: 'See your result' })}</Btn>
            : toResults ? <Btn class="wide" onClick={() => go(unit.id === 1 ? '/results' : '/report')}>{t({ hi: 'Result dekho', en: 'See your result' })}</Btn>
            : nx ? <Btn class="wide" onClick={() => go(`/learn/${nx}`)}>{t(ALL_STAGES.find(x => x.key === nx)!.title)}</Btn> : null}
          <Btn kind="ghost" class="wide" onClick={() => go('/')}>{t({ hi: 'Home pe jao', en: 'Back to home' })}</Btn>
        </div>
      </div>
    </div>
  );
}


/** After a spaced check: each missed item with the learner's answer and the fix (corrective feedback, not just a score). */
function Review({ sec }: { sec: Section }) {
  const s = get();
  const missed = steps(sec).filter(q => 'test' in q && q.test && !s.ans[`${sec}:${q.id}`]?.ok);
  if (!missed.length) return null;
  const blank = (stem: string, fill: string) => stem.replace(/_{4,}/, fill);
  return (
    <div class="card review">
      <p class="eyebrow">{t({ hi: 'Sahi jawab yeh hain', en: 'The right answers' })}</p>
      {missed.map(q => {
        const a = s.ans[`${sec}:${q.id}`]?.a || '';
        const said = a && a !== '(not sure)' ? a : t({ hi: '(jawab nahi diya)', en: '(no answer)' });
        if (q.kind === 'choice') return <div class="review-item"><p class="review-q">{q.stem}</p><p><s>{said}</s> → <b>{q.opts[q.ans].t}</b></p></div>;
        if (q.kind === 'blank') return <div class="review-item"><p class="review-q">{blank(q.stem, '…')}</p><p><s>{said}</s> → <b>{blank(q.stem, q.accept[0])}</b></p></div>;
        if (q.kind === 'speak') {
          const v = a && a !== '(not sure)' ? verdictFor(q.check, a, q.cfg) : null;
          const m = v && MSG[v.code] ? t(MSG[v.code].m).replace('{v}', v.v || '').replace('{fix}', v.fix || '') : '';
          return <div class="review-item"><p class="review-q">{t(q.prompt)}</p><p>“{said}”</p>{v && MSG[v.code] && <p class="muted"><b>{t(MSG[v.code].t)}.</b> {m}</p>}</div>;
        }
        return null;
      })}
    </div>
  );
}
