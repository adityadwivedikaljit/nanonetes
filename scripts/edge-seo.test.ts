/**
 * THE SEO FILES AT THE EDGE — the published site's /sitemap.xml,
 * /pages-sitemap.xml and /robots.txt, served by the worker's own `fetch` with
 * an in-memory KV, plus the canonical/OG bytes in a served page's head.
 *
 * The Wix shape under test (https://support.wix.com/en/article/understanding-your-sites-sitemap-file):
 * the index lives at /sitemap.xml; the page type's sitemap at
 * /pages-sitemap.xml; items carry <loc>, <lastmod> and <image:loc>. A page the
 * author un-indexed, or whose canonical points elsewhere, is left out.
 *
 *   deno test --allow-read=. scripts/edge-seo.test.ts
 */
import { assert, assertEquals, assertMatch } from "jsr:@std/assert@1";
import worker from "../workers/edge/worker.ts";
import {
  addRedirect,
  needsCanonicalRedirect,
  pageNameFromPath,
  pagePathFor,
  parseRedirects,
  redirectTarget,
} from "../shared/webnetes/pages.ts";

type WorkerEnv = Parameters<typeof worker.fetch>[1];

class MemoryKV {
  private readonly store = new Map<string, string>();
  get(key: string): Promise<string | null> {
    return Promise.resolve(this.store.get(key) ?? null);
  }
  put(key: string, value: string): Promise<void> {
    this.store.set(key, value);
    return Promise.resolve();
  }
}

const makeEnv = (kv: MemoryKV): WorkerEnv => ({
  ASSETS: { fetch: (_r: Request) => Promise.resolve(new Response("not found", { status: 404 })) },
  STUDIO_SITES: kv,
});

const model = (seo?: Record<string, unknown>) => ({
  title: "The Catalog House",
  description: "Rooms that hold lives — measured, made, handed over.",
  ...(seo ? { seo } : {}),
  theme: "beauty",
  layout: "single",
  slots: {
    main: [
      {
        kind: "hero",
        variant: "atelier",
        props: { variant: "atelier", veil: false, kicker: "THE HOUSE", headline: "Rooms that hold lives.", lede: "Measured, made, handed over.", credentials: "SINCE 2012", actions: [{ cls: "btn primary", href: "#main", label: "Begin" }] },
      },
      { kind: "image", props: { src: "assets/studio/room.jpg", alt: "A room, named.", shape: "arch", focal: "" } },
    ],
  },
});

const seed = async (kv: MemoryKV, seo?: Record<string, unknown>) => {
  await kv.put("site:atelier-demo", JSON.stringify({ slug: "atelier-demo", model: model(seo), savedAt: Date.UTC(2026, 10, 12) }));
};

// the URL carries the host (the worker reads the Host header, which the
// runtime sets from the URL in production; a constructed Request needs both)
const get = (path: string, host?: string) =>
  new Request((host ? "https://" + host : "https://nanonetes.com") + path, host ? { headers: { host } } : undefined);

