# Workers — the nanonetes backend (Phase C1)

Two pieces, both zero-dependency:

- **`nn-core/`** — our owned API framework (Cpeak-style): method+pattern
  router, middleware chain, boundary JSON validation, and ONE exact error
  shape `{error:{code,message}}` (+ optional `issues` on validation_failed).
  Four modules you can read in one sitting: `router.js`, `middleware.js`,
  `validate.js`, `errors.js`.
- **`api/`** — the `nanonetes-api` Worker. Workstream 1 ships framework +
  D1 schema + health route. Workstream 2 adds auth'd endpoints
  (`/api/me`, `/api/profile`, `/api/results`, `/api/admin/*`) on real
  Firebase ID-token verification + KV sessions.

## Commands (from `workers/api/`)

```bash
node --test test/                                   # framework + schema tests (node:test + node:sqlite)
npx -y wrangler d1 migrations apply nanonetes --local   # apply schema to local D1
npx -y wrangler dev                                 # local worker at :8787 (local D1/KV)
npx -y wrangler d1 create nanonetes                 # WS2: create the real database (then set database_id)
npx -y wrangler d1 migrations apply nanonetes --remote
npx -y wrangler deploy                              # WS2 gate — after curl proofs pass locally
```

## The error contract (every failure, no exceptions)

```json
{ "error": { "code": "validation_failed", "message": "Request body failed validation.", "issues": { "email": ["email must be a valid email address."] } } }
```

500s log the detail (with `x-request-id`) and return a generic message —
internals never leak. Every response carries `x-request-id`.

## Schema (migrations/0001_init.sql)

`users, profiles, results, shares, appointments, forms, form_responses` —
FKs enforced, timestamps unix seconds, JSON payload columns validated at
the boundary before insert. `users.is_test` flags C4 seed bots (never
billable, wipeable).
