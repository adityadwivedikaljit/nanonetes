# FEATURE-074 — G5 completion: the asset library rides the edge

**The gap closed:** the saved-section libraries (FEATURE-067) were
per-browser localStorage — the author's design work didn't follow them
across machines. Now it does: the same grammar the comments ride.

**Commit:** `0e9a638`
**Probe:** `browser/cdp/probe-cloud-assets.mjs` — **GREEN**, all four gates, zero console errors
**Shots:** `FEATURE-074-assets.png` (YOUR SAVED ASSETS carrying both
libraries — the in-session save AND the wire-only entry — with the
"saved to Probe Lib" flash on the status bar)

## The law

- **The worker**: `GET/POST /api/assets/<slug>` — **admin-gated both ends**
  (the assets are the author's design work; the visitors never see them),
  KV key `assets:<slug>`, capped at 24 libraries / 40 assets each / 512 KB.
- **The dev server**: the same contract, file-backed
  (`aside/<slug>/assets.json`).
- **The store (`assets.js`) rides both wires**: the remote list wins when
  it carries entries — **an empty remote never erases local work** — the
  localStorage always holds. A 15s fetch throttle + a changed-only rerender
  keep the keystroke renders from fetch-looping.
- **Whole-list PUT semantics**: the client sends the full library list;
  the append (read → push → send) is the caller's job. The probe learned
  this the hard way — its first replace wiped the saved asset from the
  store, by design.

## The root-cause fix the routes needed

A failed `git commit` in the dev server **500'd the whole save** (the
spawn-permission throw) — while the file write had already succeeded. The
file write is the feature; the commit is a nicety. Both routes (assets and
the comments route, which carried the same flaw) now commit best-effort:
a commit refusal never fails the save.

## Probe gates

1. **the save** — the floating toolbar's saveAsset writes the store:
   both wires hold "Probe Lib → The Button Snap" (a button model).
2. **the wire** — the append round-trip keeps the saved asset, the
   wire-only library lands, the bad slug 400s (probed via curl outside
   the page — an in-page 400 would pollute the error gate).
3. **the panel** — YOUR SAVED ASSETS lists tiles from both wires.
4. **the insert** — the tile click drops an independent copy into the
   model (the snapshot semantics FEATURE-067 established).
