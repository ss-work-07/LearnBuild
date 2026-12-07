import { useEffect, useState } from 'preact/hooks';
import { Play, MessageCircle, ChevronRight, Clock, Share2, Brain, Trophy } from 'lucide-preact';
import { SKILLS, STAGES, MSG, type Skill } from '../lib/content';
import { useStore, t, score, unlocked, set, log, nextReview, steps } from '../lib/store';
import { verdictFor } from '../lib/slips';
import type { Section, Step } from '../lib/content';
import { getClip } from '../lib/idb';
import { go, shareDiagnostic } from '../lib/nav';
import { Btn, Bar } from '../components/ui';

function Clip({ k }: { k: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => { getClip(k).then(b => b && setUrl(URL.createObjectURL(b))); }, [k]);
  if (!url) return null;
  return <button class="mini" onClick={() => new Audio(url).play()}><Play size={14} />{t({ hi: 'Apni awaaz suno', en: 'Hear yourself' })}</button>;
}

function SentenceCard({ label, k, tone }: { label: string; k: string; tone: 'before' | 'after' | 'later' }) {
  const s = useStore(); const a = s.ans[k];
  return (
    <div class={`said ${tone}`}>
      <p class="eyebrow">{tone === 'before' ? (a?.src === 'typed' ? t({ hi: 'Pehle aapka jawab', en: 'Your answer before' }) : t({ hi: 'Pehle aise bola', en: 'What you said before' })) : label}</p>
      <p class="said-text">{a ? (a.a === '(not sure)' ? <i>{t({ hi: 'Jawab nahi diya', en: 'No answer' })}</i> : `“${a.a}”`) : <i>—</i>}</p>
      <div class="said-foot">
        {a && <span class={`pill ${a.ok ? 'ok' : tone === 'before' ? 'neutral' : 'bad'}`}>{a.ok ? t({ hi: 'Sahi', en: 'Correct' }) : tone === 'before' ? t({ hi: 'Shuruaat', en: 'Starting point' }) : t({ hi: 'Abhi nahi', en: 'Not yet' })} · {a.score ?? 0}/3</span>}
        {a?.src !== 'typed' && <Clip k={k} />}
      </div>
      {a && !a.ok && a.a !== '(not sure)' && (() => {
        const [sec, id] = k.split(':'); const q = steps(sec as Section).find(x => x.id === id) as Extract<Step, { kind: 'speak' }> | undefined;
        const v = q ? verdictFor(q.check, a.a, q.cfg) : null; if (!v || !MSG[v.code]) return null;
        return <p class={tone === 'before' ? 'said-fix' : 'said-why'}>{t(MSG[v.code].t)}{v.v && v.fix ? `: ${v.v} → ${v.fix}` : ''}</p>;
      })()}
    </div>
  );
}

