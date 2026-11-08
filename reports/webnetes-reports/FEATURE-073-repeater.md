# FEATURE-073 — The Repeater: the CMS's payoff citizen

**The Wix pattern, complete:** one card per collection record. The author
binds a Repeater to a content collection, the section renders one card per
record — **edit a record in the Collections manager, every card moves.**
Edit once, update everywhere.

**Commit:** `12e9dda`
**Probe:** `browser/cdp/probe-repeater.mjs` — **GREEN** (bind · edit-once · wire), zero console errors
**Shots:** `FEATURE-073-repeater.png`

## The law

- **The bind rides the section's bind token** — the same law the hero's
  buttons ride. Compose resolves the bound list prop from the collection's
  records at render time; the cards are never authored in the page.
- **The card's fields come from the record's keys** (`titleField`,
  `textField`) — the author names the collection's fields to match.
- **The columns variant** (two/three/four) — the citizen's own grid,
  collapsing to one column on mobile.
- **The resolution fix**: the bind resolution no longer requires the list
  prop to be an array — a fresh repeater's `stats` is undefined until the
  collection defines it. `if (coll)` decides.
- **The extract**: the anchor + the band title + the column count. The
  cards live in the collection (the source of truth), never in the
  repeater's own markup — an unbound repeater carries only its scaffold.

## Probe gates

1. **the bind** — the collection through the manager, the CMS select binds,
   the cards render the records (`cards >= 2`).
2. **edit-once** — the LAST record's inputs, filled with `input` events:
   the card text moves, everywhere.
3. **the wire** — save → load keeps `coll` and the bind; the records ride.

## The CMS story, closed

**Collections + the CMS select bindings + the Repeater** = the dynamic
site builder: the client's own content changes without touching the
studio. This is the piece the pitch sells.
