/**
 * THE STUDIO HANDLERS — the product's brain, as pure functions.
 *
 * The HTML UI draws what these return; it owns no logic. The library panel
 * reads citizenManifest; the preview reads composeHandler (which runs the
 * ground laws on every draft — the color code's source of truth); the ready-
 * made path reads templatesHandler (nine canonical models, one per world).
 */
import { CATALOG } from "../catalog/registry.ts";
import type { PropSpec } from "../catalog/types.ts";
import { composePage, type PageModel, type SlotId } from "../layout/page-model.ts";
import { runAllLaws, type LawViolation } from "../laws.ts";

export interface ManifestCitizen {
  kind: string;
  name: string;
  variants: readonly string[];
  propSpecs: readonly PropSpec[];
  defaults: Record<string, unknown>;
}

export function citizenManifest(): ManifestCitizen[] {
  return [...CATALOG.values()].map((c) => ({
    kind: c.kind,
    name: c.name,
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
}

export function composeHandler(model: PageModel): ComposeResult {
  const html = composePage(model);
  const report = runAllLaws(html);
  return { ok: report.ok, html, violations: report.violations, checks: report.checks };
}

export function lawsHandler(html: string): { ok: boolean; violations: LawViolation[]; checks: number } {
  return runAllLaws(html);
}

const DOMAIN_LABELS: Record<string, string> = {
  beauty: "Beauty & Bridal",
  interiors: "Interiors & Spaces",
  wellness: "Nutrition & Mind",
  coaching: "Coaching & Movement",
  bakes: "Bakes & Cakes",
  estates: "Real Estate",
  atelier: "Fashion & Atelier",
  education: "Tutors & Learning",
  pets: "Pets & Care",
};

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
