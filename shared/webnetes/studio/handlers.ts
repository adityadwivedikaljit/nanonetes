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
import type { DescribesCitizen, PropSpec } from "../catalog/types.ts";
import { composePage, extractPage, type PageModel, type SlotId } from "../layout/page-model.ts";
import { pageModelFromRaw } from "../layout/validate.ts";
import { runAllLaws, type LawViolation } from "../laws.ts";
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

export function composeHandler(model: unknown): ComposeResult {
  // the boundary first: raw JSON in (the wire carries unknown), a named
  // TypeError out on the first lie — reported, not composed
  let page: PageModel;
  try {
    page = pageModelFromRaw(model);
  } catch (e) {
    if (e instanceof TypeError) return { ok: false, error: e.message };
    throw e;
  }
  const html = composePage(page, citizen);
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

/** nine canonical models — the ready-made path of the fork */
export function templatesHandler(): Array<{ name: string; domain: string; model: PageModel }> {
  const out: Array<{ name: string; domain: string; model: PageModel }> = [];
  for (const domain of Object.keys(DOMAIN_LABELS)) {
    const label = domainTitle(domain);
    const sections = (kinds: string[]): SectionList =>
      kinds.map((k) => {
        const c = CATALOG.get(k)!;
        return { kind: k, variant: c.variants[0] ?? "", props: c.defaults() };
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
          main: sections(["hero", "proof", "story", "ledger", "feed", "contact"]),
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

export function saveSite(slug: string, model: unknown, deps: SaveDeps): SaveResult {
  if (!SLUG_RE.test(slug)) return { ok: false, error: `illegal slug "${slug}"` };
  // the boundary first: the wire carries unknown — a named TypeError out on the
  // first lie, so the studio points the author at the field, not at a stack
  let page: PageModel;
  try {
    page = pageModelFromRaw(model);
  } catch (e) {
    if (e instanceof TypeError) return { ok: false, error: e.message };
    throw e;
  }
  // the server composes — the saved bytes are the engine's output, never the
  // browser's preview copy (the nn-sel wiring script never crosses the wire)
  const html = composePage(page, citizen);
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
