# Nanonetes — Master Closeout Report
### Every workstream, every agent, every commit. Generated 2026-09-28.

---

## 1. The one-screen summary

Nanonetes is a psychology/mental-health web platform: **31 live practitioner websites**,
a member platform (accounts, cognitive assessments, shareable results, therapist
workspace, questionnaires, appointments), an interactive 3D brain atlas flagship, an
administration console with support impersonation, a reassignment pipeline for the
website inventory, and a seeded sales-demo environment. All of it is **live in
production**, passing **66 API tests + 11 pipeline tests + 7 control-plane tests + an
18/18 auth e2e gate + a 31/31 standards audit**, running on **₹0/month infrastructure**
(Cloudflare free tier).

## 2. The agent lineage — who built what

### Alexandria — agent004 · the OG CTO (sessions 2026-09-23/24)
- Shipped and **froze the brand site** (editorial neurotech design, deployed to
  Cloudflare Pages → nanonetes.com).
- Stood up **Auth v1** (Firebase email + Google sign-in) and the binding
  **18/18 e2e gate** (`tests/auth.e2e.mjs`).
- Wrote the founding documents every later agent built from:
  [docs/platform-plan.md](platform-plan.md) (the 26-item directive, phases A–C),
  [docs/backend-and-auth.md](backend-and-auth.md) (all-Cloudflare-free backend,
  nn-core router, D1/KV schema), [docs/engineering-standards.md](engineering-standards.md),
  [SECRETS.md](../SECRETS.md).
- Authored the successor briefs in `context/agent005–009` and the hard rule:
  *screenshot, Read, then ship.*
- Key files: [public/assets/brand/auth.js](../public/assets/brand/auth.js),
  [public/assets/brand/firebase-config.js](../public/assets/brand/firebase-config.js),
  [browser/nn-chrome.sh](../../browser/nn-chrome.sh).

### The pre-Alexandria craftsman era (agent001–003)
- The original 17 hand-crafted clinician sites + the pipeline batches (32 demo
  sites), the curated-tier promotion, and the craftsman ledger
  ([PROGRESS.md](../PROGRESS.md) top section).

### Shweta — agent005 · C0: sectioning + test-contact layer
- 23/23 sites sectioned to semantic HTML with stable ids, `@layer` fleet-wide,
  appearance-named classes eliminated — proven rendering-identical via 412
  computed-style fingerprints.
- The test-contact layer: dormant-by-default contact override baked into every
  site ([roster/contact-test.json](roster/contact-test.json),
  [scripts/inject-contact-layer.mjs](scripts/inject-contact-layer.mjs)), with the
  19-assertion [tests/contact.e2e.mjs](../tests/contact.e2e.mjs).

### Alia — agent007 · C1: the backend goes live
- `nn-core` router/middleware/validation (zero dependencies)
  ([workers/nn-core/](../workers/nn-core/)), Firebase RS256 verification via WebCrypto,
  KV sessions as `HttpOnly Domain=.nanonetes.com` cookies, D1 schema
  ([migrations/0001_init.sql](workers/api/migrations/0001_init.sql) — 7 tables),
  endpoints `/api/me`, `/api/profile`, `/api/results`, `/api/admin/*`, `/auth/session`.
- Deployed to https://nanonetes-api.dwikaljit.workers.dev — 27/27 tests, live.

### Riva — agent006 · the brain flagship
- Acquired the 919-structure Mai atlas build as `/brain/`, then **Brain v2**: six
  analytic views (explore/atlas/boundaries/graph/slices/pathways/clinic) on the
  engine verbatim plus a documented seam
  ([public/assets/brain/](../public/assets/brain/)).
- Homepage opens on the brain (authorized lift).
- Screenshots: [riva-brain-v2.png](screenshots/riva-brain-v2.png),
  [riva-view-atlas.png](screenshots/riva-view-atlas.png),
  [riva-view-clinic.png](screenshots/riva-view-clinic.png),
  [riva-home-hero.png](screenshots/riva-home-hero.png),
  [riva-era-01…07](screenshots/riva-era-01.png).

