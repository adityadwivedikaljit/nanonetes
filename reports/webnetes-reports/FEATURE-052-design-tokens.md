# FEATURE-052 — The design tokens: named text styles and swatches, edit-once-update-everywhere

**Issue:** #41 (EPIC: the design system — text styles, color swatches, classes)
**Commits:** `5c47934` (the tokens) · `0fcf369` (atlas lint unblock + the lane's swept painter, message amended)
**Probe:** `browser/cdp/probe-design-system.mjs` — **GREEN**, all five gates, zero console errors
**Gates:** ALL GREEN, live on nanonetes.pages.dev
**Shots:** `FEATURE-052-design-tokens.png` (the bound instance, the override in the field)

## The law

The site carries **named text styles** and **named swatches**. Edit a token
once — every bound instance moves. Bind from the element's DESIGN group
(TEXT STYLE select) and the color popover (the site's swatch chips). The
instance's own inline overrides always beat the token.

## The wire bug the epic flushed out first

`var(--accent)` — the role chips' binding, a **shipped** feature — was
refused by the color law on save. Every role-colored prop died at the wire.
The law accepts `var(--role)` and `var(--sw-slug)` references now.

## The model

- `model.design`: `textStyles[]` (name, family, size, weight, color,
  line-height) + `swatches[]` (name, color) — validator shape laws, plus the
  **slug collision law** (two tokens slugging the same would silently share
  a class; it's a named TypeError instead).
- **Round-trip**: the source of truth rides the html tag's
  `data-design` attribute — extract recovers it, compose re-emits, the byte
  law holds (`composePage(extractPage(html)) === html`).
- **Emission**: `--sw-*` vars beside the palette overrides in `:root`; the
  `.nn-ts-*` classes after every citizen's own style (equal specificity,
  last rule wins); a bound section's root tag carries the class.

## The cascade law (the screenshot taught it)

The first emission gave token classes descendant selectors
(`.nn-ts-x span{…}`) — the token **stomped the citizens' typography**: the
proof band's labels rendered huge, and the inline override only won at the
root. The law now: **a token binds the section ROOT only.** The citizens
keep their craft; the token is the default layer the root's text and
inheriting children follow; the instance's inline overrides always win.

## The panel

- **PAGE editor**: "Text styles" and "Swatches" managers — add, expand and
  edit in place, remove (removing a text style strips its bindings).
- **DESIGN group**: the TEXT STYLE select at the top of TEXT. Binding
  *applies the style* — the inline font props yield to the token (they can
  be re-set after, and then they win).
- **Color popover**: the site's swatch chips bind `var(--sw-slug)` —
  recoloring the swatch recolors every bound property.

## Probe gates

1. **manage** — "+ Add a text style" through the UI; the form names it
   Display and sets size 54.
2. **bind** — two proofs bound; both roots carry `nn-ts-display`; the
   emitted CSS is in the page.
3. **edit-once** — the token's size → 64; the composed CSS moves.
4. **override-wins** — the instance's TEXT SIZE 30 beats the class.
5. **wire** — save → load keeps the design, the bindings, the override.
