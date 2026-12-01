/**
 * THE STUDIO HANDLERS — the product's brain, as pure functions.
 *
 * The HTML UI draws what these return; it owns no logic. The library panel
 * reads citizenManifest; the preview reads composeHandler (which runs the
 * ground laws on every draft — the color code's source of truth); the ready-
 * made path reads templatesHandler (nine canonical models, one per world).
 */
import { CATALOG, citizen } from "../catalog/registry.ts";
import { SLUG_RE } from "./slug.ts";
import { canonSections, checkStudioStorage } from "../canon-instance.ts";
import type { DescribesCitizen, PropSpec } from "../catalog/types.ts";
import {
  composePage,
  extractPage,
  pageNameOfSlug,
  type PageModel,
  type SiteCustomContext,
  type SiteCustomCode,
  type SlotId,
} from "../layout/page-model.ts";
import { pageModelFromRaw, siteCustomFromRaw } from "../layout/validate.ts";
import { runAllLaws, type LawViolation } from "../laws.ts";
import {
  addPage,
  parsePageRegistry,
  planSitePublish,
  removePage,
  serializePageRegistry,
  validPageName,
} from "./pages.ts";
import {
  listVersions,
  readVersion,
  restoreVersion,
  type RestoreDeps,
  type RestoreResult,
  type VersionEntry,
} from "./history.ts";

export interface ManifestCitizen {
  kind: string;
  name: string;
  category: string;
  variants: readonly string[];
  propSpecs: readonly PropSpec[];
  defaults: Record<string, unknown>;
}

export function citizenManifest(): ManifestCitizen[] {
  // the manifest consumes the describing half only (RendersCitizen invisible here)
  return [...CATALOG.values()].map((c: DescribesCitizen) => ({
    kind: c.kind,
    name: c.name,
    category: c.category,
    variants: c.variants,
    propSpecs: c.propSpecs,
    defaults: c.defaults(),
  }));
}

export interface ComposeResult {
  ok: boolean;
  html?: string;
  violations?: LawViolation[];
  checks?: number;
  /** named parse failure — present only when the raw model never validated */
  error?: string;
}

/** The site-wide custom-code context a compose call may carry. `pageName` is
 *  "home" or a registry page name; `custom` is the site's snippet registry. */
export function siteCustomContextFromRaw(raw: unknown): SiteCustomContext {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    throw new TypeError("site: expected the site custom-code context");
  }
  const o = raw as Record<string, unknown>;
  const pageName = typeof o["pageName"] === "string" ? o["pageName"] : "";
  if (pageName !== "home" && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(pageName)) {
    throw new TypeError('site.pageName: expected a page name or "home"');
  }
  return { pageName, custom: siteCustomFromRaw(o["custom"] ?? []) };
}

export function composeHandler(model: unknown, siteInput?: unknown): ComposeResult {
  // the boundary first: raw JSON in (the wire carries unknown), a named
  // TypeError out on the first lie — reported, not composed
  let page: PageModel;
  let site: SiteCustomContext | undefined;
  try {
    page = pageModelFromRaw(model);
    if (siteInput !== undefined) site = siteCustomContextFromRaw(siteInput);
  } catch (e) {
    if (e instanceof TypeError) return { ok: false, error: e.message };
    throw e;
  }
  const html = composePage(page, citizen, site);
  const report = runAllLaws(html);
  return { ok: report.ok, html, violations: report.violations, checks: report.checks };
}

export function lawsHandler(html: string): { ok: boolean; violations: LawViolation[]; checks: number } {
  return runAllLaws(html);
}

// the worlds are single-sourced (O of SOLID): labels come from the registry
import { WORLDS } from "../worlds.ts";
const DOMAIN_LABELS: Record<string, string> = Object.fromEntries(
  Object.entries(WORLDS).map(([id, w]) => [id, w.label]),
);

const domainTitle = (domain: string): string => DOMAIN_LABELS[domain] ?? domain;

