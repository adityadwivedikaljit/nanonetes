# FEATURE-054 — Links in text: the convention reaches the hero lede and the contact note

**Census:** #48 (links-in-text beyond the story section)
**Commit:** `78c4285`
**Probe:** `browser/cdp/probe-links-text.mjs` — **GREEN**, zero console errors
**Gates:** ALL GREEN, live on nanonetes.pages.dev
**Shots:** `FEATURE-054-links-in-text.png` (the lede's anchor rendered, the markdown in the panel)

## The law

Long text carries links the way the story section already does: write
`[label](https://url)` in any long-text prop and the composed page renders an
anchor; extract turns the anchor back into the convention; the byte law
holds. The hero lede and the contact note carry it now (story already had
it).

## The convention's one home

`mdLinks`/`unmdLinks` moved to `shared/webnetes/encoding.ts` — the
components (hero) cannot import the catalog (circular); `spine.ts`
re-exports so the catalog's imports are untouched. The hero's pair is
`mdLinks(encode(...))` on render, `decode(unmdLinks(...))` on extract; the
contact note's is `esc`/`unesc`. The old contact extract regex (`[^<]+`)
would have broken on any anchor — widened as part of the round-trip.

## The offline law's scope, corrected to its own statement

The statute says: **"No external subresources; a page's meaning survives an
airplane. WhatsApp and Instagram profile links are channels, not
subresources."** The old sweep matched `src|href` — it allowed the
channels' external anchors while refusing a business's own external links,
incoherent with its words. Anchors are **navigation, not fetches**: the
page's meaning survives, the click just goes somewhere. The law now refuses
only what the page *fetches* — script/img/iframe `src` and `<link>`
stylesheets — and lets anchors ride. Law test: script, stylesheet, and
image subresources refused; channel and ordinary anchors free.

## Probe gates

1. **hero lede** — `[book a seat](https://wa.me/…)` renders as an anchor
   with the right href and label; no raw brackets ship.
2. **the panel shows the markdown** — the LEDE textarea carries the
   convention text, never the anchor markup.
3. **contact note** — the anchor renders with the right href.
