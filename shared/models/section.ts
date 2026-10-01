// shared/models/section.ts — the section registry inventory.
// Source of truth: roster/sections-registry.json (GENERATED, _version 2) and
// its generator scripts/section-registry.mjs.
// Inventory only: hidden state lives in the site files' NN_SECTION_HIDDEN_*
// markers — one source per fact (context.md §13.7).

import { sectionId, siteSlug, type SectionId, type SiteSlug } from "../ids.ts";
import { reqArray, reqInt, reqObj, nullString, reqString } from "../parse.ts";

export interface SectionRecord {
  readonly id: SectionId;
  readonly title: string | null;
  /** 1-based position under <main>. */
  readonly order: number;
}

export function sectionFromRaw(x: unknown): SectionRecord {
  const o = reqObj(x, "section");
  return {
    id: sectionId(reqString(o, "id")),
    title: nullString(o, "title"),
    order: reqInt(o, "order", { min: 0 }),
  };
}

export interface SiteSections {
  readonly site: string;
  readonly slug: SiteSlug;
  readonly sections: readonly SectionRecord[];
}

export function siteSectionsFromRaw(x: unknown): SiteSections {
  const o = reqObj(x, "site-sections");
  return {
    site: reqString(o, "site"),
    slug: siteSlug(reqString(o, "slug")),
    sections: reqArray(o, "sections").map(sectionFromRaw),
  };
}

export interface SectionsRegistry {
  readonly version: number;
  readonly generatedAt: string;
  readonly sites: ReadonlyMap<SiteSlug, SiteSections>;
}

/** Parse the whole registry file ({_doc, _version, generatedAt, sites}). */
export function sectionsRegistryFromRaw(x: unknown): SectionsRegistry {
  const o = reqObj(x, "registry");
  const sitesRaw = reqObj(o["sites"], "sites");
  const sites = new Map<SiteSlug, SiteSections>();
  for (const [slug, value] of Object.entries(sitesRaw)) {
    sites.set(siteSlug(slug), siteSectionsFromRaw(value));
  }
  return {
    version: reqInt(o, "_version", { min: 1 }),
    generatedAt: reqString(o, "generatedAt"),
    sites,
  };
}
