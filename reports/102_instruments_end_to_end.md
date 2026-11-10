# 102 — Every instrument, driven end to end

**Date:** 2026-11-11 · **Owner:** instruments lane · **Engine:** `public/assets/battery/engine.js` sha256 `26efb45fbddef932`
**Evidence:** `reports/instrument-smoke/2026-11-11.json` (51 rows + every per-instrument page + catalogue) · `reports/instrument-smoke/2026-11-11-sart-simon.json` (two re-verified rows) · `reports/instrument-smoke/shots/` (three screenshots per instrument: brief, mid-run, results)

## Verdict

The instruments were not failing at the trial; they were failing at the *screen*. The runner's four sections (`#choose`, `#brief`, `#run`, `#results`) are wrapped by the brand motion layer in a `.reveal` opacity animation, and the watcher that reveals them disconnected itself after the first section it saw. So the brief appeared, and from the moment you pressed **Begin** the page was a live, fully playable, fully scoring task rendered at `opacity: 0`, and the results screen did the same. That is what "no instruments work" looked like: the DOM said the block played, the screen said nothing. The previous smoke script could not see it because DOM clicks work through opacity; this one asserts the computed opacity of the screen the person is actually looking at.

Behind that, six instruments had their own real defects (details below), and the results screen itself printed a literal `null` under every metric without a hint. All of it is fixed inside `public/assets/battery/**` and `public/instruments/**`. **Today 51 of 51 hosted instruments were driven from the brief, through every trial or scale item, to a visible results screen carrying real computed metrics, with zero page errors, zero unhandled rejections and zero console errors** — plus the catalogue's RUN button for all 51 and all 51 instrument pages. Two root causes are outside my write scope and are reported, not silently left: `public/assets/brand/nav.js` (the reveal watcher) and `public/assets/instruments/render.js` (the one-directional crosswalk lookup).

## The result

| check | result |
|---|---|
| instruments driven brief → results | **51/51** |
| visible results screen (hidden=false and computed opacity 1) | 51/51 |
| results carrying at least one rendered metric value | 51/51 |
| trial table or summary-only caption rendered | 51/51 |
| instruments with zero page/console errors on the whole path | 51/51 |
| catalogue RUN buttons correct for every hosted instrument | OK (51 buttons) |
| instrument pages clean (HTTP 200, data renders, Run door works) | 51/51 |
| deep-link switch without reload (`#stroop` → `#nback`) | OK |
| mobile/touch pointer path (stroop, real touch events) | OK |
| hand-driven keyboard run (flanker, real key events only) | OK — 48 keys, 48 trials, 100%%, 0 errors |
| CSV export clicked on every results screen | no throws on 51/51 |

## What was broken, and what the fix was

