// Smooth, inertial scrolling for mouse and trackpad (Lenis). Touch devices keep their native scrolling, which is
// already smooth and which a JS layer would only make feel laggy; "reduce motion" turns it off entirely.
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
export const smoothOn = () => !reduced() && finePointer();

// Nested scroll areas scroll on their own (sheet, feedback panel, text fields, wide tables).
// The laptop sidebar and coach rail are their own scroll areas: the page scroller must not swallow their wheel events.
const prevent = (node: HTMLElement) => !!node.closest?.('.sheet, .fb, textarea, select, .table-wrap, .copied, .rail, .sidebar, [data-lenis-prevent]');
const opts = { lerp: 0.14, wheelMultiplier: 1, smoothWheel: true, prevent };

let page: Lenis | null = null;
let frame = 0;
const scrollers = new Set<Lenis>();
const loop = (t: number) => { page?.raf(t); scrollers.forEach(l => l.raf(t)); frame = requestAnimationFrame(loop); };

/** The window's smooth scroll. Call once at start-up. */
export function startSmoothScroll() {
  if (!smoothOn() || page) return;
  page = new Lenis(opts);
  frame = requestAnimationFrame(loop);
}

/** Smooth scroll for an inner scroll container (the lesson column on a laptop). Returns a cleanup. */
export function smoothContainer(wrapper: HTMLElement | null): () => void {
  if (!wrapper || !smoothOn() || !wrapper.firstElementChild) return () => {};
  const l = new Lenis({ ...opts, wrapper, content: wrapper.firstElementChild as HTMLElement, eventsTarget: wrapper });
  scrollers.add(l);
  if (!frame) frame = requestAnimationFrame(loop);
  return () => { scrollers.delete(l); l.destroy(); };
}

/** Jump to the top of a new screen: instant, so a route change never animates through old content. */
export function toTop() {
  if (page) page.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });   // overrides CSS smooth scrolling
}

/** Glide an element into view (e.g. the learner's answer after Check). */
export function glideTo(el: Element | null, block: ScrollLogicalPosition = 'end') {
  if (!el) return;
  const inContainer = el.closest('.player.is-desktop .player-body');
  if (!inContainer && page) {
    const r = el.getBoundingClientRect();
    const target = block === 'end' ? window.scrollY + r.bottom - innerHeight + 24 : window.scrollY + r.top - 24;
    page.scrollTo(Math.max(0, target), { duration: 0.7 });
    return;
  }
  el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block });
}
