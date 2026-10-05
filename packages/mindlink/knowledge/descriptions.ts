// packages/mindlink/descriptions.ts — the description layer of MindLink.
//
// TWO description tracks per entity, per the CEO's ruling 2026-10-04:
//   • AnatomicalDescription — structure: gross anatomy, cytoarchitecture,
//     boundaries, relations to neighbors, subdivisions. Cited to atlases
//     (Mai, Majtanik & Paxinos 4th ed.) and standard texts.
//   • FunctionalDescription — function: systems served, behavior, clinical
//     lesion consequences, networks. Cited to the literature of record.
//
// THE CITATION LAW: a description without a real, verifiable citation does
// not ship. Unwritten entries live in `pending` — an explicit, queryable
// worklist, never a fabricated sentence.

export interface Citation {
  /** Author or institutional source, e.g. "Mai, Majtanik & Paxinos". */
  readonly source: string;
  /** Title of the work, e.g. "Atlas of the Human Brain, 4th ed." */
  readonly work: string;
  /** Where in the work: pages, chapter, DOI/PMID where available. */
  readonly locator?: string;
  readonly kind: "atlas" | "textbook" | "paper" | "database";
}

export interface AnatomicalDescription {
  readonly kind: "anatomical";
  readonly text: string;
  readonly citations: readonly Citation[];
}

export interface FunctionalDescription {
  readonly kind: "functional";
  readonly text: string;
  readonly citations: readonly Citation[];
}

export type Description = AnatomicalDescription | FunctionalDescription;

/** The two tracks, as carried by a region or structure class. */
export interface DescriptionSet {
  readonly anatomical?: AnatomicalDescription;
  readonly functional?: FunctionalDescription;
}

/** Entities whose descriptions are not yet authored — the explicit,
    queryable worklist (never silently empty). */
export const PENDING_DESCRIPTIONS: readonly string[] = [];

export function descriptionSet(entityId: string, authored: ReadonlyMap<string, DescriptionSet>): DescriptionSet {
  const set = authored.get(entityId);
  if (set) return set;
  return { };
}

/** Canonical scholarly sources of record for MindLink descriptions. */
export const SOURCES = {
  maiAtlas: {
    source: "Mai, Majtanik & Paxinos",
    work: "Atlas of the Human Brain, 4th ed., Academic Press/Elsevier",
    kind: "atlas",
  } as const,
  kandel: {
    source: "Kandel, Koester, Mack & Siegelbaum",
    work: "Principles of Neural Science, 6th ed., McGraw Hill",
    kind: "textbook",
  } as const,
  nz: {
    source: "Nolte",
    work: "The Human Brain: An Introduction to Its Functional Anatomy, 7th ed., Elsevier",
    kind: "textbook",
  } as const,
} as const;
