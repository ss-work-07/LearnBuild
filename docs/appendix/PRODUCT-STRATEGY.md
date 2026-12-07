# Chuka: product strategy

**From a grammar lesson to "interview-ready, provably"**

*Status: approved direction, v4 built (see §11) · Owner: Product · Supersedes the growth tactics in GROWTH.md where they conflict*

---

## TL;DR

1. **Learners don't want "past perfect".** They want to stop sounding wrong in interviews within the next 30 days. The product should start with a **3-minute spoken mock interview that diagnoses the grammar slips they make**. It then fixes each slip with a 15-minute unit and proves the fix a week later. Past perfect is the template unit, not the product.
2. **Why we can win:** standard speech-to-text silently "corrects" learner grammar (we saw *"had went"* come back as *"had gone"*), so most speaking apps cannot hear the mistakes interviewers hear. Verbatim transcription, a deterministic checker and an Indian-English error taxonomy can. Every spoken attempt grows a dataset no one else has: **verbatim errors from Indian learners, labelled by error type**.
3. **The learner uses it; the institution pays.** Beachhead: **placement cells in tier-2/3 colleges**. They have a budget, a hard deadline (placement season), an outcome they're judged on, and one WhatsApp broadcast reaches a whole batch, so learners cost us almost nothing to acquire. Learners stay free.
4. **We have not yet proven the one thing everything rests on:** that 16 minutes produces *spoken* change that lasts 7 days. Until it does, retention and growth features are parked. The next 4 weeks are a learning-proof sprint with explicit kill criteria.
5. **Decision requested:** approve the reframe (diagnostic-first, B2B2C), the 4-week proof sprint, and parking 5 v3 features.

---

## 1. What v3 got wrong

v3 answered "how do we make people come back?" before answering "is this worth coming back to?" It added a memory curve, a badge, habit counters, a calendar export and a viral challenge. Each one is defensible on its own. Together they are a **feature list without a thesis**:

| v3 decision | Problem with it |
|---|---|
| A single-grammar-point unit as the product | No learner searches for "past perfect". The unit is a good *mechanism* but a weak *front door*. |
| Retention mechanics before proof of learning | They optimise return visits to something not yet shown to work. |
| Viral loop with no buyer | Growth without a business model. B2C willingness to pay for English apps in our segment is low. |
| No cost model | Each spoken check is an AI call, and we never priced it. |
| No success or kill criteria | Nothing would ever tell us to stop. |

The pedagogy, the verbatim-hearing pipeline and the checker are strong. The strategy around them was missing.

## 2. Customer and problem

**User: the job-seeker.** Aged 18–30, a final-year student or in their first job, from a tier-2/3 city. Thinks in Hindi or another Indian language. Reads and writes English adequately, but **speaking under evaluation** is the bottleneck.

| | |
|---|---|
| **Job to be done** | *"Before my interview, help me stop making the mistakes that make me sound less capable than I am, without anyone judging my accent."* |
| **Today's alternatives** | YouTube "spoken English" videos (passive). Gamified apps (tap and type, not speech). AI conversation apps (fluency-focused; most hear through standard speech-to-text). Coaching centres (costly, group-paced). Practising in a mirror. |
| **Unmet need** | Someone who notices *my specific* spoken grammar slips, fixes them fast, and tells me honestly when I'm ready. |

**Buyer: the Training & Placement Officer (TPO).** Judged on placement percentage and recruiter feedback. Already broadcasts prep material to batches on WhatsApp. Has no scalable way to tell *which students will stumble in a spoken interview*, or to fix it before recruiters arrive.

## 3. Strategy: diagnose → fix → prove

```
 DIAGNOSE (3 min, no sign-up)       FIX (15 min per slip)              PROVE (1 min, days 2, 3 and 7)
 Meera asks 5 interview questions → Units only for the slips YOU make → Spoken re-check, new situations
 Verbatim transcript + checker      Same proven template as past       "Interview-ready" report
 = your personal slip profile       perfect: story → rule → L1 bridge  the learner can share,
                                    → retrieval → speak                and the TPO can see (with consent)
```

