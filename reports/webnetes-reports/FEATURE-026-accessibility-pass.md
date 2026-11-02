# FEATURE-026 — QA: the accessibility pass

**Status**: GREEN (verified-as-is + pinned) · **Employee**: aditi-a11y (COO solo) @ campaign dwfrun-2a80997c · **Issue**: #26

The probe asserts the bar, forever: **92 interactive controls in the chrome, zero without an accessible name** (aria-label, title, text, or placeholder); **the layers reorder works by keyboard alone** (focus a row's ↑, Enter — the row moves one slot through the journaled path); **focus never traps** (25 Tabs from the palette input cycle free); zero console errors. No code changes were needed — every package along the way shipped its labels and keyboard paths; this probe pins the bar so it cannot regress silently.

**Verification**: probe-a11y.mjs 4/4 (named controls · keyboard reorder · no focus trap · zero errors); studio battery 13/13.

| evidence | shows |
| --- | --- |
| probe output (release/evidence/aditi-a11y.md) | 92/92 named, the keyboard move, the free focus cycle |
