import { Check, Lock, ChevronRight, ChevronLeft } from 'lucide-preact';
import { ALL_STAGES, SLIPS, UNITS } from '../lib/content';
import { useStore, set, t, unlocked, nextSection, dueAt, unitState, memory, nextReview, unitSections, steps } from '../lib/store';
import { go } from '../lib/nav';
import { Btn, MemoryCurve } from '../components/ui';

/** Spaced checks open by calendar day, so say the day ("tomorrow"), not a count of hours that ends at midnight. */
const opensL = (at: number) => {
  const day = (n: number) => { const d = new Date(n); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const days = Math.round((day(at) - day(Date.now())) / 864e5);
  if (days <= 0) return t({ hi: 'Thodi der mein khulega', en: 'Opens soon' });
  if (days === 1) return t({ hi: 'Kal khulega', en: 'Opens tomorrow' });
  return t({ hi: `${days} din mein khulega`, en: `Opens in ${days} days` });
};

/** One unit = one slip: its path from lesson to the day-7 proof. */
export function UnitPage({ id, desktop }: { id: 1 | 2; desktop: boolean }) {
  const s = useStore();
  const u = UNITS.find(x => x.id === id)!;
  const slip = SLIPS[u.slip];
  const nx = nextSection(id);
  const st = unitState(id);
  const stages = u.sections.map(k => ALL_STAGES.find(x => x.key === k)!);
  const mem = id === 1 && s.labs ? memory() : null; const rev = id === 1 ? nextReview() : null;
  return (
    <div class={`page unit ${desktop ? 'desk' : ''}`}>
      <button class="link" onClick={() => go('/')}><ChevronLeft size={16} />{s.preview ? t({ hi: 'Aapka plan', en: 'Your plan' }) : 'Home'}</button>
      <header class="unit-head card">
        <p class="eyebrow">{t(u.title)}</p>
        <h1 class="page-title">{t(slip.name)}</h1>
        <p class="slip-ex"><s>{slip.wrong}</s><br /><b>{slip.right}</b></p>
        <div class="row wrap">
          {nx ? <Btn onClick={() => go(`/learn/${nx}`)}>{st === 'none' ? t({ hi: 'Shuru karo', en: 'Start' }) : t({ hi: 'Jaari rakho', en: 'Continue' })}: {t(ALL_STAGES.find(x => x.key === nx)!.title)}<ChevronRight size={18} /></Btn>
            : st === 'proven' ? <span class="pill ok"><Check size={14} /> Proven</span>
            : <span class="pill neutral">{t({ hi: 'Proof check jald khulega', en: 'Proof check opens soon' })}</span>}
          {id === 1 && s.done.post && <a class="link" href="#/results">{t({ hi: 'Detail result', en: 'Detailed results' })} <ChevronRight size={14} /></a>}
        </div>
      </header>
      {mem && <section class="card memory"><p class="eyebrow">Memory strength · Labs</p><p class="big-num">{Math.round(mem.r * 100)}<small>%</small></p>
        <MemoryCurve curve={mem.curve} nowDays={(Date.now() - mem.last) / 864e5} dueDays={rev ? (rev.at - mem.last) / 864e5 : undefined} /></section>}
      <UnitPath id={id} />
    </div>
  );
}

/** The unit's path, from pre-test to the spaced checks. Used on the unit page and on Home. */
export function UnitPath({ id, title }: { id: 1 | 2; title?: string }) {
  const s = useStore();
  const u = UNITS.find(x => x.id === id)!;
  const nx = nextSection(id);
  const stages = unitSections(id).map(k => ALL_STAGES.find(x => x.key === k)!);
  return (
      <section class="card path">
        <div class="path-head"><h2>{title ?? t({ hi: 'Raasta', en: 'Path' })}</h2><span class="count">{stages.filter(x => s.done[x.key]).length} / {stages.length}</span></div>
        <ol>
          {stages.map((stg, k) => {
            const done = !!s.done[stg.key], open = unlocked(stg.key), current = nx === stg.key, due = dueAt(stg.key);
            const replay = ['learn', 'speak', 'u2learn', 'u2speak'].includes(stg.key);
            const why = due ? opensL(due) : t({ hi: 'Pehle upar wala step karo', en: 'Finish the step above first' });
            return (
              <li class={`stage ${done ? 'done' : ''} ${current ? 'current' : ''} ${!open && !done ? 'locked' : ''} ${GAPS.includes(stg.key) && !GAPS.includes(u.sections[k - 1]) ? 'gap' : ''}`}>
                <button disabled={!open || (done && !replay)} onClick={() => { if (done && (s.pos[stg.key] || 0) >= steps(stg.key).length) set(x => { x.pos[stg.key] = 0; }); go(`/learn/${stg.key}`); }} aria-label={t(stg.title)}>
                  <span class="node">{done ? <Check size={18} /> : !open ? <Lock size={16} /> : k + 1}</span>
                  <span class="st-text"><b>{t(stg.title)}</b><small>{!open && !done ? why : t(stg.sub)}</small></span>
                  <span class="st-meta">{done && stg.key === 'learn' && s.learnSkipped ? t({ hi: 'Chhoda', en: 'Skipped' }) : done ? t({ hi: 'Ho gaya', en: 'Done' }) : `${stg.mins} min`}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>
  );
}
const GAPS = ['day2', 'day3', 'day7', 'u2day2', 'u2day7'];
