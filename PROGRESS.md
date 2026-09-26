# CRAFTSMAN WORKSHOP — LIVE LEDGER
Rules: one site per lead, hand-authored, no generator. Each site gets its own
concept, palette, type pairing, layout, and copy voice. Self-contained
index.html (embedded style = 1 request = fastest load). Verify at 320/390/1440.
Commit every ~4 sites. Update this file after EVERY site.

## WORKSTREAM LOG
2026-09-26 · Shweta executing Protocol RIVA — Workstream 2 (six views) — DONE
- ?view= router + tab strip (Explore/Atlas/Boundaries/Graph/Slices/Pathways/
  Clinic — URL-addressable, shareable; history.replaceState on switch).
- atlas: per-region distinct colors under the lobe convention (Aditya's own
  build already encodes it), legend note, plate stepper sweeping coronal
  levels rostral→caudal labelled with atlas pages, mesh-picking → region card.
- boundaries: transparent DoubleSide shells at 0.16 + EdgesGeometry outlines,
  hover isolate (others 0.04), click → card.
- graph: 109 region nodes at real coordinates, light 3-D relax (lobe-pull +
  repulsion), bezier arcs within lobe families, node picking → card.
- slices: regions mode + densified interiors + z-cut default + labels
  brighten where the plane passes them (restore re-applies label density).
- pathways: 8 system tracers (white-matter, deep nuclei, lobe systems,
  cerebellum) — cortex → wireframe ghost, chosen system highlighted, chips
  toggle.
- clinic: region card extension — functions (engine desc), ENGAGING BATTERY
  INSTRUMENTS (join via homepage table + source-parsed regions keys; curated
  key→region anatomical map, documented), lesion one-liners (majors only,
  honest "—" fallback), reflection-not-diagnosis disclaimer. The clinic
  import-executes-nothing rule: test modules are read as TEXT (importing them
  boots the battery engine, which expects its own DOM — found the hard way).
- Engine discipline: atlas.js gained ONLY the documented NN_ENGINE seam
  (getters + setMode/setClip); render loop untouched. Gates: 7/7 views
  zero-error + overflow-clean 390/1440, clinic VLM-verified live, auth 18/18.
2026-09-26 · Aditya's order: homepage opens on the brain — DONE
- Authorized partial lift of the brand-site freeze (recorded here): the atlas
  is now the FIRST thing on nanonetes.com — .atlas-stage (92svh, 78svh mobile)
  embedding /brain/?embed=1 (same-origin iframe; embed mode hides the in-frame
  header — parent provides it; engine untouched). Approved manifesto copy
  preserved directly below; h1 remains the page's first heading (atlas section
  is a heading-free landmark by design). 'open the atlas ↗' chip links the
  full-page experience. Zero errors page+frame, overflow-clean, VLM-verified
  render, auth e2e 18/18. Note for future: homepage now pulls the 27MB models
  on first visit (same-origin cached after); a poster/lazy-init optimization
  is available if Aditya ever wants it — his call, he asked for immediate.
2026-09-26 · Shweta executing Protocol RIVA — Workstream 1 (brain acquisition) — DONE
- Aditya's atlas build (/home/kaljit/dev/brain/, two-part Mai/Majtanik/Paxinos +
  fsaverage surface) acquired INTO nanonetes as THE brain at /brain/: models
  (brain.glb 14M + lobes.glb 13M), data (regions + structures, 919 structures),
  vendored three.js (2.3M, no CDN), engine atlas.js VERBATIM (only 4 asset paths
  absolutized — his craft untouched). All nanonetes customization isolated in
  public/assets/brain/nn-chrome.css: brand dark paper #17171B, research-blue
  accents, Barlow + Spline Sans Mono, fixed brand header over the immersive
  stage, centered view pills, panel/controls become guests (collapsible) at
  390px. Old wireframe (brain.js/brain.css/31-region regions.json) retired —
  git history keeps it.
- Gates: 6 views × 3 modes live, search + tree + complete index (919) built,
  ZERO console errors, ZERO overflow 320/390/1440, VLM-verified photoreal
  render, Alexandria's binding auth suite 18/18 on the new page.
