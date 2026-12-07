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
  // Until the learner picks (or the phone told us), the rest of this screen is in English: everyone can read it,
  // while Hinglish is unreadable for a Tamil or Malayalam speaker (seen in testing).
  const [picked, setPicked] = useState(false);
  const L = (o: { hi: string; en: string }) => (picked || sure ? t(o) : o.en);
  const LANGS = [
    { id: 'hi' as const, name: 'Hinglish', note: 'Hindi + English, Roman script mein', sample: '"had" ka matlab: kisi past moment se pehle ho chuka tha.' },
    { id: 'en' as const, name: 'English', note: 'Simple English explanations', sample: '"had" means: already done before a past moment.' },
  ];

  return (
    <div class={`onboard ${desktop ? 'desk' : ''}`}>
      <div class="ob-card">
        <div class="ob-top"><Logo />{s.cohort && <span class="goal-tag">{s.cohort}</span>}</div>
        {s.cohort && <p class="muted">{L({ hi: `Aapke placement officer ne bheja · batch ${s.cohort}`, en: `Sent by your placement officer · batch ${s.cohort}` })}</p>}

        {k === 0 && <div class="ob-step">
          {/* Shown in both languages on purpose: the learner hasn't chosen yet. */}
          <h1>Which language should we explain in?</h1>
          <p class="lead">Hum kis bhasha mein samjhaayein?</p>
          <div class="choice-cards" role="radiogroup" aria-label="Explanation language">
            {LANGS.map(l => (
              <button role="radio" aria-checked={s.lang === l.id} class={`choice-card ${s.lang === l.id ? 'on' : ''}`}
                onClick={() => { setPicked(true); set(x => { x.lang = l.id; }); log('lang_pick', { lang: l.id, suggested }); }}>
                <span class="cc-head"><b>{l.name}</b>{sure && l.id === suggested && <small class="cc-tag">Suggested for your phone</small>}{s.lang === l.id && <Check size={18} />}</span>
                <span>{l.note}</span>
                <span class="cc-sample">{l.sample}</span>
              </button>
            ))}
          </div>
          <p class="muted">Lessons, Meera and all practice sentences are always in English. This only changes the explanations. You can switch anytime. More Indian languages are coming.</p>
          <ul class="ticks">
            <li>{s.preview ? L({ hi: 'Pehle 3-minute mock interview. Sign-up nahi.', en: 'First, a 3-minute mock interview. No sign-up.' }) : L({ hi: 'Ek short lesson: past perfect. Pehle 4-minute quick check, koi marks nahi.', en: 'One short lesson: the past perfect. First a 4-minute quick check, no marks.' })}</li>
            <li>{L({ hi: 'Sirf grammar sunte hain, accent kabhi nahi.', en: 'We only listen for grammar, never your accent.' })}</li>
            <li><ShieldCheck size={16} /> {L({ hi: 'Aapki recordings aapke phone pe hi rehti hain. Aapki baat ko text mein badalne ke liye sirf ek copy use hoti hai, hum use save nahi karte.', en: 'Your recordings stay on your phone. A copy is used only to turn your speech into text, and we never keep it.' })}</li>
          </ul>
          <Btn class="wide" onClick={() => { log('lang_confirm', { lang: s.lang, suggested, changed: s.lang !== suggested }); finish(null); }}>{s.preview ? L({ hi: 'Mock interview shuru karo', en: 'Start the mock interview' }) : L({ hi: 'Shuru karo', en: 'Start' })}<ChevronRight size={18} /></Btn>
        </div>}

      </div>
    </div>
  );
}
