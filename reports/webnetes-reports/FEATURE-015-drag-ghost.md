# FEATURE-015 — Canvas drag: ghost, insertion line, drop reorder

**Status**: GREEN · **Employee**: aditi-canvas-1 @ campaign dwfrun-2a80997c · **Issue**: #15 · **Commit**: 3d7a304/7a71979 line

Mousedown on a section arms it; 6px of movement lifts a ghost (the section clone at 40% opacity) that follows the cursor while the source dims to 35%. A 2px accent insertion line tracks the drop index between sections. The drop posts `{nnReorder:{slot,from,to}}` to the parent, which splices the working model's slot (remove-then-insert — `to` counted in the source-removed space) and recomposes through the one writer (journal snapshot, dirty check, autosave ride along). Escape mid-drag cancels; a drop outside the slot is a no-op; a plain click never starts a drag.

**The builder law** (caught by screenshot review): canvas text is never drag-selectable — `[data-component]{user-select:none}`, with contenteditable re-enabling selection only while editing. A drag moves sections; it never highlights words.

**Studied**: study/wix/ adding-and-customizing-elements captures (the drag reference: pick up → follow → line → land), nanonetes/docs/studio-ui-study.md (canvas grammar).

**Verification**: probe-drag.mjs 5/5 RED→GREEN (ghost follows · line present · reorder persists in draft + srcdoc · Escape cancels · zero console errors); probe-hover + probe-inplace unregressed; studio battery 13/13; fleet 47/47 byte-identical; deployed and live-checked.

| shot | shows |
| --- | --- |
| FEATURE-015-0-before.png | the composed demo before the drag |
| FEATURE-015-1-mid-drag-ghost.png | ghost lifted at 40%, source dimmed, line tracking |
| FEATURE-015-2-insertion-line.png | the 2px accent line at the drop index |
| FEATURE-015-3-after-reorder.png | the draft + preview reordered |
