# Chuka: growth and retention tactics

> **Status:** tactical appendix. [PRODUCT-STRATEGY.md](PRODUCT-STRATEGY.md) sets direction. The memory curve, habit counters, badge, calendar export and stand-alone challenge are **parked** until assumptions A1 (learning lasts) and A3 (learners return) read out. The challenge returns as the diagnostic.

## The insight

Language apps retain people with **streaks**, which reward opening the app, not learning. Chuka's learner has something better than a streak: **a dated, high-stakes event**, the job interview, in a country where hiring runs on seasons (campus placements Aug–Dec, appraisal-season job switches Mar–Jun).

So Chuka doesn't try to make people *open* the app. It does three things:
1. It ties every return visit to **memory that is visibly fading**.
2. It ties progress to **their interview date**.
3. It counts success as **sentences used in real life**.

**Each retention mechanic is also a learning mechanic.** Spaced checks are what move the retention curve, so nothing in the app exists only to drive engagement.

**North-star metric:** *learners who say the structure correctly out loud on the day-7 check.* It needs acquisition (they started), activation (they finished), retention (they came back three times) and learning (they're right without help). An inflated number here would require real learning.

---

## 1. Retention: four mechanics, all built

| Mechanic | What the learner sees | Why it works | Built where |
|---|---|---|---|
| **Memory strength curve** (instead of a streak) | Home shows "Memory strength 92%" on a forgetting curve, with the next check marked just before it crosses 70% | Loss framing that is *true*. Skipping a check really does cost them. A failed check shortens the curve; a passed one lengthens it. | `memory()` in `store.ts`, `MemoryCurve` in `ui.tsx` |
| **Expanding spaced checks** on day 2, 3 and 7 | One minute each: 3 taps + 1 spoken sentence, new scenes each time | The spacing effect (Cepeda 2006). Each check is short enough to fit in a chai break. | `DAY2/DAY3/DAY7`, `GAP` schedule |
| **Interview-anchored plan** | Onboarding asks "Interview this week / this month / speaking at work". The plan and the Home tag follow from the answer. | A real deadline motivates far more than an invented one. | Onboarding `GOALS`, Home goal tag |
| **Triggers the learner owns** | "Add checks to calendar" (.ics with alarms at the due times) + a WhatsApp self-reminder | PWA push is unreliable (iOS, data-saver Androids). A calendar alarm and a self-sent WhatsApp always fire and cost nothing. | `downloadPlan()` in `nav.ts`, Results |
| **Transfer tracking** | "Where will you first use it?" (interview / standup / friend), then an "I used *had* today" tick on Home. Counters show *sentences said out loud* and *real conversations*. | An implementation intention (Gollwitzer) turns the lesson into behaviour, and the counter rewards using English outside the app. | Results `plan`, Home `habit` |
| **Earned badge** | "Interview ready: Past perfect" appears **only after the day-7 spoken check**, never for finishing the lesson | The badge stands for skill that lasted a week, so it's worth sharing. | Results `badge-card` |

## 2. Growth: the 60-second Meera challenge

```
Learner finishes ──► Results: their own before/after sentence
       │
       ▼
"Challenge a friend" ──► WhatsApp: "I said 'When I reached the bank, it had already closed.'
                                    Can you say it right in 60 seconds? <site>/#/learn/ch"
       │
       ▼
Friend taps link ──► NO onboarding, NO sign-up ──► Meera asks one spoken question
       │
       ▼
Sees exactly what they said ("had went" underlined), or "Right! But do you know when NOT to use had?"
       │
       ├──► "Start the 16-min lesson" (conversion)
       └──► "Challenge someone else" (the loop continues without the original sender)
```

**Why this loop suits this audience:**
- **WhatsApp-native.** It goes out as text plus a link, the format Indian job-seekers already pass around in placement, coaching and alumni groups.
- **It shows value in the first 60 seconds.** The friend's first experience is *hearing their own mistake caught*, not a sign-up form. The challenge item is the one most Indian speakers get wrong (Sailaja 2009), so most of them see their own error.
- **Group-shareable.** One link in a placement WhatsApp group of 200 reaches more people than any number of 1:1 invites. The challenge works for everyone in the group without an account.
- **The sender looks good.** They share proof of a skill (their correct sentence), not a request for help.

**Distribution wedge: college placement cells (B2B2C).** Each year, training and placement officers broadcast prep material to whole batches before campus season. One spoken item with no app install fits that channel. The officer gets a batch-wide readiness signal; Chuka gets hundreds of learners in a week. *(Not built yet: a cohort code on the challenge link and an officer summary page.)*

## 3. Expansion: the mock interview grows with each unit

Every next unit adds a new question to the same Meera interview:
- *hadn't*: "Why didn't you finish the project?"
- *Had you…?*: Meera checks your CV.
- Reported speech: "What did your manager say?"

After 4–5 units the learner has a **full mock interview made only of structures they've mastered**. Each unit makes the earlier ones more useful, which gives a reason to come back that doesn't depend on reminders. Home already lists these as "Coming next".

## 4. Instrumented: every claim above has an event

All events are logged locally (and exportable via tester tools) as `{k, at, …}`.

| Funnel step | Event(s) |
|---|---|
| Acquisition via challenge | `challenge_open` → `answer` (sec `ch`) → `challenge_convert` |
| Sharing | `challenge_share` (native share vs WhatsApp fallback) |
| Activation | `onboarded`, `goal`, `section_done: pre/learn/speak/post` |
| Retention | `section_done: day2/day3/day7`, `ics_download` |
| Transfer | `plan`, `real_use` |
| Learning-design engagement | `why_open` (which principles learners open) |

**Targets to beat** (to be set after the first 50 learners; no numbers are claimed before testing):
- D2, D3 and D7 check completion
- share rate per finisher
- challenge → lesson conversion
- real uses per finisher
- **day-7 spoken-correct rate** (north star)

## 5. Experiments, in priority order

| # | Hypothesis | Test | Success metric |
|---|---|---|---|
| 1 | A fading memory curve brings people back better than a streak counter | Memory curve vs "🔥 2-day streak" on Home | Day-3 check completion |
| 2 | Sharing *your own sentence* beats a generic invite | Share text with vs without the learner's sentence | Challenge open rate |
| 3 | A calendar invite beats a WhatsApp self-reminder | Which trigger is offered first on Results | Day-2 on-time completion |
| 4 | Asking about their interview date raises completion | Goal question shown vs skipped | Lesson completion and day-7 rate |
| 5 | Showing the learning principle increases trust and persistence | "Why this step?" chip on vs off | Learn completion, `why_open` rate |

## 6. What we deliberately don't do

- **No streak shame and no fake loss.** Memory strength is computed from their checks, and it can only drop when they actually skip a check.
- **No leaderboards.** Low-confidence adult speakers drop out when ranked publicly. The challenge is 1:1 and private: only the person who takes it sees the result.
- **No notification spam.** Three checks over a week, then the unit is done. Retention after that comes from new units adding to the mock interview.
- **No gated content to force sharing.** Sharing is optional and only offered after the learner has a result worth sharing.
