import { render } from 'preact';
import { App } from './app';
import './styles.css';
import { startSmoothScroll } from './lib/scroll';

startSmoothScroll();

render(<App />, document.getElementById('app')!);

// Phone keyboard: let the action bar fall into the page flow so it never covers the input.
const isField = (el: EventTarget | null) => el instanceof HTMLElement && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA');
// Leaving keyboard mode is delayed: a tap on a button blurs the field first, and if the action bar jumped back over
// the page at that moment, the tap would land on the bar instead of the button (seen in testing on "Check").
let kbTimer = 0;
addEventListener('focusin', e => { if (isField(e.target)) { clearTimeout(kbTimer); document.body.classList.add('kb-open'); } });
addEventListener('focusout', e => {
  if (!isField(e.target)) return;
  clearTimeout(kbTimer);
  kbTimer = window.setTimeout(() => { if (!isField(document.activeElement)) document.body.classList.remove('kb-open'); }, 350);
});

// Offline + app-like start-up (production only, so dev reloads stay fresh).
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
