# Nanonetes

**nanonetes.com** — behavioural sampling for psychology and neuroscience.
One Cloudflare Pages deploy hosts the brand site and every clinician's practice
site at its own subdomain.

## Layout

```
public/
  index.html            brand site (with a live Stroop demo)
  404.html
  assets/brand/         brand styles + scripts (incl. generated roster.js)
  _worker.js            hostname router: <sub>.nanonetes.com → /therapists/<slug>/
  therapists/<slug>/    one self-contained static site per clinician (17 live)
roster/sites.json       single source of truth: slug ↔ subdomain ↔ name
scripts/
  sync-manifest.mjs     regenerates router map + brand roster from sites.json
  deploy.sh             sync + wrangler deploy to Cloudflare Pages
  attach-domains.mjs    attach hostnames (apex, www, subdomains) via CF API
  add-therapist.mjs     onboard clinician #18+ in one command
docs/HOSTING.md         hosting options + full setup runbook (₹0 stack)
```

## Commands

Deno-first (least-privilege permissions live in `deno.jsonc`). Every script is
plain ESM and also runs under Node as a fallback.

```bash
deno task sync                    # regenerate router map + brand roster
deno task dev                     # local preview: http://localhost:8770
deno task deploy                  # → https://nanonetes.pages.dev + custom domains
deno run -A npm:wrangler login    # one-time Cloudflare authorization
CF_ACCOUNT_ID=… CF_API_TOKEN=… deno task attach          # attach all hostnames
CF_ACCOUNT_ID=… CF_API_TOKEN=… deno task attach -- anjali aprajita vineeta
deno task dns -- anjali           # create the CNAME for a subdomain
```

The `dns` task reads the Global Key from
`~/dev/workspace/.cloudflare-secrets.env` (`CF_GLOBAL_KEY`, `CF_EMAIL`) —
that file lives outside this repo and must never be committed.

Test the router locally with `curl`:

```bash
curl -s -H "Host: anjali.nanonetes.com" http://localhost:8770/ | head -3
```

## Adding a clinician site

1. Put the finished site in `public/therapists/<slug>/` (index.html + style.css +
   script.js + assets/, all **relative paths** — that's what makes subdomain
   serving work).
2. `deno task add-therapist -- <slug> <sub> "Dr. Full Name" "Tagline" "Specialty · City"`
3. `deno task deploy`
4. `deno task attach -- <sub>`

## Rules the sites follow

- All asset paths relative (`assets/x.jpg`, never `/assets/x.jpg`) so one router
  can serve every site from its own hostname root.
- Roster data lives only in `roster/sites.json`; never edit generated files
  (`roster/site-map.js`, `public/assets/brand/roster.js`).
- The Stroop demo and every clinician site are fully client-side; no analytics,
  nothing leaves the browser.
