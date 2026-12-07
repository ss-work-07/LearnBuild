import type { ComponentChildren, JSX } from 'preact';
import { useState } from 'preact/hooks';
import { Volume2, Brain, ChevronDown } from 'lucide-preact';
import { LINES, PRINCIPLES, type PKey } from '../lib/content';
import { play } from '../lib/audio';
import { log, t } from '../lib/store';

/** Renders lesson markup. [[x]] = earlier action (blue fill, ①), {{x}} = the past moment (violet ring, ②).
 *  Colour is never the only cue: each mark carries its number. */
export function Sentence({ text, marks = true, class: cls = '' }: { text: string; marks?: boolean; class?: string }) {
  const parts = text.split(/(\[\[.+?\]\]|\{\{.+?\}\})/g).filter(Boolean);
  return (
    <span class={`sent ${cls}`}>
      {parts.map((p, i) => {
        if (p.startsWith('[[')) { const x = p.slice(2, -2); return marks ? <mark key={i} class="g1"><i aria-hidden="true">1</i>{x}</mark> : x; }
        if (p.startsWith('{{')) { const x = p.slice(2, -2); return marks ? <span key={i} class="g2"><i aria-hidden="true">2</i>{x}</span> : x; }
        return p;
      })}
    </span>
  );
}

export function Say({ id, label = 'Listen', size = 'md' }: { id: string; label?: string; size?: 'md' | 'sm' }) {
  const [on, setOn] = useState(false);
  return (
    <button class={`say ${size} ${on ? 'on' : ''}`} aria-label={label} onClick={async e => {
      e.stopPropagation(); setOn(true); log('listen', { id }); await play(id); setOn(false);
    }}><Volume2 size={size === 'sm' ? 16 : 20} /></button>
  );
}

/** A sentence with its listen button. */
export function Line({ id, marks = true, big }: { id: string; marks?: boolean; big?: boolean }) {
  return <div class={`line ${big ? 'big' : ''}`}><Say id={id} /><p><Sentence text={LINES[id]} marks={marks} /></p></div>;
}

/** Two past stops and Now. Stop 1 = earlier action, stop 2 = the past moment we talk about. */
/** plain: the steps are only in time order (no "had" in the sentence), so neutral numbers, never the ① ② grammar marks. */
export function Timeline({ a, b, ta, tb, compact, anim, plain }: { a: string; b: string; ta?: string; tb?: string; compact?: boolean; anim?: boolean; plain?: boolean }) {
  return (
    <div class={`tl ${compact ? 'compact' : ''} ${anim ? 'anim' : ''} ${plain ? 'plain' : ''}`} role="img" aria-label={`First: ${a}. Then: ${b}. Then now.`}>
      <div class="tl-track" />
      <div class="stop s1"><b>1</b><span>{a}</span>{ta && <small>{ta}</small>}</div>
      <div class="stop s2"><b>2</b><span>{b}</span>{tb && <small>{tb}</small>}</div>
      <div class="stop now"><b /><span>Now</span></div>
    </div>
  );
}

export function Btn({ kind = 'primary', children, ...p }: { kind?: 'primary' | 'secondary' | 'ghost' | 'danger'; children: ComponentChildren } & JSX.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button {...p} class={`btn ${kind} ${p.class || ''}`}>{children}</button>;
}

export function Logo({ small }: { small?: boolean }) {
  return (
    <span class={`logo ${small ? 'small' : ''}`}>
      {/* The grammar is the brand: a filled dot (1, the finished action) and a ring (2, the past moment). */}
      <svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" class="lg-bg" /><circle cx="11" cy="16" r="4.5" fill="#7d9cf2" /><circle cx="21.5" cy="16" r="4" fill="none" stroke="#c3a8f5" stroke-width="2.5" /></svg>
      <b>Chuka</b>
    </span>
  );
}

