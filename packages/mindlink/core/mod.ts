// packages/mindlink/core.ts — MindLink v0.1 · the class spine (phase 1).
//
// DESIGN LAW (CEO ruling 2026-10-02): every brain entity is a CLASS.
//   • The structural spine is single-inheritance:
//       BrainEntity → BrainRegionClass / BrainStructureClass → concrete classes.
//   • Multiple classification (lobe + system + network + group at once) is
//     expressed the TypeScript way: classification INTERFACES implemented by
//     the concrete classes + the Taxonomy registry as the runtime graph.
//     (Dart analogy: `class BA41 extends Cortex implements AuditorySystem` —
//      same shape here.)
//   • Lateralization: a named region is ONE class exposing `left` / `right` /
//     `midline` singletons — the class is side-agnostic, each side is a
//     singleton instance with its own verified coordinates.
//   • Generated code law (§11.7): the 109 region classes and 919 structure
//     classes are GENERATED from the data of record by
//     scripts/gen-mindlink-classes.ts — never hand-edited.

export type Side = "L" | "R" | "M";

export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/** Every object in the brain ontology descends from this class. */
export abstract class BrainEntity {
  abstract readonly id: string;
  abstract readonly name: string;
  /** Discriminant — subclasses override ("region" | "structure" | "system" | "network" | "lobe"). */
  readonly kind: string = "entity";

  eq(other: BrainEntity): boolean {
    return this.id === other.id;
  }
}

/** Classification interfaces — the multi-enum facets, compile-time. */
export interface LobeMember {
  readonly lobe: LobeRef;
}
export interface SystemMember {
  readonly systems: readonly FunctionalSystem[];
}
export interface NetworkMember {
  readonly networks: readonly CognitiveNetwork[];
}
export interface Lateralized {
  readonly side: Side;
}

/** A lobe reference — the Lobe classes implement this. */
export interface LobeRef {
  readonly key: string;
  readonly label: string;
  readonly color: string;
}

/** Base class for the 919 Mai-index structures — the anatomical base of the
    whole taxonomy (the CEO law: a region IS a structure). */
export abstract class BrainStructureClass extends BrainEntity {
  override readonly kind: string = "structure";
  abstract readonly abbr: string;
  abstract readonly category: string;
  abstract readonly pages: string;
}

/** Base class for every region — a structure with lateralized anatomical
    facets (the taxonomy law: one hierarchy, regions ARE structures). */
export abstract class BrainRegionClass extends BrainStructureClass {
  override readonly kind = "region";
  abstract readonly side: Side;
  abstract readonly lobe: LobeRef;
  abstract readonly mni: Vec3;
  abstract readonly pos: Vec3;
  readonly desc: string = "";
  /** Brodmann Area code when the region is cytoarchitectonically mapped
      (attribute of the region — never part of its class identity). */
  readonly brodmannArea?: string;
  axes(): AxisPosition {
    return {
      lateral: this.mni.x < 0 ? "left" : this.mni.x > 0 ? "right" : "midline",
      vertical: this.mni.y >= 0 ? "superior" : "inferior",
      frontBack: this.mni.z >= 0 ? "anterior" : "posterior",
    };
  }
}

/** A lateralized instance of a named region — one per existing side. */
export interface RegionInstance {
  readonly id: string;
  readonly name: string;
  readonly side: Side;
  readonly pos: Vec3;
  readonly mni: Vec3;
}

export interface AxisPosition {
  readonly lateral: "left" | "right" | "midline";
  readonly vertical: "superior" | "inferior";
  readonly frontBack: "anterior" | "posterior";
}

/** A class that extends BrainRegionClass — a region TYPE (the CEO law:
    regions are classes; systems and networks hold the classes themselves). */
export type RegionClassType = new (...args: never[]) => BrainRegionClass;

/** A class that extends BrainStructureClass — a structure TYPE. */
export type StructureClassType = new (...args: never[]) => BrainStructureClass;

// ── The knowledge registry: descriptions bound to ENTITIES, not strings ──
// (the DDD law: knowledge hangs off the domain object). The knowledge layer
// populates; any consumer reads through the entity itself.
const knowledge = new WeakMap<object, unknown>();

/** Bind a knowledge record to a domain object — an entity instance or the
    entity's CLASS itself (classes are first-class domain objects here). */
export function bindKnowledge<K>(domainObject: object, record: K): void {
  knowledge.set(domainObject, record);
}

/** Read a domain object's bound knowledge record, if authored. */
export function knowledgeOf<K>(domainObject: object): K | undefined {
  return knowledge.get(domainObject) as K | undefined;
}

/** Base class for curated functional systems (sensory/motor anatomy). */
export abstract class FunctionalSystem extends BrainEntity {
  override readonly kind = "system";
  abstract readonly cite: string;
  abstract readonly members: readonly RegionClassType[];
}

/** Base class for cognitive networks (DMN, CEN, Salience, …). */
export abstract class CognitiveNetwork extends BrainEntity {
  override readonly kind = "network";
  abstract readonly cite: string;
  abstract readonly members: readonly RegionClassType[];
}
