# Nanonetes — Engineering Standards

Written 2026-09-23 (agent004). Enforced on every new build and every remediation pass.
Reference library cloned at `resources/teachers/` (Tony Alicea's own course repo + top student
notes; Joseph Heidari's cpeak-code, node-networking, understanding-streams-final, node-1m-rps).

## 1. HTML — the Tony Alicea rules (non-negotiable)

1. **Semantic elements first; `<div>` is the last resort** — use it only when no semantic
   element exists for the grouping (`header, nav, main, section, article, aside, footer,
   figure, blockquote, ol/ul, dl, table`).
2. **Every thematic grouping of `<body>` is a `<section>` with an `id`** — the page outline
   must read like a document outline.
3. **Class names describe what the thing IS, never what it looks like** — `class="fees-table"`,
   `class="crisis-note"`, never `class="big-red-box"`. Visual aspiration classes are a defect.
4. Accessibility is not a feature: one `h1`, logical heading order, alt text that means
   something, `:focus` visible, `aria-` only where semantics can't speak.
5. No presentational attributes, no inline styles except genuinely dynamic values.

## 2. CSS — modern conventions, thoroughly used

- **`@layer`** (base, components, utilities) in every stylesheet — cascade intent made explicit.
- **Nesting** where it clarifies structure (baseline-stable in 2026 browsers).
- **`:has()`** for parent/state logic instead of JS class toggling where possible.
- **Container queries** (`@container`, `cqi`) for component-responsive layout — the component
  adapts to its slot, not just the viewport.
- Pseudo-elements/classes preferred over wrapper-element proliferation.
- One accent per site; system font stacks allowed; no external CDNs (sites must work offline).

## 3. JS

- Browsers' platform first (`fetch`, streams, `matchMedia`, `IntersectionObserver`) — no
  libraries for things the platform does.
- Every module has explicit error paths; no silent `catch {}`.
- State that matters persists (the dashboard lesson: localStorage + disk backup).

## 4. Per-site QA gates (build script refuses to pass without)

1. `node --check` clean on all JS.
2. 0 broken local asset references; 0 console errors in a real browser.
3. 390px viewport: zero horizontal overflow (automated scrollWidth check).
4. Booking compose verified: `wa.me` number matches the site's CONFIG and the CRM.
5. Roster entry exists; sync passes; site appears in brand roster and sitemap.
6. Standards audit: `<div` count vs semantic count reported; grep for appearance-words in
   class names (`big|red|left|small-box|…`) must be zero; `@layer` present.
7. **Responsiveness ladder (CEO rule 1px→∞, A9):** overflow gates sweep each site at
   **256 / 320 / 390 / 1440 / 3840 px** — clean ≥224px is guaranteed; below 224px pages
   degrade to graceful horizontal scroll, never clipped breakage. Fluid `clamp()`/
   `minmax(min(100%,…))`/`min-width:0` carry the layout between tiers; five-query
   media ladder sets the scale. Animations are frozen during measurement so
   entrance transitions can't fake overflow.
8. **Subdomain uniqueness (CEO rule, 2026-09-28): no two sites may share a subdomain,
   a slug, or a sub↔slug clash — globally unique across the entire roster, forever.**
   `deno task sync` hard-fails on violation (duplicate sub, duplicate slug, or a sub
   equal to another site's slug). Never "temporarily reuse" a subdomain; pick a new one.
7. Honesty system intact: every unconfirmed fact badged `sample`; fees source-linked.

## 5. Backend gates (nn-core / Workers)

- Every endpoint: input validated at the boundary; explicit error JSON shape; no `any`.
- Auth: HttpOnly `Domain=.nanonetes.com` cookie; admin = custom claim, checked server-side.
- Load-test with autocannon before any public launch (the 1m-rps discipline).
- No secrets in the repo — `.cloudflare-secrets.env` / `.firebase-service-account.json` stay
  at workspace root, gitignored.
