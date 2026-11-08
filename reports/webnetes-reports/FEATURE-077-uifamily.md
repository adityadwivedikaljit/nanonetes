# FEATURE-077 — the UI Components family of twelve

**The order:** *"I want you to completely focus on UI Components."*
**Commit:** `faa0f2b`
**Probe:** `browser/cdp/probe-uicomps2.mjs` — **GREEN**, all three gates, zero console errors
**Shots:** `FEATURE-077-family.png` (the six new citizens composed on the
canvas, the checked radio in the accent) · `FEATURE-077-uicomponents2.png`
(the domain strip live above the canvas — the previous wave riding)

## The family, doubled

Six → **twelve** atomic interactive citizens (category UI Components):

**v1 (FEATURE-070):** Text Input · Dropdown · Slider · Toggle · Checkbox · Rating
**new:** **Text Area** (rows) · **Number Input** (min/max/step) · **Radio
Group** (the choices, one carries the check) · **Date** · **File Upload**
(accept) · **Search**

One grammar holds across all twelve: the small-caps label above, the
hairline field below, the help under — and the DESIGN group dresses them
like every other section.

## The law

- The extracts ride the **anchor-slice law** (`uiSlice` + the depth walk):
  the radio's choices recover from the rows' labels, the picked index from
  the checked input, `accept`/`rows`/`min`/`max`/`step` from the
  attributes — order-agnostic, immune to the style injection's reorder.
- **The family-wide round-trip**: all twelve byte-exact, every prop
  recovered (the v1 test covered six; the new net covers the family).
- **The probe law, re-earned and widened**: a catalog change must ALSO
  restart the dev server — `/api/citizens` is read at boot, and a stale
  manifest silently composes `variant ""` (the unknown-variant crash).
  The engine bundle AND the manifest are both boot-time artifacts.

## Probe gates

1. **render** — the six carry their states: rows 6, min 2 / max 40 /
   step 2, the second choice checked, accept `.pdf,.jpg`, the search
   placeholder verbatim.
2. **the shelf** — the UI Components chip carries all twelve.
3. **the wire** — save → load keeps every placed kind and the radio's
   picked index + the file's accept.