Deno.test("edge seo: /site/<slug>/sitemap.xml is the index, listing the pages sitemap", async () => {
  const kv = new MemoryKV();
  await seed(kv);
  const res = await worker.fetch(get("/site/atelier-demo/sitemap.xml"), makeEnv(kv));
  assertEquals(res.status, 200);
  assertMatch(res.headers.get("content-type") ?? "", /application\/xml/);
  const xml = await res.text();
  assertMatch(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assertMatch(xml, /<sitemapindex xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assertMatch(xml, /<loc>https:\/\/nanonetes\.com\/site\/atelier-demo\/pages-sitemap\.xml<\/loc>/);
  assertMatch(xml, /<lastmod>2026-11-12<\/lastmod>/, "the stored save time is <lastmod>");
});

Deno.test("edge seo: /site/<slug>/pages-sitemap.xml carries loc, lastmod and image:loc", async () => {
  const kv = new MemoryKV();
  await seed(kv);
  const xml = await (await worker.fetch(get("/site/atelier-demo/pages-sitemap.xml"), makeEnv(kv))).text();
  assertMatch(xml, /<loc>https:\/\/nanonetes\.com\/site\/atelier-demo\/<\/loc>/);
  assertMatch(xml, /<lastmod>2026-11-12<\/lastmod>/);
  assertMatch(xml, /<image:image><image:loc>https:\/\/nanonetes\.com\/site\/atelier-demo\/assets\/studio\/room\.jpg<\/image:loc><\/image:image>/);
});

Deno.test("edge seo: /site/<slug>/robots.txt points at the sitemap index", async () => {
  const kv = new MemoryKV();
  await seed(kv);
  const res = await worker.fetch(get("/site/atelier-demo/robots.txt"), makeEnv(kv));
  assertEquals(res.status, 200);
  assertMatch(res.headers.get("content-type") ?? "", /text\/plain/);
  assertEquals(await res.text(), "User-agent: *\nAllow: /\n\nSitemap: https://nanonetes.com/site/atelier-demo/sitemap.xml\n");
});

Deno.test("edge seo: the site's own host serves all three files at its root", async () => {
  const kv = new MemoryKV();
  await seed(kv);
  const env = makeEnv(kv);
  const host = "atelier-demo.nanonetes.com";
  const index = await (await worker.fetch(get("/sitemap.xml", host), env)).text();
  assertMatch(index, /<loc>https:\/\/atelier-demo\.nanonetes\.com\/pages-sitemap\.xml<\/loc>/);
  const pages = await (await worker.fetch(get("/pages-sitemap.xml", host), env)).text();
  assertMatch(pages, /<loc>https:\/\/atelier-demo\.nanonetes\.com\/<\/loc>/);
  const robots = await (await worker.fetch(get("/robots.txt", host), env)).text();
  assertEquals(robots, "User-agent: *\nAllow: /\n\nSitemap: https://atelier-demo.nanonetes.com/sitemap.xml\n");
});

Deno.test("edge seo: the served page's head carries the default canonical and OG url", async () => {
  const kv = new MemoryKV();
  await seed(kv);
  const env = makeEnv(kv);
  const page = await (await worker.fetch(get("/site/atelier-demo/"), env)).text();
  assertMatch(page, /<link rel="canonical" href="https:\/\/nanonetes\.com\/site\/atelier-demo\/">/, "canonical auto = the page URL");
  assertMatch(page, /<meta property="og:url" content="https:\/\/nanonetes\.com\/site\/atelier-demo\/">/);
  assertMatch(page, /<meta property="og:title" content="The Catalog House">/);
  assertMatch(page, /<meta property="og:type" content="Website">/);
  // the subdomain's own root: the canonical is that host's page URL
  const hosted = await (await worker.fetch(get("/", "atelier-demo.nanonetes.com"), env)).text();
  assertMatch(hosted, /<link rel="canonical" href="https:\/\/atelier-demo\.nanonetes\.com\/">/);
});

Deno.test("edge seo: an author-set canonical and noindex reach both the head and the sitemap", async () => {
  const kv = new MemoryKV();
  await seed(kv, { index: false, canonical: "https://cataloghouse.example/" });
  const env = makeEnv(kv);
  const page = await (await worker.fetch(get("/site/atelier-demo/"), env)).text();
  assertMatch(page, /<meta name="robots" content="noindex">/);
  assertMatch(page, /<link rel="canonical" href="https:\/\/cataloghouse\.example\/">/, "the author's canonical wins over the page URL");
  const pages = await (await worker.fetch(get("/site/atelier-demo/pages-sitemap.xml"), env)).text();
  assert(!pages.includes("<url>"), "a noindexed page (and one canonicalised elsewhere) is not listed");
});

Deno.test("edge seo: robots/sitemap for an unknown site is an honest 404, never brand content", async () => {
  const kv = new MemoryKV();
  const res = await worker.fetch(get("/site/never-built/sitemap.xml"), makeEnv(kv));
  assertEquals(res.status, 404);
});

// ── MULTI-PAGE PUBLISHING ───────────────────────────────────────────────────
// Wix: "URL slug: This text is the last part of the page's URL"
// (studio-editor-adding-and-managing-pages) — so a site's home is `/` and a
// page named "about" is `/about`, not the home model under another path.
const ABOUT = {
  ...model(),
  title: "About the House",
  slots: {
    main: [
      {
        kind: "hero",
        variant: "atelier",
        props: { variant: "atelier", veil: false, kicker: "ABOUT", headline: "The people behind the rooms.", lede: "A short history.", credentials: "SINCE 2012", actions: [{ cls: "btn primary", href: "#main", label: "Begin" }] },
      },
    ],
  },
};

const seedPages = async (kv: MemoryKV) => {
  await seed(kv);
  await kv.put("site:atelier-demo~about", JSON.stringify({ slug: "atelier-demo~about", model: ABOUT, savedAt: Date.UTC(2026, 10, 13) }));
  // the Pages panel's server-held list — the sitemap's source of "which pages
  // does this site have" (Wix: one sitemap for all site pages)
  await kv.put("pages:atelier-demo", JSON.stringify({ site: "atelier-demo", pages: ["about"], savedAt: Date.UTC(2026, 10, 13) }));
};

Deno.test("multi-page: the one pages sitemap lists every published page, not the requested model", async () => {
  const kv = new MemoryKV();
  await seedPages(kv);
  const env = makeEnv(kv);
  const pages = await (await worker.fetch(get("/pages-sitemap.xml", "atelier-demo.nanonetes.com"), env)).text();
  assertMatch(pages, /<loc>https:\/\/atelier-demo\.nanonetes\.com\/<\/loc>/, "the home page");
  assertMatch(pages, /<loc>https:\/\/atelier-demo\.nanonetes\.com\/about<\/loc>/, "the about page");
  assertMatch(pages, /<loc>https:\/\/atelier-demo\.nanonetes\.com\/about<\/loc><lastmod>2026-11-13<\/lastmod>/, "each page keeps its own lastmod");
  // the index's lastmod is the site's latest change (Wix: kept current automatically)
  const index = await (await worker.fetch(get("/sitemap.xml", "atelier-demo.nanonetes.com"), env)).text();
  assertMatch(index, /<lastmod>2026-11-13<\/lastmod>/);
});

Deno.test("multi-page: the /site preview sitemap lists the same pages and serves them", async () => {
  const kv = new MemoryKV();
  await seedPages(kv);
  const env = makeEnv(kv);
  const pages = await (await worker.fetch(get("/site/atelier-demo/pages-sitemap.xml"), env)).text();
  assertMatch(pages, /<loc>https:\/\/nanonetes\.com\/site\/atelier-demo\/<\/loc>/);
  assertMatch(pages, /<loc>https:\/\/nanonetes\.com\/site\/atelier-demo\/about<\/loc>/);
  // every loc in the file is a page the preview actually serves
  const about = await worker.fetch(get("/site/atelier-demo/about"), env);
  assertEquals(about.status, 200);
  assertMatch(await about.text(), /<title>About the House<\/title>/);
});

Deno.test("multi-page: the sitemap follows the page registry on every change (never stale)", async () => {
  const kv = new MemoryKV();
  await seedPages(kv);
  const env = makeEnv(kv);
  // a registered page that was never published has no record — never invented
  await kv.put("pages:atelier-demo", JSON.stringify({ site: "atelier-demo", pages: ["about", "pricing"] }));
  let pages = await (await worker.fetch(get("/pages-sitemap.xml", "atelier-demo.nanonetes.com"), env)).text();
  assert(!pages.includes("/pricing"), "an unpublished page is not a URL");
  // publishing it adds it on the very next request
  await kv.put("site:atelier-demo~pricing", JSON.stringify({
    slug: "atelier-demo~pricing",
    model: { ...ABOUT, title: "Pricing" },
    savedAt: Date.UTC(2026, 10, 14),
  }));
  pages = await (await worker.fetch(get("/pages-sitemap.xml", "atelier-demo.nanonetes.com"), env)).text();
  assertMatch(pages, /<loc>https:\/\/atelier-demo\.nanonetes\.com\/pricing<\/loc>/);
  assertMatch(pages, /<lastmod>2026-11-14<\/lastmod>/);
  // removing it from the registry removes it from the sitemap
  await kv.put("pages:atelier-demo", JSON.stringify({ site: "atelier-demo", pages: ["about"] }));
  pages = await (await worker.fetch(get("/pages-sitemap.xml", "atelier-demo.nanonetes.com"), env)).text();
  assert(!pages.includes("/pricing"));
});

Deno.test("multi-page: a noindexed sub-page drops out while the rest of the site stays listed", async () => {
  const kv = new MemoryKV();
  await seedPages(kv);
  await kv.put("site:atelier-demo~about", JSON.stringify({
    slug: "atelier-demo~about",
    model: { ...ABOUT, seo: { index: false } },
    savedAt: Date.UTC(2026, 10, 13),
  }));
  const pages = await (await worker.fetch(get("/pages-sitemap.xml", "atelier-demo.nanonetes.com"), makeEnv(kv))).text();
  assertMatch(pages, /<loc>https:\/\/atelier-demo\.nanonetes\.com\/<\/loc>/);
  assert(!pages.includes("/about"), "the un-indexed page is not listed");
});

Deno.test("multi-page: / serves the home model and /about serves the about model", async () => {
  const kv = new MemoryKV();
  await seedPages(kv);
  const env = makeEnv(kv);
  const home = await (await worker.fetch(get("/", "atelier-demo.nanonetes.com"), env)).text();
  assertMatch(home, /<title>The Catalog House<\/title>/);
  assert(!home.includes("About the House"), "the home model never stands in for a page");
  const about = await (await worker.fetch(get("/about", "atelier-demo.nanonetes.com"), env)).text();
  assertMatch(about, /<title>About the House<\/title>/);
  assert(!about.includes("The Catalog House"), "the page carries its OWN model");
});

Deno.test("multi-page: a page's canonical is its own URL on the site domain", async () => {
  const kv = new MemoryKV();
  await seedPages(kv);
  const about = await (await worker.fetch(get("/about", "atelier-demo.nanonetes.com"), makeEnv(kv))).text();
  assertMatch(about, /<link rel="canonical" href="https:\/\/atelier-demo\.nanonetes\.com\/about">/);
  assertMatch(about, /<meta property="og:url" content="https:\/\/atelier-demo\.nanonetes\.com\/about">/);
  // the home keeps its own
  const home = await (await worker.fetch(get("/", "atelier-demo.nanonetes.com"), makeEnv(kv))).text();
  assertMatch(home, /<link rel="canonical" href="https:\/\/atelier-demo\.nanonetes\.com\/">/);
});

Deno.test("multi-page: the trailing slash is a 301 to the page's canonical path", async () => {
  const kv = new MemoryKV();
  await seedPages(kv);
  const res = await worker.fetch(get("/about/", "atelier-demo.nanonetes.com"), makeEnv(kv));
  assertEquals(res.status, 301);
  assertEquals(res.headers.get("location"), "https://atelier-demo.nanonetes.com/about");
});

Deno.test("multi-page: an unknown page is an honest 404, never the home model", async () => {
  const kv = new MemoryKV();
  await seedPages(kv);
  const res = await worker.fetch(get("/pricing", "atelier-demo.nanonetes.com"), makeEnv(kv));
  assertEquals(res.status, 404);
  assertEquals(await res.text(), "not found", "the asset server's 404, not a composed home page");
});

Deno.test("multi-page: a static asset path passes through instead of painting the home page", async () => {
  const kv = new MemoryKV();
  await seedPages(kv);
  const res = await worker.fetch(get("/assets/studio/room.jpg", "atelier-demo.nanonetes.com"), makeEnv(kv));
  assertEquals(res.status, 404); // MemoryKV's ASSETS double answers 404; the point is no HTML home page
  assertEquals(await res.text(), "not found");
});

Deno.test("multi-page: a renamed page's old path 301s to the new one (Wix's automatic redirect)", async () => {
  const kv = new MemoryKV();
  await seedPages(kv);
  await kv.put("redirects:atelier-demo", JSON.stringify({ "our-story": "about" }));
  const res = await worker.fetch(get("/our-story", "atelier-demo.nanonetes.com"), makeEnv(kv));
  assertEquals(res.status, 301);
  assertEquals(res.headers.get("location"), "https://atelier-demo.nanonetes.com/about");
});

Deno.test("multi-page: the redirect map is parsed defensively — off-law entries never 301", async () => {
  const parsed = parseRedirects(JSON.stringify({
    "old-page": "about",
    "../evil": "about",
    "about": "about",
    "x": 7,
  }));
  assertEquals(parsed, { "old-page": "about" });
  assertEquals(redirectTarget(parsed, "old-page"), "about");
  assertEquals(redirectTarget(parsed, "missing"), undefined);
  // one slug change, and identity changes / off-law names are refused
  assertEquals(addRedirect({}, "about", "about"), {});
  assertEquals(addRedirect({}, "About", "about"), {});
  assertEquals(addRedirect({ "a": "b" }, "b", "c"), { "a": "b", "b": "c" });
});

Deno.test("multi-page: pathname → page name, and the canonical path back", () => {
  assertEquals(pageNameFromPath("/"), "");
  assertEquals(pageNameFromPath("/about"), "about");
  assertEquals(pageNameFromPath("/about/"), "about");
  assertEquals(pageNameFromPath("/about-us"), "about-us");
  assertEquals(pageNameFromPath("/about/team"), null, "a nested path is not a page slug");
  assertEquals(pageNameFromPath("/assets/x.png"), null);
  assertEquals(pageNameFromPath("/%E0%A4%A"), null, "a broken escape is not a page");
  assertEquals(pagePathFor(""), "/");
  assertEquals(pagePathFor("about"), "/about");
  assertEquals(needsCanonicalRedirect("/about/"), true);
  assertEquals(needsCanonicalRedirect("/about"), false);
});
