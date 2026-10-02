/// <reference lib="dom" />
// Nanonetes test-contact layer E2E (directive item 23) — drives the REAL
// lifecycle against the REAL dev server (deno task dev → :8770) in the REAL
// profiled Chrome (CDP :9222 via browser/nn-chrome.sh). No mocks.
//
// Lifecycle under test:
//   inject (OFF) → dormant proof → flip ON + re-inject → rewrite proof →
//   overflow sweep → restore OFF + re-inject → byte-identity proof.
//
// Usage: node tests/contact.e2e.ts [baseUrl]   Exit 0 = all green.
import { connect } from "puppeteer-core";
import type { Page } from "puppeteer-core";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import process from "node:process";

// type-only: window global injected by the contact layer (erased at runtime)
declare global {
  interface Window {
    NN_CONTACT?: { testMode?: boolean; rewrite?: (url: string) => string | null };
  }
}

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.argv[2] || "http://127.0.0.1:8770";
const CONFIG = join(ROOT, "roster", "contact-test.json");

// boundary cast: JSON.parse has no static type; shape = roster/sites.json
const roster = JSON.parse(readFileSync(join(ROOT, "roster", "sites.json"), "utf8")) as { therapists: { slug: string }[] };
const SLUGS: string[] = roster.therapists.map((t) => t.slug);

const TEST_WA = "919236180780";
const TEST_TEL = "+919236180780";
const TEST_MAILTO = "dwikaljit@gmail.com";

let pass = 0, fail = 0;
const failures: string[] = [];
// cond is unknown: call sites pass short-circuit object-and-boolean
// expressions (e.g. `r1.code === 0 && m1 && …`) whose truthiness IS the
// assertion — `if (cond)` behaves identically
function ok(name: string, cond: unknown, detail?: string): void {
  if (cond) { pass++; }
  else { fail++; failures.push(name + (detail ? " — " + detail : "")); console.log("  FAIL", name, detail || ""); }
}
const sleep = (ms: number): Promise<void> => new Promise<void>((r) => setTimeout(r, ms));

// --- source-of-truth helpers: booking hrefs as authored in the HTML ---
const BOOKING_RX = /^(?:(?:https?:)?\/\/wa\.me\/[^\s"']*|tel:[^\s"']*|mailto:[^\s"']*)$/i;
function sourceHrefs(slug: string): string[] {
  const html = readFileSync(join(ROOT, "public", "therapists", slug, "index.html"), "utf8");
  const out: string[] = [];
  for (const m of html.matchAll(/href\s*=\s*["']([^"']+)["']/g)) {
    if (/^(?:(?:https?:)?\/\/wa\.me\/|tel:|mailto:)/i.test(m[1])) out.push(m[1] as string); // capture group 1 is mandatory in this pattern
  }
  return out;
}
function inject(expectSummary?: string): { code: number | null; out: string } {
  const r = spawnSync("deno", ["run", "--allow-read=.", "--allow-write=public/therapists", "scripts/inject-contact-layer.ts"], { cwd: ROOT, encoding: "utf8" });
  return { code: r.status, out: (r.stdout + r.stderr).trim() };
}
// boundary cast: JSON.parse has no static type; shape = roster/contact-test.json
function setTestMode(mode: boolean): void {
  const cfg = JSON.parse(readFileSync(CONFIG, "utf8")) as { testMode?: boolean };
  cfg.testMode = mode;
  writeFileSync(CONFIG, JSON.stringify(cfg, null, 2) + "\n");
}

// DOM-side booking hrefs, exactly as the browser sees them (no URL
// normalization — getAttribute is the byte-level truth).
async function domHrefs(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll("a[href]"))
      .map((a) => a.getAttribute("href"))
      .filter((h): h is string => /^(?:(?:https?:)?\/\/wa\.me\/|tel:|mailto:)/i.test(h as string)) // type predicate is erased; selector a[href] guarantees a non-null attr
  );
}

console.log(`[0] prerequisites — ${SLUGS.length} sites, base ${BASE}`);
const baseline = Object.fromEntries(SLUGS.map((s) => [s, sourceHrefs(s)]));
const baselineTotal = Object.values(baseline).reduce((n, a) => n + a.length, 0);
ok("baseline: every site has ≥1 authored booking href", baselineTotal > 0, `total=${baselineTotal}`);
console.log(`       authored booking hrefs in fleet: ${baselineTotal}`);

