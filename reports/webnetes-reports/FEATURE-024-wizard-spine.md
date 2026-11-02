# FEATURE-024 — the wizard spine: progress, Back, live backdrop

**Issue**: #24 · **Division**: div-wizard · **Wave**: A · **Employee**: aditi-wiz-14 @ dwfrun-2a80997c
**Files**: `public/studio/js/wizard.js` (rewritten as the superset), `public/studio/studio.css` (`/* ISSUE-24 */` append-only)
**Probe**: `browser/cdp/probe-wspine.mjs` — RED-first (exit 1, gates 1–5 false), then **6/6 GREEN** (exit 0)
**Regression**: `browser/cdp/probe-wteeth.mjs` (ISSUE-23's teeth) — **6/6 GREEN** against the new wizard
**Deploy**: not run (the COO deploys) · NO git (left in the working tree for COO integration)

## What landed

The first-run wizard is now a step machine with a spine:

1. **The progress spine** — four labeled dots (Palette · Business · Features · Launch) on hairline connectors; the current step wears the accent ring (`aria-current="step"`), answered steps fill accent. Every dot is a button.
2. **Back that preserves** — every step keeps its answers in `state.wizard`; Back/Next (and the dots, and the step headers) only move the light. The current panel expands; the others fold to hairline rows with live answer summaries ("yoga coach", "3 picked") while their controls stay in the DOM. The sheet's scroll survives every re-render — picking a palette no longer resets it (the issue's standing complaint).
3. **The live backdrop** — the void is gone: `S.wizardBackdrop()` composes the draft (navbar + hero + the feature-named sections + footer, seeded with the domain's copy) from boot, dimmed and blurred behind the sheet, and recomposes as each answer lands. Both forks finalize the same draft the visitor watched compose — ready-made grafts the matching template's premium variants; blank keeps the bare skeleton.

## The teeth, carried

This tree's checkout predates ISSUE-23's 5039edd (no chips, defaults, classifier, or seeded copy on disk), so the wizard.js rewrite re-carries the teeth as defined by their probe: defaults pre-select once per open (`S.wizardDefaulted`), the business chip classifies to the palette (index-aligned THEMES/DOMAIN_IDEAS), both forks trim to the feature-named sections and seed navbar/hero/contact/title/footer copy (THEME_COPY, all nine worlds). probe-wteeth 6/6 is the standing proof — including a root-cause fix it exposed: draft sections without `props` made `seedWorking`'s deep-copy throw mid-loop (JSON.stringify(undefined)), orphaning the seed and finishWizard's tail; every draft section now carries `props: {}`.

## Evidence

- Screenshots (captured and LOOKED at): `FEATURE-024-1-boot-spine.png` (spine lit on Palette, draft blurred behind) · `FEATURE-024-2-backdrop-live.png` (interiors pick recomposing behind the open sheet) · `FEATURE-024-3-back-preserved.png` (after Back: BUSINESS lit, "yoga coach" pressed, 3 picked).
- Full transcript: `release/evidence/aditi-wiz-14.md`.

## Notes for the integrator

- The studio dev server (127.0.0.1:8772) was down at execution start; aditi-wiz-14 started it via `deno task studio` (detached) and left it running.
- wizard.js is a full-file rewrite built on this branch's pre-5039edd base — merge against 5039edd's wizard.js consciously; the teeth are pinned by probe-wteeth, the spine by probe-wspine. Both green together is the integration gate.
