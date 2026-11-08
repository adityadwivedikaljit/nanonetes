# FEATURE-072 — Every saved site at its own subdomain: <slug>.nanonetes.com

**The Wix pattern, complete:** every studio site publishes at
`<slug>.nanonetes.com` — the author saves, the subdomain comes alive
automatically. No manual DNS, no deploy step.
**Commits:** `906b9ba` (the subdomain route) · `50e36fe` (the domain attach)
**Gates:** ALL GREEN, live on nanonetes.com
**The live proof:**
- `probe-edge.nanonetes.com` → 200, *"The Edge Save Works"*
- `probe-ladder-site.nanonetes.com` → 200, *"The Ladder Site"*
- `anjali.nanonetes.com` → 200 (the roster sites unchanged)
- an unknown subdomain → the honest 404

## The build

1. **The wildcard CNAME** `*.nanonetes.com → nanonetes.pages.dev` — created
   live via the CF API (the first attempt tripped the 100-char comment cap).
2. **The subdomain route** in the worker: an unknown `*.nanonetes.com`
   naming a KV site composes it server-side and serves. Nothing found = the
   honest 404, never brand content (the existing law holds — the roster
   sites keep their static serving).
3. **The auto-attach on save**: the worker's save handler creates the DNS
   record (the CNAME per slug) via the CF API with the project's own
   server-side credentials (the Pages env: `CF_GLOBAL_KEY`/`CF_EMAIL`,
   behind the admin gate). A failure never blocks the save — the next save
   retries.
4. **The DNS attach suffices**: the Pages-domain attachment isn't required
   for worker-routed hosts — the CNAME + the worker handling every zone
   host delivers. (The Pages domains API also rejects wildcards; the
   per-slug DNS record is the working design.)

## The scoped-token lesson

The scoped API token minting failed twice — the Cloudflare user-token API
can't use granular resource scopes when authed by the global key. The
v1: the project's own credentials in the Pages env (server-side only,
behind the admin gate), noted honestly. The scoped-token refinement is a
hardening item.

## The two-day ledger, closed by this feature

The full product story is now live end to end: **the author edits in the
studio → saves → the site is live at `<slug>.nanonetes.com` for the world
→ the clients' edits ride the same save.** Wix's publish model, ours.