| # | defect (the thing a person would hit) | root cause | fixed in |
|---|---|---|---|
| 1 | **After Begin the task screen is blank; after the last trial the results screen is blank.** The block plays and scores behind an invisible page. | `nav.js` reveal watcher calls `watch.disconnect()` on the first section it reveals, so `#run` and `#results` (shown later by the engine) never get `.in` and stay at `.reveal`'s `opacity: 0`. | **`engine.js` `show()` now marks the section it shows as revealed; `battery.css` forces `#choose/#brief/#run/#results.reveal` to opacity 1 with id specificity.** The brand watcher itself is `public/assets/brand/nav.js:92-103` — outside my write scope, reported to the lead with the one-line patch. |
| 2 | **Corsi blocks are invisible 2 px dots** — the task cannot be played. | `.block` has `aspect-ratio: 1` but no width/height; Corsi positions them absolutely, so an empty button collapsed to its 2 px border. | `battery.css` `.block { width: 84px; height: 84px }` |
| 3 | **Reward wells: an empty stage with "pick a well" and nothing to click.** | `reward.js` built `wells` and never appended them to the board. | `reward.js` appends the two wells to the board. |
| 4 | **Visual search: clicking anywhere throws, and every trial hangs for 6 s and then throws again** — the block never finishes. | `vsearch.js` called `r(...)` where `r` is `{el,t0,resolve}`; the promise is `r.resolve`. The same bug was in both the click handler and the 6 s timeout. | `vsearch.js` calls `r.resolve(...)` in both places. |
| 5 | **Progressive matrices: clicking an option does nothing; the block hangs on board 1 forever.** | `ravens.js` created a promise and never assigned `resolve` to `resolvePick`, so `pick()` was always a no-op. | `ravens.js` assigns `resolvePick = resolve` inside the promise. |
| 6 | **Stop-signal: the on-screen Left/Right buttons are dead** (keyboard only). | Its private `responseWindow()` rendered the buttons but never attached click listeners. | `stopsignal.js` wires the buttons into the same `finish()`. |
| 7 | **SART: the on-screen RESPOND button is dead; the response window is 250 ms — shorter than a normal simple RT**, so every person misses. | `awaitChoice({keys:[" "]})` was called without `buttons`; the window closed when the digit cleared. | `sart.js` passes `buttons` and keeps the window open through the 900 ms mask (Robertson et al. 1997). |
| 8 | **Simon: the two on-screen buttons are dead** — keyboard only. | `awaitChoice({keys:["f","j"]})` called without `buttons`. | `simon.js` passes `buttons`. |
| 9 | **Tower of London: boards 5 and 6 can never be solved** — the target stacks two balls on the 1-ball peg. | `tol.js` `TARGETS[4]`/`TARGETS[5]` violate the `CAP = [3,2,1]` the brief states. | `tol.js` two legal targets: `[[0,2],[1],[]]` and `[[2],[0,1],[]]`. Autopilot now solves 8/8 in minimum moves. |
| 10 | **Every results screen prints a literal `null` under each metric without a hint.** | `engine.js` `el()` stringified conditional `null` children into text nodes. | `engine.js` `el()` skips null/undefined/false children. |
| 11 | **"Run again" leaves you on the brief while the task runs invisibly.** | `again-btn2` set `location.hash` (firing the router, which re-rendered the brief) *and* called `runTest()`; the two raced. | `engine.js` "Run again" restarts the block in place without touching the hash. |
| 12 | **Ten catalogue instrument names led to a 404.** The catalogue links `/instruments/<canonical slug>/`, but pages are generated per crosswalk *key* and ten canonical slugs are only values. | `public/instruments/index.html` linked values blindly. | the catalogue now resolves each instrument to the page the crosswalk actually carries (canonical key first, alias otherwise). |

## What is still not fixed, and why (out of my write scope)

1. **`public/assets/brand/nav.js:92-103`** — the reveal watcher is the true root cause of the blank runner. The in-scope fix makes the runner immune, but every other page whose hidden sections are revealed by script still has the trap. The one-line real fix there is to stop disconnecting after the first reveal (drop `watch.disconnect(); break;`, skip targets already carrying `.in`). I did not touch it: it is outside my declared write scopes; the lead has the diagnosis and the patch.
2. **`public/assets/instruments/render.js:29`** — `crosswalk.hosted[ID]` only looks up one direction (alias → canonical). Ten canonical instruments (`crev`, `estroop`, `mdot`, `mrotation`, `priming`, `reward`, `rhyme`, `semdecide`, `switching`, `vsearch`) have no instrument page of their own at all (`/instruments/vsearch/` is HTTP 404); the catalogue now links to the alias page that exists (e.g. `/instruments/visual-search/`) and those work, but any other lane that links the canonical slug will 404. The complete fix is (a) resolve the crosswalk in both directions in `render.js` and (b) generate pages for canonical slugs too (the generator writes one page per key). Both files are outside my write scopes.

## Honest limits of this evidence

