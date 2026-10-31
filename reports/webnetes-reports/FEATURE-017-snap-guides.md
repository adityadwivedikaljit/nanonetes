# FEATURE-017 — Snap guides + drop targets

**Status**: GREEN · **Employee**: aditi-canvas-2 @ campaign dwfrun-2a80997c · **Issue**: #17

While dragging, the nearest other-section edge within 12px snaps the pipeline: the insertion line thickens to 3px and locks exactly onto that edge, the target section takes a 2px inset accent outline, and the drop index becomes the snapped edge's index (top of section k → k, bottom → k+1). Cleanup on drop, Escape, and every move-away. The guide reads as one confident accent line — no chrome creep.

**Studied**: study/wix/ designing-your-site captures (alignment feedback discipline), nanonetes/docs/studio-ui-study.md.

**Verification**: probe-snap.mjs 4/4 RED→GREEN (`.nn-snap` + line at the edge · hero highlighted, exactly one target · drop lands hero→story→proof · zero console errors); probe-drag + probe-inplace unregressed; battery 13/13; deployed.

| shot | shows |
| --- | --- |
| FEATURE-017-1-snap-guide.png | the 3px guide locked to the hero's bottom edge |
| FEATURE-017-2-drop-target.png | the hero outlined as the drop target |
| FEATURE-017-3-after-snap-drop.png | the snapped order: hero, story, proof… |
