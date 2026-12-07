import { describe, it, expect } from 'vitest';
import { analyze, checkBlank } from './checker';
import { SPEAK, FORMS, DAY2, DAY3, DAY7, DIAG, DIAG_B, LINES, plain, type Step } from './content';

const later = ['reach', 'get', 'arrive', 'come', 'go', 'enter', 'join', 'leave'];
const CINEMA = { first: ['start', 'begin'], later };
const FRIEND = { first: ['go', 'leave'], later: ['reach', 'get', 'arrive', 'come'] };
const BANK = { first: ['close', 'shut'], later };

const cases: [string, any, string][] = [
  // correct
  ['When I reached the cinema, the film had started.', CINEMA, 'ok'],
  ['When I reached the cinema, the film had already started.', CINEMA, 'ok'],
  ['The film had already begun when I came.', CINEMA, 'ok'],
  ["When I reached the cinema, the film'd already started.", CINEMA, 'ok'],
  ["When I got to my friend's house, he'd already gone out.", FRIEND, 'ok'],
  ['When I reached the bank, it had been closed.', BANK, 'ok'],
  ['When I reached the bank it had closed', BANK, 'ok'],
  ['By the time I left the company, I had trained ten new people.', null, 'ok'],
  ['When I joined, the team had already started the project.', null, 'ok'],
  ['When I got to class, the teacher had already taken attendance.', null, 'ok'],
  // the errors we teach against
  ['When I reached the cinema, the film started.', CINEMA, 'nohad'],
  ['When I had reached the cinema, the film started.', CINEMA, 'order'],
  ['When I had reached the cinema, the film had started.', CINEMA, 'both'],
  ['When I reached the cinema, the film has started.', CINEMA, 'has'],
  ['When I reached the cinema, the film had start.', CINEMA, 'form'],
  ['The film had started.', CINEMA, 'nolater'],
  ['When I reached his house, he had already went out.', FRIEND, 'form'],
  ["When I reached his house, he'd went out.", FRIEND, 'form'],
  ['When I reached the station, my train had already went.', null, 'form'],
  ['I had gone to Delhi last week.', null, 'nolater'],
  ['When I reach office, meeting start.', null, 'nohad'],
  // things that must NOT be treated as past perfect
  ["I'd like to tell you.", null, 'nohad'],
];

describe('analyze', () => {
  for (const [s, cfg, exp] of cases) it(`${exp}: ${s}`, () => expect(analyze(s, cfg).code).toBe(exp));
  it('scores the rubric 0-3', () => {
    expect(analyze('When I reached the bank, it had closed.', BANK).score).toBe(3);
    expect(analyze('When I reached the bank, it had close.', BANK).score).toBe(2);
    expect(analyze('When I reached the bank, it closed.', BANK).score).toBe(1);
  });
});

describe('checkBlank', () => {
  const acc = ['had booked', 'had already booked'];
  it.each([
    ['had booked', 'ok'], ['Had already booked.', 'ok'], ["he'd booked", 'ok'],
    ['booked', 'nohad'], ['had book', 'form'], ['has booked', 'has'],
  ])('%s -> %s', (inp, exp) => expect(checkBlank(inp, acc).code).toBe(exp));
  it('names the 3rd form of an irregular verb given a regular ending ("had payed")', () => {
    expect(checkBlank('had payed', ['had paid'])).toMatchObject({ code: 'form', fix: 'paid' });
  });
  it('treats a spelling slip in the right form as a form issue, not a missing "had" ("had answerd")', () => {
    expect(checkBlank('had answerd', ['had answered'], 'answer')).toMatchObject({ code: 'form', fix: 'answered' });
  });
  it('names the 3rd form of the given verb ("had answer")', () => {
    expect(checkBlank('had answer', ['had answered'], 'answer')).toMatchObject({ code: 'form', fix: 'answered' });
  });
});

/* Regression (simulated learners, Dec 2026): "leave"/"go" were in both the earlier-action and past-moment lists,
   so a correct "the bus had already left" was scored "had on the wrong action", even the model sentence itself. */
