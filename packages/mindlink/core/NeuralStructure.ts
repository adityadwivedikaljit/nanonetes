// packages/mindlink/core/NeuralStructure.ts — THE DEEP STRUCTURE MODULE.
//
// THE ONE-ENTITY LAW (CEO order 2026-11-25): a brain structure is ONE object.
// The object the region rows call `hi-l`, the Mai index calls `hi` and Memory 1
// calls `hippocampus-left` is the same object the instruments grade, the
// connectome wires and the geometry is bound to. Everything known about it —
// its canonical id, its part–whole place, its geometry, its instruments, its
// connections, its authored knowledge, its computation — is read through the
// structure itself. No caller has to know which of seven lookups to call, that
// ids alias, or that a right row is served by its left twin.
//
// HOW IT IS DEEP: this file holds the interface. The implementation is the
// structure graph (core/graph.ts), which the composition root
// (buildMindLink(), core/aggregate.ts) builds once and installs here LAST — a
// build that throws installs nothing, so a half-built brain is never readable
// (the charter's no-import-order-side-effects law).
//
// This file imports nothing at runtime except the class spine: all 1,029
// generated classes extend it, so it cannot import them. Every read resolves
// by the asking object, which is why even a fresh `new SomeStructure()` reads
// deep once the brain is built.

import type {
  ContainerRef,
  KnowledgeLayer,
  Reading,
  ReceptorDensity,
  SignalMap,
  StructureGraph,
  StructureInstruments,
  StructureKnowledge,
  StructureSockets,
  Transduction,
} from "./structure.ts";
import { BrainEntity } from "./entity.ts";
import type {
  GeometryBinding,
  RegistryAddress,
  RegistryEntityRecord,
  RegistryName,
} from "./registry.ts";

// ── errors: explicit, never a silent fallback ──

export class MindLinkError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

/** A deep read before the brain is built. Call buildMindLink() first. */
export class MindLinkNotBuiltError extends MindLinkError {}
/** The brain could not be assembled: an invariant of record was violated. */
export class MindLinkBuildError extends MindLinkError {}
/** No structure of record answers to what was asked. */
export class UnknownStructureError extends MindLinkError {
  constructor(readonly mention: string) {
    super(`no structure of record answers to "${mention}"`);
  }
}
/** More than one structure answers: the caller must choose. */
export class AmbiguousNameError extends MindLinkError {
  constructor(
    readonly mention: string,
    readonly candidates: readonly string[],
  ) {
    super(`"${mention}" names ${candidates.length} structures: ${candidates.join(", ")}`);
  }
}
/** The structure has no computation of record. */
export class UnmodelledError extends MindLinkError {
  constructor(readonly structure: string, detail = "no computation is authored for it") {
    super(`${structure} cannot transduce: ${detail}`);
  }
}

// ── the slot the composition root fills ──

let installed: StructureGraph | undefined;

/** Called once by buildMindLink(), after the whole graph validates. */
export function installStructureGraph(graph: StructureGraph): void {
  installed = graph;
}

function graphFor(id: string): StructureGraph {
  if (!installed) {
    throw new MindLinkNotBuiltError(`"${id}" cannot be read before buildMindLink() has completed`);
  }
  return installed;
}

/**
 * THE base of every brain structure — region rows, Mai-index structures and
 * registry structures alike. Small to read, deep behind: one object answers
 * identity, part–whole place, instruments, connections, geometry, knowledge
 * and computation.
 */
export abstract class NeuralStructure extends BrainEntity {
  // ── identity: one object, one canonical id ──

  /** The registry's canonical id — the slug Memory 1, Memory 2 and the instruments use. */
  get canonicalId(): string {
    return graphFor(this.id).canonicalIdOf(this);
  }
  /** The registry's record of this structure: kind, side, status, names, caveat. */
  get registry(): RegistryEntityRecord {
    return graphFor(this.id).registryOf(this);
  }
  /** Every name a vocabulary or component uses for this structure. */
  get names(): readonly RegistryName[] {
    return graphFor(this.id).namesOf(this);
  }

