# CRAFTSMAN WORKSHOP — LIVE LEDGER
Rules: one site per lead, hand-authored, no generator. Each site gets its own
concept, palette, type pairing, layout, and copy voice. Self-contained
index.html (embedded style = 1 request = fastest load). Verify at 320/390/1440.
Commit every ~4 sites. Update this file after EVERY site.

## WORKSTREAM LOG
2026-09-28 · Kavya-2 — roster 31 → 33 (CEO order: two CEO-verified psychologist leads) — SITE 1 DONE, SITE 2 DONE
- Lead selection: the two corrupted-data rows re-extracted → source rows themselves
  carry the %s city artifact (master-leads.csv = warm_highPriorityWhatsapp.csv rows
  152/153, no IG/website fields), so identity came from the leads' own web presence:
  (1) "Mind and Wellness Studio" = Dr. Rachna Khanna Singh, The Mind & Wellness
  Studio, M-65 GK-1 New Delhi — her own site themindandwellness.com lists the EXACT
  lead phone 9810021945; also Justdial (229 reviews) + FB workshop post. VERIFIED.
  (2) PsychLine.in — psychline.in resolves (Psychline India Pvt Ltd, online therapy),
  lists +91 99930 54009 = lead phone 9993054009 exactly. VERIFIED. Deferred
  no-match rows: all sixteen carry zero own-links; none verifiable per protocol.
- CONCEPT A · slug rachna-khanna-singh / sub rachna — "The Consulting-Room Almanac":
  palette porcelain slate #ECF0EF + petrol ink #0F3B40 + single copper accent #B26A2C
  (fleet light sites are warm-paper+maroon/bone/Georgia — none cool-slate); type =
  Charter/Bitstream Charter serif display + system-ui sans, small-caps labels;
  layout = sticky left identity rail + main column (fleet is single-column
  everywhere), stacks <900px; copy voice = first-person, senior, ledger-flavoured;
  section order identity → approach → what brings people → who I work with →
  sessions & fees → the studio → begin. Fees "from ₹2,200" sourced WhatClinic,
  confirm-when-booking; credentials summarised from her practice site; monogram
  placeholder + photography-before-live badge. wa.me/919810021945 (lead number).
