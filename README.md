# Nanonetes

**nanonetes.com** — behavioural sampling for psychology and neuroscience.
Cloudflare Pages retains the existing portfolio. The dedicated Webnetes Worker serves the public product homepage, member Studio, knowledge routes and opt-in research services.

## Layout

```
public/
  index.html            brand site (with a live Stroop demo)
  404.html
  assets/brand/         brand styles + scripts (incl. generated roster.js)
  _worker.js            hostname router: <sub>.nanonetes.com → /therapists/<slug>/
  therapists/<slug>/    one self-contained static site per clinician (23 live)
roster/sites.json       single source of truth: slug ↔ subdomain ↔ name
roster/contact-test.json  test-contact toggle: ON → every booking link fleet-wide
                          points at the test phone/email; OFF (default) → dormant
roster/features.json    per-site feature switchboard (B6): disabled features are
                          removed from the built page + stashed; enabled = authored
roster/features-stash/  removed spans + reinsertion anchors per site (way back)
roster/embeds.json      embeddable-tool catalog (B7): 35 tools the admin console
                          can place into practitioner-site sections
scripts/
  sync-manifest.mjs     regenerates router map + brand roster from sites.json
  deploy.sh             sync + wrangler deploy to Cloudflare Pages
  attach-domains.mjs    attach hostnames (apex, www, subdomains) via CF API
  add-therapist.mjs     onboard clinician #18+ in one command
docs/HOSTING.md         hosting options + full setup runbook (₹0 stack)
```

## Public platform

`https://www.nanonetes.com/` is the product landing page. **Brain** is phase one of MindLink, not a clinical neurostimulation device. Neuroimaging uploads are roadmap, not a live service. The price book shows Free and four proposed USD monthly plans with dated local equivalents; there is no billing checkout.

**Personal Studio:** `https://studio.nanonetes.com/member/` connects through an existing Nanonetes Firebase login. Each verified UID has a distinct storage namespace; knowing a site URL grants no authoring authority. Five draft sites per member, generated `s-…-wn.nanonetes.com` addresses (or an available label ending `-wn`), email verification before public release, optimistic revisions and explicit publication. Server autosave and per-account encrypted device recovery are separate: only an acknowledged write is a cross-device save. The client portfolio and its APIs still require the administrator session.

**Instrument sharing:** `/platform/assignments/` on the brand site issues and manages adult, explicit-consent invitations. The recipient sees the sender’s verified email and the fields collected before consenting. The ordinary runner does not send responses to a sender. The invited runner uses real response arrays; partial observations remain partial, never inferred completed scores. Revoke an invitation to stop intake; delete it to erase access to its results. Shared observations expire after 30 days. An agent key cannot read them. No clinical monitoring or emergency response is offered.

**Agents and research:** `/platform/agents/` links both skills and the stdio adapter; `/platform/mcp` is stateless Streamable HTTP. The public projection links individual registry entries and bibliographic records. A member can issue a seven-day, revocable key for a single site's drafts; agent credentials cannot publish. `scripts/platform-knowledge.py`, `platform-prices.py`, and `platform-runner.py` generate the public metadata, proposed FX price book, and consent-specific runner. `scripts/platform-pack.py` admits only enumerated public assets on top of the isolated Studio release. Never deploy either SQL memory, vectors, recordings or a full workspace directory as static files.

**Customer domains:** ownership TXT instructions are available independently of activation. Production custom HTTPS requires Cloudflare for SaaS, a working CNAME target and active fallback origin, a zone-scoped custom-hostname API secret, and routing of customer hostnames to this Worker. Configure `CUSTOM_HOSTNAME_ZONE`, `SAAS_CNAME`, `CUSTOM_HOSTNAME_TOKEN` (Worker secret; do not commit it), and only then `CUSTOM_ROUTING_ACTIVE=1`. The application verifies TXT ownership, Cloudflare hostname and certificate status, exact CNAME, then a one-time code served at the customer's `/.well-known/webnetes-route`. Without these checks the custom mapping stays pending. Generated Nanonetes addresses do not depend on this entitlement.

## Webnetes Studio

The production editor's sole canonical origin is **https://studio.nanonetes.com/**. The public member workspace is separate from the Nanonetes client administration area. Sign in at `/studio/login.html` with an existing Firebase administrator account to search the client directory, open a site and page, or choose **Create site** for an unpublished project. **Save draft** is private; **Site release → Publish** shows the exact verified public destination before confirmation. **Rollback** moves the live pointer without discarding draft changes. Unmapped imports can be edited, but the server refuses to publish them to a guessed address. No client site is republished by installing Studio.

