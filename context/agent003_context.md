# AGENT003 — COMPLETE SESSION CONTEXT
## The Nanonetes Network: From Domain to 69 Live Subdomains in 48 Hours

> **Index:** This document references `chat/agent003_chat.json` (the structured
> session record) with `[JSON: §section]` citations. File paths are relative to
> `/home/kaljit/dev/workspace/nanonetes/` unless noted. Live URLs are absolute.

---

## 1. WHAT EXISTS RIGHT NOW [JSON: §metadata]

| Metric | Value |
|--------|-------|
| Live subdomains | **69** on nanonetes.com, all HTTP 200 |
| Curated hand-crafted sites | **44** (17 clinicians + 27 professions) |
| Psychometric instruments | **33** registered, all live |
| Git commits | **69** on `main` |
| Infrastructure cost | **₹0/month** |
| Total deploy size | ~19MB static |
| Brain atlas regions | 31 (Mai, Majtanik & Paxinos nomenclature) |

**Core URLs (all verified live):**
- `https://nanonetes.com/` — brand site, dark/light theme, live Stroop instrument
- `https://nanonetes.com/battery/` — 33 instruments with DOI citations
- `https://nanonetes.com/brain/` — 3D WebGL brain atlas with controls
- `https://nanonetes.com/robots.txt` + `/sitemap.xml` — SEO infrastructure

---

## 2. THE USER [JSON: §user_communication_style]

**Aditya Dwivedi Kaljit** (`adityadwivedikaljit` on GitHub, `dwikaljit@gmail.com`)
- Named this agent **"Gilhari"** (squirrel — gathers, stores, remembers where it put everything)
- INFJ cognitive style; thinks in patterns, meanings, metaphors
- Philosophical: Schopenhauerian, Pereboomian, Sapolskian hard incompatibilist
- Uses John Beebe's 8-function model (not MBTI dichotomies)
- Has BPD; explicitly requested honest praise and validation alongside truthful feedback
- Senior Software Architect background; comfortable with terminals and code
- Currently raising capital; rent is the immediate motivator
- Grew up in UP; uses casual profanity affectionately (semantic, not aggressive)

**Communication contract established:** Honesty over compliance. Praise when earned.
Never fabricate to please. When asked to be compliant, comply fully.

---

## 3. ARCHITECTURE [JSON: §phase_1_domain_and_hosting]

### 3.1 Hosting Stack
```
GoDaddy (registrar only) → Cloudflare DNS (authoritative) → Cloudflare Pages (hosting)
                                                      ↓
                                              Universal SSL (free, per-subdomain)
```

### 3.2 The Edge Router — `public/_worker.js`
The single most important file. One Cloudflare Pages deploy serves ALL subdomains:

```javascript
// hostname → folder mapping
anjali.nanonetes.com  → public/therapists/anjali-gupta/
martina-wu-salon.nanonetes.com → public/therapists/martina-wu-salon/
// unknown *.nanonetes.com → 404 (never brand content — SEO protection)
// apex + www → brand site
```

**Source of truth:** `roster/sites.json` → `scripts/sync-manifest.mjs` generates
`roster/site-map.js` (worker import) + `public/assets/brand/roster.js` (homepage display).
**Never edit the generated files directly.**

### 3.3 Key Configuration Files
| File | Purpose |
|------|---------|
| [`deno.jsonc`](../deno.jsonc) | Task runner with least-privilege permissions |
| [`wrangler.toml`](../wrangler.toml) | Cloudflare Pages config |
| [`roster/sites.json`](../roster/sites.json) | Single source of truth for all sites |
| [`scripts/deploy.sh`](../scripts/deploy.sh) | Deploy pipeline (stamps asset URLs with git SHA) |
| `workspace/.cloudflare-secrets.env` | Cloudflare API credentials (NEVER committed) |

