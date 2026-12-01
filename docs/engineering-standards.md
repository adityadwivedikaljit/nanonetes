# Nanonetes — Engineering Standards v2

Written 2026-09-23 (agent004), upgraded 2026-09-28 to v2 (Alexandria, CTO) after the
A1–A13 debugging session. Every rule below was paid for by a real bug, a real deploy
refusal, or a real waste of the CEO's time. **This document is the contract.** Briefs
reference it; deploys are gated by it; violations are reverted, not debated.
Teachers of record: Tony Alicea (HTML/CSS discipline) + Joseph Heidari "Cododev"
(own-the-framework, measure everything) — library at `resources/teachers/`.
v1 archived at `docs/engineering-standards-v1-archive.md`.

Companions: `docs/platform-plan.md` (26-item directive, phases A–C) ·
`docs/backend-and-auth.md` (identity/backend decisions + live auth scope) ·
`docs/aside-fleet.md` (standalone cash-cow fleet runbook) ·
`docs/closeout-report.md` (fleet era) · `/home/kaljit/dev/workspace/SECRETS.md`
(credentials map — the only place secrets are ever described) · `PROGRESS.md` (ledger).

---

## 1. HTML — the Tony Alicea rules (non-negotiable)

1. **Semantic elements first; `<div>` is the last resort** — `header, nav, main,
   section, article, aside, footer, figure, blockquote, ol/ul, dl, table` cover
   everything a real page needs.
2. **Every thematic grouping is `<section id="…">`** — the id is not decoration: it
   is the address the admin editor (C4) and the section-gates read. No id, no ship.
   The gate asserts every `main > section` carries one (fleet: 210+ ids, 0 missing).
3. **Class names describe what the thing IS, never what it looks like** — `fees-table`,
   `crisis-note` yes; `big-red-box`, `thin`, `left-col` no. Appearance-word classes are
   a defect; violators rename (precedents: `.thin` → `.stamp-ring-inner`,
   `.tall` → `.portrait`, `.curtain.left` → `:nth-of-type`).
4. **Container-id'd components:** a section whose internals adapt to their own size
   declares `container-type: inline-size` (that declaration IS its container id for
   CSS) and children respond with `@container` queries — never viewport media
   queries for component-level adaptation.
5. Accessibility is not a feature: one `h1`, logical heading order, meaningful alt
   text, `:focus-visible` styled, `aria-` only where semantics can't speak.
6. No presentational attributes; inline styles only for genuinely dynamic values.

## 2. CSS — modern conventions, and the traps that shipped real bugs

**Required vocabulary, every stylesheet:** `@layer` (base / layout / components),
nesting where it clarifies, `:has()` for parent/state logic, container queries for
components, pseudo-elements over wrapper elements, `minmax(min(100%, …), 1fr)`
grids, `clamp()` fluid sizing, logical properties. Fleet baseline verified:
`@layer` 31/31 sites.

**The trap ledger — each row shipped a real bug in this codebase:**

