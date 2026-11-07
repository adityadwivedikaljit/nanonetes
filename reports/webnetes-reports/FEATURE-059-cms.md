# FEATURE-059 — CMS-lite: content collections bound to repeated sections

**Issue:** #46 (CMS-lite: content collections bound to repeated sections)
**Commit:** `cbd957c`
**Probe:** `browser/cdp/probe-cms.mjs` — **GREEN**, all three gates, zero console errors
**Gates:** ALL GREEN, live on nanonetes.pages.dev
**Shots:** `FEATURE-059-cms.png` (the bound section rendering the edited record: 12,345 BOUND FOLLOWERS)

## The law

The site's repeated content lives as **data**: named collections (fields are
the schema, records the rows), and a section's list prop **binds** to a
collection — compose renders the records, so **editing a record edits every
bound section**. Removing a collection strips its bindings; the sections
fall back to their own stored items.

## The architecture

- **The collections** ride the html tag (`data-collections`, beside the
  design) — extract recovers, the byte law holds. The validator holds the
  schema law: 1-12 fields, ≤200 records, unique names (the slug law).
- **The binding** rides the section marker as a new v3 token (`bind=`).
  The group-count lesson taken seriously: bind=10, inner=11 — two bugs the
  round-trip test caught before they shipped.
- **compose resolves before render**: a bound list's effective value is the
  collection's records (undefined values stringify — a missing field is an
  empty one, never a crash).

## The panel

- **The Collections manager** (PAGE editor): add a collection, expand and
  edit the records in place, remove (the bindings die with it).
- **The list editor's CMS select**: binds a list to a collection and **seeds
  the collection's fields from the list's first item** — the keys the
  citizen actually renders. The probe proved the seed law the hard way:
  binding to mismatched fields crashed `esc(undefined)` — the schema
  mismatch made loud. Bound rows write through; the collection is the
  source of truth.

## §88, fourth strike

The writer's rebuild dropped `bind` — the same class that ate style, pos
and bp. It carries every deliberate model field now.

## Probe gates

1. **bind** — the bound proof renders the collection's records (9,999 /
   bound followers); its own stored stats are nowhere.
2. **edit-once** — the record's value → 12,345 in the manager; the page
   moves.
3. **wire** — save → load keeps the collection and the binding.
