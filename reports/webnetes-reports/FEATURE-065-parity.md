# FEATURE-065 — The Wix Studio parity set: the toolbar, the autosaved word, the W/H readout

**The order:** *"we dont yet look and work exactly like Wix Studio, check the
images we have pulled earlier from their user manual editor docs (I never saw
you looking at them, PLEASE DOOOOOO)."*
**Commits:** `5aa0ca4` (the set)
**Probe:** `browser/cdp/probe-parity.mjs` — **GREEN**, all five gates, zero console errors
**Gates:** ALL GREEN, live on nanonetes.pages.dev
**Shots:** `FEATURE-065-parity.png` (the Autosaved word + the W/H readout in the top bar)
**Findings:** `study/wix-studio-ui/FINDINGS.md` — the looked-at panels + the full gap list G1–G9

## The corpus truth, said plainly

The `study/wix/` crawl (1,382 images) contained **zero editor UI
screenshots** — all stock article heroes from the site's static public
bucket. The re-crawl of 473 support articles pulled the same shared
illustration 464 times. Wix's support articles embed their real editor
screenshots **lazily, client-side**, on CloudFront — visible only to a real
browser render. The CDP crawl over the **Wix Studio** support section
(support.wix.com/en/wix-studio) pulled them: 16 panels of
`about-the-studio-editor` alone, each LOOKED at.

## What their editor looks like (from the pixels)

The top bar carries the page switcher, a permanent **Autosaved** word,
collaborator avatars, and a blue **Publish**. The device toggle carries the
**live W/H readout** (`Tablet | W 768 px | H 948 px`). The canvas ruler
reads **grid tracks in fr units**. The selected element floats a mini
toolbar. AI Text Creator, AI Image Creator, and Responsive AI panels exist.
Sections save as **assets into named libraries**. A Comments panel carries
client feedback per section.

## Shipped this pass (the buildable set)

- **G1 — the floating element toolbar**: on the selected element —
  `⧉ duplicate · ⇄ flow⇄absolute · 🗑 delete` — viewport-fixed above it.
  The builder is factored (`window.nnToolbarFor`) and **rebuilt on every
  recompose** (rides the focus re-apply; the parent posts
  `nnToolbarRebuild` with the slot+index). Three probe-caught bugs: the
  toolbar's own click deselected itself (the click propagates to the
  document's deselect handler), it positioned at document coordinates
  (1,500px off the visible canvas), and the toolbar died on every
  recompose.
- **G2 — the Autosaved word** in the top bar (the 2s draft autosave has
  always run; now it's a permanent word, Wix Studio's grammar).
- **G3 — the breakpoint W/H readout** beside the device toggles
  (`Desktop · W 1138 px · H 793 px`), mirroring on every resize.

## On the record (the CEO's decision)

- **G6 grid-track rulers** — requires the grid-native section architecture.
- **G7 the AI panels** (text/image/responsive) — requires the provider +
  key decision.
- **G8 presence/comments** — multiplayer, v2.
- **G9 the domain strip + Connect Domain** — the business feature.
- **G4 the top-bar page switcher**, **G5 the asset libraries** — filed as
  issues, buildable on order.

## Probe gates

1. **the toolbar** — appears on selection with the three verbs.
2. **absolute** — the ⇄ verb flips the position; the model carries it.
3. **duplicate/delete** — the count moves and returns; the selection
   follows the duplicate.
4. **the W/H** — the readout mirrors the live canvas size.
5. **Autosaved** — the word appears after the draft save.
