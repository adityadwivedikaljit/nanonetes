# Aside fleet — the standalone cash-cow sites (CEO order, 2026-09-28)

## What this is
47 non-psychologist sites (MUAs, bakeries, interiors, fitness, dental, salons…) that
were parked in `aside/` when the TAM narrowed to psychologists (commit `610237e`).
The CEO ordered them **live again, on their own subdomains, but permanently OUTSIDE
the Nanonetes platform**: no sign-in, no site editing, no auth chip, no platform
assets, no CRM entitlement — "mere cash cows for our operations".

## Architecture (two projects, one account)
| | nanonetes | aside-sites |
|---|---|---|
| Source | `public/` + `roster/` | `aside/` + `aside/aside-subs.json` |
| Pages project | `nanonetes` | `aside-sites` |
| Hosts | apex, www, **33 platform subs**, crm/auth | **47 aside subs** |
| Platform surface | auth, editing, CRM | **none — fully independent** |
| Deploy | `deno task deploy` | `deno task aside-deploy` |
| Build | — | `deno task aside-build` (stages `aside-sites/public/`) |
| Local preview | `deno task dev` (:8770) | `deno task aside-dev` (:8771) |

## The domain migration (done 2026-09-28, this is the load-bearing part)
Before: all 47 aside hostnames were attached to the **nanonetes** Pages project and
their DNS CNAMEs pointed at `nanonetes.pages.dev` — so they resolved but the brand
router 404'd them (they are not in the roster map).

Now: detached from `nanonetes`, attached to `aside-sites`, CNAMEs repointed to
`aside-sites.pages.dev`. Verified 47/47 live with their own titles.

Commands (idempotent, safe to re-run):
```bash
# 1. build + deploy the standalone fleet
deno task aside-deploy
# 2. attach the 47 hostnames to the aside project
deno task aside-attach          # needs CF_ACCOUNT_ID + CF_API_TOKEN (Pages:Edit)
# 3. point DNS at the aside project (dry-run first, then --replace)
deno task aside-dns              # dry run
deno task aside-dns -- --replace # repoint
```
If a domain is still attached to the wrong project, detach then attach via the API
with the Global Key (see `references` below) — always assert
`set(aside subs) ∩ set(roster subs) === ∅` BEFORE any detach.

**Safety rule:** never detach/attach a hostname without that disjointness assertion.
Platform subs are the product; aside subs are inventory. They must never be confused.

## Adding a new aside site
1. Drop the folder in `aside/<slug>/index.html` (self-contained; zero platform refs).
2. Add `{slug, sub, name}` to `aside/aside-subs.json`.
3. `deno task aside-build` — the build **fails** on any platform marker
   (`/assets/brand`, auth-slot, auth.js, NN_CONTACT, contact-test, `/battery`,
   `/brain`, links to nanonetes.com, the word "Nanonetes" outside the site's own
   footer line) or any absolute local href/src. That gate is the independence contract.
4. Deploy + attach + DNS as above.

## Platform-strip audit (proven by the build gate)
All 47 carry: zero auth chips, zero contact-test layers, zero brand assets, zero
battery/brain links, zero platform nav. Branding text that shipped with the
demonstration era was stripped at source (47 footer disclaimers, 19 meta
descriptions, 19 WhatsApp prefills de-branded).

## Known state
- 2 sites (Vijayta, Kavita) hold monogram placeholders pending photos.
- 14 demo-tier titles still carry pipeline jargon ("No Site - Bridal booking gap")
  — not Nanonetes-branded, so outside the strip mandate; rewriting real businesses'
  copy needs owner sign-off.
- Several demo-tier sites carry placeholder WhatsApp numbers (`919911122334`) —
  confirm before real customers arrive.

## References
- Manifest: `aside/aside-subs.json` (slug ↔ sub ↔ name, recovered from `610237e~1`).
- Build: `scripts/aside-build.mjs` · Preview: `scripts/aside-dev.ts`
- Infra: `scripts/attach-domains.mjs` (`--project-name`), `scripts/dns-cname.ts`
  (`--project`, `--replace`)
- Credentials: `/home/kaljit/dev/workspace/SECRETS.md`
