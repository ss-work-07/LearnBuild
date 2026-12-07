// All learner-facing content. Two rules this file must keep (audited):
// 1. No test item (pre / post / day-2) reuses a scene, sentence or model answer from the lesson.
// 2. Test forms A and B are parallel: same skill, same item type, same position, matched difficulty.
import type { SceneCfg } from './checker';
import type { Probe, SlipId, CheckKind } from './slips';

export type Lang = 'hi' | 'en';
export type L = { hi: string; en: string };
export type Skill = 'M' | 'F' | 'D' | 'P';
export type Section = 'diag' | 'fix' | 'u2day2' | 'pre' | 'learn' | 'speak' | 'post' | 'day2' | 'day3' | 'day7' | 'u2learn' | 'u2speak' | 'u2post' | 'u2day7';

/* Every English sentence the learner can hear. [[x]] = earlier action (1), {{x}} = past moment (2).
   scripts/gen-audio.mjs turns these into Gemini TTS files. Keys starting with "mq"/"ma" are Meera's voice. */
export const LINES: Record<string, string> = {
  n1: "Rahul's interview was at ten, but he woke up late.",
  n3: 'When he {{reached}} the bus stop, the bus [[had already left]].',
  n4: 'When he {{reached}} the office, the interview [[had already started]].',
  b1: 'The bus [[had left]].',
  b2: 'The interview [[had started]].',
  d1: 'I went to Goa last year.',
  c1: 'When Rahul reached the bus stop, the bus left.',
  c2: 'When Rahul {{reached}} the bus stop, the bus [[had left]].',
  s1: 'I woke up, got ready and left for the interview.',
  p1: 'When Rahul {{reached}} the office, the other candidates [[had already arrived]].',
  p2: 'When Rahul {{sat down}}, the HR manager [[had already read]] his CV.',
  p3: "When Meera {{called}} Rahul's name, he [[had gone]] to the washroom.",
  p4: 'By the time the interview {{ended}}, Rahul [[had answered]] all the questions.',
  mq1: "Good morning. You're thirty minutes late. What happened?",
  ma1: "Oh no. Okay, don't worry. Let's begin.",
  mq2: 'Tell me about your last job. When you joined, was the project new?',
  ma2: 'Good. So you learned on the job.',
  mq3: 'By the time you left that company, what was your biggest achievement?',
  ma3: "Impressive. Thank you. We'll call you soon.",
  r1: 'When I {{reached}} the bus stop, the bus [[had already left]].',
  r2: 'When I {{joined}}, the team [[had already started]] the project.',
  cf: 'When I {{called}} her, she [[had already left]] the office.',
  r3: 'By the time I {{left}} the company, I [[had trained]] ten new people.',
  // Diagnostic: Meera's mock interview (ids start with "m" = Meera's voice)
  mdq1: 'Tell me about yourself. How much work experience do you have?',
  mdq2: 'When did you join your current company, or your college?',
  mdq3: "You're twenty minutes late. What happened?",
  mdq4: 'How long have you lived in your current city?',
  mdq5: 'What skills do you have for this role?',
  // Unit 2: "I have", not "I am having"
  mu2a: 'Priya, how much experience do you have?',
  u2b: 'I am having three years of experience.',
  mu2c: 'Okay. And what skills do you have?',
  u2d: 'I have good Excel skills, and I know SQL.',
  u2r1: 'I have three years of experience.',
  u2r2: 'I know SQL and Excel.',
  u2r3: 'I am having lunch with my team.',
  mu2q1: 'So, how much experience do you have?',
  mu2r1: 'Great, that is solid experience.',
  u2m1: 'I have two years of experience in banking.',
  mu2q2: 'What skills do you have for this job?',
  mu2r2: 'Good. That is useful for us.',
  u2m2: 'I know Excel, and I have a certificate in sales.',
  mu2q3: 'Tell me about your qualifications.',
  mu2q4: 'Do you have experience with customers?',
  mu2q5: 'Which languages do you know?',
  mu2q6: 'Do you have any certifications?',
  // Diagnostic form B: parallel questions for the re-diagnosis (same slips, new wording)
  mdq1b: 'Walk me through your background. How long have you worked or studied in your field?',
  mdq2b: 'When did you finish your degree?',
  mdq3b: 'Why did you miss the start of our first call?',
  mdq4b: 'How long have you used computers for work or study?',
  mdq5b: 'What do you know about our company?',
};
export const plain = (s: string) => s.replace(/\[\[|\]\]|\{\{|\}\}/g, '');

/* ---------- step types ---------- */
export interface Opt { t: string; why?: L }
export type Step =
  | { kind: 'story'; id: string; title?: string; scene?: 'bus'; lines: string[]; ask: L; opts: L[]; ans: number; ok: L; bad: L }
  | { kind: 'intro'; id: string; unit: 1 | 2; objective: L }
  | { kind: 'card'; id: string; eyebrow: L; title: L; body: L; lines?: string[]; pairs?: { l1: L; line: string }[]; callout?: L; calloutLine?: string }
  | { kind: 'teach'; id: string; view: 'rule' | 'bridge' | 'table' | 'recap' }
  | { kind: 'rows'; id: string; title: L; intro?: L; rows: Row[] }
  | { kind: 'choice'; id: string; test?: boolean; skill?: Skill; say?: string; stem: string; ask: L; opts: Opt[]; ans: number; note?: L }
  | { kind: 'blank'; id: string; test?: boolean; skill?: Skill; say?: string; stem: string; verb: string; accept: string[]; hint?: L }
  | { kind: 'build'; id: string; say: string; tiles: string[]; target: string; alt: string[] }
  | { kind: 'fix'; id: string; say: string; words: string[]; wrong: number; fix: string[]; fixAns: number }
  | { kind: 'speak'; id: string; test?: boolean; skill?: Skill; mode: 'test' | 'roleplay'; ask?: string; reply?: string;
      prompt: L; scene?: [Stop, Stop]; cfg: SceneCfg | null; model?: string; starter?: string;
      check?: CheckKind;    // which checker scores it (default: past perfect with cfg)
      probes?: Probe[] }    // diagnostic only: which slips this answer can reveal
  | { kind: 'conf'; id: string };
export interface Row { say?: string; text?: string; opts: string[]; ans: number; hint: L; tl?: [string, string]; tlPlain?: boolean /* order only: neutral numbers, not the ① ② grammar marks */ }
export interface Stop { label: string; time?: string }

const FIRST: L = { hi: 'Kaunsa kaam pehle hua?', en: 'Which happened first?' };
const MEAN: L = { hi: 'Iska matlab kya hai?', en: 'What does this mean?' };
const PICK: L = { hi: 'Sahi option chuno.', en: 'Choose the right words.' };
const BEST: L = { hi: 'Kaunsa jawab sahi hai?', en: 'Which answer is correct?' };
const SAYIT: L = { hi: 'Ek sentence mein bolo kya hua.', en: 'Say in one sentence what happened.' };
const later = ['reach', 'get', 'arrive', 'come', 'go', 'enter', 'join', 'leave'];

