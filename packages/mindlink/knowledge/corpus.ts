// packages/mindlink/knowledge/corpus.ts — the corpus layer of MindLink.
//
// What each entity's LITERATURE HOLDS: the papers on disk for the region, the
// two study banks (Neurosynth, NeuroQuery), and — where a region sits below
// the harvest floor — the CEILING: the named, proven dead end.
//
// THE CEILING LAW: a count below the floor is honest only when it carries the
// lanes that were actually run and the evidence that they came back dry. An
// unexplained shortfall is a silent gap; a silent gap is a lie. (Vidya's
// standing contract, and the CEO's order of 2026-10-12: 125 per region.)
//
// THE VOCABULARY LAW (shared/enums.ts style): closed const-map vocabularies +
// derived unions + guards — special keywords are never bare string unions.

/** The harvest floor of record — the CEO's order of 2026-10-12. */
export const CORPUS_FLOOR = 125;

export const CORPUS_LANES = {
  "corpus-pass": "the 6-tier open ladder pass over the DOI worklist (scripts/fetch_region_papers.py)",
  "epmc-title": "Europe PMC title-field search (scripts/harvest_epmc_regions.py)",
  "epmc-abstract": "Europe PMC abstract-field sweep (harvest_epmc_regions.py --abstract)",
  "epmc-adjacency": "Europe PMC adjacency one-hop (harvest_epmc_regions.py --adjacency)",
  "openalex": "OpenAlex per-region deep harvester (scripts/harvest_openalex_regions.py)",
  "neuroquery": "the NeuroQuery night lane (scripts/expand_neuroquery.py)",
  "neurosynth": "the Neurosynth corpus of record (scripts/fetch_region_evidence.py)",
  "citation-chase": "the one-hop citation chase (scripts/chase_citations.py)",
  "unpaywall": "Unpaywall OA resolution tier",
  "semantic-scholar": "the Semantic Scholar OA lane (429-dead from this network)",
  "anna-archive": "the Anna's Archive paywall tier (DNS-unreachable from this network)",
} as const;

export type CorpusLane = keyof typeof CORPUS_LANES;

export const CORPUS_LANE_VALUES: readonly CorpusLane[] =
  Object.keys(CORPUS_LANES) as readonly CorpusLane[];

export function isCorpusLane(x: unknown): x is CorpusLane {
  return typeof x === "string" && x in CORPUS_LANES;
}

/** Why a region sits below the floor, and the lanes that proved it. */
export interface CorpusCeiling {
  /** Every lane RUN for this region — not the ones that might have helped. */
  readonly lanes: readonly CorpusLane[];
  /** The plain-language reason the literature is thin here. */
  readonly reason: string;
  /** The evidence of record (counts, lane output, report id). */
  readonly proven: string;
}

/** One region's literature, read from the harvest of record. */
export interface CorpusRow {
  /** Id of record: resolves against the 120 region rows through ROW_ALIASES. */
  readonly id: string;
  /** The region folder the bytes live in (regeneration address). */
  readonly folder: string;
  /** Full texts (PDF/XML) on disk for this region. */
  readonly papers: number;
  /** Studies in the region's Neurosynth bank. */
  readonly neurosynthStudies: number;
  /** Studies in the region's NeuroQuery bank. */
  readonly neuroqueryStudies: number;
  /** Present iff `papers` < CORPUS_FLOOR — the proven ceiling. */
  readonly ceiling?: CorpusCeiling;
}

/** The corpus totals of record — derived from the rows, never hand-asserted. */
export interface CorpusTotals {
  readonly papers: number;
  readonly neurosynthStudies: number;
  readonly neuroqueryStudies: number;
}