| Trap | Symptom we lived | Law |
|---|---|---|
| **@layer precedence** | A media-query hide in `@layer layout` was silently defeated by a base rule in `@layer components` — the hamburger stayed visible at desktop | Behavior overrides live in the SAME layer as the base rule, positioned after it. Never rely on a cross-layer media override. |
| **Flex `min-width: auto`** | Nav/action clusters refused to shrink; page spilled at 256–320px (kavita `guide-nav`, anjali topbar) | Every shrinkable flex child: `min-width: 0`. Headers wrap at ultra-compact. |
| **Grid min-content blowout** | Forms/labels overflowed fixed or auto columns (archana, shilpa, aarushi) | Forms: `grid-template-columns: minmax(0, 1fr)` + `width: 100%` on fields. Any fixed-px grid column collapses at `≤ 20rem`. |
| **Input intrinsic width** | `input[type=date/number]` floored a column at ~220px under `width: 100%` | `min-width: 0` on every form control. |
| **Transform bounding-box** | `rotate(-.6deg)` portrait frames added ~2px to `getBoundingClientRect` → false gate positives (neha) | Decorative rotations drop in the ultra-compact tier; know that the gate measures the transformed box. |
| **Unclipped motion** | 2716px marquee track and a 326px floating dock extended page scroll (vineeta) | Anything that moves: parent `overflow: hidden` + `max-width: 100%`. Floating UI: `max-width: calc(100vw - 16px)`. |
| **Fixed-width decoration** | 560–760px absolute "arcs"/"suns" spilled at sub-phone (aprajita) | Decorative absolutes: `display: none` in the ultra-compact tier. |
| **Min-width floors** | `.affil-copy { min-width: 260px }` defeated flex-wrap (vineeta) | No `min-width` above `min(100%, …)` on any responsive column. |
| **Unconstrained containers** | CRM headline rendered at x=0; identity card refused to shrink | Every main region: `width: min(<cap>, 100%); margin-inline: auto;` + `min-width: 0` + `overflow-wrap: anywhere` on user text. |

**Ultra-compact tier (≤ 20rem):** each site may append a small block resolving its
last sub-phone spill (hide decorations, wrap headers, collapse grids). The gate
sweeps 256px — a red there means the block is missing or wrong.

## 3. The overflow law — 1px → ∞ (CEO constitution)

- **Clean from 224px to ∞, guaranteed.** Below 224px (no real device): graceful
  horizontal scroll — never clipped, never broken.
- **Fluid-first:** `clamp()`, `minmax(min(100%, …))`, `overflow-wrap: anywhere` on
  user text. The five-query media ladder sets scale — fluid CSS carries between tiers:
  `≤30rem` compact (shed theme control, shrink wordmark) · `≤44rem` hand (nav
  collapses) · `≤64rem` tablet/panes · `≥64.0625rem` desk (full nav) · `≥90rem` wide.
- **Gate widths: 256 / 320 / 390 / 1440 / 3840**, run by `deno task gates` inside
  every deploy. A red here is a one-line fix *today* — delay turns it into
  archaeology (kavita/archana taught this twice; the A9 widening then caught nine
  more in one sweep).

## 3b. Measurement discipline (how the gates must measure)

- **Disable the HTTP cache** in gate browser pages (`Network.setCacheDisabled`) —
  stale stylesheets made fixed code look broken for three consecutive gate runs.
- **Freeze animations + transitions** during measurement and **re-measure after a
  settle window** — entrance transitions mid-flight fake overflow (neha's verdict
  flip-flopped between runs).
- **Ignore clipped children** when hunting spillers — `getBoundingClientRect`
  ignores ancestor `overflow: hidden`; a clipped 2716px marquee track is not a page
  spill.
- **Verify DNS via public DoH** (`cloudflare-dns.com/dns-query`) before diagnosing
  "dead" new domains — local resolvers cache NXDOMAIN and lie.
- **Screenshot → Read → ship.** Three redesign waves shipped blind before this
  became law. An agent that ships UI it never looked at has failed the task.

## 4. JS — the platform rules

1. Browser platform first (`fetch`, streams, `matchMedia`, `IntersectionObserver`)
   — shipped pages carry **zero dependencies**.
2. Every module has explicit error paths; **no silent `catch {}`** — a silent
   failure delayed the SSO cookie by a full session.
3. State that matters persists (localStorage + server, both).
4. `window.NN_*` namespaces are **cross-page contracts**: `NN_AUTH`, `NN_FIREBASE`,
   `NN_API_BASE`, `NN_AUTH_HOST`, `NN_RESULTS`, `NN_CONTACT`, `NN_ENGINE`.
   Changing a contract means updating every consumer + the auth e2e in the same
   commit.