/* ---------- LESSON (scenes: Rahul's interview day; nothing here appears in any test) ---------- */
export const LEARN: Step[] = [
  { kind: 'intro', id: 'I1', unit: 1, objective: { hi: 'Is lesson ke baad: aap bolkar bata paayenge ki kisi past moment se pehle kya ho chuka tha, aur "had" sirf wahin lagaayenge. Kal naye sawaalon se ek 1-minute check.', en: 'By the end you can say, out loud, what had already happened before a past moment, and use "had" only there. Tomorrow, a 1-minute check with new questions.' } },
  { kind: 'story', id: 'L1', scene: 'bus', lines: ['n1', 'n3', 'n4'],
    ask: { hi: 'Jab Rahul bus stop pahuncha, bus kahan thi?', en: 'When Rahul reached the bus stop, where was the bus?' },
    opts: [{ hi: 'Wahin khadi thi', en: 'Still at the stop' }, { hi: 'Pehle hi ja chuki thi', en: 'Already gone' }], ans: 1,
    ok: { hi: '"had already left" = Rahul ke aane se pehle bus ja chuki thi.', en: '"had already left" = the bus left before Rahul arrived.' },
    bad: { hi: '"had already left" phir se suno. Bus pehle hi...?', en: 'Listen to "had already left" again. The bus was already...?' } },
  { kind: 'teach', id: 'L2', view: 'rule' },
  { kind: 'teach', id: 'L3', view: 'bridge' },
  { kind: 'teach', id: 'L4', view: 'table' },
  { kind: 'rows', id: 'L5', title: { hi: '"had" ke baad kaunsa form?', en: 'Which form comes after "had"?' },
    intro: { hi: 'Table yaad hai? Bina dekhe chuno.', en: 'Remember the table? Choose without looking.' },
    rows: [
      { text: 'had + go', opts: ['went', 'gone'], ans: 1, hint: { hi: 'go, went, gone. "had" ke baad: gone.', en: 'go, went, gone. After "had": gone.' } },
      { text: 'had + eat', opts: ['eaten', 'ate'], ans: 0, hint: { hi: 'eat, ate, eaten. "had eaten".', en: 'eat, ate, eaten. "had eaten".' } },
      { text: 'had + see', opts: ['saw', 'seen'], ans: 1, hint: { hi: 'see, saw, seen. "had seen".', en: 'see, saw, seen. "had seen".' } },
      { text: 'had + come', opts: ['come', 'came'], ans: 0, hint: { hi: 'come, came, come. 3rd form phir se "come".', en: 'come, came, come. The 3rd form is "come" again.' } },
    ] },
  { kind: 'rows', id: 'L6', title: { hi: 'Ek chhota word, alag matlab', en: 'One small word, a different meaning' },
    intro: { hi: 'Dono sentence suno. Har ek ka matlab chuno.', en: 'Listen to both. Choose what each one means.' },
    rows: [
      { say: 'c1', opts: ['He saw the bus leave', 'The bus was already gone'], ans: 0, tl: ['Rahul reached', 'bus left'], tlPlain: true,
        hint: { hi: 'Yahan "had" nahi hai. Matlab: Rahul pahuncha, PHIR bus chali.', en: 'No "had" here. So: Rahul arrived, THEN the bus left.' } },
      { say: 'c2', opts: ['He saw the bus leave', 'The bus was already gone'], ans: 1, tl: ['bus left', 'Rahul reached'],
        hint: { hi: '"had left" = bus pehle hi ja chuki thi.', en: '"had left" = the bus left before he arrived.' } },
    ] },
  { kind: 'choice', id: 'E1', say: 'c2', stem: 'When Rahul reached the bus stop, the bus had left.', ask: { hi: 'Explain karo: "had" "the bus left" ke saath kyun hai?', en: 'Explain it: why does "had" go with "the bus left"?' }, ans: 1, opts: [
    { t: 'It happened a long time ago', why: { hi: 'Yahi Hindi "tha" wala trap hai. "had" ka matlab "bahut purana" nahi. Matlab hai: past moment se PEHLE.', en: 'This is the common trap. "had" does not mean "very old". It means: BEFORE the past moment.' } },
    { t: 'It was finished before Rahul reached', why: { hi: 'Bilkul. Past moment = Rahul pahuncha ②. Bus usse pehle ja chuki thi ①.', en: 'Exactly. Past moment = Rahul reached ②. The bus left before that ①.' } },
    { t: 'It comes second in the sentence', why: { hi: 'Sentence ka order nahi, time ka order dekho. "had" = pehle wala kaam.', en: 'Not the word order, the time order. "had" = the earlier action.' } } ] },
  { kind: 'rows', id: 'L7', title: { hi: 'Kab "had" NAHI lagana', en: 'When NOT to use "had"' },
    intro: { hi: '"had" tabhi lagta hai jab aap kisi past moment ki baat kar rahe hain, aur kaam usse pehle ho chuka tha.', en: 'Use "had" only when you are talking about a past moment, and the action was finished before it.' },
    rows: [
      { text: 'I had gone to Goa last year.', opts: ['Correct', 'Wrong'], ans: 1,
        hint: { hi: 'Koi doosra past moment nahi hai. Bas: "I went to Goa last year."', en: 'There is no other past moment. Just: "I went to Goa last year."' } },
      { say: 's1', opts: ['Correct', 'Wrong'], ans: 0,
        hint: { hi: 'Kaam order mein bataye hain. Order khud dikh raha hai, toh "had" ki zaroorat nahi.', en: 'The actions are told in order. The order is already clear, so no "had" needed.' } },
      { say: 'n4', opts: ['Correct', 'Wrong'], ans: 0,
        hint: { hi: 'Past moment: Rahul pahuncha. Interview usse pehle shuru ho chuka tha. Sahi.', en: 'Past moment: Rahul reached. The interview started before that. Correct.' } },
    ] },
  { kind: 'choice', id: 'P1', say: 'p1', stem: 'When Rahul reached the office, the other candidates ________.', ask: PICK, ans: 0, opts: [
    { t: 'had already arrived', why: { hi: 'Sahi. Woh Rahul se pehle aa chuke the.', en: 'Right. They arrived before Rahul did.' } },
    { t: 'has already arrived', why: { hi: '"has" abhi (present) ke liye hai. Yeh kahani past ki hai, toh "had".', en: '"has" connects to now. This story is in the past, so "had".' } },
    { t: 'had already arrive', why: { hi: '"had" ke baad 3rd form: arrive, arrived, arrived.', en: 'After "had", use the 3rd form: arrive, arrived, arrived.' } },
    { t: 'already arrive', why: { hi: 'Kaam pehle ho chuka tha, toh "had" + 3rd form chahiye.', en: 'It was done before, so you need "had" + 3rd form.' } } ] },
  { kind: 'build', id: 'P2', say: 'p2', tiles: ['the HR manager', 'when', 'had', 'read', 'Rahul', 'has', 'sat down', 'already', 'his CV'],
    target: 'when Rahul sat down the HR manager had already read his CV', alt: ['when Rahul sat down the HR manager had read his CV'] },
  { kind: 'fix', id: 'P3', say: 'p3', words: "When Meera called Rahul's name, he had went to the washroom.".split(' '), wrong: 7, fix: ['go', 'gone', 'goes'], fixAns: 1 },
  { kind: 'blank', id: 'P4', say: 'p4', stem: 'By the time the interview ended, Rahul ________ all the questions.', verb: 'answer',
    accept: ['had answered', 'had already answered'], hint: { hi: '"By the time" bhi ek past moment hai. answer ka 3rd form: answered.', en: '"By the time" also marks a past moment. had + 3rd form of answer.' } },
];

/* ---------- MASTERY LOOP: one fresh item per skill the learner missed on the first try in Learn ---------- */
export const LEARN_SKILL: Record<string, 'M' | 'F' | 'D'> = { L1: 'M', L6: 'M', E1: 'M', P2: 'M', L5: 'F', P1: 'F', P3: 'F', P4: 'F', L7: 'D' };
export const REPAIR: Record<'M' | 'F' | 'D', Step> = {
  M: { kind: 'choice', id: 'RM', stem: 'When Rahul called his mother, she had already heard the news.', ask: FIRST, ans: 1, opts: [
    { t: 'Rahul called', why: { hi: '"had heard" pehle wala kaam hai. Call baad mein aaya.', en: '"had heard" is the earlier action. The call came later.' } },
    { t: 'She heard the news', why: { hi: 'Sahi. "had heard" = call se pehle hi pata chal chuka tha.', en: 'Right. "had heard" = she knew before the call.' } },
    { t: 'Both at the same time', why: { hi: '"had" batata hai ki ek kaam pehle khatam ho chuka tha.', en: '"had" tells you one action was finished first.' } }] },
  F: { kind: 'blank', id: 'RF', stem: 'When Rahul got home, his little sister ________ all the sweets.', verb: 'eat', accept: ['had eaten', 'had already eaten'],
    hint: { hi: 'eat, ate, eaten. "had" ke baad 3rd form.', en: 'eat, ate, eaten. After "had", the 3rd form.' } },
  D: { kind: 'rows', id: 'RD', title: { hi: 'Ek baar aur: "had" chahiye ya nahi?', en: 'One more time: "had" or not?' }, rows: [
    { text: 'I had bought a new phone last week.', opts: ['Correct', 'Wrong'], ans: 1, hint: { hi: 'Sirf ek past kaam. "I bought a new phone last week."', en: 'Only one past action. "I bought a new phone last week."' } },
    { text: 'I locked the door and then took an auto to the station.', opts: ['Correct', 'Wrong'], ans: 0, hint: { hi: 'Kaam ek ke baad ek bataye hain ("and then"), toh order pehle se clear hai. "had" nahi chahiye.', en: 'The actions are told in order ("and then"), so the order is already clear. No "had" needed.' } },
    { text: 'When Rahul got home, his mother had already cooked dinner.', opts: ['Correct', 'Wrong'], ans: 0, hint: { hi: 'Past moment: Rahul ghar pahuncha. Khana usse pehle ban chuka tha.', en: 'Past moment: Rahul got home. Dinner was cooked before that.' } }] },
};