/** Meera, the HR interviewer. Flat geometric portrait, drawn once and reused. */
export function Meera({ size = 64, talking }: { size?: number; talking?: boolean }) {
  return (
    <svg class={`avatar ${talking ? 'talking' : ''}`} width={size} height={size} viewBox="0 0 64 64" aria-label="Meera">
      <circle cx="32" cy="32" r="32" class="av-bg" />
      <path d="M12 64c2-12 10-18 20-18s18 6 20 18z" fill="#2c2c33" />
      <path d="M26 46l6 8 6-8z" fill="#fff" />
      <path d="M17 30c0-11 7-17 15-17s15 6 15 17c0 6-2 10-2 10H19s-2-4-2-10z" fill="#1d1a22" />
      <ellipse cx="32" cy="32" rx="11" ry="13" fill="#c98b62" />
      <path d="M21 26c3-7 9-9 15-8 4 1 7 4 7 8-6-1-13-1-22 0z" fill="#1d1a22" />
      <circle cx="28" cy="32" r="1.4" fill="#1d1a22" /><circle cx="36" cy="32" r="1.4" fill="#1d1a22" />
      <circle cx="32" cy="24" r="1" fill="#c0392b" />
      <path class="mouth" d="M29 39q3 2 6 0" stroke="#7a3b2e" stroke-width="1.6" fill="none" stroke-linecap="round" />
    </svg>
  );
}

export function Rahul({ size = 64 }: { size?: number }) {
  return (
    <svg class="avatar" width={size} height={size} viewBox="0 0 64 64" aria-label="Rahul">
      <circle cx="32" cy="32" r="32" class="av-bg" />
      <path d="M12 64c2-12 10-18 20-18s18 6 20 18z" fill="#f4f4f2" />
      <path d="M29 46h6l-3 12z" fill="#45454d" />
      <ellipse cx="32" cy="31" rx="11" ry="13" fill="#a8714d" />
      <path d="M20 28c0-9 6-13 12-13s13 3 12 13c-3-4-8-6-12-6-5 0-9 2-12 6z" fill="#231f1d" />
      <circle cx="28" cy="31" r="1.4" fill="#1d1a22" /><circle cx="36" cy="31" r="1.4" fill="#1d1a22" />
      <path d="M27 36c2 1 8 1 10 0" stroke="#231f1d" stroke-width="2.4" stroke-linecap="round" />
      <path d="M29 39q3 1.5 6 0" stroke="#6b3a24" stroke-width="1.6" fill="none" stroke-linecap="round" />
    </svg>
  );
}

export function Bar({ value, total, kind = '' }: { value: number; total: number; kind?: string }) {
  return <span class={`bar ${kind}`} role="progressbar" aria-valuenow={value} aria-valuemax={total}><b style={{ width: `${total ? (value / total) * 100 : 0}%` }} /></span>;
}

export function Legend() {
  return <p class="legend"><span class="g1 chip"><i>1</i>{t({ hi: 'pehle ho chuka tha', en: 'already done' })}</span><span class="g2 chip"><i>2</i>{t({ hi: 'past moment', en: 'the past moment' })}</span></p>;
}

