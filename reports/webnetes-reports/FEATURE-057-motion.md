# FEATURE-057 — Motion: entrances and the scroll reveal

**Issue:** #44 (animations and scroll effects)
**Commit:** `f19118f`
**Probe:** `browser/cdp/probe-motion.mjs` — **GREEN**, all three gates, zero console errors
**Gates:** ALL GREEN, live on nanonetes.pages.dev
**Shots:** `FEATURE-057-motion.png` (the revealed section, fully visible)

## The law

The section carries motion — **ENTRANCE** (NONE / RISE / FADE / ZOOM: a load
animation on the section's own class, keyframes emitted once per used
effect) and **REVEAL** (ON / OFF: the section fades in as it scrolls into
view). Both live in the DESIGN group's EFFECTS; both are a base-layer
choice (motion doesn't fork per breakpoint).

## The document-king law, kept

*"No script is ever required for a page to render its meaning."* The reveal
**hides nothing until script runs**: the foot's tiny observer ADDS the
hidden state (then removes it on intersection). No script, no
IntersectionObserver, a plane — the page's meaning stands, unhidden.

**Reduced-motion users get none of it** — the keyframes and the animation
rules sit inside `prefers-reduced-motion: no-preference`.

## The wire

`style.fx` rides the style marker like every carried field; the validator
holds the shape law (entrance enum `rise|fade|zoom`, reveal true-only).
The fx round-trip test: class, attr, keyframes, script last in the body,
**clean when unused** (no fx, no emission), wire, byte law — all green.

## Probe gates

1. **emit** — the class + the `data-nn-reveal` attr on the section, the
   keyframes + the reduced-motion wrapper in the page.
2. **reveal** — the in-view section's hidden class released, `opacity: 1`.
3. **wire** — save → load keeps `{entrance:"rise", reveal:true}`.
