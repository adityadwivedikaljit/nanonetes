// packages/mindlink/core/registry.ts — the canonical identity vocabulary.
//
// THE IDENTITY LAW (knowledge/docs/identity-law.md, in force 2026-11-25): one
// thing, one ID. The registry of record lives in Memory 1
// (resources/rag/brain_facts.db, tables registry_*, built by
// `npm run registry:build` in knowledge/). It binds every id the components
// use — Mai abbreviations, region-row codes, mesh files, instrument keys — to
// one canonical id per brain thing.
//
// This file is the typed bottom of that law inside MindLink: the closed maps
// below are the only words the generated projection (registry.generated.ts)
// may speak. Nothing here imports regions, structures or knowledge — core is
// the bottom of the module cycle (a base class cannot import what extends it).

// ── closed vocabularies (the vocabulary law: const-map + derived union + guard) ──

export const REGISTRY_KINDS = {
  STRUCTURE: "a named anatomical structure, neither side (hippocampus, dentate gyrus)",
  INSTANCE: "one side of a paired thing, or the single midline thing (hippocampus-left)",
  SYSTEM: "a functional system (limbic system, basal ganglia)",
  NETWORK: "a cognitive network (default mode, frontoparietal control, salience)",
  TERRITORY: "a group of record: a bilateral pair or a lobe family",
  INSTRUMENT: "anything that assesses, stimulates or inhibits a structure",
  CONSTRUCT: "a psychological or clinical construct",
  CELL_TYPE: "a cell type",
} as const;
export type RegistryKind = keyof typeof REGISTRY_KINDS;
export const REGISTRY_KIND_VALUES: readonly RegistryKind[] = Object.keys(REGISTRY_KINDS) as readonly RegistryKind[];
export function isRegistryKind(x: unknown): x is RegistryKind {
  return typeof x === "string" && x in REGISTRY_KINDS;
}

export const LATERALITY = {
  PAIRED: "exists on both sides; one instance per side that a component actually holds",
  LEFT: "the left instance of a paired thing",
  RIGHT: "the right instance of a paired thing",
  MIDLINE: "a single midline thing",
  NOT_APPLICABLE: "no side is modelled by any component (the identity law: an instance is never invented)",
} as const;
export type Laterality = keyof typeof LATERALITY;
export const LATERALITY_VALUES: readonly Laterality[] = Object.keys(LATERALITY) as readonly Laterality[];
export function isLaterality(x: unknown): x is Laterality {
  return typeof x === "string" && x in LATERALITY;
}

export const ENTITY_STATUS = {
  ALIGNED: "held identically by at least two components",
  SINGLE_SOURCE: "held by one component only — true as far as that source goes",
} as const;
export type EntityStatus = keyof typeof ENTITY_STATUS;

export const PARENT_RELATIONS = {
  "part_of": "it is inside the parent and smaller",
  "instance_of": "it is one side (or the midline single) of the parent concept",
} as const;
export type ParentRelation = keyof typeof PARENT_RELATIONS;

export const BINDING_PREDICATE = {
  exact: "same thing, same level",
  close: "same thing, different granularity or wording",
  broader: "the component record is broader than the entity",
  narrower: "the component record is narrower than the entity",
  related: "shares territory or meaning; not the same thing",
} as const;
export type BindingPredicate = keyof typeof BINDING_PREDICATE;

export const REGISTRY_NAME_TYPES = {
  canonical: "the registry's own name for the entity",
  variant: "a spelling a component uses for the same thing",
  alias: "another name for the whole thing",
  abbreviation: "an atlas or vocabulary abbreviation (never an id)",
  code: "a component's code for the thing (a BA code, a region code) — an attribute, never an identity",
  class: "the name of a generated TypeScript class",
  label: "the display label a component shows",
} as const;
export type RegistryNameType = keyof typeof REGISTRY_NAME_TYPES;