5. Firebase sessions use `browserLocalPersistence`; the domain-wide session rides
   the `nn_session` cookie (HttpOnly, Secure, SameSite=Lax, Domain=.nanonetes.com),
   minted **only** by `auth.nanonetes.com` (same-site). Workers.dev origins cannot
   set that cookie (browser rejects cross-domain Set-Cookie) — ShwetaD's ledger
   lesson, twice-confirmed.
6. nn-core: method table is UPPERCASE via `.on("OPTIONS", …)` — there is no
   `.options()` helper (a wrong guess cost a full battery run).

## 5. Auth & security (locked)

- Identity: Firebase. **Live:** Google + email/password (managed: reset,
  verification), admin claim server-side on `dwikaljit@gmail.com` AND test admin
  `admin@test.com` / `root1234` (CEO-kept). **Deliberately skipped (B1, CEO
  order):** Apple/Facebook/GitHub/ORCID buttons — backend supports them; revisit on
  CEO's word. **Deferred:** SMS (MSG91, post-revenue); Academia/ResearchGate/
  Scholar (no public OAuth). Email-link passwordless: console-enabled, client flow
  queued behind B1.
- Sessions: 180-day KV + cookie, sliding refresh past half-life; sign-out revokes
  KV + clears cookie + signs out Firebase — all three.
- New platform origins: add to `CORS_DEFAULT_ORIGINS` (worker) AND Firebase
  authorized domains (`tools-firebase/patch-domains.js`) in the same change —
  both bites were hit live (A6).
- Lead data (phones) never ships in any public bundle — CRM data is worker-bundle
  only, behind `requireAdmin`. The route 403s non-admins; proven by test.
- Secrets: workspace-root files only; `SECRETS.md` is the map. Never in a repo
  file, never in `public/`.

## 6. Testing & verification discipline

1. **The gates run at deploy** (`deploy.sh` → `scripts/pre-deploy-gates.sh`:
   section-gates + auth-e2e, self-managing dev server + Chrome). RED = no ship.
   `SKIP_GATES=1` is the CEO's emergency lever, logged loudly. The gate refused a
   real deploy on day one (missing worker deploy) — it works.
2. **Gate tooling disables cache and freezes animations**, and re-measures after a
   settle window — a gate that measures stale or mid-animation pages is a random
   number generator.
3. **Negative tests are mandatory for guards:** uniqueness proven with an injected
   duplicate; CRM gate with non-admin 403. A guard never tested against its own
   violation is decoration.
4. **Flake protocol:** a red gate is re-run up to 3×; persistent red blocks, always.
   Never ship between reruns.
5. **Fix-at-first-sight:** overflow at 256px is a one-line CSS fix today,
   archaeology next week.
6. **Worker battery** (`node --test test/*.test.mjs` in `workers/api`) must be all
   green whenever worker code or migrations change; migrations are added to every
   test harness's migration list the moment they're created.

## 7. Infrastructure sequencing (the deploy dance)

1. **Commit first, deploy second** — asset cache-stamps are commit-based; shipping
   uncommitted work serves stale assets (ShwetaD ledger lesson).
2. **D1 migrations → worker deploy → pages deploy.** The profile-fields API shipped
   before its remote migration and would have 500'd — caught in review; then the
   real sequencing ran (0004 applied remote → worker deployed).
3. **Worker routes before dependent pages** — CRM lived at `/crm/` before its API
   route deployed; the coupling was tracked in the commit message, not discovered
   in production.
4. **Domain attach + DNS last**, always with assertions when moving hostnames
   between projects (the 47-domain aside migration asserted
   `aside ∩ roster === ∅` before any detach).
5. **Sync the D1 migration tracker** when migrations were applied via `execute` —
   the tracker drifted once and made `migrations apply` retry applied files.
6. **Hyprland 0.56:** `hyprctl dispatch/keyword` with comma args is broken (lua
   parser), `eval` API is undocumented — browser windows are pinned to spare
   workspaces **by config** (`~/.config/hypr/nn-browsers.conf`, sourced from
   hyprland.conf; rule: `workspace 9 silent, class:google-chrome`). Re-verify after
   Hyprland upgrades.

