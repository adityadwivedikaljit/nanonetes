// packages/mindlink/core/entity.ts — the root of the brain ontology's class spine.
//
// It lives in this leaf file (2026-11-25) so that NeuralStructure — which every
// generated class extends — can extend it without a module cycle: the generated
// files import core/mod.ts, and core/mod.ts imports NeuralStructure.
/** Every object in the brain ontology descends from this class. */
export abstract class BrainEntity {
  abstract readonly id: string;
  abstract readonly name: string;
  /** Discriminant — subclasses override ("part" | "system" | "network" | "lobe"). */
  readonly kind: string = "entity";

  eq(other: BrainEntity): boolean {
    return this.id === other.id;
  }
}
