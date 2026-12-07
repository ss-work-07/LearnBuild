# Chuka: a past perfect speaking lesson (+ where it goes next)

**Live:** https://chuka-rosy.vercel.app · **Submission doc:** [docs/DESIGN.md](docs/DESIGN.md)

**Default mode (the assignment):** one concept, the past perfect. Home shows the one-line learning outcome, then the path: pre-test (quick check) → lesson → speaking with Meera → post-test (final check) → spaced checks on day 2, 3 and 7.

**Product preview** (Settings → tap the version line → tester tools) turns on the product vision. A 3-minute mock interview finds slips; the past perfect becomes Unit 1 of several; there's also a placement-officer view. It's kept separate so the assignment's module stays focused.

## Product preview: interview English (diagnose → fix → prove)

A 3-minute spoken mock interview finds the grammar slips interviewers notice. Each slip gets a short speaking unit (Unit 1: *had*; Unit 2: *I have*, not *I am having*), and a spoken check 7 days later proves the fix. Placement officers can run it for a batch (`#/tpo`). 

## The original unit

A responsive web app with two layouts from one codebase:
- **Laptop (≥1024px):** SaaS layout. Sidebar navigation, lesson column, and a coach rail with the rule, timeline and keyboard shortcuts.
- **Phone:** installable app (PWA). Home-screen icon, full-screen standalone mode, bottom tab bar, full-screen lessons with a thumb-zone action bar, works offline after first visit, Android back button works (hash routes).

Preact + Vite + TypeScript. About 82 KB gzipped (73 KB JS, 10 KB CSS), system fonts, no images except inline SVG and the pre-made lesson audio.

## Run locally
```powershell
npm install
copy .env.example .env      # add GEMINI_API_KEY to enable speaking checks (optional)
npm run dev                 # http://localhost:5173 (also on your phone over Wi-Fi via the Network URL)
npm test                    # 112 checker + slip-detector tests
```
Without a key, the app runs fully. Speaking steps switch to typing and say so.

> This machine's Windows Application Control blocks native binaries, so `package.json` overrides Rollup/esbuild with their WebAssembly builds. That's harmless elsewhere. Remove the `overrides` block if you want the faster native builds.

## Gemini usage
| Where | What | Why |
|---|---|---|
| `api/transcribe.ts` | Learner's recorded audio → **verbatim** transcript (+ a suggested fix and a short tip) | Browser speech-to-text silently "corrects" grammar ("had went" → "had gone"), hiding the exact error we teach |
| `scripts/gen-audio.mjs` | Gemini TTS for all 50 lesson lines, generated **once** (any line without a file is read by the phone's own voice, with Meera at a higher pitch) | No per-learner cost, instant playback, can't exhaust the free quota |

The app's own checker (`src/lib/checker.ts`) is the **only** source of scores and verdicts. A Gemini suggestion is shown only if the checker agrees it's correct.

Generate audio once (needs the key; ffmpeg optional for small MP3s):
```powershell
$env:GEMINI_API_KEY="..."; npm run audio
```

## Deploy (Vercel)
`npx vercel` → add `GEMINI_API_KEY` in project settings → `npx vercel --prod`. `vercel.json` sets the function timeout and cache headers. `api/` uses Web-standard `Request → Response` handlers.

**Protecting the free tier (demo-level, not real security):**
- The key never reaches the browser.
- Only the app's own origin may call `/api` (plus anything listed in `ALLOWED_ORIGINS`).
- A per-IP rate limit and a daily cap apply. Both are in-memory and best-effort, which is fine for a demo; use KV storage if traffic grows.

## For testers
- Settings → tap the version line (or add `?tester` to the URL) to see the tester tools:
  - Copy the full session JSON (answers, mistake codes, timings, listens, hints).
  - Unlock the spaced checks early (day 2, then 3, then 7). This is logged as `retForced`, so it can't be mistaken for a real next-day check.
  - Swap which test form comes first.
- `docs/TESTING.md`: the plan for a test session with a real learner.
- **`docs/DESIGN.md`: start here.** The submission doc: it answers the brief's questions in order and includes the video script.
- `docs/appendix/`: supporting material only. The research report and notes, the learning-design mapping (Gagné/Bloom/ADDIE), and the product-preview strategy, growth and metrics docs (`node scripts/metrics.mjs <folder>`).
- `#/learn/diag`: the mock interview. Add `?c=BATCH` before the `#` to tag a placement batch.
- `#/tpo`: placement-officer pilot dashboard (paste the students' reports, export CSV).