Google sign-in uses the Firebase project's existing Google web client. In Google Auth Platform → Clients → that web application, its **Authorized JavaScript origins** must include exactly `https://studio.nanonetes.com` (no path). Firebase accepting a return URL does not prove Google has authorized the JavaScript origin. A linked email/password provider is independent of that setting; neither provider grants access without the verified `admin: true` claim.

The dedicated `webnetes-studio` Worker and its SQLite Durable Objects do not share the Pages preview KV. Release using the private package assembled by `scripts/studio-release-pack.ts`, not `scripts/deploy.sh`. The Pages staging script excludes the Studio tree. Public targets are pinned by `scripts/studio-verify-targets.py`; immediately before a cutover, `scripts/studio-traffic.py plan` verifies the exact running version and zone route ownership. A successful cutover writes an operator-selected receipt. `studio-traffic.py rollback --receipt … --wrangler …` removes only the matching route IDs installed by that receipt; it does not delete drafts or roll back the brand deployment. For subsequent app-only updates, preserve those triggers (do not apply an empty routes configuration).

### Local development

Run `deno task studio-local` and open **http://127.0.0.1:8774/** for the client directory. **Open editor** edits the selected site's source; **View site** opens its local visitor copy. Expand the page count to open a specific page. **Save locally** writes imported-site changes under `.studio-local/client-edits/`, separate from the immutable snapshot in `.studio-local/client-library/`. To populate that snapshot on a fresh checkout of this workspace, run `python3 -I scripts/studio-client-import.py`. The local server must be running to use these links.

**New blank site** opens the composition editor. Its projects live under `.studio-local/aside/`; an unnamed project acquires a URL after its first autosave. **Publish locally** writes a visitor page to the same local store. Neither editor commits or deploys.

In **Add Elements → Catalogue**, search or filter by category, subcategory and group. **Preview** opens a working specimen and its source record. **Insert** creates an independent placement. Select it and use **Elements** for text, links, attributes and structure; **Tokens** for the component’s declared `--c-*` properties; **Source** for HTML, CSS and behavior. **Apply changes** records an undo step. On small screens use **Shelf**, **Canvas** and **Inspector** to switch views.

**More → Download page HTML** exports the composed page without editor controls and embeds packaged component media. Remote media is blocked by default; **Inspector → Source → Allow linked media** opts the selected placement into HTTPS media. External services, upstream stylesheets and missing assets are not made offline by exporting. Check each component’s declared license and media rights before public use.

The installation reads `public/studio/canon-data/index.json` and loads immutable packs on demand. `canon-snapshot/originals/` contains copies of the original component sources, not generated runtime code. `python3 -I scripts/canon-import.py --check` rebuilds in a temporary directory and compares bytes without updating the installed snapshot. `node scripts/canon-test.cjs` checks every current entry’s mount and teardown in Chromium. Neither tool reruns the original visual parity audit.

## Commands

Deno-first (least-privilege permissions live in `deno.jsonc`). Every script is
plain ESM and also runs under Node as a fallback.

```bash
deno task sync                    # regenerate router map + brand roster
deno task dev                     # local preview: http://localhost:8770
deno task deploy                  # → https://nanonetes.pages.dev + custom domains
deno task contact                 # (re)inject the test-contact layer into all sites
deno task features                # apply the feature switchboard to all sites
deno run -A npm:wrangler login    # one-time Cloudflare authorization
CF_ACCOUNT_ID=… CF_API_TOKEN=… deno task attach          # attach all hostnames
CF_ACCOUNT_ID=… CF_API_TOKEN=… deno task attach -- anjali aprajita vineeta
deno task dns -- anjali           # create the CNAME for a subdomain
```

## Aside fleet (independent, non-platform)

The 47 non-psychologist sites in `aside/` deploy to their **own** Pages
project (`aside-sites`) and serve at their former `*.nanonetes.com`
subdomains with zero platform coupling — no sign-in, no auth chip, no
contact-test layer, no brand assets. See `aside/README.md`.

```bash
deno task aside-build    # assemble aside-sites/public/ (independence gate enforced)
deno task aside-dev      # router preview: http://localhost:8771
deno task aside-deploy   # assemble + wrangler pages deploy --project-name aside-sites
CF_ACCOUNT_ID=… CF_API_TOKEN=… deno task aside-attach   # attach the 47 hostnames
deno task aside-dns      # CNAMEs -> aside-sites.pages.dev (add --replace to repoint stale records)
```

## Test-contact layer (sharing sites for review)

