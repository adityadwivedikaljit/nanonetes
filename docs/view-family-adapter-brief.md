# View-Family Adapter — Case File & Brief (opened by mahone, 2026-10-13)

**Status:** survey complete, build pending CEO green-light. This file is the adapter's
evidence pack; the build round inherits it.

## The fleet (measured, not assumed)

17 of 33 therapist sites carry the `view` grammar (`public/therapists/{anjali-gupta,
aprajita-khanna, deepak-nandvanshi, deepali-srivastava, geeta-pande, kajal-sharma,
mehak-arora, namrata-singh, neha-nakra, preeti-upadhyaya, priyanka-srivastava,
sadaf-rais, sarita-chauhan, shireen-dargan, shreya-tyagi, tanya-dixit, vineeta-motiani}`).
They currently sit on the **universal-text adapter — text-level editing only** (pure-text
paragraphs in tracked sections). The remaining 16: 12 brand-mark pages (adapter-covered)
+ 4 others.

## The grammar (verified: 109/109 sections conform)

```html
<section class="view[ active]" id="view-X" data-view="X" aria-label="…">
  <div class="chapter-head">
    <p class="chapter-no">Chapter I</p>
    <h1 class="chapter-title">The Practice</h1>   <!-- h2 in later chapters -->
    <p class="chapter-sub">Hazratganj, Lucknow · By appointment</p>
  </div>
  <!-- rich interior: figures (.plate), forms, lists, comments -->
</section>
```

- Attribute shape: 109/109 carry id + data-view + aria-label. Zero drift.
- Vocabulary is PER-SITE (view-home/visit/questions/about/faq…; aria-labels vary —
  "Visit and book" vs "Visit and booking"). The STRUCTURE is uniform; the words are the
  site's own. Extraction must treat ids as data, never a vocabulary check.
- Titles: 17/17 split on " — " (the universal-text convention already fits).
- Channels: wa.me present on every surveyed site (2-3 links) + register forms.
- Paragraph interiors: heterogeneous (2-27 pure-text <p> per site; many carry inline
  markup — figures, strong/lists). The Priya lesson applies: never force-parse interiors.

## The increment (what text-level editing misses today)

Chapter SKELETON text is not editable: chapter titles (`h1/h2.chapter-title`),
`chapter-sub`, `chapter-no`, and the view `aria-label`s. A **chapter-skeleton adapter**
would make the site's navigation names and chapter headings editable — the words a
visitors reads in the tab ribbon — while interiors stay universal-text territory.

## Design (proposed, per the catalog's laws)

- `viewAdapter` claims `class="view"` + `chapter-head`; registers BEFORE universal-text.
- extract: title/meta (universal conventions) + per-chapter `{id, no, title, sub,
  aria-label}` + pure-text paragraphs (universal walk unchanged). Storefront model:
  chapters map onto `story[]` (id → view-X slug, heading → chapter-title, lines →
  pure-text paragraphs) — the editors render them with zero model changes.
- apply: 1:1, preservation discipline (unchanged slots never rewritten — the no-edit
  round-trip is byte-identical by construction), channel links carried verbatim
  (universal-text semantics; no wa rewriting — forms are the template's craft).
- Round-trip law gated across ALL 17 sites (real bytes, ≥17 asserted).
- Variant/chrome work: NONE claimed — the catalog's citizens cover asides; therapist
  chromes (file-head/tab-ribbon, chapter plates) are their own grammar. Do not mix.

## Decisions the CEO owns before the build

1. **chapter-sub & aria-labels in the model?** They are presentation-adjacent (derived
   from identity today? No — authored per site). Adding them grows the storefront model;
   leaving them out keeps this a titles+paragraphs round.
2. **chapter-no** ("Chapter I") — editable ordinals or template craft? (Recommendation:
   template craft — the numbering is the design.)
3. Priority: this round vs. deploy/push of the catalog (merge order).

## Effort estimate

~150-200 lines (adapter + tests in the anushka pattern), one gated round. Risk: LOW-MEDIUM
— the skeleton is uniform; interiors are untouched by design.

---

## v2 AMENDMENT (mahone, 2026-10-13 — deepened archaeology; recommendation REVERSED)

Full-element survey across all 17 sites:

- **Chapter titles are home-only**: 7 `h1.chapter-title` total (one per home view on 7
  sites), **zero** `h2.chapter-title` anywhere — 102 of 109 views carry no title element
  at all. The brief's headline increment was overstated.
- **15 views contain nested `<section>` elements** — the flat span-walk
  (`[\s\S]*?` to the next section) mis-splits them; a correct walk needs
  brace-matched or DOM parsing.
- Interiors confirmed heterogeneous (plates, forms, lists, per-site chapter ornaments).

**Recommendation: DO NOT BUILD the view-family adapter now.** Universal-text already
delivers the words (the 90% case for content updates — and the CRM drawer edits them
today); the verified increment (7 home titles + 109 aria-labels) does not justify the
nested-section parse risk in heterogeneous interiors. This is the Vidya lesson applied
to our own proposal. Revisit ONLY if a business need for navigation-label editing
materializes — and then with DOM parsing, not regex spans.

The all-sites law stands as: 80/80 word-editable; structurally editable on the 23
anushka-family asides (stories, galleries, navbar/hero rotation) — with the palette
live in both editors.
