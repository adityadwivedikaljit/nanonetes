# FEATURE-033 — The DESIGN group: per-element properties on the right

**Status**: GREEN · **Employee**: aditi-design (COO solo) @ campaign dwfrun-2a80997c · **Issue**: #48 (the census ground)

The Wix grammar lands: **one element, many properties** — not pre-cooked variants. Every selected element's inspector now carries a **DESIGN group**: ALIGN (left/center/right segmented), boxed WIDTH, PADDING, TEXT SIZE, TEXT WEIGHT, TEXT COLOR, BACKGROUND. An edit writes the instance's `style` as MODEL state — journaled (⌘Z restores), carried through the one writer, admitted by the wire validator (shape-checked: align enum, sane numeric ranges, color grammar — a lie is a named TypeError), emitted as **deterministic inline styles on the element's own tag**, and carried in the **marker v3** token so the byte law survives the round trip (extract reads it back).

And the **shelf collapsed to an ingredient shelf**: one card per element — the five fake hero cards are gone; layouts are chosen in the right panel's LAYOUT group.

**The three-bugs-deep hunt the probe drove** (each caught by the gate, fixed at root): (1) the writer stripped style/size exactly as it once stripped hidden/locked — the §88 law applied again; (2) the injection regex anchored at string start and landed on the citizen's own `<style>` block — now targets the first CONTENT tag; (3) the composer needed a rebuild after each ground change (the bundle is the shadow).

**Verification**: probe-design 5/5 RED→GREEN (the group renders · align recomposes `text-align:center` into the srcdoc · ⌘Z undoes · the marker carries the token · zero console errors); layout 30+25 = 55 batteries green; **16-suite probe regression green** (one transient renderer hiccup re-run clean); sweep green post-collapse.

| shot | shows |
| --- | --- |
| FEATURE-048-1-design-group.png | the DESIGN group in the inspector |
| FEATURE-048-2-align-center.png | CENTER pressed blue; the full property column on the right |
