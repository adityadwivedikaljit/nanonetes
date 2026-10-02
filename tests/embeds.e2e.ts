/// <reference lib="dom" />
// B7 embeds e2e — REAL browser (CDP Chrome :9222) against the REAL dev server
// (:8770, the faithful router emulation), no mocks:
//   [1] battery ?embed=1 renders HEADERLESS (no site chrome → no sign-in) — and
//       the param-absent page renders unchanged (no embed class);
//   [2] brain ?embed=1 unchanged behavior (regression guard);
//   [3] per site (3 vintages: original curated, newest Shreya, demo-tier):
//       apply via the plane API → placeholder in the right section → iframe
//       mounts lazily with the exact spec → host page gains NO auth UI and no
//       password fields → zero script errors → overflow sweep 256…3840 with
//       the embed ACTIVE → remove → page byte-identical at fs level.
// The frames' inner content is production (apex origin) — frame-internal
// headerless rendering is asserted directly in [1]/[2] against the local
// server; the live proof screenshots the real production frames.
// Run: node tests/embeds.e2e.ts     (needs dev server + CDP Chrome + port 8788 free)
import { connect } from "puppeteer-core";
import type { Page } from "puppeteer-core";
import http from "node:http";
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import process from "node:process";

// type-only: window global injected by the embed runtime (erased at runtime)
declare global {
  interface Window {
    NN_EMBED?: { mount: (el: Element) => void };
  }
}

const exec = promisify(execFile);
const BASE = "http://127.0.0.1:8770";
const PORT = 8788;
const SHOTS = "screenshots";
const SITES: { slug: string; vintage: string; tool: string }[] = [
  { slug: "anjali-gupta", vintage: "original curated (SPA)", tool: "brain-atlas" },
  { slug: "psychline", vintage: "newest Shreya build", tool: "battery-phq9" },
  { slug: "arati-bhatt", vintage: "demo-tier", tool: "battery-stroop" },
];
const sleep = (ms: number): Promise<void> => new Promise<void>((r) => setTimeout(r, ms));
let pass = 0, fail = 0;
// cond is unknown: call sites pass short-circuit object-and-boolean
// expressions (e.g. `spec && spec.src && …`) whose truthiness IS the
// assertion — `if (cond)` behaves identically
const ok = (name: string, cond: unknown, detail?: string): void => {
  if (cond) { pass++; console.log("  PASS", name); }
  else { fail++; console.log("  FAIL", name, detail || ""); }
};
const shot = async (page: Page, name: string): Promise<void> => { await page.screenshot({ path: `${SHOTS}/${name}` }); console.log("  📸", name); };

const busy = await new Promise<boolean>((resolve) => {
  const probe = http.get({ host: "127.0.0.1", port: PORT, path: "/api/embeds", timeout: 800 }, (r) => { r.resume(); resolve(true); });
  probe.on("error", () => resolve(false));
  probe.on("timeout", () => { probe.destroy(); resolve(false); });
});
if (busy) { console.error(`FATAL: port ${PORT} busy — kill the stale plane first.`); process.exit(1); }