- The autopilot plays fast and lossy: it picks the first option on a scale, the first of two buttons, presses SPACE on every SART digit, answers every stop-signal trial. The metrics on these screens are genuinely computed by the instruments, but they are *not* psychologically meaningful scores — this run proves the instruments work, not what they measure.
- Two rows (`sart`, `simon`) were re-driven after their on-screen buttons were wired, which landed after their row in the main pass; their rows in the JSON come from a second, identical run (documented in `verification_notes`). Every other row is from the single main pass.
- The touch path was verified on one instrument (stroop) with real `touchStart`/`touchEnd` events; the keyboard path was verified hand-driven on flanker (48 real key events, 48 trials, 100%, zero errors).
- No instrument was tested with a human making judgements it cannot automate (matrix reasoning, rhyme judgement quality, etc.); what was verified is that the UI accepts input, the trial loop completes, and the results screen scores it.

## Per-instrument result table

| # | instrument | reached results | time | trial rows | first metric on screen | page errors |
|---|---|---|---|---|---|---|
| 1 | `ant` | PASS | 34.8s | 36 | Executive conflict1 msincongruent − congruent: the cost of lying flank | none |
| 2 | `antisaccade` | PASS | 51.5s | 28 | Anti accuracy36%trials where the hand obeyed the rule, not the flash | none |
| 3 | `aq10` | PASS | 0.6s | 10 | AQ-10 total10 / 10band: above threshold | none |
| 4 | `arithmetic` | PASS | 1.2s | 20 | Accuracy100%20 two-digit operations | none |
| 5 | `audit` | PASS | 0.6s | 10 | AUDIT total10 / 40band: hazardous | none |
| 6 | `bart` | PASS | 141.8s | 30 | Adjusted pumps—mean pumps on unexploded balloons — the risk set-point | none |
| 7 | `brs` | PASS | 0.4s | 6 | Resilience (BRS)1.00 / 5band: low resilience | none |
| 8 | `corsi` | PASS | 4.5s | 2 | Corsi span—longest sequence fully reproduced | none |
| 9 | `cpt` | PASS | 41.4s | 90 | A→X hits14/16pairs caught | none |
| 10 | `crev` | PASS | 43.0s | 24 | Probe accuracy58%flash-vs-reversal order judged across 24 probes | none |
| 11 | `cyberball` | PASS | 65.8s | 38 | Throws received (phase 1)4%fair share is ~33% — the exclusion phase is | none |
| 12 | `dass21` | PASS | 1.3s | 21 | Depression7 / 21band: moderate | none |
| 13 | `ddt` | PASS | 1.6s | 27 | Discounting rate k0.7745geometric mean over chosen items; higher = ste | none |
| 14 | `digitspan` | PASS | 24.0s | 4 | Total span0 + 0 = 0forward + backward; WAIS-style | none |
| 15 | `ess` | PASS | 0.5s | 8 | ESS total8 / 24band: normal daytime alertness | none |
| 16 | `estroop` | PASS | 11.4s | 40 | Emotional bias-15 msmean ink RT on threat words − neutral words (posit | none |
| 17 | `flanker` | PASS | 45.3s | 48 | Flanker cost6 msincongruent minus congruent RT | none |
| 18 | `gad7` | PASS | 0.4s | 7 | GAD-7 total7 / 21band: mild | none |
| 19 | `gonogo` | PASS | 254.8s | 160 | Commission errors85%pressed on X trials | none |
| 20 | `grit` | PASS | 0.5s | 8 | Grit score1.00 / 5band: low | none |
| 21 | `iat` | PASS | 71.2s | 176 | D-score0.04positive = flowers–pleasant automatic association; negative | none |
| 22 | `igt` | PASS | 68.6s | 100 | Net score-100(C+D) − (A+B); above 0 drifts toward the good decks | none |
| 23 | `isi` | PASS | 0.4s | 7 | ISI total7 / 28band: none | none |
| 24 | `k10` | PASS | 0.6s | 10 | K10 total10 / 50band: low | none |
| 25 | `mdot` | PASS | 25.0s | 30 | Accuracy @ 50% coherence50%10 trials — half the dots drift together | none |
| 26 | `mrotation` | PASS | 9.2s | 24 | Rotation slope0 ms/30°RT growth per unit of angular disparity — the me | none |
| 27 | `nback` | PASS | 26.1s | 48 | d′-0.06signal sensitivity — look-alike resistance | none |
| 28 | `oddball` | PASS | 22.5s | 60 | Target RT25 msmean speed on 12/12 targets caught | none |
| 29 | `phq9` | PASS | 0.5s | 9 | PHQ-9 total9 / 27band: mild | none |
| 30 | `priming` | PASS | 28.9s | 64 | Priming effect-2 msmean RT unrepeated − mean RT repeated (positive = p | none |
| 31 | `pss10` | PASS | 0.6s | 10 | PSS-10 total26 / 40band: moderate perceived stress | none |
| 32 | `pss4` | PASS | 0.2s | 4 | PSS-4 total4 / 16band: low | none |
| 33 | `ravens` | PASS | 6.2s | 16 | Accuracy13%16 generated matrix-completion boards | none |
| 34 | `reward` | PASS | 55.3s | 60 | Win–stay100%returned to the same well after a coin | none |
| 35 | `rhyme` | PASS | 8.0s | 20 | Rhyme-decision RT64 msmean speed on correct judgments | none |
| 36 | `rses` | PASS | 0.6s | 10 | Self-esteem10 / 30band: low | none |
| 37 | `rt` | PASS | 97.4s | 60 | Decision time6 mschoice RT − simple RT (Donders subtraction) | none |
| 38 | `sart` | PASS | 117.4s | 100 | Commission errors100%responded to 3 — mind-wandering index | none |
| 39 | `sdmt` | PASS | 89.1s | 63 | Correct in 90 s63written SDMT norms range widely by age | none |
| 40 | `semdecide` | PASS | 12.3s | 32 | Semantic RT64 msmean speed on correct judgments | none |
| 41 | `simon` | PASS | 14.5s | 60 | Simon effect—incongruent minus congruent RT | none |
| 42 | `stai6` | PASS | 0.4s | 6 | State anxiety50 / 80band: high state anxiety | none |
| 43 | `stopsignal` | PASS | 60.6s | 123 | SSRT—stop-signal reaction time — lower is a faster brake | none |
| 44 | `stroop` | PASS | 102.0s | 48 | Stroop cost-28 msincongruent minus congruent RT | none |
| 45 | `switching` | PASS | 99.8s | 96 | Switch cost-6 msswitch minus repeat RT | none |
| 46 | `swls` | PASS | 0.3s | 5 | SWLS total5 / 35band: low satisfaction | none |
| 47 | `tol` | PASS | 9.3s | 8 | Perfect solutions8/8solved in the exact minimum moves | none |
| 48 | `trailmaking` | PASS | 3.8s | 2 | B−A cost30 msset-shifting cost | none |
| 49 | `vsearch` | PASS | 128.0s | 18 | Conjunction slope—the serial-search cost — grows with field size | none |
| 50 | `wcst` | PASS | 25.9s | 60 | Categories completed0six correct in a row = one category; the rule shi | none |
| 51 | `who5` | PASS | 0.3s | 5 | Wellbeing index20 / 100raw 5/25 · band: very poor | none |

## How to reproduce

```
# from the repo root
cd public && python3 -m http.server 8811 --bind 127.0.0.1 &   # serves public/
cd .. && python3 scripts/smoke_all_instruments.py http://127.0.0.1:8811 all
```

The driver opens a FRESH tab per instrument, arms `window.onerror` / `unhandledrejection` / `console.error` before navigation, presses Begin, plays the task through the UI the module itself publishes (buttons, keyboard, scales, trail targets, keypads, typed answers, canvases, the Tower of London planner), then asserts: results section not hidden **and computed opacity 1**, at least one metric with a rendered value, trial rows or the summary caption present, CSV click does not throw, and zero collected errors. It screenshot brief/mid-run/results for every instrument (`reports/instrument-smoke/shots/`).
