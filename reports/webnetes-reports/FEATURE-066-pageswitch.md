# FEATURE-066 — G4: the page switcher in the top bar

**The gap:** G4 from the LOOKED-at panels (FINDINGS.md) — Wix Studio's
top bar carries the page switcher (`Home ⌄`); ours had the pages only in
the left panel.
**Commit:** `486757b`
**Probe:** `browser/cdp/probe-pageswitch.mjs` — **GREEN**, zero console errors
**Gates:** ALL GREEN, live on nanonetes.pages.dev
**Shots:** `FEATURE-066-pageswitch.png` (the switcher in the top bar, the fresh sub-page loaded)

## The law

`Home ⌄` sits in the top bar beside the brand. The dropdown lists **Home**
plus every registered page of the open site; the click navigates to
`?slug=site~page`. The label reads the open page's name as you move
between them.

## The shape-law bug the probe found

The pages registry stores **strings** (the Pages panel pushes slugs), but
`knownPages()` mapped `.slug` on every item — **every panel-added page read
back `null`** in every link picker's datalist. The read now tolerates both
shapes and filters nulls. (The same class as the knownPages lesson in
FEATURE-063: when two code paths write and read the same store, assert the
shape in the read.)

## Probe gates

1. **the list** — the dropdown opens with Home + about.
2. **the navigate** — the about click lands on `?slug=probe-ps~about`, the
   slug bar carries it, the fresh page opens with its honest blank state.