// A ready-made template must read as a real site in ITS domain. The band
// defaults are one generic practice ("Rooms that hold lives.") — shipped
// across nine domains, so a bakery read as an interiors studio. This table
// gives each world its own voice; templatesHandler merges it over the citizen
// defaults, so a composed starter is authored, not boilerplate.
const DOMAIN_COPY: Record<string, Record<string, CitizenProps>> = {
  beauty: {
    hero: { kicker: "BEAUTY & BRIDAL", headline: "Your day, made to feel like you.", lede: "Bridal and occasion makeup, done with a light hand.", credentials: "SINCE 2016", actions: [{ cls: "btn primary", href: "#contact", label: "Book a trial" }] },
    proof: { heading: "The studio", stats: [{ value: "1,200+", label: "brides made up" }, { value: "9", label: "years of weddings" }] },
    story: { heading: "How a bridal day runs", chapters: [{ heading: "The trial", lines: ["We build the look once, in daylight, on your skin.", "Nothing is final until you have worn it for an hour."] }] },
    ledger: { heading: "What I take on", items: [{ name: "Bridal & engagement", line: "Trial, day-of makeup, and a touch-up kit for the evening." }] },
    feed: { heading: "Recent work", quotes: [{ text: "She kept me calm from the first pin to the last.", likes: 48, when: "Mar 2026" }] },
    contact: { heading: "Book a date", note: "Tell me your date and venue — I reply within a day.", cta: "Enquire" },
  },
  interiors: {
    hero: { kicker: "INTERIORS", headline: "Rooms that hold lives.", lede: "Measured, made, handed over.", credentials: "SINCE 2012", actions: [{ cls: "btn primary", href: "#contact", label: "Begin with a plan" }] },
    proof: { heading: "The practice", stats: [{ value: "8,145", label: "people follow the work" }, { value: "73", label: "rooms delivered" }] },
    story: { heading: "How we work", chapters: [{ heading: "The making", lines: ["A measured survey first.", "Nothing is bought before the plan is agreed on paper."] }] },
    ledger: { heading: "What we take on", items: [{ name: "Full homes", line: "Concept to handover, one accountable team." }] },
    feed: { heading: "From the site", quotes: [{ text: "They handed it over exactly as drawn.", likes: 34, when: "Feb 2026" }] },
    contact: { heading: "Start a project", note: "Tell me the rooms and your timeline — I'll reply in a day.", cta: "Get in touch" },
  },
  wellness: {
    hero: { kicker: "NUTRITION & MIND", headline: "Eat well, without the noise.", lede: "Practical nutrition for real kitchens and real weeks.", credentials: "PRACTISING SINCE 2015", actions: [{ cls: "btn primary", href: "#contact", label: "Book a consultation" }] },
    proof: { heading: "The practice", stats: [{ value: "640", label: "clients guided" }, { value: "11", label: "years in practice" }] },
    story: { heading: "How we work together", chapters: [{ heading: "The first session", lines: ["We start from what you already eat, not from a plan.", "Small changes you can hold on a busy Tuesday."] }] },
    ledger: { heading: "What I help with", items: [{ name: "Everyday nutrition", line: "Weight, energy, and meals that fit your kitchen." }] },
    feed: { heading: "From the clinic", quotes: [{ text: "Six months in and I stopped thinking about food all day.", likes: 63, when: "Feb 2026" }] },
    contact: { heading: "Book a consultation", note: "Tell me a little about your week — I'll reply in a day.", cta: "Book a session" },
  },
  coaching: {
    hero: { kicker: "COACHING & MOVEMENT", headline: "Strength you can keep.", lede: "Coaching for movement that fits a real life.", credentials: "COACHING SINCE 2018", actions: [{ cls: "btn primary", href: "#contact", label: "Start coaching" }] },
    proof: { heading: "The practice", stats: [{ value: "310", label: "athletes coached" }, { value: "24", label: "programmes built" }] },
    story: { heading: "How coaching runs", chapters: [{ heading: "The assessment", lines: ["We film a session and find where the work actually leaks.", "The programme is written around your week, not mine."] }] },
    ledger: { heading: "What I coach", items: [{ name: "Strength & mobility", line: "Programmes for the gym, the road, or the living room." }] },
    feed: { heading: "From the floor", quotes: [{ text: "Putting a name to my knee pain changed everything.", likes: 37, when: "Jan 2026" }] },
    contact: { heading: "Start coaching", note: "Send me your goal in two lines — I'll reply with a plan.", cta: "Get in touch" },
  },
  bakes: {
    hero: { kicker: "BAKES & CAKES", headline: "Cakes worth the wait.", lede: "Small-batch bakes, made to order.", credentials: "BAKING SINCE 2019", actions: [{ cls: "btn primary", href: "#contact", label: "Order a cake" }] },
    proof: { heading: "The kitchen", stats: [{ value: "1,900+", label: "cakes delivered" }, { value: "40", label: "flavours on the board" }] },
    story: { heading: "How an order runs", chapters: [{ heading: "The taste", lines: ["We decide the flavour over a box of samples.", "Every tier is baked to the date, never before."] }] },
    ledger: { heading: "What we bake", items: [{ name: "Celebration cakes", line: "Birthdays, weddings, and the quiet Tuesdays too." }] },
    feed: { heading: "From the kitchen", quotes: [{ text: "The pistachio-rose is still the one people text about.", likes: 112, when: "Apr 2026" }] },
    contact: { heading: "Order a cake", note: "Tell me the date and the occasion — I'll reply same day.", cta: "Place an order" },
  },
  estates: {
    hero: { kicker: "REAL ESTATE", headline: "Homes, found with care.", lede: "Buying and selling, handled end to end.", credentials: "SINCE 2014", actions: [{ cls: "btn primary", href: "#contact", label: "Talk about a home" }] },
    proof: { heading: "The brokerage", stats: [{ value: "480", label: "homes closed" }, { value: "9", label: "years in the market" }] },
    story: { heading: "How a sale runs", chapters: [{ heading: "The valuation", lines: ["We price from the last ten sales, not the last asking.", "You hear the honest number before the listing goes up."] }] },
    ledger: { heading: "What I handle", items: [{ name: "Residential sales", line: "Listing, viewings, negotiation, and closing." }] },
    feed: { heading: "From the market", quotes: [{ text: "She told me the real price on day one. It sold in a fortnight.", likes: 29, when: "Mar 2026" }] },
    contact: { heading: "Talk about a home", note: "Tell me the area and your timeline — I'll reply soon.", cta: "Get in touch" },
  },
  atelier: {
    hero: { kicker: "FASHION & ATELIER", headline: "Cut to fit only you.", lede: "Made-to-measure, from first sketch to final fitting.", credentials: "ATELIER SINCE 2012", actions: [{ cls: "btn primary", href: "#contact", label: "Start a commission" }] },
    proof: { heading: "The atelier", stats: [{ value: "76", label: "pieces a year" }, { value: "1", label: "maker, one bench" }] },
    story: { heading: "How a commission runs", chapters: [{ heading: "The measurement", lines: ["Thirty-two measures, taken by hand.", "The cloth is cut only once you are happy with the toile."] }] },
    ledger: { heading: "What we make", items: [{ name: "Bespoke tailoring", line: "Suits, gowns, and coats built to your frame." }] },
    feed: { heading: "From the bench", quotes: [{ text: "It fits like nothing I have ever owned.", likes: 88, when: "Feb 2026" }] },
    contact: { heading: "Commission a piece", note: "Tell me the occasion and the timeline — I'll write back.", cta: "Start a commission" },
  },
  education: {
    hero: { kicker: "TUTORS & LEARNING", headline: "Learning that finally clicks.", lede: "One-to-one tuition, built around how you think.", credentials: "TEACHING SINCE 2017", actions: [{ cls: "btn primary", href: "#contact", label: "Arrange a trial" }] },
    proof: { heading: "The lessons", stats: [{ value: "520", label: "students taught" }, { value: "1,400", label: "hours on the board" }] },
    story: { heading: "How tuition runs", chapters: [{ heading: "The first lesson", lines: ["We find the gap before we fill it.", "Every session ends with work you can do alone."] }] },
    ledger: { heading: "What I teach", items: [{ name: "Exam preparation", line: "Sciences, maths, and the confidence to sit the paper." }] },
    feed: { heading: "From the desk", quotes: [{ text: "My daughter stopped dreading maths in a month.", likes: 41, when: "May 2026" }] },
    contact: { heading: "Book a lesson", note: "Tell me the subject and the goal — I'll reply today.", cta: "Arrange a trial" },
  },
  pets: {
    hero: { kicker: "PETS & CARE", headline: "Care for the ones who wait.", lede: "Grooming, walking, and boarding you can trust.", credentials: "CARING SINCE 2018", actions: [{ cls: "btn primary", href: "#contact", label: "Check availability" }] },
    proof: { heading: "The care", stats: [{ value: "2,100", label: "visits made" }, { value: "0", label: "bad reports, ever" }] },
    story: { heading: "How a stay runs", chapters: [{ heading: "The meet", lines: ["Your dog meets us before the first booking.", "Daily photos, every walk, so you never wonder."] }] },
    ledger: { heading: "What we do", items: [{ name: "Dog walking", line: "Neighbourhood walks, one family at a time." }] },
    feed: { heading: "From the walk", quotes: [{ text: "He runs to the door for them every morning.", likes: 57, when: "Apr 2026" }] },
    contact: { heading: "Check availability", note: "Tell me your pet and your dates — I'll reply soon.", cta: "Ask a question" },
  },
  therapy: {
    hero: { kicker: "CLINICAL PSYCHOLOGY", headline: "A steadier way forward.", lede: "One-to-one therapy for anxiety, burnout, and the seasons that feel heavier than they should.", credentials: "RCI-REGISTERED", actions: [{ cls: "btn primary", href: "#contact", label: "Book a first session" }] },
    proof: { heading: "The practice", stats: [{ value: "12", label: "years in practice" }, { value: "1,400+", label: "sessions held" }] },
    cards: { heading: "What I help with", items: [
      { kicker: "01", title: "Anxiety & panic", line: "Tools you can use the same week, not someday." },
      { kicker: "02", title: "Burnout & stress", line: "Rebuilding a week that does not run you down." },
      { kicker: "03", title: "Relationships", line: "Understanding the pattern before changing it." },
    ] },
    story: { heading: "How therapy runs", chapters: [{ heading: "The first session", lines: ["We talk \u2014 you set the pace, and nothing is decided for you.", "By the end you have one thing to try before we meet again."] }] },
    testimonials: { heading: "In their words", items: [
      { quote: "I came in exhausted and left with a plan I could actually keep.", name: "A. S.", role: "twelve weeks in" },
      { quote: "The first session made more sense than a year of reading on my own.", name: "R. I.", role: "parent" },
    ] },
    pricing: { heading: "Ways to work together", items: [
      { name: "Single session", price: "\u20B92,500", period: "50 minutes", features: ["One focused hour", "A written summary", "A next step you can start"] },
      { name: "Six sessions", price: "\u20B913,500", period: "six weeks", features: ["Weekly, same time", "Between-session notes", "A plan reviewed at the end"] },
    ] },
    faq: { heading: "Before you book", items: [
      { q: "Is everything confidential?", a: "Yes. What you say stays in the room, within the limits we agree on day one." },
      { q: "How many sessions will I need?", a: "We review that together at session six \u2014 no fixed number is promised on day one." },
      { q: "Do you see clients online?", a: "Yes, secure video sessions are available alongside in-person." },
    ] },
    cta: { heading: "The first step is a conversation.", note: "No commitment, no cost \u2014 a few minutes to see if this is the right fit.", cta: "Start with a call" },
    contact: { heading: "Book a session", note: "Write two lines about what brings you here \u2014 I reply within a day.", cta: "Send" },
  },
};

