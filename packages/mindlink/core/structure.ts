// packages/mindlink/core/structure.ts — the vocabulary of the deep structure module.
//
// Types and closed maps only. Every import is type-only, so this file sits at
// the bottom of the module cycle: NeuralStructure (which all 1,029 generated
// classes extend), the structure graph and the instrument registry all speak
// it without importing each other at runtime.
//
// THE HONESTY LAW, TYPED: a structure that holds nothing for a layer says so
// with a reason. `Reading<T>` makes "unmeasured" a value a caller has to
// handle, instead of a bare `undefined` that reads like a bug.

import type { AssembledEdge } from "../knowledge/connectome/registry.ts";
import type { Connectome } from "../knowledge/connectivity.ts";
import type { CorpusRow } from "../knowledge/corpus.ts";
import type {
  CredibilityTier,
  CorrelateVia,
  EfficacyRole,
  NeuralCorrelate,
  RoleTier,
} from "../knowledge/correlates.ts";
import type { DescriptionSet } from "../knowledge/descriptions.ts";
import type { ModalityProfile } from "../knowledge/modality.ts";
import type { QualitativeProfile } from "../knowledge/qualitative.ts";
import type { QuantitativeProfile, QuantitativeValue } from "../knowledge/quantitative.ts";
import type { Instrument } from "./instrument.ts";
import type { NeuralStructure } from "./NeuralStructure.ts";
import type {
  GeometryBinding,
  RegistryAddress,
  RegistryEntityRecord,
  RegistryKind,
  RegistryName,
} from "./registry.ts";

// ── absence, stated ──

export const ABSENCE_REASONS = {
  "not-authored": "no record of this layer is authored for the structure yet",
  "not-modelled": "no component models it: no side instance is held, or no edge of record exists",
} as const;
export type AbsenceReason = keyof typeof ABSENCE_REASONS;

export const KNOWLEDGE_SOURCES = {
  own: "the structure's own record",
  "entity-law": "served by the level rule: an instance reading its concept, or a concept reading its held instances",
} as const;
export type KnowledgeSource = keyof typeof KNOWLEDGE_SOURCES;

/** Either a recorded value with its provenance, or a stated absence. */
export type Reading<T> =
  | { readonly state: "recorded"; readonly value: T; readonly via: KnowledgeSource }
  | { readonly state: "unmeasured"; readonly why: AbsenceReason };

export function recorded<T>(value: T, via: KnowledgeSource = "own"): Reading<T> {
  return { state: "recorded", value, via };
}
export function unmeasured(why: AbsenceReason): Reading<never> {
  return { state: "unmeasured", why };
}

/** Every layer a structure can hold or lack. */
export const KNOWLEDGE_LAYERS = {
  descriptions: "anatomical and functional descriptions",
  connectome: "the connectome of record",
  quantitative: "the quantitative profile",
  qualitative: "the qualitative profile",
  corpus: "the literature ledger",
  modality: "modality profiles",
  instruments: "graded instruments",
  sockets: "connections of record",
  geometry: "geometry assets",
} as const;
export type KnowledgeLayer = keyof typeof KNOWLEDGE_LAYERS;

// ── what is known ──

export interface StructureKnowledge {
  readonly descriptions: Reading<DescriptionSet>;
  readonly connectome: Reading<Connectome>;
  readonly quantitative: Reading<QuantitativeProfile>;
  readonly qualitative: Reading<QualitativeProfile>;
  readonly corpus: Reading<CorpusRow>;
  readonly modality: Reading<readonly ModalityProfile[]>;
}

/**
 * One receptor density of record, as the quantitative layer holds it. The
 * receptor stays an open string until receptor rows arrive from a source of
 * record: a closed vocabulary is derived from held data, never from memory.
 */
export interface ReceptorDensity {
  readonly receptor: string;
  readonly density: QuantitativeValue;
}

// ── part–whole ──

/** A container that is not a structure class (a system, a group of record), or one that is. */
export interface ContainerRef {
  readonly id: string;
  readonly name: string;
  readonly kind: RegistryKind;
  readonly relation: "part_of" | "member_of";
  /** The container itself when it is a structure of this brain; otherwise undefined. */
  readonly structure: NeuralStructure | undefined;
}

// ── instruments ──

/** One graded instrument × structure pair: the efficacy matrix, typed to objects. */
export interface InstrumentAction {
  readonly instrument: Instrument;
  readonly target: NeuralStructure;
  readonly role: EfficacyRole;
  readonly tier: RoleTier;
  readonly credibility: CredibilityTier;
  readonly via: CorrelateVia;
  readonly observedEffect: string;
  /** The authored correlate row this action restates. */
  readonly correlate: NeuralCorrelate;
}

