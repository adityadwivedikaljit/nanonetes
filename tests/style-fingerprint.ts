/// <reference lib="dom" />
// Computed-style fingerprint for layer-pass equivalence proof — delete after
// batch 4 or keep as a utility. Usage: node tests/style-fingerprint.ts <slug> <out.json>
import { connect } from "puppeteer-core";
import { writeFileSync } from "node:fs";
import process from "node:process";
const slug = process.argv[2] as string, out = process.argv[3] as string; // CLI contract documented in the usage line; casts are type-only
const sleep = (ms: number): Promise<void> => new Promise<void>((r) => setTimeout(r, ms));
const browser = await connect({ browserURL: "http://127.0.0.1:9222", defaultViewport: null });
let page = (await browser.pages()).find((p) => p.url().startsWith("http")) || await browser.newPage();
await page.setViewport({ width: 1280, height: 900 });
await page.goto(`http://127.0.0.1:8770/therapists/${slug}/`, { waitUntil: "networkidle2", timeout: 60000 });
await sleep(900);
const fp = await page.evaluate(() => {
  const PROPS = ["display", "position", "color", "background-color", "font-size", "font-weight", "font-family",
    "padding", "margin", "border-radius", "border-top-color", "max-width", "grid-template-columns", "flex-direction",
    "gap", "text-align", "letter-spacing", "line-height", "aspect-ratio", "object-fit", "transform", "opacity"];
  const els = [document.body, document.documentElement, ...document.querySelectorAll(
    "main, main > *, section, h1, h2, header, footer, a[class], figure, img, p[class], span[class], [class*='curtain'], [class*='stamp'], [class*='mnum'], [class*='disclaimer'], [class*='portrait'], [class*='side-fig']"
  )];
  const seen = new Set<Element>(), out: Record<string, Record<string, string>> = {}; // annotation only: same object literal as before
  for (const el of els) {
    if (!el || seen.has(el)) continue;
    seen.add(el);
    const cs = getComputedStyle(el);
    const key = el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (el.className && typeof el.className === "string" && el.className ? "." + el.className.trim().split(/\s+/).join(".") : "");
    out[key] = Object.fromEntries(PROPS.map((p) => [p, cs.getPropertyValue(p)]));
  }
  return out;
});
writeFileSync(out, JSON.stringify(fp, null, 1));
console.log(`${slug}: ${Object.keys(fp).length} elements fingerprinted → ${out}`);
process.exit(0);