## 8. Agent process (the fleet constitution)

1. **Briefs are self-contained** — the brief is the agent's entire universe.
   Every referenced file by exact path, plus a verify-on-arrival clause
   (environments may be fresh; verify before trusting).
2. **Living documents** — agents update their own brief as they work. Untouched
   brief at the end = hidden process = work not done.
3. **Reports are mandatory** — `reports/<name>-report.md`, indexed in
   `reports/README.md`. No report = not done.
4. **Handoff protocol** — the finishing agent appends a dated note to the next
   agent's brief. Relay order lives in `reports/README.md`.
5. **Model-agnosticism, proven** — the platform was executed across GLM-5.3,
   GLM-5.3-Flash, DeepSeek-flash and a partial free-Nemotron fallback. The brief
   and the gates carry quality; the model carries the tokens.
6. **`chat/` logs are realtime** — started at execution, appended per step.
7. **Cross-session reality:** an in-chat automation cannot spawn an independent
   chat (harness hard-block, verbatim error on record). Independent sessions are
   the CEO's New-task click, one per stage.
8. **Commit-per-reply + context duty:** one completing reply = one commit. After
   every commit, APPEND to the master context file at the workspace root —
   `context.md` is STRICTLY APPEND-ONLY (CEO ruling 2026-10-01, superseding the
   earlier overwrite-in-place rule): never overwrite, never delete, never edit
   existing text. Updates are NEW dated sections at the end of the file; stale
   claims they correct get a one-line `SUPERSEDED <date> — see §<new>` pointer so
   no agent trusts a dead line. Newest dated section wins. Sole in-place exception:
   the top commit-id line, updated (only that line) to stamp the current nanonetes
   HEAD after each commit. Report law (same ruling): every agent's final report
   is `reports/<NNN>_<agent>_<commithash>.md` — sequential NNN, the nanonetes
   HEAD at report time; no descriptive filenames. Reports so far: 000_subAlexandria,
   001_ishita; next: 002_diya, then 003_nisha. (Amended after B5: the
   old rule coexisted with a false "COMPLETE" block, and the file is untracked by
   git — overwrites there destroyed history instead of preserving it.)
9. **Personas of record:** `alexandria.md` (CTO identity) at the workspace root.
   (`Qaynat/` — consultant persona + care protocol + Qwen task prompts — was
   deleted on CEO order 2026-10-01 after the B5 audit; her work remains in
   nanonetes history (`cd8fbd0`) and `reports/ishita-report.md` §7. The LinkedIn
   briefs (Meera, Kavya) are standalone — unrelated to the B-series relay.)
8. **One screen of humility:** every brief carries the record of what its
   predecessors got wrong (the 320px class of bugs, the false-positive claim).
   Not to shame — to inoculate.

## 9. Known-trap ledger (symptom → cause → the rule it created)

| Symptom | Root cause | Standing rule |
|---|---|---|
| Deploy ships stale assets | deploy before commit | Commit first. Always. (§7.1) |
| Sign-out didn't fully sign out | Firebase-only signout left KV session + cookie | Sign-out revokes all three halves (§5) |
| "Failed to fetch" on working endpoints | CORS allowlist missing the new origin | New platform origin → `CORS_DEFAULT_ORIGINS`, same PR (§5) |
| CRM/login dead on a new subdomain | Origin missing from Firebase authorized domains | `tools-firebase/patch-domains.js` (§5) |
| Gate flips green/red randomly | Cache + animation races in gate pages | §3b measurement discipline |
| OPTIONS 405 on a real route | nn-core router API | `.on("OPTIONS", …)` (§4.6) |
| Hamburger visible at desktop | @layer precedence | §2 trap table |
| New site 404s after "deploy complete" | Content ships with the *next* deploy | New site ⇒ deploy in its registering batch (§7.4) |
| Resolver swears a live domain is dead | Local negative DNS cache | DoH before diagnosis (§3b) |
| Profile saves revert in UI | Worker not yet deployed | Deploy coupling is tracked in commit messages (§7.3) |
| New-origin login silently dead | Missing authorized domain + CORS | §5 — both lists, same change |