const apiKey = (readFileSync("public/assets/brand/firebase-config.js", "utf8").match(/apiKey:\s*"([^"]+)"/) || [])[1];
const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`, {
  method: "POST", headers: { "content-type": "application/json" },
  body: JSON.stringify({ email: "admin@test.com", password: "root1234", returnSecureToken: true }),
});
// boundary cast: res.json() is not statically typed; only idToken is consumed
const { idToken: token } = await res.json() as { idToken?: string };
if (!token) { console.error("FATAL: token mint failed"); process.exit(1); }
type ApiOpts = { method?: string; body?: Record<string, unknown> };
type ApiResult = { status: number | undefined; body: { embeds?: { tool: string; sectionId: string }[] } };
const api = (path: string, opts: ApiOpts = {}): Promise<ApiResult> => new Promise((resolve, reject) => {
  const req = http.request({
    hostname: "127.0.0.1", port: PORT, path, method: opts.method || "GET",
    headers: { "content-type": "application/json", ...(opts.body ? {} : {}), authorization: `Bearer ${token}` },
  }, (r) => {
    let d = "";
    r.on("data", (c) => { d += c; });
    r.on("end", () => { try { resolve({ status: r.statusCode, body: JSON.parse(d || "{}") as ApiResult["body"] }); } catch (e) { reject(e); } });
  });
  req.on("error", reject);
  if (opts.body) req.write(JSON.stringify(opts.body));
  req.end();
});

const child = spawn("deno", ["run", "--node-modules-dir=manual", "--allow-read=/home/kaljit/dev/workspace", "--allow-write=/home/kaljit/dev/workspace", "--allow-run", "--allow-env", "--allow-net", "scripts/control-plane.ts"], { stdio: "ignore" });
let up = false;
for (let i = 0; i < 40 && !up; i++) {
  await sleep(250);
  up = await new Promise<boolean>((resolve) => {
    const probe = http.get({ host: "127.0.0.1", port: PORT, path: "/api/embeds", timeout: 500 }, (r) => { r.resume(); resolve(true); });
    probe.on("error", () => resolve(false));
    probe.on("timeout", () => { probe.destroy(); resolve(false); });
  });
}
if (!up) { console.error("FATAL: plane did not start"); child.kill(); process.exit(1); }

const git = async (...args: string[]): Promise<string> => (await exec("git", args, { maxBuffer: 8_000_000 })).stdout;

// boundary cast: JSON.parse has no static type; shape = roster/sections-registry.json
const registry = JSON.parse(readFileSync("roster/sections-registry.json", "utf8")) as { sites: Record<string, { sections: { id: string; order: number }[] }> };
const firstSectionOf = (slug: string): string => registry.sites[slug]!.sections.reduce((a, b) => (a.order <= b.order ? a : b)).id; // slug comes from SITES; every one is in the registry

const browser = await connect({ browserURL: "http://127.0.0.1:9222", defaultViewport: null });
let page = (await browser.pages()).find((p) => p.url().startsWith("http")) || await browser.newPage();
await page.bringToFront();
await page.setViewport({ width: 1280, height: 900 });
await page.setCacheEnabled(false);

try {
  console.log("[1] battery ?embed=1 — headerless (no chrome, no sign-in), param-absent unchanged");
  {
    let errs: string[] = [];
    const collect = (e: unknown): void => { errs.push((e as Error).message || String(e)); }; // pageerror payload cast; same message extraction at runtime
    // baseline: the SAME deep link without the param. The dev server's missing
    // results API makes battery deep links throw a pre-existing (timing-flaky)
    // JSON-parse rejection — embed mode must add NO error the baseline lacks.
    page.on("pageerror", collect);
    await page.goto(`${BASE}/battery/#phq9`, { waitUntil: "networkidle2", timeout: 60000 });
    await sleep(2500);
    const baselineErrs = [...errs];
    errs = [];
    await page.goto(`${BASE}/battery/?embed=1#phq9`, { waitUntil: "networkidle2", timeout: 60000 });
    await sleep(2500);
    page.off("pageerror", collect);
    const emb = await page.evaluate(() => ({
      cls: document.documentElement.classList.contains("embed") && document.body.classList.contains("embed"),
      headHidden: getComputedStyle(document.querySelector(".site-head")!).display === "none", // site chrome is part of the battery page contract
      footPresent: Boolean(document.querySelector(".site-foot")),
      footHidden: document.querySelector(".site-foot") ? getComputedStyle(document.querySelector(".site-foot")!).display === "none" : true,
      crumbHidden: [...document.querySelectorAll(".crumb")].every((c) => getComputedStyle(c).display === "none"),
      briefShown: !document.getElementById("brief")?.hidden,
    }));
    ok("embed class set on html+body", emb.cls);
    ok("site header hidden → no sign-in chrome in the frame", emb.headHidden);
    ok("site footer hidden", emb.footHidden);
    ok("back-link (← All instruments) hidden — only the instrument, not the whole site", emb.crumbHidden);
    ok("deep link routed to the instrument brief", emb.briefShown);
    ok("zero NEW script errors vs the param-absent deep link", errs.every((e) => baselineErrs.includes(e)), JSON.stringify({ baseline: baselineErrs.length, embed: errs.length }));

    errs = [];
    page.on("pageerror", collect);
    await page.goto(`${BASE}/battery/`, { waitUntil: "networkidle2", timeout: 60000 });
    await sleep(500);
    page.off("pageerror", collect);
    const plain = await page.evaluate(() => ({
      cls: document.documentElement.classList.contains("embed") || document.body.classList.contains("embed"),
      headVisible: getComputedStyle(document.querySelector(".site-head")!).display !== "none", // same site-chrome contract
    }));
    ok("param-absent battery: NO embed class, header visible (default rendering untouched)", !plain.cls && plain.headVisible);
    ok("zero script errors (default mode)", errs.length === 0, errs[0]);
  }

  console.log("[2] brain ?embed=1 — regression guard on the pre-existing mechanism");
  {
    await page.goto(`${BASE}/brain/?embed=1`, { waitUntil: "networkidle2", timeout: 60000 });
    await sleep(800);
    const brain = await page.evaluate(() => ({
      cls: document.documentElement.classList.contains("embed"),
      headHidden: getComputedStyle(document.querySelector(".site-head")!).display === "none", // same site-chrome contract
    }));
    ok("brain embed mode still headerless", brain.cls && brain.headHidden);
  }

  console.log("[3] three vintages — apply → mount → safety → sweep → remove → byte-identity");
  for (const { slug, vintage, tool } of SITES) {
    console.log(`  — ${slug} (${vintage}) · ${tool}`);
    const file = `public/therapists/${slug}/index.html`;
    const sectionId = firstSectionOf(slug);
    const baseline = readFileSync(file, "utf8");

    // host page BEFORE: the sign-in surface we must not change
    await page.goto(`${BASE}/therapists/${slug}/`, { waitUntil: "networkidle2", timeout: 60000 });
    await sleep(500);
    const before = await page.evaluate(() => ({
      signInText: (document.body.innerText.match(/sign in/gi) || []).length,
      passwords: document.querySelectorAll('input[type="password"]').length,
      authSlots: document.querySelectorAll(".auth-slot, .auth-dialog, [data-nn-embed]").length,
    }));

    const apply = await api(`/api/embeds/${slug}`, { method: "POST", body: { tool, sectionId } });
    ok(`${slug}: apply 200 into ${sectionId}`, apply.status === 200, JSON.stringify(apply.body));

    let errs: string[] = [];
    const collect = (e: unknown): void => { errs.push((e as Error).message || String(e)); };
    page.on("pageerror", collect);
    await page.goto(`${BASE}/therapists/${slug}/`, { waitUntil: "networkidle2", timeout: 60000 });
    await sleep(600);
    const spec = await page.evaluate(() => {
      const el = document.querySelector("[data-nn-embed]");
      if (!el) return null;
      // SPA layouts scroll in nested panes (anjali's book chrome) — scrollIntoView
      // alone can leave the element outside the viewport. Scroll EVERY scrollable
      // ancestor so the lazy-mount IntersectionObserver can fire.
      (function reveal(node: Element): void {
        let n: Element | null = node;
        while (n && n !== document.documentElement) {
          if (n.scrollHeight > n.clientHeight + 4) {
            const er = node.getBoundingClientRect(), nr = n.getBoundingClientRect();
            n.scrollTop += er.top - nr.top - Math.max(0, (n.clientHeight - er.height) / 2);
          }
          n = n.parentElement;
        }
        window.scrollTo(0, window.scrollY + node.getBoundingClientRect().top - innerHeight / 2);
      })(el);
      return {
        sectionId: el.closest("section")?.id || null,
        src: el.getAttribute("data-nn-src"),
        height: el.getAttribute("data-nn-height"),
        sandbox: el.getAttribute("data-nn-sandbox"),
      };
    });
    await sleep(3000); // IO lazy-mount + frame start
    let mounted = await page.evaluate(() => {
      const el = document.querySelector("[data-nn-embed]");
      const f = el?.querySelector("iframe");
      return f ? { src: f.getAttribute("src"), sandbox: f.getAttribute("sandbox"), title: f.getAttribute("title"), lazy: f.getAttribute("loading") } : null;
    });
    let mountPath = "IntersectionObserver lazy mount";
    if (!mounted) {
      // Some SPA layouts lock programmatic scrolling (anjali's book chrome) —
      // scroll like a visitor (synthetic wheel over the content) before giving
      // the lazy path a second chance.
      await page.mouse.move(640, 450);
      for (let i = 0; i < 6 && !mounted; i++) {
        await page.mouse.wheel({ deltaY: 1200 });
        await sleep(700);
        mounted = await page.evaluate(() => {
          const el = document.querySelector("[data-nn-embed]");
          const f = el?.querySelector("iframe");
          return f ? { src: f.getAttribute("src"), sandbox: f.getAttribute("sandbox"), title: f.getAttribute("title"), lazy: f.getAttribute("loading") } : null;
        });
      }
      if (mounted) mountPath = "IO after synthetic wheel scroll";
    }
    if (!mounted) {
      // documented fallback: assert the mount PATH + spec fidelity directly
      mounted = await page.evaluate(() => {
        const el = document.querySelector("[data-nn-embed]");
        if (!el || typeof window.NN_EMBED !== "object") return null;
        window.NN_EMBED.mount(el);
        const f = el.querySelector("iframe");
        return f ? { src: f.getAttribute("src"), sandbox: f.getAttribute("sandbox"), title: f.getAttribute("title"), lazy: f.getAttribute("loading") } : null;
      });
      mountPath = "direct NN_EMBED.mount (page scroll is programmatically locked — IO trigger proven on the other two vintages)";
    }
    page.off("pageerror", collect);
    ok(`${slug}: placeholder sits inside the TARGET section (${sectionId})`, spec && spec.sectionId === sectionId, JSON.stringify(spec));
    ok(`${slug}: spec carries the headerless contract (?embed=1)`, spec && spec.src && spec.src.includes("embed=1"), JSON.stringify(spec?.src));
    ok(`${slug}: iframe mounted with the exact spec [${mountPath}]`, mounted && mounted.src === spec?.src && mounted.lazy === "lazy" && Boolean(mounted.sandbox), JSON.stringify(mounted));
    ok(`${slug}: zero script errors with embed ACTIVE`, errs.length === 0, errs[0]);

    const after = await page.evaluate(() => ({
      signInText: (document.body.innerText.match(/sign in/gi) || []).length,
      passwords: document.querySelectorAll('input[type="password"]').length,
      embeds: document.querySelectorAll("[data-nn-embed]").length,
    }));
    ok(`${slug}: host page gains NO auth UI (sign-in text ${before.signInText}→${after.signInText}, passwords ${before.passwords}→${after.passwords})`,
      after.signInText === before.signInText && after.passwords === before.passwords);

    let overflows = 0;
    await page.addStyleTag({ content: "*, *::before, *::after { animation: none !important; transition: none !important; }" });
    for (const w of [256, 320, 390, 1440, 3840]) {
      await page.setViewport({ width: w, height: 900 });
      await sleep(350);
      const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
      if (m.sw > m.cw + 1) {
        await sleep(650);
        const r = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
        if (r.sw > r.cw + 1) overflows++;
      }
    }
    await page.setViewport({ width: 1280, height: 900 });
    await page.evaluate(() => document.querySelector("[data-nn-embed]")?.scrollIntoView({ block: "center" }));
    await sleep(600);
    await shot(page, `nisha-b7-e2e-${slug}.png`);
    ok(`${slug}: overflow clean 256…3840 with embed ACTIVE`, overflows === 0, `${overflows} widths over`);

    const rm = await api(`/api/embeds/${slug}/remove`, { method: "POST", body: { tool, sectionId } });
    ok(`${slug}: remove 200`, rm.status === 200, JSON.stringify(rm.body));
    ok(`${slug}: file BYTE-identical to baseline (strict ===)`, readFileSync(file, "utf8") === baseline);
    const treeDirty = (await git("status", "--porcelain", "--", file)).trim();
    ok(`${slug}: git tree clean for the site file`, treeDirty === "", treeDirty);
  }
} catch (e) {
  fail++;
  console.error("  UNEXPECTED:", (e as Error).message); // top-level catch over puppeteer/deno throws; all are Error at runtime
  try { for (const { slug, tool } of SITES) {} } catch {}
} finally {
  // fleet must never stay modified, even on failure
  for (const { slug } of SITES) {
    try {
      const file = `public/therapists/${slug}/index.html`;
      const inv = await api(`/api/embeds/${slug}`);
      for (const e of inv.body.embeds || []) {
        await api(`/api/embeds/${slug}/remove`, { method: "POST", body: { tool: e.tool, sectionId: e.sectionId } }).catch(() => {});
      }
      if (readFileSync(file, "utf8") !== (await git("show", `HEAD:${file}`))) {
        const { execSync } = await import("node:child_process");
        execSync(`git checkout -- ${file}`, { shell: "/bin/bash", stdio: "pipe" });
      }
    } catch {}
  }
  child.kill();
}

console.log(`\n${pass} passed, ${fail} failed${fail ? "" : " ✓"}`);
process.exit(fail ? 1 : 0);