/* ---------- ROLE-PLAY with Meera (speaking) ---------- */
export const SPEAK: Step[] = [
  { kind: 'speak', id: 'R1', mode: 'roleplay', ask: 'mq1', reply: 'ma1', model: 'r1', starter: 'When I reached the bus stop, …',
    prompt: { hi: 'Bus 9:00 baje chali gayi. Aap 9:05 pe bus stop pahunche. Meera ko batao.', en: 'The bus left at 9:00. You reached the stop at 9:05. Tell Meera.' },
    scene: [{ label: 'bus left', time: '9:00' }, { label: 'you reached the stop', time: '9:05' }], cfg: { first: ['leave', 'go'], later } },
  { kind: 'speak', id: 'R2', mode: 'roleplay', ask: 'mq2', reply: 'ma2', model: 'r2', starter: 'When I joined, the team …',
    prompt: { hi: 'Team ne project January mein shuru kiya. Aapne June mein join kiya.', en: 'The team started the project in January. You joined in June.' },
    scene: [{ label: 'team started the project', time: 'Jan' }, { label: 'you joined', time: 'Jun' }], cfg: { first: ['start', 'begin'], later } },
  { kind: 'speak', id: 'R3', mode: 'roleplay', ask: 'mq3', reply: 'ma3', model: 'r3', starter: 'By the time I left the company, I …',
    prompt: { hi: 'Aapne 10 naye logon ko train kiya. Phir 2024 mein company chhodi.', en: 'You trained 10 new people. Then you left the company in 2024.' },
    scene: [{ label: 'you trained 10 people' }, { label: 'you left', time: '2024' }], cfg: null },
  { kind: 'teach', id: 'L8', view: 'recap' },
];

/* ---------- TESTS: two parallel forms, counterbalanced (half of learners get A first) ---------- */
const formA: Step[] = [
  { kind: 'choice', id: 'M1', test: true, skill: 'M', stem: 'When Sana opened the email, the job offer had expired.', ask: FIRST, ans: 1,
    opts: [{ t: 'Sana opened the email' }, { t: 'The job offer expired' }, { t: 'Both at the same time' }] },
  { kind: 'choice', id: 'F1', test: true, skill: 'F', stem: 'When I got back from lunch, someone ________ my seat.', ask: PICK, ans: 0,
    opts: [{ t: 'had already taken' }, { t: 'had already took' }, { t: 'has already taken' }, { t: 'already take' }] },
  { kind: 'choice', id: 'D1', test: true, skill: 'D', stem: 'Your friend asks: "What did you do on Sunday?"', ask: BEST, ans: 0,
    opts: [{ t: 'I watched a film.' }, { t: 'I had watched a film.' }, { t: 'Both are correct.' }] },
  { kind: 'choice', id: 'M2', test: true, skill: 'M', stem: '"When the guests arrived, Priya cooked dinner."', ask: MEAN, ans: 0,
    opts: [{ t: 'She started cooking after they came.' }, { t: 'Dinner was ready before they came.' }, { t: 'She did not cook.' }] },
  { kind: 'choice', id: 'F2', test: true, skill: 'F', stem: 'By the time the meeting started, Ravi ________ the slides.', ask: PICK, ans: 1,
    opts: [{ t: 'had wrote' }, { t: 'had written' }, { t: 'has written' }, { t: 'was write' }] },
  { kind: 'choice', id: 'D2', test: true, skill: 'D', stem: 'On Saturday I ________ my room and then went to the market.', ask: PICK, ans: 0,
    opts: [{ t: 'cleaned' }, { t: 'had cleaned' }, { t: 'Both are correct.' }] },
  { kind: 'choice', id: 'M3', test: true, skill: 'M', stem: 'When we got to the wedding hall, the bride had already arrived.', ask: { hi: 'Kya humne dulhan ko aate hue dekha?', en: 'Did we see the bride arrive?' }, ans: 0,
    opts: [{ t: 'No, she was already there.' }, { t: 'Yes, she came after us.' }, { t: 'We can\'t say.' }] },
  { kind: 'blank', id: 'F3', test: true, skill: 'F', stem: "When we reached the hotel, we didn't wait at all: my father ________ the room.", verb: 'book', accept: ['had booked', 'had already booked'] },
  { kind: 'choice', id: 'D3', test: true, skill: 'D', stem: 'When Asha reached the exam hall, the bell ________. She was late.', ask: PICK, ans: 1,
    opts: [{ t: 'rang' }, { t: 'had already rung' }, { t: 'Both are correct.' }] },
  { kind: 'speak', id: 'P1', test: true, skill: 'P', mode: 'test', prompt: { hi: 'Aap cinema 6:15 pe pahunche. Film 6:00 baje shuru ho gayi thi. Dost ko batao.', en: 'You reached the cinema at 6:15. The film began at 6:00. Tell your friend.' },
    scene: [{ label: 'film began', time: '6:00' }, { label: 'you reached', time: '6:15' }], cfg: { first: ['start', 'begin'], later, about: ['cinema', 'film', 'movie', 'show', 'theat', 'picture'] } },
  { kind: 'speak', id: 'P2', test: true, skill: 'P', mode: 'test', prompt: { hi: 'Aapne 10:30 baje restaurant ko phone kiya. Kitchen 10:00 baje band ho gaya tha. Dost ko batao.', en: 'You called the restaurant at 10:30. The kitchen closed at 10:00. Tell your friend.' },
    scene: [{ label: 'kitchen closed', time: '10:00' }, { label: 'you called', time: '10:30' }], cfg: { first: ['close', 'shut'], later: [...later, 'call', 'phone', 'ring'], about: ['restaurant', 'kitchen', 'hotel', 'food', 'order'] } },
];
const formB: Step[] = [
  { kind: 'choice', id: 'M1', test: true, skill: 'M', stem: 'When Arjun went to the ATM, the cash had run out.', ask: FIRST, ans: 1,
    opts: [{ t: 'Arjun went to the ATM' }, { t: 'The cash ran out' }, { t: 'Both at the same time' }] },
  { kind: 'choice', id: 'F1', test: true, skill: 'F', stem: 'When Meena reached the counter, the clerk ________ all the forms.', ask: PICK, ans: 0,
    opts: [{ t: 'had already given' }, { t: 'had already gave' }, { t: 'has already given' }, { t: 'already give' }] },
  { kind: 'choice', id: 'D1', test: true, skill: 'D', stem: 'Your friend asks: "What did you do last month?"', ask: BEST, ans: 0,
    opts: [{ t: 'I got a new job.' }, { t: 'I had got a new job.' }, { t: 'Both are correct.' }] },
  { kind: 'choice', id: 'M2', test: true, skill: 'M', stem: '"When the manager called, Rohan sent the report."', ask: MEAN, ans: 0,
    opts: [{ t: 'He sent it after the call.' }, { t: 'He sent it before the call.' }, { t: 'He did not send it.' }] },
  { kind: 'choice', id: 'F2', test: true, skill: 'F', stem: 'By the time the boss asked, Neha ________ the work.', ask: PICK, ans: 1,
    opts: [{ t: 'had did' }, { t: 'had done' }, { t: 'has done' }, { t: 'was do' }] },
  { kind: 'choice', id: 'D2', test: true, skill: 'D', stem: 'Yesterday I ________ my mother and then cooked lunch.', ask: PICK, ans: 0,
    opts: [{ t: 'called' }, { t: 'had called' }, { t: 'Both are correct.' }] },
  { kind: 'choice', id: 'M3', test: true, skill: 'M', stem: 'When Vikram moved to Pune, his brother had already found a flat there.', ask: { hi: 'Kya Vikram ko flat dhoondhna pada?', en: 'Did Vikram have to look for a flat?' }, ans: 0,
    opts: [{ t: 'No, a flat was already found.' }, { t: 'Yes, they searched together.' }, { t: 'We can\'t say.' }] },
  { kind: 'blank', id: 'F3', test: true, skill: 'F', stem: 'When I got to the shop, the old price tags were gone: they ________ the prices.', verb: 'change', accept: ['had changed', 'had already changed'] },
  { kind: 'choice', id: 'D3', test: true, skill: 'D', stem: 'When Imran reached the stadium, the match ________. He missed the first goal.', ask: PICK, ans: 1,
    opts: [{ t: 'began' }, { t: 'had already begun' }, { t: 'Both are correct.' }] },
  { kind: 'speak', id: 'P1', test: true, skill: 'P', mode: 'test', prompt: { hi: 'Aap bank 3:05 pe pahunche. Bank 3:00 baje band ho gaya tha. Dost ko batao.', en: 'You reached the bank at 3:05. The bank closed at 3:00. Tell your friend.' },
    scene: [{ label: 'bank closed', time: '3:00' }, { label: 'you reached', time: '3:05' }], cfg: { first: ['close', 'shut'], later, about: ['bank'] } },
  { kind: 'speak', id: 'P2', test: true, skill: 'P', mode: 'test', prompt: { hi: 'Aapne 8:00 baje bakery ko phone kiya. Unhone 7:30 baje aakhri cake bech diya tha. Dost ko batao.', en: 'You called the bakery at 8:00. They sold the last cake at 7:30. Tell your friend.' },
    scene: [{ label: 'last cake sold', time: '7:30' }, { label: 'you called', time: '8:00' }], cfg: { first: ['sell'], later: [...later, 'call', 'phone', 'ring'], about: ['bakery', 'cake', 'shop'] } },
];
export const FORMS = { A: formA, B: formB };