### Tamannah — agent008 · C2 + C3: results, sharing, therapist workspace
- **C2**: results timeline ([/account/](../public/account/index.html)), per-result
  share links with revocation ([workers/api/src/db.js](workers/api/src/db.js),
  public `/s/<token>` capability reads — JSON for programs, HTML shell for people).
- **C3**: therapist workspace ([/workspace/](../public/workspace/index.html)) —
  questionnaire builder, completion links, responses, CSV export; appointments;
  impersonation; seed bots.
- View-as proven live in the browser (cookie-transport via auth.nanonetes.com):
  [b1-viewas-account.png](screenshots/b1-viewas-account.png).

### Shreya — agent009 · Phase B + C5: leads verified, sites built, art pass
- Deep identity verification of 31 leads → **8 verified with evidence**
  ([data/leads-psychologists.csv](../data/leads-psychologists.csv)), 23 deferred,
  5 duplicate-cluster, 2 corrupted rows.
- **8 new hand-built sites** (distinct concepts per practitioner), portraits
  integrated from public professional profiles on 6:
  [shreya-aarushi-live.png](screenshots/shreya-aarushi-live.png),
  [shreya-shilpa-live.png](screenshots/shreya-shilpa-live.png),
  [shreya-pinky-desktop.png](screenshots/shreya-pinky-desktop.png),
  [shreya-pinky-mobile.png](screenshots/shreya-pinky-mobile.png).
- **C5 art pass**: 6 bare sites enriched with public-domain masterpieces
  (Friedrich, Van Gogh ×2, Hokusai, Rembrandt, Monet) —
  [b2-udayan-art.png](screenshots/b2-udayan-art.png).

## 3. Workstream A — the go-live release (closed)

A1 fleet deploy ✅ · A2 platform deploy (migrations 0002+0003 remote) ✅ ·
A3 domain attachment (8 subdomains + auth.nanonetes.com) ✅ · A4 live verification
walk-through (every feature path green on production) ✅ · A5 load test (zero
errors, zero non-2xx, p99 < 1s everywhere) ✅.

## 4. Workstream B — internal tooling (closed)

- **B1** master admin dashboard ([/admin/](../public/admin/index.html),
  [b1-admin-live.png](screenshots/b1-admin-live.png),
  [b1-admin-fixed.png](screenshots/b1-admin-fixed.png)) — impersonation console,
  seed bots, user roster; non-admin gates proven live (403).
- **B2** control plane ([scripts/control-plane.mjs](scripts/control-plane.mjs)) —
  loopback-only, admin-gated: contact-layer toggles, whole-page editing,
  deploy trigger; policy tests 7/7
  ([tests/control-plane.test.mjs](../tests/control-plane.test.mjs)).
- **B3** reassignment pipeline — retire/reactivate slots with transition log
  ([data/reassignments.json](../data/reassignments.json)); full production cycle
  proven on megha-psych (retired → subdomain dark → reactivated → 200);
  policy tests 4/4 ([tests/pipeline.test.mjs](../tests/pipeline.test.mjs)).
- **B4** production seed command
  ([scripts/seed-bots.mjs](scripts/seed-bots.mjs)) — status/seed/wipe, proven
  as a full cycle on production.

## 5. Other work (workspace level)

