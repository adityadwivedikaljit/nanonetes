// Nanonetes feature-switchboard E2E (B6, item 20) — drives the REAL lifecycle
// against the REAL dev server (deno task dev → :8770) in the REAL profiled
// Chrome (CDP :9222). No mocks. Mirrors tests/contact.e2e.mjs.
//
// Lifecycle under test:
//   defaults → dormant proof (zero writes, byte-identical) → flip 3 sites OFF
//   (incl. one new Shreya site) → removal proof in DOM + deep-link redirect →
//   crisis-safety probe → overflow sweep → restore → byte-identity proof.
//
// Usage: node tests/features.e2e.mjs [baseUrl]   Exit 0 = all green.
import { connect } from "puppeteer-core";
import { readFileSync, writeFileSync, existsSync, rmSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.argv[2] || "http://127.0.0.1:8770";
const CONFIG = join(ROOT, "roster", "features.json");
const STASH_DIR = join(ROOT, "roster", "features-stash");

const roster = JSON.parse(readFileSync(join(ROOT, "roster", "sites.json"), "utf8"));
const SLUGS = roster.therapists.map((t) => t.slug);

// the three proof sites: SPA (anjali), nested SPA (aprajita), new-Shreya prose (rachna)
const PROOF = {
  "anjali-gupta": { feature: "faq", expectAbsent: 'id="view-questions"' },
  "aprajita-khanna": { feature: "faq", expectAbsent: 'id="view-faq"' },
  "rachna-khanna-singh": { feature: "booking", expectAbsent: '<div class="begin-actions">' },
};
const CRISIS_PROBE = "shreya-tyagi"; // booking OFF must keep her helplines reachable

let pass = 0, fail = 0;
const failures = [];
function ok(name, cond, detail) {
  if (cond) { pass++; }
  else { fail++; failures.push(name + (detail ? " — " + detail : "")); console.log("  FAIL", name, detail || ""); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sha = (s) => createHash("sha256").update(s).digest("hex").slice(0, 16);
const siteHtml = (slug) => readFileSync(join(ROOT, "public", "therapists", slug, "index.html"), "utf8");

function inject(...slugs) {
  const args = ["run", "--allow-read=.", "--allow-write=public/therapists,roster/features-stash", "scripts/inject-features.ts", ...slugs];
  const r = spawnSync("deno", args, { cwd: ROOT, encoding: "utf8" });
  return { code: r.status, out: (r.stdout + r.stderr).trim() };
}
function readConfig() { return JSON.parse(readFileSync(CONFIG, "utf8")); }
function writeConfig(cfg) { writeFileSync(CONFIG, JSON.stringify(cfg, null, 2) + "\n"); }
function setOverrides(overrides) {
  const cfg = readConfig();
  cfg.sites = overrides;
  writeConfig(cfg);
}

const browser = await connect({ browserURL: "http://127.0.0.1:9222", defaultViewport: null });
let page = (await browser.pages()).find((p) => p.url().startsWith("http"));
if (!page) page = await browser.newPage();
await page.bringToFront();
let jsErrors = [];
page.on("pageerror", (e) => jsErrors.push(e.message));
page.on("console", (m) => { if (m.type() === "error" && !/^Failed to load resource/.test(m.text())) jsErrors.push(m.text()); });
{
  const cdp = await page.createCDPSession();
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
}
async function openSite(url) {
  jsErrors = [];
  await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });
  await sleep(700);
}

const cfg0 = readConfig();
console.log(`[0] prerequisites — ${SLUGS.length} sites, base ${BASE}`);
ok("config is at defaults (no per-site overrides)", JSON.stringify(cfg0.sites || {}) === "{}", JSON.stringify(cfg0.sites || {}));
const baseline = Object.fromEntries(SLUGS.map((s) => [s, sha(siteHtml(s))]));

console.log("\n[1] dormant proof: injector at defaults writes NOTHING, fleet byte-identical");
{
  const r1 = inject();
  const m1 = r1.out.match(/(\d+) changed, (\d+) unchanged, (\d+) failed/);
  ok("injector exit 0 + 0 changed, 33 unchanged, 0 failed", r1.code === 0 && m1 && Number(m1[1]) === 0 && Number(m1[2]) === SLUGS.length && Number(m1[3]) === 0, r1.out.split("\n").pop());
  let drift = SLUGS.filter((s) => sha(siteHtml(s)) !== baseline[s]);
  ok("all 33 site files byte-identical to pre-test baseline (OFF state)", drift.length === 0, drift.join(","));
  ok("no stash directory exists at defaults", !existsSync(STASH_DIR));
}

console.log("\n[2] flip 3 sites OFF → removal proof in file + DOM + deep-link redirect");
{
  setOverrides(Object.fromEntries(Object.entries(PROOF).map(([slug, p]) => [slug, { [p.feature]: false }])));
  const r2 = inject(...Object.keys(PROOF));
  const m2 = r2.out.match(/(\d+) changed, (\d+) unchanged, (\d+) failed/);
  ok("injector exit 0 + 3 changed", r2.code === 0 && m2 && Number(m2[1]) === 3 && Number(m2[3]) === 0, r2.out.split("\n").pop());
  for (const [slug, p] of Object.entries(PROOF)) {
    const html = siteHtml(slug);
    ok(`${slug}: target markup removed (${p.feature})`, !html.includes(p.expectAbsent), p.expectAbsent);
    ok(`${slug}: NN-FEATURES block stamped`, html.includes("NN-FEATURES v1"));
  }
  ok("stash files written for all 3", Object.keys(PROOF).every((s) => existsSync(join(STASH_DIR, s + ".json"))));

  // DOM: pages load clean, removed content absent, NN_FEATURES present
  for (const [slug, p] of Object.entries(PROOF)) {
    await openSite(`${BASE}/therapists/${slug}/`);
    const state = await page.evaluate(() => ({
      cfg: window.NN_FEATURES ? window.NN_FEATURES.disabled : null,
    }));
    ok(`${slug}: zero script errors with feature removed`, jsErrors.length === 0, jsErrors[0]);
    ok(`${slug}: NN_FEATURES runtime live`, Array.isArray(state.cfg) && state.cfg.includes(p.feature), JSON.stringify(state.cfg));
  }

  // deep-link redirect: anjali's #questions is gone — runtime must land on the fallback view
  await openSite(`${BASE}/therapists/anjali-gupta/#questions`);
  const deep = await page.evaluate(() => ({
    hash: location.hash,
    active: document.querySelector(".view.active")?.dataset?.view || null,
  }));
  ok("deep link to removed view redirects to a live view (no blank page)", deep.hash !== "#questions" && !!deep.active, JSON.stringify(deep));
}

console.log("\n[3] crisis safety: booking OFF never touches helplines");
{
  setOverrides({ ...Object.fromEntries(Object.entries(PROOF).map(([slug, p]) => [slug, { [p.feature]: false }])), [CRISIS_PROBE]: { booking: false } });
  inject(CRISIS_PROBE);
  await openSite(`${BASE}/therapists/${CRISIS_PROBE}/`);
  const dom = await page.evaluate(() => ({
    helplines: Array.from(document.querySelectorAll('a[href^="tel:"]')).map((a) => a.getAttribute("href")).filter((h) => /^tel:(14416|18005990019|9152987821)/.test(h)),
    booking: Array.from(document.querySelectorAll('a[href]')).map((a) => a.getAttribute("href")).filter((h) => /wa\.me/.test(h)),
    forms: document.querySelectorAll("form.book-form, form.booking-form").length,
  }));
  ok("all three helpline numbers still in the DOM", dom.helplines.length >= 3, JSON.stringify(dom.helplines));
  ok("zero wa.me anchors remain", dom.booking.length === 0, JSON.stringify(dom.booking));
  ok("booking form removed", dom.forms === 0);
  ok("zero script errors", jsErrors.length === 0, jsErrors[0]);
}

console.log("\n[4] overflow sweep on modified sites (320/390/1440)");
{
  let overflows = 0;
  for (const slug of Object.keys(PROOF)) {
    await openSite(`${BASE}/therapists/${slug}/`);
    for (const w of [320, 390, 1440]) {
      await page.setViewport({ width: w, height: 900 });
      await sleep(150);
      const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
      if (m.sw > m.cw + 1) { overflows++; console.log(`    overflow ${slug} @${w}: ${m.sw} > ${m.cw}`); }
    }
  }
  await page.setViewport({ width: 1280, height: 900 });
  ok("zero horizontal overflow at 320/390/1440 on all 3 modified sites", overflows === 0);
}

console.log("\n[5] restore → fleet back to authored baseline (byte-identity)");
try {
  setOverrides({});
  const r3 = inject();
  ok("restore re-inject exit 0", r3.code === 0, r3.out.split("\n").pop());
  let drift = SLUGS.filter((s) => sha(siteHtml(s)) !== baseline[s]);
  ok("all 33: byte-identical to pre-test baseline after restore", drift.length === 0, drift.join(","));
  ok("stash directory gone", !existsSync(STASH_DIR));
  await openSite(`${BASE}/therapists/anjali-gupta/`);
  const state = await page.evaluate(() => ({ cfg: typeof window.NN_FEATURES === "undefined", views: document.querySelectorAll(".view").length }));
  ok("spot-check: NN_FEATURES gone (authored again)", state.cfg === true);
  ok("spot-check: faq view back", state.views >= 5, String(state.views));
  ok("spot-check: zero script errors", jsErrors.length === 0, jsErrors[0]);
} finally {
  // The fleet must never be left with disabled flags, even if a phase failed.
  setOverrides({});
  inject();
}

console.log(`\n${pass} passed, ${fail} failed${fail ? "" : " ✓"}`);
if (failures.length) { console.log("failures:"); for (const f of failures) console.log("  -", f); }
process.exit(fail ? 1 : 0);
