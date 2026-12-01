// packages/mindlink/core/mod.ts — MindLink · the class spine.
//
// DESIGN LAW (CEO rulings 2026-10-02 → 2026-10-06): every brain entity is a
// CLASS, and there is ONE species: the part of the brain.
//   • Single spine: BrainEntity → NeuralStructure → BrainPartClass → every
//     concrete class. NeuralStructure (2026-11-25) is the deep read surface
//     every structure inherits — one typed object per brain thing, with its
//     part–whole place, instruments, connections and knowledge read through
//     the structure itself (core/NeuralStructure.ts).
//     There are no "region classes" and "structure classes" as kinds — the
//     120 lateralized rows and the 919 index entries are the SAME species at
//     two resolutions (anchored rows carry side/lobe/coordinates; index
//     entries carry their category), exactly as in shared/models.
//   • Multiple classification (lobe + system + network + group at once) is
//     expressed the TypeScript way: classification INTERFACES implemented by
//     the concrete classes + the Taxonomy registry as the runtime graph.
//   • Lateralization: a named part is ONE class exposing `left` / `right` /
//     `midline` handles — side-agnostic class, one singleton per side with
//     its own verified coordinates.
//   • Generated code law (§11.7): the part classes are GENERATED from the
//     data of record — never hand-edited.

// BrainEntity lives in its own leaf file so that NeuralStructure can extend it
// without a module cycle (the generated files import this file). Re-exported
// here unchanged, so every existing import keeps working.
import { BrainEntity } from "./entity.ts";
import { NeuralStructure } from "./NeuralStructure.ts";

export { BrainEntity };

export type Side = "L" | "R" | "M";

export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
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

/** THE base class of every part of the brain — the 919 index entries and the
    120 anchored (lateralized-row) parts alike. Anchored fields (side, lobe,
    coordinates) exist only on anchored parts; `anchored()` narrows at runtime,
    `axes()` returns undefined when the part carries no coordinates.
 *
 * It extends NeuralStructure, so every one of the 1,029 generated classes —
 * and every registry structure — reads deep once buildMindLink() has run. */
export abstract class BrainPartClass extends NeuralStructure {
  override readonly kind: string = "part";
  abstract readonly abbr: string;
  abstract readonly category: string;
  abstract readonly pages: string;
  readonly desc: string = "";
  // — anchored-part fields (set by the anchored concrete classes) —
  readonly side?: Side;
  readonly lobe?: LobeRef;
  readonly pos?: Vec3;
  readonly mni?: Vec3;
  /** Brodmann Area code when the part is cytoarchitectonically mapped
      (attribute of the part — never part of its class identity). */
  readonly brodmannArea?: string;

  /** True when this part instance carries its coordinates of record. */
  get anchored(): boolean {
    return this.mni !== undefined && this.pos !== undefined && this.side !== undefined;
  }

  axes(): AxisPosition | undefined {
    if (this.mni === undefined) return undefined;
    return {
      lateral: this.mni.x < 0 ? "left" : this.mni.x > 0 ? "right" : "midline",
      vertical: this.mni.y >= 0 ? "superior" : "inferior",
      frontBack: this.mni.z >= 0 ? "anterior" : "posterior",
    };
  }
}

export interface AxisPosition {
  readonly lateral: "left" | "right" | "midline";
  readonly vertical: "superior" | "inferior";
  readonly frontBack: "anterior" | "posterior";
}

/** A class that extends BrainPartClass — a part TYPE (the CEO law: parts are
    classes; systems and networks hold the classes themselves). */
export type PartClassType = new (...args: never[]) => BrainPartClass;

// ── The knowledge registry: knowledge bound to ENTITIES, not strings ──
// (the DDD law: knowledge hangs off the domain object). The knowledge layer
// populates; any consumer reads through the domain object itself.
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
  abstract readonly members: readonly PartClassType[];
}

/** Base class for cognitive networks (DMN, CEN, Salience, …). */
export abstract class CognitiveNetwork extends BrainEntity {
  override readonly kind = "network";
  abstract readonly cite: string;
  abstract readonly members: readonly PartClassType[];
}
