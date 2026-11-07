# FEATURE-064 — The edge save: the studio's Save works on production

**The demo-readiness finding:** production `/api/save` returned 405 — the
pitch's money moment ("change a headline, save, watch it go live") broke at
the beat that sells.
**Commit:** the worker gate + routes, the client header, the KV binding
**Gates:** ALL GREEN, live on nanonetes.com
**Probe:** the four live gates (below), run against production

## The law

The studio's Save works **on the edge**: the model lands in Cloudflare KV
under the site's slug, and `?slug=…` loads it back to anyone. The gate is
**the owner's Firebase ID token**, verified in the worker against Google's
public certificates — signature, audience, issuer, freshness, and the
**admin claim**. Anonymous saves are refused by name; the load is public
(the studio's own law: a site is read-only until it is built).

## The build

- **KV**: namespace `STUDIO_SITES`, bound in `wrangler.toml`.
- **The worker** (`_worker.js`): `POST /api/save` (auth → the slug law →
  the shape law → the 2 MB cap → KV put) and `GET /api/site/<slug>` (KV get,
  the honest 404 when unbuilt). No law battery runs on the edge — the client
  says *"saved · edge"* honestly instead of pretending.
- **The client** (`save.js`): attaches `Authorization: Bearer <idToken>` from
  `NN_AUTH.user`; a 401 flashes *"log in as the site's owner to save"*.
- **The Firebase cert parse**: Google publishes X.509 **certificates** — Web
  Crypto imports the SPKI inside them. A minimal DER TLV reader walks
  tbsCertificate to the child whose algorithm OID is `rsaEncryption`
  (distinguishing it from the cert's own `sha256WithRSAEncryption` by the
  OID's last byte) and imports exactly that SPKI.

## The four live gates

1. **anonymous** → 401 *"log in as the site's owner to save"*
2. **the admin save** (a minted admin token) → 200 ok
3. **the load back** → the model verbatim from KV
4. **the illegal slug** → 400 refused

## The demo flow, now real

Log in on nanonetes.com/studio → open a ready-made → edit anything → Save
(*"saved · edge"*) → share `?slug=<the-slug>` → it loads for anyone. The
pitch's central promise — *you edit, it's live* — is demonstrable to a
prospect on their own browser.