export const DAY2: Step[] = [
  { kind: 'choice', id: 'X1', test: true, skill: 'M', stem: 'When Tara checked her phone, the message had disappeared.', ask: FIRST, ans: 1,
    opts: [{ t: 'Tara checked her phone' }, { t: 'The message disappeared' }, { t: 'Both at the same time' }] },
  { kind: 'blank', id: 'X2', test: true, skill: 'F', stem: 'When I asked for the bill, my friend ________ it.', verb: 'pay', accept: ['had paid', 'had already paid'] },
  { kind: 'choice', id: 'X3', test: true, skill: 'D', stem: 'Your friend asks: "What did you do yesterday?"', ask: BEST, ans: 1,
    opts: [{ t: 'I had met my cousin.' }, { t: 'I met my cousin.' }, { t: 'Both are correct.' }] },
  { kind: 'speak', id: 'X4', test: true, skill: 'P', mode: 'test', prompt: { hi: 'Aap dost ke ghar pahunche. Woh 10 minute pehle bahar chala gaya tha.', en: 'You reached your friend\'s house. He went out 10 minutes before.' },
    scene: [{ label: 'friend went out' }, { label: 'you reached' }], cfg: { first: ['go', 'leave'], later: ['reach', 'get', 'arrive', 'come'], about: ['friend', 'house', 'home', 'place', 'out'] } },
];

/* Spaced checks on day 3 and day 7: new scenes, same item types (expanding intervals, Cepeda et al. 2006). */
export const DAY3: Step[] = [
  { kind: 'choice', id: 'Y1', test: true, skill: 'M', stem: 'When the doctor came out, Papa had already paid the bill.', ask: FIRST, ans: 1,
    opts: [{ t: 'The doctor came out' }, { t: 'Papa paid the bill' }, { t: 'Both at the same time' }] },
  { kind: 'blank', id: 'Y2', test: true, skill: 'F', stem: 'When I opened the fridge, my brother ________ the last mango.', verb: 'eat', accept: ['had eaten', 'had already eaten'] },
  { kind: 'choice', id: 'Y3', test: true, skill: 'D', stem: 'Your manager asks: "When did you finish the report?"', ask: BEST, ans: 0,
    opts: [{ t: 'I finished it on Monday.' }, { t: 'I had finished it on Monday.' }, { t: 'Both are correct.' }] },
  { kind: 'speak', id: 'Y4', test: true, skill: 'P', mode: 'test', prompt: { hi: 'Aap 7:10 pe ticket counter pahunche. Aakhri ticket 7:00 baje bik gaya tha. Dost ko batao.', en: 'You reached the ticket counter at 7:10. The last ticket was sold at 7:00. Tell your friend.' },
    scene: [{ label: 'last ticket sold', time: '7:00' }, { label: 'you reached', time: '7:10' }], cfg: { first: ['sell'], later, about: ['ticket', 'counter', 'seat', 'show'] } },
];
export const DAY7: Step[] = [
  { kind: 'choice', id: 'Z1', test: true, skill: 'M', stem: '"When the teacher entered, the students stood up."', ask: MEAN, ans: 0,
    opts: [{ t: 'They stood up after she came in.' }, { t: 'They were standing before she came in.' }, { t: 'They did not stand.' }] },
  { kind: 'choice', id: 'Z2', test: true, skill: 'F', stem: 'By the time the guests left, the children ________ all the cake.', ask: PICK, ans: 0,
    opts: [{ t: 'had eaten' }, { t: 'had ate' }, { t: 'has eaten' }, { t: 'eat' }] },
  { kind: 'choice', id: 'Z3', test: true, skill: 'D', stem: 'Last Sunday I ________ a movie and then went to sleep.', ask: PICK, ans: 0,
    opts: [{ t: 'watched' }, { t: 'had watched' }, { t: 'Both are correct.' }] },
  { kind: 'speak', id: 'Z4', test: true, skill: 'P', mode: 'test', prompt: { hi: 'Aapne 11:05 pe online interview join kiya. Interviewer 11:00 baje call chhod chuke the. Dost ko batao.', en: 'You joined the online interview at 11:05. The interviewer left the call at 11:00. Tell your friend.' },
    scene: [{ label: 'interviewer left', time: '11:00' }, { label: 'you joined', time: '11:05' }], cfg: { first: ['leave', 'go', 'end'], later: [...later, 'log'], about: ['interview', 'call', 'meeting', 'online', 'zoom', 'meet'] } },
];