- **The diagnostic is the product's front door *and* its growth loop.** The 60-second challenge from v3 becomes a 3-minute diagnostic. It's what a TPO broadcasts and what a friend forwards. It works without sign-up because the first thing anyone gets is their own result.
- **Units are made from one template.** Past perfect proved the structure: the *tha ≠ had* L1 trap, the "when NOT to use it" step, and spoken production as the outcome. Each new unit reuses the player, checker architecture and assessment design. Only the content and a small error rule set change.
- **Proof is the output.** Not XP, not streaks: *"Spoken correctly, unprompted, 7 days later."* A learner can believe that claim, and a TPO can buy it.

**Candidate units.** These are documented features of Indian English that interviewers notice (Sailaja 2009; Sedlatschek 2009). The diagnostic data will decide the order.

| # | Slip | Interview example |
|---|---|---|
| 1 | Past perfect for simple past | *"I had joined TCS in 2022."* (built) |
| 2 | Progressive with stative verbs | *"I am having 2 years of experience."* |
| 3 | *since* with durations | *"I am working here since 3 years."* |
| 4 | Questions without inversion | *"Why you are leaving?"* (when they ask questions at the end) |
| 5 | Uncountables pluralised | *"I got good feedbacks."* |
| 6 | Article omission | *"I am fresher. I worked on project."* |

**What we will not do:** accent or pronunciation scoring. It's a crowded space, it carries a stigma for this audience, and it creates a fairness risk if an institution ever uses scores to screen people. Grammar-in-speech is narrower, objectively checkable and ours.

## 4. Where we play and why we win

**Competitive map.** These are categories; examples are illustrative.

| Category | Examples | Strength | What it misses for our job |
|---|---|---|---|
| Gamified learning | Duolingo | Habit, scale | Practice is mostly tap and type; generic, not tied to interviews |
| Pronunciation scoring | ELSA Speak | Precise sound feedback | Judges accent, not grammar; our learners fear accent judgment |
| AI conversation partner | Praktika, SpeakX | Speaking volume | Standard speech-to-text tends to normalise grammar slips, so they go unheard |
| Human tutors and coaching | Cambly, local institutes | Personal | Cost, scheduling, inconsistent diagnosis |
| **Chuka** | | **Hears the exact slip, L1-aware, proves retention** | Narrow until the catalogue of units grows |

**Right to win, ranked by how hard it is to copy:**
1. **An error-labelled verbatim speech dataset from Indian learners.** It compounds with every attempt, improves the diagnostic's accuracy and the order of units, and is the asset a buyer or acquirer would value.
2. **Deterministic, auditable scoring.** AI only transcribes; checker rules (with unit tests) decide. That makes our claims explainable to institutions, which matters for trust and procurement.
3. **L1-specific pedagogy** (*chuka tha* vs *tha*). Cheap to copy one unit, slow to copy a catalogue that native speakers have reviewed.

## 5. Business model

| | Learner (user) | Institution (buyer) |
|---|---|---|
| **Gets** | Free diagnostic, units, spoken proof | Batch readiness dashboard: slip profile of the batch, progress, number interview-ready by day 7 |
| **Pays** | Nothing in the beachhead (a mock-interview pack is a later test) | Per student per placement season. **Hypothesis ₹150–400** (to be tested, see §7, A4) |
| **Acquisition cost** | ≈ 0: the TPO broadcasts the diagnostic to the batch | Founder-led sales to start; references between TPOs |

**Cost to serve, the line v3 never drew.** About 6 seconds of 8 kHz audio per spoken attempt costs a few hundred input tokens on a Flash-class model. That is on the order of **₹0.05 per check** (verify against current pricing). A fully active learner makes roughly 25 spoken attempts per unit, so costs stay small next to a ₹150+ seat. Audio for prompts is generated once and served statically. **Guardrail:** AI cost per interview-ready learner. Alert if it exceeds 5% of revenue per seat.

**Expansion, sequenced:**
1. Colleges (beachhead).
2. Government skilling and placement-linked programmes (same buyer logic, larger batches).
3. High-volume employers in customer support, retail and banking front lines, as **pre-onboarding training**, *never* as a hiring filter. This is a deliberate line: see §9.

