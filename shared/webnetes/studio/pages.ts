/**
 * PAGES — the site's page registry and the site-level publish plan.
 *
 * Before this module a site's page list lived only in the browser's
 * localStorage (`nn-pages-<site>`): a page added in one browser was invisible
 * in another, and there was no server record to publish against. The registry
 * is SITE metadata (like the media library), never a page-model field — the
 * page model stays a single page. It is stored per site:
 *
 *   server:  aside/<site>/pages.json        (handlers.addSitePage / publishSite)
 *   edge:    KV key "pages:<site>"          (workers/edge/worker.ts)
 *
 * Wix is the product reference. The Pages panel adds pages and says "New pages
 * are automatically displayed on the site's main menu"; the documented ceiling
 * is "up to 298 pages, including 100 static pages". Every Nanonetes page is a
 * static page, so the binding limit here is the static one (100); the total is
 * enforced too, for the day dynamic pages exist.
 *   https://support.wix.com/en/article/studio-editor-adding-and-managing-pages
 *
 * Publish is SITE-wide in Wix ("Click Publish at the top right of the editor
 * to make your changes live" — the whole site, not one page). planSitePublish
 * therefore returns every registered page, each with the site menu applied,
 * and the callers write them all in one act.
 *   https://support.wix.com/en/article/studio-editor-saving-previewing-and-
 *   publishing-your-site
 *
 * The functions here are pure (no I/O, no clock in the verdict): the server
 * and the edge each supply their own persistence, so the same rules gate both.
 */
import { extractPage, type PageModel } from "../layout/page-model.ts";
import { pageModelFromRaw } from "../layout/validate.ts";
import { citizen } from "../catalog/registry.ts";
import { canonSections, checkStudioStorage } from "../canon-instance.ts";
import { PAGE_RE } from "./slug.ts";

/** Wix's documented ceilings (see the module note for the source). */
export const MAX_STATIC_PAGES = 100;
export const MAX_TOTAL_PAGES = 298;

/** The site root is the home page; it is never an entry in the registry. */
export const RESERVED_HOME_NAME = "home";

/** The on-disk/edge record: the site plus its ordered page names. Order is
 *  the menu order (Wix: the Pages panel's order and the menu's order are
 *  separate — we keep one honest order rather than inventing a second). */
export interface PageRegistry {
  site: string;
  pages: string[];
  savedAt: number;
}

/** Strict validation of a stored name — a read never renames stored data. */
export const validPageName = (raw: unknown): string | null =>
  typeof raw === "string" && raw !== RESERVED_HOME_NAME && PAGE_RE.test(raw) ? raw : null;

/** Normalize an author's input into a page name (lowercase, dashes). */
export const normalizePageName = (raw: unknown): string | null => {
  if (typeof raw !== "string") return null;
  const s = raw.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  if (!s || s === RESERVED_HOME_NAME) return null;
  return PAGE_RE.test(s) ? s : null;
};

/**
 * Read a registry from its stored JSON. The canonical shape is a string
 * array; older/defensive shapes ({pages:[...]}, [{slug}]) are tolerated so a
 * stale record never hides a site's pages.
 */
