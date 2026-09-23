# BUILD PLAN — durable state (survives context compression)

## Mission (user's words, this batch)
1. **Therapist's photo = the first thing seen** when each site opens (where a
   verified portrait exists; designed slot + "photo on request" otherwise).
2. **All non-authentic imagery → public-domain artworks 100+ years old**
   (library at `websites/_artlib/`, license-verified from Wikimedia Commons,
   registry `_artlib/credits.json`). Real therapist portraits and Khanna's own
   workshop photos are authentic and STAY.
3. **Build ALL 11 remaining warm/high-priority leads** to flagship quality.
   Single-file constraint lifted by user; keep tidy 3-code-files + assets/.
   No quality drop vs the first six.

## Design worlds (existing six, for non-repetition reference)
khanna=Spectral "Sunrise Clinic" ivory/teal arches · gupta=Newsreader "Ledger"
sepia/maroon · motiani=Space Grotesk "Precision Calm" dark/mint bento ·
arora=Fredoka "Parent's Field Guide" scrapbook · nakra=Fraunces "Clear Picture"
report-stationery · dixit=Playfair "Colour of Feeling" gallery.

## The eleven new sites (display type · palette · signature interaction · art)
1. `sadaf-rais` — **"The First Good Hour"** adult assessment practice, dusk-indigo
   + lamplight gold; display **Cormorant Garamond**, body Archivo. Signature:
   3-minute "What brings you in" triage → suggests starting point (assessment
   vs therapy). Art: hammershoi-light, vermeer-letter, la-scapigliata.
   Portrait: YES (Practo). Fee ₹2,000 · 100%/14.
2. `kajal-sharma` — **"Two Chairs"** individual+group therapy, rose-plum + warm
   cream; display **Marcellus**, body Sora. Signature: "alone / together"
   toggle reframing the whole services copy (individual vs group). Art:
   friedrich-moon (two people one view), monet-poplars, renoir-boating.
   Portrait: YES. Fee ₹1,500 · 94%/17.
3. `shireen-dargan` — **"The Rehearsal Room"** drama & movement therapy, velvet
   crimson + antique gold on deep umber; display **Bodoni Moda**, body Jost.
   Signature: "warm-up" scroll — the page opens like curtain-rise; masks
   (drama) motif; movement marks. Art: degas-danceclass, degas-blue-dancers(alt:
   matisse-dance), klimt-tree. Portrait: YES. Fee ₹1,500 listing.
4. `deepak-nandvanshi` — **"The Workshop"** CBT craftsman, walnut + brass +
   blueprint slate; display **IBM Plex Serif**, body IBM Plex Sans (Plex family
   is HIS system — Nakra used Fraunces+Plex; acceptable, different pairing).
   Signature: CBT thought-record interactive tool (situation→thought→feeling→
   alternative). Art: durer-study-hands, durer-melencolia, vermeer-milkmaid.
   Portrait: YES. Own site drnandvanshi.in = REDESIGN pitch. 94%/97 · JD 4.7/104.
5. `namrata-singh` — **"Hello Psychologist"** neighbourhood child+career
   practice, sunlit turmeric + leaf green + chalk blue; display **Petrona**,
   body Nunito Sans. Signature: "Who's coming in today?" child/teen/parent/
   career four-door entry. Art: morisot-cradle, child-bath, monet-garden-bridge.
   Portrait: YES. from ₹300 · Lyb 4.4/71 · JD 4.6/30.
6. `preeti-upadhyaya` — **"A Personal Commitment"** (her own words) quiet
   modern editorial, soft sage + porcelain + ink; display **Gloock**, body
   Karla? (used) → body Figtree (used) → body **Public Sans**. Signature:
   promise-contract hero (her Lybrate statement typeset as a signed pledge).
   Art: monet-parasol, garden-bridge, waterlilies. Portrait: YES. ₹1,000/₹1,500
   online · 93%/20.
7. `deepali-srivastava` — **"Anubhuti"** (feeling/experience) — her clinic name;
   woven-textile motifs (subtle jamdani SVG borders), deep teal + madder +
   unbleached cotton; display **Literata**, body Source Sans 3. Signature:
   "feeling loom" — pick threads of feelings, weave a starting sentence for the
   first call. Art: klimt-tree, morisot-cradle, monet-waterlilies.
   Portrait: YES. ₹800/₹500 online.
