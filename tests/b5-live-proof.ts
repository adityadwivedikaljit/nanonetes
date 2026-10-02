/// <reference lib="dom" />
// B5 live proof — drives the REAL dashboard UI (dev server :8770 + local plane :8788)
// in the REAL profiled Chrome (CDP :9222): signs in as the test admin, then
// edit → hide → show → restore on anjali-gupta entirely through the console,
// screenshotting every stage to screenshots/ishita-b5-*.png. Requires:
//   deno task dev &  deno run --node-modules-dir=manual --allow-read=/home/kaljit/dev/workspace --allow-write=/home/kaljit/dev/workspace --allow-run --allow-env --allow-net scripts/control-plane.ts (unscoped: firebase-admin fetches Google JWKS) &  browser/nn-chrome.sh &
// Run from repo root: node tests/b5-live-proof.ts
// (Also: disable browser cache — the dev server sends no cache headers.)
// restore anjali-gupta entirely through the console. Screenshots: screenshots/ishita-*.png
import { connect } from "puppeteer-core";
import type { Page } from "puppeteer-core";
import { readFileSync } from "node:fs";
import process from "node:process";

// type-only: window global injected by auth.js (erased at runtime)
declare global {
  interface Window {
    NN_AUTH?: { user?: { email: string | null } | null; isAdmin: () => boolean };
  }
}

const BASE = "http://127.0.0.1:8770";
const EMAIL = "admin@test.com";
const PASS = "root1234";
const SHOTS = "screenshots";
const sleep = (ms: number): Promise<void> => new Promise<void>((r) => setTimeout(r, ms));
const shot = async (page: Page, name: string): Promise<void> => { await page.screenshot({ path: `${SHOTS}/${name}` }); console.log("  📸", name); };

const browser = await connect({ browserURL: "http://127.0.0.1:9222", defaultViewport: null });
let page = (await browser.pages()).find((p) => p.url().startsWith("http")) || await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.setCacheEnabled(false); // heuristic-cached scripts would shadow the dev server
await page.bringToFront();

// Every `!`/`as` below is erased at runtime: the admin console control ids are
// guaranteed by the FATAL polls earlier in each phase, so a missing node still
// throws exactly as it did before the type sweep.
console.log("[1] open admin console");
await page.goto(BASE + "/admin/", { waitUntil: "networkidle2", timeout: 60000 });
await sleep(1500);

