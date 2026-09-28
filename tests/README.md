# Nanonetes — test suites (dev tooling only; never deployed)

| Suite | Checks | Runs against |
|---|---|---|
| auth.e2e.mjs | 19 live auth assertions | local (:8770) or prod URL arg |
| contact.e2e.mjs | 19 contact-layer lifecycle | local dev server |
| control-plane.test.mjs | 7 control-plane policy | local |
| pipeline.test.mjs | 11 reassignment pipeline | local |
| crm.test.mjs | 4 CRM gating + dataset | local |
| profile.test.mjs | 7 A4 identity fields | local |
| section-gates.mjs | ~165 semantic/overflow/contact across all sites | local |
| sweep-sites.mjs | per-width spiller diagnostic | local |
| style-fingerprint.mjs | layer-pass equivalence utility | local |

Setup: `npm install` here. Needs the profiled Chrome on :9222 (`browser/nn-chrome.sh`)
and the dev server (`deno task dev`). `package-lock.json` is committed intentionally
(dev-only deps; the site itself ships zero dependencies).

Deploy-time: `deploy.sh` runs section-gates + auth-e2e automatically (SKIP_GATES=1
bypasses — emergency only, logged).