// a domain may carry more bands than the default six — the psychologist
// starter is the full practice: services, proof, testimonials, fees, FAQ, CTA.
const DOMAIN_SECTIONS: Record<string, string[]> = {
  therapy: ["hero", "proof", "cards", "story", "testimonials", "pricing", "faq", "cta", "contact"],
};

/** nine canonical models — the ready-made path of the fork */
export function templatesHandler(): Array<{ name: string; domain: string; model: PageModel }> {
  const out: Array<{ name: string; domain: string; model: PageModel }> = [];
  for (const domain of Object.keys(DOMAIN_LABELS)) {
    const label = domainTitle(domain);
    const copy = DOMAIN_COPY[domain] ?? {};
    const sections = (kinds: string[]): SectionList =>
      kinds.map((k) => {
        const c = CATALOG.get(k)!;
        return { kind: k, variant: c.variants[0] ?? "", props: { ...c.defaults(), ...(copy[k] ?? {}) } };
      });
    out.push({
      name: `${label} — ready made`,
      domain,
      model: {
        title: `${label} · Gurgaon`,
        theme: domain,
        layout: "single",
        slots: {
          header: sections(["navbar"]),
          main: sections(DOMAIN_SECTIONS[domain] ?? ["hero", "proof", "story", "ledger", "feed", "contact"]),
          footer: sections(["footer"]),
        },
      },
    });
  }
  return out;
}

