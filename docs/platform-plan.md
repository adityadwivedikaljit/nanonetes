# Nanonetes — Platform Build Plan

Written 2026-09-23 (agent004). Directs the build after the 26-item directive.
Companions: `backend-and-auth.md` (backend/auth decisions), `engineering-standards.md` (gates).

> **STATE UPDATE 2026-09-25 (agent005 Shweta):** Phase **C0 is DONE** (commits
> `50366b6`…`abc948e`) — sectioning 23/23 audit-clean (+15 semantic ids, appearance
> classes eliminated, `@layer` fleet-wide, proven rendering-identical via 412
> computed-style fingerprints) and the test-contact layer live-but-dormant in all
> 23 sites (toggle: `roster/contact-test.json`; `deno task contact`; deploy
> re-stamps). Standing enforcement now exists: `scripts/section-audit.mjs` (exit 0
> = conformant) and `tests/section-gates.mjs` — future site edits must keep both
> green. Execution order below ran C0 ahead of A/B-builds by Aditya's call; the
> phase CONTENTS are unchanged.

## Verified baseline (measured 2026-09-23, not remembered)

- Roster: 69 sites (44 curated, 25 demo) + 1 unrostered folder (dr-geetika-srivastava,
  dermatologist → aside). All live subdomains HTTP 200; `/brain/` linked on live apex nav.
- Psychologist-relevant sites: **23** (17 original + udayan-mental-health + dr-megha + 4
  demo-tier: megha-psych, arati-bhatt, surabhi-sengar, nimesh-g-desai). All 23 have working
  WhatsApp booking channels.
- Battery: 33 instruments in `public/assets/battery/tests/` (verified by file count + engine).
- Brain: ONE mode today (wireframe orbit + plane snaps X·Y/Y·Z/X·Z + region info + network
  chips). No color, no transparency, no nodal view. `public/assets/brain/brain.js` 22.6KB,
  `regions.json` 31 regions.
- Art: only 17/70 sites carry any `<img>` imagery (the original 17). The newer 53 are text+SVG.
- Standards: 40/70 sites have id'ed `<section>`s; `@layer` 10/70; container queries 10/70;
  `:has()` 0/70; nesting 0/70; class vocabularies still contain layout-flavoured names
  (col/view/num/dots). NOT yet at the engineering-standards bar.
- CRM: 358 leads (466 file lines include quoted multiline fields); 53 true psych leads,
  22 already represented by built sites, **31 net-new** exported to
  `data/leads-psychologists.csv`.
- Teaching library: `resources/teachers/` (Tony Alicea course repo + notes; cpeak-code,
  node-networking, understanding-streams-final, node-1m-rps).
- Atlas anchors: Mai & Paxinos 4th ed PDFs (2 parts, `resources/`) — coronal plate
  organization, Brodmann-area delineations, 3-letter nomenclature, MNI/ICBM2009b mapping.

## Phase A — Brain v2: the complete brain (items 3–8)

Replace the single-mode wireframe with a six-view system at `/brain/`, one dataset, one URL
per view (`/brain/?view=…`):

1. **Atlas** (`?view=atlas`) — fully colored solid brain: per-region distinct colors,
   depth-sorted rendering, legend, atlas-style plate browsing (coronal levels in
   Mai & Paxinos order).
2. **Boundaries** (`?view=boundaries`) — the fix for the "lumped-up mess": transparent
   shells + per-region distinct outlines/colors so INNER structure reads. Default opacity
   tuned so nesting is visible; hover isolates a region.
3. **Nodal / graph** (`?view=graph`) — regions as nodes (positioned by real centroid
   coordinates, force-relaxed), edges = the network pathway arcs; color by network
   (Yeo 7-network assignment for DK regions); click = region card.