  // ── part–whole: whose part it is, and who all are its parts ──

  /** For a side: the concept it is a side of. Undefined for a concept or a part. */
  get concept(): NeuralStructure | undefined {
    return graphFor(this.id).conceptOf(this);
  }
  /** The structure this one is inside. A side sits where its concept sits. */
  get partOf(): NeuralStructure | undefined {
    return graphFor(this.id).partOf(this);
  }
  /** Every container this structure belongs to, including systems and groups of record. */
  get containers(): readonly ContainerRef[] {
    return graphFor(this.id).containersOf(this);
  }
  /** The sides of this concept that a component actually holds. Never invented. */
  get instances(): readonly NeuralStructure[] {
    return graphFor(this.id).instancesOf(this);
  }
  /** The structures directly inside this one. A side lists its concept's parts. */
  get subparts(): readonly NeuralStructure[] {
    return graphFor(this.id).subpartsOf(this);
  }
  /** This structure, its parent, its parent's parent, … up to the brain. */
  ancestors(): readonly NeuralStructure[] {
    const out: NeuralStructure[] = [];
    const seen = new Set<NeuralStructure>([this]);
    let current = this.partOf;
    while (current && !seen.has(current)) {
      out.push(current);
      seen.add(current);
      current = current.partOf;
    }
    return out;
  }
  /** Every structure inside this one, at any depth, depth-first. */
  descendants(): readonly NeuralStructure[] {
    const out: NeuralStructure[] = [];
    const walk = (s: NeuralStructure): void => {
      for (const part of s.subparts) {
        if (out.includes(part)) continue;
        out.push(part);
        walk(part);
      }
    };
    walk(this);
    return out;
  }

  // ── what touches it ──

  /** Everything that assesses, stimulates or inhibits this structure. */
  get instruments(): StructureInstruments {
    return graphFor(this.id).instrumentsOf(this);
  }
  /** The connections of record this structure sends and receives. */
  get sockets(): StructureSockets {
    return graphFor(this.id).socketsOf(this);
  }
  /** The 3D anatomy assets bound to this structure, each with how surely it depicts it. */
  get geometry(): readonly GeometryBinding[] {
    return graphFor(this.id).geometryOf(this);
  }

  // ── what is known ──

  /** The authored knowledge layers. Each states what it holds, or why it holds nothing. */
  get knowledge(): StructureKnowledge {
    return graphFor(this.id).knowledgeOf(this);
  }
  /** The layers this structure holds nothing for — an explicit worklist. */
  get unmeasured(): readonly KnowledgeLayer[] {
    return graphFor(this.id).unmeasuredOf(this);
  }
  /** Receptor densities of record, read off the quantitative profile. */
  get receptors(): Reading<readonly ReceptorDensity[]> {
    const q = this.knowledge.quantitative;
    if (q.state === "unmeasured") return q;
    const densities = q.value.neurochemistry?.receptorDensities ?? [];
    return densities.length ? { state: "recorded", value: densities, via: q.via } : { state: "unmeasured", why: "not-authored" };
  }

  // ── computation ──

  /** This structure's computation, when one is authored. */
  get transduction(): Transduction | undefined {
    return graphFor(this.id).transductionOf(this);
  }
  /** Run one integration step of this structure's computation. Pure: state goes in, state comes out. */
  transduce<S>(incoming: SignalMap, state: S, dt: number): { readonly outgoing: SignalMap; readonly state: S } {
    const t = this.transduction;
    if (!t) throw new UnmodelledError(this.canonicalId);
    return (t as Transduction<S>).step(incoming, state, dt);
  }

  /** The address of the generated class this structure is. */
  get address(): RegistryAddress | undefined {
    const a = this.registry.address;
    return a === null ? undefined : a;
  }
}