/** "Why this step?": names the learning principle a screen applies, in learner words, with its source. */
export function Why({ p, compact }: { p: PKey; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const P = PRINCIPLES[p];
  return (
    <div class={`why ${open ? 'open' : ''} ${compact ? 'compact' : ''}`}>
      <button class="why-chip" aria-expanded={open} onClick={() => { setOpen(!open); if (!open) log('why_open', { p }); }}>
        <Brain size={15} /><span>{t({ hi: 'Yeh step kyun?', en: 'Why this step?' })}</span><b>{P.name}</b><ChevronDown size={15} class="why-caret" />
      </button>
      {open && <p class="why-body">{t(P.why)} <cite>{P.src}</cite></p>}
    </div>
  );
}

/** The full card version, for the laptop coach rail. */
export function WhyCard({ p, gagne }: { p: PKey; gagne?: string }) {
  const P = PRINCIPLES[p];
  return <div class="card why-card"><p class="eyebrow"><Brain size={14} /> {t({ hi: 'Learning design', en: 'Learning design' })}</p><b class="why-name">{P.name}</b>{gagne && <p class="why-gagne">{gagne}</p>}<p>{t(P.why)}</p><cite>{P.src}</cite></div>;
}

/** Worked example as a moving picture: the bus (action 1, blue) leaves at 9:00, Rahul (moment 2, violet) arrives at 9:05.
 *  The colours and numbers are the same ones every sentence uses, so the picture and the grammar marks teach one idea. */
export function BusScene({ run = 0, still }: { run?: number; still?: boolean }) {
  return (
    <div class={`bus-scene ${still ? 'still' : ''}`} key={run}>
      <svg viewBox="0 0 360 150" role="img" aria-label="At 9:00 the bus leaves the stop. At 9:05 Rahul reaches the stop. The bus had already left.">
        <defs><clipPath id="sceneclip"><rect width="360" height="150" rx="16" /></clipPath></defs>
        <g clip-path="url(#sceneclip)">
          <rect width="360" height="150" class="sc-sky" />
          <circle cx="300" cy="34" r="16" class="sc-sun" />
          <path d="M0 104h360v46H0z" class="sc-ground" />
          <path d="M0 122h360" class="sc-lane" />
          <g class="sc-stop"><path d="M150 50v62" /><rect x="132" y="36" width="36" height="20" rx="5" /><text x="150" y="50">BUS</text></g>
          <g class="sc-bus">
            <rect x="168" y="62" width="120" height="44" rx="10" class="sc-bus-body" />
            <rect x="178" y="70" width="22" height="16" rx="3" class="sc-win" /><rect x="206" y="70" width="22" height="16" rx="3" class="sc-win" /><rect x="234" y="70" width="22" height="16" rx="3" class="sc-win" /><rect x="262" y="70" width="18" height="24" rx="3" class="sc-win" />
            <circle cx="192" cy="108" r="8" class="sc-wheel" /><circle cx="264" cy="108" r="8" class="sc-wheel" />
            <g class="sc-badge1"><circle cx="176" cy="60" r="10" /><text x="176" y="64">1</text></g>
            <path d="M150 74h-14M150 86h-20M150 98h-12" class="sc-speed" />
          </g>
          <g class="sc-rahul">
            <circle cx="112" cy="70" r="8" class="sc-skin" /><path d="M104 66c2-6 14-6 16 0z" class="sc-hair" />
            <path d="M101 104l4-24h14l4 24z" class="sc-shirt" /><path d="M106 104l-2 14M118 104l2 14" class="sc-legs" />
            <g class="sc-badge2"><circle cx="128" cy="56" r="10" /><text x="128" y="60">2</text></g>
          </g>
          <g class="sc-clock"><rect x="14" y="14" width="74" height="30" rx="8" /><text x="51" y="35" class="t1">9:00</text><text x="51" y="35" class="t2">9:05</text></g>
        </g>
      </svg>
    </div>
  );
}

/** Memory strength over the next days (forgetting curve), with the 70% line where the next check is timed. */
export function MemoryCurve({ curve, nowDays, dueDays }: { curve: (d: number) => number; nowDays: number; dueDays?: number }) {
  const W = 300, H = 110, D = 8, x = (d: number) => 8 + (d / D) * (W - 16), y = (r: number) => 10 + (1 - r) * (H - 28);
  const pts = Array.from({ length: 41 }, (_, i) => { const d = (i / 40) * D; return `${x(d).toFixed(1)},${y(curve(d)).toFixed(1)}`; }).join(' ');
  const nd = Math.min(nowDays, D);
  return (
    <svg class="mem-curve" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Memory strength now ${Math.round(curve(nowDays) * 100)} percent`}>
      <line x1="8" x2={W - 8} y1={y(0.7)} y2={y(0.7)} class="mc-line" /><text x={W - 8} y={y(0.7) - 4} class="mc-lab" text-anchor="end">70%</text><text x={W - 8} y={H - 4} class="mc-lab" text-anchor="end">{t({ hi: '8 din', en: '8 days' })}</text>
      <polyline points={pts} class="mc-path" />
      {dueDays != null && dueDays <= D && <g><line x1={x(dueDays)} x2={x(dueDays)} y1="8" y2={H - 16} class="mc-due" /><text x={x(dueDays) + 4} y="18" class="mc-lab">{t({ hi: 'agla check', en: 'next check' })}</text></g>}
      <circle cx={x(nd)} cy={y(curve(nd))} r="6" class="mc-now" />
      <text x="8" y={H - 4} class="mc-lab">{t({ hi: 'pichhla check', en: 'last check' })}</text>
    </svg>
  );
}
