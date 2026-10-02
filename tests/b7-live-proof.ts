/// <reference lib="dom" />
// B7 live proof — drives the REAL dashboard UI (dev server :8770 + local plane
// :8788) in the REAL profiled Chrome (CDP :9222): signs in as the test admin,
// then picks a site → section → tool, PREVIEWS the mounted instrument, APPLIES
// through the confirm dialog, verifies the committed file, views the live
// headerless frame on the site, REMOVES through the card, and proves
// byte-identity at file level. Screenshots: screenshots/nisha-b7-*.png.
// Requires: deno task dev &  deno run --node-modules-dir=manual --allow-read=/home/kaljit/dev/workspace --allow-write=/home/kaljit/dev/workspace --allow-run --allow-env --allow-net scripts/control-plane.ts (unscoped: firebase-admin fetches Google JWKS) &  browser/nn-chrome.sh &
// Run from repo root: node tests/b7-live-proof.ts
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
const SLUG = "arati-bhatt"; // demo-tier vintage — the site the CEO reviewed
const SECTION = "intro"; // the registry's first section = the designated default place
const TOOL = "battery-stroop";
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
  // Firebase + Identity Toolkit latency varies — poll instead of a fixed sleep
  let signed = false;
  for (let i = 0; i < 30 && !signed; i++) {
    await sleep(500);
    signed = await page.evaluate(() => window.NN_AUTH?.user?.email === EMAIL);
  }
  state = await page.evaluate(() => ({ user: window.NN_AUTH?.user?.email, admin: window.NN_AUTH!.isAdmin() }));
}
if (state.user !== EMAIL || !state.admin) { console.error("FATAL: not signed in as test admin:", JSON.stringify(state)); process.exit(1); }

console.log("[3] wait for the embed picker card (plane probe + catalog load)");
let cardReady: boolean | null = false;
for (let i = 0; i < 40 && !cardReady; i++) {
  cardReady = await page.evaluate(() => {
    const sec = document.getElementById("embeds-section");
    return sec && !sec.hidden && ((document.getElementById("embeds-tool-select") as HTMLSelectElement | null)?.options?.length as number) > 0; // select contract; both casts erased — undefined > 0 was already false before the sweep
  });
  if (!cardReady) await sleep(500);
}
if (!cardReady) { console.error("FATAL: embeds card never became ready (is the control plane running?)"); process.exit(1); }
console.log("  card ready —", await page.evaluate(() => (document.getElementById("embeds-tool-select") as HTMLSelectElement).options.length), "tools in the picker");

console.log(`[4] pick ${SLUG} → ${SECTION} → ${TOOL}`);
await page.evaluate((slug: string) => {
  const s = document.getElementById("embeds-site-select") as HTMLSelectElement;
  s.value = slug;
  s.dispatchEvent(new Event("change", { bubbles: true }));
}, SLUG);
await sleep(1500);
const sectionPicked = await page.evaluate((sectionId: string) => {
  const s = document.getElementById("embeds-section-select") as HTMLSelectElement;
  const wanted = [...s.options].find((o) => o.value === sectionId);
  if (!wanted) return false;
  s.value = sectionId;
  return true;
}, SECTION);
if (!sectionPicked) { console.error("FATAL: section option missing"); process.exit(1); }
await page.select("#embeds-tool-select", TOOL);
await sleep(400);

console.log("[5] PREVIEW — the instrument mounts right in the console");
await page.click("#embeds-preview-btn");
await sleep(3500);
const previewMounted = await page.evaluate(() => Boolean(document.querySelector("#embeds-preview [data-nn-embed] iframe")));
if (!previewMounted) { console.error("FATAL: preview iframe did not mount"); process.exit(1); }
console.log("  preview iframe mounted");
await page.evaluate(() => document.getElementById("embeds-preview")!.scrollIntoView({ block: "center" }));
await sleep(400);
await shot(page, "nisha-b7-preview.png");

