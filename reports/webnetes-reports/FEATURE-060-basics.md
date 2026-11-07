# FEATURE-060 — The standalone basics: Text, Button, Box

**Census:** #48's last unbuilt item (standalone Text/Button/Box elements)
**Commits:** `0c6a099` (the citizens) · `a14c6f1` (the box's `_p`)
**Probe:** `browser/cdp/probe-basics.mjs` — **GREEN**, all three gates, zero console errors
**Gates:** ALL GREEN, live on nanonetes.pages.dev
**Shots:** `FEATURE-060-basics.png` (the Basics chip in the shelf)

## The law

A paragraph that is just a paragraph, a button that is just a button, a box
that is just a box — **category Basics**, the shelf chip derives from the
catalog like every other. The DESIGN group dresses them like any section:
pad, background, corners, height, dock, motion, everything.

- **Text** — a longtext carrying the links-in-text convention, plus the tag
  choice (p / h2 / h3 / h4 — the page's one h1 stays the hero's; the
  single-h1 law holds).
- **Button** — label + href in the house `.btn` grammar.
- **Box** — the spine's own section **is** the box (min-height 120); no
  redundant inner div; the DESIGN group does the rest.

## Two bugs the round-trip test caught

1. **The h-only size.** `extract` carried the marker's `size` only when `w`
   existed — an h-only box (the spacer case, a Box with just a height) lost
   its height on the round-trip. h rides alone now.
2. **The order-fragile extracts.** The style injection prepends attributes
   to the root tag (`<section style="…" class="nn-box">`), so the extracts'
   `class="…"` anchors were order-fragile. All three are order-agnostic
   (`[^>]*class="[^"]*nn-…`).

## Probe gates

1. **placed + edited** — all three render; the text carries a working
   anchor from the convention; the button reads its label.
2. **the shelf** — the Basics chip derives.
3. **wire** — save → load keeps all three kinds and the text verbatim.
