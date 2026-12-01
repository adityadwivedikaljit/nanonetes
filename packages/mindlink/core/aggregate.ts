// core/aggregate.ts — THE MINDLINK AGGREGATE (architecture charter §7).
// MindLink is a read-only knowledge base: the generated files are the store
// of record (regeneration IS persistence — there is no repository seam), and
// the registries are immutable aggregates whose invariants are validated once,
// at first construction, by buildMindLink(). Addresses are branded at the API
// seam so a raw string cannot enter as an entity of record.
import { REGION_INSTANCE_IDS, ROW_ALIASES } from "../regions/generated.ts";
import { authoredRecords, recordFor } from "../regions/registry.ts";
import { authoredStructureRecords } from "../knowledge/structures.ts";
import { authoredConnectomes, connectomeFor } from "../knowledge/connectome/registry.ts";
import { authoredQuantIds, quantitativeFor } from "../knowledge/quantitative.authored.ts";
import { authoredQualitativeIds, qualitativeFor } from "../knowledge/qualitative.authored.ts";
import { authoredCorpusIds, corpusFor } from "../knowledge/corpus.authored.ts";
import { authoredModalityTargets, modalityProfilesFor, validateModalityVocab } from "../knowledge/modality.authored.ts";
import { MINDLINK_BATTERY, instrumentFor, batteryTargetAddresses } from "../knowledge/instruments.ts";
import { experienceRegistry } from "../knowledge/experiences.authored.ts";
import { STRUCTURES_BY_ID } from "./universe.ts";
import { buildStructureGraph } from "./graph.ts";
import { installStructureGraph, type NeuralStructure } from "./NeuralStructure.ts";
import type { Instrument } from "./instrument.ts";
import type { Mention, Resolution } from "./structure.ts";
import type { RegistryAddress } from "./registry.ts";

/** The root aggregate of the ontology — the no-orphan law terminates here. */
export const BRAIN_ROOT = "brain";

/** A branded address of record: a region row, a structure id, or the root. */
declare const entityBrand: unique symbol;
export type EntityAddress = string & { readonly [entityBrand]: never };

const universe: ReadonlySet<string> = (() => {
  const s = new Set<string>(REGION_INSTANCE_IDS);
  for (const id of STRUCTURES_BY_ID.keys()) s.add(id);
  s.add(BRAIN_ROOT);
  return s;
})();

/** Brand a raw id into an EntityAddress — refuses anything off the ontology. */
export function entityAddress(id: string): EntityAddress {
  if (!universe.has(id)) throw new Error(`entityAddress("${id}"): not an address of record (no-orphan law)`);
  return id as EntityAddress;
}

export interface MindLinkAggregate {
  /** Canonical nodes of the connectome of record. */
  readonly nodes: readonly string[];
  /** Validated accessors — each asserts its invariants on first build. */
  recordFor(instanceId: string): ReturnType<typeof recordFor>;
  connectomeFor(instanceId: string): ReturnType<typeof connectomeFor>;
  quantitativeFor(id: string): ReturnType<typeof quantitativeFor>;
  /** The literature of record for this entity — papers on disk + study banks. */
  corpusFor(id: string): ReturnType<typeof corpusFor>;
  modalityProfilesFor(id: string): ReturnType<typeof modalityProfilesFor>;
  instrumentFor(id: string): ReturnType<typeof instrumentFor>;
  readonly battery: typeof MINDLINK_BATTERY;
  readonly experiences: typeof experienceRegistry;
  // ── the deep structure module: the brain as objects ──
  /** Every structure singleton of the brain, in canonical-id order. */
  readonly structures: readonly NeuralStructure[];
  /** The whole brain — the registry's `brain` root. */
  readonly brain: NeuralStructure;
  /** Every instrument of record, in canonical-id order. */
  readonly instruments: readonly Instrument[];
  /** One structure by any name, canonical id or address. Throws on ambiguity or absence. */
  structure(x: NeuralStructure | string): NeuralStructure;
  /** The same lookup without throwing: an agent reads the state. */
  resolve(x: string): Resolution;
  /** A structure by its address of record: which generated file, which id. */
  at(address: RegistryAddress): NeuralStructure | undefined;
  /** Every structure named in a piece of prose, longest match first. */
  mentionsIn(text: string): readonly Mention[];
  /** Coverage of record, asserted at build. */
  readonly coverage: {
    readonly regionRows: 120;
    readonly regionDescriptions: number;
    readonly structureDescriptions: number;
    readonly connectomes: number;
    readonly quantitativeAddresses: number;
    readonly corpusRows: number;
    readonly modalityTargets: number;
    readonly batteryInstruments: 33;
    readonly batteryMinutes: number;
    readonly experiencesShipped: number;
    readonly experiencesPending: number;
  };
}