export const GEOMETRY_KINDS = {
  "surface-mesh": "a .glb boundary mesh: the structure's curved surface",
  "part-mesh": "a .glb mesh of a finer sub-part",
  "solid": "a voxel solid (.bin) and its descriptor (.solid.json)",
  "voxel-mask": "a compressed voxel mask (.json.gz)",
  "mesh-source": "the raw mesh a volume mesh was built from (.bin)",
  "model": "a part inside a whole-brain model (.glb label)",
  "point-label": "an atlas label index: a point, no volume",
} as const;
export type GeometryKind = keyof typeof GEOMETRY_KINDS;

export const INSTRUMENT_TARGET_ROLES = {
  "class-region": "listed on the instrument's generated class",
  correlate: "a graded correlate row (stimulator / assessor / inhibitor)",
  engaged: "listed as engaged by the instrument, with no graded role",
  territory: "a territory (group of record) the instrument touches",
} as const;
export type InstrumentTargetRole = keyof typeof INSTRUMENT_TARGET_ROLES;

export const ADDRESS_SPACES = {
  region: "a lateralized region row of record (regions/generated.ts)",
  structure: "a Mai index structure (structures.generated.ts)",
} as const;
export type AddressSpace = keyof typeof ADDRESS_SPACES;

/**
 * Where an entity's generated class lives. The two spaces can share a string —
 * `ppo-l` is both the region row "planum polare, left" and the Mai index entry
 * "planum polare, lateral part" — so an address is always a space AND an id.
 */
export interface RegistryAddress {
  readonly space: AddressSpace;
  readonly id: string;
}

/** The map key of an address: `<space>:<id>`. */
export function addressKey(a: RegistryAddress): string {
  return `${a.space}:${a.id}`;
}

// ── the generated projection's record shapes ──

/** One name a vocabulary or component uses for an entity. */
export interface RegistryName {
  readonly text: string;
  /** The registry's normalized form of the name — what a mention is matched against. */
  readonly norm: string;
  readonly type: RegistryNameType;
  /** The vocabulary the name comes from (registry, mai_index, viewer.regions, …). */
  readonly scheme: string;
}

/** The registry's primary container for an entity. */
export interface RegistryParent {
  readonly id: string;
  readonly kind: RegistryKind;
  readonly relation: ParentRelation;
}

/** One geometry asset bound to an entity, and how surely it depicts it. */
export interface GeometryBinding {
  readonly kind: GeometryKind;
  /** Path under public/assets/brain/, or an atlas label index for point-label. */
  readonly asset: string;
  /** Approximate geometry is never exact (the identity law §4). */
  readonly predicate: BindingPredicate;
}

/** A structure, instance or container exactly as the registry of record holds it. */
export interface RegistryEntityRecord {
  /** The canonical id — the same slug Memory 1, Memory 2 and the instruments use. */
  readonly id: string;
  readonly name: string;
  readonly kind: RegistryKind;
  readonly laterality: Laterality;
  readonly status: EntityStatus;
  /** The registry's own caveat, verbatim; empty when it has none. */
  readonly note: string;
  readonly parent: RegistryParent | null;
  /** Every container this entity is part of, primary first. Empty for a root. */
  readonly partOf: readonly string[];
  /** Every group of record (territory) this entity is a member of. */
  readonly memberOf: readonly string[];
  /** The side instances of a concept, in registry order. */
  readonly instances: readonly string[];
  /**
   * The MindLink address of record: where this entity's generated class lives.
   * null when the class is generated in structures.registered.generated.ts,
   * where the address IS the canonical id.
   */
  readonly address: RegistryAddress | null;
  /** Other addresses components use for this entity, as `<space>:<id>` keys. */
  readonly alsoKnownAs: readonly string[];
  readonly names: readonly RegistryName[];
}

/** One instrument × entity row, as the registry holds it. */
export interface RegistryInstrumentTarget {
  readonly entity: string;
  readonly role: InstrumentTargetRole;
}

export interface RegistryInstrumentRecord {
  readonly id: string;
  readonly name: string;
  /** The key the correlate matrix and the battery use (null when none is bound). */
  readonly key: string | null;
  /** The generated Modulator class bound to this instrument, if any. */
  readonly modulatorClass: string | null;
  readonly targets: readonly RegistryInstrumentTarget[];
}
