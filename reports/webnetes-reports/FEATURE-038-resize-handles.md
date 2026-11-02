# FEATURE-038 — Resize handles (the freeform canvas, package a)

**Status**: GREEN · **Employee**: aditi-canvas-3 (COO solo) @ campaign dwfrun-2a80997c · **Issue**: #38 (32a)

Selecting any section shows **8 handles** (nw·n·ne·e·se·s·sw·w — white discs with the accent ring, per-direction cursors). Dragging resizes **live** (min 240×160 clamps); the drop writes `size {w,h}` into the instance — journaled, admitted by the wire validator (120–5000 px or a named TypeError), carried through the one writer, emitted as **deterministic `width/height` inline styles** on the composed section, and carried in the **marker v3** (`w="…" h="…"`) so the byte law survives the round trip.

**Studied**: study/wix/designing-your-site/ (the resize discipline), docs/studio-ui-study.md.

**Verification**: probe-resize.mjs 5/5 RED→GREEN (8 handles · the SE drag resizes live · the model carries size · the composed section carries width · zero console errors); layout+webnetes batteries green.

| shot | shows |
| --- | --- |
| FEATURE-038-1-handles.png | the 8 handles on the selected contact section |
| FEATURE-038-2-resized.png | the section after the SE drag |
