/**
 * THE SITE'S SEO FILES — the sitemap index, the pages sitemap, and robots.txt.
 *
 * Wix's documented shape, read 2026-11-12:
 *   https://support.wix.com/en/article/understanding-your-sites-sitemap-file
 * The index lives at /sitemap.xml and lists the individual sitemaps; this
 * product has one page type, so the index lists /pages-sitemap.xml. Each item
 * carries <loc>, <lastmod> and (for pages with images) <image:loc>. Wix keeps
 * <lastmod> current on every change; here the stored model's save time is the
 * change time. A page whose canonical points elsewhere is left out — the
 * article: "If you change a page's default canonical tag, the page's URL may
 * disappear from your site's sitemap" — as is a page the author un-indexed
 * ('Let search engines index this page' off).
 *
 * Pure functions: the edge worker binds the request's origin and the KV
 * record; the tests bind the same arguments. No I/O here.
 */
import type { PageModel } from "./layout/page-model.ts";

export interface SitemapEntry {
  loc: string;
  lastmod?: string;
  images?: string[];
}

const xmlEsc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

/** the page URL is always a directory base in these files: /site/slug/ and
 *  https://slug.host/ both end in one slash, so relative sitemap paths resolve */
export const baseUrl = (pageUrl: string): string => (pageUrl.endsWith("/") ? pageUrl : pageUrl + "/");

/** normalize for the canonical-vs-page comparison: a trailing slash is not a
 *  different page */
const norm = (u: string): string => u.replace(/\/+$/, "");

/** resolve a model image path against the page's URL (absolute stays as-is) */
export function resolveImage(base: string, src: string): string {
  if (/^https?:\/\//i.test(src)) return src;
  return base + src.replace(/^\.?\//, "");
}

/** every image the page actually renders: the image citizens' src values,
 *  in document order, de-duplicated. */
export function pageImages(model: PageModel, base: string): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const sections of Object.values(model.slots)) {
    for (const sec of sections ?? []) {
      if (sec.hidden || sec.kind !== "image") continue;
      const src = String((sec.props as { src?: unknown }).src ?? "").trim();
      if (!src) continue;
      const loc = resolveImage(base, src);
      if (!seen.has(loc)) { seen.add(loc); out.push(loc); }
    }
  }
  return out;
}

/** The Wix inclusion rule: noindexed pages and pages whose canonical points
 *  elsewhere are not listed. */
export function sitemapEntryFor(model: PageModel, pageUrl: string, lastmod?: string): SitemapEntry | null {
  const base = baseUrl(pageUrl);
  if (model.seo?.index === false) return null;
  const canonical = model.seo?.canonical;
  if (canonical && norm(canonical) !== norm(base)) return null;
  const images = pageImages(model, base);
  return { loc: base, ...(lastmod ? { lastmod } : {}), ...(images.length ? { images } : {}) };
}

/** the index at /sitemap.xml */
export function sitemapIndex(entries: Array<{ loc: string; lastmod?: string }>): string {
  const lines = entries.map((e) =>
    `  <sitemap><loc>${xmlEsc(e.loc)}</loc>${e.lastmod ? `<lastmod>${xmlEsc(e.lastmod)}</lastmod>` : ""}</sitemap>`
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${lines.join("\n")}\n</sitemapindex>\n`;
}

/** the /pages-sitemap.xml urlset — <loc>, <lastmod>, <image:loc> per the article */
export function pagesSitemap(entries: SitemapEntry[]): string {
  const lines = entries.map((e) => {
    const images = (e.images ?? []).map((src) => `<image:image><image:loc>${xmlEsc(src)}</image:loc></image:image>`).join("");
    return `  <url><loc>${xmlEsc(e.loc)}</loc>${e.lastmod ? `<lastmod>${xmlEsc(e.lastmod)}</lastmod>` : ""}${images}</url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${lines.join("\n")}\n</urlset>\n`;
}

/** robots.txt — the sitemap index is the file the SEO Setup Checklist submits */
export function robotsTxt(indexUrl: string): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${indexUrl}\n`;
}

export interface SeoFiles {
  /** /sitemap.xml — the index */
  index: string;
  /** /pages-sitemap.xml — the page's single type's sitemap */
  pages: string;
  /** /robots.txt */
  robots: string;
}

/** Build all three files for one site/page. `lastmod` is the stored model's
 *  save time, as YYYY-MM-DD (Wix keeps <lastmod> updated on every change). */
export function siteSeoFiles(model: PageModel, pageUrl: string, lastmod?: string): SeoFiles {
  const base = baseUrl(pageUrl);
  const entry = sitemapEntryFor(model, base, lastmod);
  return {
    index: sitemapIndex([{ loc: base + "pages-sitemap.xml", ...(lastmod ? { lastmod } : {}) }]),
    pages: pagesSitemap(entry ? [entry] : []),
    robots: robotsTxt(base + "sitemap.xml"),
  };
}

/** the stored save time as the sitemap's <lastmod> date */
export function isoDate(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/** the Wix default canonical: the page's own URL, unless the author set one.
 *  Returns a copy — the stored model is never mutated by serving. */
export function withDefaultCanonical(model: PageModel, pageUrl: string): PageModel {
  const base = baseUrl(pageUrl);
  return { ...model, seo: { ...(model.seo ?? {}), canonical: model.seo?.canonical ?? base } };
}
