import { useEffect, useState } from 'preact/hooks';
import { Smartphone, ShieldCheck, Gauge, FlaskConical, Mic, Users, Beaker } from 'lucide-preact';
import { useStore, set, t, reset, get, log } from '../lib/store';
import { setRate, voiceSource } from '../lib/audio';
import { aiStatus } from '../lib/api';
import { clearClips } from '../lib/idb';
import { canInstall, install, onInstallChange, standalone, go } from '../lib/nav';
import { Btn } from '../components/ui';
import { LangSwitch } from '../app';

export function Settings({ desktop }: { desktop: boolean }) {
  const s = useStore();
  const [, re] = useState(0);
  const [confirm, setConfirm] = useState(false);
  const [copied, setCopied] = useState('');
  const [slow, setSlow] = useState(false);
  useEffect(() => onInstallChange(() => re(x => x + 1)), []);
  const tester = /tester/.test(location.search + location.hash) || localStorage.getItem('chuka-tester') === '1';

  const copy = async () => {
    const data = JSON.stringify({ ...get(), exportedAt: new Date().toISOString(), voice: voiceSource(), ai: aiStatus(), ua: navigator.userAgent }, null, 1);
    try { await navigator.clipboard.writeText(data); setCopied(t({ hi: 'Copy ho gaya', en: 'Copied' })); } catch { setCopied(data); }
  };

  return (
    <div class={`page settings ${desktop ? 'desk' : ''}`}>
      <header class="page-head"><h1 class="page-title">Settings</h1></header>

      <section class="card set-row"><div><b>{t({ hi: 'Samjhane ki bhasha', en: 'Explanation language' })}</b><p class="muted">{t({ hi: 'English sentences hamesha English mein rahenge.', en: 'English example sentences always stay in English.' })}</p></div><LangSwitch /></section>

      <section class="card set-row"><div><b><Gauge size={16} /> {t({ hi: 'Awaaz ki speed', en: 'Voice speed' })}</b><p class="muted">{voiceSource() === 'gemini' ? t({ hi: 'Recorded awaaz', en: 'Recorded voice' }) : t({ hi: 'Phone ki awaaz (Gemini audio abhi nahi bani)', en: "Phone's voice (Gemini audio not generated yet)" })}</p></div>
        <div class="seg">{[[false, 'Normal'], [true, t({ hi: 'Dheere', en: 'Slow' })]].map(([v, l]: any) => <button class={slow === v ? 'on' : ''} onClick={() => { setSlow(v); setRate(v ? 0.8 : 1); }}>{l}</button>)}</div></section>

      <section class="card set-row"><div><b><Mic size={16} /> {t({ hi: 'Bolkar practice', en: 'Speaking practice' })}</b>
        <p class="muted">{aiStatus() === 'on' ? t({ hi: 'Voice check chalu hai.', en: 'Voice checking is on.' }) : t({ hi: 'Voice check abhi band hai; aap type karke practice kar sakte ho.', en: 'Voice checking is off right now; you can practise by typing.' })}
          {' '}{s.mic === 'no' && t({ hi: 'Mic ki permission nahi mili. Browser settings mein allow karo.', en: 'Mic permission was not given. Allow it in your browser settings.' })}</p></div></section>

      {!desktop && !standalone() && <section class="card set-row"><div><b><Smartphone size={16} /> {t({ hi: 'App install karo', en: 'Install the app' })}</b><p class="muted">{canInstall() ? t({ hi: 'Home screen pe icon, full-screen, data kam.', en: 'Home screen icon, full screen, less data.' }) : t({ hi: 'Browser menu (⋮) → "Add to Home screen".', en: 'Browser menu (⋮) → "Add to Home screen".' })}</p></div>
        {canInstall() && <Btn kind="secondary" class="sm" onClick={() => install()}>Install</Btn>}</section>}

      <section class="card"><b><ShieldCheck size={16} /> {t({ hi: 'Aapka data', en: 'Your data' })}</b>
        <p class="muted">{t({ hi: 'Progress aur recordings sirf is phone pe save hoti hain. Jab aap bolte ho, sirf transcription ke liye audio Google Gemini ko jaata hai; hum use save nahi karte. Accent kabhi score nahi hota.', en: 'Progress and recordings are saved only on this phone. When you speak, the audio goes to Google Gemini only to be transcribed; we do not keep it. Your accent is never scored.' })}</p>
        <Btn kind="danger" class="sm" onClick={async () => { if (!confirm) return setConfirm(true); await clearClips(); reset(); setConfirm(false); go('/'); }}>{confirm ? t({ hi: 'Pakka? Phir se dabao', en: 'Sure? Tap again' }) : t({ hi: 'Sab progress mitao', en: 'Delete all progress' })}</Btn></section>

      {tester && <section class="card tester"><b><FlaskConical size={16} /> Tester tools</b>
        <p class="muted">Test form order: pre = {s.form}, post = {s.form === 'A' ? 'B' : 'A'} · AI: {aiStatus()} · voice: {voiceSource()}</p>
        <div class="row wrap">
          <Btn kind="secondary" class="sm" onClick={copy}>Copy session data (JSON)</Btn>
          <Btn kind="secondary" class="sm" onClick={() => { const blob = new Blob([JSON.stringify({ ...get(), exportedAt: new Date().toISOString() })], { type: 'application/json' }); const el = document.createElement('a'); el.href = URL.createObjectURL(blob); el.download = `chuka-session-${Date.now()}.json`; el.click(); }}>Download session (for pilot metrics)</Btn>
          {s.retForced ? <span class="pill ok">Spaced checks unlocked ✓ (logged as retForced)</span>
            : <Btn kind="secondary" class="sm" disabled={!s.done.post && !s.done.u2post} onClick={() => { set(x => { x.retForced = true; }); log('day2_forced'); }}>Unlock all spaced checks now (logged)</Btn>}
          {!s.done.pre && <Btn kind="secondary" class="sm" onClick={() => set(x => { x.form = x.form === 'A' ? 'B' : 'A'; })}>Swap form order</Btn>}
        </div>
        {copied && <pre class="copied">{copied.slice(0, 2000)}</pre>}
      </section>}
      {tester && <>
      <section class="card set-row"><div><b><FlaskConical size={16} /> {t({ hi: 'Product preview: interview mode', en: 'Product preview: interview mode' })}</b>
        <p class="muted">{t({ hi: 'Lesson ke aage ka vision: 3-min mock interview jo aapki galtiyan dhundta hai, Unit 2, aur placement officer view. Off = sirf past perfect lesson.', en: 'Where this lesson goes next: a 3-min mock interview that finds your slips, Unit 2, and a placement-officer view. Off = the past perfect lesson only.' })}</p></div>
        <div class="seg">{[[false, 'Off'], [true, 'On']].map(([v, l]: any) => <button class={!!s.preview === v ? 'on' : ''} onClick={() => { set(x => { x.preview = v; }); log('preview_toggle', { on: v }); }}>{l}</button>)}</div></section>

      {s.preview && <section class="card set-row"><div><b><Users size={16} /> {t({ hi: 'Placement officer ho?', en: 'Placement officer?' })}</b><p class="muted">{t({ hi: 'Batch ko mock interview bhejo aur readiness dekho (pilot).', en: 'Send your batch the mock interview and see their readiness (pilot).' })}</p></div>
        <a class="btn secondary sm" href="#/tpo">{t({ hi: 'Batch dashboard', en: 'Batch dashboard' })}</a></section>}

      <section class="card set-row"><div><b><Beaker size={16} /> Labs</b><p class="muted">{t({ hi: 'Parked features: memory curve, habit tracker, badge, calendar. Abhi test nahi hue.', en: 'Parked features: memory curve, habit tracker, badge, calendar. Not yet validated.' })}</p></div>
        <div class="seg">{[[false, 'Off'], [true, 'On']].map(([v, l]: any) => <button class={!!s.labs === v ? 'on' : ''} onClick={() => set(x => { x.labs = v; })}>{l}</button>)}</div></section>

      </>}
      <p class="version" onClick={() => { localStorage.setItem('chuka-tester', '1'); re(x => x + 1); }}>Chuka v3.0 · Unit 1</p>
    </div>
  );
}
