import { useEffect, useRef, useState } from 'preact/hooks';
import { Mic, Square, Keyboard, RotateCcw, Volume2 } from 'lucide-preact';
import type { Step } from '../lib/content';
import { LINES, MSG, HINT, OK_BODY, plain } from '../lib/content';
import { normalize, type Verdict } from '../lib/checker';
import { verdictFor as checkWith, detectSince, detectState, diagnose } from '../lib/slips';
import { Recorder, play, buzz, prefetch } from '../lib/audio';
import { transcribe, aiStatus, onAiStatus, AiError } from '../lib/api';
import { putClip } from '../lib/idb';
import { glideTo } from '../lib/scroll';
import { topSlip } from '../lib/store';
import { Said } from '../screens/Report';
import { t, get, set, log } from '../lib/store';
import { Line, Meera, Timeline } from '../components/ui';
import type { StepProps } from './types';

type SpeakStep = Extract<Step, { kind: 'speak' }>;
type Phase = 'ready' | 'rec' | 'think' | 'heard' | 'error';
/** The target structure is produced correctly. A missing "When I..." clause is fine when the question already gives the past moment. */
const isRight = (v: Verdict) => v.code === 'ok' || v.code === 'nolater';
/** One place that decides which checker scores a spoken step. */
const verdictFor = (step: SpeakStep, said: string): Verdict => checkWith(step.check, said, step.cfg);