/* ---------- The learning design, made visible: every step names the principle it applies ---------- */
export type PKey = 'diagnose' | 'pretest' | 'notice' | 'dual' | 'bridge' | 'worked' | 'retrieval' | 'contrast' | 'selfexp' | 'discrim' | 'fading' | 'task' | 'mastery' | 'spacing' | 'calib' | 'summary';
export const PRINCIPLES: Record<PKey, { name: string; why: L; src: string }> = {
  diagnose: { name: 'Diagnose, then prescribe', src: 'Black & Wiliam 1998, formative assessment', why: { hi: 'Pehle sunte hain aap kaunsi galti karte ho. Phir sirf wahi sikhate hain. Jo aap sahi bolte ho, us pe time waste nahi.', en: 'First we listen for the slips you actually make, then teach only those. No time spent on what you already say right.' } },
  pretest: { name: 'Pretesting', src: 'Richland, Kornell & Kao 2009', why: { hi: 'Seekhne se pehle try karna dimaag ko "gap" dikhata hai, phir lesson zyada chipakta hai. Galat hona bhi kaam ka hai.', en: 'Trying before you are taught shows your brain the gap, so the lesson sticks better. Getting it wrong here still helps.' } },
  notice: { name: 'Meaning before form', src: 'Schmidt 1990, noticing', why: { hi: 'Pehle kahani ka matlab, phir rule. Aap khud notice karte ho ki "had" kya kaam kar raha hai.', en: 'Meaning first, rule second. You notice what "had" is doing before anyone names it.' } },
  dual: { name: 'Dual coding', src: 'Paivio 1986; Mayer 2009', why: { hi: 'Words + picture (timeline) dono saath. Do raste se yaad hota hai.', en: 'Words and a picture (the timeline) together give memory two routes in.' } },
  bridge: { name: 'L1 bridge', src: 'Contrastive analysis; Sailaja 2009', why: { hi: 'Jo aap Hindi mein jaante ho (chuka tha) usse jodo, aur Hindi ka trap (tha ≠ had) pehle se pakdo.', en: 'Link to what you already know, and defuse the one trap your first language sets.' } },
  worked: { name: 'Worked example', src: 'Sweller 1988, cognitive load', why: { hi: 'Poora bana hua example pehle. Naye seekhne wale ke liye yeh khud try karne se kam load hai.', en: 'A complete example first. For a beginner this costs less mental effort than solving from scratch.' } },
  retrieval: { name: 'Retrieval practice', src: 'Roediger & Karpicke 2006', why: { hi: 'Table chhupa hai. Yaad se nikaalna padh ke dobara dekhne se zyada yaad karata hai.', en: 'The table is hidden. Pulling it from memory builds recall more than re-reading does.' } },
  contrast: { name: 'Contrasting cases', src: 'Schwartz & Bransford 1998', why: { hi: 'Do sentence, sirf ek word ka farak. Farak hi rule sikhaata hai.', en: 'Two sentences, one word apart. The difference is what teaches.' } },
  selfexp: { name: 'Self-explanation', src: 'Chi et al. 1994', why: { hi: '"Kyun" batana samajh ko pakka karta hai, aur galat soch (purana = had) ko pakadta hai.', en: 'Saying why deepens understanding and catches the wrong idea ("old past = had").' } },
  discrim: { name: 'Discrimination', src: 'Rohrer 2012, interleaving', why: { hi: 'Sirf "kab lagana" nahi, "kab NAHI lagana" bhi. Warna har jagah "had" lagne lagta hai.', en: 'Not just when to use it but when NOT to. Otherwise "had" ends up everywhere.' } },
  fading: { name: 'Scaffold fading', src: 'Renkl & Atkinson 2003; Vygotsky ZPD', why: { hi: 'Madad dheere dheere kam: choose → banao → theek karo → khud likho → khud bolo.', en: 'Support steps down: choose → build → fix → write → say it yourself.' } },
  task: { name: 'Task-based practice', src: 'Ellis 2003; Merrill 2002', why: { hi: 'Asli kaam (interview) mein use karo. Galti pe pehle hint, phir starter, phir model.', en: 'Use it in the real task (an interview). A mistake gets a hint, then a starter, then a model.' } },
  mastery: { name: 'Mastery loop', src: 'Bloom 1968', why: { hi: 'Jo pehli baar galat hua, uska ek naya sawaal. Sab ek level pe aate hain.', en: 'Whatever you missed first time comes back as a new question, so no gap is left behind.' } },
  spacing: { name: 'Spaced retrieval', src: 'Ebbinghaus; Cepeda et al. 2006', why: { hi: 'Bhoolne se thoda pehle dobara yaad karna memory ko lamba banata hai: 1 din, 3 din, 7 din.', en: 'Recalling just before you would forget makes memory last longer: day 1, day 3, day 7.' } },
  calib: { name: 'Calibration', src: 'Dunlosky & Rawson 2012', why: { hi: 'Confidence aur asli score ko milao, taaki pata chale aapko sach mein kitna aata hai.', en: 'Comparing confidence with your real score shows what you actually know.' } },
  summary: { name: 'Consolidation', src: 'Gagné, event 9', why: { hi: 'Teen line mein poora unit. Final check se pehle dimaag mein ek saaf picture.', en: 'The whole unit in three lines: one clear picture before the final check.' } },
};
export const STEP_P: Record<string, PKey> = {
  L1: 'notice', L2: 'dual', L3: 'bridge', L4: 'worked', L5: 'retrieval', L6: 'contrast', E1: 'selfexp', L7: 'discrim',
  P1: 'fading', P2: 'fading', P3: 'fading', P4: 'fading', RM: 'mastery', RF: 'mastery', RD: 'mastery',
  R1: 'task', R2: 'task', R3: 'task', L8: 'summary',
  I1: 'diagnose', I2: 'diagnose', F1: 'task',
  S1: 'notice', S2: 'worked', S3: 'bridge', S4: 'retrieval', S5: 'selfexp', S6: 'discrim', S7: 'fading', T1: 'task', T2: 'task',
};
export const SEC_P: Partial<Record<Section, PKey>> = { diag: 'diagnose', u2day7: 'spacing', pre: 'pretest', post: 'calib', day2: 'spacing', day3: 'spacing', day7: 'spacing' };

/* ---------- DIAGNOSTIC: a 3-minute mock interview. Each answer can reveal one or two slips. ---------- */
const diagLater = [...later, 'come', 'walk', 'run'];
export const DIAG: Step[] = [
  { kind: 'speak', id: 'D1', test: true, mode: 'roleplay', ask: 'mdq1', probes: ['state', 'since', 'overuse'], cfg: null,
    prompt: { hi: '1-2 sentence mein, jaise asli interview mein. Fresher ho toh projects ya internship ke baare mein bolo.', en: 'Answer in 1–2 sentences, like a real interview. Freshers: talk about projects or internships.' } },
  { kind: 'speak', id: 'D2', test: true, mode: 'roleplay', ask: 'mdq2', probes: ['overuse'], cfg: null,
    prompt: { hi: 'Batao kab join kiya. Ek sentence.', en: 'Say when you joined. One sentence.' } },
  { kind: 'speak', id: 'D3', test: true, mode: 'roleplay', ask: 'mdq3', probes: ['ppuse'], cfg: { first: ['leave', 'go', 'depart'], later: diagLater },
    prompt: { hi: 'Aapki train 8:00 baje chali gayi. Aap 8:10 pe station pahunche. Meera ko batao.', en: 'Your train left at 8:00. You reached the station at 8:10. Tell Meera.' } },
  { kind: 'speak', id: 'D4', test: true, mode: 'roleplay', ask: 'mdq4', probes: ['since', 'state'], cfg: null,
    prompt: { hi: 'Batao kitne time se. Ek sentence.', en: 'Say how long. One sentence.' } },
  { kind: 'speak', id: 'D5', test: true, mode: 'roleplay', ask: 'mdq5', probes: ['state', 'overuse'], cfg: null,
    prompt: { hi: 'Do skills batao.', en: 'Name two skills.' } },
];

/* Parallel form for re-diagnosis after a day-7 proof: same probes and difficulty, new questions (avoids practising the test). */
export const DIAG_B: Step[] = [
  { kind: 'speak', id: 'D1', test: true, mode: 'roleplay', ask: 'mdq1b', probes: ['state', 'since', 'overuse'], cfg: null,
    prompt: { hi: '1-2 sentence. Kitne time se, aur kya experience hai.', en: 'Answer in 1–2 sentences: how long, and what experience.' } },
  { kind: 'speak', id: 'D2', test: true, mode: 'roleplay', ask: 'mdq2b', probes: ['overuse'], cfg: null,
    prompt: { hi: 'Batao kab khatam hui. Ek sentence. (Abhi padh rahe ho toh 12th kab khatam ki.)', en: 'Say when you finished. One sentence. (Still studying? When you finished class 12.)' } },
  { kind: 'speak', id: 'D3', test: true, mode: 'roleplay', ask: 'mdq3b', probes: ['ppuse'], cfg: { first: ['start', 'begin'], later: [...diagLater, 'join', 'log', 'call'] },
    prompt: { hi: 'Call 4:00 baje shuru hui. Aapne 4:10 pe join kiya. Meera ko batao.', en: 'The call started at 4:00. You joined at 4:10. Tell Meera.' } },
  { kind: 'speak', id: 'D4', test: true, mode: 'roleplay', ask: 'mdq4b', probes: ['since', 'state'], cfg: null,
    prompt: { hi: 'Batao kitne time se. Ek sentence.', en: 'Say how long. One sentence.' } },
  { kind: 'speak', id: 'D5', test: true, mode: 'roleplay', ask: 'mdq5b', probes: ['state', 'overuse'], cfg: null,
    prompt: { hi: 'Do cheezein batao jo aap company ke baare mein jaante ho.', en: 'Say two things you know about the company.' } },
];
/** Model answers for the scene questions, used by the quick fix when there is no single word to swap. */
export const FIX_MODEL: Record<string, string> = { mdq3: 'When I reached the station, the train had already left.', mdq3b: 'When I joined, the call had already started.' };