type SectionList = Array<{ kind: string; variant?: string; props: CitizenProps }>;
type CitizenProps = Record<string, unknown>;

// slot id re-export for the server shell
export const STUDIO_SLOT_IDS: readonly SlotId[] = ["header", "sidebar-left", "main", "sidebar-right", "footer"];

// ---------- save + load: the studio's memory ----------
export interface SaveDeps {
  write: (path: string, data: string) => void;
  commit: (msg: string) => void;
}

/** what the client sees of the law run: the verdict and the count — the named violations stay in the server's log */
export interface SaveLawReport {
  ok: boolean;
  checks: number;
  violationsCount: number;
}

export type SaveResult =
  | { ok: true; slug: string; lawReport: SaveLawReport }
  | { ok: false; error: string };

export function saveSite(
  slug: string,
  model: unknown,
  deps: SaveDeps,
  /** the site's custom-code registry; the page's share is applied at compose */
  siteCustom: readonly SiteCustomCode[] = [],
): SaveResult {
  if (!SLUG_RE.test(slug)) return { ok: false, error: `illegal slug "${slug}"` };
  // the boundary first: the wire carries unknown — a named TypeError out on the
  // first lie, so the studio points the author at the field, not at a stack
  let page: PageModel;
  try {
    page = pageModelFromRaw(model);
    const sections = canonSections(page);
    if (sections.length) checkStudioStorage(page, { slug, model: page, savedAt: Date.now() }, sections, 2_000_000, "page model");
  } catch (e) {
    if (e instanceof TypeError) return { ok: false, error: e.message };
    throw e;
  }
  // the server composes — the saved bytes are the engine's output, never the
  // browser's preview copy (the nn-sel wiring script never crosses the wire).
  // Site-wide custom code is merged here, by page, and NEVER stored on the
  // page model: the registry stays the one source of truth (Wix's "All pages /
  // Choose specific pages" is site state, not page state).
  const site = siteCustom.length
    ? { pageName: pageNameOfSlug(slug), custom: siteCustom }
    : undefined;
  const html = composePage(page, citizen, site);
  // the studio saves only what the studio composes — foreign pages are read-only
  // (the guard now checks the SERVER-COMPOSED output)
  if (!html.includes("<!--nn-slot:")) return { ok: false, error: "refusing to save: not a studio-composed page (no slot markers)" };
  const report = runAllLaws(html);
  // the save is honest, not blocked: violations ship with the bytes, and their
  // named detail stays in the server's log — the client gets the count only
  if (!report.ok) {
    console.error(
      `[studio] save "${slug}" carries ${report.violations.length} law violation(s), saved anyway:` +
        report.violations.map((v) => `\n  ${v.law}: ${v.message}`).join(""),
    );
  }
  deps.write(`aside/${slug}/index.html`, html);
  deps.commit(`studio: ${slug} updated from the studio`);
  return {
    ok: true,
    slug,
    lawReport: { ok: report.ok, checks: report.checks, violationsCount: report.violations.length },
  };
}

