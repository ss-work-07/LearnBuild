import { useEffect, useState } from 'preact/hooks';
import { House, FileText, ChartColumn, Settings as Cog, Languages } from 'lucide-preact';
import type { Section } from './lib/content';
import { useStore, set, t, log, ROUTABLE } from './lib/store';
import { checkHealth } from './lib/api';
import { toTop } from './lib/scroll';
import { Logo } from './components/ui';
import { Player } from './screens/Player';
import { Home } from './screens/Home';
import { Results } from './screens/Results';
import { Settings } from './screens/Settings';
import { Onboarding } from './screens/Onboarding';
import { Report } from './screens/Report';
import { UnitPage } from './screens/Unit';
import { Tpo } from './screens/Tpo';

/* ---------- hash router: works on any static host and with the Android back button ---------- */
export { go } from './lib/nav';
function useRoute() {
  const read = () => (location.hash.replace(/^#/, '') || '/');
  const [r, setR] = useState(read());
  useEffect(() => { const f = () => { setR(read()); toTop(); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  return r;
}
function useMedia(q: string) {
  const [m, setM] = useState(() => matchMedia(q).matches);
  useEffect(() => { const mq = matchMedia(q); const f = () => setM(mq.matches); mq.addEventListener('change', f); return () => mq.removeEventListener('change', f); }, [q]);
  return m;
}

const navFor = (preview?: boolean) => [
  { path: '/', label: { hi: 'Home', en: 'Home' }, Icon: House },
  preview ? { path: '/report', label: { hi: 'Report', en: 'Report' }, Icon: FileText } : { path: '/results', label: { hi: 'Progress', en: 'Progress' }, Icon: ChartColumn },
  { path: '/settings', label: { hi: 'Settings', en: 'Settings' }, Icon: Cog },
];

export function App() {
  const s = useStore();
  const route = useRoute();
  const desktop = useMedia('(min-width: 1024px)');
  useEffect(() => { checkHealth(); }, []);
  useEffect(() => { document.documentElement.lang = s.lang === 'hi' ? 'en-IN' : 'en'; }, [s.lang]);

  // Batch links look like /?c=BCOM-2026-A#/learn/diag: remember the cohort; note shared-link arrivals.
  useEffect(() => {
    const c = new URLSearchParams(location.search).get('c');
    if (c && c !== s.cohort) { set(x => { x.cohort = c.slice(0, 24); }); log('cohort_join', { c }); }
    if (route === '/learn/diag' && !s.onboarded && !s.via) { set(x => { x.via = c ? 'batch' : 'link'; }); log('link_open', { c: !!c }); }
  }, []);
  // A batch link, or any interview-mode page, means the product preview: the mock interview is the front door there.
  useEffect(() => {
    const c = new URLSearchParams(location.search).get('c');
    if (!s.preview && (c || /^\/(learn\/(diag|fix|u2)|report|unit\/2)/.test(route))) { set(x => { x.preview = true; }); log('preview_auto', { route, c: !!c }); }
  }, [route]);
  useEffect(() => { if (route === '/learn/ch') location.replace('#/learn/diag'); }, [route]);   // old challenge links
  if (route === '/tpo') return <div class="app first-run"><main class="desk-main"><Tpo desktop={desktop} /></main></div>;
  if (!s.onboarded && !route.startsWith('/settings')) return <div class="app first-run"><Onboarding desktop={desktop} /></div>;

  const m = route.match(/^\/learn\/(\w+)/);
  const sec = m && (ROUTABLE as string[]).includes(m[1]) ? (m[1] as Section) : null;
  const screen = sec ? <Player sec={sec} desktop={desktop} />
    : route === '/results' ? <Results desktop={desktop} />
    : route === '/settings' ? <Settings desktop={desktop} />
    : route === '/report' ? <Report desktop={desktop} />
    : /^\/unit\/[12]$/.test(route) ? <UnitPage id={+route.slice(-1) as 1 | 2} desktop={desktop} key={route} />
    : <Home desktop={desktop} />;

  const NAV = navFor(s.preview);
  if (desktop) return (
    <div class="app desktop">
      <aside class="sidebar">
        <a href="#/" class="side-logo"><Logo /></a>
        <nav>{NAV.map(n => <a href={'#' + n.path} class={`side-link ${route === n.path ? 'on' : ''}`}><n.Icon size={18} />{t(n.label)}</a>)}</nav>
        <div class="side-foot">
          <LangSwitch />
          <p class="side-unit">{s.preview ? t({ hi: 'Interview English (preview)', en: 'Interview English (preview)' }) : 'Past perfect'}{s.cohort ? ` · ${s.cohort}` : ''}</p>
        </div>
      </aside>
      <main class={`desk-main ${sec ? 'in-player' : ''}`}>{screen}</main>
    </div>
  );

  return (
    <div class={`app mobile ${sec ? 'in-player' : ''}`}>
      {!sec && <header class="m-top"><Logo small /><LangSwitch compact /></header>}
      <main class="m-main">{screen}</main>
      {!sec && <nav class="tabbar">{NAV.map(n => <a href={'#' + n.path} class={route === n.path ? 'on' : ''} aria-current={route === n.path ? 'page' : undefined}><n.Icon size={22} /><span>{t(n.label)}</span></a>)}</nav>}
    </div>
  );
}

export function LangSwitch({ compact }: { compact?: boolean }) {
  const s = useStore();
  return (
    <div class={`seg ${compact ? 'compact' : ''}`} role="group" aria-label="Explanation language">
      {!compact && <Languages size={16} />}
      {(['hi', 'en'] as const).map(l => <button class={s.lang === l ? 'on' : ''} aria-pressed={s.lang === l} onClick={() => { if (s.lang !== l) { set(x => { x.lang = l; }); log('lang_switch', { to: l, where: location.hash }); } }}>{l === 'hi' ? 'Hinglish' : 'English'}</button>)}
    </div>
  );
}