/* ---------- Gagné's nine events: which event each screen serves (shown in the app next to the principle) ---------- */
export const GAGNE_NAMES: Record<number, L> = {
  1: { hi: 'Dhyaan kheenchna', en: 'Gain attention' }, 2: { hi: 'Lakshya batana', en: 'State the objective' }, 3: { hi: 'Pehle ka yaad dilana', en: 'Recall prior learning' },
  4: { hi: 'Content dikhana', en: 'Present content' }, 5: { hi: 'Guidance', en: 'Guide learning' }, 6: { hi: 'Khud karwana', en: 'Elicit performance' },
  7: { hi: 'Feedback', en: 'Give feedback' }, 8: { hi: 'Assess karna', en: 'Assess performance' }, 9: { hi: 'Yaad aur transfer', en: 'Retention and transfer' },
};
export const GAGNE: Record<string, number[]> = {
  I1: [1, 2, 3], I2: [1, 2, 3], L1: [4], L2: [4], L3: [5], L4: [4], L5: [6, 7], L6: [5, 6], E1: [6, 7], L7: [6, 7], P1: [6, 7], P2: [6, 7], P3: [6, 7], P4: [6, 7],
  RM: [6, 7], RF: [6, 7], RD: [6, 7], R1: [6, 7], R2: [6, 7], R3: [6, 7], L8: [9],
  S1: [4], S2: [4], S3: [5], S4: [6, 7], S5: [6, 7], S6: [6, 7], S7: [6, 7], T1: [6, 7], T2: [6, 7], F1: [6, 7],
};
export const SEC_GAGNE: Partial<Record<Section, number[]>> = { diag: [3], pre: [3], post: [8], u2post: [8], day2: [9], day3: [9], day7: [8, 9], u2day2: [9], u2day7: [8, 9] };

/* ---------- UNIT 2: "I have", not "I am having" (same template as Unit 1) ---------- */
export const U2LEARN: Step[] = [
  { kind: 'intro', id: 'I2', unit: 2, objective: { hi: 'Is unit ke baad: experience aur skills waise bologe jaise interviewer expect karte hain: "I have…", "I know…". 7 din baad naye sawaalon se check.', en: 'By the end you can talk about your experience and skills the way interviewers expect: "I have…", "I know…". We check again in 7 days with new questions.' } },
  { kind: 'story', id: 'S1', title: "Priya's interview", lines: ['mu2a', 'u2b', 'mu2c', 'u2d'],
    ask: { hi: 'Kaunsa jawab zyada professional laga?', en: 'Which answer sounded more professional?' },
    opts: [{ hi: '"I am having three years…"', en: '"I am having three years…"' }, { hi: '"I have good Excel skills…"', en: '"I have good Excel skills…"' }], ans: 1,
    ok: { hi: 'Haan. "I have" aur "I know" standard hain. "I am having" interviewer ko turant sunai deta hai.', en: 'Yes. "I have" and "I know" are standard. Interviewers notice "I am having" straight away.' },
    bad: { hi: 'Dono suno. Ek mein "-ing" hai jahan nahi hona chahiye.', en: 'Listen to both. One has "-ing" where it should not.' } },
  { kind: 'card', id: 'S2', eyebrow: { hi: 'Ek rule', en: 'The one rule' }, title: { hi: 'Jo aapke paas HAI ya aap JAANTE ho: -ing nahi', en: 'Things you HAVE or KNOW: no -ing' },
    body: { hi: '-ing ka matlab: abhi chal raha kaam (I am working). Experience, skills, degree aapke paas hain. Yeh "chal" nahi rahe. Isliye: I have, I know, I understand.', en: '-ing means an action in progress (I am working). Experience, skills and a degree are things you have, not actions in progress. So: I have, I know, I understand.' },
    lines: ['u2r1', 'u2r2'], callout: { hi: 'Par "having lunch / having a meeting" ek kaam hai jo chal raha hai. Wahan -ing theek hai:', en: 'But "having lunch / having a meeting" is an action in progress. There -ing is fine:' }, calloutLine: 'u2r3' },
  { kind: 'card', id: 'S3', eyebrow: { hi: 'Hindi se jodo', en: 'Why the slip happens' }, title: { hi: '"hai" ≠ "am …ing"', en: '"I am" + "having" feels natural, but isn\'t' },
    body: { hi: '"Mere paas 3 saal ka experience HAI": yeh ek state hai, kaam nahi. English mein state = simple form: "I have". "-ing" sirf "kar RAHA hoon" (chal raha kaam) ke liye.', en: 'Many languages say "I am" + a state, so "I am having" sounds right. In English, states use the simple form: "I have", "I know". Keep -ing for actions happening now.' },
    pairs: [{ l1: { hi: 'Mere paas 3 saal ka experience hai.', en: 'A state (you own it):' }, line: 'u2r1' }, { l1: { hi: 'Main team ke saath lunch kar raha hoon.', en: 'An action in progress:' }, line: 'u2r3' }] },
  { kind: 'rows', id: 'S4', title: { hi: 'Sahi form chuno', en: 'Choose the right form' }, intro: { hi: 'Rule yaad hai? Bina dekhe.', en: 'Remember the rule? Without looking.' }, rows: [
    { text: 'I ____ 2 years of experience.', opts: ['am having', 'have'], ans: 1, hint: { hi: 'Experience aapke paas hai: I have.', en: 'Experience is something you have: I have.' } },
    { text: 'She ____ Python.', opts: ['knows', 'is knowing'], ans: 0, hint: { hi: 'Jaanna ek state hai: she knows.', en: 'Knowing is a state: she knows.' } },
    { text: "We ____ lunch right now, so I'll call you back.", opts: ['are having', 'have'], ans: 0, hint: { hi: 'Lunch abhi chal raha hai (ek kaam), toh -ing theek hai: are having.', en: 'Lunch is happening now (an action), so -ing is right here: are having.' } },
    { text: 'I ____ what this role needs.', opts: ['am understanding', 'understand'], ans: 1, hint: { hi: 'Samajhna state hai: I understand.', en: 'Understanding is a state: I understand.' } },
  ] },
  { kind: 'choice', id: 'S5', stem: 'I am having three years of experience.', ask: { hi: 'Explain karo: yeh galat kyun hai?', en: 'Explain it: why is this wrong?' }, ans: 0, opts: [
    { t: 'Experience is something you have, not an action in progress', why: { hi: 'Bilkul. State = simple form: "I have".', en: 'Exactly. A state uses the simple form: "I have".' } },
    { t: '"having" is too informal for an interview', why: { hi: 'Formal/informal ki baat nahi. Grammar ki baat hai: state ke saath -ing nahi.', en: 'It is not about being informal. A state never takes -ing.' } },
    { t: 'It should be "I have been having"', why: { hi: 'Usme bhi -ing hai. Bas: "I have three years of experience."', en: 'That still has -ing. Just: "I have three years of experience."' } }] },
  { kind: 'rows', id: 'S6', title: { hi: 'Sahi ya galat?', en: 'Correct or wrong?' }, intro: { hi: 'Kabhi -ing sahi bhi hota hai. Dhyaan se.', en: 'Sometimes -ing IS right. Careful.' }, rows: [
    { text: 'I am having a call with the client at 4.', opts: ['Correct', 'Wrong'], ans: 0, hint: { hi: 'Call ek kaam hai jo hoga/chalega. -ing theek.', en: 'A call is an action. -ing is fine.' } },
    { text: 'He is having a car.', opts: ['Correct', 'Wrong'], ans: 1, hint: { hi: 'Car uske paas hai (state): "He has a car."', en: 'He owns it (a state): "He has a car."' } },
    { text: 'I am knowing the basics of Tally.', opts: ['Correct', 'Wrong'], ans: 1, hint: { hi: '"I know the basics of Tally."', en: '"I know the basics of Tally."' } },
  ] },
  { kind: 'choice', id: 'S7', stem: 'I ________ good communication skills and I ________ Hindi, English and Marathi.', ask: PICK, ans: 0, opts: [
    { t: 'have / know', why: { hi: 'Dono states: have, know.', en: 'Both are states: have, know.' } },
    { t: 'am having / am knowing', why: { hi: 'Dono mein -ing galat hai.', en: 'Both -ing forms are wrong here.' } },
    { t: 'have / am knowing', why: { hi: 'Pehla sahi. "know" bhi state hai: I know.', en: 'The first is right. "know" is a state too: I know.' } },
    { t: 'am having / know', why: { hi: 'Doosra sahi. Skills aapke paas hain: I have.', en: 'The second is right. Skills are something you have: I have.' } }] },
];
export const U2SPEAK: Step[] = [
  { kind: 'speak', id: 'T1', mode: 'roleplay', check: 'state', ask: 'mu2q1', reply: 'mu2r1', model: 'u2m1', starter: 'I have …', cfg: null,
    prompt: { hi: 'Aapne 2 saal bank mein kaam kiya. Meera ko batao.', en: 'You worked at a bank for 2 years. Tell Meera.' } },
  { kind: 'speak', id: 'T2', mode: 'roleplay', check: 'state', ask: 'mu2q2', reply: 'mu2r2', model: 'u2m2', starter: 'I know …, and I have …', cfg: null,
    prompt: { hi: 'Aapko Excel aata hai, aur aapke paas sales ka certificate hai.', en: 'You know Excel, and you have a certificate in sales.' } },
];
export const U2POST: Step[] = [
  { kind: 'choice', id: 'V1', test: true, skill: 'F', stem: 'I ________ three years of experience in marketing.', ask: PICK, ans: 0, opts: [{ t: 'have' }, { t: 'am having' }, { t: 'having' }, { t: 'has' }] },
  { kind: 'choice', id: 'V2', test: true, skill: 'D', stem: 'Your friend calls at 1 pm. What do you say?', ask: BEST, ans: 0, opts: [{ t: "I'm having lunch, I'll call you back." }, { t: "I have lunch, I'll call you back." }, { t: 'Both are correct.' }] },
  { kind: 'speak', id: 'V3', test: true, skill: 'P', mode: 'roleplay', check: 'state', ask: 'mu2q3', cfg: null,
    prompt: { hi: 'Aapke paas B.Com degree hai aur aapko Tally aata hai.', en: 'You have a B.Com degree and you know Tally.' } },
  { kind: 'speak', id: 'V4', test: true, skill: 'P', mode: 'roleplay', check: 'state', ask: 'mu2q4', cfg: null,
    prompt: { hi: 'Aapne ek phone shop pe 1 saal customers handle kiye. Batao kitna experience hai.', en: 'You handled customers at a phone shop for one year. Say how much experience you have.' } },
];
/* Day 2-3: a one-minute retrieval drill between the final check and the day-7 proof (spacing: more sessions, longer gaps). */
export const U2DAY2: Step[] = [
  { kind: 'choice', id: 'Q1', test: true, skill: 'F', stem: 'We ________ two new clients this month.', ask: PICK, ans: 0, opts: [{ t: 'have' }, { t: 'are having' }, { t: 'having' }] },
  { kind: 'speak', id: 'Q2', test: true, skill: 'P', mode: 'roleplay', check: 'state', ask: 'mu2q6', cfg: null,
    prompt: { hi: 'Aapke paas digital marketing ka certificate hai.', en: 'You have a certificate in digital marketing.' } },
];
export const U2DAY7: Step[] = [
  { kind: 'choice', id: 'W1', test: true, skill: 'F', stem: 'My manager ________ all the clients by name.', ask: PICK, ans: 1, opts: [{ t: 'is knowing' }, { t: 'knows' }, { t: 'knowing' }] },
  { kind: 'speak', id: 'W2', test: true, skill: 'P', mode: 'roleplay', check: 'state', ask: 'mu2q5', cfg: null,
    prompt: { hi: 'Aapko Hindi, English aur Gujarati aati hai.', en: 'You know Hindi, English and Gujarati.' } },
];