type Speak = Extract<Step, { kind: 'speak' }>;
const speakSteps = (sec: string, list: Step[]) => list.filter((s): s is Speak => s.kind === 'speak' && !s.check).map(s => [sec, s] as const);
const ALL: (readonly [string, Speak])[] = [
  ...speakSteps('speak', SPEAK), ...speakSteps('A', FORMS.A), ...speakSteps('B', FORMS.B), ...speakSteps('day2', DAY2),
  ...speakSteps('day3', DAY3), ...speakSteps('day7', DAY7), ...speakSteps('diag', DIAG), ...speakSteps('diagB', DIAG_B),
];
/** Correct answers a learner might give for each past-perfect speaking item (several phrasings each). */
const GOOD: Record<string, string[]> = {
  'speak:R1': ['When I reached the bus stop, the bus had already left.', 'when i reached the bus stop the bus had already left', 'Sorry ma\'am, when I reached the bus stop, the bus had already left.', 'When I reached the stop, the bus had left.', 'The bus had left when I reached the bus stop.', 'When I got to the stop, the bus had already gone.'],
  'speak:R2': ['When I joined, the team had already started the project.', 'The team had begun the project when I joined.'],
  'speak:R3': ['By the time I left the company, I had trained ten new people.'],
  'A:P1': ['When I reached the cinema, the film had already started.', 'When I reached the cinema at 6:15, the movie had already begun.'],
  'A:P2': ['When I called the restaurant, the kitchen had already closed.', 'When I phoned the restaurant, the kitchen had closed.'],
  'B:P1': ['When I reached the bank, it had already closed.', 'When I got to the bank, the bank had closed.'],
  'B:P2': ['When I called the bakery, they had already sold the last cake.', 'When I called, the bakery had sold the last cake.'],
  'day2:X4': ['When I reached my friend\'s house, he had already gone out.', 'When I got to his house, my friend had left.'],
  'day3:Y4': ['When I reached the ticket counter, the last ticket had already been sold.', 'When I reached the counter, they had sold the last ticket.'],
  'day7:Z4': ['When I joined the call at 11:05, the interviewer had already left.', 'When I joined the online interview, the interviewer had already left the call.', 'The interviewer had left the call when I joined.'],
  'diag:D3': ['When I reached the station at 8:10, my train had already left.', 'Sorry, when I reached the station, the train had already gone.'],
  'diagB:D3': ['When I joined, the call had already started.', 'When I joined the call at 4:10, it had already begun.'],
};

describe('every past-perfect speaking item accepts correct answers', () => {
  for (const [sec, s] of ALL) {
    if (!s.cfg) continue;
    const key = `${sec}:${s.id}`;
    if (s.model) it(`${key} accepts its own model sentence`, () => expect(analyze(plain(LINES[s.model!]), s.cfg).code).toBe('ok'));
    it(`${key} has regression answers`, () => expect(GOOD[key]?.length).toBeGreaterThan(0));
    for (const g of GOOD[key] || []) it(`${key}: ${g}`, () => expect(analyze(g, s.cfg).code).toBe('ok'));
  }
  it('still flags "had" on the past moment', () => {
    const r1 = SPEAK.find(s => s.id === 'R1') as Speak;
    expect(analyze('When I had reached the bus stop, the bus left.', r1.cfg).code).toBe('order');
    expect(analyze('When I had reached the stop, the bus had left.', r1.cfg).code).toBe('both');
    expect(analyze('When I reached the bus stop, the bus already left.', r1.cfg).code).toBe('nohad');
  });
});

describe('scored checks only accept answers about their own situation', () => {
  it('a correct sentence about a different scene is not credited', () => {
    const y4 = DAY3.find(s => s.id === 'Y4') as Speak;
    expect(analyze('When I reached the office, the meeting had already started.', y4.cfg).code).toBe('scene');
  });
  it('every scored past-perfect item names its scene', () => {
    for (const [sec, s] of ALL) if (s.test && s.mode === 'test' && s.cfg) expect(s.cfg.about?.length, `${sec}:${s.id}`).toBeGreaterThan(0);
  });
});
