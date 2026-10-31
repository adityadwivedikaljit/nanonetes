# aditi-canvas-1 @ dwfrun-2a80997c — PKG-037: the canvas drag pipeline (2026-10-31)

**Issue**: #15 (drag ghost + insertion lines) · **Division**: div-canvas · **Wave**: A

**RED** (probe-drag.mjs, pre-fix): exit 1 — no `.nn-ghost`, no `.nn-insert`, reorder no-op (before == after: 6 sections unchanged), zero console errors. The canvas had no drag pipeline.

**The change** (public/studio/js/compose.js, +105/−2):
- mousedown arms a section; 6px of movement starts the drag — a ghost (the section clone at 40% opacity, fixed, pointer-events none) follows the cursor, the source dims to 35%, a 2px accent insertion line tracks the drop index (others' midpoints, `to` counted in the source-removed space).
- drop → `postMessage {nnReorder:{slot,from,to}}` → the parent splices `state.model.slots[slot]` remove-then-insert → the one writer (recompose + journal + dirty + autosave).
- Escape cancels (ghost + line + dim removed); a drop outside the slot is a no-op; a plain click never starts a drag.
- THE BUILDER LAW (from the live screenshot review): canvas text is never drag-selectable — `[data-component]{user-select:none}`, contenteditable re-enables for itself. A drag moves sections; it never highlights words.
- Thrice-fixed detail: preventDefault on mousedown stole iframe focus (Escape died) — selection is suppressed from drag START instead; the frame keeps focus.

**GREEN**: probe-drag 5/5 (ghost 40% + follows · insertion line 2px accent · drop reorders story→index 0 in draft + srcdoc · Escape cancels clean · zero console errors); probe-hover + probe-inplace unregressed; studio battery 13/13; fleet 47/47.

**Screenshots** (release/evidence/shots/): 0-before · 1-mid-drag-ghost · 2-insertion-line · 3-after-reorder — all LOOKED at by the employee; the selection-garbage shot (superseded) is what caught the missing builder law.