let cached: MindLinkAggregate | undefined;

/** Construct (once) and validate the aggregate. Import-order safe: every
    invariant runs here, not as a module side effect. */
export function buildMindLink(): MindLinkAggregate {
  if (cached) return cached;

  // the region knowledge law: every row of record resolves, through aliases,
  // to an authored dual description
  const aliases = ROW_ALIASES as Readonly<Record<string, string>>;
  const undescribed = REGION_INSTANCE_IDS.filter((id) => recordFor(aliases[id] ?? id) === undefined);
  if (undescribed.length) throw new Error(`aggregate: region rows without descriptions: ${undescribed}`);

  // the pending law: nothing pending may hide — the counts of record must hold
  if (authoredRecords.length < 99) throw new Error("aggregate: region description registry under count");
  if (authoredStructureRecords.length !== 917) throw new Error("aggregate: structure knowledge must be exactly 917/919 authored (2 index-defect rows flagged)");
  if (authoredConnectomes.length < 99) throw new Error("aggregate: connectome registry under count");

  // every authored quantitative address must resolve to the ontology
  for (const id of authoredQuantIds) entityAddress(id);

  // E7: the corpus ledger binds to the roster — a row that resolves nowhere
  // is an orphan, and an orphan's literature is unattached knowledge
  if (authoredCorpusIds.length !== 110) {
    throw new Error(`aggregate: the corpus ledger must carry 110 region rows, got ${authoredCorpusIds.length}`);
  }
  for (const id of authoredCorpusIds) entityAddress(id);

  // F1: the modality vocabulary validates itself (closed map + guards)
  validateModalityVocab();
  // F2: every modality target must resolve to the ontology (or be a network)
  for (const id of authoredModalityTargets) {
    if (!id.startsWith("network-")) entityAddress(id);
  }

  // G1: the battery of record — 33 instruments, every target on the ontology
  if (MINDLINK_BATTERY.instruments.length !== 33) {
    throw new Error(`aggregate: the battery of record must be 33 instruments, got ${MINDLINK_BATTERY.instruments.length}`);
  }
  for (const t of batteryTargetAddresses) entityAddress(t);

  // G3: the experience registry validates itself (measurement-pair law) —
  // every shipped experience target + grounding resolves to the ontology
  for (const x of experienceRegistry.shipped) {
    for (const t of [...x.targets, ...x.groundingTargets]) entityAddress(t);
  }

  // THE DEEP STRUCTURE MODULE: assemble the brain as objects — one singleton
  // per generated class, bound to its canonical id, placed in the part–whole
  // graph, joined to its instruments in both directions. It is installed LAST:
  // a build that throws anywhere above installs nothing, so a half-built brain
  // is never readable.
  const graph = buildStructureGraph();

  cached = {
    nodes: REGION_INSTANCE_IDS,
    recordFor: (id) => recordFor(aliases[id] ?? id),
    connectomeFor: (id) => connectomeFor(aliases[id] ?? id),
    quantitativeFor: (id) => quantitativeFor(aliases[id] ?? id),
    corpusFor: (id) => corpusFor(aliases[id] ?? id),
    modalityProfilesFor: (id) => modalityProfilesFor(aliases[id] ?? id),
    instrumentFor: (id) => instrumentFor(id),
    battery: MINDLINK_BATTERY,
    coverage: {
      regionRows: 120,
      regionDescriptions: authoredRecords.length,
      structureDescriptions: authoredStructureRecords.length,
      connectomes: authoredConnectomes.length,
      quantitativeAddresses: authoredQuantIds.length,
      corpusRows: authoredCorpusIds.length,
      modalityTargets: authoredModalityTargets.length,
      batteryInstruments: MINDLINK_BATTERY.instruments.length,
      batteryMinutes: MINDLINK_BATTERY.totalMinutes,
      experiencesShipped: experienceRegistry.shipped.length,
      experiencesPending: experienceRegistry.pending.length,
    },
    experiences: experienceRegistry,
    structures: graph.structures,
    brain: graph.brain,
    instruments: graph.instruments,
    structure: graph.structure,
    resolve: graph.resolve,
    at: graph.at,
    mentionsIn: graph.mentionsIn,
  };
  installStructureGraph(graph);
  return cached;
}

