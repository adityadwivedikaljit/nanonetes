/// <reference lib="dom" />
// Nanonetes auth E2E — runs the REAL Firebase flows in the REAL profiled
// Chrome (CDP :9222 via browser/nn-chrome.sh). No mocks: every assertion is
// a live round-trip. Usage: node tests/auth.e2e.ts [baseUrl]
//   baseUrl defaults to http://127.0.0.1:8770 (deno task dev).
// Exit code 0 = all green. Any FAIL = exit 1. "No surprises."
import { connect } from "puppeteer-core";
import type { Page } from "puppeteer-core";
import process from "node:process";

// type-only: window globals injected by auth.js (declaration is erased at runtime)
declare global {
  interface Window {
    NN_AUTH?: { user?: { email: string | null } | null; isAdmin: () => boolean };
    NN_FIREBASE?: unknown;
  }
}

const BASE = process.argv[2] || "http://127.0.0.1:8770";
const E2E_EMAIL = "e2e@nanonetes.test";
const E2E_PASS = "Nn-E2E-2026!verify";

let pass = 0, fail = 0;
const failures: string[] = [];
function ok(name: string, cond: boolean, detail?: string): void {
  if (cond) { pass++; console.log("  PASS", name); }
  else { fail++; failures.push(name + (detail ? " — " + detail : "")); console.log("  FAIL", name, detail || ""); }
}
const sleep = (ms: number): Promise<void> => new Promise<void>((r) => setTimeout(r, ms));

// auth.js injects its UI asynchronously (after the Firebase module loads) and
// renders DIFFERENT UI per auth state: #auth-open/.auth-signin when signed OUT,
// the .auth-account chip when signed IN. Wait for whichever appears — on a
// signed-in persistent profile #auth-open will not exist until sign-out.
async function waitAuthUi(page: Page, timeoutMs = 30000): Promise<boolean> {
  return page.waitForFunction(
    () => document.querySelector(".auth-account") || document.getElementById("auth-open") || document.querySelector(".auth-signin"),
    { timeout: timeoutMs },
  ).then(() => true).catch(() => false);
}

async function open(page: Page, path: string): Promise<void> {
  await page.goto(BASE + path, { waitUntil: "networkidle2", timeout: 60000 });
  await sleep(1200);
}

// Every `!`/`as` in the helpers below is erased at runtime: element ids were
// contract-checked in [1], so a missing node still throws exactly as before.
async function signOutIfSignedIn(page: Page): Promise<string> {
  return page.evaluate(async (): Promise<string> => {
    if (!window.NN_AUTH || !window.NN_AUTH.user) return "already-out";
    const acc = document.querySelector(".auth-account");
    if (!acc) return "no-account-ui";
    acc.setAttribute("open", "");
    // retry up to 3× — under load the click can race the menu render
    for (let i = 0; i < 3; i++) {
      const btn = document.getElementById("auth-signout");
      if (btn) { btn.click(); await new Promise<void>((r) => setTimeout(r, 2500)); }
      if (!window.NN_AUTH.user) return "signed-out";
      acc.setAttribute("open", "");
      await new Promise<void>((r) => setTimeout(r, 800));
    }
    return window.NN_AUTH.user ? "still-signed-in" : "signed-out";
  });
}

// Mode-aware: reads the submit label so a stale create/sign-in state can
// never misdirect a submit (the exact bug that bit the first run).
async function setCreateMode(page: Page, want: boolean): Promise<string> {
  return page.evaluate(async (want: boolean): Promise<string> => {
    const d = document.getElementById("auth-dialog") as HTMLDialogElement;
    const label = (): string => d.querySelector("#auth-submit")!.textContent as string; // textContent of an element is never null (string|null is a lib conservatism)
    let guard = 4;
    while ((/create/i.test(label())) !== want && guard-- > 0) {
      (d.querySelector("#auth-altmode") as HTMLElement).click(); // HTMLElement owns click(); cast erased
    }
    await new Promise<void>((res) => setTimeout(res, 150));
    return /create/i.test(label()) ? "create" : "signin";
  }, want);
}