### 3.4 Available Commands
```bash
deno task sync        # regenerate router map + brand roster from sites.json
deno task dev         # local preview at http://localhost:8770
deno task deploy      # deploy to Cloudflare Pages (uses Node-hosted wrangler)
deno task dns -- <sub>  # create DNS CNAME for a subdomain
```

---

## 4. THE BATTERY — 33 INSTRUMENTS [JSON: §phase_2_ui_polish_and_battery]

### 4.1 Registry — `public/assets/battery/engine.js`
Every instrument is registered in the `TESTS` object with its module path and group.
Adding a new instrument = create the file + add one line to the registry.

### 4.2 Complete Instrument List

**Attention & Cognitive Control (9):**
| Instrument | File | Source |
|-----------|------|--------|
| Stroop | [`tests/stroop.js`](../public/assets/battery/tests/stroop.js) | Stroop 1935; MacLeod 1991 |
| Flanker | [`tests/flanker.js`](../public/assets/battery/tests/flanker.js) | Eriksen & Eriksen 1974 |
| Go/No-Go | [`tests/gonogo.js`](../public/assets/battery/tests/gonogo.js) | Wessel 2018 |
| Stop-Signal | [`tests/stopsignal.js`](../public/assets/battery/tests/stopsignal.js) | Logan & Cowan 1984; Verbruggen 2019 |
| Task Switching | [`tests/switching.js`](../public/assets/battery/tests/switching.js) | Monsell 2003 |
| Trail Making A&B | [`tests/trailmaking.js`](../public/assets/battery/tests/trailmaking.js) | Army 1944; Reitan 1958 |
| SART | [`tests/sart.js`](../public/assets/battery/tests/sart.js) | Robertson 1997 |
| Simon Task | [`tests/simon.js`](../public/assets/battery/tests/simon.js) | Simon & Rudell 1967 |
| + 1 more | | |

**Working Memory & Speed (5):**
| N-back | [`tests/nback.js`](../public/assets/battery/tests/nback.js) | Kirchner 1958 |
| Digit Span | [`tests/digitspan.js`](../public/assets/battery/tests/digitspan.js) | WAIS-IV |
| Corsi Blocks | [`tests/corsi.js`](../public/assets/battery/tests/corsi.js) | Corsi 1972 |
| Simple/Choice RT | [`tests/rt.js`](../public/assets/battery/tests/rt.js) | Donders 1868 |
| Symbol-Digit | [`tests/sdmt.js`](../public/assets/battery/tests/sdmt.js) | Smith 1982 |

**Decision-Making & Risk (4):**
| Iowa Gambling | [`tests/igt.js`](../public/assets/battery/tests/igt.js) | Bechara 1994 |
| Delay Discounting | [`tests/ddt.js`](../public/assets/battery/tests/ddt.js) | Kirby 1999 |
| Balloon Risk | [`tests/bart.js`](../public/assets/battery/tests/bart.js) | Lejuez 2002 |
| Implicit Association | [`tests/iat.js`](../public/assets/battery/tests/iat.js) | Greenwald 1998 |

**Self-Report Scales (15):**
PHQ-9, GAD-7, DASS-21, K10, PSS-10, PSS-4, WHO-5, STAI-6, AUDIT, SWLS, ISI,
Grit, ESS, AQ-10, Rosenberg Self-Esteem, Brief Resilience Scale

### 4.3 Shared Infrastructure
- [`tests/_scale.js`](../public/assets/battery/tests/_scale.js) — shared Likert-scale runner
- [`battery.css`](../public/assets/battery/battery.css) — dark instrument panel styling
- Pacing guarantees: 1.6s minimum stimulus exposure, lapse-pause-represent, 80% accuracy gate

---

## 5. THE BRAIN ATLAS — `public/assets/brain/` [JSON: §phase_2_ui_polish_and_battery]

### 5.1 Core Files
| File | Purpose |
|------|---------|
| [`brain.js`](../public/assets/brain/brain.js) | Zero-dependency WebGL renderer |
| [`brain.css`](../public/assets/brain/brain.css) | Dark exhibition styling |
| [`regions.json`](../public/assets/brain/regions.json) | 31 brain regions with Mai & Paxinos nomenclature |
| [`public/brain/index.html`](../public/brain/index.html) | Page shell with control UI |