console.log("[6] APPLY through the confirm dialog");
await page.evaluate(() => document.getElementById("embeds-apply-btn")!.scrollIntoView({ block: "center" }));
await page.click("#embeds-apply-btn");
await sleep(400);
const noteText = await page.evaluate(() => document.getElementById("embeds-apply-note")?.textContent || "");
console.log("  confirm note:", noteText.slice(0, 110) + "…");
await page.click("#embeds-confirm-apply");
await sleep(2500);
const statusText = await page.evaluate(() => document.getElementById("embeds-count")?.textContent || "");
console.log("  status:", statusText);
const appliedFile = readFileSync(FILE, "utf8");
if (!appliedFile.includes(`<!--NN-EMBED v1:${TOOL}@${SECTION}-->`)) { console.error("FATAL: embed block not in the file after apply"); process.exit(1); }
const subj = (await git("log", "--format=%s", "-1")).trim();
if (subj !== `cp(embed): ${SLUG}#${SECTION} — ${TOOL} applied`) { console.error("FATAL: unexpected commit subject:", subj); process.exit(1); }
console.log("  committed:", subj);
await shot(page, "nisha-b7-applied.png");

console.log("[7] view the embed LIVE on the site (headerless frame in her page)");
await page.goto(`${BASE}/therapists/${SLUG}/`, { waitUntil: "networkidle2", timeout: 60000 });
await sleep(800);
await page.evaluate(() => {
  const el = document.querySelector("[data-nn-embed]") as Element; // cast erased: a missing node throws here exactly as before
  let n: Element | null = el;
  while (n && n !== document.documentElement) {
    if (n.scrollHeight > n.clientHeight + 4) {
      const er = el.getBoundingClientRect(), nr = n.getBoundingClientRect();
      n.scrollTop += er.top - nr.top - Math.max(0, (n.clientHeight - er.height) / 2);
    }
    n = n.parentElement;
  }
  window.scrollTo(0, window.scrollY + el.getBoundingClientRect().top - innerHeight / 2);
});
await sleep(4000);
const live = await page.evaluate(() => {
  const f = document.querySelector("[data-nn-embed] iframe");
  return { mounted: Boolean(f), src: f?.getAttribute("src") || null };
});
if (!live.mounted) { console.error("FATAL: live iframe did not mount"); process.exit(1); }
console.log("  live frame:", live.src);
await shot(page, "nisha-b7-live.png");

console.log("[8] REMOVE through the card — byte-identity proof");
await page.goto(BASE + "/admin/", { waitUntil: "networkidle2", timeout: 60000 });
await sleep(1500);
let listReady: boolean | null = false;
for (let i = 0; i < 30 && !listReady; i++) {
  listReady = await page.evaluate((tool: string) => {
    const sec = document.getElementById("embeds-section");
    if (!sec || sec.hidden) return false;
    return [...document.querySelectorAll("#embeds-list .admin-row strong")].some((s) => s.textContent!.includes("Stroop")); // textContent of an element is never null (lib conservatism)
  }, TOOL);
  if (!listReady) await sleep(500);
}
if (!listReady) { console.error("FATAL: applied embed not listed in the card"); process.exit(1); }
await page.evaluate(() => {
  const row = [...document.querySelectorAll("#embeds-list .admin-row")].find((r) => r.textContent!.includes("Stroop"))!; // listReady poll proved the row exists
  [...row.querySelectorAll("button")].find((b) => b.textContent!.trim() === "Remove")!.click();
});
await sleep(2500);
const rmStatus = await page.evaluate(() => document.getElementById("embeds-count")?.textContent || "");
console.log("  status:", rmStatus);
const afterFile = readFileSync(FILE, "utf8");
if (afterFile !== preState) {
  console.error("FATAL: file not byte-identical after remove");
  process.exit(1);
}
console.log("  BYTE-IDENTICAL: file === pre-test state (strict ===)");
const rmSubj = (await git("log", "--format=%s", "-1")).trim();
console.log("  committed:", rmSubj);
await shot(page, "nisha-b7-removed.png");

console.log(`\n== LIVE PROOF GREEN == 4 screenshots in ${SHOTS}/ · apply+remove commits in git · file byte-identical`);
process.exit(0);