Every therapist site carries a marked `<!--NN-CONTACT v1-->` block before
`</body>`, stamped from `roster/contact-test.json` by `deno task contact`
(deploy re-stamps it automatically). With `testMode: false` (default) the
block is dormant — no listeners, hrefs byte-identical to authored markup.
Flip `testMode: true`, run `deno task contact`, deploy, and every booking
channel (static `wa.me`/`tel:`/`mailto:` anchors **and** the 13 sites whose
booking forms compose WhatsApp links via `window.open`) lands on the test
contacts instead of real clinicians. Flip back + re-run when done; per-site
overrides go under `"sites"`. Verified end-to-end by
`node tests/contact.e2e.mjs` (19 assertions; needs `deno task dev` + CDP
Chrome on :9222).

## Feature switchboard (per-site on/off, B6)

`roster/features.json` carries one flag per feature (booking, crisisNote, fees,
faq, testimonialsSlot, blogLink) with a global default plus per-site overrides
under `"sites"`. `deno task features` (also run by deploy) applies it:
**enabled = authored markup — the script writes nothing for a default-config
site.** A disabled feature's elements are removed from the page (element-level,
never whole sections — booking forms share sections with crisis cards) and the
exact removed bytes are stashed in `roster/features-stash/<slug>.json`;
re-enabling restores them verbatim, byte-identical, proven by test. Sites with
≥1 live removal carry a marked `<!--NN-FEATURES v1-->` block that redirects
deep links to removed views. Crisis helplines (Tele-MANAS 14416, Kiran
1800-599-0019, iCall 9152987821) are never touched by the booking flag. The
admin console's Feature switchboard card drives this through the local control
plane (`GET/POST /api/features[/<slug>]`, every flip auto-commits as
`cp(feature): <slug> — <flag> ON|OFF`). `testContact` is deliberately NOT a
flag here — the contact toggle belongs to `roster/contact-test.json`; this
board only links to it. Verified end-to-end by `node tests/features.e2e.mjs`
(30 assertions; needs `deno task dev` + CDP Chrome on :9222).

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

## Standards gate (standing — run after ANY therapist-site edit)

```bash
deno run --allow-read=. scripts/section-audit.mjs        # exit 0 = sectioning conformant (item 20)
deno test --allow-read=.. --allow-run --allow-env --allow-net tests/section-gates.ts [slug …]                    # browser battery: errors, 320/390/1440
                                                         # overflow, NN_CONTACT dormant, booking
                                                         # hrefs byte-identical, section ids
```

Every therapist site is fully sectioned (`<section id>` per thematic block,
meaning-named classes, `@layer` stylesheets — 23/23 conformant since
2026-09-25). New sites join the roster already conformant, and `deno task
contact` covers them automatically (the injector reads the roster). Section
ids are C4's data-addressable units — semantic and stable, never cosmetic.

## Rules the sites follow

- All asset paths relative (`assets/x.jpg`, never `/assets/x.jpg`) so one router
  can serve every site from its own hostname root.
- Roster data lives only in `roster/sites.json`; never edit generated files
  (`roster/site-map.js`, `public/assets/brand/roster.js`).
- The Stroop demo and every clinician site are fully client-side; no analytics,
  nothing leaves the browser.


## Tool embeds (item 21, B7)

`roster/embeds.json` is the catalog of Nanonetes' own tools the admin can place
into any practitioner site's sections from the console: the brain atlas, all 33
battery instruments, and practitioner questionnaire form links (`/f/<token>`).
The admin console's **Tool embeds** card drives it through the local control
plane (`GET /api/embeds`, `GET/POST /api/embeds/<slug>`, `POST
/api/embeds/<slug>/remove`; every change auto-commits as
`cp(embed): <slug>#<sectionId> — <tool> applied|removed`). An embed is ONE
marked block inserted at the end of the chosen section (default place: the
intro section) carrying the full spec as `data-nn-*` attributes; the shared
runtime (`public/assets/brand/nn-embed.js`, inlined per page in a marked
`NN-EMBED-RUNTIME` block iff embeds exist) lazy-mounts it into a sandboxed
cross-origin iframe. **Headerless contract:** every tool src carries its
`?embed=1` mode — the frame renders ONLY the instrument (no nanonetes nav, no
sign-in, no back-links), nothing else of the platform. Removal is
byte-identical; hidden sections (B5 markers) and sections removed by a B6
feature flag refuse to host embeds server-side. Verified by
`node tests/embed-endpoints.test.mjs` (29, real token) and
`node tests/embeds.e2e.mjs` (39, 3 site vintages incl. overflow 256–3840 with
embeds active; needs `deno task dev` + CDP Chrome on :9222).
