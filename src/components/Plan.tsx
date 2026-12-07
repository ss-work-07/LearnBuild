import { useState } from 'preact/hooks';
import { CalendarPlus, MessageCircle, Check } from 'lucide-preact';
import { useStore, set, t, log } from '../lib/store';
import { downloadUnitPlan, reminderSlots, whatsappReminder } from '../lib/nav';
import { Btn } from './ui';

/* Implementation intention (Gollwitzer & Sheeran 2006): the learner picks WHEN and WHERE the next check happens,
   tied to a routine they already have (event cue, Stawarz 2015). Reminders go out only at that slot. */
const ANCHORS = [
  { id: 'chai', l: { hi: 'Subah ki chai ke baad', en: 'After morning tea or coffee' }, hour: 8 },
  { id: 'commute', l: { hi: 'College/office jaate hue', en: 'On my commute' }, hour: 9 },
  { id: 'lunch', l: { hi: 'Lunch ke baad', en: 'After lunch' }, hour: 14 },
  { id: 'night', l: { hi: 'Sone se pehle', en: 'Before bed' }, hour: 21 },
];
const fmtH = (h: number) => `${((h + 11) % 12) + 1} ${h < 12 ? 'am' : 'pm'}`;

export function PlanPicker({ unit, compact }: { unit: 1 | 2; compact?: boolean }) {
  const s = useStore();
  const plan = s.plans?.[String(unit) as '1'];
  const [anchor, setAnchor] = useState(plan?.anchor || '');
  const [hour, setHour] = useState(plan?.hour ?? 8);
  const save = (a: string, h: number) => { set(x => { x.plans = { ...(x.plans || {}), [String(unit)]: { anchor: a, hour: h } }; }); log('plan_set', { unit, anchor: a, hour: h }); };
  const slots = plan ? reminderSlots(unit, plan.hour) : [];
  return (
    <div class="plan-picker">
      <p class="goal-q">{compact ? t({ hi: 'Kal ka 1-minute check kab karoge?', en: "When will you do tomorrow's 1-minute check?" }) : t({ hi: 'Agla check kab karoge? Apni roz ki aadat se jodo:', en: 'When will you do the next check? Tie it to something you already do:' })}</p>
      <div class="goal-chips" role="radiogroup">
        {ANCHORS.map(a => <button role="radio" aria-checked={anchor === a.id} class={`chip-btn ${anchor === a.id ? 'sel' : ''}`} onClick={() => { setAnchor(a.id); setHour(a.hour); save(a.id, a.hour); }}>{t(a.l)}</button>)}
      </div>
      {anchor && !compact && <label class="hour-pick">{t({ hi: 'Lagbhag', en: 'Around' })}
        <select class="field sm" value={hour} onChange={e => { const h = +(e.target as HTMLSelectElement).value; setHour(h); save(anchor, h); }}>
          {Array.from({ length: 17 }, (_, i) => i + 6).map(h => <option value={h}>{fmtH(h)}</option>)}
        </select></label>}
      {plan && <>
        <p class="goal-plan"><Check size={14} /> {t({ hi: 'Plan:', en: 'Plan:' })} {t(ANCHORS.find(a => a.id === plan.anchor)!.l)}, ~{fmtH(plan.hour)}{slots[0] ? ` · ${new Date(slots[0].at).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })}` : ''}. {t({ hi: 'Reminder sirf usi time.', en: 'Reminders only at that time.' })}</p>
        <div class="row wrap">
          {!compact && <Btn kind="secondary" class="sm" onClick={() => { downloadUnitPlan(unit); log('plan_calendar', { unit }); }}><CalendarPlus size={16} />{t({ hi: 'Calendar mein daalo', en: 'Add to calendar' })}</Btn>}
          <Btn kind="secondary" class="sm" onClick={() => { whatsappReminder(unit); log('plan_whatsapp', { unit }); }}><MessageCircle size={16} />{t({ hi: 'Khud ko WhatsApp reminder', en: 'WhatsApp reminder to myself' })}</Btn>
        </div>
      </>}
    </div>
  );
}

/** Kirkpatrick level 1 (reaction): one tap, never blocking. Measured separately from learning (Holton 1996). */
export function Rating({ id }: { id: string }) {
  const s = useStore(); const v = s.ratings?.[id];
  const opts = [{ hi: 'Kam', en: 'Not much' }, { hi: 'Thoda', en: 'Somewhat' }, { hi: 'Bahut', en: 'Very' }];
  return (
    <div class="rating"><p class="muted">{t({ hi: 'Interview ke liye kitna kaam ka laga?', en: 'How useful was this for your interviews?' })}</p>
      <div class="goal-chips">{opts.map((o, k) => <button class={`chip-btn ${v === k + 1 ? 'sel' : ''}`} onClick={() => { set(x => { x.ratings = { ...(x.ratings || {}), [id]: k + 1 }; }); log('rating', { id, v: k + 1 }); }}>{t(o)}</button>)}</div></div>
  );
}

/** Kirkpatrick level 4 (results), self-reported: did a real interview happen, and did it lead anywhere? */
export function Outcome() {
  const s = useStore(); const o = s.outcome || {};
  const put = (k: 'interview' | 'callback', v: string) => { set(x => { x.outcome = { ...(x.outcome || {}), [k]: v as any, at: Date.now() }; }); log('outcome', { [k]: v }); };
  return (
    <div class="rating">
      <p class="muted">{t({ hi: 'Is hafte koi asli interview hua?', en: 'Did you have a real interview since you started?' })}</p>
      <div class="goal-chips">{(['yes', 'no'] as const).map(v => <button class={`chip-btn ${o.interview === v ? 'sel' : ''}`} onClick={() => put('interview', v)}>{v === 'yes' ? t({ hi: 'Haan', en: 'Yes' }) : t({ hi: 'Nahi', en: 'Not yet' })}</button>)}</div>
      {o.interview === 'yes' && <><p class="muted">{t({ hi: 'Aage ka call aaya?', en: 'Did you get a callback or next round?' })}</p>
        <div class="goal-chips">{(['yes', 'waiting', 'no'] as const).map(v => <button class={`chip-btn ${o.callback === v ? 'sel' : ''}`} onClick={() => put('callback', v)}>{v === 'yes' ? t({ hi: 'Haan', en: 'Yes' }) : v === 'waiting' ? t({ hi: 'Wait kar rahe', en: 'Waiting' }) : t({ hi: 'Nahi', en: 'No' })}</button>)}</div></>}
    </div>
  );
}