/** Shows what we heard, word by word, with the had + 3rd form chunk and any wrong word marked. */
function Heard({ text, v, hideFix }: { text: string; v?: Verdict; hideFix?: boolean }) {
  const words = text.split(/\s+/);
  const lower = words.map(w => w.toLowerCase().replace(/[^a-z']/g, ''));
  const hadAt = lower.findIndex((w, i) => w === 'had' || (/'d$/.test(w) && i < lower.length - 1));
  let j = hadAt + 1; while (['already', 'just', 'not', 'never'].includes(lower[j])) j++;
  if (v?.at != null) return (
    <p class="heard">{words.map((w, i) => {
      const last = i === v.at! + v.len! - 1, inSlip = i >= v.at! && i <= v.at! + v.len! - 1;
      return <span key={i}><span class={inSlip ? 'w-bad' : ''}>{w}</span>{last && !hideFix && <em class="w-fix"> → {v.fix}</em>} </span>;
    })}</p>
  );
  return (
    <p class="heard">{words.map((w, i) => {
      const isWrong = v?.code === 'form' && lower[i] === v.v && i === j;
      // Blue means "the earlier action": only mark the had-chunk when it really is on that action.
      const inChunk = hadAt >= 0 && i >= hadAt && i <= j && (v?.code === 'ok' || v?.code === 'nolater');
      if (isWrong) { const core = w.replace(/[^A-Za-z']+$/, ''), tail = w.slice(core.length); return <span key={i}><span class="w-bad">{core}</span>{!hideFix && <em class="w-fix"> → {v!.fix}</em>}{tail} </span>; }
      return <span key={i}><span class={inChunk ? 'w-g1' : ''}>{w}</span> </span>;
    })}</p>
  );
}

export function Speak({ step, sec, act, fb, record, next, desktop }: StepProps<SpeakStep>) {
  const role = step.mode === 'roleplay';
  const [ai, setAi] = useState(aiStatus());
  // Typing is remembered across steps (e.g. a shared phone where speaking aloud isn't possible right now).
  const [typed, setTypedRaw] = useState(get().inputPref === 'type' || get().mic === 'no' || !Recorder.supported());
  const setTyped = (v: boolean, remember = false) => { setTypedRaw(v); if (remember) set(s => { s.inputPref = v ? 'type' : 'mic'; }); };
  const [phase, setPhase] = useState<Phase>('ready');
  const [text, setText] = useState('');
  const [verdict, setVerdict] = useState<Verdict>();
  const [tries, setTries] = useState(0);
  const [showModel, setShowModel] = useState(false);
  const [afterModel, setAfterModel] = useState(false);
  const [modelTries, setModelTries] = useState(0);
  const [solved, setSolved] = useState(false);
  const [level, setLevel] = useState(0);
  const [hideFix, setHideFix] = useState(false);
  const [err, setErr] = useState('');
  const rec = useRef<Recorder>();
  const t0 = useRef(Date.now());
  useEffect(() => onAiStatus(setAi), []);
  useEffect(() => { if (ai === 'off') setTyped(true); }, [ai]);
  useEffect(() => {
    prefetch([step.ask, step.reply, step.model].filter(Boolean) as string[]);
    if (role && step.ask) { const tm = setTimeout(() => play(step.ask!), 400); return () => clearTimeout(tm); }
  }, []);

  // Context for the transcriber: Meera's question only. A scored item's scene would let the model "hear" the ideal answer
  // in noise (seen in testing: a silent clip came back as a perfect sentence), so scored scenes are never sent.
  const question = role && step.ask ? plain(LINES[step.ask]) : step.test ? '' : t(step.prompt);

  async function startRec() {
    setErr('');
    try {
      rec.current = new Recorder(); rec.current.onLevel = setLevel;
      await rec.current.start(12000, () => stopRec());
      set(s => { s.mic = 'yes'; }); setPhase('rec'); log('rec_start', { id: step.id });
    } catch {
      set(s => { s.mic = 'no'; }); setTyped(true); log('mic_denied', { id: step.id });
      fb({ kind: 'info', title: t({ hi: 'Mic nahi mila', en: 'No microphone access' }), body: t({ hi: 'Koi baat nahi. Type karke jawab do.', en: 'No problem. Type your answer instead.' }) });
    }
  }
  async function stopRec() {
    if (!rec.current) return;
    const r = rec.current; rec.current = undefined;
    setPhase('think');
    try {
      const clip = await r.stop();
      if (clip.voicedMs < 250) throw new AiError('empty');   // nothing audible: don't ask the model to guess
      if (step.test) putClip(`${sec}:${step.id}`, clip.blob);
      else putClip(`${sec}:${step.id}:${tries}`, clip.blob);
      const heard = await transcribe(clip.wav64, { question, lang: get().lang, focus: step.probes ? 'diag' : step.check ?? 'pp' });
      evaluate(heard.transcript, 'gemini', heard.corrected, heard.tip);
    } catch (e) {
      const k = e instanceof AiError ? e.kind : 'net';
      setPhase('error');
      setErr(k === 'empty' ? t({ hi: 'Awaaz saaf nahi aayi. Phone thoda paas rakh ke phir bolo.', en: "We couldn't hear that clearly. Hold the phone closer and try again." })
        : k === 'busy' ? t({ hi: 'AI coach abhi busy hai. Type karke jawab do.', en: 'The AI coach is busy right now. Please type your answer.' })
        : t({ hi: 'Voice check abhi nahi chal raha. Type karke jawab do.', en: 'Voice checking is not working right now. Please type your answer.' }));
      if (k !== 'empty') setTyped(true);
      log('ai_error', { id: step.id, k });
    }
  }

  function evaluate(said: string, src: 'gemini' | 'typed', corrected?: string, tip?: string) {
    const v = verdictFor(step, said);
    // After the model is shown: unlock on a correct repeat, or after 2 more tries so nobody gets stuck.
    if (showModel) { const k = modelTries + 1; setModelTries(k); if (isRight(v) || k >= 2) setAfterModel(true); }
    setText(said); setVerdict(v); setPhase('heard');
    // Keep the retry mic and the feedback card in view together (the action dock covers the bottom).
    setTimeout(() => glideTo(document.querySelector('.mic-zone, .typebox')), 60);
    const n = tries + 1; setTries(n);
    if (step.test) { fb(null); return; }                       // tests: no feedback, scored on Next
    if (isRight(v)) {
      setSolved(true); buzz('ok'); log('solved', { id: step.id, sec, tries: n, arm: get().exp?.fb });
      record({ a: said, ok: n === 1, score: v.score, code: v.code, src, tries: n });
      // Unit 2 checks only "I have"; if a "since 2 years" slipped in too, say so instead of a bare "Exactly right!".
      const other = (step.check !== 'state' && detectState(said)) || (step.check !== 'since' && detectSince(said)) || null;
      fb({ kind: 'ok', title: t(MSG.ok.t), body: v.code === 'nolater' ? t({ hi: 'Sahi! Meera ne past moment pehle hi bata diya tha, isliye chhota jawab bhi theek hai.', en: 'Right! Meera already gave the past moment, so a short answer works too.' }) : t(OK_BODY[step.check ?? 'pp']),
        extra: <>{other && <p class="ai-tip">{t({ hi: 'Ek aur cheez jo interviewer notice karte hain:', en: 'One more thing interviewers notice:' })} <b>{other.wrong} → {other.fix}</b></p>}{tip && <p class="ai-tip">{tip}</p>}</> });
      if (role && step.reply) setTimeout(() => play(step.reply!), 600);
      return;
    }
    buzz('bad');
    // AI suggestion is shown only if our own checker agrees it is correct (one source of truth).
    const safeFix = corrected && verdictFor(step, corrected).code === 'ok' && normalize(corrected).join(' ') !== normalize(said).join(' ') ? corrected : '';
    const body = t(MSG[v.code].m).replace('{v}', v.v || '').replace('{fix}', v.fix || '');
    if (n === 1) record({ a: said, ok: false, score: v.score, code: v.code, src, tries: n });
    if (n >= 3) setShowModel(true);
    // Gagné event 7, prompts first (Lyster & Saito 2010): the first miss points at the problem without the answer.
    // A/B: half of learners get the explicit fix (recast) on the first miss, so we can compare in our own data.
    const promptFirst = n === 1 && get().exp?.fb !== 'recast' && !!HINT[v.code];
    setHideFix(promptFirst);
    log('feedback', { id: step.id, n, code: v.code, type: n >= 3 ? 'model' : promptFirst ? 'prompt' : 'recast', arm: get().exp?.fb });
    if (promptFirst) { fb({ kind: 'bad', title: t({ hi: 'Almost! Ek baar aur socho', en: 'Almost! Think once more' }), body: t(HINT[v.code]!).replace('{v}', v.v || '') }); return; }
    fb({ kind: 'bad', title: n >= 3 ? t({ hi: 'Chalo, saath mein bolte hain', en: "Let's say it together" }) : t(MSG[v.code].t), body: n >= 3 ? t({ hi: 'Model sentence suno, phir mic dabake khud bolo.', en: 'Listen to the model sentence, then tap the mic and say it yourself.' }) : body,
      extra: safeFix && n === 2 ? <p class="ai-tip">{t({ hi: 'Aise bolo:', en: 'Try:' })} <b>{safeFix}</b></p> : undefined });
  }

  // Primary action
  useEffect(() => {
    if (step.test) {
      act({ label: t({ hi: 'Aage', en: 'Next' }), disabled: phase !== 'heard', hint: typed ? t({ hi: 'Pehle "Jawab save karo" dabao', en: 'Tap "Save answer" first' }) : t({ hi: 'Pehle jawab do', en: 'Answer first' }), onClick: () => {
        const v = verdict!;
        if (step.probes) {
          // Mock interview: an answer is "ok" when it shows none of the slips this question listens for (logs match the report).
          const found = Object.entries(diagnose([{ q: step.ask || '', said: text, probes: step.probes, cfg: step.cfg }])).find(([, r]) => r.status === 'slip');
          record({ a: text, ok: !found, score: v.score, code: found ? found[0] : 'ok', src: typed ? 'typed' : 'gemini', tries });
        } else record({ a: text, ok: isRight(v), score: v.score, code: v.code, src: typed ? 'typed' : 'gemini', tries });
        log('spoken_item', { id: step.id, ms: Date.now() - t0.current }); next();
      } });
    } else {
      act({ label: t({ hi: 'Aage badho', en: 'Continue' }), disabled: !(solved || afterModel), hint: showModel ? t({ hi: 'Model sentence ek baar khud bolo', en: 'Say the model sentence once yourself' }) : tries > 0 ? t({ hi: 'Theek karke phir check karo', en: 'Fix it and check again' }) : t({ hi: 'Pehle Meera ko jawab do', en: 'Answer Meera first' }), onClick: next });
    }
  }, [phase, verdict, solved, showModel, afterModel, typed, tries, get().lang]);

  return (
    <div class="speak">
      {role ? (
        <div class="chat">
          <div class="bubble-row"><Meera size={desktop ? 56 : 44} talking={phase === 'ready' && tries === 0} />
            <div class="bubble"><span class="who">Meera · HR</span><p>{plain(LINES[step.ask!])}</p><button class="mini" onClick={() => play(step.ask!)}><Volume2 size={14} />{t({ hi: 'Phir suno', en: 'Replay' })}</button></div></div>
          {phase === 'heard' && <div class="bubble-row me"><div class="bubble mine"><span class="who">{t({ hi: 'Aap', en: 'You' })}</span><Heard text={text} v={verdict} hideFix={hideFix} /></div></div>}
          {phase === 'heard' && !solved && !typed && <button class="link dispute" onClick={() => { log('transcript_dispute', { id: step.id, sec, said: text }); setPhase('ready'); fb(null); }}>{t({ hi: 'Humne galat suna? Phir bolo', en: 'Did we hear you wrong? Say it again' })}</button>}
          {phase === 'think' && <div class="bubble-row me"><div class="bubble mine typing" aria-label="Checking"><i /><i /><i /></div></div>}
          {solved && step.reply && <div class="bubble-row"><Meera size={desktop ? 56 : 44} /><div class="bubble"><span class="who">Meera · HR</span><p>{plain(LINES[step.reply])}</p></div></div>}
        </div>
      ) : (
        <div>
          <p class="eyebrow">{t({ hi: 'Bolkar jawab do', en: 'Answer out loud' })}</p>
          <h2>{t({ hi: 'Dost ko batao', en: 'Tell your friend' })}</h2>
        </div>
      )}

      <div class="card scene">
        <p class="scene-label">{step.probes && !step.cfg ? t({ hi: 'Kaise jawab dein', en: 'How to answer' }) : t({ hi: 'Situation', en: 'Situation' })}</p>
        <p>{t(step.prompt)}</p>
        {sec === 'fix' && topSlip() && <Said ev={topSlip()!.ev} />}
        {!step.test && tries === 0 && step.scene && <Timeline a={step.scene[0].label} b={step.scene[1].label} ta={step.scene[0].time} tb={step.scene[1].time} compact />}
      </div>

      {!step.test && tries >= 1 && !solved && step.starter && <p class="starter">{t({ hi: 'Aise shuru karo:', en: 'Start like this:' })} <b>{step.starter}</b></p>}
      {showModel && !solved && step.model && <div class="card model"><Line id={step.model} big /></div>}
      {step.test && phase === 'heard' && !role && <div class="card heard-card"><p class="scene-label">{typed ? t({ hi: 'Aapne likha', en: 'You wrote' }) : t({ hi: 'Humne suna', en: 'We heard' })}</p><Heard text={text} /></div>}

      {!(solved) && (typed ? (<>
        {err && <p class="err" role="alert">{err}</p>}
        <TypeBox focus={get().inputPref === 'type'} hint={step.starter} test={!!step.test} disabled={phase === 'heard' && step.test} onSubmit={s => { setErr(''); evaluate(s, 'typed'); }} canMic={Recorder.supported() && ai !== 'off'} onMic={() => { setTyped(false, true); setErr(''); setPhase('ready'); }} />
      </>) : (
        <div class="mic-zone">
          {err && <p class="err" role="alert">{err}</p>}
          <div class="mic-row">
          {phase === 'rec' ? (
            <button class="mic rec" onClick={stopRec} aria-label="Stop recording" style={{ '--lvl': level } as any}><Square size={26} /><span class="rec-timer" aria-hidden="true" /></button>
          ) : phase === 'think' ? (
            <button class="mic busy" disabled aria-label="Checking"><span class="spinner" /></button>
          ) : (
            <button class="mic" onClick={startRec} aria-label="Start recording"><Mic size={30} /></button>
          )}
          <div class="mic-text">
          <p class="mic-label">{phase === 'rec' ? t({ hi: 'Bol rahe ho... khatam hone pe dabao', en: 'Listening... tap when you finish' })
            : phase === 'think' ? (role ? t({ hi: 'Meera sun rahi hai...', en: 'Meera is listening...' }) : t({ hi: 'Check ho raha hai...', en: 'Checking...' }))
            : phase === 'heard' ? t({ hi: 'Phir se bolna hai? Mic dabao', en: 'Want to try again? Tap the mic' })
            : t({ hi: 'Mic dabao aur bolo', en: 'Tap the mic and speak' })}</p>
          {phase !== 'rec' && phase !== 'think' && <div class="mic-links"><button class="link" onClick={() => setTyped(true, true)}><Keyboard size={16} />{t({ hi: 'Type karna hai', en: 'Type instead' })}</button>{role && tries > 0 && step.ask && <button class="link" onClick={() => play(step.ask!)}><Volume2 size={16} />{t({ hi: 'Sawaal phir suno', en: 'Hear the question' })}</button>}</div>}
          <p class="privacy">{t({ hi: 'Sirf grammar check hota hai, accent nahi.', en: 'We only check grammar, never your accent.' })}</p>
          </div>
          </div>
        </div>
      ))}
      {step.test && phase === 'heard' && !typed && tries < 2 && <button class="link center" onClick={() => { log('transcript_dispute', { id: step.id, sec, said: text }); setPhase('ready'); }}><RotateCcw size={16} />{t({ hi: 'Galat suna? Phir record karo', en: 'Heard wrong? Record again' })}</button>}
    </div>
  );
}

function TypeBox({ onSubmit, canMic, onMic, disabled, test, focus, hint }: { onSubmit: (s: string) => void; canMic: boolean; onMic: () => void; disabled?: boolean; test?: boolean; focus?: boolean; hint?: string }) {
  const [v, setV] = useState('');
  const submit = () => { if (v.trim() && !disabled) onSubmit(v.trim()); };
  return (
    <div class="typebox">
      <textarea class="field" rows={3} value={v} disabled={disabled} enterkeyhint="done" maxLength={300} autoFocus={focus && !disabled} placeholder={!test && hint ? hint : t({ hi: 'Apna jawab likho', en: 'Type your answer' })} onInput={e => setV((e.target as HTMLTextAreaElement).value)}
        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } }} aria-label="Your sentence" />
      <div class="row between">
        {canMic ? <button class="link" onClick={onMic}><Mic size={16} />{t({ hi: 'Bolkar jawab do', en: 'Speak instead' })}</button> : <span />}
        {/* mousedown default would blur the field first; the layout then shifts (keyboard mode ends) and the tap misses. */}
        <button class="btn secondary sm" disabled={!v.trim() || disabled} onMouseDown={e => e.preventDefault()} onClick={submit}>{test ? (disabled ? t({ hi: 'Save ho gaya ✓', en: 'Saved ✓' }) : t({ hi: 'Jawab save karo', en: 'Save answer' })) : t({ hi: 'Check karo', en: 'Check' })}</button>
      </div>
    </div>
  );
}
