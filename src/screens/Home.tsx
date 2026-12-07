import { useEffect, useState } from 'preact/hooks';
import { ChevronRight, Clock, Smartphone, Volume2, Mic, Wrench, BadgeCheck, Check, Users, CalendarPlus } from 'lucide-preact';
import { SLIPS, UNITS } from '../lib/content';
import type { SlipId } from '../lib/slips';
import { useStore, set, t, log, readiness, unitState, nextSection, dueAt, memory, nextReview, topSlip, get, score, unitMins, unitSections } from '../lib/store';
import { play } from '../lib/audio';
import { go, canInstall, install, onInstallChange, standalone, shareDiagnostic, downloadPlan, reminderSlots } from '../lib/nav';
import { Btn, Meera, MemoryCurve, Sentence, Legend } from '../components/ui';
import { UnitPath } from './Unit';
import { ALL_STAGES } from '../lib/content';
import { Lock } from 'lucide-preact';
import { UnitCta } from './Report';

const STATE_L = { none: { hi: 'shuru nahi', en: 'not started' }, started: { hi: 'chal raha', en: 'in progress' }, fixed: { hi: 'fixed, proof baaki', en: 'fixed, proof pending' }, proven: { hi: 'proven', en: 'proven' } };

/** The single next thing to do: the first slip that isn't proven yet and has a step open now. */
function nextAction(found: SlipId[]) {
  const top = topSlip(), topUnit = top && SLIPS[top.slip].unit;
  if (!get().done.fix && top && !(topUnit && ['fixed', 'proven'].includes(unitState(topUnit)))) return { label: t({ hi: 'Apna jawab phir se bolo, sahi (30 s)', en: 'Say your answer again, fixed (30 s)' }), to: '/learn/fix' };
  let waiting: number | null = null;
  for (const k of found) {
    const u = SLIPS[k].unit; if (!u || unitState(u) === 'proven') continue;
    const nx = nextSection(u);
    if (nx) return { label: unitState(u) === 'none' ? t({ hi: `Fix karo: ${t(SLIPS[k].name)}`, en: `Fix: ${t(SLIPS[k].name)}` }) : t({ hi: 'Jaari rakho', en: 'Continue' }), to: `/learn/${nx}` };
    const due = [...(u === 1 ? ['day2', 'day3', 'day7'] : ['u2day2', 'u2day7'])].filter(k => !get().done[k as 'day2']).map(k => dueAt(k as 'day2')).find(Boolean) ?? null; if (due) waiting = waiting ? Math.min(waiting, due) : due;
  }
  return waiting ? { label: '', to: '', waiting } : null;
}

