# FEATURE-078 — the UI Components family of eighteen

**The order:** *"Get me all UI Components."*
**Commit:** `304723a`
**Probe:** `browser/cdp/probe-uicomps3.mjs` — **GREEN**, all three gates, zero console errors
**Shots:** `FEATURE-078-family18.png` (the six newest composed on the
canvas: the checked set 1,3, the list box, the tag pills, the captcha box)

## The family, complete

Twelve → **eighteen** atomic interactive citizens (category UI Components):

**v1 (FEATURE-070):** Text Input · Dropdown · Slider · Toggle · Checkbox · Rating
**v2 (FEATURE-077):** Text Area · Number Input · Radio Group · Date · File Upload · Search
**new:** **Checkbox Group** (any number carry checks — the picked set as
comma positions) · **Time** · **Multi-Select** (the native list box, rows
shown) · **Tags** (the chips) · **Captcha** (the bot-check box) ·
**Autocomplete** (the native datalist behind the field)

One grammar holds across all eighteen: the small-caps label above, the
hairline field below, the help under — the DESIGN group dresses them like
every other section. v1 collects nothing (no backend); a Submit pairs when
the author needs one.

## The law

- Same **anchor-slice extracts**: the checks recover the checked POSITIONS
  from the rendered inputs, the tags from the chips, the suggestions from
  the datalist's options — order-agnostic, immune to the style injection.
- The family-wide round-trip net now covers **all eighteen** — every prop
  byte-exact, first run.
- The **boot-artifact law** obeyed end to end: engine rebuild AND
  dev-server restart before any probe (the stale-manifest crash from the
  twelve turn stays caught).

## Probe gates

1. **render** — the checked set `1,3` lands on Henna + Nails, the
   multi list box at 3 rows, the chips verbatim, the datalist id wired,
   the captcha box + line verbatim.
2. **the shelf** — all eighteen in the UI Components chip.
3. **the wire** — save → load keeps every kind, the checked set, the tags.