// ── The close-out audit (roadmap 027 Phase C): the entity × layer matrix.
// Every entity of record is either COVERED by a knowledge layer or EXPLICITLY
// pending — a computed partition, never a silent gap. "Zero or
// explicit-pending" is a checked property, not a claim. ──
export interface LayerAuditRow {
  /** Entities of record this layer covers. */
  readonly covered: number;
  /** The explicit pending complement — computed, never hardcoded. */
  readonly pending: readonly string[];
}

export interface LayerAudit {
  /** 109 region rows + 919 structures. The root "brain" address is the count,
      not a member. */
  readonly entityCount: number;
  readonly descriptions: LayerAuditRow;
  readonly connectomes: LayerAuditRow;
  readonly quantitative: LayerAuditRow;
  readonly qualitative: LayerAuditRow;
  readonly modality: LayerAuditRow;
  /** E7: the literature layer — the 110 region rows with their paper ledger. */
  readonly corpus: LayerAuditRow;
}

export function layerAudit(): LayerAudit {
  const rows = new Set(REGION_INSTANCE_IDS);
  const structureIds = new Set(STRUCTURES_BY_ID.keys());
  const all = new Set<string>([...rows, ...structureIds]);

  const describedStructures = new Set(
    authoredStructureRecords.map((r) => new (r.structure as { new (): { readonly id: string } })().id),
  );
  const described = (id: string) => rows.has(id) || describedStructures.has(id);
  const quantCovered = new Set(authoredQuantIds.filter((id) => id !== BRAIN_ROOT));
  const qualCovered = new Set(authoredQualitativeIds);
  // the modality layer: measure-universal over the anchored rows + the
  // active-profile structure targets (networks are outside the entity universe)
  const modalityCovered = new Set(authoredModalityTargets.filter((id) => !id.startsWith("network-")));
  const aliases = ROW_ALIASES as Readonly<Record<string, string>>;
  // E7: the literature layer — a row is covered when its literature is
  // REACHABLE: the ledger carries it, or it aliases onto a row the ledger
  // carries (the BA rows read their standard entity's papers, exactly as the
  // aggregate's corpusFor does).
  const corpusLedgerIds = new Set(authoredCorpusIds);
  const corpusCovered = (id: string) => corpusLedgerIds.has(aliases[id] ?? id);
  const connectomeCanonical = new Set(authoredConnectomes);
  const connectomesCovered = (id: string) => {
    const canonical = aliases[id] ?? id;
    return rows.has(id) && connectomeCanonical.has(canonical);
  };

  const rowOf = (covered: (id: string) => boolean): LayerAuditRow => ({
    covered: [...all].filter(covered).length,
    pending: pendingOf(all, covered),
  });

  return {
    entityCount: all.size,
    descriptions: rowOf(described),
    connectomes: rowOf(connectomesCovered),
    quantitative: rowOf((id) => quantCovered.has(id)),
    qualitative: rowOf((id) => qualCovered.has(id)),
    modality: rowOf((id) => modalityCovered.has(id)),
    corpus: rowOf(corpusCovered),
  };
}

function pendingOf(all: ReadonlySet<string>, covered: (id: string) => boolean): readonly string[] {
  const p: string[] = [];
  for (const id of all) if (!covered(id)) p.push(id);
  return p;
}

/** The qualitative profile of record, read through the aggregate. */
export function qualitativeOf(id: string): ReturnType<typeof qualitativeFor> {
  const aliases = ROW_ALIASES as Readonly<Record<string, string>>;
  return qualitativeFor(aliases[id] ?? id);
}
