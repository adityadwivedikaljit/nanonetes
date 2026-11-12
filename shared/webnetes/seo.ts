/**
 * THE SITE'S SEO FILES — the sitemap index, the pages sitemap, and robots.txt.
 *
 * Wix's documented shape, read 2026-11-12:
 *   https://support.wix.com/en/article/understanding-your-sites-sitemap-file
 * The index lives at /sitemap.xml and lists the individual sitemaps; this
 * product has one page type, so the index lists /pages-sitemap.xml. Each item
 * carries <loc>, <lastmod> and (for pages with images) <image:loc>. Wix keeps
 * <lastmod> current on every change; here each page's stored save time is its
 * change time. A page whose canonical points elsewhere is left out — the
 * article: "If you change a page's default canonical tag, the page's URL may
 * disappear from your site's sitemap" — as is a page the author un-indexed
 * ('Let search engines index this page' off).
 *
 * ONE SITEMAP FOR THE WHOLE SITE, not one per requested model. The article:
 * "Wix automatically updates your site's sitemap whenever you make changes to
 * your site." `siteSeoFilesFor` takes every published page of the site, so a
 * multi-page site lists each page's URL; the edge regenerates the files from
 * the stored page registry on every request, so they are never stale.
 *
 * Pure functions: the edge worker binds the request's origin and the KV
 * records; the tests bind the same arguments. No I/O here.
 */
import type { PageModel } from "./layout/page-model.ts";

export interface SitemapEntry {
  loc: string;
  lastmod?: string;
  images?: string[];
}

const xmlEsc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

/** the site root as a directory base: the index/robots URLs are resolved
 *  beside it, so `/site/slug/` and `https://slug.host/` both work */
export const baseUrl = (pageUrl: string): string => (pageUrl.endsWith("/") ? pageUrl : pageUrl + "/");

/** normalize for the canonical-vs-page comparison: a trailing slash is not a
 *  different page */
const norm = (u: string): string => u.replace(/\/+$/, "");

/** the directory a page's RELATIVE paths resolve against: the URL itself when
 *  it ends in a slash, otherwise everything up to and including the last one
 *  (`/about` → `/`, `/site/demo/` → itself). */
const dirOf = (pageUrl: string): string => {
  if (pageUrl.endsWith("/")) return pageUrl;
  const slash = pageUrl.lastIndexOf("/");
  return slash > pageUrl.indexOf("://") + 2 ? pageUrl.slice(0, slash + 1) : baseUrl(pageUrl);
};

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
 *  elsewhere are not listed. `loc` is the page's exact served URL (a sub-page
 *  is `/about`, not `/about/` — the trailing-slash form is a 301). Relative
 *  images resolve against the page's directory, not against the loc. */
export function sitemapEntryFor(model: PageModel, pageUrl: string, lastmod?: string): SitemapEntry | null {
  if (model.seo?.index === false) return null;
  const canonical = model.seo?.canonical;
  if (canonical && norm(canonical) !== norm(pageUrl)) return null;
  const images = pageImages(model, dirOf(pageUrl));
  return { loc: pageUrl, ...(lastmod ? { lastmod } : {}), ...(images.length ? { images } : {}) };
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
  /** /pages-sitemap.xml — every indexable page of the site */
  pages: string;
  /** /robots.txt */
  robots: string;
}

/** One published page: its model, the exact URL it is served at, and its save
 *  time. A site's sitemap is built from the whole list, never from the one
 *  page whose model happened to be requested. */
export interface SitePageInput {
  model: PageModel;
  pageUrl: string;
  lastmod?: string;
}

/** Every indexable page of the site, in the order given (home first). A page
 *  the author un-indexed, or one whose canonical points elsewhere, drops out
 *  here — Wix: "the page's URL may disappear from your site's sitemap". */
export function siteSitemapEntries(pages: readonly SitePageInput[]): SitemapEntry[] {
  const out: SitemapEntry[] = [];
  for (const page of pages) {
    const entry = sitemapEntryFor(page.model, page.pageUrl, page.lastmod);
    if (entry) out.push(entry);
  }
  return out;
}

/** the site's latest save, as the index's <lastmod> (Wix: "Wix keeps your
 *  <lastmod> date updated automatically"). Every input page counts, including
 *  one excluded by noindex: its change still re-rendered the files. */
export function latestLastmod(pages: readonly SitePageInput[]): string | undefined {
  let latest: string | undefined;
  for (const page of pages) {
    if (page.lastmod && (!latest || page.lastmod > latest)) latest = page.lastmod;
  }
  return latest;
}

/**
 * Build all three files for a whole site. `siteUrl` is the site's root (the
 * home page's URL); every page in `pages` is listed in the one
 * /pages-sitemap.xml, exactly as Wix builds one sitemap for all site pages
 * and updates it on every change.
 */
export function siteSeoFilesFor(pages: readonly SitePageInput[], siteUrl: string): SeoFiles {
  const base = baseUrl(siteUrl);
  const lastmod = latestLastmod(pages);
  return {
    index: sitemapIndex([{ loc: base + "pages-sitemap.xml", ...(lastmod ? { lastmod } : {}) }]),
    pages: pagesSitemap(siteSitemapEntries(pages)),
    robots: robotsTxt(base + "sitemap.xml"),
  };
}

/** Build all three files for one site/page. `lastmod` is the stored model's
 *  save time, as YYYY-MM-DD (Wix keeps <lastmod> updated on every change).
 *  Kept for the single-page callers; the edge uses `siteSeoFilesFor` with the
 *  site's full, registered page list. */
export function siteSeoFiles(model: PageModel, pageUrl: string, lastmod?: string): SeoFiles {
  return siteSeoFilesFor([{ model, pageUrl, ...(lastmod ? { lastmod } : {}) }], pageUrl);
}

/** the stored save time as the sitemap's <lastmod> date */
export function isoDate(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/** the Wix default canonical: the page's own URL, unless the author set one.
 *  Returns a copy — the stored model is never mutated by serving.
 *
 *  The URL is used as given: the home and the `/site/<slug>/` route already
 *  end in a slash, while a published sub-page's canonical is `/about` (no
 *  trailing slash) — exactly the URL the page is served at, so the canonical
 *  and the address bar agree. `baseUrl` (which forces a directory slash) is
 *  only for the sitemap builders, whose relative paths need the directory. */
export function withDefaultCanonical(model: PageModel, pageUrl: string): PageModel {
  return { ...model, seo: { ...(model.seo ?? {}), canonical: model.seo?.canonical ?? pageUrl } };
}