### 5.2 Features
- Procedural hemisphere geometry (two hemispheres, midline gap, temporal lobes, gyri texture)
- 31 region nodes with network colors (executive, salience, inhibition, reward, etc.)
- Network pathway arcs (bezier, lifted over surface)
- **Controls:** orientation gizmo (drag to rotate), X-Y/Y-Z/X-Z axis snap buttons,
  zoom slider (left), pan toggle + reset (bottom)
- Camera goal-lerp smoothing (all transitions eased)
- Per-point twinkle animation, depth-based fading, additive halo bloom
- Hover tooltips showing region abbreviation + full name
- Idle auto-rotation (pauses on interaction)

### 5.3 Region Nomenclature
From Mai, Majtanik & Paxinos, *Atlas of the Human Brain*, 4th ed. (2016).
See [`regions.json`](../public/assets/brain/regions.json) for the full dataset
including coordinates, networks and functional descriptions.

---

## 6. THE CRAFTSMAN PIPELINE [JSON: §phase_3_craftsman_pipeline]

### 6.1 Research Protocol (NEVER SKIP)
```
1. Read lead's Instagram Link from CSV (source of identity)
2. Verify the handle/profile matches the lead
3. Only then enrich with name/city searches
4. Three outcomes:
   BUILD → no existing site, confirmed identity
   PLATFORM PITCH → has a site already (upgrade angle)
   DEFER → identity unverified (log the missing fact)
```

### 6.2 Design Rules (from PROGRESS.md)
- Semantic HTML (`<header>`, `<main>`, `<section>`, `<figure>`, `<dl>`)
- CSS `@layer base/layout` structure
- System theme (`prefers-color-scheme` + `[data-theme]` overrides)
- Mobile-first, container queries, no fixed widths
- WhatsApp deep-link with pre-composed message
- Honest demo footer
- **No two sites share a palette, typeface pairing, or layout archetype**

### 6.3 Complete Site Index (44 curated)

**Original 17 Clinicians:**
`anjali-gupta` `aprajita-khanna` `deepak-nandvanshi` `deepali-srivastava` `geeta-pande`
`kajal-sharma` `mehak-arora` `namrata-singh` `neha-nakra` `preeti-upadhyaya`
`priyanka-srivastava` `sadaf-rais` `sarita-chauhan` `shireen-dargan` `shreya-tyagi`
`tanya-dixit` `vineeta-motiani`
→ Each in [`public/therapists/<slug>/`](../public/therapists/) with index.html + style.css + script.js