/* ---------- The catalogue: slips we detect, and the unit that fixes each ---------- */
export const SLIPS: Record<SlipId, { name: L; wrong: string; right: string; unit?: 1 | 2 }> = {
  pp: { name: { hi: '"had" galat jagah', en: '"had" in the wrong place' }, wrong: 'I had joined TCS in 2022.', right: 'I joined TCS in 2022.', unit: 1 },
  state: { name: { hi: '"I am having" (experience, skills)', en: '"I am having" for things you have' }, wrong: 'I am having 2 years of experience.', right: 'I have 2 years of experience.', unit: 2 },
  since: { name: { hi: '"since" + kitna time', en: '"since" with a length of time' }, wrong: 'I am working here since 2 years.', right: 'I have been working here for 2 years.' },
};
export const UNITS: { id: 1 | 2; slip: SlipId; title: L; sections: Section[]; fixKey: string; proofKey: string; mins: number }[] = [
  { id: 1, slip: 'pp', title: { hi: 'Unit 1 · "had" sahi jagah', en: 'Unit 1 · "had" in the right place' }, sections: ['pre', 'learn', 'speak', 'post', 'day2', 'day3', 'day7'], fixKey: 'post:P1', proofKey: 'day7:Z4', mins: 18 },
  { id: 2, slip: 'state', title: { hi: 'Unit 2 · "I have", "I am having" nahi', en: 'Unit 2 · "I have", not "I am having"' }, sections: ['u2learn', 'u2speak', 'u2post', 'u2day2', 'u2day7'], fixKey: 'u2post:V3', proofKey: 'u2day7:W2', mins: 9 },
];

export const SKILLS: Record<Skill, L> = {
  M: { hi: 'Matlab samajhna', en: 'Understanding meaning' },
  F: { hi: 'Sahi form banana', en: 'Making the form' },
  D: { hi: 'Kab use karna hai', en: 'Knowing when to use it' },
  P: { hi: 'Khud bolna', en: 'Saying it yourself' },
};

export const STAGES: { key: Section; title: L; sub: L; mins: number }[] = [
  { key: 'pre', title: { hi: 'Quick check', en: 'Quick check' }, sub: { hi: '9 sawaal + 2 bolne wale, koi marks nahi', en: '9 questions + 2 spoken, no marks' }, mins: 4 },
  { key: 'learn', title: { hi: 'Seekho', en: 'Learn' }, sub: { hi: 'Rahul ki kahani aur ek rule', en: "Rahul's story and one rule" }, mins: 7 },
  { key: 'speak', title: { hi: 'Meera se baat karo', en: 'Talk to Meera' }, sub: { hi: 'Interview role-play, bolkar', en: 'Interview role-play, out loud' }, mins: 3 },
  { key: 'post', title: { hi: 'Final check', en: 'Final check' }, sub: { hi: 'Naye sawaal, dekho kitna seekha', en: 'New questions, see what you learned' }, mins: 4 },
  { key: 'day2', title: { hi: 'Kal ka 1-minute check', en: 'Next-day check' }, sub: { hi: '1 minute: dekhte hain kitna yaad raha', en: '1 minute: see what stayed with you' }, mins: 1 },
  { key: 'day3', title: { hi: 'Day 3 check', en: 'Day 3 check' }, sub: { hi: 'Memory ko lamba karo', en: 'Make the memory last' }, mins: 1 },
  { key: 'day7', title: { hi: 'Day 7: Interview ready', en: 'Day 7: Interview ready' }, sub: { hi: 'Ek hafte baad bhi? Toh pakka.', en: 'Still there after a week? Then it is yours.' }, mins: 1 },
];
export const U2_STAGES: typeof STAGES = [
  { key: 'u2learn', title: { hi: 'Seekho', en: 'Learn' }, sub: { hi: "Priya ka interview aur ek rule", en: "Priya's interview and one rule" }, mins: 5 },
  { key: 'u2speak', title: { hi: 'Meera se baat karo', en: 'Talk to Meera' }, sub: { hi: 'Do sawaal, bolkar', en: 'Two questions, out loud' }, mins: 2 },
  { key: 'u2post', title: { hi: 'Final check', en: 'Final check' }, sub: { hi: 'Naye sawaal, koi hint nahi', en: 'New questions, no hints' }, mins: 2 },
  { key: 'u2day2', title: { hi: 'Day 2-3 drill', en: 'Day 2–3 drill' }, sub: { hi: '1 minute, yaad se', en: '1 minute, from memory' }, mins: 1 },
  { key: 'u2day7', title: { hi: 'Day 7 proof', en: 'Day 7 proof' }, sub: { hi: 'Ek hafte baad, bolkar', en: 'A week later, out loud' }, mins: 1 },
];
export const DIAG_STAGE: (typeof STAGES)[number] = { key: 'diag', title: { hi: 'Mock interview', en: 'Mock interview' }, sub: { hi: '5 sawaal, 3 minute', en: '5 questions, 3 minutes' }, mins: 3 };
export const FIX_STAGE: (typeof STAGES)[number] = { key: 'fix', title: { hi: 'Turant fix', en: 'Quick fix' }, sub: { hi: 'Apna sentence, sahi', en: 'Your own sentence, fixed' }, mins: 1 };
export const ALL_STAGES = [DIAG_STAGE, FIX_STAGE, ...STAGES, ...U2_STAGES];