## 6. Metrics

**North star: interview-ready learners per week.** These are learners who pass the day-7 spoken re-check on at least one unit where they failed the diagnostic. It moves only if we reach people, they finish, they come back, and they actually learned.

```
Interview-ready learners/week
 ├─ Reach        diagnostics completed / week        (by channel: TPO broadcast, forward, organic)
 ├─ Activation   % with ≥1 slip who start its unit
 ├─ Completion   % who finish the unit
 ├─ Return       % who do the day-7 check
 └─ Learning     % passing day-7 spoken, among those who failed the diagnostic
```

| Guardrail | Threshold | Why |
|---|---|---|
| Checker false-flag rate (scored against human transcripts) | ≤ 5% | Telling someone they made a mistake they didn't make destroys trust fastest |
| Target-slip recall in verbatim transcription | ≥ 90% | If we can't hear the slip, the product is pointless |
| "Not sure" + abandonment on the diagnostic | Monitor by channel | Spots anxiety or a broken flow |
| AI cost per interview-ready learner | ≤ 5% of seat revenue | Unit economics |

**Business metrics:** TPO conversations → pilots → paid, students activated per pilot college, renewal into the next season.

**Metrics we will not optimise:** daily active users, streaks, time in app. A learner who finishes in 3 sessions and gets the job is a success.

## 7. Riskiest assumptions: tests and kill criteria

Ordered by "if this is false, nothing else matters".

| # | Assumption | Test | Pass | Kill or rework if |
|---|---|---|---|---|
| **A1** | **A 16-minute unit changes speech durably** | 30 learners. Spoken item at pretest, posttest and day 7 (built). | ≥ 50% of those who fail the pretest spoken item pass it on day 7 | < 25%: rework the pedagogy before building anything else |
| **A2** | **We hear the slip** on Indian accents | 100 recorded answers, human-transcribed, compared with Gemini plus the checker | Recall ≥ 90%, false flags ≤ 5% | Below that: ask the learner to confirm the transcript; show typing first in noisy settings |
| A3 | Learners return without being nagged | Cohort pushed by a TPO, not by us | Day 2 ≥ 40%, day 7 ≥ 25% | Below: test the TPO as reminder sender before building our own triggers |
| A4 | TPOs will pay | 10 TPO conversations → 3 free pilots → 1 paid commitment before placement season | 1 paid letter of intent | 0 after 10 conversations: go direct to learners via the diagnostic, revisit the buyer |
| A5 | The template generalises | Build unit 2 (*"I am having experience"*) with the existing player and checker | ≤ 2 weeks to production, same quality bar | > 4 weeks: the catalogue doesn't scale; narrow to the top 3 slips |

A1 and A2 can run in parallel within 2 weeks for almost no cost. The test plan, export tooling and scoring already exist (TESTING.md, tester tools).

## 8. Prioritisation: what we're building, parking and cutting

| | Item | Rationale |
|---|---|---|
| **Now (weeks 0–4)** | Run A1 and A2. Fix the transcript-confirmation step if A2 is weak. Remove the test-time hint (the "When I reached…" placeholder). | Proof before polish. The hint inflates exactly the metric we are trying to prove. |
| **Now** | 10 TPO discovery calls (A4) | The buyer is the biggest unknown in the business model. |
| **Next (5–10)**, if A1 and A2 pass | Diagnostic v1 (5 questions, 3 detectable slips). Unit 2. Basic batch dashboard (CSV export is fine). | The smallest end-to-end diagnose → fix → prove loop a TPO can buy |
| **Later (11–20)** | Units 3–6. Consent-based shareable readiness report. Pilots with skilling programmes. | Scale the catalogue and the buyer base |
| **Parked** (built in v3; hidden behind a flag until A1 and A3 read out) | Memory curve, habit counters, Interview-ready badge, calendar export, friend challenge as a separate flow | Retention and virality polish on an unproven core. The challenge returns as the diagnostic. |
| **Cut** | Accent scoring, leaderboards, streaks, more grammar points before unit 2 proves the template | Off-strategy or premature |

