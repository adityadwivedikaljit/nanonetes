/**
 * MULTI-PAGE PUBLISHING — a site's pages as URLs on its own domain.
 *
 * Wix's documented behaviour, read 2026-11-12:
 *   https://support.wix.com/en/article/studio-editor-adding-and-managing-pages
 *   - "URL slug: This text is the last part of the page's URL." — so a page
 *     named "about" lives at `<site-domain>/about`, and the site's home page
 *     is the bare domain (`/`).
 *   - "Wix automatically creates a 301 redirect for the page so the old link
 *     refers to the new link." — a slug change leaves a permanent redirect
 *     from the old path to the new one.
 *   - "You should only change this if it's necessary to reflect the page's
 *     content. We recommend keeping it short and easy to read."
 *   - The site limit is 298 pages (including 100 static pages); the slug
 *     grammar itself is the one in studio/slug.ts (lowercase letters and
 *     digits, dashes between words).
 *
 * A page's storage key already carries its slug: the home is `site:<site>`,
 * a sub-page is `site:<site>~<page>` (studio/slug.ts). This module turns a
 * request pathname into that page name and back, and owns the site's 301 map.
 * Pure functions — the edge binds the request and the KV record; the tests
 * bind the same arguments.
 */
import { PAGE_RE } from "./studio/slug.ts";

/** the site's home page has no slug — its URL is the domain itself */
export const HOME_PAGE = "";

/** the URL path a page name publishes at: `/` for home, `/about` for "about".
 *  NO trailing slash on a sub-page: the composed bytes carry RELATIVE asset
 *  paths (`assets/studio/…`), and under `/about/` those would resolve to
 *  `/about/assets/…` and 404. Under `/about` they resolve to `/assets/…`. */
export const pagePathFor = (pageName: string): string =>
  pageName === HOME_PAGE ? "/" : "/" + pageName;

/** the page name a request pathname addresses, or null when the path is not a
 *  page URL at all (a static asset, `favicon.ico`, `/about/team`) — those pass
 *  through to the asset server untouched. `/` and `/home` are distinct: the
 *  former is the site's home, the latter a page literally named "home". */
export function pageNameFromPath(pathname: string): string | null {
  let raw = pathname;
  // a trailing slash is the same page (/about/ === /about); the caller 301s
  // it to the canonical no-slash form before serving
  if (raw.length > 1) raw = raw.replace(/\/+$/, "");
  if (raw === "" || raw === "/") return HOME_PAGE;
  if (!raw.startsWith("/")) return null;
  let decoded: string;
  try {
    decoded = decodeURIComponent(raw.slice(1));
  } catch {
    return null; // a broken percent-escape is not a page
  }
  return PAGE_RE.test(decoded) ? decoded : null;
}

/** true when the path addressed a page but not at its canonical URL (the
 *  trailing slash); the edge answers with a 301 to the canonical form. */
export const needsCanonicalRedirect = (pathname: string): boolean =>
  pathname.length > 1 && pathname.endsWith("/") && pageNameFromPath(pathname) !== null;

/** the site's slug-change map: old page name → new page name. The empty string
 *  is the home page, so a renamed home can redirect to its new page too. */
export type RedirectMap = Record<string, string>;

/** Wix's documented cap is the site's page count; the map is bounded so a
 *  hostile writer cannot grow one KV value without limit. */
export const MAX_REDIRECTS = 298;

/** parse the stored `redirects:<site>` value; anything malformed or off-law
 *  is dropped rather than served (a bad redirect must never 301 into the
 *  void — the honest 404 is better than a wrong page). */
export function parseRedirects(raw: string | null): RedirectMap {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw ?? "{}");
  } catch {
    return {};
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
  const out: RedirectMap = {};
  for (const [from, to] of Object.entries(parsed as Record<string, unknown>)) {
    if (typeof to !== "string") continue;
    if (!isPageName(from) || !isPageName(to)) continue;
    if (from === to) continue;
    out[from] = to;
  }
  return out;
}

/** a page name is "" (home) or one PAGE_RE word; bounded to the KV-read path */
export const isPageName = (name: string): boolean =>
  name === HOME_PAGE || (name.length <= 80 && PAGE_RE.test(name));

/** the 301 target for a page name, or undefined when the page was never
 *  renamed. A chain (a→b, b→c) resolves one hop at a time because the browser
 *  follows the 301 and asks again — never an infinite server-side walk. */
export const redirectTarget = (map: RedirectMap, pageName: string): string | undefined =>
  Object.prototype.hasOwnProperty.call(map, pageName) ? map[pageName] : undefined;

/** add one slug change to the map (pure copy). Refuses the identity and any
 *  off-law name; keeps the most recent MAX_REDIRECTS entries. */
export function addRedirect(map: RedirectMap, from: string, to: string): RedirectMap {
  if (!isPageName(from) || !isPageName(to) || from === to) return map;
  const next: RedirectMap = { ...map, [from]: to };
  const keys = Object.keys(next);
  if (keys.length <= MAX_REDIRECTS) return next;
  // drop the oldest inserted keys beyond the cap (JSON order is insertion order)
  const trimmed: RedirectMap = {};
  for (const k of keys.slice(keys.length - MAX_REDIRECTS)) trimmed[k] = next[k]!;
  return trimmed;
}
