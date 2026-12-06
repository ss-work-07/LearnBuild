import { useState } from 'preact/hooks';
import { Mic, Keyboard, ShieldCheck, ChevronRight, Volume2, Check } from 'lucide-preact';
import { useStore, set, t, log, deviceLang, hindiPhone, otherIndianPhone } from '../lib/store';
import { play } from '../lib/audio';
import { go } from '../lib/nav';
import { Btn, Logo, Meera, Sentence } from '../components/ui';

/** One screen, then straight into the mock interview: value before any setup (time-to-value).
 *  The mic permission is asked on the first tap of the mic, where its purpose is obvious. */
export function Onboarding({ desktop }: { desktop: boolean }) {
  const s = useStore();
  const k = 0;
  const finish = (mic: 'yes' | 'no' | null) => { set(x => { x.onboarded = true; if (mic) x.mic = mic; }); log('onboarded', { mic, lang: s.lang }); go(s.preview ? '/learn/diag' : '/learn/pre'); };
  const suggested = deviceLang();
  const sure = hindiPhone() || otherIndianPhone(); // only label it "suggested" when the phone language actually told us something
  const LANGS = [
    { id: 'hi' as const, name: 'Hinglish', note: 'Hindi + English, Roman script mein', sample: '"had" ka matlab: kisi past moment se pehle ho chuka tha.' },
    { id: 'en' as const, name: 'English', note: 'Simple English explanations', sample: '"had" means: already done before a past moment.' },
  ];

  return (
    <div class={`onboard ${desktop ? 'desk' : ''}`}>
      <div class="ob-card">
        <div class="ob-top"><Logo /></div>

        {k === 0 && <div class="ob-step">
          {/* Shown in both languages on purpose: the learner hasn't chosen yet. */}
          <h1>Which language should we explain in?</h1>
          <p class="lead">Samjhana kis bhasha mein?</p>
          <div class="choice-cards" role="radiogroup" aria-label="Explanation language">
            {LANGS.map(l => (
              <button role="radio" aria-checked={s.lang === l.id} class={`choice-card ${s.lang === l.id ? 'on' : ''}`}
                onClick={() => { set(x => { x.lang = l.id; }); log('lang_pick', { lang: l.id, suggested }); }}>
                <span class="cc-head"><b>{l.name}</b>{sure && l.id === suggested && <small class="cc-tag">Suggested for your phone</small>}{s.lang === l.id && <Check size={18} />}</span>
                <span>{l.note}</span>
                <span class="cc-sample">{l.sample}</span>
              </button>
            ))}
          </div>
          <p class="muted">Lessons, Meera and all practice sentences are always in English. This only changes the explanations. You can switch anytime. More Indian languages are coming.</p>
          <ul class="ticks">
            <li>{s.preview ? t({ hi: 'Pehle 3-minute mock interview. Sign-up nahi.', en: 'First, a 3-minute mock interview. No sign-up.' }) : t({ hi: 'Ek short lesson: past perfect. Pehle 4-minute quick check, koi marks nahi.', en: 'One short lesson: the past perfect. First a 4-minute quick check, no marks.' })}</li>
            <li>{t({ hi: 'Sirf grammar sunte hain, accent kabhi nahi.', en: 'We only listen for grammar, never your accent.' })}</li>
            <li><ShieldCheck size={16} /> {t({ hi: 'Recordings sirf aapke phone pe. Transcription ke liye ek baar Gemini ko jaati hain, hamare server pe save nahi.', en: 'Recordings stay on your phone. They go to Gemini once to be transcribed and are not stored on our server.' })}</li>
          </ul>
          <Btn class="wide" onClick={() => { log('lang_confirm', { lang: s.lang, suggested, changed: s.lang !== suggested }); finish(null); }}><Mic size={18} />{s.preview ? (s.lang === 'hi' ? 'Mock interview shuru karo' : 'Start the mock interview') : (s.lang === 'hi' ? 'Shuru karo' : 'Start')}<ChevronRight size={18} /></Btn>
        </div>}

      </div>
    </div>
  );
}