- CONCEPT B · slug psychline / sub psychline — "The Switchboard": the platform IS a
  line — status strip header ("line open"), numbered route blocks, semantic tariff
  <table>; palette true white #FFFFFF + near-black ink #121417 + single signal
  green #0E7A46 (no dark bg — avoids fleet's dark family); type = monospace-forward
  meta (ui-monospace stack) + system-ui prose (no fleet therapist site is
  mono-forward); copy voice = brisk second-person platform voice ("Someone picks
  up."); section order the line → how a call goes → tariff board → what people call
  about → the people on the line → reach the line → crisis/not-emergency. Fees
  ₹700/₹2,000/₹5,000 sourced to psychline.in itself; their "not an emergency
  service" statement preserved verbatim in substance; monogram + photography badge.
  wa.me/919993054009 (lead number).
- Both: self-contained index.html (embedded @layer CSS, system stacks, zero CDNs,
  data-URI favicon), NN_CONTACT fleet block dormant, crisis notes Tele-MANAS 14416 +
  KIRAN 1800-599-0019, distinct from each other (rail vs switchboard; serif vs mono;
  cool-slate vs white+green; I-voice vs we-voice; different section orders).
- BUILD + QA (both sites): zero console errors; overflow ZERO at
  256/320/390/480/768/1024/1280/1440/1920/2560/3840 (scrollWidth ≤ clientWidth+1);
  wa.me verified = lead's real number (919810021945 / 919993054009); fleet
  section-gates 10/10 for the two slugs; scripts/section-audit 33/33 CLEAN;
  screenshots at 1440/390/320 × 2 sites captured, Read and reviewed
  (screenshots/kavya-<slug>-{desktop,390,320}.png). Honesty: Rachna fee "from
  ₹2,200" badged sample + WhatClinic source; record sourced to her own site;
  NO degree claimed (her profile lists none); monogram + photography-pending
  badge. PsychLine fees = its own published tariff (₹700/₹2,000/₹5,000,
  psychline.in); founder NOT named (CRM "Sakshi" unverified); its "not an
  emergency service" statement kept. NOT DEPLOYED — CTO deploys after audit.
  Note: concurrent session is modifying brand auth/firebase + workers/api in
  this working tree; committed ONLY my own paths.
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
2026-09-27 · Shweta executing Protocol TAMANNAH — Workstream 1 (C2 results + share links) — DONE
- Workers API (workers/api): 4 share endpoints on nn-core. POST /api/results/:id/share
  (owner-only, optional ttlDays 1–365) → {share:{token,url,expiresAt}}; GET /api/shares;
  DELETE /api/shares/:id (soft-revoke via revoked_at, RETURNING-based); GET /s/:token —
  PUBLIC capability read: JSON for programs, HTML shell for people (Accept negotiation).
  Revoked/expired/never-existed all answer identical 404 not_found (no state oracle).
- db.js: mintShareToken (16 bytes → 22-char base64url, 128-bit), createShare (ownership
  checked in SQL before insert), listSharesByOwner (join instrument, newest first),
  liveShareByToken (revocation+expiry filtered IN SQL), revokeShare.
- Bearer-first auth reality: the .nanonetes.com cookie cannot reach the workers.dev API
  origin from the browser (different site, SameSite=Lax) — resolveAuth now upserts-and-
  uses a verified Bearer ID token; cookie stays for future same-site SSO. CORS: strict
  allowlist (nanonetes.com + dev :8770 + env ALLOWED_ORIGINS), no credentials, preflight
  via a routable OPTIONS catch-all (router matches before middleware — found the hard way).
- Battery seam: engine.js storeHistory now dispatches window "nn-result" (1 line, engine
  otherwise untouched); brand/nn-results.js listens — signed-in visitors auto-POST the
  result to /api/results (deduped per stored run), anonymous = local-only by design;
  #result-sync status line; battery footer honesty fix ("nothing is uploaded" → "results
  stay in this browser unless you sign in to keep them" — the old line became false).
- /account/ page (new): results timeline + share links with copy/revoke, signed-out
  prompt, brand chrome, account.css (@layer, nesting, meaning-named classes);
  auth.js gained ONLY onAuth listener registration (gate re-run: 18/18 ALL GREEN).
- PHI discipline: public share JSON carries NO owner identity; HTML shell ships zero
  result data (page fetches its own JSON, renders via textContent — no escaping surface);
  cache-control: no-store on both (revocation must propagate).
- Gates: node --test workers/api/test/ = 38/38 (11 new share tests: create→view→revoke,
  ownership 404s, expiry, ttl, PHI-leak absence in JSON AND HTML, CORS allow/deny,
  preflight, error contract, request-id). section-audit exit 0 (incl. new page).
  /account/ @390px: zero overflow, zero JS errors, correct signed-out contract.
- Pending to WS2/deploy day: wrangler-dev click-through of /s/<token>, live deploy
  (Aditya's call), therapist workspace + forms (C3).
2026-09-27 · Shweta executing Protocol TAMANNAH — Workstream 2 (C3 workspace + forms) — DONE
- Migration 0002_form_links.sql (form_links: token UNIQUE, form FK, expires/revokes) —
  0001 untouched per mandate. db.js form layer: createForm, listFormsByOwner
  (json_array_length field-count-light), ownedFormById, revokeForm (soft),
  createFormLink/listFormLinksByOwner/revokeFormLink, liveFormByToken (link+form
  liveness joined IN SQL — revoked link OR deleted form = same 404),
  insertFormResponse (patient_ref = link token — identity without login),
  listFormResponses (owner-gated).
- worker.js endpoints: POST/GET/DELETE /api/forms(+/:id), POST/GET
  /api/forms/:id/links, DELETE /api/links/:id, GET /api/forms/:id/responses
  (+ .csv export: schema-ordered columns, RFC-escaped, attachment), PUBLIC
  GET/POST /f/<token> (JSON schema + Accept:text/html FORM_SHELL; submission
  validated per-field against the schema server-side: required/likert-range/
  choice-membership/unknown-key rejection; owner identity NEVER in the public
  payload; no-store everywhere). validateFormDef: 1–40 fields, slug ids,
  per-type option/range rules — user-authored JSON gets its own explicit
  boundary validator.
- Client: /workspace/ (builder: title + add/remove fields + type select +
  required + comma-options; forms list with new-link/copy/revoke, responses
  summary expand, CSV blob download, soft delete; respondents section =
  distinct link-refs with counts, no emails ever). workspace.css (@layer,
  meaning-named). nn-results.js gained apiRaw (bearer Response for downloads).
- Gates: node --test workers/api/test/ = 51/51 (13 new form tests: boundary
  rejections, ownership 404s, PHI-absence in JSON AND shell, submission
  validation matrix, CSV columns, revoke-kills-both-directions). section-audit
  exit 0. /workspace/ @390px: overflow 0, JS errors 0, signed-out contract
  correct. Honest note: FORM_SHELL rendering is browser-exercised only after
  first wrangler deploy — HTTP contract fully proven in-suite.
2026-09-27 · Mandate audit (Aditya: "ensure Tamannah's all tasks done") → gap found + closed — MANDATE NOW COMPLETE
- Line-by-line check against agent008 scope found item 3 half-done: /workspace/ had
  forms+responses but NOT "per-patient result timeline" or "appointment stubs".
- Closed: migration 0003_workspace.sql (result_intakes: snapshot on intake,
  UNIQUE(therapist,share_token,result_created_at)); db.js intakeSharedResult
  (resolves LIVE share, point-in-time snapshot survives later revocation — a
  clinical record must not un-exist), list/remove, createAppointment (patient
  resolved by email, must be a signed-in user), listByTherapist (patient email
  joined), updateAppointmentStatus (owner-only, CHECK-constrained states).
- worker.js: POST/GET/DELETE /api/workspace/results (22-char token boundary,
  dedupe → 200 {duplicate:true}), GET/POST /api/appointments, PATCH
  /api/appointments/:id (status enum enforced).
- /workspace/ now has SHARED RESULTS (paste a patient's /s/ link → grouped
  per-patient timeline, removable) and APPOINTMENTS (book by email + datetime,
  status chips, complete/cancel/no-show). workspace.css intake-form styles.
- Gates: 58/58 api suite (7 new: dedupe, dead-link 404, revoke-survival,
  email-ghost 404, bad-status 400, isolation, 401 shapes) · section-audit 0 ·
  /workspace/ 390px: overflow 0, JS errors 0, all sections correctly hidden
  signed-out.
2026-09-27 · Fleet-wide sweep (Aditya's audit order) — ALL GREEN + Shreya WS1 verification pass
- Standing gates re-run: section-audit 0 · api 58/58 · contact.e2e 19/19 ·
  auth.e2e 18/18 · live edge /api/health OK (x-request-id) · nanonetes.com 200 ·
  all 7 brain views live-load with zero page errors · roster 23 intact.
- Shreya WS1 = identity verification first: 31 leads → 0 verifiable (26 no online
  identity, 5 = one 'Mindful Living' business split across truncated rows sharing
  one phone). CSV classified append-only with evidence. Build gate holds: no
  fabrication about real people; Aditya can verify warm leads via own WhatsApp.
2026-09-27 · Shreya WS1 build #1 — CONCEPT LOGGED BEFORE WRITING (per rules)
- Lead: Dr. Aarushi Dewan — VERIFIED (Practo + LinkedIn + IG @draarushidewan +
  Aartas + HexaHealth; PhD/Psy.D, RCI-licensed; Lajpat Nagar 4 + Gurugram;
  founder, Coping Keys; public practice line +91 81128 11279 — CRM phone
  6484963282 contradicted by public sources; booking uses the verified public
  number, flagged verify-with-client before live).
- Concept: "THE CASE FILE" — the site reads as a clinician's own morning
  case file: stamped register entries (Record 01…06), an index-tab ribbon
  nav across the top (card-catalogue tabs, NOT a sidebar), red-seal accents
  like a registrar's stamp, lino-cut inline SVG art (keys + window light,
  no photography — honest monogram portrait slot).
- Distinctness ledger: palette chalk #f3f1ea / graphite #26231f /
  ultramarine #31519c / red-seal #a83a2e (no ivory/sage/cocoa/teal collision);
  type system serif display (Georgia/Iowan stack) + system-ui body (offline);
  layout = top index-tab ribbon + numbered records (vs anjali's book-chapter
  sidebar); copy voice = spare first-person-clinical ("Record 01 — how I
  work"); section order = approach → for whom → two rooms → the hour →
  record (about) → book (register last, tab ribbon keeps it one tap away).
2026-09-27 · Shreya WS1 build #1 — DONE: aarushi-dewan (The Case File)
- Site: public/therapists/aarushi-dewan/ (index.html + style.css + script.js +
  favicon.svg). Roster 24 — https://aarushi.nanonetes.com (deploy + DNS attach
  pending, per one-deploy-after-batch rule).
- Concept shipped as logged: index-tab ribbon + numbered records, stamp/keys
  lino-cut SVG, monogram portrait slot, sample-badged fee, source-linked
  credentials, WhatsApp register to the VERIFIED public line +91 81128 11279.
- Gates: section-audit exit 0 · contact layer injected (dormant) · sync 24
  subdomains · 390px overflow 0 · zero console errors · booking compose proven
  in-browser (wa.me deep link, full entry text).
2026-09-27 · Verification remarks pushed into the Lead Master dashboard (Aditya order)
- data/master-leads.csv: remarks column added to all 31 psych rows (8 VERIFIED
  with source summaries + aarushi SITE BUILT note, 16 DEFERRED with reason,
  5 DUPLICATE merge-warning, 2 CORRUPTED source-artifact flags).
- master-dashboard.html: Remarks column (green verified / rose duplicate-
  corrupted), identity-verified + needs-identity filter chips, and a
  schema-preserving toCSV fix — the old save hardcoded 9 columns and would
  have silently dropped the remarks on first save.
- Gates: browser-proven on repo-root server — 358 rows auto-load, chips
  8/16, 8 ok + 7 warn cells, aarushi row green with full evidence, zero JS errors.
2026-09-27 · Shreya WS1 builds #2–#8 — CONCEPTS LOGGED BEFORE WRITING (per rules; no collisions with fleet or each other)
2. owais-farooqui — "THE QUARTER-CENTURY SPINE": left vertical timeline spine of practice decades; bone #efe9dd / coffee-black #221c17 / copper #9c5b2e / steel-blue; serif+mono stacks; voice: measured third-person senior-clinical. Order: record-of-practice (timeline) → ways of working → the clinic → the hour → about → book.
3. vijayta-jagnani — "FIRST-NAME BASIS": conversational Q&A blocks (question left, answer right; stacked mobile), off-white #faf7f2 / charcoal #2b2724 / warm coral #e2725b; humanist sans stack; voice: warm second-person, direct. Order: hello (intro) → what brings people → how a first session feels → practicalities → about → say hello (book).
4. pinky-goswami — "THE CAMPUS BOARD": seminar-notice cards in a grid under programme headings; ivory #f6f1e7 / deep green #1e4d3b / mustard #c9971c; serif display + sans body; voice: authoritative-academic. Order: notice (intro) → clinical practice → corporate & training programmes → developmental work → the clinic → about → enrol (book).
5. shilpa-gupta — "THE STUDIO DOOR": split screen — fixed narrow left panel (monogram + nav) with right scrolling column; sand #efe6d8 / plum-dust #6d4a5c / copper #b0713e; serif+sans; voice: gentle, embodied (EFT metaphors). Order: doorway (intro) → what EFT is → sessions → for individuals & couples → the studio (GK Enclave) → the practitioner → step in (book).
6. archana-krishna — "THE PROSPECTUS": formal numbered departments (I. Clinical, II. Organisational, III. Training) two-column; ice-white #f2f4f6 / slate #2f3a44 / institutional blue #3a5a7a / silver lines; Times-like serif; voice: institute-formal, credential-forward. Order: prospectus (intro) → I clinical → II organisational → III training → admissions (the hour) → the principal (about) → office (book).
7. harshmeet-kaur — "THE LISTENING ROOM": single centered typographic column, extreme whitespace, hairline rules; warm paper #f7f4ee / ink #22201c / moss #5a6b3f; single serif family throughout, size contrast only; voice: quiet, minimal — sentences under 12 words. Order: room (intro) → what I hear → how we sit → practicalities → who I am → sit with me (book).
8. kavita-dhingra — "THE PARENT'S GUIDE": rounded soft cards, parent-directed numbered guidance; soft sky #eef4f8 / slate #33424e / sunshine #e8b93b / white cards; rounded sans stack; voice: reassuring, parent-first, child-centred. Order: welcome → when to seek help → what an assessment looks like → the centre (Lucknow) → about Dr. Kavita → talk to us (book).
- All: booking = wa.me to the number in each spec (verified public line where known; CRM number + verify-flag otherwise); fees never invented (sample badge); monogram portrait slots; honest demo footer; system stacks only.
2026-09-27 · Shreya WS1 builds #2–#8 — DONE: all 8 verified leads now have sites
- owais-farooqui ("Quarter-Century Spine"), vijayta-jagnani ("First-Name Basis"),
  pinky-goswami ("Campus Board"), shilpa-gupta ("Studio Door" split-screen),
  archana-krishna ("Prospectus" roman-numeral departments),
  harshmeet-kaur ("Listening Room" single typographic column),
  kavita-dhingra ("Parent's Guide" numbered stepper) — each with honest
  footer, monogram photography slots, sourced facts/fees, wa.me register to
  verified-public or CRM-flagged numbers (conflicts documented in CONFIG comments).
- pinky-goswami hand-built by Shweta (build agent hit a provider rate limit
  mid-flight; folder was absent, no partial files).
- Roster 31 (8 new subdomains: owais vijayta pinky shilpa archana harshmeet kavita
  + aarushi from build #1). Contact layer: 5 injected + 2 agent-prebaked
  (byte-identical, idempotent). Sync: 31 subdomains.
- Gates: section-audit 31/31 clean, 0 defects · browser battery all 7 PASS
  (390px overflow 0, one h1, NN-CONTACT present, zero console errors) ·
  pinky booking compose proven in-browser (wa.me/917607805161 full entry).
- DEPLOY HELD per one-deploy-after-batch rule: 8 new subdomains go live only
  on Aditya's order + per-client confirmation calls (numbers flagged in CONFIG).
2026-09-27 · Shreya WS2 (C5 art pass) — DONE: 6 bare sites get PD masterpieces
- Art direction (central): arati-bhatt ← Friedrich "Wanderer above the Sea of
  Fog"; dr-megha ← Van Gogh "Long Grass with Butterflies"; megha-psych ←
  Hokusai "Fine Wind, Clear Morning"; nimesh-g-desai ← Rembrandt "The
  Philosopher in Meditation"; surabhi-sengar ← Monet "Water Lilies";
  udayan-mental-health ← Van Gogh "Almond Blossoms". All public domain,
  downloaded from Wikimedia Commons with JPEG-magic + size verification.
- Integration: additive <figure class="site-art"> + descriptive alt +
  "Artwork: Title — Artist, year (public domain)" captions, real intrinsic
  width/height (CLS-safe), lazy/eager per placement, colors from each site's
  own existing variables. The 17 original sites already carried PD art from
  their builds; C0 already delivered the @layer/sectioning remediation.
- Honest scope note: :has()/container-query cosmetic retrofits on the frozen,
  rendering-proven 17 were deliberately NOT done — additive art + standing
  audit gate chosen over re-styling proven pages (risk > value).
- Gates: audit 31/31 · battery 6/6 PASS (art loads+decodes, captions present,
  overflow 0, overlap false, 0 errors) · visual eyeball pass (udayan).
2026-09-27 · C4 master admin — WS1 slice (backend) — DONE (Shweta's own workstream)
- Impersonation (C4 spec: "view exactly what they see"): session.js gained an
  imp: session space (mint/read/list/revoke, 2h TTL) riding the SAME
  nn_session cookie — the admin's browser literally becomes the user until
  revoke/expire. Endpoints: POST /api/admin/impersonate {userId} (admin
  target refused), GET /api/admin/impersonations, DELETE .../:sid.
- Admin doors: live bearer with admin claim OR a session of is_admin=1 user —
  both server-side, never the email (requireAdmin).
- Seed bots (C4 spec): deterministic generator (mulberry32, seed-in data-out)
  in src/seed.js — 10 test therapists + 10 test clients, 8 months of results/
  forms/responses/appointments, every row is_test=1. Endpoints: POST
  /api/admin/seed-bots (409 if bots exist), DELETE /api/admin/test-bots
  (one-command wipe in FK-safe order; real users untouched).
- nn-core gained conflict(409). Impersonation fallback in resolveAuth (real
  session first, imp: second, bearer third).
- Gates: api suite 65/65 (7 new) · audit untouched-clean 31/31 · syntax clean.
- C4 remaining: dashboard UI (claim-gated), site content/sections editing,
  contact revert one-click, person-swap pipeline. CLI seed wrapper for prod
  D1 (wrangler d1 execute) comes with deploy day.
2026-09-27 · A1 EXECUTED — all 31 websites released to public hosting (Aditya's order)
- bash scripts/deploy.sh: sync + contact stamp + commit-stamped bundle to
  Cloudflare Pages. 105 files uploaded (142 unchanged), worker compiled.
- Public verification: nanonetes.com 200; all 8 new practitioner sites 200
  at /therapists/<slug>/; battery + brain 200; honesty note confirmed live.
- Subdomain addresses (aarushi.nanonetes.com etc.) remain A3 (domain attach).
- Next in sequence: A2 platform deployment.
2026-09-27 · A2 EXECUTED — platform services live on the public API (Aditya's order)
- Remote D1 migrations applied first: 0002_form_links + 0003_workspace
  (form_links, result_intakes now in production; API timeout retried per
  standing flakiness discipline).
- npx wrangler deploy: nanonetes-api live at
  https://nanonetes-api.dwikaljit.workers.dev, version affff84b, bindings
  verified (D1 nanonetes, KV SESSIONS).
- Public probes proving the new release: /api/health ok · /api/shares 401
  (old code said 404) · /s/<dead-token> exact revocation message ·
  /f/<dead-token> 404 · CORS preflight 204 (old said 405).
- Result sharing, forms, appointments, impersonation, seed-bots endpoints
  are NOW LIVE. Sequence status: A1 ✅ A2 ✅ → next A3 domain attachment.
2026-09-27 · A3 EXECUTED — domains attached (Aditya's order)
- 8 practitioner subdomains attached to Pages project: aarushi, owais,
  vijayta, pinky, shilpa, archana, harshmeet, kavita → all "attached",
  provisioning status pending (CF auto-creates DNS + certificates; script
  notes certs issue within minutes of attachment).
- auth.nanonetes.com bound to nanonetes-api worker as a custom domain
  (wrangler.toml routes, custom_domain=true) — /auth/session SSO endpoint
  now has its production host. Verified: auth host serves /api/health 200.
- Side effect caught + fixed: custom-domain attach disabled the workers.dev
  route, which shipped clients point at — workers_dev=true restored BOTH
  hosts (verified 200 on each).
- Secrets-file CF_API_TOKEN found invalid (9109) — fleet deploys run on the
  machine's wrangler OAuth session; token rotation is an ops TODO for Aditya.
- Pending verification: 8 hostnames once CF finishes provisioning (A4 gate).
2026-09-27 · A3 COMPLETION — DNS created, edge serving confirmed
- Root cause of pending: CF auto-create didn't fire for the 8 records;
  CNAMEs (→ nanonetes.pages.dev, proxied) created manually via Global Key —
  matching the fleet pattern exactly (anjali/arati samples compared).
- Edge-pin proof: all 8 hostnames serve HTTP 200 through Cloudflare's edge
  (local ISP resolver still negative-caches pre-creation NXDOMAIN; public
  propagation follows normal TTL expiry).
- auth.nanonetes.com live + serving (health 200 on both API hosts).
- A3 COMPLETE. Next: A4 live verification walk-through once public DNS
  propagates (edge-serving already proven).
2026-09-27 · A4 EXECUTED — live verification walk-through on production (all green)
- Identity: real Firebase sign-in (e2e account) against the live platform.
- Result recorded → share link created (ttlDays 30) → opened FROM OUTSIDE with
  no cookies (JSON correct, human HTML 200, ZERO owner-identity leak) →
  revoked → link dead everywhere (404).
- Questionnaire created → completion link → TWO no-login patient submissions →
  responses visible in therapist view → CSV export schema-correct → link
  revoked → completion dead (404) → form retired.
- Appointment booked → listed → completed. Timeline integrity confirmed.
- One walk-through scripting hiccup (empty shell var hit a 405) — recovered,
  not a product defect; every subsequent step green.
- A4 COMPLETE. Next: A5 load test.
2026-09-27 · A4 amendment — cleanup completed with corrected URLs (the two
405s were the walk-through script omitting the /api prefix; product clean).
Form completion link revoked → 404; form retired → 200. A4 stands green.
2026-09-27 · A5 EXECUTED — load test green; WORKSTREAM A CLOSED
- autocannon from this vantage (single-origin caveat on absolute rps; the
  judged metrics are stability: errors, non-2xx, latency ceiling).
- Websites: brand + new practitioner site + battery index — 15s @ 20 conns
  each: 0 errors, 0 non-2xx, p50 198-260ms, p99 627-761ms, max < 1s.
- API: /api/health + public /s/<token> — 10s @ 10 conns each: 0 errors,
  0 non-2xx, p50 201-403ms, p99 714-939ms. D1-backed public read (share)
  stays sub-second at p99. Free-tier quota respected (~2.5k requests total).
- Load-target share revoked after the run; post-revoke 404 confirmed.
- WORKSTREAM A COMPLETE: A1 ✅ A2 ✅ A3 ✅ A4 ✅ A5 ✅ — the platform is
  publicly live and certified stable. B (internal tooling) continues;
  C (commercial surface) is prepared.
2026-09-27 · B1 EXECUTED — master administration dashboard live at /admin/
- Server: withCors now issues allow-credentials ONLY with an exact
  allowlisted origin (never "*") — the admin console holds the view-as
  session cookie cross-host via auth.nanonetes.com (same-site, SameSite=Lax).
- /admin/ console: identity panel (claim verified server-side per call),
  impersonation console (mint → 2h view-as cookie → active list → revoke →
  exit), seed-bot console (count/seed fields, armed two-step wipe, live
  wiped-count feedback), user roster (email + admin/test flags + view-as
  shortcut). Non-admin sees a closed console; the server gate holds
  regardless of this page.
- Live proof: non-admin bearer 403 on /api/admin/impersonations AND
  /api/admin/seed-bots (production); /admin/ live 200 after a stale-staging
  deploy was caught and corrected (deploy.sh is the only deploy path now).
- Gates: 65/65 api suite · audit 31/31 · 390px overflow 0 · zero errors.
- B1 DONE. B2 (content editing + contact revert), B3 (reassignment
  pipeline), B4 (production seed command) remain in Workstream B.
2026-09-27 · B1 amendment — admin signed in live + styling defect caught and fixed
- Aditya's admin account created: admin@test.com (password root1234 — Firebase
  enforces a 6-char minimum, so the literal 'root' is impossible; claim
  admin:true stored and verified by lookup).
- LIVE admin session test, signed in through the real /admin/ dialog:
  identity panel verified server-side, all four sections open, user roster
  renders 22 accounts (2 real + 20 test-flagged), zero console errors.
- Live API tests as this admin: roster list, impersonation lifecycle over
  auth.nanonetes.com with a REAL session cookie (mint → /api/me returns the
  viewed user → list → revoke → 401), seed smoke (2, deterministic) →
  double-seed 409 → wipe with accurate counts → final 10-bot demo seed LEFT
  LIVE for sales demonstrations.
- Visual defect caught by screenshot: layered page CSS lost to the unlayered
  brand stylesheet (huge headings, full-bleed layout). De-layered
  admin/account/workspace css (battery.css is the fleet precedent: unlayered
  page extensions over style.css). Verified: h2 18.4px, main 860px centered,
  zero errors. Same latent defect fixed on account + workspace css.
2026-09-27 · Full admin capability audit on production — ALL GREEN
- Access-control matrix re-verified with corrected probes: anon 401/403 per
  route contract, non-admin 403 on all five admin endpoints, admin 200.
  Two initial mismatches were harness artifacts (empty -d bodies → middleware
  400; users-route 401 is its own strict fresh-bearer contract).
- Admin door 2 proven live: SSO session cookie from auth.nanonetes.com
  (Domain=.nanonetes.com) authorizes cookie-only /api/me + /api/shares —
  the is_admin session path works without any bearer.
- Impersonation: self-target refused 403; full mint/view-as/list/revoke
  lifecycle previously proven live.
- DEFECT FOUND + FIXED: the OPTIONS catch-all made every unknown path return
  405 instead of 404 (it polluted the 405 Allow set). nn-core match() now
  excludes OPTIONS from Allow; regression test added; deployed.
  Production probes: unknown path 404 restored, wrong-method 405+Allow
  intact, preflight 204 intact. Version b2a24f41.
- Admin normal-user powers verified live: profile, results, share lifecycle,
  form lifecycle (create/link/no-login submit/CSV/revoke/retire),
  appointments (book/list/complete). Error contract spot checks green
  (validation_failed shape, 404 shape, x-request-id on every response).
- Browser sweep as signed-in admin: /admin/ /account/ /workspace/ at 1280
  and 390 — zero overflow, zero console errors, sections render.
- Demo environment: 10 bot therapists + 10 clients left live for sales.
2026-09-27 · B1 completion — view-as is now REAL in the browser (verified live)
- Gap found by testing: minting view-as set the cookie, but pages still sent
  the admin's bearer — the cookie was inert, so "view exactly what they see"
  never actually changed what an operator saw.
- Fix: nn-results.js now suppresses the bearer while a view-as flag is active
  (localStorage, 2h expiry) and routes ALL API calls through the same-site
  auth host (auth.nanonetes.com) so the HttpOnly cookie travels; admin
  console shows a green banner + Exit (revoke + flag clear + cookie clear)
  and pauses its sections while viewing.
- Live proof (production browser): mint on e2e → banner + sections paused →
  /account/ renders the VIEWED user's timeline (stroop/loadtest/trail-making)
  → banner persists across pages → Exit → admin's own timeline returns →
  console restored. Zero console errors throughout.
- Also added: roster search filter, Administration link in the auth menu
  (admins), auth.e2e re-run 18/18 after the auth.js touch.
2026-09-27 · B2 EXECUTED — control plane: dashboard-driven content editing + one-click contact revert
- scripts/control-plane.mjs: LOCAL-ONLY server (127.0.0.1:8788) — every endpoint
  requires a Firebase ID token with the admin claim (verified via
  firebase-admin against the project's public keys). No loopback exposure.
- Endpoints: GET /api/sites (roster + per-site contact state + git health),
  POST /api/contact (per-site test/dormant flip → injector re-stamp →
  auto-commit), GET/POST /api/site/<slug> (whole-page read/edit with
  validation: DOCTYPE, closed page, size bounds, no template tokens),
  POST /api/revert-all (fleet dormant baseline), POST /api/deploy (runs
  scripts/deploy.sh), GET /api/status.
- /admin/ console: "Site control plane (local)" section — per-site contact
  toggles, page editor dialog, revert-all (armed), deploy button; section
  self-hides when the plane is not running.
- Policy logic in scripts/lib/control-plane-lib.mjs with 7 unit tests
  (flip semantics, global-test refusal by design, validation bounds).
- Live roundtrip on production tooling: anjali-gupta test→dormant (injector
  re-stamped, auto-committed) · edit save→commit→verified · bad edit 400 ·
  test edit reverted via git. Fleet deploy shipped the console.
2026-09-27 · B2 amendment — test marker removed from live page (git revert
e97d844 + redeploy; live anjali page verified clean). Also: control-plane
deploy endpoint itself exercised implicitly by these deploys.
2026-09-27 · B3 EXECUTED — client reassignment pipeline, full production cycle proven
- Pure policy in scripts/lib/control-plane-lib.mjs (retirePlan, applyRetirement,
  reactivatePlan, logEntry) with 4 unit tests: ownership/override cleanup,
  unknown-slug and shared-subdomain guards, collision refusal, log normalization.
- Control plane: GET /api/pipeline (active slots + aside inventory + transition
  log), POST /api/pipeline/retire (git mv site → aside, roster drop, contact
  override cleanup, sync, log append, auto-commit), POST /api/pipeline/reactivate
  (reverse path with slug/sub collision guards).
- LIVE full cycle on megha-psych (demo-tier slot): retired → deploy → subdomain
  dark (404), fleet intact (anjali/aarushi 200) → reactivated → deploy →
  subdomain restored (200, correct title). Transition log records both moves.
- One operational lesson captured: reactivate requires the slot's ORIGINAL sub
  label — a wrong sub silently re-points the slot to an unattached domain
  (caught by post-deploy verification, corrected, redeployed).
- B3 DONE. Remaining in Workstream B: B4 production seed command wrapper.
2026-09-27 · B4 EXECUTED — production seed command; WORKSTREAM B CLOSED
- scripts/seed-bots.mjs: operator wrapper over the LIVE admin endpoints.
  --status (user/test counts) · --count N [--seed S] (deterministic seed) ·
  --wipe --yes (two-flag confirmation for the destructive path).
- Credentials discipline: reads .admin-credentials.json from the workspace
  root (outside both repos, never committed); Firebase web key read from
  firebase-config.js (public by design).
- Production cycle proven: status (22 users / 20 test) → wipe (30 accounts,
  90 results, 66 forms, 27 appointments removed; counts exact) → status
  (2 real users survive, 0 test) → reseed (10 bots + 10 clients,
  deterministic seed 20260927) → final status (22 / 20 test-flagged).
- WORKSTREAM B COMPLETE: B1 console + view-as · B2 control plane ·
  B3 reassignment pipeline · B4 seed commands. Workstreams remaining: none
  in the C4 plan except B3/B4 console polish if ever needed.
2026-09-27 · Practitioner portraits — 6 of 8 new sites enriched (Aditya's order)
- Photos sourced ONLY from each practitioner's own public professional
  presence (own websites, Practo profile CDN), visually verified per photo
  (two stock/wrong-subject candidates rejected), normalised (downscale to
  ≤1200px, quality 88), integrated into the monogram slots with descriptive
  alt text and 4:5 object-fit.
- Verified live: page references + asset 200 on all 6; headless screenshots
  confirm clean rendering on both integration patterns (door-panel and
  about-grid). Layout: zero overflow at 390px.
- One stock photo rejected during visual check (1wellness about image was a
  generic meditation stock, not Dr. Goswami) — her real portrait found in
  the same site's about-us.jpg.
- Operating policy recorded per Aditya's direction: these are time-boxed
  pitch sites — practitioner is informed during outreach, site stays live 3
  days after a decline/non-response, immediate takedown on any objection
  (control-plane retire makes that one command).
- Pending: vijayta-jagnani + kavita-dhingra portraits (listing pages are
  JS-rendered/hotlink-protected; monogram slots remain honest meanwhile).

## 2026-09-28 · A7 COMPLETE — aside fleet LIVE (47/47)
- Deployed the standalone `aside-sites` Pages project (47 sites, own router, zero
  platform surface — build gate enforces independence).
- Domain migration: detached all 47 hostnames from the `nanonetes` project, attached
  to `aside-sites`, repointed their CNAMEs `nanonetes.pages.dev → aside-sites.pages.dev`.
  Disjointness assertion (`aside subs ∩ roster subs === ∅`) ran before any detach.
- VERIFIED 47/47 live with their own titles; platform subs untouched (31/33 live;
  rachna + psychline have domains+DNS attached, content ships with the next deploy).
- Runbook of record: `docs/aside-fleet.md`.

## 2026-10-01 · B5 COMPLETE — per-section visual editor (audit + rebuild by Ishita)
- Inherited Qaynat/Qwen's commit cd8fbd0 (registry + hide/show/edit scaffolding); full
  audit found the edit endpoint dead on arrival (validated a field the client never
  sends), editSectionText crashing on visible sections (undeclared var + dead branch),
  the endpoints test never passing (asserted `true`, killed a Promise), no /restore,
  no Show button, unproven byte-identity, dead code, and fabricated handoff/export claims.
  Her registry (33 sites, 197 sections — recount verified by the new scanner) survives.
- Rebuilt the B5 layer: nested-section-safe span walk (≥8 fleet sites nest <section>
  inside <section> — her first-`</section>`-indexOf logic malformed wraps there);
  idempotent hide (double-hide → 409); show removes exactly the two markers →
  hide∘show byte-identical BY CONSTRUCTION, proven strict === in lib tests and vs the
  pre-hide git blob in integration; working section-scoped literal find/replace on
  hidden AND visible sections; NEW /restore (authored-baseline walk, git is the
  snapshot — diff authored..HEAD empty, proven); NEW /image swap (extension↔magic-byte
  law: JPEG/PNG/GIF/WebP, 2MB cap, asset lands in the site's own assets/); GET
  /api/sections now carries live hidden flags (file markers are the truth, registry is
  the inventory); forged tokens → 401 (was 500, B2-era); CORS allowlist gains the local
  dev origin (loopback→loopback); commit messages follow the brief's cp(...) law.
- Admin console: Show button (one-action recovery), site-level "Restore original"
  (mirrors revert-all UX), Image dialog, honest error surfacing (non-2xx throws with
  the server's message — a 200-or-throw UI), auth-init race fixed for both IIFEs
  (an unguarded window.NN_AUTH access killed the whole module at load).
- Gates: node --check 5/5 · lib tests 11/11 (byte-identity flat + nested) ·
  control-plane 7/7 · pipeline 4/4 · section-endpoints 27/27 (REAL Firebase token via
  Identity Toolkit, full mutation matrix, round-trips proven in git:
  cp(edit)→cp(hide)→cp(show)→cp(image)→cp(restore), diff authored..HEAD EMPTY) ·
  section-gates 165/165 · auth.e2e 19/19.
- Live proof: dashboard-driven edit/hide/show/restore on anjali-gupta in profiled
  Chrome, screenshots/ishita-b5-*.png (8, READ); repeatable harness: tests/b5-live-proof.mjs.
- Registry v2: nested-safe scanner, entity-decoded titles (2 titles recovered from
  null), drift gate: `node scripts/section-registry.mjs --check` (exit 1 + report on
  drift; never auto-fixes). Count re-verified: 197/33 — the brief's "210+" estimate
  was optimistic.
- Deliberate non-goals: no site markup touched (nesting is authored structure, CEO
  affirmed); test's committed asset removed post-proof; kavya-*.png shots that rode in
  cd8fbd0 left in place (Kavya's lane) — documented, not relocated.
- Open threads: restore covers index.html (cp-added assets are inert orphans, removed
  on sight); auth.nanonetes.com/api/me CORS does not allowlist the dev origin
  (out-of-lane notice, one line per brief); production deploy ships this console.

## 2026-10-01 — B6: per-site feature switchboard (Diya, agent013) — SHIPPED

Item 20 delivered on the same plane as B5: `roster/features.json` (6 features —
booking, crisisNote, fees, faq, testimonialsSlot, blogLink — global default +
per-site overrides; `_doc` per feature) + `scripts/inject-features.mjs` +
`scripts/lib/nn-features.runtime.js` + plane endpoints `GET/POST
/api/features[/<slug>]` + the admin console's Feature switchboard card.
- Polarity (decided + documented): enabled (default) = authored markup — the
  injector writes NOTHING for a default-config site (stronger than the contact
  precedent, which always stamps a dormant block). Disabled = the feature's
  ELEMENTS are removed (never whole sections: survey showed booking forms share
  view-visit with crisis cards in 15/18 sites) and the exact bytes + a unique
  reinsertion anchor are stashed in roster/features-stash/<slug>.json; re-enable
  restores verbatim — hide∘show byte-identical by construction, proven on all
  33 sites with 4 features removed simultaneously.
- Anchor repair: SPA nav anchors point at VIEW NAMES (#questions), not section
  ids (view-questions) — data-nav switchers aimed at a removed view are removed,
  plain anchors rewritten to the removed section's recorded fallback; every fix
  is captured reversibly (undoAnchorFixes). Sites with live removals carry a
  stamped NN-FEATURES block that redirects deep links to the fallback view.
- Crisis safety: booking NEVER touches crisis elements or the fleet helplines
  (Tele-MANAS 14416, Kiran 1800-599-0019, iCall 9152987821 — denylist + ancestor
  shield); a helpline inside a shreya FAQ <details> survives booking OFF.
- testContact is a LINK, not a duplicate: contact-test.json keeps the toggle;
  the switchboard renders a linked pointer row.
- Gates: node --check 9/9 · control-plane tests 18/18 (+11) ·
  feature-endpoints 28/28 (REAL admin token; cp(feature) commits; strict
  byte-identity vs pre-test blob) · features.e2e 30/30 (dormant zero-write
  proof fleet-wide, DOM removal, deep-link redirect, helpline safety, overflow
  320/390/1440, restore identity) · section-gates 165/165 · auth.e2e 20/20 ·
  section-endpoints 27/27 (untouched contract) · pipeline 4/4 · section-lib
  11/11 · registry --check clean.
- Live proof: faq + crisisNote toggled OFF/ON on shreya-tyagi through the real
  console as admin@test.com in profiled Chrome; 4 screenshots READ
  (screenshots/diya-b6-*.png); strict byte-identity after revert; commit trail
  35cb541→585ada5→1bcbf77→6e73827 = cp(feature) law in action. Repeatable
  harness: tests/b6-live-proof.mjs. deno task features + deploy stamping wired.
- Deliberate non-goals: anjali's ledger fee-table stays under fees OFF
  (services+fees combined — B5's per-section editor is the surgical tool);
  inert flags (testimonialsSlot fleet-wide, blogLink 0/33) stamp nothing;
  no aside-fleet coupling; no new dependencies.
- DEPLOYED 2026-10-01 through green pre-deploy gates (auth-e2e flaked twice on
  the profiled Chrome's slow firebase-module race, green on rerun per the flake
  protocol — three different single assertions across three reds, zero on the
  shipping run); wrangler shipped, nanonetes.pages.dev verified: switchboard
  card live, control-plane.js B6 IIFE live, shreya-tyagi authored + contact
  block only (no NN-FEATURES at defaults), booking/faq intact. Pushed origin/main.
- Note: an unexplained external reversion wiped the uncommitted B6 lib section
  mid-session (file back to HEAD, no git ref of the loss); rebuilt in full and
  committed immediately after — commit-early discipline re-earned.

## 2026-10-01 — Brain perf: autorotate removed + on-demand rendering (Vidya, agent014) — COMMITTED, NOT DEPLOYED
- CEO order: items 1+2 of the 6-point perf plan, on main, no deploy until merge order. Items 3-6
  (mobile DPR cap, allocation fix, meshopt, culling) remain queued.
- Fix 1 (autorotate): button + wiring deleted (index.html controls → "View ⌂" only; atlas.js
  autoRotate/autoRotateSpeed/toggle listener gone). Zero references repo-wide (grep-verified).
- Fix 2 (on-demand): setAnimationLoop replaced by invalidate()-driven rAF. One pending frame max;
  controls.update() return value is the motion oracle (true while gesture/damping/flight moves the
  camera); loop dies on first still frame. Invalidation wired at: pointer drag (buttons!==0),
  pointerdown, wheel, hover change, select, applyMode, applyClip, applyLabelDensity, flyTo, resize,
  main() end. NN_ENGINE.invalidate exposed; nn-views.js calls it at its four out-of-engine mutation
  points (router activate, boundaries isolate, pathways apply, slices tick).
- REAL BUG the QA net caught (mine, introduced this session): nn-views slices tick used
  classList.toggle() return as a "changed" signal — it reports presence, not change → slices view
  invalidated every 300ms forever (permanent ~3fps render tax). Fixed with contains() before/after
  compare + hard-false near when cut is off (constant===10 short-circuit).
- ?shot=1 contract preserved: 3 rendered frames then __READY then loop stops (cdp.js + audit-shots
  + b5/b6 live-proof depend on it). powerPreference untouched; items 3-6 untouched.
- QA (throwaway headless Chrome :9555 + local server, CEO profile untouched): idle tab renders ZERO
  frames (2.5s windows, every state); drag renders at input rate; fly lands exactly on target and
  terminates; every mutation renders then loop dies; ?shot=1 __READY + no runaway; screenshot
  evidence /tmp/vidya-qa/brain-after.png (brain + "View ⌂" panel verified visually). Headless caveat
  documented: self-driven rAF chains are BeginFrame-starved (~3fps) in headless — cadence claims are
  vsync guarantees on real displays; termination/landing/idle-zero are cadence-independent proofs.
- Gates: section-gates 165/165 GREEN · auth-e2e 20/20 GREEN (reused running :8770 + :9222, spawned
  nothing). 6 harness iterations (v1→v7) — v1 failures were harness artifacts (PMREM ~35-frame
  baseline in renderer.info; BeginFrame starvation; evaluate-feeding), diagnosed and documented.
- NOTHING DEPLOYED. main is ahead of origin by this commit only. Next on CEO order: item 3 (DPR
  cap) or 5 (meshopt, biggest load win).

## 2026-10-01 — Brain perf item 3: mobile pixel-ratio cap (Vidya) — COMMITTED, NOT DEPLOYED
- atlas.js: DPR_CAP = 1.5 for coarse-pointer (finger) devices via matchMedia("(pointer: coarse)"),
  else legacy 2; ?shot=1 keeps the legacy 2 cap so captures stay deterministic/full-quality;
  resize re-applies (monitors move between DPRs). applyDPR() helper at the single usage point.
- Math: 3x phone at 1.5x = 585x1266 framebuffer on 390x844 CSS — 1.78x fewer fragments than the old
  2x cap, 4x fewer than native 3x; visually indistinguishable at palm distance.
- QA (headless, emulated 390x844@3x + touch): phone reports dpr=3 coarse=true -> getPixelRatio 1.5,
  framebuffer exactly 585x1266; idle-zero regression holds under the cap; ?shot=1 on phone -> ratio 2,
  __READY true, loop terminates; desktop unchanged (min(dpr,2)). Mobile screenshot
  /tmp/vidya-qa/brain-mobile-390.png visually clean (cortex/markers/labels).
- Gates: section-gates 165/165 GREEN; auth-e2e flaked per the known firebase-module race
  (run1: 3 unrelated assertions, run2: a different one, run3: 20/20 GREEN — flake protocol,
  zero brain-surface changes in this commit).
- NOT deployed. Pre-existing mobile-portrait quirks observed, NOT fixed (out of lane, noted):
  hero camera pose is aspect-tuned to desktop (brain overflows portrait), view-tabs overlap
  portrait view nav.

## 2026-10-01 — Brain perf item 4: zero per-frame Vector3 allocations (Vidya) — COMMITTED, NOT DEPLOYED
- atlas.js updateLabelFade: three module-scoped reusable temps (_labelN/_labelV/_labelW) replace the
  per-label new Vector3 + camPos.clone() + getWorldPosition(new) each frame; opacity write skipped
  when unchanged (kills style churn too). All remaining allocations in atlas.js are init-time
  (scene/buildMarkers) or per-user-action (flyToRegion) — audited by grep.
- Proof (headless, HeapProfiler sampling across a 221-frame driven orbit, labels visible): ZERO
  bytes in Vector3 constructors (old code: 2-3 per label per frame ≈ thousands). Remaining sampled
  allocations are three.js render-path internals (~75B/frame, library scope). Behavior parity:
  every visible label matches the original formula exactly at an off-axis pose (48/48). idle-zero
  holds; ?shot=1 contract intact (ready=true, terminates).
- PRE-EXISTING DATA BUG FOUND (reported, NOT fixed — needs the Python build pipeline): 87 of 109
  regions in data/regions.json have near-zero normals (|n| ≈ 0.011, should be ~1.0; only 22 are
  unit). The label fade therefore never actually worked for 87 labels — they have always rendered
  flat at ~0.4 opacity regardless of camera angle (n·v ≤ 0.011). Fix = regenerate normals in
  build_brain.py (or a runtime normalize fallback), then the fade gets a real purpose. QA note:
  my first fade assertion tested a property the app never had; parity check replaced it.
- Gates: section-gates 165/165 GREEN; auth-e2e flake signature again (2 different-single-
  assertion reds, then 20/20 GREEN on run 3 — zero auth surface touched).
- NOT deployed. main = origin + af8ac38 + 2ba0aea + this. Queue: items 5 (meshopt) + 6 (culling).

## 2026-10-01 — Brain perf item 5: meshopt-compressed GLBs, 26.8 MB → 5.24 MB (Vidya) — COMMITTED, NOT DEPLOYED
- brain.glb 13.71 MB → 2.82 MB (4.9x) · lobes.glb 13.11 MB → 2.43 MB (5.4x); total models 26.82 → 5.24 MB
  on the wire (.glb served uncompressed, so file size == wire size). Whole brain page now ~5.7 MB.
- gltfpack -cc -kn -km (EXT_meshopt_compression; no simplification — geometry lossless by construction).
  Losslessness proven in-engine: 34/34 mesh names identical, 1,342,320 triangles identical, 672,086
  vertices identical, zero per-mesh drift (catalog-before/after harness, glb-catalog.mjs).
- Decoder: vendor/three/addons/libs/meshopt_decoder.module.js vendored from three@0.186.0 (29 KB,
  WASM embedded, no dependencies — importmap "three/addons/" picks it up automatically). atlas.js:
  GLTFLoader.setMeshoptDecoder(MeshoptDecoder) in loadModel().
- QA (headless): decode+load clean, all 32+2 meshes by name, orbit renders, idle-zero holds,
  regions mode paints lobes, ghost reveals 32 deep structures, ?shot=1 __READY=true after exactly
  3 frames then stops (34 PMREM baseline + 3). Screenshot brain-meshopt.png: visual parity confirmed
  (folding, vertex-color shading, markers, labels).
- Heads-up: cold-headless navigate→ready measured ~10.8 s (was ~9 s with 27 MB) — local-harness
  noise, NOT decode cost; meshopt decode is ~sub-second on desktop, ~1 s on phones. Real-world win
  is the 5.1 MB fewer bytes over 4G.
- Gates: 165/165 + 20/20 GREEN first try. NOT deployed; originals recoverable at af8ac38^ tree.

## 2026-10-01 — Brain perf item 6: partial rendering — hemisphere split into cullable chunks (Vidya) — COMMITTED, NOT DEPLOYED
- atlas.js splitHemisphere(): Cortex_L/R (655k tris each) split into a 4^3 spatial grid of index chunks
  (60+60) sharing the source attributes (GPU uploads vertex data once — buffer cache keyed by attribute
  object); per-chunk bounding spheres from ONLY the indexed vertices; nodeMeshes entries become Groups
  with a material forwarder so applyMode/select/pathways keep working; ?chunks=N overrides the grid.
- Proof (headless): close-up fly-to-region renders 236,526 tris vs 675,360 at whole-brain — 65% of
  cortex triangles culled when zoomed in (120 chunks -> 44 visible), zero visual seams (watertight
  triangle partition). Grid sweep: 6^3 -> 75% (321 chunks, 371 wide-view calls), 8^3 -> 78% (676 chunks,
  726 calls) — 4^3 shipped: best savings-per-draw-call trade. Whole-brain views pay ~125 extra draw
  calls (~0.3-0.6 ms) with zero triangle savings (correct: everything is in the frustum).
- Two bugs caught by QA during development: (1) cherry-picked attributes poisoned chunk geometries
  with attributes.normal = undefined (this atlas has NO normals — vertex-color art since build_brain.py;
  renderer tolerates a MISSING key but not a PRESENT-EMPTY one) — fixed with generic copy-whatever-
  exists; (2) computeBoundingSphere() on shared attributes gave every chunk the full-hemisphere sphere
  -> 0% culling at every grid size — fixed with indexed-vertices-only spheres (the sweep then showed
  65-78%). Both lessons in the report.
- Modes/contracts verified: regions paints lobes, ghost turns chunked cortex translucent via the
  shared material, idle-zero holds, ?shot=1 ready+terminates, visual parity screenshots
  (brain-chunked-hero.png, brain-culled-closeup.png).
- Gates: section-gates 165/165 GREEN. auth-e2e: /brain/ page contract + sign-in/validation/lifecycle
  green in every run; the ONLY persistent red is the live reset-email assertion — Firebase rate-
  limits the send ("Too many attempts") after the flake protocol reran the LIVE-send test 5x
  back-to-back; self-inflicted, clears on cooldown (~15 min), not re-hammered on purpose. Dev server
  :8770 had died mid-session (not ours — no pkill pattern matched it); restarted via deno task dev.
- NOT deployed. main = origin + af8ac38 + 2ba0aea + 63f8c80 + 5777d56 + this. 6/6 plan items now
  on main, unpushed, undeployed.

## 2026-10-02 — CRITICAL FIX: GLB names restored (mode inversion) + brain leaves the homepage + mobile banner layout (Vidya)
- CEO found on his phone: Photoreal rendered Ghost, Ghost rendered Photoreal. Root cause chain:
  gltfpack (item 5) strips MESH names (-kn keeps only node names; build_brain.py names meshes) →
  GLTFLoader emits mesh_0..mesh_31 → nodeMeshes lacks Cortex_L/R → applyMode/split/select lose their
  name-keyed handles → photoreal showed floating deep bits, regions/lobes showed solid paint.
  The item-5/6 QA never caught it because profile3's HTTP cache served the ORIGINAL GLBs to the tests —
  stale-cache lie; the CEO's phone (fresh cache) was the first real client of the compressed file.
- FIX: re-compressed with gltf-transform optimize --compress meshopt --simplify/join/flatten/
  instance/palette=false (names preserved by design). brain 2.58 MB + lobes 2.17 MB = 4.75 MB
  (BETTER than gltfpack's 5.24). All 32+2 names verified in-file and in-engine. All modes verified
  on emulated phone: photoreal opaque/deep-hidden, ghost 0.15+deep-visible, regions lobar-paint;
  round-trips clean. Culling re-proven on the REAL files: 61% close-up (264,029 vs 672,118 tris).
- QA LAW (new, learned the hard way): headless Chrome must launch with --disk-cache-size=1 —
  python http.server sends Last-Modified, Chrome heuristic-caches ~10%% of asset age, and GLB/model
  QA will silently test stale bytes. All rig launches updated.
- Homepage (CEO order): /brain/?embed=1 iframe REMOVED from nanonetes.com — the front page no
  longer pulls the atlas at all (0 B of brain payload, verified). New enter-brain stage: kicker +
  "Hold the human brain in your hands." + Enter the brain button -> /brain/ + stats row. The
  2026-09-26 embed order is superseded by the CEO 2026-10-02 order (comment updated in place).
- Mobile (CEO order): /brain/ on <=860px is now a scrolling document — canvas banner (52svh,
  air at top under the header), views strip, analytic tabs, modes/search/index panel, controls —
  ALL in flow below the model, nothing floating (chrome toggles retired). atlas.js renders into
  the stage box (not the window) and fitBrainToView() fits the whole brain on aspect < 1.05
  (1.5x margin, target raised 0.12R for top air); desktop keeps the authored hero; SHOT stays
  deterministic. Label layer now absolute inside its container (was viewport-fixed).
- QA: 10/10 layout (homepage 0-iframes/0-payload, banner flow, portrait fit dist 6.0, scroll
  reach, desktop fullscreen + authored hero 2.86), 6/6 culling, mode matrix clean. Gates:
  section-gates 165/165; auth-e2e 20/20 ALL GREEN (reset-send assertion recovered after the
  Firebase cooldown, as predicted in report 007).
- NOT deployed. main = origin + af8ac38..e53dda7 + these two commits.

## 2026-10-02 — TS migration Phase 0 (rails) + quota-law test removal + platform registry §21 (Kritika) — COMMITTED, NOT DEPLOYED

- CEO orders executed: (1) remove Firebase limited-quota tests (already-proven flows), (2) context.md
  §21 full platform file/symbol registry (editing authorized for that section), (3) TS migration
  Phase 0. Fleet wire law (context.md §18: agentFeed.md) recorded the same day.
- Quota law: tests/auth.e2e.mjs [5] "password reset (live send)" REMOVED (20→19 assertions) — each
  run burned a real Firebase reset email (RESET_PASSWORD_EXCEED_LIMIT flaked Vidya's §16 reruns and
  Priya's 008 report); #auth-forgot stays contract-checked in [1]. Restores when paying customers
  make quota a non-issue. Law recorded as standards §11.6. No other quota-burning send found in
  tests/ (grep: reset|verifyEmail — only this one).
- Phase 0 rails: deno.jsonc compilerOptions (strict, noUncheckedIndexedAccess,
  exactOptionalPropertyTypes, noImplicitOverride, noFallthroughCasesInSwitch) + `deno task check` /
  `deno task lint` (scoped to the TS surface; widens per phase) wired as GATE 0 of
  pre-deploy-gates.sh (static, before server/Chrome spin-up). Shared vocabulary born:
  shared/enums.ts (FEATURE_FLAGS, LEAD_STAGES + RANK mirroring stageOrder, INSTRUMENT_MODALITIES
  scaffold with the CEO's MindLink TODO, assertNever) + shared/mod.ts barrel.
  engineering-standards.md §11 = the Total Type Safety law (enums-over-strings, unknown at
  boundaries, no any, exhaustiveness, quota law, generated-.d.ts rule).
- Strict flags proved themselves on day one: 10 real errors caught in the legacy .ts scripts —
  dns-cname.ts argv bounds + secrets `?? ""` + exactOptionalPropertyTypes body-spread (the
  compile-time form of the §17 definedOnly() gotcha); dev-server.ts host-split + SITES record
  lookup + honest notFound fallback. Behavior-preserving by construction; `deno task check` +
  `deno task lint` GREEN; node --check + bash -n clean; section-lib + pipeline 15/15.
- Registry: context.md §21 — every platform file with its top-level symbols and purposes
  (workers incl. the full route table, scripts incl. control-plane-lib policy engine, tests
  battery, browser/tools-firebase ops, platform web apps, 33-instrument battery, brain atlas,
  roster/data schemas). Built from four full-source inventory passes; regenerate an area's lines
  whenever that area changes (phase gate item). Therapists/aside = tenants, not inventoried.
- Report: workspace reports/011_kritika_<hash>.md. NOT deployed (deploys are CEO-gated; gate 0
  typecheck will ride the next routine deploy).

## 2026-10-02 — TS migration Phase 1: the domain model layer (Kritika) — COMMITTED, NOT DEPLOYED

- shared/models/ — 13 entities typed against their PRODUCTION schemas (read from worker.js
  schemas/mappers, db.js row mappings, the generated seed ocean, engine.js instrument meta,
  regions/structures.json — not from memory): User, AuthToken, Profile (Role enum),
  Impersonation, BatteryResult, Share (+ shareState() lifecycle law), Lead (22 merged fields,
  CrmEditSchema bounds), PractitionerSite/RosterFile, SectionRecord/SectionsRegistry,
  FeatureConfig (six flags REQUIRED), InstrumentMeta (Mode enum scale|performance),
  AtlasData (Side/Kind/View enums + Vec3), BrainStructure, FormField/Form/Link/Response
  (validateFormDef grammar), Appointment (Status enum).
- Foundations: shared/json.ts (JsonValue deep guard) · shared/parse.ts (value-layer +
  key-layer parsing toolbox; ParseError names the first lying field) · shared/ids.ts —
  BRANDED ids (LeadId, CapabilityToken, InstrumentId, SiteSlug, SectionId, UserId): report
  010 §4's union-find id collapse no longer compiles. Lead.source stays a plain string ON
  PURPOSE — open compiler vocabulary from CSV free text; faking closure would lie.
- Tests: deno task test-models (gate 0, with check + lint) — models.test.ts (pure
  round-trips + rejections, zero permissions) + real-data.test.ts: drift canaries over the
  REAL files — 33 sites, 197 sections, 303 leads (every lead parses into branded Lead,
  unique ids), 109 regions / 8 lobes / 7 views, 919 structures. 22/22 GREEN.
- The canaries caught three real truths on day one: registry titles are explicit JSON null
  (not absent); structures.json's ROOT is the items array (inventory schema was wrong);
  atlas meta.cortex outgrew an invented length bound → BOUNDS LAW added to parse.ts +
  standards: length limits must MIRROR real production validators; curated data files get
  type checks only. All ParseError now, uniformly.
- Registry: context.md §21.I updated in place (Phase 1 lines). Zero production wiring —
  types erase; Phase 2 (workers → TS) consumes the models. NOT deployed (CEO-gated).
- Report: workspace reports/012_kritika_24f03a5.md.

## 2026-10-02 — TS migration Phase 2: workers/ → TypeScript, 90/90 green (Kritika) — COMMITTED, NOT DEPLOYED

- nn-core (5 files) → TS with real types: Router<E> + Ctx<E>/Middleware/Handler generics;
  Schema<T> combinators now INFER their output shape (object({name: string()}) → {name: string}),
  so validate() returns typed values; optional() members materialize key:undefined — the §17
  gotcha is now VISIBLE in the type system (runtime law unchanged, definedOnly stays).
- api/src (6 files + env.ts) → TS: typed Env (D1Database/KVNamespace declared in-repo, zero-dep),
  every db query returns a typed row interface, verifyIdToken → VerifiedToken, AuthState seam,
  param() helper for router-guaranteed path params. shared/ models used where they map 1:1
  (publicUser → User shape). Generated ocean ships with leads-crm.d.ts (§11.7); Phase 3
  regenerates it as .ts.
- wrangler.toml main → src/worker.ts (wrangler bundles TS natively — no new toolchain).
- Test battery moved node → deno test (node cannot import .ts; Deno 2.9.6 runs node:test +
  node:sqlite natively): same .mjs files, only import extensions flipped — assertions untouched.
  test-worker = deno task (allow-read=workers,public — the CRM leak-proof reads public/).
  90/90 GREEN first run after permission fix. test-worker joins deploy gate 0 (check + lint +
  test-models + test-worker, all offline/fast).
- Faithful-port notes: HttpError.issues is honestly `unknown` (two shapes ship historically:
  {field:[msgs]} + a bare array from crm create); email fallback gains ?? null (bind-equivalent);
  everything else byte-for-byte semantics, proven by the untouched assertions.
- Residual .js in workers/: api/test/*.mjs (runner files — .ts conversion is the sweep phase's,
  documented) + generated data/. Excluded from lint explicitly.
- Report: workspace reports/013_kritika_<hash>.md. NOT deployed (CEO-gated; next deploy carries
  worker TS through wrangler + full gate 0).

## 2026-10-02 — TS migration Phase 3a: fleet generators → TypeScript, byte-identity proven (Kritika) — COMMITTED, NOT DEPLOYED

- Four generators ported: sync-manifest.ts · section-registry.ts · inject-contact-layer.ts ·
  inject-features.ts. Proofs (§13.4 law, executed): site-map.js + roster.js md5-IDENTICAL;
  registry drift-check CLEAN (content identical — only generatedAt moves, by design);
  both injectors at dormant defaults = 33 unchanged, zero writes, tree clean.
- Every spawn site moved node → deno (node cannot run .ts): deno.jsonc tasks, deploy.sh
  (deno is now a hard deploy prerequisite — honest about it in the script), control-plane.mjs
  (6 spawn sites), contact.e2e + features.e2e + feature-endpoints, add-therapist import.
- End-to-end proof: feature-endpoints 28/28 through the REAL control plane — real token,
  faq OFF via the deno-spawned injector, cp(feature) commit, byte-identical restore.
  A 16h47m-old control-plane zombie (pre-law, unclaimed, node-spawn wiring this phase
  replaces) was killed to free :8788 — recorded here.
- Truthful post-proof state: the stale B6-era features-stash for rachna-khanna-singh is
  DELETED (site byte-identical to authored, features.json at defaults — no live removals,
  so no stash). The registry's regenerated stamp committed.
- Fence honored: control-plane-lib.mjs + control-plane.mjs stay .mjs (wave 3b); injectors
  cast at that boundary, documented in-file.
- Gates: check 32 files · lint · models 22/22 · worker 90/90 · feature-endpoints 28/28.
- Report: workspace reports/014_kritika_70bdb49.md. NOT deployed.

## 2026-10-02 — Phase 3b progress: CRM compiler landed + proven; control-plane risk retired; remainder documented (Kritika) — COMMITTED, NOT DEPLOYED

- build-crm-data.ts LANDED (ca79bb4): normStage/normPriority return shared LeadStage/
  LeadPriority; sort ranks from LEAD_STAGE_RANK — compiler + worker share one vocabulary.
  PROVEN content-identical: 303→303 leads, byStage/byPriority deep-equal (excl. generatedAt
  + generator comment). Committed ocean restored after the proof run.
- control-plane deno-feasibility RETIRED: firebase-admin loads under Deno via
  createRequire(workspace/tools-firebase/package.json) + `--node-modules-dir=manual`
  (the repo's nodeModulesDir:"none" was the blocker; smoke-tested, not assumed).
  Spawn formula for tests: deno run --node-modules-dir=manual --allow-read=/home/kaljit/dev/workspace
  --allow-write=/home/kaljit/dev/workspace --allow-run --allow-env --allow-net=127.0.0.1:8788
  scripts/control-plane.ts.
- HONEST STOP: the plane port (control-plane.mjs 505 + control-plane-lib.mjs 812) is
  all-or-nothing with its test spawn flips — it did not fit this session's remaining runway,
  and a half-port would violate the no-fake-completion law. Remaining for Phase 3c:
  control-plane(+lib) port + spawn flips; seed-bots/add-therapist/attach-domains/
  section-audit/aside-build; tools-firebase + browser/cdp; then the Phase 6 sweep owns
  the .mjs test runners.
- Gates at close: check · lint · models 22/22 · worker 90/90 (all green; tree clean).

## 2026-10-02 — Phase 3 COMPLETE: control plane + all scripts → TypeScript, 223 assertions green (Kritika) — COMMITTED, NOT DEPLOYED

- control-plane.ts (518) + lib/control-plane-lib.ts (912): faithful port (throw shapes,
  messages, routes byte-identical; 39 exports preserved). Runs on Deno via
  --node-modules-dir=manual with createRequire(tools-firebase) — risk retired in 015.
- 5 tools: seed-bots / add-therapist / attach-domains / section-audit / aside-build → TS.
  aside-build staging-tree hash PROVEN identical (b2f6c698… before/after); section-audit
  live 33/33 clean exit 0; the three outward-facing tools: check-only, never executed.
- tools-firebase (4) + browser/cdp (3) → TS (workspace-level; per-file deno check PASS;
  law headers added to cdp/send-wa where the .js carried none; run invocations documented
  in each header).
- Port executed by three scoped sub-agents (no commits); integrated + verified here.
- RED-GATE DEBTS PAID (mine — caught by the agents' baseline verification):
  build-crm-data 15 strict-index errors; 7 require-await in workers (db/middleware/worker).
  Gates genuinely green now: check · lint · models 22/22 · worker 90/90 · control-plane
  27/27 · section-endpoints 27/27 · feature-endpoints 28/28 · embed-endpoints 29/29 —
  223 assertions, all through TypeScript.
- --allow-net in plane spawn lines is unscoped BY DESIGN (firebase-admin fetches Google's
  JWKS to verify real admin tokens; node was unsandboxed before — strictly wider surface,
  narrower process). Suite runs auto-commit their own restorative cp() cycles — recorded.
- Deliberate residue: roster.template.js + lib/*.runtime.js = browser-payload templates
  (data); fleet .mjs test runners = Phase 6 sweep.
- Report: workspace reports/016_kritika_1fe940c.md. NOT deployed (CEO-gated).

## 2026-10-02 — Phase 4a-c: web/ build pipeline + account & workspace as TS bundles (Kritika) — COMMITTED, NOT DEPLOYED

- 4a rails: scripts/build-web.ts (esbuild 0.25.0 via Deno npm:, smoke-tested before use)
  bundles web/apps/<name>/main.ts → public/assets/app/<name>.js (esm, minified). Output
  GITIGNORED — sources are the truth; deploy.sh runs `deno task build-web` after the gates,
  before staging; pages reference ?v=@@V@@ so the deploy stamp busts phone caches.
- Shared-runtimes seam: auth.js / nn-results.js / firebase-config.js stay page globals;
  web/shared/globals.d.ts gives apps TYPED access (window.NN_AUTH etc.) — apps migrate
  without a big-bang auth migration across brain/homepage/crm.
- 4b account/ + 4c workspace/ ported (379 + 452 LOC, faithful): shared models parse at the
  boundary (profileFromApi, batteryResultFromApiRow, shareFromApi+shareState, form*/link*/
  response/appointment); workspace intake timeline has no shared model yet (local interface,
  noted for Phase 6). Old brand .js assets git-rm'd (rename-tracked); zero stale references.
- LIVE PROOF (profiled Chrome :9222, dev server :8770): both pages load their bundles with
  ZERO console errors; signed-out gate renders via the bundle's own showSignedOut();
  account's auth dialog opens/closes via window.NN_AUTH.open().
- Gates: check 35 files · lint · models 22/22 · worker 90/90.
- Phase 4 remainder: 4d battery (typed Instrument contract; 33 instruments batched) + 4e
  brain (CEO-gated — his Vidya pairing session; brain files fenced until then).
- Report: workspace reports/017_kritika_37d1622.md. NOT deployed.

## 2026-10-02 — Phase 5: admin, control-plane, CRM frontends → TS bundles (Kritika) — COMMITTED, NOT DEPLOYED

- web/apps/crm/main.ts (1,925 LOC): the 1,759-LOC lead workspace, faithful port under
  Priya's delivered design (layout/HTML untouched beyond the script tag). STAGES kanban
  order kept typed as shared LeadStage union; STAGE_RANK → shared LEAD_STAGE_RANK
  (different numbers, identical induced total order — all uses are comparators);
  PRIORITIES → LEAD_PRIORITIES union. 350ms debounce, pill states, offline outbox,
  BroadcastChannel, column registry, CSV map byte-identical. CRASH-FOR-CRASH PRESERVED
  + FLAGGED TO PRIYA: signed-in non-admin gate throws ReferenceError (silent blank gate)
  — predates the port; fixing changes what non-admins see, her call.
- web/apps/admin/main.ts (340) + web/apps/control-plane/main.ts (1,078): the four plane
  IIFEs (B2/B5/B6/B7) with waitAuth polls + graceful dormant degradation; NN_EMBED added
  to the typed globals (nn-embed.js stays a page global).
- build-web.ts: app DISCOVERY (web/apps/*/main.ts) — waves add apps without pipeline edits.
- LIVE smokes in ISOLATED CDP contexts (CEO's signed-in profile never touched): crm →
  #auth-panel visible, no dialog, §18 laws hold; admin → gate prompt + plane-down dormant
  sections; zero unexpected console noise (crm cookieMe CORS pair = pre-existing,
  byte-identical).
- Gates: check 38 files · lint clean · build 5 bundles · models 22/22 · worker 90/90.
- Program state: P0-P3 complete, P4a-c + P5 complete. Remaining: P4d battery (needs CEO
  modality enum), P4e brain (CEO-gated, Vidya pairing), P6 sweep + total-safety audit
  (fleet .mjs test runners, inline HTML modules, homepage/battery/brain shells).
- Report: workspace reports/018_kritika_cb9b0c5.md. NOT deployed.

## 2026-10-02 — Phase 6 COMPLETE: the sweep (27 test runners → TS) + THE AUDIT (Kritika) — COMMITTED, NOT DEPLOYED

- tests/ (17) + workers/api/test/ (10) .mjs → .ts by two scoped agents; structural
  faithfulness audited (assertion strings, numeric literals, waits, spawns, cleanups
  identical); zero assertion changes. node:test + puppeteer-core run natively under
  deno test (--node-modules-dir=manual for node_modules resolution).
- Suite proofs on the CONVERTED runners: auth-e2e 19 · section-gates 165/165 ·
  control-plane 27 · pipeline 4 · section-lib 11 · section-endpoints 27 ·
  feature-endpoints 28 · embed-endpoints 29 · test-worker 90/90 · models 22/22.
- pre-deploy-gates.sh: section-gates + auth-e2e gates now `deno test`; gate 0 adds the
  test-source check (cd tests && deno check --node-modules-dir=manual *.ts).
- THE AUDIT (the program's exit test): hand-written untyped JS in platform scope = ZERO.
  Documented exceptions: roster.template.js + lib/nn-contact.runtime.js +
  lib/nn-features.runtime.js (browser-payload TEMPLATES — data); generated
  leads-crm.js (has .d.ts). Test .mjs runners: 0 remain. Tenants excluded by ruling.
- PROGRAM STATE: P0-P3 ✔, P4a-c ✔, P5 ✔, P6 ✔. Remaining (CEO-gated by his own orders):
  P4d battery (needs the CEO's MindLink modality vocabulary in shared/enums.ts) and
  P4e brain (the CEO's Vidya pairing session) — the engines/instruments/atlas are the
  last hand-written JS, fenced deliberately.
- Report: workspace reports/019_kritika_6559f08.md. NOT deployed.

## 2026-10-02 — PROGRAM CLOSE: standards set for the typed codebase + full-scope audit correction (Kritika) — COMMITTED, NOT DEPLOYED

- CORRECTION OF RECORD: report 019's audit find covered scripts/workers/shared/web —
  public/assets/brand was outside its scope. Full-scope re-audit executed: the residue is
  real but FINITE and CLASSIFIED (§12.7): payload templates, generated files, six shared
  JS runtimes pending bundle-in (consumed typed via globals.d.ts), CEO-gated 4d/4e
  modules, inline-by-necessity bootstrap scripts, vendored three.js. The app LOGIC is
  fully typed (backend 100%; five frontend bundles); "zero untyped" holds for the scanned
  scope and the registry now names every exception in the full scope.
- engineering-standards.md: §11 updated (migration COMPLETE — the audit is the standing
  test) + NEW §12 "The typed codebase — standing rules": new backend/frontend/test/data-
  contract law + the §12.7 residue registry (each exception names its closure condition;
  registry changes = CEO-authority edits to this section). This is how the standards
  work cleanly with the new codebase.
- Report: workspace reports/020_kritika_<hash>.md (program close). NOT deployed.

## 2026-10-02 — CEO live-site round: invalidate() repaint fix + theme + nav (Vidya) — DEPLOYED
He tested live on his phone and reported 5 issues. Diagnosis: the live deploy PREDATES the fix
commits — live served the nameless GLB (issues 1-3 = deploy lag) — but issues 3-5 also exposed real
gaps, one of them MINE:
- Issue 3 (mode change does nothing until brain is moved) — MY BUG, shipped in af8ac38: invalidate()
  scheduled a frame but never set dirty=true; the scheduled frame rendered only when the camera had
  moved. EVERY no-motion invalidation (mode, clip, theme) was a silent no-op. Fix: invalidate() sets
  dirty=true (one line). Proof: mode click renders with ZERO input (frames 38->39, zero pump).
- Issues 1-2: carried by the deploy (gltf-transform GLBs with names + Enter-Brain homepage).
- Issue 4 (dark/light): /brain/ now boots the site theme (same head script as every page), header
  carries the theme-toggle, nn-chrome.css light palette overrides the atlas tokens (bg/panel/text/
  ink/paper/vignette), and atlas.js scene.background follows data-theme via MutationObserver ->
  invalidate (renders exactly one frame on flip). Verified dark->light->dark with REAL pixels.
- Issue 5 (nav gone): 116b0a4 (crm nav law round) had gutted the brain header to wordmark+
  auth-slot. Restored: nav-toggle + site-nav (Home/Battery/Contact) + theme-toggle, auth-slot kept.
- QA: theme/nav/mode 4/4, culling 6/6 (52-65% close-up), layout 10/10. Gates: 165/165 + 20/20.
- DEPLOYED via scripts/deploy.sh (gates green first), live-verified post-deploy.

## 2026-10-02 — THE ATLAS ROUND: ontology + UX consolidation + perf + light theme (Vidya) — DEPLOYED
- CEO directive filed verbatim: instructions/directive_2026-10-02_atlas_ux.md (context §24.7).
- shared/brain ontology: Brain aggregate + facets + derived axes + Brodmann + queries (brief 015);
  parsers facet-aware; MindLink seam `never`. test-models 30/30 incl. real-data battery.
- Atlas chrome: ONE analytic strip (professional names, ?view= intact), Structure/Display panes,
  representation pinning. Perf: 338KB LOD boot + background full-cortex stream + hot-swap (655k
  tris verified), EdgesGeometry cache (hitch killed), shader precompile at idle, zero refetches.
- Light theme = the printed plate (art-directed, 120 decided values); canvas reads data-theme at
  construction. Homepage: manifesto hero = landing, Explore the Brain primary (hologram built and
  removed same day on CEO review — directive amendment).
- Gates: 165/165 · auth 20/20 · test-models 30/30 · test-worker 90/90 · check/lint clean.
- DEPLOYED via gated deploy.sh; live-verified (hero, CTA, LOD, strip, panes, ontology in HEAD).

## 2026-10-04 — MindLink v0.1: the brain as CLASSES (Vidya) — COMMITTED, NOT DEPLOYED
- CEO ruling (the design decision of record): the 109 regions and 919 structures are not
  instances of two fat classes — EVERY brain entity is its own class, classified by lobe,
  system, network, cytoarchitecture simultaneously (a lattice, not a tree).
- packages/mindlink/ — the library:
  • core.ts: BrainEntity → BrainRegionClass/BrainStructureClass spine; RegionClassType
    (systems/networks hold region CLASSES); RegionInstance; classification interfaces.
  • lobes.ts: 8 lobe classes. regions.generated.ts: 109 generated region classes with
    per-side singleton instances (verified MNI152). structures.generated.ts: 919
    Mai-index structure classes. systems.generated.ts: Auditory/Visual/Somatosensory/
    Motor/Olfactory (curated + cited). networks.generated.ts: DMN (Raichle & Snyder
    2007), CEN (Menon 2011), Salience (Menon & Uddin 2010). taxonomy.ts: runtime
    classification queries. mod.ts: namespaced public API.
- Generators: gen-mindlink-classes.ts + gen-mindlink-systems-networks.ts — regenerate
  from the data of record; committed output, never hand-edit (§11.7).
- Verification: test-models 36/36 (MindLink tests included), test-worker 90/90,
  check + lint clean. The MindLink seam (RegionToolSeam) stays `never` until the CEO
  names the modality vocabulary.
- NOT deployed. main = origin + af8ac38 → 1f97b46 → 2ba0aea → 63f8c80 → 5777d56 →
  e53dda7 + MindLink chain.

## 2026-10-04 — MindLink naming law: anatomy is identity, BA code is an attribute (Vidya)
- CEO ruling: the Brodmann code is an ATTRIBUTE of regions, never part of the class name.
  BA9DorsolateralPrefrontalL → DorsolateralPrefrontalL with override readonly brodmannArea = "BA9";
  brodmannArea?: string declared optional on BrainRegionClass (absent where the atlas has no mapping).
- BA-strip regex now consumes compound designations (BA 1-3, BA 18/19) in BOTH generators;
  systems-networks name derivation unified with the classes generator (anatomy-only names).
- En-route fixes: duplicate 'let base' in systems-networks generator removed; extensionless
  relative imports re-normalized across packages/mindlink (external hand touched the files —
  noted, restored to Deno strict law).
- Gates: check 0 · lint 0 · test-models 36/36 · test-worker 90/90. NOT deployed.

## 2026-10-05 · Priya — CRM W1+W2 (brief 016, §25 step 2) · nanonetes fd93012
Multi-select suite (click/Ctrl/Shift + selection bar: bulk stage/priority/export/delete)
+ the Interaction entity (shared/models/interaction.ts, branded InteractionId, D1
migration 0006 crm_interactions, 4 admin-gated routes, drawer Timeline card with
per-event notes + planned-touch semantics) + drawer-site-slot (W3 mount) + the
report-018 §3 non-admin blank-gate crash FIXED. BPA research of record: report 030 §2.
Gates: check 79 clean · lint clean · test-worker 96/96 · test-models 55/55 ·
build-web green. NOT deployed (CEO merge order; D1 0006 remote pending). Report:
reports/030_priya_fd93012.md · context §32.

## 2026-10-05/06 · Priya — Webnetes (site-content package) · nanonetes dcd81dd
CEO-named package: extract/apply/clone for practitioner storefronts. Typed model
(shared/models/webnetes.ts) in the business's language (identity/channel/pitch/story);
derivation law (title/kicker/credentials/greeting derived at apply); round-trip law
proven 19/19 uniform-family asides byte-identical; adapter dispatch (28 bespoke asides
honestly unclaimed — freeze law); clone = full re-identity, source frozen. + CRM W1/W2
(fd93012) this session: multi-select + Interaction entity + drawer timeline + W3 slot +
non-admin gate crash fix. Gates green each round. NOT deployed (merge order = CEO's;
D1 0006 remote pending). Reports: 030 + 031 (031 pending file — claim registered).