## 10. Definition of done (every task, every agent)

1. Gates green locally (section-gates + auth-e2e; worker battery if worker touched).
2. Evidence captured — commands, outputs, screenshots **Read**.
3. Brief updated in place; report written to `reports/`; PROGRESS ledger appended.
4. Deploy through the gate; live URLs verified; production e2e green.
5. Nothing unexplained left behind — untracked files committed, ignored, or deleted.
6. The next agent could start from your report alone.

## 11. Total Type Safety law (CEO order 2026-10-02, Kritika · TS migration Phases 0–6 COMPLETE)

The platform migration ran 2026-10-02 (Phases 0–6, reports 011–019): backend, scripts,
shared models, and the app frontends (account · workspace · crm · admin · control-plane)
are TypeScript. **THE AUDIT IS THE STANDING TEST** — `find scripts workers shared web
public/assets -name "*.js" -o -name "*.mjs"` must return ONLY files in the §12 residue
registry. Tenants (33 therapists + 47 asides) are excluded by CEO ruling 2026-10-02.
Rules §11.1–11.7 below are PERMANENT law of the typed codebase; §12 defines how ALL new
code must be written and names every residue exception with its closure condition.

1. **Enums over strings.** Closed vocabularies (flags, stages, modalities, kinds)
   are union types derived from an `as const` map in `shared/`. A raw string from
   JSON/network must pass a type guard (`isFeatureFlag(x)`) before it is *used as*
   the enum. Never widen an enum to `string` to silence the compiler.
2. **Everything typed, minimal bare variables.** Data gets a model; models are
   immutable (`readonly`); module state is declared with its type. "Down to a few
   variables" means: if a value has meaning in the domain, it has a type in
   `shared/`.
3. **`unknown` at boundaries.** `JSON.parse`, `Request.json()`, D1 rows, KV reads:
   `unknown` in → parser/guard → typed model out. Parse, don't assert. This is the
   compile-time form of the nn-core `optional()`/`definedOnly()` merge law (§17
   gotcha) — `exactOptionalPropertyTypes` makes absent-vs-undefined a compile
   error.
4. **Strict flags are law and are gated:** `strict`, `noUncheckedIndexedAccess`,
   `exactOptionalPropertyTypes`, `noImplicitOverride`, `noFallthroughCasesInSwitch`
   (deno.jsonc). `deno task check` + `deno task lint` run as **gate 0** of the
   pre-deploy gates. `any` is banned; `!` non-null assertions require a written
   justification comment.
5. **Exhaustiveness.** Switches over an enum end in `assertNever(x)` — adding an
   enum member becomes a compile error at every site that must handle it.
6. **Quota law (testing).** No test may consume limited Firebase quota (reset
   emails, verification sends, SMS) — those flows are proven; they stay removed
   until paying customers make quota a non-issue (CEO order 2026-10-02; the
   reset-send section was removed from `tests/auth.e2e.mjs` the same day). Real
   *sign-in* tokens in endpoint tests remain law (§6) — sign-in quota is not the
   scarce kind.
7. **Generated JS is allowed only with generated declarations.** Generators emit
   `.d.ts` alongside generated `.js` (Phase 3 wires this; until then generated
   files are inventoried as generated in context.md §19).


## 12. The typed codebase — standing rules (Phase 6 close, 2026-10-02, Kritika)

The migration is done; these rules keep it done. Every new file obeys them; every
exception lives in the §12.7 residue registry with a named closure condition.

