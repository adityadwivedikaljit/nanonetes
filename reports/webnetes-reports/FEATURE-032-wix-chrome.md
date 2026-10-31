# FEATURE-032 — The studio chrome, Wix-exact

**Status**: GREEN · **Employee**: aditi-chrome @ campaign dwfrun-2a80997c · **Decision**: CEO, 2026-11-01

The editor chrome is the Wix editor look, per the CEO's decision: a slim white icon toolbar (device toggles centered, undo/redo icons driven by the Journal, the blue primary Save), the shelf as Wix-style panels with icon tabs and citizen tiles as shadowed cards, layer rows with icons, the inspector as titled white panels. The composed sites keep their own design — the chrome never touches the preview bytes (the probe asserts it).

**Studied**: study/wix/ editor captures, study/blender-proper/ shell reference, docs/studio-ui-study.md (THE CHROME LAW).

**Verification**: probe-chrome 11/11 (toolbar icons · device centered · white panels · blue Save · shelf tiles · layer icons · card shadows · titled inspector · journal-driven undo/redo · preview untouched · zero console errors); all interaction probes re-greened on the new geometry; batteries 13/30/59; fleet 47/47; deployed and live-checked.

| shot | shows |
| --- | --- |
| FEATURE-032-wix-chrome.png | the full Wix-exact chrome with the drag ghost mid-flight |