/** Everything that touches a structure, both graded and merely listed. */
export interface StructureInstruments {
  /** The graded instrument × structure pairs. */
  readonly actions: readonly InstrumentAction[];
  readonly assessors: readonly Instrument[];
  readonly stimulators: readonly Instrument[];
  readonly inhibitors: readonly Instrument[];
  /** Instruments that list the structure as engaged without a graded role for it. */
  readonly engages: readonly Instrument[];
}

// ── connectivity ──

/**
 * A typed, directed connection between two structures. It restates a
 * connection of record — evidence modality and citations included — and adds
 * nothing: transmitter, sign, conduction delay, weight and plasticity stay
 * absent until a source of record holds them.
 */
export interface SynapticSocket {
  readonly from: NeuralStructure;
  readonly to: NeuralStructure;
  readonly evidence: AssembledEdge;
}

export interface StructureSockets {
  /** Connections this structure (or, by the level rule, its concept or sides) sends. */
  readonly efferents: readonly SynapticSocket[];
  /** Connections it receives. */
  readonly afferents: readonly SynapticSocket[];
}

// ── computation ──

/** Named signal vectors carried on sockets: a channel name → its values. */
export type SignalMap = Readonly<Record<string, Float64Array>>;

/**
 * A structure's computation. Two pure functions and no `this`: `init` makes
 * the state, `step` turns (incoming signals, state, dt) into (outgoing
 * signals, new state). Nothing is stored on the structure object, so one brain
 * definition can run many simulations side by side.
 */
export interface Transduction<S = unknown> {
  /** The canonical id of the structure this computation belongs to. */
  readonly structure: string;
  /** Names of the incoming channels it reads. */
  readonly incoming: readonly string[];
  /** Names of the outgoing channels it drives. */
  readonly outgoing: readonly string[];
  init(): S;
  step(incoming: SignalMap, state: S, dt: number): { readonly outgoing: SignalMap; readonly state: S };
}

// ── words → the one entity ──

export const RESOLUTION_WAYS = {
  "canonical-id": "the registry's canonical id, given exactly",
  "canonical-name": "the registry's canonical name, matched on its normalized form",
  name: "an alias, variant, abbreviation or code of the entity",
  address: "a MindLink address of record (a region-row code or a Mai abbreviation)",
} as const;
export type ResolutionWay = keyof typeof RESOLUTION_WAYS;

export type Resolution =
  | { readonly state: "resolved"; readonly structure: NeuralStructure; readonly via: ResolutionWay }
  | { readonly state: "ambiguous"; readonly mention: string; readonly candidates: readonly NeuralStructure[] }
  | { readonly state: "unknown"; readonly mention: string };

/** One structure named in a piece of prose. */
export interface Mention {
  /** Character offsets into the original text. */
  readonly start: number;
  readonly end: number;
  readonly text: string;
  readonly resolution: Resolution;
}

// ── the graph behind the interface (an internal seam, not the interface) ──

export interface StructureGraph {
  /** Every structure singleton, in canonical-id order. */
  readonly structures: readonly NeuralStructure[];
  /** The whole brain: the registry's `brain` root. */
  readonly brain: NeuralStructure;
  /** Every instrument of record, in canonical-id order. */
  readonly instruments: readonly Instrument[];
  /**
   * One structure by any name, canonical id, `<space>:<id>` address, or by an
   * instance of its generated class (a fresh `new` resolves to its singleton).
   * Throws on ambiguity or absence.
   */
  structure(x: NeuralStructure | string): NeuralStructure;
  /** The same lookup without throwing: an agent reads the state. */
  resolve(x: string): Resolution;
  /** Every structure named in prose, longest match first. */
  mentionsIn(text: string): readonly Mention[];
  byCanonical(canonicalId: string): NeuralStructure | undefined;
  at(address: RegistryAddress): NeuralStructure | undefined;

  // per-structure reads, keyed by the asking structure
  canonicalIdOf(s: NeuralStructure): string;
  registryOf(s: NeuralStructure): RegistryEntityRecord;
  namesOf(s: NeuralStructure): readonly RegistryName[];
  partOf(s: NeuralStructure): NeuralStructure | undefined;
  containersOf(s: NeuralStructure): readonly ContainerRef[];
  conceptOf(s: NeuralStructure): NeuralStructure | undefined;
  instancesOf(s: NeuralStructure): readonly NeuralStructure[];
  subpartsOf(s: NeuralStructure): readonly NeuralStructure[];
  knowledgeOf(s: NeuralStructure): StructureKnowledge;
  unmeasuredOf(s: NeuralStructure): readonly KnowledgeLayer[];
  instrumentsOf(s: NeuralStructure): StructureInstruments;
  socketsOf(s: NeuralStructure): StructureSockets;
  geometryOf(s: NeuralStructure): readonly GeometryBinding[];
  transductionOf(s: NeuralStructure): Transduction | undefined;
}