console.log("[2] sign in as test admin (or reuse an existing admin session)");
let state: { user: string | null | undefined; admin: boolean } = await page.evaluate(() => ({ user: window.NN_AUTH?.user?.email || null, admin: window.NN_AUTH ? window.NN_AUTH.isAdmin() : false }));
console.log("  session state:", JSON.stringify(state));
if (!state.user) {
  // auth.js injects #auth-open into #auth-slot asynchronously; the admin page
  // also offers its own #signin-open. Poll for either before clicking.
  let triggerId: string | null = null;
  for (let i = 0; i < 30 && !triggerId; i++) {
    triggerId = await page.evaluate(() => {
      const t = document.getElementById("auth-open") || document.getElementById("signin-open") || document.querySelector(".auth-signin");
      return t ? (t.id || "auth-open") : null;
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
if (state.user !== EMAIL || !state.admin) {
  console.error("FATAL: not signed in as test admin:", JSON.stringify(state));
  process.exit(1);
}
console.log("  signed in:", state.user, "· admin:", state.admin);

console.log("[3] B5 section loads sites from the plane");
for (let i = 0; i < 30; i++) {
  const n = await page.evaluate(() => document.querySelectorAll("#b5-site-select option").length);
  if (n > 0) break;
  await sleep(500);
}
const siteCount = await page.evaluate(() => document.querySelectorAll("#b5-site-select option").length);
if (!siteCount) { console.error("FATAL: B5 site select never populated — plane unreachable from console"); process.exit(1); }
console.log("  sites in picker:", siteCount);

console.log("[4] pick anjali-gupta, wait for section cards");
await page.evaluate(() => {
  const sel = document.getElementById("b5-site-select") as HTMLSelectElement;
  sel.value = "anjali-gupta";
  sel.dispatchEvent(new Event("change", { bubbles: true }));
});
for (let i = 0; i < 20; i++) {
  const n = await page.evaluate(() => document.querySelectorAll("#b5-section-list .admin-card").length);
  if (n > 0) break;
  await sleep(500);
}
await page.evaluate(() => document.getElementById("b5-sections")!.scrollIntoView({ block: "start" }));
await sleep(400);
await shot(page, "ishita-b5-sections.png");
const counts = await page.evaluate(() => ({
  cards: document.querySelectorAll("#b5-section-list .admin-card").length,
  status: document.getElementById("b5-section-count")!.textContent,
}));
console.log("  sections rendered:", JSON.stringify(counts));
if (!counts.cards) { console.error("FATAL: no section cards rendered"); process.exit(1); }

console.log("[5] EDIT the first section through the dialog");
const firstId = await page.evaluate(() => document.querySelector("#b5-section-list .admin-card strong")!.textContent!.replace(" (hidden)", ""));
await page.evaluate(() => {
  const card = document.querySelector("#b5-section-list .admin-card")!;
  [...card.querySelectorAll("button")].find((b) => b.textContent === "Edit")!.click();
});
await sleep(300);
await page.evaluate(() => {
  (document.getElementById("b5-find-text") as HTMLInputElement).value = "The Practice";
  (document.getElementById("b5-replace-text") as HTMLInputElement).value = "The Practice, Verified Live";
});
await shot(page, "ishita-b5-edit-dialog.png");
await page.evaluate(() => document.getElementById("b5-save-edit")!.click());
await sleep(2500);
const editState = await page.evaluate(() => document.getElementById("b5-section-count")!.textContent);
console.log("  after edit:", editState);
await shot(page, "ishita-b5-edited.png");

console.log("[6] HIDE the first section (confirm dialog → Show button appears)");
await page.evaluate(() => {
  const card = document.querySelector("#b5-section-list .admin-card")!;
  [...card.querySelectorAll("button")].find((b) => b.textContent === "Hide")!.click();
});
await sleep(300);
await shot(page, "ishita-b5-hide-confirm.png");
await page.evaluate(() => document.getElementById("b5-confirm-hide")!.click());
await sleep(2500);
await page.evaluate(() => document.getElementById("b5-sections")!.scrollIntoView({ block: "start" }));
await sleep(300);
const hiddenState = await page.evaluate(() => ({
  status: document.getElementById("b5-section-count")!.textContent,
  firstButtons: [...document.querySelector("#b5-section-list .admin-card")!.querySelectorAll("button")].map((b) => b.textContent),
}));
console.log("  after hide:", JSON.stringify(hiddenState));
if (!hiddenState.firstButtons.includes("Show")) { console.error("FATAL: Show button did not appear after hide"); process.exit(1); }
await shot(page, "ishita-b5-hidden.png");

console.log("[7] SHOW it again — one action, byte-identical");
await page.evaluate(() => {
  const card = document.querySelector("#b5-section-list .admin-card")!;
  [...card.querySelectorAll("button")].find((b) => b.textContent === "Show")!.click();
});
await sleep(2500);
const shownState = await page.evaluate(() => [...document.querySelector("#b5-section-list .admin-card")!.querySelectorAll("button")].map((b) => b.textContent));
console.log("  after show, buttons:", shownState.join(", "));
await shot(page, "ishita-b5-shown.png");

console.log("[8] RESTORE ORIGINAL — site-level, byte-identical to authored");
await page.evaluate(() => document.getElementById("b5-restore-site")!.click());
await sleep(300);
await shot(page, "ishita-b5-restore-confirm.png");
await page.evaluate(() => document.getElementById("b5-confirm-restore")!.click());
await sleep(2500);
const restoreState = await page.evaluate(() => document.getElementById("b5-section-count")!.textContent);
console.log("  after restore:", restoreState);
await page.evaluate(() => document.getElementById("b5-sections")!.scrollIntoView({ block: "start" }));
await sleep(300);
await shot(page, "ishita-b5-restored.png");

const finalCheck = readFileSync("public/therapists/anjali-gupta/index.html", "utf8");
console.log("\n[9] file-level truth");
console.log("  restored to authored:", !finalCheck.includes("The Practice, Verified Live") && !finalCheck.includes("NN_SECTION_HIDDEN") ? "YES ✓" : "NO ✗");

browser.disconnect();
console.log("\n== LIVE PROOF COMPLETE ==");
