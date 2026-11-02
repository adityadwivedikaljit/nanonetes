# FEATURE-023 — wizard teeth: the answers shape the draft

**Issue**: #23 · **Fleet**: aditi-wiz-13 @ dwfrun-2a80997c · **Commit**: 5039edd · **Date**: 2026-11-01

**What it is**: the first-run wizard's business and features steps no longer record choices consumed by nothing. The business chip runs a domain classifier (keyword table over the nine worlds) and the verdict takes the palette; each chip shows its verdict ("makeup studio · beauty"). Feature chips name the section they select (booking form→Contact Form, fees table→Price / Services List, faq→Text Section, testimonials→Stats — the studio-ui-study.md editor vocabulary) and arrive pre-set to the sensible defaults (booking form + testimonials). Both fork paths honor every choice: the ready-made build is picked by the classified domain, trimmed to hero + the feature-named sections, and seeded with the domain's copy — navbar brand (mark/name/craft/nav links over the surviving sections), hero kicker/headline/lede/action, contact heading/note/cta (the crisis note rewrites the note with the iCall line), ledger/story/proof headings, site title, footer mark. The blank canvas starts from the same sections with the same seed instead of an empty page.

**Proof**: probe-wteeth.mjs (browser/cdp, red-first) — RED exit 1 on all five outcome gates pre-fix (features empty, classifier inert, fork shipped all six template sections, copy was the citizen defaults, blank emptied the page), then GREEN 6/6 after the wiring:

| Gate | Asserts |
| --- | --- |
| gate1_defaultsPreselected | defaults `[booking form, testimonials]` pressed at open, before any click |
| gate2_classifierBitesPalette | "interior designer" flips model.theme + wizard.theme to interiors |
| gate3_forkTrimsToFeatures | booking+fees on, testimonials off → ready draft main `[hero, contact, ledger]`, no proof/story/feed |
| gate4_copySeeded | hero/contact/navbar/title/footer carry the beauty copy; all three visible in the composed srcdoc |
| gate5_blankHonorsFeatures | tutor → blank keeps `[hero, contact, proof]` with "Tuition that meets the child." |
| gate6_zeroConsoleErrors | console clean end to end |

**Files**: public/studio/js/wizard.js (classifier, feature→section contract, defaults, trim, copy seed, both forks) · public/studio/studio.css (append-only `/* ISSUE-23 */` wiz-chip styles) · evidence: release/evidence/aditi-wiz-13.md · probe outside the repo.

**Shots** (looked at, in this folder): FEATURE-023-1-wizard-teeth.png (chips with verdicts, defaults pressed) · FEATURE-023-2-ready-draft.png (navbar "MS Makeup studio / MAKEUP & SKIN" + BOOKING·FEES, hero "Faces worth a second look.", laws clean · 9) · FEATURE-023-3-blank-draft.png (tutor blank: "T Tutor / TUITION" + BOOKING·REVIEWS, education palette, not empty).

Deploy: not run from this desk — the COO deploys.
