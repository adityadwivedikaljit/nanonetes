# FEATURE-061 — Absolute mode: the freeform canvas's last degree

**Issue:** #38 (EPIC: the freeform canvas — absolute positioning mode) — **closing the epic**
**Commit:** `9dc9c33`
**Probe:** `browser/cdp/probe-absolute.mjs` — **GREEN**, all three gates, zero console errors
**Gates:** ALL GREEN, live on nanonetes.pages.dev
**Shots:** `FEATURE-061-absolute.png` (the FREE row, the state restored)

## The law

**FREE (FLOW / ABSOLUTE)** in LAYOUT & SIZE: absolute pulls the element out
of the flow — `position:absolute` at its X/Y **inside the slot** (the slot
is the containing block: `position:relative` on `.nn-slot` in the base
CSS). FLOW restores `relative`. No pos set? It parks at 0,0 (px-consistent).

The drag and resize handlers already post `nnMove`/`nnResize` as pos
deltas — they work identically in absolute mode; nothing new to wire.

## The wire

`style.absolutized` is a true-only flag (the editor flags' law); the style
marker carries it; the writer's wholesale style carry covers it.

## The epic's full shape (what #38 shipped across its life)

1. Drag with ghost + insertion line (FEATURE-015)
2. Resize handles, 8 directions (FEATURE-038a)
3. Snap guides + drop targets (FEATURE-017)
4. The freeform W/H/X/Y/Z rows (ISSUE-48)
5. **Absolute mode** — this package

## Probe gates

1. **absolute** — the panel's ABSOLUTE + Y=60 → `position:absolute`,
   computed `top: 60px`.
2. **wire** — save → load keeps `absolutized: true`.
3. **back** — FLOW restores `relative`.

*(The screenshot needed a fresh Chrome — the day-long shared session's
compositor timed out twice on `captureScreenshot`; the third run, on a
revived Chrome, took it clean.)*