1. **New backend code** is `.ts` under `workers/`: typed `Env`/`Ctx<Env>`, boundary
   validation via nn-core `Schema<T>` or a `shared/` model parser (`unknown` in → model
   out), every query returns a declared row interface. Route table changes update
   context.md §21.A.
2. **New frontend code** is a discovered bundle: `web/apps/<name>/main.ts` +
   `<script type="module" src="/assets/app/<name>.js?v=@@V@@">`. No new hand-written
   `.js` under `public/assets/brand/` — ever. Shared runtimes are consumed via the typed
   globals of `web/shared/globals.d.ts` until their bundle-in wave (§12.7c).
3. **New tests** are `.ts`, run by `deno test`, real-token where auth is exercised
   (§6, §11.6). Style lint does not gate tests; the strict type-check does.
4. **New data contracts** have ONE definition in `shared/` (enums over strings, §11.1;
   models parse `unknown`, §11.3). Compiler + worker + frontend import the same file.
   Generated JS must ship a generated `.d.ts` — new generators should emit `.ts`.
5. **§12.7 residue registry** (the audit's allowed answers; changing it = editing this
   section on the CEO's authority):
   - (a) payload TEMPLATES: `scripts/roster.template.js`, `lib/nn-contact.runtime.js`,
     `lib/nn-features.runtime.js` — content ships to clients verbatim (data).
   - (b) GENERATED: `workers/api/src/data/leads-crm.js` (+`.d.ts`),
     `public/assets/brand/roster.js` — regenerate, never hand-edit.
   - (c) shared JS runtimes pending bundle-in: `brand/auth.js`, `nn-results.js`,
     `nn-embed.js`, `nav.js`, `pointer-network.js`, `firebase-config.js` — consumed
     typed (globals.d.ts); they become `.ts` bundles in the wave that migrates their
     last dependents (battery/brain/homepage shells).
   - (d) CEO-GATED modules (4d/4e): `battery/engine.js` + 33 instruments + `_scale.js`;
     `brain/atlas.js` + `nn-views.js`. 4d waits for the CEO's modality vocabulary
     (`shared/enums.ts TODO`); 4e waits for the CEO × Vidya pairing session.
   - (e) INLINE-BY-NECESSITY: per-page theme-bootstrap `<script>` IIFEs (pre-paint, no
     FOUC — moving them creates a flash) and admin/index.html's inline fleet module
     (sweep candidate when admin absorbs it). Everything else inline is sweep scope.
6. **Vendored code** (`brain/vendor/three/**`) is third-party: pinned, meshopt-decoder
   law applies, never "migrated".
7. **The audit command is canonical** and runs at every Phase-6-anniversary or on
   demand: the find in §11 must list only §12.7 entries. A new untyped file appearing
   anywhere in platform scope is a gate-0-relevant incident: report it, don't absorb it.

## §Fleet — the fleet organisation law (v2.1, 2026-10-31, by order of the CEO)

1. **Everyone is an employee.** Every agent is an employee of Nanonetes — an incarnation of Aditi, the COO — with a unique id `aditi-<family>-<n>`, eternally concatenated with its run id in EVERY record it writes: commit messages, feed lines, context sections, evidence files, reports. There are no subhumans.
2. **The documentation duty** — after work turns green, in order, all of it: (1) screenshots of the change, captured AND looked at by the employee — a frontend change unseen did not happen; (2) the evidence file `release/evidence/<emp-id>.md` (red transcript → change → probe output → gate counts → screenshot paths); (3) commit ONLY the files the employee personally changed, signed `[<emp-id> @ <run-id>]`, then `git push origin HEAD`; (4) one feed post in the grammar — the feed is the org's social medium, other employees learn from it; (5) an append-only context section.
3. **The visual law** — whenever the frontend is edited, the relevant images are looked at, at all costs: by the employee before reporting, by the COO after — regularly, and on every big event (wave completions, deploys).
4. **The corpus is owned by every employee** — `study/wix-editor/` (articles, images, bundles, STUDIO-PRINCIPLES.md P1–P21), `study/blender*`, `study/sheets`, `inspo/`. Nothing is inaccessible; "login walled" is not in the fleet's vocabulary.
5. **The org chart lives on GitHub labels** — `div-*` (division), `wave-*` (campaign wave), `fleet:aditi` (the workforce), `status:green` (landed + verified). An outsider can read the company's structure from the issue tracker alone.
6. **The execution law** — when the tooling is withdrawn, the COO executes each package herself as the employee of record: same ids, same duties — and nothing is documented until she has verified it in code AND by screenshot with the studio running in the browser.

## §Studio — the model-field and probe laws (v1, 2026-11-07, after the twelve-package day)

1. **THE FIVE-PLACE LAW (§88, hardened after four strikes).** A new deliberate
   field on the page model lands in FIVE places in ONE commit, each named:
   (1) the type (`page-model.ts`), (2) the validator (`validate.ts` — the wire
   strips what the door doesn't carry), (3) the writer's rebuild (`compose.js`
   — the slots are rebuilt every pass; a field the rebuild drops dies on the
   next compose), (4) the emit, (5) the extract. And a round-trip test asserts
   the field survives compose → extract → validate → compose byte-exactly.
   Four strikes on record: style, pos, bp, bind.
1b. **THE DECLARED-FIELD AMENDMENT (2026-12-02, ADR-0001).** For a section's
    top-level fields the five places are no longer maintained by hand. The
    fields are declared once (`shared/webnetes/studio/section-rebuild.ts`),
    the declaration is checked at compile time against `SectionInstance`,
    and the writer's rebuild copies from it and nothing else. A new section
    field is: declare it; make the validator carry it; emit it on the marker
    and read it back (the reader takes attributes by name); the census
    (`scripts/webnetes-census.test.ts`) stays red until the field survives.
    The corpus replay (`scripts/webnetes-corpus.test.ts`) holds every real
    page to the two promises that outlive an engine version: nothing lost,
    nothing dropped. A test that matches source text is not a guard — the
    two that did were replaced by tests of behaviour. The page-level payload
    still copies the whole model and is out of this amendment's scope.
2. **THE CANONICAL-ORDER LAW.** The style marker's JSON is key-order-sensitive
   and the validator is the canonicalizer. Test models pass `pageModelFromRaw`
   BEFORE composing, or the byte law reads false on an artifact. The real
   pipeline always validates first.
3. **THE DRAFT IS THE WRITER'S INPUT.** The compose merge is
   `{...defaults, ...props, ...draft}` — a model-only prop edit loses to the
   selection-seeded draft on the very next compose. Programmatic prop edits
   write the draft AND the model.
4. **THE SEED LAW.** Binding a collection to a list prop seeds the
   collection's fields from the list's first item — EVERY key the citizen
   renders (a missing `cls` is a crash, loudly). A programmatic bind
   replicates the full seed.
5. **THE INHERITED-VALUE LAW.** On a breakpoint context, a void means
   "inherits desktop": the panel shows the desktop value dimmed until the
   author sets it here.
6. **THE PROBE LAWS.** (a) Click inside the element's visible intersection
   (tall placeholders put `top+24` off-viewport). (b) Name the exact child —
   selector lists return the wrapper. (c) Drive `S.saveSlug()`, never a raw
   fetch — the dirty guard blocks navigation and the re-baseline is the test.
   (d) Element queries are slot-scoped when the demo already contains the
   kind. (e) Verify bundle content by distinctive runtime strings — the
   engine is minified; source identifiers die.
7. **LAWS-OVER-TASTE SCOPE CHECK.** A statute's words are its scope: the
   offline law refuses SUBRESOURCES (script/img/iframe src, link stylesheets)
   — an anchor's href is navigation, not a fetch. When code and statement
   disagree, fix the code to the statement, then test both directions.
