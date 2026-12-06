import type { Step, Section } from '../lib/content';
import type { Answer } from '../lib/store';

export interface Action { label: string; disabled?: boolean; onClick: () => void; hint?: string }
export interface Feedback { kind: 'ok' | 'bad' | 'info'; title: string; body?: string; extra?: preact.ComponentChildren }
export interface StepProps<S extends Step = Step> {
  step: S;
  sec: Section;
  /** Set the primary button for this step. */
  act: (a: Action | null) => void;
  /** Show or clear the feedback card above the primary button. */
  fb: (f: Feedback | null) => void;
  /** Save an answer (tests) or first-try result (lesson). */
  record: (a: Omit<Answer, 'ms'>) => void;
  next: () => void;
  desktop: boolean;
}
