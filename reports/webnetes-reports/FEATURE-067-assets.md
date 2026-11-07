# FEATURE-067 — G5: asset libraries — save a customized section as a snapshot

**The gap:** G5 from the LOOKED-at panels (FINDINGS.md) — Wix Studio's
"Save this element as an asset" flow with named libraries.
**Commit:** `506052f`
**Probe:** `browser/cdp/probe-assets.mjs` — **GREEN**, zero console errors
**Gates:** ALL GREEN, live on nanonetes.pages.dev
**Shots:** `FEATURE-067-assets.png` (the YOUR SAVED ASSETS shelf, the toolbar, the snapshot semantics on screen)

## The law

The floating toolbar carries **❑ Save this element as an asset**: the
section's model snapshots — every carried field rides (style, size, pos,
bp, bind, fx) — into the site's named library. The ADD tab carries the
site's assets shelf; the click **inserts an independent copy** (a fresh id
via the writer; every field rides).

**The semantic line, from their own product:** collections are **live
bindings** (edit a record, every bound section moves — FEATURE-059);
assets are **snapshots** (the copy keeps its look when the original
changes). Both exist in Wix Studio; both exist here. The probe asserts the
difference on screen: the original edited to `#111111` while the inserted
copy keeps `#3d2b1f`.

## The build

- **The store**: `nn-assets-<site>` in localStorage (the pages-registry
  pattern; the wire carries the inserted fields as normal model state).
- **The verb**: the toolbar's ❑ — the section model deep-cloned (the id
  stripped), named, shelved.
- **The shelf**: the ADD tab's "Your saved assets" — kind + name tiles,
  the click inserts below the last section.
- **The CSS**: `.assets-grid`, `.asset-tile`, the kind label in accent.

## The named libraries (the organizational layer, `288ad48`)

Their panel showed the grammar: *"Add to: Saved Assets / Library A · Pastel
Designs / Create New Library"*. Ours now: the save verb asks which library
(the existing ones listed, a new name created on the spot); the shelf
groups by library with the named headers; the ADD tab reads fresh on every
open (the stale-shelf bug — it rendered once at boot while every other tab
re-read).

## Probe gates

1. **save** — the named asset in the library, the customized style inside.
2. **insert** — the ADD tab's shelf inserts the copy; the copy carries the
   look.
3. **the snapshot semantics** — the original edited afterwards; the copy
   unchanged.
