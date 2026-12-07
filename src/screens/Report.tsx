import { useState } from 'preact/hooks';
import { ChevronRight, Check, CircleAlert, Ear, Send, Share2, RotateCcw, Lock, Mic } from 'lucide-preact';
import { SLIPS, MSG, LINES, FIX_MODEL, plain } from '../lib/content';
import type { SlipId, Evidence } from '../lib/slips';
import { useStore, set, t, log, readiness, unitState, nextSection, dueAt, reportCode, topSlip, unitMins, get } from '../lib/store';
import { go, shareDiagnostic, sendReport } from '../lib/nav';
import { Btn, Bar } from '../components/ui';

const ORDER: SlipId[] = ['pp', 'state', 'since'];

/** The learner's own words, with the slip underlined and the fix written in. */
export function Said({ ev }: { ev: Evidence }) {
  const w = ev.said.split(/\s+/), h = ev.hit;
  return (
    <div class="said-ev">
      <p class={`said-q ${LINES[ev.q] ? '' : 'noprefix'}`}>{LINES[ev.q] ? plain(LINES[ev.q]) : ev.q}</p>
      <p class="said-line">“{w.map((x, i) => {
        const inHit = h && i >= h.at && i < h.at + h.len, last = h && i === h.at + h.len - 1;
        return <span key={i}><span class={inHit ? 'w-bad' : ''}>{x}</span>{last && <em class="w-fix"> → {h!.fix}</em>}{i < w.length - 1 ? ' ' : ''}</span>;
      })}”</p>
      {!h && ev.verdict && ev.verdict.code !== 'ok' && ev.verdict.code !== 'nolater' && <>
        <p class="said-why">{t(MSG[ev.verdict.code].t)}</p>
        <p class="said-fix">{t(MSG[ev.verdict.code].m).replace('{v}', ev.verdict.v || '').replace('{fix}', ev.verdict.fix || '')}</p>
        {FIX_MODEL[ev.q] && <p class="said-fix">{t({ hi: 'Aise bolo:', en: 'Say it like this:' })} <b>{FIX_MODEL[ev.q]}</b></p>}
      </>}
    </div>
  );
}

const fmtIn = (ms: number) => { const d = Math.ceil(ms / 864e5); return d <= 1 ? t({ hi: 'kal', en: 'tomorrow' }) : t({ hi: `${d} din mein`, en: `in ${d} days` }); };

export function UnitCta({ slip }: { slip: SlipId }) {
  const u = SLIPS[slip].unit;
  if (!u) {
    const voted = get().events.some(e => e.k === 'unit_vote' && e.id === slip);
    if (voted) return <span class="pill neutral"><Check size={14} /> {t({ hi: 'Note kar liya. Demand se agla unit tay hota hai', en: 'Noted. Demand decides the next unit' })}</span>;
    return <Btn kind="secondary" class="sm" onClick={() => { log('unit_demand', { slip }); set(x => { x.events.push({ k: 'unit_vote', id: slip, at: Date.now() }); }); }}><Lock size={15} />{t({ hi: 'Unit abhi nahi bana. Mujhe chahiye', en: 'Not built yet. I need this' })}</Btn>;
  }
  const st = unitState(u), nx = nextSection(u);
  if (st === 'proven') return <span class="pill ok"><Check size={14} /> {t({ hi: 'Proven: 7 din baad bhi sahi', en: 'Proven: still right a week later' })}</span>;
  if (!nx) {
    // Waiting for a spaced check: say which one and when, and only call it "fixed" when the final check proved it.
    const due = (u === 1 ? ['day2', 'day3', 'day7'] : ['u2day2', 'u2day7']).filter(k => !get().done[k as 'day2']).map(k => dueAt(k as 'day2')).find(Boolean);
    return <span class="pill neutral">{st === 'fixed' ? t({ hi: 'Fixed · agla check', en: 'Fixed · next check' }) : t({ hi: 'Agla check', en: 'Next check' })} {due ? fmtIn(due - Date.now()) : ''}</span>;
  }
  return <Btn class="sm" onClick={() => go(`/unit/${u}`)}>{st === 'none' ? t({ hi: `Fix karo · ${unitMins(u)} min`, en: `Fix it · ${unitMins(u)} min` }) : st === 'fixed' ? t({ hi: 'Proof check', en: 'Proof check' }) : t({ hi: 'Jaari rakho', en: 'Continue' })}<ChevronRight size={16} /></Btn>;
}

