# Brain deploy prep — pending merge 4e2c969 (1,664 graded pairs)

**Status: PREPARED, NOT EXECUTED.** The production deploy of the second
quarterly merge is the CEO's call. This runbook is everything needed to run it
through the gated pipeline when he gives the word.

## What is pending

Commit `4e2c969` on `main` ("brain(mindlink): the second quarterly merge — 82
round-4 rows across 44 regions; the full-bar reaches 27") carries the merged
corpus and the re-emitted data of record. Production (nanonetes.com) still
serves the pre-merge state — which is why the live instrument count looks
frozen to a visitor.

State of record on `main` (verified 2026-11-01 by the brain-revamp lane):

- `public/assets/brain/data/correlates.json` — `pairs: 1664`, `parts: 112`
  regions (110 atlas regions + the `ifgop`/`lc` structure addresses)
- full 5×3 bar: 27 regions · short cells: 85 · 55 instrument classes, 30 of
  them crosswalked to hosted battery modules
- `deno task test-models`: 105 passed, 0 failed (the pins listed above are
  asserted by `packages/mindlink/mindlink.test.ts`)

## The gated pipeline (exact commands)

```bash
# 1. the pre-deploy gates (typecheck + lint + models + worker battery + the
#    roster/auth e2e gates; the script boots dev server :8770 + Chrome :9222
#    itself when they are not already up)
bash scripts/pre-deploy-gates.sh

# 2. the deploy — bundles web/apps → public/assets/app, stages, ships to
#    Cloudflare Pages (it runs the gates itself unless SKIP_GATES=1, which
#    must stay unset)
deno task deploy
```

## What production should show afterwards

1. `/brain/` — a region card's "Instruments that touch this part" list reads
   the merged matrix (e.g. regions graded in round 4 gain their new rows).
2. `/instruments/` — the count line must read **51 hosted instruments · 1,664
   graded pairs across 112 regions**, all rendered from
   `hosted-instruments.json` + `correlates.json` (never hand-typed).
3. The brain page nav "Instruments" lands on `/instruments/`, not on a static
   hand-authored list.

## Rollback

Cloudflare Pages keeps per-deploy instant rollback (the dashboard's deployment
list → the previous production deploy → "Rollback to this deployment"). The
data files are additive JSON; no schema or secret migration is involved.

## Explicitly NOT done here

- No deploy was executed — the CEO reviews and pulls the trigger.
- No push to `main` from the revamp lane; every revamp change travels as a
  draft PR off `main`.
