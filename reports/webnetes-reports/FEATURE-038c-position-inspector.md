# FEATURE-038c — The position inspector (X/Y/Z/W/H) + z-order

**Status**: GREEN · **Employee**: aditi-canvas-5 (COO solo) @ campaign dwfrun-2a80997c · **Issues**: #38 (32c + 32d)

The DESIGN group opens with the **POSITION rows**: X · Y (the freeform offsets), **Z ORDER** (the stacking order, 0–999), W · H (the freeform size) — numeric, reading and writing `pos`, `style.z`, and `size` directly on the instance. Every edit recomposes deterministic inline styles (`left/top`, `z-index`, `width/height`), all carried in marker v3, all journaled.

**Verification**: probe-posinsp.mjs 6/6 RED→GREEN (the five rows exist · Z recomposes z-index · X moves · W resizes · the model carries all three · zero console errors); layout battery 30/30.

| shot | shows |
| --- | --- |
| FEATURE-038-4-position-inspector.png | X=40 · Y=0 · Z=5 · W=900 live in the DESIGN column |