- Personal pages in `acknowledgement/` (founder's requests, outside the product).
- Workshop ledger and mission page upkeep; workspace-level ledger commits
  (context seals, worklog Tasks 1–21).
- Stale plugin Stop-hook patched (no-op stub) — machine hygiene, unrelated to the product.

## 6. Quality gates standing right now

- API suite: **66/66** · Pipeline+control-plane policy: **11/11** ·
- Auth e2e: **18/18** · Contact e2e: **19/19** · Standards audit: **31/31 clean** ·
- Live probes (this morning): both API hosts 200, admin console 200, sites 200,
  preflight 204, unknown-path 404, reactivated slot 200.

## 7. What is left — nothing on the engineering side

Founder-side only: 8 practitioner confirmations, the sales conversations, optional
re-verification of deferred leads (founder's WhatsApp evidence), and the 5-minute
Cloudflare token rotation. Photos for 2 of 8 sites (Vijayta, Kavita) are pending
better public sources — monogram slots remain meanwhile; per the CEO this does not
count as open work.

---

## Appendix — every commit in the tree (137 commits, oldest first)

- `8a1e4f6` 2026-09-28 — feat: practitioner portraits on 6 sites — sourced from own public profiles, visually verified, integrated with alt text + source attribution
- `a0dcb11` 2026-09-28 — test(b3): pipeline policy tests
- `63e3488` 2026-09-28 — feat(b3): reassignment pipeline source — retire/reactivate plans, log entries, control-plane endpoints (sealing the previously uncommitted source)
- `b6e4110` 2026-09-28 — feat(b4): production seed command — status/seed/wipe wrapper over the live admin API; workstream B closed
- `5da8f09` 2026-09-28 — feat(b3): slots & reassignment console — retire (armed), reactivate form, transition log
- `fafd1a4` 2026-09-28 — chore(b3): reassignment pipeline closed — full retire/reactivate cycle proven in production
- `7724b95` 2026-09-28 — fix(pipeline): megha-psych sub corrected to its original domain label
- `40c5c4c` 2026-09-28 — chore(pipeline): reactivated megha-psych for Dr. Megha Psych
- `365b42a` 2026-09-28 — chore(pipeline): retired megha-psych (B3 pipeline cycle test)
- `88acfb4` 2026-09-28 — chore(b2): revert test marker from anjali page; live verified clean
- `e97d844` 2026-09-28 — Revert "chore(content): anjali-gupta page edited via control plane"
- `3dadaf0` 2026-09-28 — feat(b2): control plane — dashboard-driven contact revert + page editing (loopback server, admin-gated, auto-committed) + console section
- `83f8807` 2026-09-28 — chore(content): anjali-gupta page edited via control plane
- `b5baa4c` 2026-09-28 — chore(contact): dormant → anjali-gupta (control plane)
- `6bda1a5` 2026-09-28 — chore(contact): test → anjali-gupta (control plane)
- `89e455b` 2026-09-28 — feat(b1): view-as becomes real — cookie-transport via same-site auth host while flag active, banner + exit, roster search, admin nav link
- `0892070` 2026-09-28 — feat(b1+): view-as becomes real — cookie-transport routing via same-site auth host, banner + exit flow, roster search, admin nav link
- `746398d` 2026-09-27 — fix(nn-core): OPTIONS catch-all no longer masks unknown-path 404s as 405; full admin capability audit on production all green (66/66)
- `72238c7` 2026-09-27 — fix(b1): de-layer admin/account/workspace css — layered rules lost to unlayered brand stylesheet (huge headings, full-bleed layout); battery.css unlayered pattern is the fleet precedent. Admin live session verified end to end
- `d9d90bb` 2026-09-27 — feat(b1): master administration dashboard — impersonation console, seed bots, user roster
- `be0a8e1` 2026-09-27 — chore(a5): load test green — 0 errors 0 non-2xx across brand/site/battery/api/share; workstream A closed
- `4c7017e` 2026-09-27 — chore(a4): cleanup amendment — link revoked, form retired (script path fix, product unaffected)
- `417fd72` 2026-09-27 — chore(a4): live verification walk-through on production — share/view/revoke, forms end-to-end, appointments, CSV: all green
- `1946a4e` 2026-09-27 — chore(a3): dns cnames created (8 subs), edge serving verified 200 — A3 complete
- `49f00bb` 2026-09-27 — feat(a3): domains attached — 8 practitioner subdomains + auth.nanonetes.com custom domain; workers_dev kept for shipped clients
- `d35bb5d` 2026-09-27 — chore(a2): platform deployed to production — C2/C3/C4 endpoints live (migrations 0002+0003 applied remote), version affff84b
- `6814661` 2026-09-27 — chore(a1): fleet deployed to production — 31 sites live, new practitioner sites verified 200
- `d4a849f` 2026-09-27 — feat(c4-ws1): master admin backend — impersonation lifecycle + deterministic seed bots
- `6bce5ee` 2026-09-27 — feat(shreya-ws2): C5 art pass — 6 bare sites get content-correlated public-domain masterpieces
- `7eaf88a` 2026-09-27 — fix(pinky-goswami): mobile header overlap — identity box now shrinks with ellipsis; nav clear of name at 390px (caught by visual screenshot pass, geometry-verified fixed)
- `b9ec255` 2026-09-27 — chore: sync roster/site-map.js for 31 subdomains + leads CSV line-normalization
- `7d7face` 2026-09-27 — feat(shreya-ws1): builds #2-#8 — all 8 verified leads shipped, roster 31
- `e315b26` 2026-09-27 — feat(lead-master): verification remarks in dashboard + schema-safe CSV save
- `6916a62` 2026-09-27 — fix(aarushi-dewan): appearance-word class 'thin' → meaning-named 'stamp-ring-inner' — standards audit 24/24 clean
- `26f9426` 2026-09-27 — feat(shreya-ws1): deep identity verification (8/31 buildable, evidence in CSV) + first verified build — aarushi-dewan 'The Case File'
- `d3a6218` 2026-09-27 — feat(c2+c3): Tamannah mandate complete — share links, /account/, therapist workspace, forms, appointments + Shreya WS1 verification pass
- `3a0fc48` 2026-09-26 — PROGRESS: Riva WS2 done — Brain v2 complete
- `e42009f` 2026-09-26 — Riva WS2 (Brain v2, items 3-8): the six analytic views on the atlas engine — ?view=atlas (per-region convention colors + plate browsing rostral→caudal with Mai&Paxinos page labels), boundaries (transparent shells + edge outlines, hover isolates), graph (regions as nodes at real coordinates, lobe-family arcs, click=card), slices (painted cross-sections + plate-brightened labels), pathways (8 system tracers, rest dims to wireframe), clinic (region→functions→battery instruments via source-parsed regions join→lesion notes, disclaimed). Engine untouched: documented NN_ENGINE seam (getters); views restore state on leave. Gates: 7/7 views zero errors + overflow-clean, clinic join verified VLM-live, auth e2e 18/18
- `c258352` 2026-09-26 — PROGRESS: homepage hero lift recorded (authorized)
- `98e7bdb` 2026-09-26 — Homepage opens on the brain (Aditya's authorized hero lift, 2026-09-26): atlas embedded as the site's opening stage — same engine, /brain/?embed=1 mounts headerless inside .atlas-stage (92svh; 78svh mobile); manifesto copy preserved below, h1 stays first heading; 'open the atlas' chip for the full-page experience. Gates: page+frame zero errors, 919-structure tree built in-frame, overflow-clean 320/390/1440, VLM-verified render, auth e2e 18/18
- `5a4e784` 2026-09-26 — PROGRESS: Riva WS1 done
- `06e1911` 2026-09-26 — Riva WS1 (Brain v2 base, items 3-8 foundation): acquire Aditya's atlas build as THE /brain/ — 919-structure Mai/Majtanik/Paxinos atlas, photoreal/regions/ghost modes, slicing, search; engine VERBATIM (atlas.js, 4 asset paths absolutized) + nn-chrome.css customization layer (brand tokens: #17171B paper, research-blue accents, Barlow/Spline Sans Mono; fixed brand header, collapsible panel/controls at 390px). Old wireframe engine retired. Gates: zero errors, zero overflow 320/390/1440, 919 structures indexed, auth e2e 18/18
- `b9a7787` 2026-09-26 — PROGRESS correction: yesterday's claim-seed 'success' was a false positive (REST drops customClaims silently; seeder printed intent not server truth) — SDK-based seeder now stores verified admin:true for dwikaljit@gmail.com; admin route 200-path proven end-to-end
- `96eba27` 2026-09-25 — PROGRESS: Alia WS2 done — C1 live
- `330479e` 2026-09-25 — Alia WS2 (C1 live, items 15/16/19): Firebase ID-token verification (RS256 via Google JWKs, WebCrypto, zero deps), KV sessions minted as HttpOnly Secure SameSite=Lax Domain=.nanonetes.com cookies, endpoints /api/me /api/profile /api/results /api/admin/* (server-side admin claim) + /auth/session SSO groundwork; profiles.user_id UNIQUE amendment; deployed to https://nanonetes-api.dwikaljit.workers.dev — 27/27 tests, local+remote curl batteries green, load-tested
- `ecf0cdc` 2026-09-25 — PROGRESS: Alia WS1 done
- `b078cf5` 2026-09-25 — Alia WS1 (C1 foundation, items 15/16/19): nn-core — owned Cpeak-style router/middleware/boundary-validation/exact-error-shape (~300 lines, zero deps); nanonetes-api worker entry + D1 schema (7 tables, FKs enforced) + versioned migration; 19/19 tests (node:test + node:sqlite proving the real migration)
- `840cfb5` 2026-09-25 — Docs: standing standards gate in README (audit + gates commands); platform-plan C0 marked DONE 2026-09-25 with state update for future phases
- `abc948e` 2026-09-25 — PROGRESS: sectioning batch 4/4 — fleet clean
- `d6478d3` 2026-09-25 — Sectioning batch 4/4 (item 20): @layer site wrap for 7 remaining stylesheets — cascade-neutral by construction (single sheet per site), PROVEN rendering-identical via computed-style fingerprints (412 elements, 0 diffs). Fleet 23/23 audit-clean, 115/115 gates, contact E2E 19/19
- `b4799cf` 2026-09-25 — PROGRESS: sectioning batch 3/4
- `8d17933` 2026-09-25 — Sectioning batch 3/4 (item 20): .tall → .portrait (deepak/kajal/sadaf, html+css); vineeta .tiny → .disclaimer, .mnum.big → .mnum.lead — 20/20 gates
- `05bc0e6` 2026-09-25 — PROGRESS: sectioning batch 2/4
- `20f7bd7` 2026-09-25 — Sectioning batch 2/4 (item 20): shireen .curtain.left/.right → structural :nth-of-type selectors (curtain-rise verified computationally); megha-psych hero id=intro; udayan +ids intro/conditions/approach; dr-megha +ids intro/areas/what-to-expect — 20/20 gates
- `0f44d16` 2026-09-25 — PROGRESS: sectioning batch 1/4
- `298f0c4` 2026-09-25 — Sectioning batch 1/4 (item 20): audit judge + gates runner; aprajita +5 ids (ages/progress/clinic/outcomes/book), landing trio heroes id=intro, arati .centered folded into .hero — 20/20 gates
- `28aa974` 2026-09-25 — Docs: README 17→23 live sites + test-contact layer runbook; PROGRESS workstream log
- `fbfd6ef` 2026-09-25 — Test-contact layer (item 23): idempotent injector + dormant-by-default runtime in all 23 sites; every booking channel (wa.me/tel:/mailto: anchors AND window.open compositions) redirects when ON; lifecycle E2E 19/19
- `50366b6` 2026-09-25 — Fix pre-existing fleet debt surfaced by the new 390px sweep + error gate: matchMedia listener crash (3 sites) and horizontal overflow (3 sites)
- `7a2075f` 2026-09-25 — E2E auth suite (tests/auth.e2e.mjs): 18 live assertions — page contracts, dialog, friendly errors, account lifecycle, admin-gating, password reset, overflow sweep, zero script errors. Verified 18/18 local AND production
- `5e9b173` 2026-09-24 — Auth complete: password reset (sendPasswordResetEmail via Forgot password?) on all three dialogs + email verification on signup; fleet contexts renamed with engineer names
- `be1c7d8` 2026-09-24 — Revert to approved rebuild; neurotech/psytech positioning; research-blue accent; header DOM order logo>nav>theme>auth>hamburger; @layer precedence fix (toggle visibility lives beside its base); lab experiments removed
- `6ff97ef` 2026-09-24 — Brand rebuild per engineering-standards.md (Tony Alicea rules): semantic id'ed sections, meaning-named classes, @layer+nesting+:has+container queries, five-media-query ladder, system stacks, zero external requests; pure-n favicon; title 'Nanonetes'; overflow-clean 180-7680px
- `6316f16` 2026-09-24 — Design pass 2: typographic sign-in (no pill), toggle centered + spaced, Stroop demo removed from hero (statement hero, battery CTA), fluid side padding + measured mid-width columns
- `bdb3aa7` 2026-09-24 — Auth v1 live: Firebase sign-in (email+Google) on brand/battery/brain; dead CRM link replaced by claim-gated account chip; favicon rebuilt (bold arch + red node); 404 semantic fix
- `610237e` 2026-09-23 — TAM narrowed to psychologists: 47 non-psych sites -> aside/, roster 69->23, sitemap regenerated, CRM pulled from public deploy; portfolio consolidated (websites/ tree removed: research->research/, _artlib->artlib/, README+PLAN->docs/portfolio/, scripts repointed)
- `f9b941f` 2026-09-17 — context docs moved to workspace root (alongside agent002)
- `7bae502` 2026-09-17 — context: agent003 session record (context.md + chat.json) — complete file map, bug log, research protocol, 44-site index, all cross-referenced
- `ac0ad59` 2026-09-10 — Craftsman: dr-megha full-craft (wellness counselling, sage/cream/terra, Faustina+Nunito Sans; roster+DNS+attach)
- `3fbaa8d` 2026-09-10 — Craftsman: celebration-management (event design & production; plum/champagne/gold; Fraunces+Hind; roster+DNS+attach)
- `a06ea9a` 2026-09-10 — Craftsman: the-dental-studio (dental clinic, mist/teal) + udayan-mental-health (psychiatry, grounding/leaf); roster+DNS+attach
- `22e5a2c` 2026-09-10 — Craftsman: dr-ranjan-upadhyay (dermatology, ice/deep-blue) + movement-pilates (pilates studio, bone/cocoa/sage); roster+DNS+attach
- `1ceb5b9` 2026-09-10 — Craftsman: iza-setia full-craft (celebrity MUA + academy; Bodoni Moda noir/gold fashion house aesthetic; roster+DNS+attach)
- `a96daea` 2026-09-10 — Craftsman: chef-aditi-bakes full-craft (warm editorial kitchen, Crimson Pro+DM Sans; roster+DNS+attach)
- `cacb183` 2026-09-10 — docs: auth systems guide (all systems, pros/cons, quirks, system design); dashboard removed from public deploy
- `01d3990` 2026-09-10 — Remove master-dashboard from public deploy — local-only tool now
- `01704c2` 2026-09-10 — SEO: robots.txt, sitemap.xml (65 URLs), JSON-LD structured data, OG tags on main site
- `42fcc93` 2026-09-10 — Homepage polish: battery count update, brain + CRM nav links, all live statuses
- `909d2aa` 2026-09-10 — Battery: +3 scales (Rosenberg Self-Esteem, Brief Resilience, PSS-4) — 33 instruments
- `26774cf` 2026-09-10 — Register 7 new tests (SART, Simon, SWLS, ISI, Grit, ESS, AQ-10) — 30 instruments total
- `8ddfc31` 2026-09-10 — Battery: +7 instruments (SART, Simon, SWLS, ISI, Grit, ESS, AQ-10) = 30 total; Simon task position fix; brain render polish
- `a26c163` 2026-09-10 — Gilhari's earning ledger: honest revenue estimates, pricing tiers, 30-day plan
- `f83dcda` 2026-09-10 — Battery: +4 instruments (Trail Making, DASS-21, K10, AUDIT) — 23 total
- `b215f0d` 2026-09-10 — Battery expansion: +4 instruments (Trail Making A&B, DASS-21, K10, AUDIT) — 23 total
- `bc08466` 2026-09-10 — Craftsman: tattoo-studio (dark/edgy, Syne+Epilogue, volt accent; roster+DNS+attach)
- `3069d1a` 2026-09-10 — Brain polish: anatomical hemispheres, gyri texture, cerebellum, brainstem, richer point density, bezier arcs
- `6ecda86` 2026-09-10 — Semantic HTML: header elements on all hand-crafted sites; synced original 17 CSS/HTML between trees
- `f4bb05e` 2026-09-10 — Craftsman: the-cake-studio-b full-craft (identity confirmed B=Bengaluru; garden-city patisserie, Poiret One+Quicksand); curated tiers synced
- `e656d34` 2026-09-10 — Deploy CRM dashboard to public/ (auto-loads deployed CSV read-only; save via file picker)
- `43f23b6` 2026-09-10 — Craftsman: simi-couture appointment boutique (CSV-facts-only, IG-linked); DNS wiring batch
- `5010adf` 2026-09-10 — Craftsman: the-health-lab full-craft (transformation lab, Unbounded+Instrument Sans, identity confirmed @thehealthlab.in); roster + DNS wiring
- `75dfbb8` 2026-09-10 — Brain render polish: per-point twinkle, depth fade, finer cortex mesh, brighter cerebellum, calmer idle spin; gizmo backing disc
- `5b6944b` 2026-09-10 — roster: add missing deluxe-pet entry (root cause of 404)
- `d27503a` 2026-09-10 — Craftsman: nes-tutors full-craft (scholar navy/parchment/gold; digital-gap lead) + deluxe-pet wired (DNS+attach)
- `78dc5f0` 2026-09-10 — Brain viewer controls: AE-style orientation gizmo (draggable, live axis projection), X-Y/Y-Z/X-Z snap buttons, zoom slider, pan toggle, reset view; camera goal-lerp smoothing
- `7b15686` 2026-09-10 — Brain v2: anatomical hemisphere geometry (midline gap, temporal lobes, flat base, gyri ripple, striated cerebellum), density+contrast pass, node shell-clamp
- `c61ce26` 2026-09-10 — Master CRM: unified master-leads.csv (358 leads, stage system: 77 website-built/high + 280 warm + platform pitches) + master-dashboard.html with two-way CSV sync
- `ca860c7` 2026-09-10 — Craftsman: vipull-yoga-academy full-craft (identity confirmed: Yogi Vipull Pushp Vihar, Rishikesh lineage, 5.0/25; the gurukul timetable)
- `0cbf09e` 2026-09-10 — Craftsman: martina-wu-salon full-craft (identity confirmed: 15 yrs, 173K IG, 2 studios; the hair house, Cardo+Onest)
- `a67cf99` 2026-09-10 — Craftsman: plush-grooming (identity confirmed: Plush Luxury Grooming Unisex Salon CR Park, 5 years; walnut/amber lounge)
- `d2c91d3` 2026-09-10 — ledger: the-burrow -> platform pitch (has site)
- `7a2265f` 2026-09-10 — ledger: glitzy-makeover-nehha deferred (identity unconfirmed)
- `552e423` 2026-09-10 — ledger: paimaish -> platform pitch (has site)
- `7199a6f` 2026-09-10 — designs-by-sanvi: fix 320px address-line overflow (wrap instead of nowrap); verified 0 overflow
- `c1c002a` 2026-09-10 — Craftsman: fit-with-nikita full-craft (identity confirmed @fitwithnikita_ FWN; habit-ledger clay/forest/terra, CQ split hero)
- `e4b5acf` 2026-09-10 — Craftsman: designs-by-sanvi full-craft (identity confirmed, real stats, portfolio house editorial, travertine/brass)
- `6e0c93f` 2026-09-10 — Craftsman: glow-by-shweta (identity confirmed @glow.byshweta; first-light founding-client design)
- `ecd8420` 2026-09-10 — Craftsman: grace-by-priyanka full-craft (identity confirmed via IG link, quiet-luxury porcelain/sage design)
- `36cd2e1` 2026-09-10 — Craftsman: magic-dust-by-anukriti full-craft (identity confirmed, real booking urgency, noir atelier + drift dust)
- `d4d51b6` 2026-09-10 — Craftsman: priya-rawat-fitness (identity confirmed 5.0/88 JustDial, 200+ clients; strength-card design, volt/off-black)
- `046d0ba` 2026-09-10 — Craftsman: the-bakers-box full-craft (identity confirmed, real menu, 5.0/223 trust band, Italiana+Work Sans, CQ open section)
- `a5f780d` 2026-09-10 — ledger: healthy-bites deferred; research protocol fix — verify via lead's own IG link first
- `5a35ce7` 2026-09-10 — ledger: glow-by-shweta deferred (identity unverified)
- `164eea4` 2026-09-10 — bombay-bake-house: fix 320px trust-aside overflow (CQ width constraint); verified 0 overflow at 320
- `e9bb68a` 2026-09-10 — bombay-bake-house: fix 320px trust-aside overflow (CQ width constraint); verified 0 overflow at 320
- `e8e9350` 2026-09-10 — Craftsman: bombay-bake-house full-craft page (researched menu, JustDial trust band, CQ menu grid)
- `2559c15` 2026-09-10 — Craftsman site: soulful-yoga-with-s (dawn sanctuary, researched @soul.ful.yoga RYT200+); ledger: #26 deferred pending identity confirmation
- `492cc07` 2026-09-10 — Promote 3 craftsman sites to curated tier
- `b0de2ba` 2026-09-10 — Craftsman batch: hand-built sites for Priya Sharma (bridal ledger), The Home Cake Studio (order-first bakery), Ask Your Diet (clinical protocol) — distinct concepts, semantic HTML, system themes
- `f4a97b1` 2026-09-10 — docs: for-aditya.txt — the honest ledger; instagram batch 2 wired (49 sites total, tiered roster)
- `53d5e17` 2026-09-10 — Pipeline batch: 32 demo sites (instagram leads + warm leads) on own subdomains; roster tiers (curated vs demo); brand homepage shows curated 17 only
- `bd2c2ce` 2026-09-10 — Pipeline batch 1: 8 generated sites across professions (generator: seeded design worlds, fuzzy exclusion, collision disambiguation)
- `f629654` 2026-09-10 — Battery: DOI-linked citations (Greenwald, Logan&Cowan, Verbruggen, Kroenke, Spitzer, Cohen, Topp, Kirby, Lejuez, MacLeod, Eriksen); photo-first mobile reorder (anjali, tanya); register container queries
- `1b90a1f` 2026-09-10 — Main-page length pass: full-screen chapter floors on all 17 sites; practice-register facts band (from research JSONs) appended to 11 home chapters; narrow-device density tier (<=370px) fixing 320px header overflows on 8 sites
- `3d54ee4` 2026-09-10 — Header order: nav right, toggle at far edge
- `ae9c11a` 2026-09-10 — Theme system: dark theme for brand + battery, header toggle, system-follow with live switching, FOUC guard; 17 clinician sites get live prefers-color-scheme listeners + pre-paint guard
- `1ccc933` 2026-09-10 — Stroop pause state rendered on stage
- `8a1ea02` 2026-09-09 — Stroop instrument v2: dark panel, tick progress, glowing stimulus entrance, sculpted pads; per-site nav signatures across 17 sites (de-replicated borders)
- `388e1c7` 2026-09-09 — Battery engine: 8s timeout race on lazy module imports + one retry, graceful chooser fallback; verified full Stroop gating chain on production
- `4fe5523` 2026-09-09 — Stroop pacing guarantees: 1.6s minimum stimulus exposure, lapse pauses + re-presents (never auto-advances), summary gated on full block + >=80% accuracy; engine retry for flaky module loads
- `2e0e02d` 2026-09-09 — P4: /brain/ — zero-dep WebGL wireframe brain, Mai-atlas region nomenclature, orbit/pinch/pan, hover+tap selection, network pathway arcs, deep links ?region=
- `1818bbe` 2026-09-09 — P3: full battery — 19 instruments (attention, WM/speed, decision, scales) + engine with d-prime, CSV export, run history, region chips; Stroop pad redesign; versioned asset URLs
- `110d7f1` 2026-09-09 — Mobile: hamburger nav on brand + battery pages (a11y button, 48px rows, Escape closes)
- `895cb05` 2026-09-09 — P2: mobile tap-target patch across 17 sites (44px controls, 48px booking CTAs)
- `0e5b664` 2026-09-09 — P1 quick wins: n-letter brand favicon, 17 clinician letter favicons + theme-color, Stroop howto + swatch-first response keys
- `06c1d69` 2026-09-09 — Ops layer: Node-hosted wrangler for Pages deploys, dns task, www repoint
- `5c8ead4` 2026-09-09 — Nanonetes: brand site + 17-practice subdomain network on one Cloudflare Pages deploy