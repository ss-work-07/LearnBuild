import { log, get, dueAt, dueFrom } from './store';
export const go = (path: string) => { location.hash = '#' + path; };

/* Install-as-app prompt (Android Chrome). Captured once at startup. */
type BIP = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
let deferred: BIP | null = null;
const subs = new Set<() => void>();
addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e as BIP; subs.forEach(f => f()); });
addEventListener('appinstalled', () => { deferred = null; subs.forEach(f => f()); });
export const canInstall = () => !!deferred;
export const onInstallChange = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export async function install() { if (!deferred) return false; await deferred.prompt(); const r = await deferred.userChoice; deferred = null; subs.forEach(f => f()); return r.outcome === 'accepted'; }
export const standalone = () => matchMedia('(display-mode: standalone)').matches;

/** Growth loop: the mock interview IS the shareable thing. Keeps the batch code, so a forwarded link stays in the cohort. */
export async function shareDiagnostic(cohort?: string) {
  const url = `${location.origin}/${cohort ? `?c=${encodeURIComponent(cohort)}` : ''}#/learn/diag`;
  const text = `3-minute interview English check: Meera asks 5 questions, you answer out loud, and it shows the exact grammar slips interviewers notice. Free, no sign-up. ${url}`;
  log('diag_share', { native: !!navigator.share, cohort: !!cohort });
  if (navigator.share) { try { await navigator.share({ text }); } catch { /* cancelled */ } return; }
  open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
}
/** Consented report to a placement officer: slip summary only (no audio, no sentences). */
export function sendReport(code: string, name: string) {
  log('report_send');
  const text = `Chuka interview-readiness report from ${name || 'a student'}. Paste this into the placement dashboard: ${code}`;
  open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
}

/** Retention trigger the learner owns: a calendar file with the remaining spaced checks (projected if not yet scheduled). */
const CRLF = String.fromCharCode(13, 10);
export function downloadPlan() {
  const S = get(); const gaps: [string, number][] = [['day2', 20], ['day3', 44], ['day7', 92]];
  let prev = S.done.post || Date.now(); const ev: { at: number; name: string }[] = [];
  gaps.forEach(([k, h]) => { const done = S.done[k as 'day2']; if (done) { prev = done; return; } const at = dueAt(k as 'day2') ?? dueFrom(prev, h * 3600e3); ev.push({ at, name: k }); prev = at; });
  const z = (n: number) => new Date(n).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const url = `${location.origin}/#/learn/`;
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Chuka//EN', ...ev.flatMap(e => ['BEGIN:VEVENT', `UID:chuka-${e.name}-${e.at}@chuka`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(e.at)}`, `DTEND:${z(e.at + 5 * 60e3)}`,
    `SUMMARY:Chuka: 1-minute check (${e.name.replace('day', 'day ')})`, `DESCRIPTION:One minute with Meera keeps "had + 3rd form" in your memory. ${url}${e.name}`, 'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Chuka check', 'END:VALARM', 'END:VEVENT']), 'END:VCALENDAR'].join(CRLF);
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = 'chuka-checks.ics'; a.click();
}

/* ---------- reminders at the learner's own slot (if-then plan) ---------- */
const UNIT_GAPS: Record<1 | 2, [string, number][]> = { 1: [['day2', 20], ['day3', 44], ['day7', 92]], 2: [['u2day2', 44], ['u2day7', 164]] };
const UNIT_ANCHOR: Record<1 | 2, string> = { 1: 'post', 2: 'u2post' };
/** The remaining checks of a unit, each moved to the learner's chosen hour on (or after) its due day. */
export function reminderSlots(unit: 1 | 2, hour: number): { sec: string; at: number }[] {
  const S = get(); let prev = S.done[UNIT_ANCHOR[unit] as 'post'] || Date.now(); const out: { sec: string; at: number }[] = [];
  UNIT_GAPS[unit].filter(([k]) => S.preview || (k !== 'day3' && k !== 'day7')).forEach(([k, h]) => {
    const done = S.done[k as 'day2']; if (done) { if (unit === 1) prev = done; return; }
    const due = dueAt(k as 'day2') ?? dueFrom(unit === 1 ? prev : (S.done.u2post || Date.now()), h * 3600e3);
    const d = new Date(due); d.setHours(hour, 0, 0, 0); if (d.getTime() < due) d.setDate(d.getDate() + 1);
    out.push({ sec: k, at: d.getTime() }); if (unit === 1) prev = due;
  });
  return out;
}
// Rotating copy: the same nudge every time stops being read.
const COPY = ['One minute with Meera keeps it in your memory.', 'Your interview self will thank you. 1 minute.', 'Quick check: is it still there? 60 seconds.'];
export function downloadUnitPlan(unit: 1 | 2) {
  const plan = get().plans?.[String(unit) as '1']; if (!plan) return;
  const z = (n: number) => new Date(n).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const ev = reminderSlots(unit, plan.hour);
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Chuka//EN', ...ev.flatMap((e, i) => ['BEGIN:VEVENT', `UID:chuka-${unit}-${e.sec}-${e.at}@chuka`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(e.at)}`, `DTEND:${z(e.at + 5 * 60e3)}`,
    `SUMMARY:Chuka: 1-minute check`, `DESCRIPTION:${COPY[i % COPY.length]} ${location.origin}/#/learn/${e.sec}`, 'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Chuka check', 'END:VALARM', 'END:VEVENT']), 'END:VCALENDAR'].join(CRLF);
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = `chuka-unit${unit}-checks.ics`; a.click();
}
export function whatsappReminder(unit: 1 | 2) {
  const plan = get().plans?.[String(unit) as '1']; const slot = plan && reminderSlots(unit, plan.hour)[0];
  const when = slot ? new Date(slot.at).toLocaleString([], { weekday: 'long', hour: 'numeric', minute: '2-digit' }) : 'soon';
  const text = `Reminder for me: Chuka 1-minute check on ${when}. ${location.origin}/#/learn/${slot?.sec || ''}`;
  open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
}
