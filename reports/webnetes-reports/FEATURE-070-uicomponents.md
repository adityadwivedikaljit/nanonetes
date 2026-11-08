# FEATURE-070 — The UI Components family: the six atomic interactive citizens

**The order:** *"sorry, i meant UI Components!"*
**Commit:** `1efd78e`
**Probe:** `browser/cdp/probe-uicomps.mjs` — **GREEN**, all three gates, zero console errors
**Gates:** ALL GREEN, live on nanonetes.pages.dev
**Shots:** `FEATURE-070-uicomponents.png` (the whole family composed on the canvas, the UI Components chip in the shelf)

## The law

The author composes their own forms from **atomic interactive elements** —
not one monolithic contact form. Six citizens, category **UI Components**
(the shelf chip derives):

**Text Input** (label, placeholder, help, required) · **Dropdown** (the
options list) · **Slider** (min/max/start) · **Toggle** (the switch) ·
**Checkbox** · **Rating** (the stars, max/filled).

One grammar: the label above, the field below, the help under — and the
DESIGN group dresses them like any section. v1 collects nothing (no
backend); a Submit pairs when the author needs one.

## The extract lesson, generalised

The style injection **reorders the root tag's attributes** — every extract
that assumes an attribute order rots. The six extracts are:

- **anchor-slice based**: `uiSlice` walks the wrapper div with a DEPTH
  counter — the help div nests inside, and the first `</div>` is its, not
  the wrapper's (the naive first-close lost the help text on the wire).
- **order-agnostic**: `class="[^"]*nn-x[^"]*"` — never `tag class="…"` in
  that order.

## Two probe-caught laws

1. **The stale-saved-site seeding**: a failed run's saved model seeded the
   next run's sections. Probes use a fresh slug per run.
2. **The compose runs through the BUNDLED engine** — a new citizen must
   rebuild the engine before any browser probe; the probe's catalog is the
   bundle's, not the source's.

## Probe gates

1. **render** — all six placed + seeded: the required input, the dropdown's
   options, the slider at max 500, the toggle on, the check on, 3 of 5
   stars filled.
2. **the shelf** — the UI Components chip derives.
3. **the wire** — save → load keeps all six kinds.