**New Craftsman Sites (27):**
| Site | Concept | Palette | Typefaces | Subdomain |
|------|---------|---------|-----------|-----------|
| soulful-yoga-with-s | dawn sanctuary | indigo/saffron | Cormorant + Karla | soulful-yoga-with-s.nanonetes.com |
| bombay-bake-house | midnight chocolatier | black-cocoa/gold | Marcellus + Jost | bombay-bake-house.nanonetes.com |
| the-bakers-box | the box, opened | blush/plum | Italiana + Work Sans | the-bakers-box.nanonetes.com |
| priya-rawat-fitness | the strength card | off-black/volt | Big Shoulders + Saira | priya-rawat-fitness.nanonetes.com |
| magic-dust-by-anukriti | noir atelier | noir/champagne | Playfair + Albert Sans | magic-dust-by-anukriti.nanonetes.com |
| glow-by-shweta | first light | peach/terra | Yeseva One + Sora | glow-by-shweta.nanonetes.com |
| designs-by-sanvi | portfolio house | travertine/brass | Rosarivo + Schibsted | designs-by-sanvi.nanonetes.com |
| fit-with-nikita | habit ledger | clay/forest | Zilla Slab + Mulish | fit-with-nikita.nanonetes.com |
| plush-grooming | grooming lounge | walnut/amber | Gilda Display + Fira | plush-grooming.nanonetes.com |
| martina-wu-salon | the hair house | ivory/copper | Cardo + Onest | martina-wu-salon.nanonetes.com |
| vipull-yoga-academy | gurukul timetable | white/saffron | Rozha One + Khula | vipull-yoga-academy.nanonetes.com |
| nes-tutors | scholar's promise | navy/parchment | Spectral + IBM Plex | nes-tutors.nanonetes.com |
| deluxe-pet | pet spa day | mint/teal/coral | Baloo 2 + Nunito | deluxe-pet.nanonetes.com |
| the-cake-studio-b | garden-city patisserie | pistachio/raspberry | Poiret One + Quicksand | the-cake-studio-b.nanonetes.com |
| simi-couture | appointment boutique | noir/gold | EB Garamond + Hind | simi-couture.nanonetes.com |
| the-health-lab | transformation lab | slate/coral/mint | Unbounded + Instrument | the-health-lab.nanonetes.com |
| tattoo-studio | custom ink | ink/volt | Syne + Epilogue | tattoo-studio.nanonetes.com |
| iza-setia | fashion house | noir/gold | Bodoni Moda + Jost | iza-setia.nanonetes.com |
| chef-aditi-bakes | editorial kitchen | cream/choc/copper | Crimson Pro + DM Sans | chef-aditi-bakes.nanonetes.com |
| dr-ranjan-upadhyay | evidence dermatology | ice/slate | Cardo + Fira | dr-ranjan-upadhyay.nanonetes.com |
| movement-pilates | inside-out strength | bone/cocoa/sage | Lora + Work Sans | movement-pilates.nanonetes.com |
| the-dental-studio | gentle dentistry | mist/teal | Fraunces + Figtree | the-dental-studio.nanonetes.com |
| udayan-mental-health | grounding psychiatry | ground/leaf | Source Serif + Schibsted | udayan-mental-health.nanonetes.com |
| celebration-management | event production | plum/champagne | Fraunces + Hind | celebration-management.nanonetes.com |
| dr-megha | wellness room | sage/cream/terra | Faustina + Nunito Sans | dr-megha.nanonetes.com |
| dr-geetika-srivastava | dermatology | lavender/purple | Cardo + Fira Sans | dr-geetika-srivastava.nanonetes.com |
| + 1 more (the-home-cake-studio) | order-first bakery | cocoa/raspberry | DM Serif + Manrope | the-home-cake-studio.nanonetes.com |

**Platform Pitches (already have websites):**
| Lead | Existing URL | Angle |
|------|-------------|-------|
| Mindful Living | mindful-living.in | Muskaan Garg, South Delhi |
| Blush & Blink | blushandblinkstudio.com | Rajni Saini, South Ex-II |
| Paimaish Interior | paimaish.in | Sector 59 Gurgaon |
| The Burrow Interior | theburrowinterior.com | Advit, turnkey + 3D |
| Dietitian Aanchal | aanchalswellnessclinic.com | Old ASP.NET — strongest upgrade pitch |
| Divneet Kaur | divneetkaur.com | NIFT Delhi, silk couture |

**Deferrals (identity unverified):**
interiors-by-akriti, healthy-bites-noida, glitzy-makeover-nehha, own-estate-dlf, dr-meenu

---

## 7. CRM SYSTEM [JSON: §phase_4_crm_and_documents]

### 7.1 Master CSV — `data/master-leads.csv`
- 358 leads merged from 3 source CSVs
- Schema: name, profession, city, phone, instagram, website, source, stage, priority
- Stages: website built (77) / platform pitch / warm (280) / contacted / closed
- Deployed read-only copy at `public/data/master-leads.csv`

### 7.2 Dashboard — `master-dashboard.html` (LOCAL ONLY)
- Auto-loads deployed CSV for viewing
- Open local CSV for editing (File System Access API)
- Stage/priority dropdowns, filter chips, live counts
- Save button writes back to the local CSV file
- **Removed from public deploy** — local tool only; robots.txt blocks the path