export const parsePageRegistry = (raw: unknown): string[] => {
  let value: unknown = raw;
  if (typeof raw === "string") {
    if (raw.trim() === "") return [];
    try {
      value = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  let list: unknown[] = [];
  if (Array.isArray(value)) list = value;
  else if (value && typeof value === "object") {
    const pages = (value as Record<string, unknown>)["pages"];
    if (Array.isArray(pages)) list = pages;
  }
  const out: string[] = [];
  for (const item of list) {
    const candidate = typeof item === "string"
      ? item
      : item && typeof item === "object"
      ? ((item as Record<string, unknown>)["slug"] ?? (item as Record<string, unknown>)["name"])
      : null;
    const name = validPageName(candidate);
    if (name && !out.includes(name)) out.push(name);
  }
  return out;
};

export const serializePageRegistry = (site: string, pages: readonly string[], savedAt = Date.now()): string =>
  JSON.stringify({ site, pages: [...pages], savedAt } satisfies PageRegistry);

export type AddPageResult =
  | { ok: true; pages: string[]; slug: string }
  | { ok: false; error: string };

/**
 * Add one page name to the registry. Refuses (by name, never silently):
 * an empty name, the reserved "home", an unparseable name, a duplicate, and
 * the Wix ceilings.
 */
export function addPage(pages: readonly string[], rawName: string): AddPageResult {
  if (typeof rawName !== "string" || rawName.trim() === "") {
    return { ok: false, error: "type a page name first" };
  }
  if (rawName.trim().toLowerCase() === RESERVED_HOME_NAME) {
    return { ok: false, error: `"home" is the site itself — the home page is not a registry entry` };
  }
  const slug = normalizePageName(rawName);
  if (!slug) {
    return { ok: false, error: `"${rawName}" is not a page name — use lowercase letters, numbers, and dashes` };
  }
  const list = [...pages];
  if (list.includes(slug)) return { ok: false, error: `a page named "${slug}" already exists` };
  if (list.length >= MAX_STATIC_PAGES || list.length + 1 > MAX_TOTAL_PAGES) {
    return {
      ok: false,
      error: `Wix sites allow up to ${MAX_TOTAL_PAGES} pages, including ${MAX_STATIC_PAGES} static pages — this site has reached its ${MAX_STATIC_PAGES} static pages`,
    };
  }
  return { ok: true, pages: [...list, slug], slug };
}

/** Remove one page name. Removing a name that is not listed is a no-op. */
export const removePage = (pages: readonly string[], name: string): string[] =>
  pages.filter((p) => p !== name);

/** One entry on the site's main menu. */
export interface MenuLink {
  label: string;
  href: string;
}

const titleCase = (slug: string): string =>
  slug.split("-").map((w) => (w ? w[0]!.toUpperCase() + w.slice(1) : w)).join(" ");

/** The site menu the registry implies — one link per registered page. Home
 *  is the brand link, so it is not a separate menu entry. */
export const menuLinksFor = (pages: readonly string[]): MenuLink[] =>
  pages.map((p) => ({ label: titleCase(p), href: "/" + p }));

const normHref = (value: unknown): string =>
  String(value ?? "").trim().replace(/^\/+/, "").replace(/\/+$/, "");

/**
 * Apply the site menu to a page model: append one nav link per registered page
 * to the header navbar's `links`, skipping any link whose href is already
 * present. Returns a NEW model (never mutates); a page with no navbar is
 * returned unchanged (Wix likewise only has a menu where a menu exists).
 *
 * This is not a page-model field — it is the documented "new pages are
 * automatically displayed on the site's main menu" behaviour, applied at
 * publish time so every page in the site carries the same menu.
 */
export function applySiteMenu(model: PageModel, pages: readonly string[]): PageModel {
  const links = menuLinksFor(pages);
  if (links.length === 0) return model;
  const header = model.slots.header;
  if (!Array.isArray(header)) return model;
  const index = header.findIndex((section) => section.kind === "navbar");
  if (index === -1) return model;
  const nav = header[index]!;
  const props = (nav.props ?? {}) as Record<string, unknown>;
  const existing = Array.isArray(props["links"])
    ? (props["links"] as Array<Record<string, unknown>>)
    : [];
  const have = new Set(existing.map((link) => normHref(link["href"])));
  const added = links.filter((link) => !have.has(normHref(link.href)));
  if (added.length === 0) return model;
  const nextHeader = header.slice();
  nextHeader[index] = { ...nav, props: { ...props, links: [...existing, ...added] } };
  return { ...model, slots: { ...model.slots, header: nextHeader } };
}

/** One page the publish act will write. */
export interface PublishPlanEntry {
  slug: string;
  model: PageModel;
}

export interface PublishPlan {
  ok: boolean;
  site?: string;
  entries?: PublishPlanEntry[];
  /** registered pages whose saved page could not be read (foreign/never saved) */
  skipped?: string[];
  error?: string;
}

/**
 * The pure half of a site-level publish: validate the current page, load every
 * other registered page from the bytes the caller supplies, apply the site
 * menu, and return the exact models to write. No I/O; the caller persists.
 *
 * `currentSlug` is the page the author has open; `currentModel` is its model
 * (the wire's `unknown`, validated here). `htmlBySlug` returns the saved
 * composed bytes for any other page ("" when it does not exist). A page that
 * cannot be read is reported in `skipped`, never invented.
 */
export function planSitePublish(
  site: string,
  currentSlug: string,
  currentModel: unknown,
  pages: readonly string[],
  htmlBySlug: (slug: string) => string,
): PublishPlan {
  if (!PAGE_RE.test(site)) return { ok: false, error: `illegal site slug "${site}"` };
  if (currentSlug !== site && !currentSlug.startsWith(site + "~")) {
    return { ok: false, error: `"${currentSlug}" is not a page of "${site}"` };
  }
  // the current page arrives as wire `unknown`; validate it at the same door
  // saveSite uses, so a malformed model is named before any page is written
  let current: PageModel;
  try {
    current = pageModelFromRaw(currentModel);
  } catch (e) {
    if (e instanceof TypeError) return { ok: false, error: e.message };
    throw e;
  }
  const targets = [...new Set([site, ...pages.map((p) => site + "~" + p)])];
  if (!targets.includes(currentSlug)) targets.push(currentSlug);

  const entries: PublishPlanEntry[] = [];
  const skipped: string[] = [];
  for (const slug of targets) {
    if (slug === currentSlug) {
      entries.push({ slug, model: applySiteMenu(current, pages) });
      continue;
    }
    const html = htmlBySlug(slug);
    if (!html || !html.includes("<!--nn-slot:")) {
      skipped.push(slug);
      continue;
    }
    // the caller supplies already-saved studio bytes; extract the model and
    // re-apply the menu so a newly added page reaches every page's navbar
    entries.push({ slug, model: applySiteMenu(extractPage(html, citizen, slug), pages) });
  }
  // Check the FINAL page records (including the applied menu), before writing
  // even the first page. An oversized draft can still be exported locally.
  try {
    for (const { slug, model } of entries) {
      const sections = canonSections(model);
      if (sections.length) checkStudioStorage(model, { slug, model, savedAt: Number.MAX_SAFE_INTEGER }, sections, 2_000_000, "page model");
    }
  } catch (e) {
    if (e instanceof TypeError) return { ok: false, error: e.message };
    throw e;
  }
  return { ok: true, site, entries, skipped };
}