export function Results({ desktop }: { desktop: boolean }) {
  const s = useStore();
  if (!s.done.pre) return (
    <div class="page"><h1 class="page-title">Progress</h1>
      <div class="card empty"><p>{t({ hi: 'Abhi koi result nahi. Quick check se shuru karo, sirf 4 minute.', en: 'No results yet. Start with the quick check; it takes 4 minutes.' })}</p>
        <Btn onClick={() => go('/learn/pre')}>{t(STAGES[0].title)}<ChevronRight size={18} /></Btn></div></div>
  );
  const pre = score('pre'), post = score('post'), d2 = score('day2'), d3 = score('day3'), d7 = score('day7');
  const hasPost = !!s.done.post, hasD2 = !!s.done.day2;
  const rev = nextReview(); const due = rev?.at; const d2open = !!rev && unlocked(rev.sec);
  // Calibration: how sure they felt vs how they did (0 = not, 1 = a little, 2 = quite)
  const calib = (() => {
    if (s.conf.post == null || !hasPost) return null;
    const pct = post.right / Math.max(1, post.total), c = s.conf.post;
    if (c === 2 && pct < 0.75) return { hi: 'Aap kaafi confident the, par kuch sawaal galat hue. Yeh normal hai: "had" familiar lagta hai, isliye galti chhup jaati hai. Neeche wala tip zaroor karo.', en: 'You felt quite confident, but missed a few. That is normal: "had" feels familiar, which hides mistakes. Do the tip below.' };
    if (c < 2 && pct >= 0.75) return { hi: 'Aapko lagta tha nahi aata, par score achha hai! Aap jitna sochte ho, usse zyada jaante ho. Bolne mein hichkichao mat.', en: 'You felt unsure, but you scored well. You know more than you think, so speak up.' };
    return { hi: 'Aapka confidence aur score match karte hain. Matlab aap sahi andaaza lagate hain ki aapko kitna aata hai. Yeh seekhne mein bahut kaam aata hai.', en: 'Your confidence matches your score: you judge well what you know. That helps you decide what to practise.' };
  })();
  const PLANS = [{ hi: 'Agle interview mein', en: 'In my next interview' }, { hi: 'Office standup/call mein', en: 'At a work standup or call' }, { hi: 'Dost ko din batate hue', en: 'Telling a friend about my day' }];
  const gain = post.right - pre.right;
  const pts = (sec: string) => Object.entries(s.ans).filter(([k]) => k.startsWith(sec + ':P')).reduce((n, [, v]) => n + (v.score ?? 0), 0);
  const ns = (sec: string) => Object.entries(s.ans).filter(([k, v]) => k.startsWith(sec + ':') && v.a === '(not sure)').length;
  const confL = [{ hi: 'bilkul nahi', en: 'not confident' }, { hi: 'thoda sa', en: 'a little' }, { hi: 'kaafi', en: 'quite confident' }];
  const mins = (ms?: number) => ms ? Math.max(1, Math.round(ms / 60000)) : 0;
  const reminder = `https://wa.me/?text=${encodeURIComponent(`${t({ hi: 'Yaad dilana: Chuka ka 1-minute check karna hai.', en: 'Reminder: do the 1-minute Chuka check.' })} ${location.origin}`)}`;
  const weak = (['M', 'F', 'D', 'P'] as Skill[]).find(k => { const b = post.by[k]; return b && b[0] < b[1]; });
  const tips: Record<Skill, { hi: string; en: string }> = {
    M: { hi: 'Har "had" sentence mein pucho: kis moment se pehle?', en: 'For every "had" sentence, ask: before which moment?' },
    F: { hi: '3rd forms dohrao: gone, eaten, seen, taken, written, done.', en: 'Review 3rd forms: gone, eaten, seen, taken, written, done.' },
    D: { hi: 'Sirf ek past kaam hai, ya kaam order mein bata rahe ho? Tab "had" ki zaroorat nahi.', en: 'Telling actions in order, or only one action? Then no "had".' },
    P: { hi: 'Roz ek sentence bolo: "When I reached ..., ... had already ..."', en: 'Say one sentence a day: "When I reached ..., ... had already ..."' },
  };

  return (
    <div class={`page results ${desktop ? 'desk' : ''}`}>
      <header class="page-head"><div><p class="eyebrow">Past perfect</p>
        <h1 class="page-title">{!hasPost ? t({ hi: 'Aapka progress', en: 'Your progress' }) : gain > 0 ? t({ hi: `${gain} sawaal zyada sahi. Badhiya!`, en: `${gain} more right than before. Well done!` }) : post.right === post.total ? t({ hi: 'Sab sahi!', en: 'Everything right!' }) : pre.right >= post.right && pre.right >= pre.total - 1 ? t({ hi: 'Aap pehle se strong the. Neeche dekho kya polish karna hai', en: 'You were strong from the start. Here is what to polish' }) : t({ hi: 'Score nahi badha, par neeche dekho kya karna hai', en: "Score didn't rise yet; here's what to do" })}</h1></div></header>

      <section class="card said-wrap">
        <h2>{t({ hi: 'Aapka apna sentence', en: 'Your own sentence' })}</h2>
        <p class="muted">{t({ hi: 'Situation alag thi, task same: bolkar batana ki kya ho chuka tha. 3 points: "had" pehle wale kaam pe, sahi 3rd form, aur past moment.', en: 'Different situation, same task: say out loud what had already happened. 3 points: "had" on the earlier action, the right 3rd form, and the past moment.' })}</p>
        <div class="said-grid">
          <SentenceCard label={t({ hi: 'Pehle', en: 'Before' })} k="pre:P1" tone="before" />
          {hasPost ? <SentenceCard label={t({ hi: 'Baad mein', en: 'After' })} k="post:P1" tone="after" /> : <div class="said pending"><p class="eyebrow">{t({ hi: 'Baad mein', en: 'After' })}</p><p class="muted">{t({ hi: 'Final check ke baad', en: 'After the final check' })}</p></div>}
          {hasD2 && <SentenceCard label={t({ hi: 'Agle din', en: 'Next day' })} k="day2:X4" tone="later" />}
          {s.done.day7 && <SentenceCard label={t({ hi: '7 din baad', en: 'A week later' })} k="day7:Z4" tone="later" />}
        </div>
      </section>

      {hasPost && <section class="score-row">
        <div class="card score"><p class="eyebrow">{t({ hi: 'Pehle', en: 'Before' })}</p><p class="big-num">{pre.right}<small>/{pre.total}</small></p></div>
        <div class="card score accent"><p class="eyebrow">{t({ hi: 'Baad mein', en: 'After' })}</p><p class="big-num">{post.right}<small>/{post.total}</small></p></div>
        <div class="card score"><p class="eyebrow">{t({ hi: 'Spaced checks', en: 'Spaced checks' })}</p>{hasD2 ? <p class="big-num">{d2.right + d3.right + d7.right}<small>/{(s.done.day2 ? d2.total : 0) + (s.done.day3 ? d3.total : 0) + (s.done.day7 ? d7.total : 0)}</small></p> : <p class="muted"><Clock size={14} /> {d2open ? t({ hi: 'Ready hai', en: 'Ready now' }) : due ? new Date(due).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' }) : ''}</p>}</div>
      </section>}

      {s.labs && s.done.day7 && <section class="card badge-card"><Trophy size={28} /><div><b>{t({ hi: 'Interview ready: Past perfect', en: 'Interview ready: Past perfect' })}</b><p class="muted">{t({ hi: '7 din baad bhi bolkar sahi. Yeh badge sirf spaced checks ke baad milta hai.', en: 'Still right, out loud, a week later. This badge only comes after the spaced checks.' })}</p></div>
        <Btn kind="secondary" class="sm" onClick={() => shareDiagnostic(s.cohort)}><Share2 size={16} />{t({ hi: 'Share', en: 'Share' })}</Btn></section>}

      {calib && <section class="card calib"><p class="eyebrow"><Brain size={14} /> {t({ hi: 'Aapka confidence vs score', en: 'Your confidence vs your score' })}</p><p>{t(calib)}</p></section>}

      {hasPost && <section class="card next">
        <h2>{weak ? t({ hi: 'Agla kadam', en: 'Next step' }) : t({ hi: 'Aaj hi use karo', en: 'Use it today' })}</h2>
        <p>{weak ? t(tips[weak]) : t({ hi: 'Aaj kisi ko apne din ke baare mein ek sentence bolo: "When I reached ..., ... had already ..."', en: 'Tell someone one sentence about your day today: "When I reached ..., ... had already ..."' })}</p>
        <div class="row wrap">
          {d2open && rev ? <Btn onClick={() => go(`/learn/${rev.sec}`)}>{t({ hi: '1-minute check shuru karo', en: 'Start the 1-minute check' })}<ChevronRight size={18} /></Btn>
            : rev && <a class="btn primary" href={reminder} target="_blank" rel="noopener"><MessageCircle size={18} />{t({ hi: 'Khud ko WhatsApp reminder bhejo', en: 'Send yourself a WhatsApp reminder' })}</a>}
          <Btn kind="secondary" onClick={() => { set(x => { x.pos.speak = 0; }); log('practice_again'); go('/learn/speak'); }}>{t({ hi: 'Meera ke saath phir practice', en: 'Practise with Meera again' })}</Btn>
        </div>
        {s.labs && <div class="plan">
          <p class="goal-q">{t({ hi: 'Pehli baar asli zindagi mein kab bologe?', en: 'Where will you first use it for real?' })}</p>
          <div class="goal-chips">{PLANS.map(p => <button class={`chip-btn ${s.plan === p.en ? 'sel' : ''}`} onClick={() => { set(x => { x.plan = p.en; }); log('plan', { plan: p.en }); }}>{t(p)}</button>)}</div>
          {s.plan && <p class="goal-plan">{t({ hi: 'Pakka. Jab woh moment aaye, ek "When I…, … had already…" sentence. Home pe tick karna.', en: 'Done. When that moment comes, say one "When I…, … had already…" sentence. Then tick it on Home.' })}</p>}
        </div>}
      </section>}

      {s.labs && hasPost && <section class="card challenge"><p class="eyebrow"><Share2 size={14} /> {t({ hi: 'Dost ko challenge karo', en: 'Challenge a friend' })}</p>
        <p>{t({ hi: 'Aapka "after" sentence + Meera ka 60-second sawaal. Dost ko sign-up nahi karna padega.', en: 'Your "after" sentence plus Meera\'s 60-second question. Your friend does not need to sign up.' })}</p>
        <Btn kind="secondary" class="sm" onClick={() => shareDiagnostic(s.cohort)}>{t({ hi: 'WhatsApp pe bhejo', en: 'Send on WhatsApp' })}</Btn></section>}

      <details class="card details" open={desktop}>
        <summary>{t({ hi: 'Detail mein dekho', en: 'Details' })}</summary>
        <div class="skills">
          {(['M', 'F', 'D', 'P'] as Skill[]).map(k => (
            <div class="skill">
              <p class="skill-name">{t(SKILLS[k])}</p>
              {[['pre', pre, t({ hi: 'Pehle', en: 'Before' })], ['post', post, t({ hi: 'Baad', en: 'After' })], ['day2', d2, 'Day 2'], ['day3', d3, 'Day 3'], ['day7', d7, 'Day 7']].map(([key, sc, lab]: any) =>
                sc.by[k] && s.done[key as 'pre'] ? <div class="skill-bar"><span>{lab}</span><Bar value={sc.by[k][0]} total={sc.by[k][1]} kind={key} /><em>{sc.by[k][0]}/{sc.by[k][1]}</em></div> : null)}
            </div>
          ))}
        </div>
        <ul class="facts">
          <li>{t({ hi: 'Bolne ke points', en: 'Spoken points' })}: {pts('pre')}/6 → {hasPost ? `${pts('post')}/6` : '…'}</li>
          <li>{t({ hi: '"Pata nahi"', en: '"Not sure"' })}: {ns('pre')} → {hasPost ? ns('post') : '…'}</li>
          {s.conf.pre != null && <li>{t({ hi: 'Confidence', en: 'Confidence' })}: {t(confL[s.conf.pre])}{s.conf.post != null ? ` → ${t(confL[s.conf.post])}` : ''}</li>}
          {STAGES.some(x => s.secTime[x.key]) && <li>{t({ hi: 'Samay', en: 'Time' })}: {STAGES.filter(x => s.secTime[x.key]).map(x => `${t(x.title)} ${mins(s.secTime[x.key])}m`).join(' · ')}</li>}
        </ul>
        <p class="note">{t({ hi: 'Pehle aur baad ke sawaal alag hain par same tarah ke, taaki score yaad se nahi, samajh se aaye.', en: 'Before and after use different questions of the same kind, so the score reflects skill, not memory.' })}</p>
      </details>
    </div>
  );
}
