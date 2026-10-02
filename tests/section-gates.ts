/// <reference lib="dom" />
// Sectioning-pass gates (item 20) — runs the QA battery for the given
// therapist sites against the REAL dev server + CDP Chrome (no mocks):
//   1. zero script errors on load
//   2. overflow sweep 256…3840 (scrollW ≤ clientW + 1) — CEO 1px→∞ rule
//   3. NN_CONTACT block present and dormant (testMode=false, no marker)
//   4. booking hrefs in DOM byte-identical to authored markup
//   5. every <section> under <main> has an id (mirrors the audit's [S])
// Usage: node tests/section-gates.ts [slug …]   (default: all 23)
import { connect } from "puppeteer-core";
import type { Page } from "puppeteer-core";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";

// type-only: window global injected by the contact layer (erased at runtime)
declare global {
  interface Window {
    NN_CONTACT?: { testMode?: boolean; rewrite?: (url: string) => string | null };
  }
}

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.env.BASE || "http://127.0.0.1:8770";
// boundary cast: JSON.parse has no static type; shape = roster/sites.json
const roster = JSON.parse(readFileSync(join(ROOT, "roster", "sites.json"), "utf8")) as { therapists: { slug: string }[] };
const SLUGS: string[] = process.argv.slice(2).length ? process.argv.slice(2) : roster.therapists.map((t) => t.slug);
const sleep = (ms: number): Promise<void> => new Promise<void>((r) => setTimeout(r, ms));

let pass = 0, fail = 0;
const failures: string[] = [];
const ok = (name: string, cond: boolean, detail?: string): void => {
  if (cond) pass++;
  else { fail++; failures.push(name + (detail ? " — " + detail : "")); console.log("  FAIL", name, detail || ""); }
};

const browser = await connect({ browserURL: "http://127.0.0.1:9222", defaultViewport: null });
let page = (await browser.pages()).find((p) => p.url().startsWith("http"));
if (!page) page = await browser.newPage();
await page.bringToFront();
// A9: stale stylesheets poison the sweep — disable cache for this page
{
  const cdp = await page.createCDPSession();
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
}

for (const slug of SLUGS) {
  let errs: string[] = [];
  // cast keeps the legacy defensive text() fallback branch verbatim: puppeteer
  // types pageerror as (unknown) Error-adjacent; branch only runs if message is falsy
  const collect = (e: unknown): void => { errs.push((e as Error).message || (e as Error & { text: () => string }).text()); };
  page.on("pageerror", collect);
  const src = readFileSync(join(ROOT, "public", "therapists", slug, "index.html"), "utf8");
  const srcHrefs = [...src.matchAll(/href\s*=\s*["']([^"']+)["']/g)]
    .map((m) => m[1] as string) // capture group 1 is mandatory in this pattern
    .filter((h) => /^(?:(?:https?:)?\/\/wa\.me\/|tel:|mailto:)/i.test(h));

  await page.goto(`${BASE}/therapists/${slug}/`, { waitUntil: "networkidle2", timeout: 60000 });
  await sleep(700);
  page.off("pageerror", collect);
  ok(`${slug}: zero script errors`, errs.length === 0, errs[0]);

  let overflows = 0;
  // freeze animations so entrance transitions can't masquerade as overflow
  await page.addStyleTag({ content: "*, *::before, *::after { animation: none !important; transition: none !important; }" });
  for (const w of [256, 320, 390, 1440, 3840]) {
    await page.setViewport({ width: w, height: 900 });
    await sleep(350);
    const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    if (m.sw > m.cw + 1) {
      // re-measure once after a settle window — entrance settles, real overflow stays
      await sleep(650);
      const r = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
      if (r.sw > r.cw + 1) overflows++;
    }
  }
  await page.setViewport({ width: 1280, height: 900 });
  ok(`${slug}: overflow clean 256…3840`, overflows === 0);

  const state = await page.evaluate(() => ({
    cfg: typeof window.NN_CONTACT !== "undefined",
    dormant: window.NN_CONTACT ? window.NN_CONTACT.testMode === false : false,
    marker: document.documentElement.getAttribute("data-nn-contact-test"),
    dom: Array.from(document.querySelectorAll("a[href]"))
      .map((a) => a.getAttribute("href"))
      .filter((h) => /^(?:(?:https?:)?\/\/wa\.me\/|tel:|mailto:)/i.test(h as string)), // selector a[href] guarantees a non-null attr
    mainKids: Array.from(document.querySelectorAll("main > section, body > main ~ section")).map((s) =>
      s.tagName === "SECTION" && !s.id ? `no-id(${s.className || "bare"})` : null,
    ).filter(Boolean),
  }));
  ok(`${slug}: NN_CONTACT present + dormant`, state.cfg && state.dormant && state.marker === null);
  ok(
    `${slug}: booking hrefs byte-identical (${srcHrefs.length})`,
    state.dom.length === srcHrefs.length && state.dom.every((h, i) => h === srcHrefs[i]),
  );
  ok(`${slug}: all main>section have ids`, state.mainKids.length === 0, state.mainKids.join(", "));
}

console.log(`\n${pass} passed, ${fail} failed${fail ? "" : " ✓"}`);
if (failures.length) for (const f of failures) console.log("  -", f);
process.exit(fail ? 1 : 0);