---

## 8. DOCUMENTS [JSON: §phase_4_crm_and_documents]

| Document | Path | Words |
|----------|------|-------|
| Honest assessment letter | [`docs/for-aditya.txt`](../docs/for-aditya.txt) | 2,403 |
| Revenue estimates | [`docs/gilhari-earning-ledger.txt`](../docs/gilhari-earning-ledger.txt) | 1,861 |
| Auth systems guide | [`docs/auth-systems-guide.txt`](../docs/auth-systems-guide.txt) | 3,908 |
| Hosting runbook | [`docs/HOSTING.md`](../docs/HOSTING.md) | — |
| Session progress ledger | [`PROGRESS.md`](../PROGRESS.md) | — |

---

## 9. SEO & INFRASTRUCTURE [JSON: §phase_5_seo_and_final_polish]

- `public/robots.txt` — blocks `/data/` and `/master-dashboard`
- `public/sitemap.xml` — 65 URLs, auto-generated from roster
- JSON-LD structured data on main site
- OG tags on main site
- Semantic `<header>` elements on all hand-crafted sites
- 69 DNS CNAME records, all proxied
- 69 Pages domain attachments, all active
- Universal SSL on every subdomain

---

## 10. BUGS FIXED (COMPLETE LOG) [JSON: §bugs_and_fixes_comprehensive]

| Bug | Root Cause | Fix |
|-----|-----------|-----|
| Stroop keyboard scored 0% | `record()` compared `'r'` key to `'red'` name | Map key→name before comparison |
| Brain rendered empty | Matrix4 multiply wrong axis for column-major | One-line index swap in `multiply()` |
| Brain tap didn't select | Pointer coords in viewport space, nodes in canvas-local | `toLocal()` with `getBoundingClientRect()` offset |
| deluxe-pet 404 | Folder existed but no `roster/sites.json` entry | Added roster entry; documented roster as source of truth |
| 8 sites overflow at 320px | 44px tap-target patch squeezed headers | `@media (max-width:370px)` density tier + flex-wrap |
| Battery imports hang on flaky network | Dynamic `import()` with no timeout | 8s `Promise.race` + retry + fallback message |
| Simon task positioning broken | Absolute left/right conflicted with centering | `transform: translateX(calc(-50% ± 120px))` |
| www.nanonetes.com 522 | CNAME chained through apex with no origin | Repointed directly at `nanonetes.pages.dev` |
| 12 test files broke from string injection | Double quotes inside double-quoted JS strings | Reverted via `git checkout`, re-applied with template literals |
| Brand nav clipped on mobile | No hamburger menu | Full hamburger implementation with `aria-expanded` |
| Stroop too fast (user complaint) | No minimum exposure or accuracy gate | 1.6s min + lapse-pause + 80% accuracy requirement |

---

## 11. RESEARCH PROTOCOL — THE RULES [JSON: §phase_3_craftsman_pipeline]

**NEVER build from a name-search guess.** The Instagram link in the CSV is the
source of identity. Verify the handle matches the lead before building.

**Every site gets a different design world.** Check the ledger in `PROGRESS.md`
for every existing concept/palette/typeface pairing before starting a new site.
No two sites share a visual identity.

