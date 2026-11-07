# FEATURE-055 — Canvas chrome: the px rulers and the grid overlay

**Issue:** #42 (rulers, guides, grid overlay, px measurements)
**Commit:** `5cdf0f8`
**Probe:** `browser/cdp/probe-canvas-chrome.mjs` — **GREEN**, all five gates, zero console errors
**Gates:** ALL GREEN, live on nanonetes.pages.dev
**Shots:** `FEATURE-055-canvas-chrome.png` (the weave, the tapes, the selection chip)

## The law

The canvas gets a measuring tape and a grid — **canvas chrome only**: no
model fields, no wire changes, no composed bytes touched.

- **The rulers** — px tapes in the canvas frame's 22px gutters: x across
  the top, y down the left, drawn on canvas at devicePixelRatio. The labels
  read the **document's coordinates** — the tape moves with the scroll (it
  is the page's own ruler, never the viewport's). The selected element's
  extent bands both rulers and the chip reads `x · y · w×h`. The pointer
  marks the tape as it moves.
- **The grid overlay** — the 12-column weave laid OVER the page: injected
  into the iframe itself (`pointer-events: none`), so it scales with the
  content and survives every recompose (re-applied on the iframe's load).
  The toggle rides the device group with an accent pressed state,
  persisted to localStorage.
- **The device toggles** — the rulers resize with the frame (a
  ResizeObserver + the draw reads the preview's live size).

## The gutter

The frame gains 22px of top/left gutter (`box-sizing: border-box`), the
preview's height accounts for it, and the device `@media` widths still
fire correctly (the iframe's inner width stays under each breakpoint).

## Probe gates

1. **rulers** — both canvases exist, sized to the preview (±2px), painted.
2. **the chip** — selecting a section reads `x 10 · y 296 · 1108×202`.
3. **scroll** — the y labels track the document (redraw on scroll).
4. **grid** — on (injected, `pointer-events: none`), survives a recompose,
   off clean.
5. **device** — the rulers resize with the tablet toggle.
