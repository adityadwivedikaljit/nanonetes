/// <reference lib="dom" />
// Targeted re-sweep for A9 fixes — real page loads, per-width spiller names.
import { connect } from "puppeteer-core";
import process from "node:process";

const browser = await connect({ browserURL: "http://127.0.0.1:9222", defaultViewport: null });
const page = await browser.newPage();
const cdp = await page.createCDPSession();
await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });

const SITES: string[] = process.argv.slice(2).length ? process.argv.slice(2) : ["neha-nakra", "vineeta-motiani", "anjali-gupta"];
const WIDTHS = [256, 320, 390, 1440, 3840];

for (const slug of SITES) {
  const notes: string[] = [];
  for (const w of WIDTHS) {
    await page.setViewport({ width: w, height: 800 });
    await page.goto("http://127.0.0.1:8770/therapists/" + slug + "/", { waitUntil: "networkidle2", timeout: 45000 }).catch(() => {});
    await new Promise<void>((r) => setTimeout(r, 450));
    const bad = await page.evaluate((width: number) => {
      const d = document.scrollingElement!; // null only for detached documents
      const vw = d.clientWidth;
      const clipped = (el: Element): boolean => {
        let n: Element | null = el;
        while (n && n !== document.body) {
          const cs = getComputedStyle(n);
          if (/(hidden|clip|auto|scroll)/.test(cs.overflowX)) return true;
          n = n.parentElement;
        }
        return false;
      };
      const e = [...document.querySelectorAll("body *")]
        .map((x) => ({ el: x, r: x.getBoundingClientRect() }))
        .filter((x) => x.r.right > vw + 1 && x.r.left > -900 && x.r.width < 3900 && !clipped(x.el))
        .sort((a, b) => b.r.width - a.r.width)[0];
      if (!(d.scrollWidth > d.clientWidth + 1)) return null;
      return width + ":" + ((e && e.el.tagName + "." + ((e.el.className || "") + "").slice(0, 20)) || "?");
    }, w);
    if (bad) { notes.push(bad); console.log(slug, bad); }
  }
  if (!notes.length) console.log(slug, "CLEAN all widths");
}
await page.close();
browser.disconnect();
