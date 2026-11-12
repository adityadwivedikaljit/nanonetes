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