export function Home({ desktop }: { desktop: boolean }) {
  const s = useStore();
  const [, rerender] = useState(0);
  useEffect(() => onInstallChange(() => rerender(x => x + 1)), []);
  if (!s.preview) return <ModuleHome desktop={desktop} />;
  const r = readiness();

  const meera = (q: string, id: string) => (
    <div class="hero-chat">
      <Meera size={desktop ? 64 : 48} />
      <div class="bubble"><span class="who">Meera · HR</span><p>{q}</p>
        <button class="mini" onClick={() => play(id)}><Volume2 size={14} />{t({ hi: 'Suno', en: 'Listen' })}</button></div>
    </div>
  );

  /* ---------- before the diagnostic: one job, start it ---------- */
  if (!r) {
    const started = (s.pos.diag || 0) > 0;
    const hero = (
      <section class="hero">
        <div class="hero-copy">
          <p class="eyebrow">{t({ hi: 'Interview English', en: 'Interview English' })}{s.cohort && <span class="goal-tag"><Users size={13} />{s.cohort}</span>}</p>
          <h1>{t({ hi: 'Woh grammar galtiyan dhundo jo interviewer notice karte hain. 3 minute mein.', en: 'Find the grammar slips interviewers notice. In 3 minutes.' })}</h1>
          <p class="hero-sub">{t({ hi: 'Meera 5 sawaal poochhegi, aap bolkar jawab doge. Hum sirf wahi sikhayenge jo galat hai, aur 7 din baad prove karenge ki fix ho gaya.', en: 'Meera asks 5 questions; you answer out loud. We teach only what you get wrong, and prove it is fixed 7 days later.' })}</p>
          <div class="hero-actions">
            <Btn onClick={() => { log('diag_start_click'); go('/learn/diag'); }}><Mic size={18} />{started ? t({ hi: 'Mock interview jaari rakho', en: 'Continue the mock interview' }) : t({ hi: 'Mock interview shuru karo', en: 'Start the mock interview' })}<ChevronRight size={18} /></Btn>
            <span class="meta"><Clock size={14} />{t({ hi: '3 min · sirf grammar, accent kabhi nahi', en: '3 min · grammar only, never accent' })}</span>
          </div>
        </div>
        {meera('Tell me about yourself. How much work experience do you have?', 'mdq1')}
      </section>
    );
    const how = (
      <section class="card how">
        <p class="eyebrow">{t({ hi: 'Kaise kaam karta hai', en: 'How it works' })}</p>
        <ol class="how-steps">
          <li><span><Mic size={20} /></span><b>{t({ hi: 'Diagnose', en: 'Diagnose' })}</b><small>{t({ hi: '3-min mock interview. Hum aapke shabd word-by-word sunte hain, "autocorrect" nahi.', en: '3-min mock interview. We hear your exact words; nothing gets autocorrected.' })}</small></li>
          <li><span><Wrench size={20} /></span><b>{t({ hi: 'Fix', en: 'Fix' })}</b><small>{t({ hi: 'Har galti ke liye 10-16 min ka speaking unit. Sirf jo aapko chahiye.', en: 'A 10–16 min speaking unit per slip. Only the ones you need.' })}</small></li>
          <li><span><BadgeCheck size={20} /></span><b>{t({ hi: 'Prove', en: 'Prove' })}</b><small>{t({ hi: '7 din baad 1-min spoken check. Tabhi "proven".', en: 'A 1-min spoken check 7 days later. Only then is it "proven".' })}</small></li>
        </ol>
      </section>
    );
    return (
      <div class={`home ${desktop ? 'desk' : 'mob'}`}>
        {hero}{how}
        {unitState(1) !== 'none' ? <UnitPath id={1} title={t({ hi: 'Aapka Unit 1', en: 'Your Unit 1' })} />
          : <p class="note center-note">{t({ hi: 'Pata hai aapko kya seekhna hai?', en: 'Already know what you need?' })} <a href="#/unit/1" class="link">{t({ hi: 'Seedha Unit 1', en: 'Go straight to Unit 1' })}</a></p>}
      </div>
    );
  }

  /* ---------- after the diagnostic: your plan ---------- */
  const na = nextAction(r.found);
  // The learner's own if-then plan: the next check at the slot THEY chose (no generic nudges).
  const planned = ([1, 2] as const).map(u => { const p = s.plans?.[String(u) as '1']; const slot = p && reminderSlots(u, p.hour)[0]; return slot ? { u, at: slot.at, anchor: p!.anchor } : null; }).filter(Boolean).sort((a, b) => a!.at - b!.at)[0];
  const ANCHOR_L: Record<string, { hi: string; en: string }> = { chai: { hi: 'chai ke baad', en: 'after morning chai' }, commute: { hi: 'raaste mein', en: 'on your commute' }, lunch: { hi: 'lunch ke baad', en: 'after lunch' }, night: { hi: 'sone se pehle', en: 'before bed' } };
  const order: SlipId[] = [...r.found, ...(['pp', 'state', 'since'] as SlipId[]).filter(k => !r.found.includes(k))];
  const hero = (
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">{t({ hi: 'Interview readiness', en: 'Interview readiness' })}{s.cohort && <span class="goal-tag"><Users size={13} />{s.cohort}</span>}</p>
        <h1>{r.ready ? t({ hi: 'Aap interview-ready ho. Har slip 7 din baad bhi sahi.', en: 'You are interview-ready. Every slip still right a week later.' })
          : r.teachable.length === 0 ? t({ hi: 'Aapke jawabon mein koi slip nahi mili jise hum abhi sikhate hain.', en: 'No slips we teach yet showed up in your answers.' })
          : t({ hi: `${r.proven.length} / ${r.teachable.length} slips proven`, en: `${r.proven.length} of ${r.teachable.length} slips proven` })}</h1>
        {r.teachable.length > 0 && <div class="ready-dots" aria-hidden="true">{r.teachable.map(k => { const st = unitState(SLIPS[k].unit!); return <i class={st} title={st} />; })}</div>}
        {planned && <p class="hero-plan"><Clock size={14} /> {t({ hi: 'Aapka plan', en: 'Your plan' })}: {new Date(planned.at).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })}, {t(ANCHOR_L[planned.anchor])}</p>}
        <div class="hero-actions">
          {na?.to ? <Btn onClick={() => go(na.to)}>{na.label}<ChevronRight size={18} /></Btn>
            : na?.waiting ? <span class="meta strong"><Clock size={14} />{t({ hi: 'Agla check', en: 'Next check' })}: {new Date(na.waiting).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })}</span>
            : <Btn onClick={() => go('/report')}>{t({ hi: 'Report dekho', en: 'See your report' })}<ChevronRight size={18} /></Btn>}
        </div>
      </div>
    </section>
  );
  const plan = (
    <section class="card plan-card">
      <div class="path-head"><h2>{t({ hi: 'Aapka plan', en: 'Your plan' })}</h2><a href="#/report" class="link">{t({ hi: 'Report', en: 'Report' })} <ChevronRight size={14} /></a></div>
      <ul class="plan-list">
        {order.map(k => {
          const res = r.p[k], meta = SLIPS[k];
          return (
            <li class={`plan-row ${res.status}`}>
              <span class="plan-status">{res.status === 'slip' ? t({ hi: 'Suna', en: 'Found' }) : res.status === 'clean' ? <><Check size={13} /> {t({ hi: 'Sahi', en: 'Clean' })}</> : t({ hi: 'Nahi suna', en: 'Not heard' })}</span>
              <div class="plan-text"><b>{t(meta.name)}</b><small>{res.status === 'clean' ? meta.right : <s>{meta.wrong}</s>}</small></div>
              {res.status !== 'clean' && <UnitCta slip={k} />}
            </li>
          );
        })}
      </ul>
    </section>
  );
  const units = (
    <section class="card units">
      <p class="eyebrow">{t({ hi: 'Saare units', en: 'All units' })}</p>
      {UNITS.map(u => <a class="unit-link" href={`#/unit/${u.id}`}><span><b>{t(u.title)}</b><small>{unitMins(u.id)} min · {t(STATE_L[unitState(u.id)])}</small></span><ChevronRight size={16} /></a>)}
      <p class="muted">{t({ hi: 'Agla: "since 2 years" → "for 2 years". Report mein "Mujhe chahiye" dabao, demand se order tay hota hai.', en: 'Next: "since 2 years" → "for 2 years". Tap "I need this" in your report: demand sets the order.' })}</p>
    </section>
  );
  const share = (
    <section class="card challenge">
      <p class="eyebrow"><Users size={14} /> {t({ hi: 'Batch ya dost ko bhejo', en: 'Send to your batch or a friend' })}</p>
      <p>{t({ hi: '3-minute mock interview. Sign-up nahi. Har kisi ko apni exact galti dikhti hai.', en: 'The 3-minute mock interview. No sign-up. Everyone sees their own exact slips.' })}</p>
      <Btn kind="secondary" class="sm" onClick={() => shareDiagnostic(s.cohort)}>{t({ hi: 'WhatsApp pe bhejo', en: 'Send on WhatsApp' })}</Btn>
    </section>
  );
  // Parked v3 features (see PRODUCT-STRATEGY.md §8): only with Settings → Labs.
  const mem = s.labs ? memory() : null; const rev = nextReview();
  const labs = s.labs && (
    <>
      {mem && <section class="card memory"><p class="eyebrow">Memory strength · Labs</p><p class="big-num">{Math.round(mem.r * 100)}<small>%</small></p>
        <MemoryCurve curve={mem.curve} nowDays={(Date.now() - mem.last) / 864e5} dueDays={rev ? (rev.at - mem.last) / 864e5 : undefined} />
        {rev && <Btn kind="secondary" class="sm" onClick={() => downloadPlan()}><CalendarPlus size={16} />Add checks to calendar</Btn>}</section>}
      {s.done.post && <section class="card habit"><p class="eyebrow">In real life · Labs</p>
        <Btn class="sm" disabled={s.uses.some(u => Date.now() - u.at < 864e5)} onClick={() => { set(x => { x.uses.push({ at: Date.now(), where: x.plan || 'other' }); }); log('real_use'); }}><Mic size={16} />I used it today ({s.uses.length})</Btn></section>}
    </>
  );
  const installCard = !desktop && canInstall() && !standalone() && (<section class="card install">
    <Smartphone size={22} /><div><b>{t({ hi: 'App install karo', en: 'Install the app' })}</b><p class="muted">{t({ hi: 'Home screen se seedha kholo, data kam lagega.', en: 'Open it from your home screen. Uses less data.' })}</p></div>
    <Btn kind="secondary" class="sm" onClick={() => install()}>{t({ hi: 'Install', en: 'Install' })}</Btn>
  </section>);

  return desktop ? (
    <div class="home desk">
      <div class="home-grid">{hero}<div class="home-col">{plan}</div><aside class="home-side">{units}{share}{labs}</aside></div>
    </div>
  ) : (
    <div class="home mob">{hero}{plan}{installCard}{units}{share}{labs}</div>
  );
}