/* Prompts-first feedback (Lyster & Saito 2010): on the first miss, point at the problem without giving the answer. */
export const HINT: Partial<Record<string, L>> = {
  form: { hi: '"had" ke baad wala verb dekho. Kya woh 3rd form hai? Phir try karo.', en: 'Look at the verb after "had". Is it the 3rd form? Try again.' },
  nohad: { hi: 'Kaunsa kaam pehle hi ho chuka tha? Usse "had" ke saath bolo.', en: 'Which action was already finished? Say that one with "had".' },
  order: { hi: 'Kaunsa kaam PEHLE hua? "had" sirf usi ke saath.', en: 'Which action happened FIRST? "had" goes only with that one.' },
  both: { hi: 'Aapne do baar "had" lagaya. Kaunsa kaam pehle hi ho chuka tha? "had" sirf usi pe.', en: 'You used "had" twice. Which action was already finished? Keep "had" only there.' },
  has: { hi: 'Yeh baat abhi ki hai ya past ki? Phir verb chuno.', en: 'Is this about now, or about the past? Choose the verb again.' },
  state: { hi: '"{v}" dekho: yeh abhi chal raha kaam hai, ya kuch jo aapke paas hai / aap jaante ho?', en: 'Look at "{v}": is it an action happening now, or something you have or know?' },
  nohave: { hi: '"I have…" ya "I know…" se shuru karke bolo.', en: 'Try starting with "I have…" or "I know…".' },
  since: { hi: '"{v}" dekho. "2 saal" ek starting point hai ya kitna time?', en: 'Look at "{v}". Is "2 years" a starting point, or a length of time?' },
  nosince: { hi: 'Kitne time se, woh bhi bolo.', en: 'Say how long, too.' },
  overuse: { hi: 'Kya koi doosra past moment hai? Agar nahi, toh "had" chahiye?', en: 'Is there another past moment? If not, do you need "had"?' },
};

/* "Exactly right!" body per checker, so each unit praises its own structure */
export const OK_BODY: Record<'pp' | 'state' | 'since' | 'overuse', L> = {
  pp: { hi: 'Past moment se PEHLE ho chuka kaam: had + 3rd form. Past moment khud simple past mein.', en: 'Finished before the past moment: had + 3rd form. The past moment itself stays simple past.' },
  state: { hi: 'Experience aur skills ke liye simple form: "I have", "I know". Bilkul waise jaise interviewer sunna chahte hain.', en: 'Experience and skills take the simple form: "I have", "I know". Just what interviewers expect.' },
  since: { hi: 'Kitna time → "for", kab se → "since". Sahi.', en: 'A length of time takes "for"; a starting point takes "since".' },
  overuse: { hi: 'Ek hi past event: simple past. "had" ki zaroorat nahi.', en: 'One past event: simple past, no "had" needed.' },
};

/* Feedback copy for checker verdict codes */
export const MSG: Record<string, { t: L; m: L }> = {
  ok: { t: { hi: 'Bilkul sahi!', en: 'Exactly right!' }, m: { hi: 'Past moment se PEHLE ho chuka kaam: had + 3rd form. Past moment khud simple past mein.', en: 'Finished before the past moment: had + 3rd form. The past moment itself stays simple past.' } },
  form: { t: { hi: 'Almost! Bas ek word', en: 'Almost! Just one word' }, m: { hi: '"had" ke baad 3rd form: had {v} → had {fix}', en: 'After "had", use the 3rd form: had {v} → had {fix}' } },
  nohad: { t: { hi: '"had" kahan hai?', en: 'Where is "had"?' }, m: { hi: 'Kaunsa kaam pehle ho chuka tha? Us kaam ke saath "had + 3rd form" lagao.', en: 'Which action was already done? Use "had + 3rd form" for that one.' } },
  order: { t: { hi: '"had" galat kaam pe hai', en: '"had" is on the wrong action' }, m: { hi: 'Aap baad mein pahunche, toh woh simple past. "had" sirf pehle wale kaam ke saath.', en: 'You arrived later, so that stays simple past. "had" goes only with the earlier action.' } },
  both: { t: { hi: 'Ek hi "had" kaafi hai', en: 'One "had" is enough' }, m: { hi: '"had" sirf pehle wale kaam ke saath. Past moment simple past mein: "When I reached..."', en: 'Use "had" only for the earlier action. The past moment stays simple past: "When I reached..."' } },
  has: { t: { hi: '"has/have" nahi, "had"', en: 'Not "has/have", use "had"' }, m: { hi: '"has/have" abhi (present) ke liye hai. Yeh baat past ki hai, toh "had".', en: '"has/have" connects to now. This is about the past, so "had".' } },
  nolater: { t: { hi: 'Achha! Ek cheez aur', en: 'Good! One more thing' }, m: { hi: '"had" sahi hai. Ab past moment bhi bolo, jaise "When I reached...", taaki pata chale kisse pehle.', en: 'Your "had" is right. Now add the past moment too, like "When I reached...", so we know: before what?' } },
  state: { t: { hi: 'Almost! "-ing" hatao', en: 'Almost! Drop the "-ing"' }, m: { hi: 'Experience/skills aapke paas hain, yeh chal nahi rahe: {v} → {fix}', en: 'Experience and skills are things you have, not actions in progress: {v} → {fix}' } },
  nohave: { t: { hi: '"I have" / "I know" se bolo', en: 'Say it with "I have" or "I know"' }, m: { hi: 'Jaise: "I have two years of experience." ya "I know Excel."', en: 'For example: "I have two years of experience." or "I know Excel."' } },
  since: { t: { hi: 'Almost! "since" ki jagah "for"', en: 'Almost! "for", not "since"' }, m: { hi: 'Kitna time (2 saal) → "for". Kab se (2022) → "since": {v} → {fix}', en: 'A length of time (2 years) takes "for"; a starting point (2022) takes "since": {v} → {fix}' } },
  nosince: { t: { hi: 'Kitne time se, bolo', en: 'Say how long' }, m: { hi: 'Jaise: "I have been working here for two years."', en: 'For example: "I have been working here for two years."' } },
  overuse: { t: { hi: 'Yahan "had" ki zaroorat nahi', en: 'No "had" needed here' }, m: { hi: 'Sirf ek past event hai, koi doosra past moment nahi: {v} → {fix}', en: 'It is one past event, with no other past moment: {v} → {fix}' } },
  scene: { t: { hi: 'Yeh doosri situation hai', en: 'That is a different situation' }, m: { hi: 'Upar di gayi situation ke baare mein bolo.', en: 'Talk about the situation given above.' } },
  short: { t: { hi: 'Poora sentence bolo', en: 'Say a full sentence' }, m: { hi: 'Ek poora sentence bolo ya likho.', en: 'Please say or type one full sentence.' } },
};
