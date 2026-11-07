# FEATURE-062 — Crop: the editor between the file-pick and the upload

**Issue:** #45's last honest gap (crop — the one item the media-manager package left unbuilt)
**Commit:** `0ef57ca`
**Probe:** `browser/cdp/probe-crop.mjs` — **GREEN**, all three gates, zero console errors
**Gates:** ALL GREEN, live on nanonetes.pages.dev
**Shots:** `FEATURE-062-crop.png` (the cropped square rendered in the arch, the embed note in the panel)

## The law

Uploading a picture opens the **crop editor**: the picture on a canvas, the
rect dragged to move, its corner dragged to resize, the aspect presets
(FREE / 1:1 / 4:3 / 16:9) locking the shape. **Apply** re-encodes the crop
via canvas and rides the *existing* wire path — server upload or the embed
fallback. **Keep as-is** rides the original bytes. No model changes, no
marker changes, no new wire.

## Three bugs the probe chain caught

1. **The corrupt test fixture** — the hand-assembled wide PNG never decoded
   (`img.onload` never fired); the editor's guards held (the modal stayed,
   Apply's null-crop return held). A real PNG (generated, CRC'd) fixed the
   test, not the code.
2. **The out-of-bounds rect** — the 1:1 re-shape and the corner drag let the
   rect exceed the canvas; `drawImage` silently clipped an out-of-bounds
   source rect back to the whole image, so the "crop" shipped the original.
   Both dimensions clamp on every path now.
3. **The one-variable lie** — the embed fallback assigned the closure's
   *original* `dataUrl` while the *cropped* b64 went to the wire. The
   cropped bytes embed now. (The probe proved it: a 15×15 square decoded
   from a 40×20 original.)

## Probe gates

1. **the modal** — the editor opens with the four aspect chips.
2. **applied** — Apply closes the modal and the prop carries a data URL.
3. **the crop's truth** — the assigned bytes decode to a **square** (the 1:1
   lock) smaller than the original.
