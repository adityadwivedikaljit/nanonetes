# aditi-canvas-2 @ dwfrun-2a80997c — PKG-038: snap guides + drop targets (2026-10-31)

**Issue**: #17 · **Division**: div-canvas · **Wave**: A

**RED** (probe-snap.mjs, pre-fix): exit 1 — the insertion line existed (PKG-037) but never snapped (`.nn-snap` absent, line 2px at midpoint position) and no section ever carried `.nn-drop-target`.

**The change** (public/studio/js/compose.js, +16/−1): during a drag, the nearest other-section edge within 12px snaps the pipeline — the line thickens to 3px and locks exactly onto that edge, the target section takes a 2px inset accent outline, and the drop index becomes the snapped edge's index (top of others[k] → k, bottom → k+1). Cleanup on drop, Escape, and every move-away.

**GREEN**: probe-snap 4/4 (snap class + line at the edge · hero highlighted, one target · drop lands hero→story→proof · zero console errors); probe-drag + probe-inplace unregressed; studio battery 13/13. Screenshots LOOKED at: the guide reads as one confident accent line on the edge, no chrome creep.
