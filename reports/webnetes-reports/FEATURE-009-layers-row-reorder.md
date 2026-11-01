# FEATURE-009 — Layers panel row drag-reorder

**Status**: GREEN · **Employee**: aditi-keys-8 @ campaign dwfrun-2a80997c · **Issue**: #9

A layers row drags panel-locally: mousedown on the row, a 4px threshold starts the drag (a plain click never drags), the source dims to 35%, and a 2px accent insertion line sits between rows tracking the drop index. The drop reorders through `S.reorderSection` — the ONE journaled reorder path (remove-then-insert in the source-removed space, the same arithmetic the canvas drop and the keyboard arrows use), so the model, the srcdoc, and the panel all show the same order. The row's ↑/↓/✕ buttons now delegate to the same journaled helpers (`S.moveSection`, `S.deleteSection`) — no raw splices left in the panel, so every gesture journals identically.

**Studied**: study/wix/ managing-pages-and-menus captures (panel reorder discipline), docs/studio-ui-study.md.

**Verification**: probe-lrow.mjs 5/5 RED→GREEN (drag feedback · model reordered · srcdoc follows · panel order matches · zero console errors); studio battery 13/13; inplace unregressed.

| shot | shows |
| --- | --- |
| FEATURE-009-1-row-drag.png | the proof row mid-drag: dimmed source, insertion line above hero |
| FEATURE-009-2-after-row-drop.png | the panel + canvas after the drop |
