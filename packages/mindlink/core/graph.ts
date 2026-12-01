// packages/mindlink/core/graph.ts — the structure graph: the implementation
// behind the deep structure module (core/NeuralStructure.ts).
//
// One pass assembles the whole brain as objects: every generated class is
// instantiated exactly once, bound to its registry entity (its canonical id),
// placed in the part–whole graph, joined to its instruments in both
// directions, to its connections of record, its geometry, its knowledge layers
// and its computation. The structure object reads it through the interface in
// NeuralStructure.ts; nothing here belongs to that interface — the graph is an
// internal seam, and a plain value, so a test can build and inspect one
// without touching the default binding.
//
// LAWS ENFORCED AT BUILD (each throws; a half-built brain is never readable):
//   • NO ORPHAN   — every MindLink class binds to exactly one registry entity.
//   • ONE OWNER   — every registry structure names exactly one MindLink class.
//   • NO DEAD END — every correlate target and connectome endpoint is a structure.
//   • THE LEVEL RULE — an instance may read its concept's rows and a concept
//     its held instances' rows (when the recorded ones agree); nothing ever
//     rolls from a part up to its whole.

import type { Modulator } from "../instruments/Modulator.ts";
import * as ModulatorClasses from "../instruments/index.ts";
import type { EfficacyRole } from "../knowledge/correlates.ts";
import { matrixCorrelates } from "../knowledge/correlates.authored.ts";
import {
  authoredConnectomes,
  brainConnectome,
  connectomeFor,
} from "../knowledge/connectome/registry.ts";
import { authoredCorpusIds, corpusFor } from "../knowledge/corpus.authored.ts";
import type { DescriptionSet } from "../knowledge/descriptions.ts";
import { MINDLINK_BATTERY } from "../knowledge/instruments.ts";
import {
  authoredModalityTargets,
  modalityProfilesFor,
} from "../knowledge/modality.authored.ts";
import {
  authoredQualitativeIds,
  qualitativeFor,
} from "../knowledge/qualitative.authored.ts";
import { authoredQuantIds, quantitativeFor } from "../knowledge/quantitative.authored.ts";
import { structureDescriptionFor } from "../knowledge/structures.ts";
import { transductions } from "../knowledge/transduction/index.ts";
import { REGION_INSTANCES, ROW_ALIASES } from "../regions/generated.ts";
import { authoredRecords, recordFor } from "../regions/registry.ts";
import { REGISTERED_STRUCTURE_CLASSES } from "../structures.registered.generated.ts";
import { Instrument } from "./instrument.ts";
import type { PartClassType } from "./mod.ts";
import {
  AmbiguousNameError,
  MindLinkBuildError,
  type NeuralStructure,
  UnknownStructureError,
} from "./NeuralStructure.ts";
import {
  ADDRESS_TO_CANONICAL,
  REGISTRY_ENTITIES,
  REGISTRY_GEOMETRY,
  REGISTRY_INSTRUMENTS,
} from "./registry.generated.ts";
import {
  addressKey,
  type GeometryBinding,
  type RegistryAddress,
  type RegistryEntityRecord,
  type RegistryName,
} from "./registry.ts";
import type {
  ContainerRef,
  InstrumentAction,
  KnowledgeLayer,
  Mention,
  Reading,
  Resolution,
  ResolutionWay,
  StructureGraph,
  StructureInstruments,
  StructureKnowledge,
  StructureSockets,
  SynapticSocket,
} from "./structure.ts";
import { STRUCTURES_BY_ID } from "./universe.ts";

/** One structure of the brain: its singleton, where its class lives, and its graph place. */
interface Entry {
  readonly structure: NeuralStructure;
  /** `region:<id>`, `structure:<id>` or `registered:<id>`: where the generated class lives. */
  readonly address: string;
  record: RegistryEntityRecord | undefined;
  canonicalId: string;
  /** The structure this one is inside (a side sits where its concept sits). */
  parent: Entry | undefined;
  /** The concept this structure is a side of. */
  concept: Entry | undefined;
  instances: Entry[];
  subparts: Entry[];
}
type Bound = Entry & { record: RegistryEntityRecord };