- OPEN DECISION (Aditya's): make the atlas the nanonetes.com homepage hero?
  Brand site is FROZEN by his own order — /brain/ ships complete and nav-linked;
  homepage integration awaits his explicit unfreeze. WS2: the six analytic
  views (atlas/boundaries/graph/slices/pathways/clinic) built ON this base.
2026-09-26 · Shweta — CORRECTION + admin path fully proven (Alia WS2 addendum)
- Yesterday's "claim seeded ✓" was FALSE: the REST v1 accounts:update silently
  drops customClaims (and my seeder printed its own intent, not the server's
  echo — self-congratulating bug, now fixed: the script verifies by lookup and
  prints only STORED truth). The "propagation lag" theory was wrong — no claim
  ever existed to propagate.
- Fix: tools-firebase/set-admin-claim.js now uses firebase-admin v14
  (getApps/getAuth) — the make-admin.js precedent. dwikaljit@gmail.com:
  customClaims STORED = {"admin":true} ✓ (verified).
- Admin path now PROVEN end-to-end: fresh e2e token carried admin:true
  immediately → GET /api/admin/users → HTTP 200 with live D1 users list.
  e2e temp-claim revoked after proof (verified {}).
2026-09-25 · Shweta executing Protocol ALIA — Workstream 2 (C1 live) — DONE
- Endpoints on nn-core: POST/GET /api/me (token→user upsert + session cookie),
  GET/PUT /api/profile, POST/GET /api/results (timeline), GET /api/admin/users
  (LIVE bearer claim check — session never grants admin), GET /auth/session
  (SSO groundwork). Token verification: RS256 against Google's service-account
  JWK set via WebCrypto — zero deps, all spec claims checked, unit-proven with
  a local RSA keypair (8 defect cases → 401).
- Proven: local wrangler-dev battery (real Firebase token: upsert, cookie,
  profile, result append/list, 403 non-admin, 401 anon) AND remote battery at
  https://nanonetes-api.dwikaljit.workers.dev (D1+KV live, migrations applied).
- Admin: claim admin:true seeded for dwikaljit@gmail.com (identitytoolkit; flaky
  proxy — 3rd attempt). Token-mint claim propagation lagged, so the 200-path
  proof lands on Aditya's first real sign-in; the 403 enforcement is live-proven.
  e2e@nanonetes.test temp-claimed then REVOKED (clean).
- Load: 2,276 req / 8s @50 conns on laptop workerd, zero errors (~284 rps local).
  Edge load-test needs a different vantage point (this machine's egress proxy
  throttles sustained TLS) — honest caveat, revisit before any launch push.
- Bugs found & fixed en route: workerd Response headers immutable (rebuild, not
  mutate); resolveAuth middleware returned undefined instead of next() (chain
  contract); Python-ism token.count() in JS. Next: C2 (Tamannah) consumes this.
2026-09-25 · Shweta executing Protocol ALIA — Workstream 1 (C1 foundation) — DONE
- workers/nn-core: router (method+pattern+params, 404/405 contract shape, Allow header,
  x-request-id on everything), middleware chain (request-id, one-line logger, JSON body
  at the boundary: content-type + 256KB cap + invalid-JSON → 400/413), composable
  validator (string/int/email/enum/iso/arrayOf/object/required/optional, per-field
  issues), errors module — one exact shape {error:{code,message}} (+issues on
  validation_failed). Zero dependencies, JSDoc-typed, no `any`.
- workers/api: entry + /api/health + wrangler.toml (local D1 ready) + migrations/
  0001_init.sql — users/profiles/results/shares/appointments/forms/form_responses,
  FKs + uniques + CHECKs + timeline indexes, users.is_test for C4 seed bots.
- Tests 19/19: node:test for the framework (incl. 500-no-leak, middleware order,
  validation matrix) + node:sqlite applying the REAL migration with constraint
  enforcement proven. WS2 = endpoints + sessions + deploy, on this foundation.
2026-09-25 · agent005 (Shweta) — sectioning pass (item 20), batch 4/4 — FLEET CLEAN
- @layer site { …whole stylesheet… } for anjali/aprajita/deepak/mehak/neha/tanya/
  vineeta (single-sheet sites, no inline competition → cascade-neutral by
  construction). Equivalence PROVEN: tests/style-fingerprint.mjs captured
  computed styles of 412 key elements before/after — 0 diffs across 7 sites.
- FINAL STATE: 23/23 sites audit-clean (scripts/section-audit.mjs exit 0),
  115/115 section-gates, contact-layer E2E still 19/19 (byte-identity held),
  roster sync zero-drift. Sections are now stable, semantic, C4-addressable
  units on every therapist site.
2026-09-25 · agent005 (Shweta) — sectioning pass (item 20), batch 3/4 — CLEAN
- deepak/kajal/sadaf: figure .tall → .portrait (the 4:5 people-crop figure IS a
  portrait figure). vineeta: p.tiny → .disclaimer (all four usages are caveats),
  span.mnum.big → .mnum.lead (the 1.6rem feature-step numeral vs the 12px list
  numeral). 4/4 audit-clean of [C], 20/20 gates. Only [L] @layer remains fleet-wide.
2026-09-25 · agent005 (Shweta) — sectioning pass (item 20), batch 2/4 — CLEAN
- shireen-dargan: .curtain.left/.right deleted — positioning/animation now via
  .hero-stage>.curtain:nth-of-type(1/2) (§2 pseudo-classes over class proliferation);
  curtain-rise verified computationally (risen ±124.8px, h1 visible).
- megha-psych hero id=intro; udayan-mental-health +ids intro/conditions/approach;
  dr-megha +ids intro/areas/what-to-expect. 4/4 audit-clean, 20/20 gates.
2026-09-25 · agent005 (Shweta) — sectioning pass (directive item 20), batch 1/4
- scripts/section-audit.mjs: read-only idempotent judge (Tony Alicea §1 + §4.6) —
  [S] sections need ids, [D] div-as-thematic-block, [C] appearance classes, [L] @layer.
- tests/section-gates.mjs: per-batch browser battery (errors/overflow 320-390-1440/
  NN_CONTACT dormant/booking hrefs byte-identical/section ids) — default all 23.
- Batch 1 CLEAN (20/20 gates): aprajita-khanna +5 semantic ids (ages, progress,
  clinic, outcomes, book — collision-checked against view-* hash routes);
  arati/surabhi/nimesh heroes id="intro"; arati .centered folded into .hero
  (flex column already centers children). @layer pass deferred to batch 4.
2026-09-25 · agent005 (Shweta) — test-contact layer (directive item 23) — DONE
- Fleet-wide (23 sites): marked NN-CONTACT block before </body>, stamped from
  roster/contact-test.json by `deno task contact` (deploy re-stamps). OFF
  (default) = dormant, hrefs byte-identical; ON = every booking channel →
  test contacts (+91 92361 80780 / dwikaljit@gmail.com), incl. the 13 sites
  composing wa.me links via window.open. E2E: tests/contact.e2e.mjs — 19/19
  (byte-identity OFF, 100/100 links rewritten ON, idempotency, restore).
- Pre-existing debt found by the new 320/390/1440 sweep + fixed (verified):
  · anjali-gupta, aprajita-khanna, vineeta-motiani — duplicate top-level
    matchMedia listener registrations killed ALL script below them (drawer,
    router, booking compose) in Chrome 152; now one guarded registration each
    (addEventListener→addListener fallback, try/catch, progressive-enhancement
    semantics). Proven pre-existing at HEAD before any of my edits.
  · neha-nakra — hero-stamp entrance scaled 1.6→1, ballooning its bbox past
    the viewport mid-animation (overflow at 320 AND 390); now .6→1 (stamps
    land, they don't balloon).
  · deepak-nandvanshi, preeti-upadhyaya — header flex-wrap patch gated at
    max-width:370px, missing 390/375 entirely; now 420px.


## QUEUE
NEW: the-dental-studio — DONE (full-craft; dental clinic, mist/teal/seafoam, Fraunces+Figtree)
NEW: udayan-mental-health — DONE (full-craft; psychiatry, ground/leaf, Source Serif+Schibsted Grotesk)
## QUEUE
NEW: dr-ranjan-upadhyay — DONE (full-craft; dermatologist, ice/deep-blue, Cardo+Fira Sans)
NEW: movement-pilates — DONE (full-craft; pilates studio, bone/cocoa/sage, Lora+Work Sans)
## QUEUE
NEW: the-dental-studio — DONE (full-craft; dental clinic, mist/teal/seafoam, Fraunces+Figtree)
NEW: udayan-mental-health — DONE (full-craft; psychiatry, ground/leaf, Source Serif+Schibsted Grotesk)
## QUEUE
25c: grace-by-priyanka — DONE (full-craft, identity confirmed via IG link: Priyanka Diwaker, Delhi/Kanpur MUA, 5.0-rated — "grace notes": porcelain/mauve/sage, Newsreader+Hanken Grotesk, arch portrait figure)
25b: magic-dust-by-anukriti — DONE (full-craft, identity confirmed: Anukriti Sachdeva, 7+ yrs, 500+ brides, Rent It Studio Delhi, travels globally, Nov-Dec 26 filling/2027 open — "noir atelier + drift dust": noir/champagne/rose, Playfair+Albert Sans) (instagram CSV, leads 25-100 — 1-24 exist as generator previews)
Hand-craft these next (lead #: name — niche — city):
25: soulful-yoga-with-s — DONE — "dawn sanctuary": night-indigo/saffron/dusk-lilac, Cormorant+Karla, practices+retreat-waitlist (research: @soul.ful.yoga RYT200+, energy healing, Bangalore)
26: Interiors by Akriti — DEFERRED — web research found no confirmed match (Aakriti Studio Vasant Kunj already has aakriti.studio; Akriti Interior Lajpat Nagar on Justdial). Needs lead's own IG link from withInstagramLeads.csv to confirm identity before building. DO NOT build unverified.
27: bombay-bake-house — DONE + QA (320px clean) — "midnight chocolatier": black-cocoa/gold, Marcellus+Jost, CQ menu grid, 5.0/49 JustDial trust band (research-confirmed: 100% eggless, Khar West, @bombaybakehouse)
28: glow-by-shweta — DONE (identity confirmed @glow.byshweta — Shweta, MUA+hairstylist Delhi/Noida, early-career) — "first light": peach dawn/terra, Yeseva One+Sora, founding-client honesty angle — no confirmed match ('Blush & Glow By Shweta' is Mehrauli; several Shweta MUAs Delhi NCR — needs lead's own IG link to disambiguate. DO NOT build unverified.)
29: healthy-bites-noida — DEFERRED — name matches healthy-food restaurants, not the lead.
== RESEARCH PROTOCOL FIX (apply to every lead from here) ==
The withInstagramLeads.csv has an 'Instagram Link' column per lead. ALWAYS:
 1. Read the lead's IG Link from the CSV (source of identity).
 2. Verify the handle/profile matches the lead (fetch or search the exact handle).
 3. Only then enrich with name/city searches (listings, reviews, menu, fees).
Never build from a name-search guess. Deferral is always acceptable.
26: Dietitian Aanchal — Nutritionist
27: designs-by-sanvi — DONE (full-craft, identity confirmed: Designs by Sanvi Gurgaon, est 2012, Somya Madan & Gaurav Kundra, 700+ projects, 5.0/245 JustDial + 4.8 Magicbricks, Trump Tower project, modular factory) — "the portfolio house": travertine/espresso/brass, Rosarivo+Schibsted Grotesk, editorial verticals i-iv
28: paimaish-interior — SKIP BUILD — has paimaish.in (Space Creattors Heights, Sector 59 Gurgaon) -> platform pitch: budget-friendly positioning, refresh angle
29: glitzy-makeover-nehah — DEFERRED — name search finds a Bareilly academy (Rachna Mishra), not our lead; needs her own IG link to confirm
30: the-burrow-interior — SKIP BUILD — has theburrowinterior.com (led by Advit; turnkey + 3D viz) -> platform pitch
31: Bhavya Makeovers — MUA
32: fit-with-nikita — DONE (full-craft, identity confirmed @fitwithnikita_ FWN Health & Wellbeing — anti-quick-fix, lasting habits) — "habit ledger": clay/forest/terra, Zilla Slab+Mulish, quick-fix-vs-FWN contrast
33: Chef Aditi Bakes — Artisan Baker
34: Interior Story — Designer
35: Dr. Megha — Counselor
36: The Sugar Palette — Custom Baker
37: Makeup by Ritika — MUA
38: Luxe Spaces India — Interior Designer
39: Nutrition with Neha — Dietitian
40: The Cake Boutique — Home Baker
(remaining IG leads + warm-CSV leads continue after these; read
 withInstagramLeads.csv rows 41+ and warm_highPriorityWhatsapp.csv for more)

## DONE (curated, hand-crafted)
- makeup-by-priya-sharma: "bridal ledger" ivory/maroon/marigold, Fraunces+Archivo
- the-home-cake-studio: "order-first bakery" cocoa/raspberry, DM Serif+Manrope
- ask-your-diet: "clinical protocol" sage/paper, Lora+Inter

## RULES (do not drift)
- Semantic HTML (header/main/section/figure/dl), div only for layout hooks
- Embedded <style> with @layer base/layout; system light-dark via
  prefers-color-scheme + [data-theme] overrides; color-scheme set
- Mobile-first; no fixed widths; min-height hero; WhatsApp deep link
- Honest demo footer; monogram portrait slot with "photography before going live"
- Distinct: palette + type + layout + copy voice + section ORDER must differ
  from every previous site. Log the concept here BEFORE writing.
- After each site: check syntax (node --check n/a for html — verify tags balanced
  via quick grep), overflow test occasionally, update ledger, git commit batch