export function loadSite(slug: string, read: (slug: string) => string): { ok: boolean; model?: PageModel; reason?: string } {
  const html = read(slug);
  if (!html.includes("<!--nn-slot:")) {
    return { ok: false, reason: `"${slug}" was not built by the studio — it opens read-only until it is` };
  }
  return { ok: true, model: extractPage(html, citizen, slug) };
}

// ---------- the page registry: the site's page list, server-held ----------
//
// The list used to live only in the browser's localStorage (nn-pages-<site>).
// It is site metadata now — aside/<site>/pages.json on the file server, KV
// "pages:<site>" on the edge — so a page added in one browser is visible in
// another, and a publish has a server-side list to act on. The registry is
// NOT a page-model field: a site has many pages, a model is one page.

/** where a site's registry lives in the studio's tree */
export const pagesPath = (site: string): string => `aside/${site}/pages.json`;

const isSite = (site: string): boolean => SLUG_RE.test(site) && !site.includes("~");

export function readSitePages(site: string, readRaw: (path: string) => string): string[] {
  if (!isSite(site)) return [];
  return parsePageRegistry(readRaw(pagesPath(site)));
}

export type AddSitePageResult =
  | { ok: true; site: string; pages: string[]; slug: string }
  | { ok: false; error: string };

export function addSitePage(
  site: string,
  rawName: string,
  deps: SaveDeps,
  readRaw: (path: string) => string,
): AddSitePageResult {
  if (!isSite(site)) return { ok: false, error: `illegal site slug "${site}"` };
  const added = addPage(readSitePages(site, readRaw), rawName);
  if (!added.ok) return added;
  deps.write(pagesPath(site), serializePageRegistry(site, added.pages));
  deps.commit(`studio: ${site} page "${added.slug}" added`);
  return { ok: true, site, pages: added.pages, slug: site + "~" + added.slug };
}