const isStructure = (r: RegistryEntityRecord): boolean =>
  r.kind === "STRUCTURE" || r.kind === "INSTANCE";
const norm = (x: string): string =>
  x.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim();
function push<K, V>(map: Map<K, V[]>, key: K, value: V): void {
  const list = map.get(key);
  if (list) list.push(value);
  else map.set(key, [value]);
}
/** Memoise a per-structure read: the graph never changes after it is built. */
function memo<A extends Entry, R>(f: (e: A) => R): (e: A) => R {
  const cache = new Map<Entry, R>();
  return (e) => {
    let value = cache.get(e);
    if (value === undefined) {
      value = f(e);
      cache.set(e, value);
    }
    return value;
  };
}
const ADDRESS_KEY = /^(region|structure):(.+)$/;
/** A name shorter than this is not scanned for in prose: "s" or "hi" would match ordinary words. */
const MIN_PROSE_NAME = 3;
const MAX_PHRASE_WORDS = 8;

export function buildStructureGraph(): StructureGraph {
  // ── 1. one singleton per generated class ──
  const entries: Entry[] = [];
  const byInstance = new Map<NeuralStructure, Entry>();
  const byConstructor = new Map<unknown, Entry>();
  const byAddress = new Map<string, Entry>();
  const admit = (structure: NeuralStructure, address: string): void => {
    if (byConstructor.has(structure.constructor)) {
      throw new MindLinkBuildError(`class ${structure.constructor.name} is admitted twice`);
    }
    const entry: Entry = {
      structure,
      address,
      record: undefined,
      canonicalId: "",
      parent: undefined,
      concept: undefined,
      instances: [],
      subparts: [],
    };
    entries.push(entry);
    byInstance.set(structure, entry);
    byConstructor.set(structure.constructor, entry);
    byAddress.set(address, entry);
  };
  // 120 rows of record, 110 singletons: the ten merged Brodmann rows ARE their
  // standard entity's object (ba44-l is ifgop-l), so each distinct object is
  // admitted once and the merged code survives as a row alias.
  for (const row of new Set(REGION_INSTANCES)) admit(row, `region:${row.id}`);
  for (const C of STRUCTURES_BY_ID.values()) {
    const structure = new C();
    admit(structure, `structure:${structure.id}`);
  }
  for (const C of REGISTERED_STRUCTURE_CLASSES) {
    const structure = new C();
    admit(structure, `registered:${structure.id}`);
  }

  // ── 2. bind every singleton to its registry entity ──
  const byCanonical = new Map<string, Entry>();
  for (const record of Object.values(REGISTRY_ENTITIES)) {
    if (!isStructure(record)) continue;
    const key = record.address === null ? `registered:${record.id}` : addressKey(record.address);
    const entry = byAddress.get(key);
    if (!entry) {
      throw new MindLinkBuildError(`registry entity ${record.id} names ${key}, which is not a MindLink class`);
    }
    if (entry.record) {
      throw new MindLinkBuildError(`${key} is claimed by ${entry.record.id} and by ${record.id}`);
    }
    entry.record = record;
    entry.canonicalId = record.id;
    byCanonical.set(record.id, entry);
  }
  // A second exact address of an entity is an ALIAS class: a different
  // generated class for the same thing (the Mai index lists the entorhinal
  // cortex twice, as `ec` and as `ent`). It reads the entity's row; it is not a
  // second object of the brain.
  const aliasOf = new Map<Entry, Entry>();
  for (const entry of entries) {
    if (!entry.record) continue;
    for (const key of entry.record.alsoKnownAs) {
      const alias = byAddress.get(key);
      if (alias && !alias.record && alias !== entry) aliasOf.set(alias, entry);
    }
  }
  const orphans = entries.filter((e) => !e.record && !aliasOf.has(e));
  if (orphans.length) {
    throw new MindLinkBuildError(
      `${orphans.length} MindLink classes bind to no registry entity: ${
        orphans.slice(0, 8).map((e) => e.address).join(", ")
      }`,
    );
  }
  const bound: Bound[] = entries.filter((e) => e.record !== undefined) as Bound[];
  /** An entry or its alias classes → the entry that owns the entity. */
  const ownerOf = (entry: Entry | undefined): Entry | undefined => (entry && (aliasOf.get(entry) ?? entry));
  for (const [key, canonical] of Object.entries(ADDRESS_TO_CANONICAL)) {
    const owner = byAddress.get(key);
    if (!owner || owner.canonicalId !== canonical) {
      throw new MindLinkBuildError(`the identity projection disagrees with the brain at ${key}`);
    }
  }

  // ── 3. the part–whole graph ──
  // A structure can sit in several containers (the hippocampus is in the limbic
  // system and the limbic lobe). Its parent is the first that is a structure;
  // systems and groups stay visible through `containers`.
  const structuralParentOf = (entry: Bound): Entry | undefined => {
    for (const id of entry.record.partOf) {
      const container = byCanonical.get(id);
      if (container?.record && isStructure(container.record)) return container;
    }
    return undefined;
  };
  for (const e of bound) {
    if (e.record.parent?.relation === "instance_of") e.concept = byCanonical.get(e.record.parent.id);
  }
  for (const e of bound) {
    if (e.concept) continue; // a side is an instance of its concept, never a part of it
    const parent = structuralParentOf(e);
    if (parent && parent !== e) {
      e.parent = parent;
      parent.subparts.push(e);
    }
  }
  for (const e of bound) {
    e.instances = e.concept ? [] : e.record.instances.flatMap((id) => byCanonical.get(id) ?? []);
    e.subparts.sort((a, b) => a.canonicalId.localeCompare(b.canonicalId));
  }
  const brain = byCanonical.get("brain");
  if (!brain) throw new MindLinkBuildError("the registry holds no `brain` root");

  const entryOf = (s: NeuralStructure): Bound => {
    const found = byInstance.get(s) ?? byConstructor.get(s.constructor);
    const entry = ownerOf(found);
    if (!entry) throw new MindLinkBuildError(`"${s.id}" is not a structure of this brain`);
    return entry as Bound;
  };
  /** The entries a structure reads through under the level rule: itself, and its concept or its held sides. */
  const familyOf = (e: Entry): Entry[] => (e.concept ? [e, e.concept] : [e, ...e.instances]);
  const containerRef = (id: string, relation: "part_of" | "member_of"): ContainerRef | undefined => {
    const record = REGISTRY_ENTITIES[id];
    return record === undefined
      ? undefined
      : { id, name: record.name, kind: record.kind, relation, structure: byCanonical.get(id)?.structure };
  };

  // ── 4. instruments, both directions ──
  const modulatorOf = (className: string | null): Modulator | undefined => {
    if (className === null) return undefined;
    const exported = (ModulatorClasses as unknown as Readonly<Record<string, unknown>>)[className];
    if (typeof exported !== "function") {
      throw new MindLinkBuildError(
        `registry names modulator class ${className}, which instruments/index.ts does not export`,
      );
    }
    return new (exported as new () => Modulator)();
  };
  const instruments: Instrument[] = [];
  const instrumentByKey = new Map<string, Instrument>();
  for (const record of Object.values(REGISTRY_INSTRUMENTS)) {
    const modulator = modulatorOf(record.modulatorClass);
    // 25 instruments have no viewer key; their generated class carries the key the matrix uses.
    const key = record.key ?? modulator?.id ?? null;
    const battery = key === null ? undefined : MINDLINK_BATTERY.instruments.find((i) => i.id === key);
    const instrument = new Instrument(record.id, record.name, key, battery, modulator);
    instruments.push(instrument);
    if (key !== null) {
      const other = instrumentByKey.get(key);
      if (other) {
        throw new MindLinkBuildError(`instrument key "${key}" is claimed by ${other.id} and by ${record.id}`);
      }
      instrumentByKey.set(key, instrument);
    }
  }
  const entryForAddress = (id: string): Entry | undefined => {
    const aliased = ROW_ALIASES[id] ?? id;
    return ownerOf(
      byAddress.get(`region:${id}`) ?? byAddress.get(`structure:${id}`) ??
        byAddress.get(`region:${aliased}`) ?? byAddress.get(`structure:${aliased}`),
    );
  };
  const actionsOf = new Map<Instrument, InstrumentAction[]>();
  const actionsByTarget = new Map<NeuralStructure, InstrumentAction[]>();
  for (const correlate of matrixCorrelates) {
    const instrument = instrumentByKey.get(correlate.instrument);
    if (!instrument) {
      throw new MindLinkBuildError(`correlate key "${correlate.instrument}" matches no instrument of the registry`);
    }
    const target = entryForAddress(correlate.target);
    if (!target) {
      throw new MindLinkBuildError(`correlate ${correlate.instrument} → ${correlate.target}: the target is not a structure`);
    }
    const action: InstrumentAction = {
      instrument,
      target: target.structure,
      role: correlate.role,
      tier: correlate.tier,
      credibility: correlate.credibility,
      via: correlate.via,
      observedEffect: correlate.observedEffect,
      correlate,
    };
    push(actionsOf, instrument, action);
    push(actionsByTarget, target.structure, action);
  }
  for (const [instrument, actions] of actionsOf) instrument.attach(actions);
  // listed as engaged, with no graded role: the registry's class-region and engaged rows
  const engagesBy = new Map<NeuralStructure, Instrument[]>();
  for (const instrument of instruments) {
    const record = REGISTRY_INSTRUMENTS[instrument.id];
    for (const target of record?.targets ?? []) {
      if (target.role !== "engaged" && target.role !== "class-region") continue;
      const entry = byCanonical.get(target.entity);
      if (entry) push(engagesBy, entry.structure, instrument);
    }
  }
  const instrumentsOf = memo((e: Entry): StructureInstruments => {
    const nodes = familyOf(e).map((n) => n.structure);
    const actions = [...new Set(nodes.flatMap((n) => actionsByTarget.get(n) ?? []))];
    const graded = new Set(actions.map((a) => a.instrument));
    const withRole = (role: EfficacyRole): readonly Instrument[] =>
      [...new Set(actions.filter((a) => a.role === role).map((a) => a.instrument))];
    const engages = [...new Set(nodes.flatMap((n) => engagesBy.get(n) ?? []))].filter((i) => !graded.has(i));
    return {
      actions,
      assessors: withRole("assessor"),
      stimulators: withRole("stimulator"),
      inhibitors: withRole("inhibitor"),
      engages,
    };
  });

  // ── 5. connections of record, with structures at both ends ──
  const sockets: SynapticSocket[] = brainConnectome.edges.map((evidence) => {
    const from = entryForAddress(evidence.from);
    const to = entryForAddress(evidence.to);
    if (!from || !to) {
      throw new MindLinkBuildError(`connectome edge ${evidence.from} → ${evidence.to}: an endpoint is not a structure`);
    }
    return { from: from.structure, to: to.structure, evidence };
  });
  const socketsOf = memo((e: Entry): StructureSockets => {
    const nodes = new Set(familyOf(e).map((n) => n.structure));
    const mine = sockets.filter((s) => nodes.has(s.from) || nodes.has(s.to));
    return {
      efferents: mine.filter((s) => nodes.has(s.from)),
      afferents: mine.filter((s) => nodes.has(s.to)),
    };
  });

  // ── 6. the authored knowledge layers, read under the level rule ──
  const isRow = (e: Entry): boolean => e.address.startsWith("region:");
  /** The id the authored layers key on: a row that aliases onto another reads through the alias. */
  const authoredId = (e: Entry): string => (isRow(e) ? ROW_ALIASES[e.structure.id] ?? e.structure.id : e.structure.id);
  const readLayer = <T>(
    entry: Entry,
    own: (e: Entry) => T | undefined,
    authored: (e: Entry) => boolean,
  ): Reading<T> => {
    const mine = own(entry);
    if (mine !== undefined) return authored(entry) ? { state: "recorded", value: mine, via: "own" } : { state: "recorded", value: mine, via: "entity-law" };
    if (entry.concept) {
      const fromConcept = own(entry.concept);
      return fromConcept === undefined
        ? { state: "unmeasured", why: "not-authored" }
        : { state: "recorded", value: fromConcept, via: "entity-law" };
    }
    const held = entry.instances.map((side) => own(side)).filter((v): v is T => v !== undefined);
    const first = held[0];
    if (first !== undefined && held.every((v) => v === first)) {
      return { state: "recorded", value: first, via: "entity-law" };
    }
    return { state: "unmeasured", why: "not-authored" };
  };
  const descriptionsOf = (e: Entry): DescriptionSet | undefined => {
    if (isRow(e)) return recordFor(authoredId(e))?.descriptions;
    const record = structureDescriptionFor(e.structure.constructor as PartClassType);
    if (!record) return undefined;
    const anatomical: DescriptionSet = {
      anatomical: { kind: "anatomical", text: record.anatomical.text, citations: record.anatomical.citations },
    };
    return record.functional === undefined
      ? anatomical
      : {
        ...anatomical,
        functional: { kind: "functional", text: record.functional.text, citations: record.functional.citations },
      };
  };
  const inList = (list: readonly string[], e: Entry): boolean => list.includes(e.structure.id);
  const knowledgeOf = memo((e: Entry): StructureKnowledge => ({
    descriptions: readLayer(e, descriptionsOf, (x) => isRow(x) ? inList(authoredRecords, x) : true),
    connectome: readLayer(e, (x) => connectomeFor(authoredId(x)), (x) => inList(authoredConnectomes, x)),
    quantitative: readLayer(e, (x) => quantitativeFor(authoredId(x)), (x) => inList(authoredQuantIds, x)),
    qualitative: readLayer(e, (x) => qualitativeFor(authoredId(x)), (x) => inList(authoredQualitativeIds, x)),
    corpus: readLayer(e, (x) => corpusFor(authoredId(x)), (x) => inList(authoredCorpusIds, x)),
    modality: readLayer(e, (x) => modalityProfilesFor(authoredId(x)), (x) => inList(authoredModalityTargets, x)),
  }));
  const geometryOf = (e: Entry): readonly GeometryBinding[] => REGISTRY_GEOMETRY[e.canonicalId] ?? [];
  const unmeasuredOf = (e: Entry): KnowledgeLayer[] => {
    const layers: KnowledgeLayer[] = [];
    for (const [layer, reading] of Object.entries(knowledgeOf(e)) as [KnowledgeLayer, Reading<unknown>][]) {
      if (reading.state === "unmeasured") layers.push(layer);
    }
    const touches = instrumentsOf(e);
    if (touches.actions.length === 0) layers.push("instruments");
    const wiring = socketsOf(e);
    if (wiring.efferents.length + wiring.afferents.length === 0) layers.push("sockets");
    if (geometryOf(e).length === 0) layers.push("geometry");
    return layers;
  };

  // ── 7. words → the one entity ──
  const byName = new Map<string, Entry[]>(); // canonical names
  const byOtherName = new Map<string, Entry[]>(); // aliases, variants, abbreviations, codes
  const byAddressText = new Map<string, Entry[]>();
  for (const e of bound) {
    push(byName, norm(e.record.name), e);
    for (const n of e.record.names) push(byOtherName, n.norm || norm(n.text), e);
  }
  // every address of record, alias classes included, points at the entity that owns it
  for (const e of entries) {
    const owner = ownerOf(e);
    if (owner) push(byAddressText, e.structure.id, owner);
  }
  // One entity can carry several names with the same normalized form, and the
  // Mai index reuses abbreviations ("ec" is the entorhinal cortex, one of its
  // subfields, and the external capsule): candidates are structures, never rows.
  const uniqueStructures = (list: readonly Entry[]): NeuralStructure[] => [...new Set(list.map((e) => e.structure))];
  const resolutionOf = (found: readonly NeuralStructure[], mention: string, via: ResolutionWay): Resolution =>
    found.length === 0
      ? { state: "unknown", mention }
      : found.length === 1
      ? { state: "resolved", structure: found[0] as NeuralStructure, via }
      : { state: "ambiguous", mention, candidates: found };
  const resolve = (x: string): Resolution => {
    const mention = x.trim();
    if (ADDRESS_KEY.test(mention)) {
      const entry = ownerOf(byAddress.get(mention));
      return entry ? { state: "resolved", structure: entry.structure, via: "address" } : { state: "unknown", mention };
    }
    const slug = byCanonical.get(mention);
    if (slug) return { state: "resolved", structure: slug.structure, via: "canonical-id" };
    // an exact address of record that names one structure outranks any abbreviation
    const addressHits = uniqueStructures(byAddressText.get(mention) ?? []);
    if (addressHits.length === 1) return resolutionOf(addressHits, mention, "address");
    const n = norm(mention);
    const canonical = uniqueStructures(byName.get(n) ?? []);
    if (canonical.length > 0) return resolutionOf(canonical, mention, "canonical-name");
    const other = uniqueStructures(byOtherName.get(n) ?? []);
    if (other.length > 0) return resolutionOf(other, mention, "name");
    return resolutionOf(addressHits, mention, "address"); // several classes share the string
  };
  const structure = (x: NeuralStructure | string): NeuralStructure => {
    if (typeof x !== "string") return entryOf(x).structure; // a fresh instance resolves to its singleton
    const r = resolve(x);
    if (r.state === "resolved") return r.structure;
    if (r.state === "ambiguous") throw new AmbiguousNameError(x, r.candidates.map((s) => s.canonicalId));
    throw new UnknownStructureError(x);
  };
  const mentionsIn = (text: string): Mention[] => {
    const tokens: { word: string; start: number; end: number }[] = [];
    for (const m of text.matchAll(/[A-Za-z0-9]+/g)) {
      const start = m.index ?? 0;
      tokens.push({ word: m[0].toLowerCase(), start, end: start + m[0].length });
    }
    const mentions: Mention[] = [];
    let i = 0;
    while (i < tokens.length) {
      let hit: { words: number; entries: Entry[]; via: ResolutionWay } | undefined;
      for (let words = Math.min(MAX_PHRASE_WORDS, tokens.length - i); words >= 1 && !hit; words--) {
        const phrase = tokens.slice(i, i + words).map((t) => t.word).join(" ");
        const canonical = byName.get(phrase);
        if (canonical) hit = { words, entries: canonical, via: "canonical-name" };
        else if (phrase.length >= MIN_PROSE_NAME) {
          const other = byOtherName.get(phrase);
          if (other) hit = { words, entries: other, via: "name" };
        }
      }
      const start = tokens[i]?.start ?? 0;
      if (!hit) {
        i++;
        continue;
      }
      const end = tokens[i + hit.words - 1]?.end ?? start;
      const found = text.slice(start, end);
      mentions.push({
        start,
        end,
        text: found,
        resolution: resolutionOf(uniqueStructures(hit.entries), found, hit.via),
      });
      i += hit.words;
    }
    return mentions;
  };

  const structures = bound.map((e) => e.structure).sort((a, b) =>
    entryOf(a).canonicalId.localeCompare(entryOf(b).canonicalId)
  );
  return {
    structures,
    brain: brain.structure,
    instruments,
    structure,
    resolve,
    mentionsIn,
    byCanonical: (canonicalId) => byCanonical.get(canonicalId)?.structure,
    at: (address: RegistryAddress) => ownerOf(byAddress.get(addressKey(address)))?.structure,
    canonicalIdOf: (s) => entryOf(s).canonicalId,
    registryOf: (s) => entryOf(s).record,
    namesOf: (s) => entryOf(s).record.names as readonly RegistryName[],
    partOf: (s) => {
      const e = entryOf(s);
      return (e.concept ? e.concept.parent : e.parent)?.structure;
    },
    containersOf: (s) =>
      entryOf(s).record.partOf.map((id) => containerRef(id, "part_of")).concat(
        entryOf(s).record.memberOf.map((id) => containerRef(id, "member_of")),
      ).filter((c): c is ContainerRef => c !== undefined),
    conceptOf: (s) => entryOf(s).concept?.structure,
    instancesOf: (s) => entryOf(s).instances.map((e) => e.structure),
    subpartsOf: (s) => {
      const e = entryOf(s);
      return (e.concept ?? e).subparts.map((part) => part.structure);
    },
    knowledgeOf: (s) => knowledgeOf(entryOf(s)),
    unmeasuredOf: (s) => unmeasuredOf(entryOf(s)),
    instrumentsOf: (s) => instrumentsOf(entryOf(s)),
    socketsOf: (s) => socketsOf(entryOf(s)),
    geometryOf: (s) => geometryOf(entryOf(s)),
    transductionOf: (s) => transductions.get(entryOf(s).canonicalId),
  };
}
