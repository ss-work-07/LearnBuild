import { describe, it, expect } from 'vitest';
import { analyze, checkBlank } from './checker';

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
});
