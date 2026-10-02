/// <reference lib="dom" />
// B6 live proof — drives the REAL dashboard UI (dev server :8770 + local plane
// :8788) in the REAL profiled Chrome (CDP :9222): signs in as the test admin,
// then faq OFF → crisisNote OFF → both back ON on shreya-tyagi entirely through
// the Feature switchboard card, screenshotting every stage to
// screenshots/diya-b6-*.png and proving byte-identity at file level.
// Requires: deno task dev &  deno run --node-modules-dir=manual --allow-read=/home/kaljit/dev/workspace --allow-write=/home/kaljit/dev/workspace --allow-run --allow-env --allow-net scripts/control-plane.ts (unscoped: firebase-admin fetches Google JWKS) &  browser/nn-chrome.sh &
// Run from repo root: node tests/b6-live-proof.ts
import { connect } from "puppeteer-core";
import type { Page } from "puppeteer-core";
import { readFileSync } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import process from "node:process";

// type-only: window global injected by auth.js (erased at runtime)
declare global {
  interface Window {
    NN_AUTH?: { user?: { email: string | null } | null; isAdmin: () => boolean };
  }
}

const exec = promisify(execFile);
const BASE = "http://127.0.0.1:8770";
const EMAIL = "admin@test.com";
const PASS = "root1234";
const SLUG = "shreya-tyagi";
const FILE = `public/therapists/${SLUG}/index.html`;
const SHOTS = "screenshots";
const sleep = (ms: number): Promise<void> => new Promise<void>((r) => setTimeout(r, ms));
const shot = async (page: Page, name: string): Promise<void> => { await page.screenshot({ path: `${SHOTS}/${name}` }); console.log("  📸", name); };

const browser = await connect({ browserURL: "http://127.0.0.1:9222", defaultViewport: null });
let page = (await browser.pages()).find((p) => p.url().startsWith("http")) || await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.setCacheEnabled(false);
await page.bringToFront();

// Every `!`/`as` below is erased at runtime: the admin console control ids are
// guaranteed by the FATAL polls earlier in each phase, so a missing node still
// throws exactly as it did before the type sweep.
const git = async (...args: string[]): Promise<string> => (await exec("git", args, { maxBuffer: 8_000_000 })).stdout;
const preState = readFileSync(FILE, "utf8");

console.log("[1] open admin console");
await page.goto(BASE + "/admin/", { waitUntil: "networkidle2", timeout: 60000 });
await sleep(1500);

