import { describe, it, expect } from 'vitest';
import { detectState, detectSince, detectHadOveruse, stateVerdict, diagnose, usesSinceRight, sinceVerdict, overuseVerdict, verdictFor } from './slips';

describe('stative progressive ("I am having")', () => {
  const slip: [string, string, string][] = [
    ['I am having 2 years of experience in sales.', 'am having', 'have'],
    ["I'm having good communication skills.", "I'm having", 'I have'],
    ['She is knowing Java and Python.', 'is knowing', 'knows'],
    ['I am also having a degree in commerce.', 'am also having', 'have'],
    ['I was having three years experience there.', 'was having', 'had'],
    ['We are understanding the problem.', 'are understanding', 'understand'],
  ];
  slip.forEach(([s, wrong, fix]) => it(s, () => { const h = detectState(s); expect(h?.wrong).toBe(wrong); expect(h?.fix).toBe(fix); }));
  const fine = ['I have 2 years of experience.', 'I am having lunch with my team.', 'I am having a meeting at five.', 'I am working on a project.', 'I know Java.'];
  fine.forEach(s => it(`no slip: ${s}`, () => expect(detectState(s)).toBeNull()));
  it('verdicts', () => {
    expect(stateVerdict('I have two years of experience').code).toBe('ok');
    expect(stateVerdict('I am having two years of experience').code).toBe('state');
    expect(stateVerdict('Two years').code).toBe('short');
    expect(stateVerdict('My experience is two years only').code).toBe('nohave');
  });
});

describe('"since" with a length of time', () => {
  // The fix must leave a grammatical sentence: "I am working here for 2 years" is still wrong.
  it('since 2 years, with present continuous', () => expect(detectSince('I am working here since 2 years.')).toMatchObject({ wrong: 'am working here since', fix: 'have been working here for' }));
  it("contraction: I'm doing MBA since 2 years", () => expect(detectSince("I'm doing MBA since 2 years")).toMatchObject({ wrong: "I'm doing MBA since", fix: 'I have been doing MBA for' }));
  it('she is living here since 3 years', () => expect(detectSince('She is living here since 3 years')).toMatchObject({ fix: 'has been living here for' }));
  it('since 2 years, no continuous verb', () => expect(detectSince('I know him since 2 years.')).toMatchObject({ wrong: 'since', fix: 'for' }));
  it('since last three months', () => expect(detectSince('I live in Pune since last three months')).toMatchObject({ wrong: 'since last', fix: 'for the last' }));
  it('since a long... years', () => expect(detectSince('since a couple of years I do this')).toMatchObject({ fix: 'for' }));
  ['I have lived here since 2019.', 'I have worked here for two years.', 'Since college I wanted this.'].forEach(s => it(`no slip: ${s}`, () => expect(detectSince(s)).toBeNull()));
  it('correct use is recognised', () => { expect(usesSinceRight('for two years')).toBe(true); expect(usesSinceRight('since 2021')).toBe(true); });
});

describe('"had" for a single past event', () => {
  it('had joined', () => expect(detectHadOveruse('I had joined Infosys in 2022.')).toMatchObject({ wrong: 'had joined', fix: 'joined' }));
  it('had gone', () => expect(detectHadOveruse('I had gone to Goa last year.')).toMatchObject({ fix: 'went' }));
  // Regression (simulated learner, Dec 2026): "after that" only tells events in order, so "had" there is overuse.
  it('had in a plain sequence ("after that I had made")', () => expect(detectHadOveruse('In my internship I learned advanced Excel first and after that I had made the weekly sales report.')).toMatchObject({ wrong: 'had made', fix: 'made' }));
  it('stays quiet when "after" introduces a past moment', () => expect(detectHadOveruse('After I had finished the report, I left.')).toBeNull());
  it('the skills answer is listened to for overuse', () => {
    const p = diagnose([{ q: 'mdq5', said: 'I have good Excel skills. After that I had made the weekly sales report.', probes: ['state', 'overuse'] }]);
    expect(p.pp.status).toBe('slip');
  });
  it('had went', () => expect(detectHadOveruse('I had went there in June')).toMatchObject({ fix: 'went' }));
  ['I joined Infosys in 2022.', 'I had to leave early.', 'When I joined, the team had already started.'].forEach(s => it(`no slip: ${s}`, () => expect(detectHadOveruse(s)).toBeNull()));
});

describe('diagnose', () => {
  const cfg = { first: ['leave', 'go'], later: ['reach', 'get', 'arrive', 'come'] };
  it('builds a profile with evidence', () => {
    const p = diagnose([
      { q: 'q1', said: 'I am having two years of experience since 2 years.', probes: ['state', 'since'] },
      { q: 'q2', said: 'I joined in 2022.', probes: ['overuse'] },
      { q: 'q3', said: 'When I reached the station, the train had already left.', probes: ['ppuse'], cfg },
    ]);
    expect(p.state.status).toBe('slip');
    expect(p.since.status).toBe('slip');
    expect(p.pp.status).toBe('clean');
  });
  it('a slip anywhere wins over a clean answer elsewhere', () => {
    const p = diagnose([
      { q: 'q3', said: 'When I reached the station, the train had already left.', probes: ['ppuse'], cfg },
      { q: 'q2', said: 'I had joined in 2022.', probes: ['overuse'] },
    ]);
    expect(p.pp.status).toBe('slip');
    expect(p.pp.evidence[0].hit?.fix).toBe('joined');
  });
  it('unheard when the structure never came up', () => expect(diagnose([{ q: 'q', said: 'Yes.', probes: ['state'] }]).state.status).toBe('unheard'));
});

describe('micro-fix verdicts', () => {
  it('since', () => {
    expect(sinceVerdict('I have been working here for two years').code).toBe('ok');
    expect(sinceVerdict('I am working here since two years').code).toBe('since');
    expect(sinceVerdict('I work in sales at a bank').code).toBe('nosince');
  });
  it('overuse', () => {
    expect(overuseVerdict('I joined Infosys in 2022').code).toBe('ok');
    expect(overuseVerdict('I had joined Infosys in 2022').code).toMatch('overuse');
  });
  it('dispatch', () => {
    expect(verdictFor('state', 'I have two years of experience').code).toBe('ok');
    expect(verdictFor(undefined, 'When I reached, the bus had left.', null).code).toBe('ok');
  });
});

// Real Gemini transcripts from the end-to-end check (synthetic voice → /api/transcribe): the checker must flag each slip.
describe('end-to-end transcripts', () => {
  const later = ['reach', 'get', 'arrive', 'come', 'go', 'enter', 'join', 'leave'];
  it('had went', () => expect(verdictFor(undefined, 'When I reached the cinema, the film had went already.', { first: ['start', 'begin'], later })).toMatchObject({ code: 'form', fix: 'gone' }));
  it('am having', () => expect(detectState('I am having two years of experience in sales.')).toMatchObject({ fix: 'have' }));
  it('since 2 years', () => expect(detectSince('I am working here since 2 years.')).toMatchObject({ fix: 'have been working here for' }));
  it('had joined', () => expect(detectHadOveruse('I had joined Infosys in 2022.')).toMatchObject({ fix: 'joined' }));
});