export type RemoveSitePageResult =
  | { ok: true; site: string; pages: string[]; slug: string }
  | { ok: false; error: string };

export function removeSitePage(
  site: string,
  rawName: string,
  deps: SaveDeps,
  readRaw: (path: string) => string,
): RemoveSitePageResult {
  if (!isSite(site)) return { ok: false, error: `illegal site slug "${site}"` };
  const name = validPageName(rawName);
  if (!name) return { ok: false, error: `"${rawName}" is not a page name` };
  const pages = readSitePages(site, readRaw);
  if (!pages.includes(name)) return { ok: false, error: `"${name}" is not a page of "${site}"` };
  const next = removePage(pages, name);
  deps.write(pagesPath(site), serializePageRegistry(site, next));
  deps.commit(`studio: ${site} page "${name}" removed`);
  return { ok: true, site, pages: next, slug: site + "~" + name };
}

// ---------- the site custom-code registry (Wix: Settings > Custom Code) ------
//
// Site state, exactly like the page registry: the Wix dashboard's custom-code
// list belongs to the site, not to whichever page happens to be open. Stored
// beside the page list (aside/<site>/custom.json; KV "custom:<site>"). The
// Add dialog's "Add Code to Pages" field lives here — "All pages" (including
// future pages) or "Choose specific pages" — and a page model never carries
// these snippets (extract strips their markers).
//   https://support.wix.com/en/article/wix-editor-embedding-custom-code-on-your-site
export interface SiteCustomRegistry {
  site: string;
  custom: SiteCustomCode[];
  savedAt: number;
}

export const siteCustomPath = (site: string): string => `aside/${site}/custom.json`;

export const serializeSiteCustom = (site: string, custom: readonly SiteCustomCode[], savedAt = Date.now()): string =>
  JSON.stringify({ site, custom: [...custom], savedAt } satisfies SiteCustomRegistry);

/** A read never throws: a corrupt or absent record is an empty list (the
 *  author can re-add the snippet; nothing is invented). */
export function parseSiteCustomRegistry(raw: unknown): SiteCustomCode[] {
  let value: unknown = raw;
  if (typeof raw === "string") {
    if (raw.trim() === "") return [];
    try { value = JSON.parse(raw); } catch { return []; }
  }
  try { return siteCustomFromRaw(value); } catch { return []; }
}

export function readSiteCustom(site: string, readRaw: (path: string) => string): SiteCustomCode[] {
  if (!isSite(site)) return [];
  return parseSiteCustomRegistry(readRaw(siteCustomPath(site)));
}

export type SaveSiteCustomResult =
  | { ok: true; site: string; custom: SiteCustomCode[] }
  | { ok: false; error: string };

/** Validate and write the site's full custom-code list. The boundary is the
 *  page-model door's own style: a named TypeError becomes a named refusal. */
export function saveSiteCustom(site: string, raw: unknown, deps: SaveDeps): SaveSiteCustomResult {
  if (!isSite(site)) return { ok: false, error: `illegal site slug "${site}"` };
  let custom: SiteCustomCode[];
  try {
    custom = siteCustomFromRaw(raw);
  } catch (e) {
    if (e instanceof TypeError) return { ok: false, error: e.message };
    throw e;
  }
  deps.write(siteCustomPath(site), serializeSiteCustom(site, custom));
  deps.commit(`studio: ${site} custom code updated (${custom.length} snippet${custom.length === 1 ? "" : "s"})`);
  return { ok: true, site, custom };
}

export interface PublishSiteResult {
  ok: boolean;
  site: string;
  /** the page slugs written by this publish, in menu order */
  published: string[];
  /** registered pages that had no saved model to publish (named, not invented) */
  skipped: string[];
  lawReport: SaveLawReport;
  error?: string;
}