console.log("[2] sign in as test admin (or reuse an existing admin session)");
let state: { user: string | null | undefined; admin: boolean } = await page.evaluate(() => ({ user: window.NN_AUTH?.user?.email || null, admin: window.NN_AUTH ? window.NN_AUTH.isAdmin() : false }));
console.log("  session state:", JSON.stringify(state));
if (!state.user) {
  let triggerId: string | null = null;
  for (let i = 0; i < 30 && !triggerId; i++) {
    triggerId = await page.evaluate(() => {
      const t = document.getElementById("auth-open") || document.getElementById("signin-open");
      return t ? t.id : null;
    });
    if (!triggerId) await sleep(500);
  }
  if (!triggerId) { console.error("FATAL: no sign-in trigger rendered"); process.exit(1); }
  await page.evaluate((id: string) => document.getElementById(id)!.click(), triggerId);
  await sleep(400);
  await page.evaluate((email: string, pass: string) => {
    const d = document.getElementById("auth-dialog") as HTMLDialogElement;
    (d.querySelector("#auth-email") as HTMLInputElement).value = email;
    (d.querySelector("#auth-password") as HTMLInputElement).value = pass;
    d.querySelector("#auth-email-form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  }, EMAIL, PASS);
  await sleep(6500);
  state = await page.evaluate(() => ({ user: window.NN_AUTH?.user?.email, admin: window.NN_AUTH!.isAdmin() }));
}
if (state.user !== EMAIL || !state.admin) { console.error("FATAL: not signed in as test admin:", JSON.stringify(state)); process.exit(1); }
console.log("  signed in:", state.user, "· admin:", state.admin);

console.log("[3] Feature switchboard card loads (site picker + global defaults)");
for (let i = 0; i < 30; i++) {
  const n = await page.evaluate(() => document.querySelectorAll("#features-site-select option").length);
  if (n > 0) break;
  await sleep(500);
}
const picker = await page.evaluate(() => ({
  sites: document.querySelectorAll("#features-site-select option").length,
  globalRows: document.querySelectorAll("#features-global-list .admin-row").length,
  linked: [...document.querySelectorAll("#features-list .admin-row strong")].some((s) => s.textContent === "testContact"),
}));
if (!picker.sites) { console.error("FATAL: switchboard never populated — plane unreachable"); process.exit(1); }
console.log("  switchboard:", JSON.stringify(picker));

console.log("[4] pick " + SLUG + ", wait for flag rows");
await page.evaluate(() => {
  const sel = document.getElementById("features-site-select") as HTMLSelectElement;
  sel.value = "shreya-tyagi";
  sel.dispatchEvent(new Event("change", { bubbles: true }));
});
for (let i = 0; i < 20; i++) {
  const n = await page.evaluate(() => document.querySelectorAll("#features-list .admin-row").length);
  if (n > 0) break;
  await sleep(500);
}
await page.evaluate(() => document.getElementById("features-section")!.scrollIntoView({ block: "start" }));
await sleep(400);
await shot(page, "diya-b6-switchboard.png");
const rows = await page.evaluate(() => ({
  count: document.querySelectorAll("#features-list .admin-row").length,
  status: document.getElementById("features-count")!.textContent,
}));
console.log("  flag rows:", JSON.stringify(rows));
if (!rows.count) { console.error("FATAL: no flag rows rendered"); process.exit(1); }

async function flipOff(feature: string): Promise<void> {
  await page.evaluate((f: string) => {
    const row = [...document.querySelectorAll("#features-list .admin-row")]
      .find((r) => r.querySelector("strong")?.textContent === f)!;
    [...row.querySelectorAll("button")].find((b) => b.textContent === "Turn off")!.click();
  }, feature);
  await sleep(400);
  await page.evaluate(() => document.getElementById("features-confirm-off")!.click());
  await sleep(2500);
}

console.log("[5] faq OFF through the dialog (confirm first)");
await flipOff("faq");
let s1 = await page.evaluate(() => document.getElementById("features-count")!.textContent);
console.log("  after faq OFF:", s1);
await page.evaluate(() => document.getElementById("features-section")!.scrollIntoView({ block: "start" }));
await sleep(300);
await shot(page, "diya-b6-faq-off.png");

console.log("[6] crisisNote OFF — the second feature, same site");
await flipOff("crisisNote");
let s2 = await page.evaluate(() => document.getElementById("features-count")!.textContent);
console.log("  after crisisNote OFF:", s2);
await page.evaluate(() => document.getElementById("features-section")!.scrollIntoView({ block: "start" }));
await sleep(300);
await shot(page, "diya-b6-two-off.png");

console.log("[7] file-level truth after two OFFs");
const midState = readFileSync(FILE, "utf8");
const offCheck = {
  faqGone: !midState.includes('id="view-questions"'),
  crisisGone: !midState.includes("crisis-card"),
  block: midState.includes("NN-FEATURES v1"),
};
console.log("  ", JSON.stringify(offCheck));
if (!offCheck.faqGone || !offCheck.crisisGone || !offCheck.block) { console.error("FATAL: file state wrong after OFFs"); process.exit(1); }
const log = await git("log", "--format=%s", "-2");
console.log("  last commits:", JSON.stringify(log.trim().split("\n")));
if (!log.includes(`cp(feature): ${SLUG} — faq OFF`) || !log.includes(`cp(feature): ${SLUG} — crisisNote OFF`)) {
  console.error("FATAL: cp(feature) commits missing"); process.exit(1);
}

console.log("[8] turn both back ON (one action each — recovery is unguarded)");
async function flipOn(feature: string): Promise<void> {
  await page.evaluate((f: string) => {
    const row = [...document.querySelectorAll("#features-list .admin-row")]
      .find((r) => r.querySelector("strong")?.textContent === f)!;
    [...row.querySelectorAll("button")].find((b) => b.textContent === "Turn on")!.click();
  }, feature);
  await sleep(2500);
}
await flipOn("faq");
await flipOn("crisisNote");
const s3 = await page.evaluate(() => document.getElementById("features-count")!.textContent);
console.log("  after both ON:", s3);
await page.evaluate(() => document.getElementById("features-section")!.scrollIntoView({ block: "start" }));
await sleep(300);
await shot(page, "diya-b6-restored.png");

const finalHtml = readFileSync(FILE, "utf8");
const restored = finalHtml === preState;
console.log("\n[9] byte-identity after dashboard revert:", restored ? "YES ✓ (strict ===)" : "NO ✗");
if (!restored) { console.error("FATAL: restore broke byte-identity"); process.exit(1); }

browser.disconnect();
console.log("\n== LIVE PROOF COMPLETE — two features toggled OFF+ON via dashboard, byte-identical ==");
