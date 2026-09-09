# Hosting nanonetes.com + hundreds of subdomains — for ₹0

The question: *"I have a domain at GoDaddy, a coded website, no money — where and
how do I host the main site and hundreds of subdomains I'm about to spawn?"*

Short answer: **Cloudflare's free tier, with DNS moved from GoDaddy to Cloudflare.**
It is the only free stack that scales to *hundreds* of subdomains without per-site
work, and this repository is already built for it.

---

## The options, honestly compared

| Option | Cost | Custom domains | Subdomain at scale | Catch |
|---|---|---|---|---|
| **Cloudflare Pages + CF DNS** | **₹0/mo** | 100 hostnames per project, free SSL each | **Unlimited** via one wildcard DNS record + worker route | Nameservers must move from GoDaddy (free, one-time) |
| GitHub Pages | ₹0/mo | 1 custom domain per repo | One repo **per site** (hundreds of repos — scriptable but ugly); no wildcard on free | Bandwidth ~100 GB/mo soft cap; no edge logic |
| Netlify free | ₹0/mo | Free per site | Wildcard subdomains are a **paid** feature | 100 GB/mo bandwidth cap |
| Vercel hobby | ₹0/mo | Free per site | Wildcards are paid | ToS: hobby tier is **non-commercial** — pitching investors makes you commercial. Risk of suspension. Avoid. |
| Render / Railway / Fly.io free tiers | ₹0 → pauses | Yes | Per-service | Instances sleep/expire; made for apps, not static fleets |
| Your own PC + Cloudflare Tunnel | ₹0 | Yes | Unlimited | Your laptop must never sleep. Not something you demo to investors. |

**Verdict:** Cloudflare. Concretely what you get free:

- Static requests + bandwidth: **unlimited** (no 100 GB meter)
- SSL for apex + every attached subdomain: **free, automatic**
- DNS: fastest anycast network, and Cloudflare has strong presence in India —
  your Lucknow/Delhi patients load the sites fast
- Email routing: `hello@nanonetes.com` → your Gmail, free (set up later in the dashboard)
- The scale path to hundreds of subdomains is a *single wildcard record* (see below)

GoDaddy keeps doing what you paid it for: **registering the domain**. Registration
and DNS are separate things — you're only moving DNS, not transferring the domain,
and moving DNS is free and reversible.

---

## Architecture already built in this repo

One deploy serves everything. `public/_worker.js` reads the incoming hostname:

```
nanonetes.com            → public/index.html          (brand site)
www.nanonetes.com        → brand site
anjali.nanonetes.com     → public/therapists/anjali-gupta/
vineeta.nanonetes.com    → public/therapists/vineeta-motiani/
<unknown>.nanonetes.com  → 404 page
```

Adding clinician #18 is: drop their folder in, run `deno task add-therapist -- …`, deploy,
attach one hostname. No new pipelines, no new accounts, nothing to pay.

When you outgrow ~100 hostnames per project, the wildcard upgrade is one step:

1. In Cloudflare DNS, add a single record: `*` (wildcard) → the Pages project.
2. Free Universal SSL already covers `*.nanonetes.com` (first-level wildcard).
3. Route `*nanonetes.com/*` at the worker if you later need dynamic logic per-host.

After that, spawning subdomain #500 is *zero* DNS work — any hostname at all just
starts working if its site exists in the router map.

---

## Setup runbook (one-time, ~30 minutes of human attention)

### Step 0 — who does what
The machine (agent) can do: the site, the deploy, the scripts, the GitHub repo.
Only you can do: **prove you are you** — a Cloudflare account login and the
GoDaddy nameserver change (both browser clicks in your Firefox; no passwords ever
need to be shared with the agent).

### Step 1 — Cloudflare account (free)
In Firefox: <https://dash.cloudflare.com/sign-up> → sign up with
`dwikaljit@gmail.com`. Skip all upsells; the **Free ₹0 plan** is all we need.

### Step 2 — authorize the deploy tooling
This repo's scripts talk to Cloudflare through `wrangler` (fetched on demand —
the repo has no `node_modules`). Two options:

- **Browser login (easiest):** run `deno run -A npm:wrangler login` — it prints a
  URL; open it in any browser, approve, done. (The agent can run this for you and
  hand you the URL.)
- **API token (for `deno task attach`):** dash.cloudflare.com →
  profile → API Tokens → Create Token → permissions **Account → Cloudflare Pages → Edit**.
  Then: `CF_ACCOUNT_ID=<id> CF_API_TOKEN=<token> deno task attach`
  (Account ID is on the dashboard's right rail / Workers page.)

### Step 3 — add the domain in Cloudflare
Dashboard → **Add a site** → `nanonetes.com` → **Free plan**. Cloudflare scans your
existing DNS (it's nearly empty — fine) and shows you **two nameservers**, e.g.
`ada.ns.cloudflare.com` and `lee.ns.cloudflare.com`. Write them down.

### Step 4 — GoDaddy: hand over the nameservers
GoDaddy → My Products → nanonetes.com → **DNS** → **Nameservers** → Change →
*Enter my own nameservers (advanced)* → paste the two Cloudflare nameservers → Save.
Delete any GoDaddy "parked" records if prompted — irrelevant either way, GoDaddy's
DNS goes inert the moment the nameservers point at Cloudflare.

Propagation: usually active in under an hour (you'll get the "nanonetes.com is now
active" email). The domain remains **registered at GoDaddy** — renew it there as usual.

### Step 5 — deploy
```bash
cd ~/dev/nanonetes
deno task deploy    # syncs roster, deploys → https://nanonetes.pages.dev
```
The `.pages.dev` URL is live immediately — good for a sanity check before DNS.

### Step 6 — attach the hostnames
With the zone active on Cloudflare and the project deployed, attaching a hostname
also auto-creates its DNS record:

```bash
# the first three the boss asked for:
CF_ACCOUNT_ID=… CF_API_TOKEN=… deno task attach -- anjali aprajita vineeta

# or everyone at once (apex + www + all 17):
CF_ACCOUNT_ID=… CF_API_TOKEN=… deno task attach
```

Certificates issue within minutes. Then:

- <https://nanonetes.com> — brand site
- <https://anjali.nanonetes.com> — Dr. Anjali Gupta's practice
- <https://aprajita.nanonetes.com> — Dr. Aprajita Khanna
- <https://vineeta.nanonetes.com> — Vineeta Motiani
- …and the other thirteen, all live in the same deploy.

### Monthly bill
₹0 hosting + ₹0 DNS + ₹0 SSL + ₹0 email routing. Your only cost anywhere in this
system is GoDaddy's own yearly domain renewal (which you pay regardless of host).

---

## Plan B (if you refuse to touch nameservers)

Keep GoDaddy DNS, host on **GitHub Pages**: this repo can be split so each
`public/therapists/<slug>` becomes its own repo with a `CNAME` file; you'd add
records by hand at GoDaddy (apex A records `185.199.108-111.153`, one CNAME per
subdomain → `adityadwivedikaljit.github.io`). Works, free, but: 17+ repos, manual
DNS per clinician forever, no wildcard ever, no worker routing. It exists as a
fallback, not as the plan.
