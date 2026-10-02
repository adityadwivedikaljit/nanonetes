/// <reference lib="dom" />
// Fleet verification screenshots — production evidence for reports.html
// Read-only: loads pages, signs in ONLY as the e2e test account where needed,
// screenshots, signs out. Saves to workspace reports-screenshots/.
import { connect } from "puppeteer-core";

// type-only: window global injected by auth.js (erased at runtime);
// shape kept identical to the other suites so global declarations merge cleanly
declare global {
  interface Window {
    NN_AUTH?: { user?: { email: string | null } | null; isAdmin: () => boolean };
  }
}

const OUT = "/home/kaljit/dev/workspace/reports-screenshots";
const shots: string[] = [];

const browser = await connect({ browserURL: "http://127.0.0.1:9222", defaultViewport: null });
let page = (await browser.pages()).find((p) => p.url().startsWith("http")) || (await browser.newPage());
await page.bringToFront();

// Every `!`/`as` in signIn/signOut is erased at runtime: the auth control ids
// were contract-proven by tests/auth.e2e.ts, so a missing node still throws
// exactly as it did before the type sweep.
async function go(url: string, w = 1366, h = 900, settle = 3200): Promise<void> {
  await page.setViewport({ width: w, height: h });
  await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });
  await new Promise<void>((r) => setTimeout(r, settle));
}
async function shot(name: string): Promise<void> {
  const file = `${OUT}/${name}.png`;
  await page.screenshot({ path: file });
  shots.push(name);
  console.log("shot", name);
}
async function signIn(): Promise<string> {
  return page.evaluate(async (): Promise<string> => {
    if (window.NN_AUTH && window.NN_AUTH.user) return "already";
    const btn = document.getElementById("auth-open") || document.querySelector(".auth-signin");
    if (!btn) return "no-btn";
    btn.click();
    await new Promise<void>((r) => setTimeout(r, 500));
    const d = document.getElementById("auth-dialog");
    if (!d) return "no-dialog";
    const label = (): string => d.querySelector("#auth-submit")!.textContent as string; // textContent of an element is never null (lib conservatism)
    let guard = 4;
    while (!/create|sign in/i.test(label()) && guard-- > 0) (d.querySelector("#auth-altmode") as HTMLElement).click(); // HTMLElement owns click()
    if (!/sign in/i.test(label())) (d.querySelector("#auth-altmode") as HTMLElement).click();
    (d.querySelector("#auth-email") as HTMLInputElement).value = "e2e@nanonetes.test";
    (d.querySelector("#auth-password") as HTMLInputElement).value = "Nn-E2E-2026!verify";
    d.querySelector("#auth-email-form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await new Promise<void>((r) => setTimeout(r, 6500));
    return window.NN_AUTH!.user ? "in" : "fail:" + (d.querySelector("#auth-error")!.textContent as string); // signed-in poll mirrors the original read
  });
}
async function signOut(): Promise<string> {
  return page.evaluate(async (): Promise<string> => {
    if (!window.NN_AUTH || !window.NN_AUTH.user) return "out";
    const acc = document.querySelector(".auth-account");
    if (acc) { acc.setAttribute("open", ""); document.getElementById("auth-signout")?.click(); }
    await new Promise<void>((r) => setTimeout(r, 2500));
    return "done";
  });
}

// 1. Brand home (now opens on the brain per commit 98e7bdb)
await go("https://nanonetes.com/");
await shot("01-brand-home");

// 2-8. Brain views
const views: [string, string][] = [["02-brain-explore", "/brain/"], ["03-brain-atlas", "/brain/?view=atlas"],
["04-brain-boundaries", "/brain/?view=boundaries"], ["05-brain-graph", "/brain/?view=graph"],
["06-brain-slices", "/brain/?view=slices"], ["07-brain-pathways", "/brain/?view=pathways"],
["08-brain-clinic", "/brain/?view=clinic"]];
for (const [name, path] of views) {
  await go("https://nanonetes.com" + path, 1366, 900, 4200);
  await shot(name);
}

// 9. Battery
await go("https://nanonetes.com/battery/", 1366, 900, 2000);
await shot("09-battery");

// 10-11. Account + workspace (as e2e member)
await go("https://nanonetes.com/account/", 1366, 900, 2000);
console.log("signin:", await signIn());
await go("https://nanonetes.com/account/", 1366, 900, 2600);
await shot("10-account-member");
await go("https://nanonetes.com/workspace/", 1366, 900, 2600);
await shot("11-workspace");

// 12. Admin as NON-admin (expect claim gate — that is the evidence)
await go("https://nanonetes.com/admin/", 1366, 900, 2600);
await shot("12-admin-nonadmin-gate");

// 13-15. Sites: veteran, new, art-passed
await go("https://anjali.nanonetes.com/", 1366, 900, 2200);
await shot("13-site-anjali");
await go("https://aarushi.nanonetes.com/", 1366, 900, 2200);
await shot("14-site-aarushi-new");
await go("https://aarushi.nanonetes.com/", 390, 844, 2200);
await shot("15-site-aarushi-mobile");
await go("https://udayan-mental-health.nanonetes.com/", 1366, 900, 2400);
await shot("16-site-udayan-artpass");

// 16-17. The two 320px defects (evidence, not fixed — CEO ordered no changes)
await go("https://kavita.nanonetes.com/", 320, 700, 2200);
await shot("17-defect-kavita-320");
await go("https://archana.nanonetes.com/", 320, 700, 2200);
await shot("18-defect-archana-320");

await signOut();
browser.disconnect();
console.log("DONE", shots.length, "screenshots");
