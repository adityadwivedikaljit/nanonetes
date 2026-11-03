# FEATURE-038b — Freeform drag: sections move freely

**Status**: GREEN · **Employee**: aditi-canvas-4 (COO solo) @ campaign dwfrun-2a80997c · **Issue**: #38 (32b)

A plain drag on any section now **moves it freely**: the element tracks the cursor (relative left/top, source dimmed, selection-suppressed), and the drop writes `pos {x,y}` offsets into the instance — journaled, validator-admitted (±4000 px), carried through the one writer, emitted as **deterministic `position:relative; left/top` inline styles**, and carried in **marker v3** (`pos` token) so the byte law survives. Escape cancels mid-drag. **Slot reordering moved where Wix puts it**: the Layers panel rows and the keyboard arrows — the canvas insertion-line reorder retired by design (probe-drag superseded with a note; probe-lrow + probe-keys own the reorder behaviour now).

**The build war, honestly**: the injected-script string fought back — literal newlines inside the single-quoted JS string, a dropped paren leaving the wiring unclosed, a python heredoc mangling escapes. Every one was caught by a gate (node --check, the browser's pageerror, the probe) and fixed at root; the final drag wiring was written with the Write tool as literal text, no shell escaping in the loop.

**Verification**: probe-freeform.mjs 4/4 RED→GREEN (x/y in the model · left/top in the composed bytes · the marker carries pos · zero console errors); 68/68 layout+webnetes+studio batteries; inplace/hover/keys/eye/design/palette unregressed; sweep green.

| shot | shows |
| --- | --- |
| FEATURE-038-3-freeform.png | the contact section displaced by the drag; the canvas scrolled to it |