const browser = await connect({ browserURL: "http://127.0.0.1:9222", defaultViewport: null });
let page: Page = (await browser.pages()).find((p) => p.url().startsWith("http"))!; // `!` erased: the `if (!page)` newPage fallback below still handles an empty profile
if (!page) page = await browser.newPage();
await page.bringToFront();

async function openSite(slug: string): Promise<void> {
  await page.goto(`${BASE}/therapists/${slug}/`, { waitUntil: "networkidle2", timeout: 60000 });
  await sleep(700);
}
let jsErrors: string[] = [];
page.on("pageerror", (e) => jsErrors.push((e as Error).message)); // puppeteer 24 types the pageerror payload as unknown; payloads are Error
page.on("console", (m) => { if (m.type() === "error" && !/^Failed to load resource/.test(m.text())) jsErrors.push(m.text()); });

console.log("\n[1] inject OFF across the fleet (config testMode=false)");
const r1 = inject();
const m1 = r1.out.match(/(\d+) injected, (\d+) refreshed, (\d+) unchanged, (\d+) failed/);
ok(
  "injector exit 0 + all 23 sites carry the layer",
  r1.code === 0 && m1 && Number(m1[1]) + Number(m1[2]) + Number(m1[3]) === SLUGS.length && Number(m1[4]) === 0,
  r1.out.split("\n").pop(),
);
const r1b = inject();
ok("idempotent: immediate re-run → 23 unchanged, zero writes", /23 unchanged, 0 failed/.test(r1b.out), r1b.out.split("\n").pop());

console.log("\n[2] OFF = dormant, byte-identical hrefs, unpatched window.open");
{
  let hrefDrift = 0, dormantBreaks = 0, patchedWhileOff = 0;
  for (const slug of SLUGS) {
    jsErrors = [];
    await openSite(slug);
    const state = await page.evaluate(() => ({
      cfg: typeof window.NN_CONTACT !== "undefined" ? window.NN_CONTACT : null,
      marker: document.documentElement.getAttribute("data-nn-contact-test"),
      openNative: window.open.toString().includes("[native code]"),
    }));
    if (!state.cfg || state.cfg.testMode !== false || state.marker !== null) dormantBreaks++;
    if (!state.openNative) patchedWhileOff++;
    const dom = await domHrefs(page);
    const base = baseline[slug];
    if (dom.length !== base.length || dom.some((h, i) => h !== base[i])) hrefDrift++;
    if (jsErrors.length) { fail++; failures.push(`[2] ${slug}: script errors ${jsErrors[0]}`); console.log("  FAIL", slug, jsErrors[0]); }
  }
  ok("all 23: NN_CONTACT present, testMode=false, no DOM marker", dormantBreaks === 0, `${dormantBreaks} sites broke`);
  ok("all 23: window.open untouched (native)", patchedWhileOff === 0);
  ok("all 23: booking hrefs byte-identical to authored markup", hrefDrift === 0, `${hrefDrift} sites drifted`);
}