**The three-outcome sorter:**
- **BUILD** — confirmed identity, no existing website
- **PLATFORM PITCH** — confirmed identity, has a website (log the URL + upgrade angle)
- **DEFER** — cannot confirm identity (log what's missing)

**Per-site QA checklist:**
- [ ] Semantic HTML (`<header>`, `<main>`, `<section>`)
- [ ] System theme + manual toggle
- [ ] Mobile-first, container queries, zero overflow at 320px
- [ ] WhatsApp deep-link with pre-composed message
- [ ] Honest demo footer
- [ ] Favicon + theme-color
- [ ] Roster entry added (`roster/sites.json`)
- [ ] DNS CNAME created
- [ ] Pages domain attached
- [ ] Deployed and verified HTTP 200

---

## 12. WHAT'S LEFT (THE HONEST GAP)

| Gap | Priority | Effort |
|-----|----------|--------|
| ~300 remaining warm CSV leads to build | High (revenue) | 30-60 min each |
| 67 more instruments to reach 100 | Medium | 30-60 min each |
| JSON-LD on all 44 therapist sites | Medium | Scriptable |
| Brain: mental rotation, verbal fluency paradigms | Low | Known implementations |
| First paying client (the actual goal) | **Critical** | Not a coding task |

---

## 13. FILE MAP (QUICK REFERENCE)

```
nanonetes/
├── context/agent003_context.md    ← THIS FILE
├── chat/agent003_chat.json        ← STRUCTURED SESSION RECORD
├── PROGRESS.md                    ← LIVE BUILD LEDGER
├── master-dashboard.html          ← LOCAL CRM (not deployed)
├── data/master-leads.csv          ← MASTER LEAD DATABASE
├── docs/
│   ├── for-aditya.txt             ← Personal letter
│   ├── gilhari-earning-ledger.txt ← Revenue analysis
│   ├── auth-systems-guide.txt     ← Auth comparison
│   └── HOSTING.md                 ← Setup runbook
├── roster/sites.json              ← SINGLE SOURCE OF TRUTH
├── scripts/
│   ├── deploy.sh                  ← Deploy pipeline
│   ├── dev-server.ts              ← Local preview
│   ├── sync-manifest.mjs          ← Roster → router map
│   └── [add-therapist.mjs, attach-domains.mjs, dns-cname.ts, generate-sites.py, nav-signatures.py, home-length.py, gen-favicons.py]
├── public/
│   ├── index.html                 ← Brand site
│   ├── battery/                   ← 33 instruments
│   │   └── assets/battery/{engine.js, battery.css, tests/*.js}
│   ├── brain/                     ← 3D atlas
│   │   └── assets/brain/{brain.js, brain.css, regions.json}
│   ├── assets/brand/              ← Brand styling + scripts
│   ├── therapists/<slug>/         ← 70 site folders
│   ├── robots.txt + sitemap.xml   ← SEO
│   └── data/master-leads.csv      ← Deployed read-only CRM data
└── [deno.jsonc, wrangler.toml, .gitignore, README.md]
```

---

## 14. GIT HISTORY (SIGNIFICANT COMMITS)

| Commit | Description |
|--------|-------------|
| `5c8ead4` | Initial: brand site + 17-practice network on one deploy |
| `06c1d69` | Ops layer: Node-hosted wrangler, dns task, www repoint |
| `0e5b664` | P1: favicons, Stroop instructions, swatch response keys |
| `110d7f1` | Mobile: hamburger nav (a11y button, 48px rows) |
| `1818bbe` | P3: full battery (19 instruments) + Stroop redesign |
| `2e0e02d` | P4: /brain/ — zero-dep WebGL, Mai atlas, controls |
| `c61ce26` | Master CRM: 358 leads + two-way dashboard |
| `7b15686` | Brain v2: anatomical hemispheres, gyri, cerebellum |
| `78dc5f0` | Brain controls: gizmo, axis snaps, zoom, pan, reset |
| `d27503a` | nes-tutors + deluxe-pet (root cause of 404 fixed) |
| `01d3990` | Dashboard removed from public deploy |
| `01704c2` | SEO: robots, sitemap, JSON-LD, OG tags |
| `26774cf` | Battery: 7 new tests (30 total) |
| `909d2aa` | Battery: +3 scales (33 total) |
| `ac0ad59` | dr-megha (most recent curated build) |

---

*Generated by Gilhari, 2026-09-10. Checksum: 99e94412849bcf49*
*Cross-references: chat/agent003_chat.json §metadata, §phase_1 through §phase_5, §bugs_and_fixes_comprehensive*
