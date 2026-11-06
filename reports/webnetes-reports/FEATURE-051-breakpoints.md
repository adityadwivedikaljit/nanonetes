# FEATURE-051 — Per-breakpoint design: the device toggle IS the editing context

**Issue:** #40 (EPIC: per-breakpoint responsive design — census #48's core Wix loop)
**Commits:** `095f5bd` (the slices) · `48ca90b` (atlas lint unblock, another lane's parked `buildTabs`)
**Probe:** `browser/cdp/probe-breakpoints.mjs` — **GREEN**, all four gates, zero console errors
**Gates:** ALL GREEN, live on nanonetes.pages.dev
**Shots:** `FEATURE-051-breakpoints-tablet.png` (the tablet context, visible) · `FEATURE-051-breakpoints.png` (back on desktop)

## The law

Switching the device toggle switches **what your edits mean**. On tablet, a
TEXT SIZE edit lands in that instance's tablet override; the desktop value is
untouched; the composed page carries `@media (max-width:768px)` scoped to the
section's own id. The chrome says so everywhere: the **EDITING TABLET** chip,
the canvas narrowing, and the panel's group reading **DESIGN (TABLET)**.

## Three lies the epic uncovered

1. **The wire stripped every override.** `pageModelFromRaw` had no bp
   handling — the studio edited bp happily in memory, and `/api/save`
   silently dropped it all. The validator now carries `bp` under the same
   shape law as `style`, plus the per-bp size/pos — a violation is a named
   TypeError.
2. **The writer ate the overrides on every compose.** §88, third strike:
   `runCompose` rebuilds the slots every pass and carried
   hidden/locked/style/size/pos — not `bp`. It carries every deliberate
   model field now.
3. **The panel lied about context.** W/H/X/Y wrote the *global* size/pos
   even on tablet. The DESIGN group is bp-complete: every row writes the
   active override, and an **inherited** field (no override set here) shows
   the desktop's value dimmed — the truth, marked.

## Full parity

The bp override type and the `@media` emission carry **every field the
DESIGN group writes** — fontFamily, border, corners, shadow, z-order join
the original nine, plus the freeform size/pos. A row that writes a field
compose drops is the writer's lie; there are none left.

## Probe gates

1. **context** — the toggle flips `activeBp`, the chip reads "editing
   tablet", the group reads DESIGN (tablet).
2. **edit** — TEXT SIZE 40 on tablet lands in `bp.tablet.fontSize`, desktop
   style stays `undefined`, the composed HTML carries the scoped
   `@media (max-width:768px){#proof-n{font-size:40px}}`.
3. **wire** — save → load keeps the override (`bp.tablet.fontSize === 40`
   on the loaded model).
4. **desktop** — back on the desktop toggle the panel shows the desktop
   truth, the tablet value nowhere in sight.