Spaced spoken checks on days 2, 3 and 7 **stay**. They are the measurement instrument for A1, not a retention feature.

## 9. Risks and principles

| Risk | Mitigation |
|---|---|
| **Misuse as a hiring filter** | Contracts and product forbid using scores to screen candidates. Institution dashboards show batch aggregates by default; individual results only with the learner's opt-in. |
| **Privacy (DPDP Act 2023)** | Audio is sent only for transcription and not stored on our servers. Clips stay on the device. Consent is explicit at the microphone prompt (built). Institutions get no raw audio. |
| **Single AI vendor** | The transcription interface is isolated in `api/transcribe.ts`. Scoring never depends on the vendor, so a provider can be swapped without changing results. |
| **Content quality in Hinglish** | Native-speaker review of every unit before release. No machine-translated grammar explanations (an existing principle). |
| **Narrowness** | That's deliberate. We expand by catalogue (more slips) and by buyer, not by becoming a general English app. |

## 10. Decisions requested

1. **Approve the reframe:** diagnostic-first, with past perfect as the template unit, not the product.
2. **Approve the 4-week proof sprint** (A1, A2, A4) and its kill criteria.
3. **Approve parking** the 5 v3 retention and growth features behind a flag until A1 and A3 read out.
4. **Owner for TPO discovery:** 10 conversations before the next placement season.

---

## 11. Build status (v4)

| Strategy item | Built | Where |
|---|---|---|
| Diagnostic-first entry | 5-question spoken mock interview with Meera. Onboarding and Home lead with it. | `DIAG` in content.ts, Home, Onboarding |
| Slip detection (deterministic) | 3 slips: *had* overuse or misuse, *I am having*, *since 2 years*. 28 new unit tests at launch; 112 in total now, including a regression test that every speaking item accepts its own model answer. | `src/lib/slips.ts`, `slips.test.ts` |
| Report with evidence | The learner's own sentence with the slip underlined and the fix written in. Slips, clean structures and "not heard" are kept separate, so we never claim a slip we didn't hear. | `/report` |
| Fix: unit template generalises (A5) | **Unit 2** ("I have", not "I am having") built from content only. It reuses the player, its own spoken checker, faded hints and the principle chips. Only new code: a generic `card` step. | `U2LEARN`…`U2DAY7`, `stateVerdict` |
| Prove | A slip is *fixed* when the spoken final-check item is right, and *proven* when the spoken item 7 days later is right. Readiness = proven / teachable slips found. | `unitState()`, `readiness()` |
| Demand signal for unbuilt units | The "since" slip is detected but has no unit yet. "Not built yet. I need this" logs `unit_demand` and sets the order of future units. | Report, Home |
| Placement-officer pilot (A4) | Batch link (`?c=CODE`) → students take the diagnostic → each *chooses* to send a slip-only code on WhatsApp → the officer pastes the chat → batch readiness, slip distribution, per-student table, CSV. No server: a concierge MVP until one paid pilot. | `/tpo`, `reportCode()` |
| Parked v3 features | Memory curve, habit tracker, badge, calendar and implementation-intention picker are hidden unless **Settings → Labs** is on. The friend challenge became the diagnostic share. | `s.labs` |
| Instrumentation | `link_open`, `cohort_join`, `section_done: diag`, `diag_retake` (with previous profile), `unit_demand`, `report_send`, `tpo_import`, `diag_share` | `log()` |

**Changed after simulated walkthroughs (Dec 2026):**
- A batch link (`?c=`) or any interview page turns interview mode on, so the mock interview is the front door for placement students.
- A correct "had left / had gone" was being reported as a slip (the false-slip bug); fixed and covered by tests.
- Spaced checks open by calendar day and only celebrate when the learner actually recalled; otherwise each miss is shown with its fix.
- A learner with a perfect quick check may skip straight to Meera.

**Not built, and why:**
- **A server-side batch dashboard:** waits for one paid pilot (A4).
- **Units 3+:** wait for demand data and A5 timing.
- **Diagnostic accuracy study (A2):** needs 100 human-transcribed clips. See TESTING.md.
