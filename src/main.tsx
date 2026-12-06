import { render } from 'preact';
import { App } from './app';
import './styles.css';

render(<App />, document.getElementById('app')!);

// Phone keyboard: let the action bar fall into the page flow so it never covers the input.
const isField = (el: EventTarget | null) => el instanceof HTMLElement && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA');
addEventListener('focusin', e => { if (isField(e.target)) document.body.classList.add('kb-open'); });
addEventListener('focusout', e => { if (isField(e.target)) document.body.classList.remove('kb-open'); });

// Offline + app-like start-up (production only, so dev reloads stay fresh).
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
