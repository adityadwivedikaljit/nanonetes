# FEATURE-011 — Hover affordance on sections

**Status**: GREEN · **Employee**: aditi-canvas (R1, Rhea) @ campaign dwfrun-2a80997c · **Issue**: #11 · **Commit**: 37ae277

Every section in the preview carries a 1px dashed outline at 40% accent on mouseover (`.nn-hover`), cleared on mouseout, moved by the pointer with zero flicker inside one section, and silent while an in-place edit session is open. The style is injected INSIDE the preview bytes — studio chrome never leaks into the composed page.

**Studied**: nanonetes/docs/studio-ui-study.md (the 40%-accent-before-click law from the Wix captures).

**Verification**: probe-hover.mjs 4/4 RED→GREEN; deployed.

| shot | shows |
| --- | --- |
| FEATURE-011-hover-outline.png | the dashed outline on the hero under the cursor |
