# Nanonetes — Backend & Auth Decision

Written 2026-09-23 (agent004). Governs all platform build (Phase C in platform-plan.md).

## 1. Verdict: Cloudflare hosts our entire backend, free

Same account, same deploy, ₹0/month:

| Service | Free tier (enough for us because…) |
|---|---|
| **Workers** | 100,000 requests/day, 10ms CPU/req — auth + CRUD + share links are microseconds of CPU |
| **D1** (SQLite) | 5GB storage, 5M row reads/day, 100k writes/day — hundreds of users × thousands of results fit for years |
| **KV** | 100k reads/day, 1k writes/day — sessions, share-link tokens, feature flags |
| **Durable Objects** | free (SQLite-backed) — live "view as" presence, form collaboration, rate limiting |
| **R2** | 10GB — portraits/artwork if we ever outgrow the repo |
| **Cron Triggers** | free — digest emails, data exports |

At 23 sites, ~570 leads, and our first ten paying clients, we will not approach these limits. Billing only becomes real if we enable Firebase Phone-Auth-style SMS spend — see §4.

## 2. Honesty: Workers is not Node.js — and what we keep from Cododev

Workers has no `fs`, no threads, no long-running process; Node code does not lift-and-shift. Joseph Heidari (agile8118) teaches Node through **building the framework yourself** — his Cpeak repos build routing, middleware and error handling from bare `http`, plus networking, streams with backpressure, worker threads for CPU-bound work, and a measured 1M req/s benchmark stack. We adopt the *teachings*, on Workers' terms:

| Cododev lesson | Our implementation |
|---|---|
| Build the framework so nothing is magic | **`nn-core`**: our own ~300-line router + middleware + validation layer on Workers' `fetch` handler (Cpeak-style, fully owned, zero dependencies) |
| Networking from first principles | `Request`/`URL`/`Headers` primitives used directly in `nn-core` — no framework hiding the platform |
| Streams & backpressure | Web `ReadableStream` for CSV export / result downloads |
| CPU-bound work → worker threads | Workers has no threads: keep heavy compute **client-side** (the battery already runs in-browser — by design), or offload to **Queues**/DO when needed |
| 1M RPS: stateless + measure | Handlers stay stateless (state in D1/KV); before each launch we load-test with autocannon against `scripts/dev-server` and production |
| Small single-purpose modules, explicit error paths | enforced in `engineering-standards.md` |

A literal Node server would need a second host (Oracle Cloud Always-Free ARM VM is the only genuinely free option) and brings patching, SSL and uptime ops with it. Decision: **Workers + nn-core + D1/KV/DO**. The Cpeak-style framework-building lives inside nn-core — his pedagogy, our production.

## 3. Identity: one login across all of nanonetes

- **Firebase Auth** is the identity core (dwikaljit@gmail.com project): email+password, email-link OTP (free, day one), Google, GitHub, Facebook, Apple — all native, all managed, no passwords of ours to store.
- **"Sign in with nanonetes"**: `auth.nanonetes.com` (nn-core) verifies a Firebase ID token, then sets an **HttpOnly `Domain=.nanonetes.com` cookie** — every therapist subdomain is instantly signed in. No third-party cookies, no per-site logins.
- **ORCID** (researchers): first-class OAuth via our Worker → minted session. **Academia.edu, ResearchGate, Google Scholar: no public OAuth exists** — declined honestly, revisit if they ever publish one.
- **Admin**: custom claim `admin:true` seeded for `dwikaljit@gmail.com` (revocable, audited). Master dashboard checks the claim, never the email.
- **Phone SMS OTP**: email-only at launch. SMS via **MSG91** (~₹0.19/SMS, DLT-compliant for India) when first revenue lands — Firebase's own phone auth would force Blaze billing; MSG91 keeps us cost-master.
- **Profiles** (item 16): D1 tables `users`, `profiles`, `results`, `shares`, `appointments`, `forms`, `form_responses` — result records land on the profile at the right place (battery run → results timeline; brain region opens → activity log).

## 3b. Live auth scope (locked by CEO, 2026-09-28)

**Live:** email+password (managed: reset + verification), Google sign-in, 180-day
sliding sessions, explicit sign-out (POST /auth/signout), admin claim on
dwikaljit@gmail.com AND the test admin `admin@test.com` (password `root1234`, kept
per CEO; e2e account `e2e@nanonetes.test` kept for the binding suite).
**Deliberately skipped (CEO order, B1):** Apple, Facebook, GitHub, ORCID buttons —
backend supports them; revisit on CEO's word.
**Deferred by decision:** SMS OTP (MSG91, post-revenue); Academia/ResearchGate/
Google Scholar (no public OAuth exists). Email-link passwordless: console-enabled,
client flow not yet built — queue behind B1.

## 4. What this requires from Aditya

1. Create the Firebase project with dwikaljit@gmail.com (console.firebase.google.com), enable Authentication → Email link, Google, GitHub, Facebook, Apple.
2. Download the **service account JSON** (Project settings → Service accounts) and drop it at `/home/kaljit/dev/workspace/.firebase-service-account.json` (gitignored, same discipline as Cloudflare secrets).
3. Optional: drop the Cododev course PDFs into `resources/teachers/` — I have Heidari's actual GitHub code (cpeak, streams, networking, 1m-rps) and will study those regardless; the videos would add his narration and quirks.
