# FEATURE-050 — The visible form: the Contact Form a visitor can actually use

**Report:** *"I am sure you will agree this is no way to add a contact form. Is it?"*
**Commit:** `2b5d38a`
**Probe:** `browser/cdp/probe-contact.mjs` — **GREEN**, all gates, zero console errors
**Gates:** ALL GREEN, live on nanonetes.pages.dev
**Shots:** `FEATURE-050-contact-form.png` (in this folder)

## The law

A contact form a visitor cannot see is not a form. The fields drew
borderless-transparent by default (the `underline` style) — floating labels
over empty space. Now:

- **Boxed is the default** — a visible 1px border, rounded corners, a
  paper-tinted fill the eye can rest on.
- **The underline is the deliberate quiet choice** — Field style (Advanced),
  and the option order leads with the default.

## The deeper bug the report uncovered

`fieldStyle` was baked into the citizen's `<style>` block — and **every
contact instance emits its own block**. The demo's own footer contact
(default) emitted its block *after* a placed instance's, and CSS cascade
rules made the last block win for **every** contact on the page. A placed
form's field-style choice could never survive the demo's own band.

The fix: the choice rides the **element's class** (`is-boxed` /
`is-underline`), both variants live in the sheet exactly once — a
per-instance choice can never fight another instance's block again.

## Two more lies closed in the same pass

- **The compose round-trip lost the choice**: `extract` never read
  `fieldStyle`, so a saved-and-reloaded page forgot it. It doesn't now.
- **The panel showed voids**: BUTTON TEXT and INTRO NOTE read `""` while the
  page rendered "Say hello" / "Write two lines — …". The panel now shows the
  **effective value** everywhere (draft, else the citizen's default) —
  `effVal(p, target, c)` for text/url/enum/longtext inputs.

## Probe gates

1. **boxed default** — computed border solid 1px, radius 6px, tinted fill.
2. **panel truth** — band title, intro note, button text all show the
   effective values.
3. **underline per-instance** — switching Field style flips only that
   instance (border-top none, bottom hairline), even with the demo's own
   contact on the page.
