# FEATURE-053 — Layout controls: DOCK, STRETCH, and the box-model editor

**Issue:** #43 (layout controls: dock, stack, stretch + the box model editor)
**Commit:** `17512cd`
**Probe:** `browser/cdp/probe-layout-controls.mjs` — **GREEN**, all four gates, zero console errors
**Gates:** ALL GREEN, live on nanonetes.pages.dev
**Shots:** `FEATURE-053-layout-controls.png` (the stretched band) · `FEATURE-053-box-visual.png` (the box, drawn)

## The law

- **DOCK** — where a widthed element sits in its slot: LEFT / CENTER /
  RIGHT, emitted as the margin-inline pair. It bites when a width exists
  (BOXED or STRETCH); a FULL span has nothing to dock, and the row's title
  says so.
- **STRETCH** — the SPAN seg grows to FULL / BOXED / STRETCH:
  `max-width:100%; margin-inline:auto` fills the slot without bleeding.
- **The box-model editor** — per-side padding (T/R/B/L) replaces the
  uniform pad when used (`padding: t r b l`; clearing every side returns to
  uniform), and the SPACING block carries a **live box visual**: margin
  outside, padding inside, drawn to scale from the effective values, each
  band's click focusing its numeric row. The numbers stay the law; the
  picture tells the truth.

## The validator

`dock` is an enum, `stretch` is a true-only flag (the editor flags' law),
`padSides` carries the same 0-400 law per side. All three ride the style
marker — the wire round-trips them.

## The byte-law lesson (recorded)

The marker's `style` JSON is key-order-sensitive, and the validator
canonicalizes the order to its own law order. A hand-built test model
composed directly produced a marker whose key order the round-trip
changed — the law read false. The real pipeline always passes the
validator before composing (the save path does), so the law holds for
every byte a user touches. Test models must pass `pageModelFromRaw`
first; the canonical order is the validator's.

## Probe gates

1. **dock** — BOXED + DOCK RIGHT emits `margin-left:auto;margin-right:0`;
   the wire keeps `dock:"right"`.
2. **stretch** — `max-width:100%` in the style attr; the wire keeps
   `stretch:true` with no width.
3. **per side** — T12 R8 B4 L16 emits `padding:12px 8px 4px 16px`; the wire
   round-trips the object.
4. **the visual** — the padding band's sides are proportional to the values
   (12→2.8px, 8→2, 4→2, 16→3.7).