console.log("\n[3] flip ON + re-inject → every channel rewrites");
{
  setTestMode(true);
  const r2 = inject();
  ok("re-inject (replace) exit 0", r2.code === 0, r2.out.split("\n").pop());
  ok("idempotent shape: refreshed count = 23", /23 refreshed/.test(r2.out), r2.out.split("\n").pop());

  const RX_WA = new RegExp(`^https://wa\\.me/${TEST_WA}(?:[?#].*)?$`);
  const RX_TEL = new RegExp(`^tel:${TEST_TEL.replace(/\+/g, "\\+")}(?:\\?.*)?$`);
  const RX_MAIL = new RegExp(`^mailto:${TEST_MAILTO.replace(/[.@]/g, (c) => "\\" + c)}(?:\\?.*)?$`);
  let badSite = 0, totalLinks = 0, badLinks: string[] = [], probeBad = 0, markerBad = 0, patchedBad = 0;
  for (const slug of SLUGS) {
    jsErrors = [];
    await openSite(slug);
    const state = await page.evaluate(() => ({
      marker: document.documentElement.getAttribute("data-nn-contact-test"),
      openNative: window.open.toString().includes("[native code]"),
      probe: window.NN_CONTACT && window.NN_CONTACT.rewrite
        ? [
            window.NN_CONTACT.rewrite("https://wa.me/919999999999?text=Hi%20there"),
            window.NN_CONTACT.rewrite("//wa.me/918000000000"),
            window.NN_CONTACT.rewrite("tel:+911111111111"),
            window.NN_CONTACT.rewrite("mailto:someone@elsewhere.example?subject=Booking"),
            window.NN_CONTACT.rewrite("#section-two"),
          ]
        : null,
    }));
    if (state.marker !== "on") markerBad++;
    if (state.openNative) patchedBad++;
    const want: (string | null)[] = [
      `https://wa.me/${TEST_WA}?text=Hi%20there`,
      `https://wa.me/${TEST_WA}`,
      `tel:${TEST_TEL}`,
      `mailto:${TEST_MAILTO}?subject=Booking`,
      null,
    ];
    if (!state.probe || state.probe.some((v, i) => v !== want[i])) {
      probeBad++;
      console.log("  FAIL probe", slug, JSON.stringify(state.probe));
    }
    const dom = await domHrefs(page);
    totalLinks += dom.length;
    for (const h of dom) {
      if (!(RX_WA.test(h) || RX_TEL.test(h) || RX_MAIL.test(h))) badLinks.push(`${slug}: ${h}`);
    }
    if (jsErrors.length) { fail++; failures.push(`[3] ${slug}: ${jsErrors[0]}`); console.log("  FAIL", slug, jsErrors[0]); }
  }
  ok("all 23: data-nn-contact-test marker present", markerBad === 0, `${markerBad} missing`);
  ok("all 23: window.open patched (non-native)", patchedBad === 0, `${patchedBad} unpatched`);
  ok("all 23: rewrite() probe — 5 cases exact (wa.me, bare wa.me, tel, mailto, non-booking passthrough)", probeBad === 0, `${probeBad} sites`);
  ok(`every DOM booking link rewritten (${totalLinks} links scanned)`, badLinks.length === 0, badLinks.slice(0, 5).join(" | "));
  console.log(`       links scanned: ${totalLinks}, misdirected: ${badLinks.length}`);
}

console.log("\n[4] overflow sweep (standing rule: scrollW ≤ clientW + 1)");
{
  let overflows = 0;
  for (const slug of SLUGS) {
    await openSite(slug);
    for (const w of [320, 390, 1440]) {
      await page.setViewport({ width: w, height: 900 });
      await sleep(150);
      const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
      if (m.sw > m.cw + 1) { overflows++; console.log(`    overflow ${slug} @${w}: ${m.sw} > ${m.cw}`); }
    }
  }
  await page.setViewport({ width: 1280, height: 900 });
  ok("zero horizontal overflow at 320/390/1440 × 23 sites", overflows === 0);
}

console.log("\n[5] restore OFF + re-inject → fleet back to dormant baseline");
try {
  setTestMode(false);
  const r3 = inject();
  ok("restore re-inject exit 0", r3.code === 0, r3.out.split("\n").pop());
  const cfg = JSON.parse(readFileSync(CONFIG, "utf8")) as { testMode?: boolean };
  ok("config back to testMode=false", cfg.testMode === false);

  let drift = 0;
  for (const slug of SLUGS) {
    const now = sourceHrefs(slug);
    const base = baseline[slug];
    if (now.length !== base.length || now.some((h, i) => h !== base[i])) drift++;
  }
  ok("all 23: authored hrefs byte-identical to pre-test baseline", drift === 0, `${drift} drifted`);

  jsErrors = [];
  await openSite(SLUGS[0] as string); // fleet is non-empty ([0] proved total > 0); cast is type-only
  const state = await page.evaluate(() => ({
    mode: window.NN_CONTACT && window.NN_CONTACT.testMode,
    marker: document.documentElement.getAttribute("data-nn-contact-test"),
    dom: Array.from(document.querySelectorAll("a[href]"))
      .map((a) => a.getAttribute("href"))
      .filter((h) => /^(?:(?:https?:)?\/\/wa\.me\/|tel:|mailto:)/i.test(h as string)), // selector a[href] guarantees a non-null attr
  }));
  ok("spot-check: site #1 dormant again", state.mode === false && state.marker === null);
  ok("spot-check: site #1 hrefs byte-identical", JSON.stringify(state.dom) === JSON.stringify(baseline[SLUGS[0] as string])); // same non-empty fleet proof
  ok("spot-check: zero script errors", jsErrors.length === 0, jsErrors[0]);
} finally {
  // The fleet must never be left in test mode, even if a phase above failed.
  setTestMode(false);
  inject();
}

console.log(`\n${pass} passed, ${fail} failed${fail ? "" : " ✓"}`);
if (failures.length) { console.log("failures:"); for (const f of failures) console.log("  -", f); }
process.exit(fail ? 1 : 0);
