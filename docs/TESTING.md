# Test plan

## A. Learner sessions (at least 2 people, 25 minutes each)
**Who:** 18–35, uses English for a job or job search, intermediate (comfortable with simple past, not fluent). Not an English teacher.
**Setup:** their own Android phone and mobile data. Send the link on WhatsApp. Open it once in Chrome and once from WhatsApp's in-app browser.

**During (watch, don't help):** "Please think aloud. I'm testing the app, not you." Note:
1. Onboarding: do they understand the hook? Which help language do they pick? Do they allow the mic?
2. Pre-test: how many "Pata nahi" taps? Any stress?
3. Do they press "Kahani suno"? Do they notice ① ②?
4. Bridge: reaction to *chuka tha*?
5. Meera: do they speak or type? How many tries per turn? Any mis-transcriptions? Any embarrassment speaking?
6. Results: what do they say first? Do they play their own recording?
7. Time per stage (Settings → tester tools → copy JSON includes it).

**After:**
- "In your own words, when do you use *had*?"
- "Tell me about a time you were late." Said aloud, with no app. Do they use the past perfect without being prompted?
- "What was confusing or annoying?"

**Next day:** send the link: "1-minute check". Do they do it, and does it hold?

## B. Check transcription accuracy (before quoting spoken scores)
1. Collect about 20 spoken answers from testers, including deliberate errors like "had went" and "has started".
2. Write down by hand exactly what was said.
3. Compare:
   - Did Gemini's transcript keep the learner's grammar?
   - Do the checker's verdicts on Gemini's transcript match the checker's verdicts on your human transcript?
4. Report the agreement %. Below 85%, show the transcript for the learner to confirm ("Humne suna…") before scoring.

## C. Low-end phone checks
- Throttle to "Slow 3G" in Chrome DevTools. First load should take under 5 s, and the app should work offline after the first visit.
- Install to home screen. It should open full-screen with the Chuka icon.
- With the keyboard open on a 360×640 screen, the input must stay visible.
- With the AI off (no key) or busy, the speaking steps should switch to typing with a message, and the lesson must still complete.

## Log
| Learner | Form | Pre | Post | Next day | Spoken pre → post | Unprompted use | Key observation | Change made |
|---|---|---|---|---|---|---|---|---|
| | A/B | /10 | /10 | /4 | /3 → /3 | y/n | | |


## v4 additions: diagnostic validity (assumption A2)

1. Record 100 mock-interview answers from at least 20 learners (all five questions, mixed accents and phones).
2. Have a person transcribe each one verbatim and label slips by hand: *had* overuse or misuse, *I am having*, *since + duration*.
3. Compare against the app's report (tester tools → copy session JSON; answers are under `diag:D1`…`diag:D5`).
   - **Recall per slip:** ≥ 90%.
   - **False flags:** ≤ 5%.
   - Report Gemini and checker errors separately.
4. Below the threshold for a slip: show it as "possible" instead of "found", and add a transcript-confirm step before the report.
