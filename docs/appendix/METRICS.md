# Chuka: what we measure, and exactly how

Why this file exists: retention numbers in this field rarely share a definition, and Kirkpatrick's levels do not predict each other (Holton 1996). So every metric has **one** written definition. `scripts/metrics.mjs` computes them from pilot sessions:
1. In the app: Settings → tap the version line → **Download session**.
2. Put the files in one folder.
3. Run `node scripts/metrics.mjs <folder>`.

The script prints counts alongside percentages. A pilot of 20–30 learners is small.

| Metric | Definition (the only one) | Event(s) |
|---|---|---|
| **Activation** | The learner says their own diagnostic sentence correctly (quick fix solved) within 30 minutes of starting | `solved` with `sec: fix` |
| **Retention** | **Active in week k** = at least one answered item in days [7k, 7k+7) after first use. App opens never count. | `answer` |
| **Core loop** | Share of learners who finished a final check and then completed the day-7 proof. Also: share who re-diagnose after a proof. | `section_done`, `rediagnose` |
| **If-then plan effect** | Day-7 completion among learners with a plan vs without. Read this cautiously: it isn't randomised. | `plan_set` |
| **Drop-off by Gagné event** | Learners reaching at least one screen tagged with each event, 1→9 | `step_enter.g` |
| **Detector false positives** | **Proxy:** "we heard you wrong" taps per spoken answer. **Truth:** 100 human-transcribed clips (TESTING.md). | `transcript_dispute` |
| **A/B: prompts-first vs recast** | Self-repair rate: solved on the 2nd try after first-miss feedback. Arm assigned 50/50 at first launch. | `feedback`, `solved` |
| **L1 Reaction** | Usefulness rating (1–3) after each final check | `rating` |
| **L2 Learning** | Spoken item correct on the unit's final check | `post:P1`, `u2post:V3` |
| **L3 Behaviour** | Spoken item correct **7 days later, on a new question** | `day7:Z4`, `u2day7:W2` |
| **L4 Results** | Self-reported callback after a real interview (asked at the day-7 proof) | `outcome` |

**Not measured, on purpose:**
- daily active users
- streak length
- time in app
- XP

These reward opening the app, not learning. Day-30 retention in education apps runs at about 2–8% depending on the definition (see research-report.md), so we report weekly activity tied to learning.
