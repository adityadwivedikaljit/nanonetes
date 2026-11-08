# FEATURE-075 — G6: the grid-native section + the grid-track rulers

**Wix Studio's signature, ours now:** sections ARE CSS grids with explicit
fr tracks, and the canvas ruler NAMES the tracks of the selected section —
`0.1fr | 1.9fr` across the top, `minmax(501px, Auto)` down the left edge,
the dashed boundaries inside the section. Built from their own pulled
pixels (`study/wix-studio-ui/wix-studio-about-the-studio-editor-0.png`).

**Commit:** `ddc0be0`
**Probe:** `browser/cdp/probe-grid.mjs` — **GREEN**, all four gates, zero console errors
**Shots:** `FEATURE-075-grid-rulers.png` (the ruler reading `0.1fr`/`1.9fr`,
the dashed track lines, the 1fr|9fr split, the inspector's track fields)

## The law

- **The Grid citizen** (Sections): `cols`/`rows` are comma-separated track
  templates behind a **closed whitelist** (fr / px / auto / minmax(px,auto))
  — the template lands inside a `<style>` block, so the grammar is closed;
  anything else falls back to 1fr. Cells flow into the tracks in order
  (`Title | text` per cell, the house list-item grammar). One column on
  mobile.
- **The depth-aware split**: a minmax carries its own comma — a naive
  `split(",")` turned two row tracks into four garbage tokens. The split
  counts paren depth. The render also normalizes the tokens (lowercase, no
  space inside minmax) so the extract's space-split stays safe.
- **The extract recovers EVERY prop**: the tracks ride the citizen's own
  CSS — the first declaration is the author's, the mobile override is ours.
  The round-trip is byte-exact, all five props.
- **The rulers** (canvas-chrome): the labels come from the **MODEL's fr
  strings** (the computed style only ever resolves to px); the geometry
  comes from the live element's resolved tracks. `S.gridTrackLabels(sec)`
  is the pure content hook — the probe asserts the labels' content, the
  pixels get looked at.
- **The repeater's unbound cards survive the wire now** (same commit): the
  rendered cards ARE the author's stats — the extract recovers them (a
  snapshot beats a loss). The bound path is unchanged (the collection wins).

## Probe gates

1. **render** — the placed grid resolves 2 column × 2 row tracks, the four
   cells parse their pipes, the first title reads verbatim.
2. **the rulers** — `S.gridTrackLabels` returns `["0.1fr","1.9fr"]` +
   the verbatim minmax ladder; the dashed overlay draws 1 vertical + 1
   horizontal boundary line; BOTH rulers carry accent pixels where the
   labels drew (canvas-sampled).
3. **the wire** — save → load: cols/rows/gap/cells all survive.
4. **the shelf** — Grid derives (category Sections).
