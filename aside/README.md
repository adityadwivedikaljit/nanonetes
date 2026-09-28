# aside/ — the aside fleet (47 non-psychologist sites)

Moved out of `public/` on 2026-09-23 when the TAM narrowed to psychologists.
On 2026-09-28 the CEO ordered this inventory LIVE again as an **independent
fleet** — a separate Cloudflare Pages project (`aside-sites`), zero platform
coupling: no sign-in, no auth chip, no contact-test layer, no Nanonetes
nav/branding, no CRM. Plain standalone business sites.

## Single source of truth

- `aside/<slug>/` — the sites (each a self-contained `index.html`)
- `aside/aside-subs.json` — the recovered slug → subdomain map, taken from
  `roster/sites.json` @ `610237e~1` (the pre-narrowing 69-site roster), so
  every site returns to its **former** `*.nanonetes.com` subdomain. All 47
  use the identity mapping (sub == slug); `dr-geetika-srivastava` was never
  in any roster and follows the same convention.

## Build + deploy

```bash
deno task aside-build    # assemble aside-sites/public/ (sites + _worker.js)
deno task aside-dev      # local router preview on http://localhost:8771
deno task aside-deploy   # assemble + wrangler pages deploy --project-name aside-sites
```

`scripts/aside-build.mjs` enforces the independence gate at every build: any
platform marker (`/assets/brand`, auth-slot, NN-CONTACT, contact-test,
`/battery`, `/brain`, links to nanonetes.com pages, "Nanonetes" branding
text) fails the build. The `© …· <sub>.nanonetes.com` footer line is the
site's own address and is allowed.

Do NOT restore these with `git mv` into `public/therapists/` — that would
put them back inside the platform deploy. Edits go here; `aside-deploy`
propagates them.