export function Report({ desktop }: { desktop: boolean }) {
  const s = useStore();
  const r = readiness();
  const [name, setName] = useState(s.name || '');
  if (!r) return (
    <div class="page"><h1 class="page-title">{t({ hi: 'Aapki report', en: 'Your report' })}</h1>
      <div class="card empty"><p>{t({ hi: 'Pehle 3-minute mock interview do. Report usi se banti hai.', en: 'Take the 3-minute mock interview first. Your report is built from it.' })}</p>
        <Btn onClick={() => go('/learn/diag')}>{t({ hi: 'Mock interview shuru karo', en: 'Start the mock interview' })}<ChevronRight size={18} /></Btn></div></div>
  );
  const groups: [string, SlipId[]][] = [
    [t({ hi: 'Yeh galtiyan suni', en: 'Slips we heard' }), ORDER.filter(k => r.p[k].status === 'slip')],
    [t({ hi: 'Yeh aap sahi bolte ho', en: 'You already say these right' }), ORDER.filter(k => r.p[k].status === 'clean')],
    [t({ hi: 'Inka mauka nahi aaya', en: 'Not heard in your answers' }), ORDER.filter(k => r.p[k].status === 'unheard')],
  ];
  const n = r.found.length;
  // The 30-second quick fix is only offered while its slip's unit hasn't fixed it yet.
  const top = topSlip(), topUnit = top && SLIPS[top.slip].unit;
  const quick = !!top && !s.done.fix && !(topUnit && ['fixed', 'proven'].includes(unitState(topUnit)));
  return (
    <div class={`page report ${desktop ? 'desk' : ''}`}>
      <header class="page-head"><div><p class="eyebrow">{t({ hi: 'Mock interview report', en: 'Mock interview report' })}</p>
        <h1 class="page-title">{n === 0 ? t({ hi: 'In 5 jawabon mein koi slip nahi. Badhiya!', en: 'No slips in these 5 answers. Nice!' }) : t({ hi: `Humne ${n} aisi galti${n > 1 ? 'yan' : ''} suni jo interviewer notice karte hain`, en: `We heard ${n} slip${n > 1 ? 's' : ''} interviewers notice` })}</h1></div></header>

      {quick && <section class="card quickfix">
        <p class="eyebrow"><Mic size={14} /> {t({ hi: 'Abhi, 30 second', en: 'Right now, 30 seconds' })}</p>
        <h2>{t({ hi: 'Apna jawab phir se bolo, is baar sahi', en: 'Say your answer again, fixed this time' })}</h2>
        <Said ev={topSlip()!.ev} />
        <Btn onClick={() => { log('quickfix_start'); go('/learn/fix'); }}><Mic size={16} />{t({ hi: 'Phir se bolo', en: 'Say it again' })}<ChevronRight size={16} /></Btn>
      </section>}
      {s.done.fix && <p class="pill ok fixed-pill"><Check size={14} /> {t({ hi: 'Pehli slip aapne khud theek ki', en: 'You fixed your first slip yourself' })}</p>}

      {r.teachable.length > 0 && <section class="card readiness">
        <div class="ready-head"><div><p class="eyebrow">{t({ hi: 'Interview readiness', en: 'Interview readiness' })}</p>
          <p class="big-num">{r.proven.length}<small> / {r.teachable.length} {t({ hi: 'proven', en: 'proven' })}</small></p>
          {r.found.length > r.teachable.length && <p class="muted">{t({ hi: `+${r.found.length - r.teachable.length} slip jiska unit abhi nahi bana`, en: `+${r.found.length - r.teachable.length} slip with no unit yet` })}</p>}</div>
          <p class="muted">{t({ hi: 'Slip tabhi "proven" hai jab aap use 7 din baad bhi sahi bolo ya likho. Lesson khatam karna kaafi nahi.', en: 'A slip counts as proven only when you get it right, spoken or typed, 7 days later. Finishing the lesson is not enough.' })}</p></div>
        <Bar value={r.proven.length} total={r.teachable.length} />
      </section>}

      {groups.map(([title, ids]) => ids.length > 0 && (
        <section class="slip-group">
          <h2>{title}</h2>
          {ids.map(k => {
            const res = r.p[k], meta = SLIPS[k];
            return (
              <article class={`card slip ${res.status}`}>
                <div class="slip-head">
                  <span class="slip-icon">{res.status === 'slip' ? <CircleAlert size={20} /> : res.status === 'clean' ? <Check size={20} /> : <Ear size={20} />}</span>
                  <div><b>{t(meta.name)}</b><p class="muted">{res.status === 'clean' ? meta.right : <><s>{meta.wrong}</s> → {meta.right}</>}</p>
                    {k !== 'pp' && res.status === 'slip' && <p class="frame-note">{t({ hi: `Indian English mein yeh common hai. Par zyaadatar interviewers "${meta.right.split(' ').slice(0, 3).join(' ')}…" jaisa sunna chahte hain, isliye interview ke liye badalna faayde ka hai.`, en: `This is common in Indian English. Most interviewers expect "${meta.right.split(' ').slice(0, 3).join(' ')}…", so it is worth switching for interviews.` })}</p>}</div>
                </div>
                {res.evidence.slice(0, 1).map(ev => <Said ev={ev} />)}
                {res.status === 'unheard' && <p class="muted">{t({ hi: 'Aapke jawabon mein yeh structure aaya hi nahi, toh hum nahi keh sakte. Dobara mock interview mein try hoga.', en: 'This structure did not come up in your answers, so we cannot tell yet. The next mock interview will try again.' })}</p>}
                {res.status !== 'clean' && <div class="slip-cta"><UnitCta slip={k} /></div>}
              </article>
            );
          })}
        </section>
      ))}

      <section class="card send">
        <p class="eyebrow"><Send size={14} /> {t({ hi: 'Placement officer ko bhejo', en: 'Send to your placement officer' })}{s.cohort && <span class="pill neutral">{s.cohort}</span>}</p>
        <p>{t({ hi: 'Sirf aapka slip summary jaata hai: kaunsi galti, aur fix/proven hui ya nahi. Aapki awaaz ya sentences nahi. Aap chahein toh hi.', en: 'Only your slip summary goes: which slips, and whether each is fixed or proven. Never your voice or your sentences. Only if you choose to.' })}</p>
        <div class="row wrap">
          <input class="field sm" value={name} placeholder={t({ hi: 'Aapka naam', en: 'Your name' })} aria-label="Your name" onInput={e => setName((e.target as HTMLInputElement).value)} />
          <Btn disabled={!name.trim()} onClick={() => { set(x => { x.name = name.trim(); }); sendReport(reportCode(), name.trim()); }}><Send size={16} />{t({ hi: 'WhatsApp pe bhejo', en: 'Send on WhatsApp' })}</Btn>
        </div>
      </section>

      <div class="row wrap report-foot">
        <Btn kind="secondary" class="sm" onClick={() => shareDiagnostic(s.cohort)}><Share2 size={16} />{t({ hi: 'Dost ko mock interview bhejo', en: 'Send the mock interview to a friend' })}</Btn>
        <button class="link" onClick={() => { set(x => { delete x.done.diag; x.pos.diag = 0; Object.keys(x.ans).filter(k => k.startsWith('diag:')).forEach(k => delete x.ans[k]); }); log('diag_retake', { prev: { pp: r.p.pp.status, state: r.p.state.status, since: r.p.since.status } }); go('/learn/diag'); }}><RotateCcw size={15} />{t({ hi: 'Mock interview dobara do', en: 'Retake the mock interview' })}</button>
      </div>
    </div>
  );
}