4. **Slices** (`?view=slices`) — coronal/sagittal/axial cutting planes with region fill
   on the cut, plate-style labels (the atlas's own organization).
5. **Pathways** (`?view=pathways`) — tracer mode: pick a network/pathway, everything
   irrelevant dims to wireframe.
6. **Clinic** (`?view=clinic`) — pick a region → its functions, related battery instruments
   (links into `/battery/`), what lesions do. This is the brain↔battery tie that no
   competitor has.

Color convention (documented, our own, atlas-anchored): hue locked to lobe (frontal=teal
family, parietal=amber, temporal=rose, occipital=violet, limbic=green, subcortical=steel),
lightness/saturation distinguishes regions within a lobe; labels use the atlas 3-letter
abbreviations; layout follows the atlas plate order; coordinates in MNI space (the atlas's
own mapping target).

Data pipeline: real anatomy, not procedural — acquire FreeSurfer `fsaverage` + Desikan–
Killiany `aparc` surface parcellation (68 regions, open license), convert to decimated
per-region meshes + centroids in our JSON (`public/assets/brain/regionsmesh.json`),
validate region count/naming against regions.json, then rebuild `brain.js` as the six-view
engine (still zero-dependency WebGL).

## Phase B — TAM: psychologists only (items 12–14, executed)

- **Aside (DONE this session, local, deploy held):** 47 non-psych site folders moved to
  `aside/` (out of `public/`, therefore not deployable), roster pruned to the 23 psych
  sites, maps regenerated, sitemap regenerated, committed. Non-psych inventory is PAUSED,
  not deleted — one `git mv` back restores any of it.
- **Build +10:** next ten psychologist sites from `data/leads-psychologists.csv` (31
  net-new candidates; identity-verification protocol per agent003 — verify the lead's own
  Instagram/Practo identity before building; deferral always acceptable). Each new site
  built to engineering-standards.md from day one (art-rich — the 17/70 imagery finding is
  not allowed to reproduce).
- **One deploy** after the batch: psych-only roster goes live, aside slugs 404 to brand
  (by design), sitemap clean.

## Phase C — the platform (items 15–26)

- **C0 · Sectioning + test-contact (items 20, 23):** ✅ **DONE 2026-09-25 (agent005)** —
  23/23 sites sectioned and audit-clean (`scripts/section-audit.mjs` exit 0); contact
  layer injected and dormant fleet-wide (`roster/contact-test.json` + `deno task contact`,
  covers static anchors AND `window.open` compose flows; OFF = byte-identical hrefs,
  proven by `tests/contact.e2e.mjs` 19/19). Sections are now C4-addressable: ids are
  semantic and stable — treat them as API.
- **C1 · Auth + profiles (15, 16):** per backend-and-auth.md — nn-core worker, Firebase
  core, Domain cookie, admin claim, D1 profile + results timeline.
- **C2 · Results + share links (17):** every battery run / questionnaire completion writes
  a result; per-result share token (`/s/<token>`) viewable by anyone with the link;
  therapist sees linked-patient results in their workspace.
- **C3 · Therapist workspace + form builder (18):** patient-list dashboard; custom
  questionnaire builder (text, likert, multiple-choice) with beautiful rendering; assign →
  patient completes (no login needed via share token) → response lands in therapist view.
- **C4 · Master admin (22, 24, 25, 26):** supreme dashboard at `admin.nanonetes.com`
  (claim-gated): every site's content/sections editable, features toggleable, contact
  revert one-click; person-swap pipeline (sold/denied → reassign to next lead: research,
  content swap, roster/DNS, CRM stage) with tabular editor; **impersonation** = admin
  mints a custom token for any user → "view exactly what they see", one click, revocable;
  **seed bots**: ≥10 test psychologist accounts with 8-months→10-years of realistic
  history (patients, appointments, results, form responses) generated by a seeded script,
  flagged `test:true`, never billable, wipeable with one command.
- **C5 · Retrofit (9, 10, 11):** art pass on all standing psych sites (PD masterpieces,
  content-correlated, responsive everywhere) + HTML/CSS remediation to
  engineering-standards.md (`@layer`, `:has()`, container queries, section/id semantics,
  meaning-named classes) with the automated audit gate in CI.

## Order and acceptance

A → B-builds → C0 → C1 → C2 → C3 → C4 → C5, each phase shipping complete with its gates
green before the next starts. The mission page stays honest throughout: **selling runs
parallel — the top-20 pitch list is live work, not a phase.**