/**
 * Publish the whole site in one act — Wix's Publish is site-wide
 * ("Click Publish at the top right of the editor to make your changes live").
 * Every registered page is re-composed with the site menu applied and written;
 * the page the author has open supplies its live model, the rest are read back
 * from their saved bytes. A page that cannot be read is reported in `skipped`.
 */
export function publishSite(
  site: string,
  currentSlug: string,
  currentModel: unknown,
  pages: readonly string[],
  htmlBySlug: (slug: string) => string,
  deps: SaveDeps,
  /** the site's custom-code registry — every page gets its applicable share */
  siteCustom: readonly SiteCustomCode[] = [],
): PublishSiteResult {
  const plan = planSitePublish(site, currentSlug, currentModel, pages, htmlBySlug);
  if (!plan.ok || !plan.entries) {
    return {
      ok: false,
      site,
      published: [],
      skipped: [],
      lawReport: { ok: false, checks: 0, violationsCount: 0 },
      error: plan.error ?? "the publish plan could not be built",
    };
  }
  const published: string[] = [];
  const skipped = [...(plan.skipped ?? [])];
  let checks = 0;
  let violationsCount = 0;
  for (const entry of plan.entries) {
    const r = saveSite(entry.slug, entry.model, deps, siteCustom);
    if (r.ok) {
      published.push(entry.slug);
      checks += r.lawReport.checks;
      violationsCount += r.lawReport.violationsCount;
    } else {
      skipped.push(entry.slug);
    }
  }
  if (published.length === 0) {
    return {
      ok: false,
      site,
      published,
      skipped,
      lawReport: { ok: false, checks, violationsCount },
      error: "no page could be published",
    };
  }
  return {
    ok: true,
    site,
    published,
    skipped,
    lawReport: { ok: violationsCount === 0, checks, violationsCount },
  };
}

// ---------- the working copy: the autosave read path (Wix parity) ----------
//
// Wix's Studio Editor "sites are saved automatically, after every change you
// make" (support.wix.com/en/article/studio-editor-saving-previewing-and-
// publishing-your-site); the editor reopens onto that autosaved working copy,
// and Publish is a separate, explicit act. Our autosave writes a shadow record
// at "draft-<slug>" (the client's scheduleDraftSave) — NEVER the published
// slug — so opening a site must read the draft FIRST and fall back to the
// published page. Before this, only the published model was read: a crash or
// tab close after editing lost every change since the last Publish.

/** the autosave key — the working copy's shadow record, never the published slug */
export const draftSlug = (slug: string): string => "draft-" + slug;

export interface WorkingCopy {
  ok: boolean;
  model?: PageModel;
  /** which record the model came from: the autosaved draft, or the published page */
  source?: "draft" | "published";
  reason?: string;
}

/**
 * Open a site the way the editor does. The autosaved draft is read first and
 * wins; the published page is the fallback; neither → the named refusal.
 * `read` is the same injected hand loadSite uses (aside/<slug>/index.html, or
 * the KV store on the edge).
 */
export function loadWorkingCopy(slug: string, read: (slug: string) => string): WorkingCopy {
  if (!SLUG_RE.test(slug)) return { ok: false, reason: `illegal slug "${slug}"` };
  const draft = loadSite(draftSlug(slug), read);
  if (draft.ok && draft.model) return { ok: true, model: draft.model, source: "draft" };
  const published = loadSite(slug, read);
  if (published.ok && published.model) return { ok: true, model: published.model, source: "published" };
  return {
    ok: false,
    reason: published.reason ?? `"${slug}" was not built by the studio — it opens read-only until it is`,
  };
}

// ---------- history: time travel over the git notarization (PKG-004) ----------
// pure delegation, deps injected — the server wires the real git hands

/** the notarized moments of a site, newest first (the injected gitLog supplies them) */
export function historyList(slug: string, gitLog: (slug: string) => VersionEntry[]): VersionEntry[] {
  return listVersions(slug, gitLog);
}

/** the bytes of a site as they were at `hash` (the injected gitShow supplies them) */
export function historyRead(slug: string, hash: string, gitShow: (slug: string, hash: string) => string): string {
  return readVersion(slug, hash, gitShow);
}

/** put a site back the way it was — refusals are named, zero writes */
export function historyRestore(slug: string, hash: string, deps: RestoreDeps): RestoreResult {
  return restoreVersion(slug, hash, deps);
}