8. `priyanka-srivastava` — **"The Mind Mappers Atlas"** founder-clinician,
   chart navy + parchment + copper; display **EB Garamond**, body Instrument
   Sans. Signature: interactive "map of the practice" (clinic/team/training/
   assessment territories) + 183-review trust wall. Art: friedrich-wanderer,
   vitruvian? (CC-BY — NO. use) → corot unavailable → monet-poplars, hokusai-wave.
   Portrait: YES. Clinic 4.0/183. 28yrs (unverified badge).
9. `sarita-chauhan` — **"The Kitchen-Garden of Health"** health psychology,
   herbarium-plate aesthetic, sage + soft sky + terracotta ink; display
   **DM Serif Display**, body Mulish. Signature: body-mind "vitals garden"
   (sleep/mood/body/stress beds you tend). Art: monet-garden-bridge (hero!),
   waterlilies, hammershoi-light. Portrait: NO (designed slot). 27yrs (badge).
10. `shreya-tyagi` — **"The Body Speaks First"** dance-movement therapy, dusk
    violet + electric coral + bone; display **Syne**, body Epilogue. Signature:
    "arrive" kinetic hero (portrait + motion trails), 90-second body-scan
    check-in. Art: matisse-dance (hero band!), degas-blue-dancers→(CC skip? no,
    degas-blue-dancers fetch failed; use degas-danceclass), klims-kiss? no —
    hokusai-wave (the moving frame). Portrait: YES. ₹1,200 · 3 stories.
11. `geeta-pande` — **"The Weather Report"** stress/anger/career for working
    adults; meteorographic aesthetic: slate + storm-blue + ember-orange;
    display **Prata**, body IBM Plex Sans? (deepak uses it) → body **Manrope**
    (dixit body uses Manrope — ok different pairing/role) → use **Outfit**.
    Signature: "today's internal weather" picker (storm/fog/heat/still) →
    tailored guidance; anger "pressure valve" section. Art: hokusai-wave,
    wheat-field, friedrich-wanderer? (priyanka uses) → monet-poplars,
    starry-rhone. Portrait: NO (designed slot).

## Upgrade pass — the existing six (do BEFORE new builds)
- **Portrait-first heroes**: motiani (portrait tile → leading hero visual),
  nakra (verify portrait leads hero), dixit (same), khanna (her real workshop
  presenter photo into the arch frame, honestly captioned), gupta (clinic-
  signage plate prominent in hero zone), arora (polaroid first + slot note).
- **Art swaps** (see artlib): khanna mood-room→sunrise-impression,
  mood-quiet→wheat-field; gupta study-desk→hammershoi-interior,
  letter-candle→vermeer-letter, consult-room→friedrich-moon;
  motiani calm-garden→whistler-nocturne, session-room→waterlilies;
  arora crafts→cassatt-garden, paint→homer-snap-whip, parent→morisot-cradle;
  nakra mood-report→durer-melencolia, mood-sky→monet-poplars (if referenced);
  dixit mood-hand→klims-kiss? NO (hand=child's painted hand → almond-blossom),
  mood-canvas→klimt-tree, mood-blue→klims-kiss, mood-brushes→degas-danceclass.
  Khanna workshop.jpg/workshop2.jpg STAY (authentic). Gupta clinic-sign STAYS.
  Motiani/Nakra/Dixit/Arora portraits STAY.
- Museum placard credits under every artwork (from _artlib/credits.json) +
  a shared note: "All artworks are in the public domain (100+ years old),
  sourced from Wikimedia Commons."

## Per-site code pattern (all 17)
index.html + style.css + script.js + assets/ (site-local copies of artlib
images + portrait). Hash router · light/dark theme (remembered) · WhatsApp
booking compose → CONFIG.whatsapp (lead-sheet numbers, confirm on call) ·
crisis lines (Tele-MANAS 14416 · Kiran 1800-599-0019 · iCall 9152987821) ·
sample badges for anything unconfirmed · Google Maps embed · sources linked.

## QA checklist (per site)
0 broken images · no console errors · 7 views · theme toggle persists ·
booking composes · deep links work · placard credits present · portrait
visible without scrolling (where exists).

## Status
- [x] research JSONs (websites/research/) + portraits (verified where sourced)
- [x] art library 31 works (_artlib/)
- [x] six-site upgrade pass
- [x] eleven builds — ALL DONE
      deepali, priyanka, sarita, shreya, geeta)
- [x] QA + README + worklog
