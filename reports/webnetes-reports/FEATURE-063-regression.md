# FEATURE-063 — The regression sweep: twelve packages, one page, zero errors

**The day's close** — the integration net under everything shipped today.
**Probe:** `browser/cdp/probe-regression.mjs` — **GREEN**, zero console errors
**Shots:** `FEATURE-063-regression.png` (the reloaded page: the bound CTA, the absolute proof, the token stats)

## The law

Twelve packages in one page, all stacked: every citizen kind placed; a
design token bound; a content collection bound to the hero's buttons; the
proof carrying motion, a reveal, and absolute positioning; custom head/body
bytes; a linked basics text. Saved through the real button path, reloaded,
and asserted — **zero console errors across the entire session**.

## What the sweep caught (and the law it re-taught)

1. **The seed law, again** — the test collection's records carried
   `{label, href}` but the hero's actions render `cls` too; `esc(undefined)`
   crashed the compose. The bind-select's seed-from-first-item exists in the
   panel precisely for this; a programmatic bind must replicate the FULL
   seed (every key the citizen renders).
2. **The beforeunload guard, again** — a raw-fetch save doesn't re-baseline;
   the reload blocked on the dirty dialog. The probe law stands: drive
   `S.saveSlug()`, the real button path.

## The gates

1. **placed** — 12 kinds in the page (the navbar heads its own slot).
2. **systems** — the token class, the bound CTA text, the fx class, the
   reveal attr, the custom head meta, the custom body marker, absolute
   positioning, the linked prose — every one rendering.
3. **wire** — collections, bindings, tokens, motion, absolute, custom code
   all survive save → load; the page renders 8+ components after the reload;
   the bound CTA still stands.
4. **zero** — not one console error from boot to the final assert.
