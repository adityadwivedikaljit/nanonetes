# FEATURE-008 — Eye and lock per row

**Status**: GREEN · **Employee**: aditi-chrome-2 @ campaign dwfrun-2a80997c · **Issue**: #8

Every layers row carries two toggles. **The eye** flags the instance `hidden` — the composer skips hidden instances BEFORE the ordinal bump (the markers stay dense, the byte law survives: extract only ever sees rendered sections), so the section leaves the preview AND the shipped bytes while the row grays out with a strike. **The lock** flags it `locked` — every mutation surface refuses: the preview's hover/drag/click (the locked map rides the preview copy ONLY — the saved bytes never carry editor state), and the parent's select/reorder/delete/duplicate helpers re-refuse. Both flags are model state: journaled, carried through the one writer and the wire validator (`pageModelFromRaw` now validates them as boolean-true-only), and they survive recompose.

**Studied**: shared/webnetes/layout/page-model.ts (the marker ground), study/wix/ managing-pages-and-menus captures.

**Verification**: probe-eye.mjs 5/5 RED→GREEN (toggles exist · eye hides out of the composed bytes with the model flag · lock flags + the preview map lands · both survive recompose · zero console errors); batteries layout 30/30 · studio 13/13 · catalog 59/59 · fleet 47/47; engine rebuilt and committed.

| shot | shows |
| --- | --- |
| FEATURE-008-1-eye-hides.png | the proof row grayed+struck, the proof GONE from the composed canvas |
| FEATURE-008-2-lock-refuses.png | the lock flag on the row |