/* ---------- The assignment's module: one concept (past perfect), outcome first ---------- */
function ModuleHome({ desktop }: { desktop: boolean }) {
  const s = useStore();
  const nx = nextSection(1);
  const started = ['pre', 'learn', 'speak', 'post'].some(k => s.pos[k as 'pre'] || s.done[k as 'pre']);
  const pre = score('pre'), post = score('post');
  const hero = (
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">{t({ hi: 'Past perfect · ek chhota lesson', en: 'Past perfect · one short lesson' })}</p>
        <h1>{t({ hi: 'Interview mein late? Sahi English mein batao kya ho chuka tha.', en: 'Late for an interview? Say what had already happened, in clear English.' })}</h1>
        <p class="hero-outcome"><b>{t({ hi: 'Learning outcome:', en: 'Learning outcome:' })}</b> {t({ hi: 'is lesson ke baad aap bolkar bata paayenge ki kisi past moment se pehle kya ho chuka tha (had + 3rd form), aur "had" sirf wahin lagaayenge.', en: 'after this lesson you can say, out loud, what had already happened before a past moment (had + 3rd form), and use "had" only there.' })}</p>
        <p class="sample"><Sentence text="When I {{reached}} the bus stop, the bus [[had already left]]." /></p>
        <Legend />
        <div class="hero-actions">
          {nx ? <Btn onClick={() => go(`/learn/${nx}`)}>{started ? t({ hi: 'Jaari rakho', en: 'Continue' }) : t({ hi: 'Shuru karo', en: 'Start' })}: {t(ALL_STAGES.find(x => x.key === nx)!.title)}<ChevronRight size={18} /></Btn>
            : <Btn onClick={() => go('/results')}>{t({ hi: 'Result dekho', en: 'See your result' })}<ChevronRight size={18} /></Btn>}
          {!s.done.post && (() => { const left = unitSections(1).filter(k => ['pre', 'learn', 'speak', 'post'].includes(k) && !s.done[k]).reduce((n, k) => n + (ALL_STAGES.find(x => x.key === k)?.mins || 0), 0);
            return <span class="meta"><Clock size={14} />{t({ hi: `Lagbhag ${left} min · phir 1 min kal`, en: `About ${left} min · then 1 min tomorrow` })}</span>; })()}
        </div>
      </div>
      <div class="hero-chat">
        <Meera size={desktop ? 64 : 48} />
        <div class="bubble"><span class="who">Meera · HR</span><p>You're thirty minutes late. What happened?</p>
          <button class="mini" onClick={() => play('mq1')}><Volume2 size={14} />{t({ hi: 'Suno', en: 'Listen' })}</button></div>
      </div>
    </section>
  );
  const result = s.done.post && (
    <section class="card stat"><p class="eyebrow">{t({ hi: 'Quick check → final check', en: 'Quick check → final check' })}</p>
      <p class="big-num">{pre.right} → {post.right}<small> / {post.total}</small></p>
      <a href="#/results" class="link">{t({ hi: 'Poora result', en: 'Full result' })} <ChevronRight size={14} /></a></section>
  );
  const soon = (
    <section class="card soon">
      <p class="eyebrow">{t({ hi: 'Is lesson mein nahi (abhi ke liye)', en: 'Not in this lesson (on purpose)' })}</p>
      <ul>
        <li><Lock size={14} />{t({ hi: 'Negative', en: 'Negatives' })}: <i>hadn't</i></li>
        <li><Lock size={14} />{t({ hi: 'Sawaal', en: 'Questions' })}: <i>Had you…?</i></li>
        <li><Lock size={14} />Reported speech: <i>He said he had…</i></li>
      </ul>
      <p class="muted">{t({ hi: 'Har ek naya form ya naya matlab hai. Pehle ek cheez pakki.', en: 'Each is a new form or meaning. One thing first, done well.' })}</p>
    </section>
  );
  return desktop ? (
    <div class="home desk">
      <div class="home-grid">{hero}<div class="home-col"><UnitPath id={1} title={t({ hi: 'Aapka lesson', en: 'Your lesson' })} /></div><aside class="home-side">{result}{soon}</aside></div>
    </div>
  ) : (
    <div class="home mob">{hero}<UnitPath id={1} title={t({ hi: 'Aapka lesson', en: 'Your lesson' })} />{result}{soon}</div>
  );
}