async function fillSubmit(page: Page, email: string, pass: string) {
  return page.evaluate(async (email: string, pass: string) => {
    const d = document.getElementById("auth-dialog") as HTMLDialogElement;
    (d.querySelector("#auth-email") as HTMLInputElement).value = email;
    (d.querySelector("#auth-password") as HTMLInputElement).value = pass;
    d.querySelector("#auth-email-form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await new Promise<void>((r) => setTimeout(r, 6500));
    return {
      open: d.open,
      err: d.querySelector("#auth-error")!.textContent as string,
      user: window.NN_AUTH!.user ? window.NN_AUTH!.user.email : null, // signed-in session at both call sites (this helper has no guard)
    };
  }, email, pass);
}

const browser = await connect({ browserURL: "http://127.0.0.1:9222", defaultViewport: null });
let page = (await browser.pages()).find((p) => p.url().startsWith("http"));
if (!page) page = await browser.newPage();
await page.bringToFront();

const jsErrors: string[] = [];
page.on("pageerror", (e) => jsErrors.push((e as Error).message)); // puppeteer 24 types the pageerror payload as unknown; payloads are Error at runtime
page.on("console", (m) => {
  if (m.type() !== "error") return;
  // "Failed to load resource: … 400" is the network layer reporting Firebase's
  // REST response to our intentional negative probes — not a script error.
  if (/^Failed to load resource/.test(m.text())) return;
  jsErrors.push(m.text());
});

console.log("\n== auth.e2e against", BASE, "==\n");

console.log("[1] page contracts (/, /battery/, /brain/)");
for (const path of ["/", "/battery/", "/brain/"]) {
  await open(page, path);
  // WAIT for the injection instead of betting on open()'s fixed sleep — a
  // cold Chrome + cold dev server can still be executing the module graph
  // when networkidle2 settles (the exact shape of the flaky first run).
  const ready = await page.waitForFunction(
    () => !!window.NN_FIREBASE && !!window.NN_AUTH
      && !!document.getElementById("auth-slot") && !!document.getElementById("auth-dialog"),
    { timeout: 30000 },
  ).then(() => true).catch(() => false);
  const c = ready
    ? await page.evaluate(() => ({
      slot: !!document.getElementById("auth-slot"),
      dialog: !!document.getElementById("auth-dialog"),
      controls: ["auth-google", "auth-email", "auth-password", "auth-submit", "auth-altmode", "auth-forgot", "auth-close"]
        .every((id) => !!document.getElementById(id)),
      cfg: !!window.NN_FIREBASE,
      auth: !!window.NN_AUTH,
      // the UI injected in EITHER state: .auth-signin when out, the chip when in —
      // a signed-in persistent profile must not read as a missing contract
      signin: !!document.querySelector(".auth-signin") || !!document.querySelector(".auth-account"),
    }))
    : { slot: false, dialog: false, controls: false, cfg: false, auth: false, signin: false };
  ok(path + " auth contract", c.slot && c.dialog && c.controls && c.cfg && c.auth, JSON.stringify(c));
}

console.log("\n[2] sign-in dialog open/close");
await open(page, "/");
ok("auth UI injected", await waitAuthUi(page));
// state normalization: a persistent profile may still hold the e2e session
const pre = await signOutIfSignedIn(page);
ok("pre-clean signed-out state", pre === "already-out" || pre === "signed-out", pre);
await sleep(400);
await page.evaluate(() => document.getElementById("auth-open")!.click()); // trigger contract-checked in [1]
await sleep(400);
ok("dialog opens", await page.evaluate(() => (document.getElementById("auth-dialog") as HTMLDialogElement).open));
await page.evaluate(() => document.getElementById("auth-close")!.click());
await sleep(200);
ok("dialog closes", !(await page.evaluate(() => (document.getElementById("auth-dialog") as HTMLDialogElement).open)));

console.log("\n[3] validation + friendly errors (live Firebase)");
await page.evaluate(() => document.getElementById("auth-open")!.click());
await sleep(300);
let r: string | { open: boolean; err: string; user: string | null } = await fillSubmit(page, "not-an-email", "whatever123");
ok("invalid email → friendly", /email address/i.test(r.err) || /not.*valid/i.test(r.err), r.err);
await setCreateMode(page, false);
r = await fillSubmit(page, "e2e@nanonetes.test", "nope");
ok("wrong password → friendly", /did not match/i.test(r.err), r.err);
const wm = await setCreateMode(page, true);
r = await page.evaluate(async (): Promise<string> => {
  const d = document.getElementById("auth-dialog") as HTMLDialogElement;
  (d.querySelector("#auth-email") as HTMLInputElement).value = "weak@nanonetes.test";
  (d.querySelector("#auth-password") as HTMLInputElement).value = "abc";
  d.querySelector("#auth-email-form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  await new Promise<void>((res) => setTimeout(res, 5000));
  return d.querySelector("#auth-error")!.textContent as string;
});
ok("weak password → friendly (mode=" + wm + ")", /8 characters/i.test(r), r);

console.log("\n[4] account lifecycle (create-or-signin → chip → non-admin → signout)");
const so1 = await signOutIfSignedIn(page);
ok("clean sign-out before lifecycle", so1 === "already-out" || so1 === "signed-out", so1);
await page.evaluate(() => document.getElementById("auth-open")!.click());
await sleep(300);
// deterministic: try CREATE; if the account already exists, switch to SIGN-IN
const m1 = await setCreateMode(page, true);
r = await fillSubmit(page, E2E_EMAIL, E2E_PASS);
if (r.user !== E2E_EMAIL && /already exists|did not match/i.test(r.err)) {
  await setCreateMode(page, false);
  r = await fillSubmit(page, E2E_EMAIL, E2E_PASS);
  ok("sign-in to existing account (" + m1 + "→signin)", r.user === E2E_EMAIL, JSON.stringify(r));
} else {
  ok("account created + signed in (" + m1 + ")", r.user === E2E_EMAIL, JSON.stringify(r));
}
ok("account chip shows email", (await page.evaluate((): string | null => {
  const l = document.querySelector(".auth-label"); return l && l.textContent;
})) === E2E_EMAIL);
ok("non-admin: no master-dashboard link", !(await page.evaluate(() =>
  !!document.querySelector('.auth-menu a[href="/master-dashboard/"]'))));
ok("isAdmin() false for e2e account", !(await page.evaluate(() => window.NN_AUTH!.isAdmin()))); // signed-in proven by the previous ok
const so2 = await signOutIfSignedIn(page);
ok("sign out works", so2 === "signed-out", so2);
ok("sign-in button restored", await page.evaluate(() => !!document.querySelector(".auth-signin")));

// [5] password reset — REMOVED 2026-10-02 by CEO order (the quota law): every
// run burned a real Firebase reset email (RESET_PASSWORD_EXCEED_LIMIT flaked
// Vidya §16 and Alexandria's 008 report) to re-prove a flow already proven.
// The #auth-forgot control is still contract-checked in [1]. Restore this
// section only when paying customers make quota a non-issue.
console.log("\n[5] overflow sweep (standing rule)");
let overflows = 0;
for (const w of [320, 390, 768, 1280, 1920]) {
  await page.setViewport({ width: w, height: 900 });
  await sleep(250);
  const m = await page.evaluate(() => {
    const d = document.scrollingElement!; // null only for detached documents
    return { sw: d.scrollWidth, cw: d.clientWidth };
  });
  if (m.sw > m.cw + 1) { overflows++; console.log("    overflow at", w, m.sw, ">", m.cw); }
}
ok("zero horizontal overflow", overflows === 0);
await page.setViewport({ width: 1280, height: 900 });

console.log("\n[6] zero JS errors across the run");
ok("no script errors", jsErrors.length === 0, jsErrors.slice(0, 3).join(" | "));

browser.disconnect();
console.log("\n== RESULT:", pass, "passed,", fail, "failed", fail ? "==" : "— ALL GREEN ==");
if (fail) { console.log(failures.map((f) => "  ✗ " + f).join("\n")); process.exit(1); }
