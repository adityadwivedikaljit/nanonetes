/**
 * gen-mindlink-identity.ts — generate MindLink's canonical-identity projection
 * from the registry of record (Memory 1: resources/rag/brain_facts.db, the
 * registry_* tables built by `npm run registry:build` in knowledge/).
 *
 *   deno run \
 *     --allow-read=/home/kaljit/dev/workspace/resources/rag/brain_facts.db,packages/mindlink \
 *     --allow-write=packages/mindlink \
 *     scripts/gen-mindlink-identity.ts [path-to-brain_facts.db]
 *
 *     → packages/mindlink/core/registry.generated.ts          every registry entity,
 *       instrument and geometry binding, keyed by canonical id
 *     → packages/mindlink/structures.registered.generated.ts  one named class per
 *       registry structure that has no Mai-index or region-row class of its own
 *
 * GENERATED LAW (engineering-standards §11.7): commit the output, never hand-edit.
 * Run this after every registry build.
 *
 * The output is deterministic — sorted keys, no timestamps, the registry build id
 * stamped in the header — so two runs over one registry are byte-identical.
 */
import { DatabaseSync } from "node:sqlite";
import type { Side } from "../packages/mindlink/core/mod.ts";
import {
  addressKey,
  BINDING_PREDICATE,
  ENTITY_STATUS,
  INSTRUMENT_TARGET_ROLES,
  LATERALITY,
  PARENT_RELATIONS,
  REGISTRY_KINDS,
  REGISTRY_KIND_VALUES,
  REGISTRY_NAME_TYPES,
  type AddressSpace,
  type BindingPredicate,
  type EntityStatus,
  type GeometryKind,
  type InstrumentTargetRole,
  type Laterality,
  type ParentRelation,
  type RegistryEntityRecord,
  type RegistryInstrumentRecord,
  type RegistryInstrumentTarget,
  type RegistryKind,
  type RegistryName,
  type RegistryNameType,
} from "../packages/mindlink/core/registry.ts";

const DB_PATH = Deno.args[0] ?? "/home/kaljit/dev/workspace/resources/rag/brain_facts.db";
// An optional second argument redirects both outputs — the artifact check
// (scripts/artifacts.ts) rebuilds into a scratch directory and compares. Without
// it they land where they always did.
const OUT_DIR = Deno.args[1] ?? "packages/mindlink";
const REGISTRY_OUT = `${OUT_DIR}/core/registry.generated.ts`;
const REGISTERED_OUT = `${OUT_DIR}/structures.registered.generated.ts`;

const db = new DatabaseSync(DB_PATH, { readOnly: true });

// ── row narrowing: unknown in → typed out (engineering-standards §11.3) ──
type Row = Record<string, unknown>;

function all(sql: string): Row[] {
  return db.prepare(sql).all() as Row[];
}
function text(r: Row, k: string): string {
  const v = r[k];
  if (typeof v !== "string") throw new Error(`registry: column ${k} is ${typeof v}, expected text`);
  return v;
}
function maybeText(r: Row, k: string): string | null {
  const v = r[k];
  if (v === null || v === undefined) return null;
  if (typeof v === "string") return v;
  throw new Error(`registry: column ${k} is ${typeof v}, expected text or null`);
}
function closed<T extends string>(x: string, vocabulary: Readonly<Record<string, string>>, at: string): T {
  if (!(x in vocabulary)) throw new Error(`${at}: "${x}" is not a word of the closed vocabulary`);
  return x as T;
}
function push(map: Map<string, string[]>, key: string, value: string): void {
  map.set(key, [...(map.get(key) ?? []), value]);
}

const unique = (xs: readonly string[]): string[] => [...new Set(xs)];
const q = JSON.stringify;
const list = (xs: readonly string[]): string => `[${xs.map((x) => q(x)).join(", ")}]`;
const cap = (w: string): string => (w === "" ? "" : `${w.charAt(0).toUpperCase()}${w.slice(1)}`);
const SIDE_ORDER: Readonly<Record<string, number>> = { LEFT: 0, RIGHT: 1, MIDLINE: 2 };

// ── 1. the entities that take part in the part–whole graph ──
const NODE_KINDS: ReadonlySet<string> = new Set([
  "STRUCTURE",
  "INSTANCE",
  "SYSTEM",
  "NETWORK",
  "TERRITORY",
  "CELL_TYPE",
]);
// class names and display labels are derivable from the id; the kept types are
// real vocabulary a textbook sentence may use.
const KEPT_NAME_TYPES: ReadonlySet<string> = new Set(["canonical", "variant", "alias", "abbreviation", "code"]);

const buildRow = all("SELECT id FROM registry_builds ORDER BY rowid DESC LIMIT 1")[0];
if (!buildRow) throw new Error("registry_builds is empty: run `npm run registry:build` in knowledge/ first");
const buildId = text(buildRow, "id");

const entityRows = all(
  "SELECT id, kind, canonical_name, laterality, status, note, parent_id, parent_relation FROM registry_entities ORDER BY id",
).filter((r) => NODE_KINDS.has(text(r, "kind")));
if (entityRows.length === 0) throw new Error("registry_entities holds no structures: refusing to emit an empty projection");
const kindOf = new Map<string, RegistryKind>();
const lateralityOf = new Map<string, Laterality>();
for (const r of entityRows) {
  kindOf.set(text(r, "id"), closed<RegistryKind>(text(r, "kind"), REGISTRY_KINDS, "registry_entities.kind"));
  lateralityOf.set(
    text(r, "id"),
    closed<Laterality>(text(r, "laterality"), LATERALITY, "registry_entities.laterality"),
  );
}
const sideRank = (id: string): number => SIDE_ORDER[lateralityOf.get(id) ?? ""] ?? 9;

const namesBy = new Map<string, RegistryName[]>();
let droppedNames = 0;
for (const r of all("SELECT entity_id, text, norm, type, scheme FROM registry_names ORDER BY id")) {
  const entity = text(r, "entity_id");
  if (!kindOf.has(entity)) continue;
  const type = text(r, "type");
  if (!KEPT_NAME_TYPES.has(type)) {
    droppedNames++;
    continue;
  }
  const kept: RegistryName = {
    text: text(r, "text"),
    norm: maybeText(r, "norm") ?? "",
    type: closed<RegistryNameType>(type, REGISTRY_NAME_TYPES, "registry_names.type"),
    scheme: maybeText(r, "scheme") ?? "",
  };
  namesBy.set(entity, [...(namesBy.get(entity) ?? []), kept]);
}

const partOfBy = new Map<string, string[]>();
const memberOfBy = new Map<string, string[]>();
for (
  const r of all(
    "SELECT DISTINCT subject_id, predicate, object_id FROM registry_relations ORDER BY subject_id, predicate, object_id",
  )
) {
  const subject = text(r, "subject_id");
  const object = text(r, "object_id");
  const predicate = text(r, "predicate");
  if (predicate === "part_of") push(partOfBy, subject, object);
  else if (predicate === "member_of") push(memberOfBy, subject, object);
  else throw new Error(`registry_relations: unknown predicate "${predicate}"`);
}

const instancesBy = new Map<string, string[]>();
for (const r of entityRows) {
  if (maybeText(r, "parent_relation") !== "instance_of") continue;
  const concept = maybeText(r, "parent_id");
  if (concept === null) throw new Error(`registry_entities ${text(r, "id")}: instance_of without a parent`);
  push(instancesBy, concept, text(r, "id"));
}

// ── 2. which MindLink class is each entity's address of record ──
const maiExact = new Map<string, string[]>();
const rowExact = new Map<string, string[]>();
const rowClose = new Map<string, string[]>();
const geometryBy = new Map<string, { kind: GeometryKind; asset: string; predicate: BindingPredicate }[]>();
const instrumentKey = new Map<string, string>();
const instrumentClass = new Map<string, string>();
const GEOMETRY_SOURCE_KINDS: Readonly<Record<string, GeometryKind>> = {
  "mesh.volume": "surface-mesh",
  "mesh.parts": "part-mesh",
  "mesh.solids": "solid",
  "mesh.voxels": "voxel-mask",
  "mesh.mesh-source": "mesh-source",
  "mesh.models": "model",
  "viewer.structures": "point-label",
};
for (
  const r of all(
    "SELECT entity_id, source, source_id, predicate FROM registry_crosswalks ORDER BY entity_id, source, source_id",
  )
) {
  const entity = text(r, "entity_id");
  const source = text(r, "source");
  const sourceId = text(r, "source_id");
  const predicate = closed<BindingPredicate>(text(r, "predicate"), BINDING_PREDICATE, "registry_crosswalks.predicate");
  if (source === "viewer.instrument" && !instrumentKey.has(entity)) instrumentKey.set(entity, sourceId);
  if (source === "mindlink.instrument_class" && !instrumentClass.has(entity)) instrumentClass.set(entity, sourceId);
  if (!kindOf.has(entity)) continue;
  if (source === "mai_index.structure" && predicate === "exact") push(maiExact, entity, sourceId);
  else if (source === "viewer.regions" && predicate === "exact") push(rowExact, entity, sourceId);
  else if (source === "viewer.regions" && predicate === "close") push(rowClose, entity, sourceId);
  const geometryKind = GEOMETRY_SOURCE_KINDS[source];
  if (geometryKind) {
    geometryBy.set(entity, [...(geometryBy.get(entity) ?? []), { kind: geometryKind, asset: sourceId, predicate }]);
  }
}

// The two generated files are two address spaces that can share a string: the
// region row `ppo-l` (planum polare, left) and the Mai index entry `ppo-l`
// (planum polare, lateral part) are different classes with the same id. An
// address is therefore always (space, id), verified against its own file.
const ID_LINE = /^\s+readonly id = "([^"]+)";$/gm;
const idsOf = async (f: string): Promise<Set<string>> => {
  const ids = new Set<string>();
  for (const m of (await Deno.readTextFile(f)).matchAll(ID_LINE)) ids.add(m[1] ?? "");
  return ids;
};
const classIds: Readonly<Record<AddressSpace, Set<string>>> = {
  region: await idsOf("packages/mindlink/regions/generated.ts"),
  structure: await idsOf("packages/mindlink/structures.generated.ts"),
};
const sharedIds = [...classIds.region].filter((id) => classIds.structure.has(id)).sort();

const addressToCanonical = new Map<string, string>();
const registered: RegistryEntityRecord[] = [];
const entities: RegistryEntityRecord[] = [];
for (const r of entityRows) {
  const id = text(r, "id");
  const parentId = maybeText(r, "parent_id");
  const relation = maybeText(r, "parent_relation");
  if ((parentId === null) !== (relation === null)) {
    throw new Error(`registry_entities ${id}: parent_id and parent_relation must be set together`);
  }
  const parentKind = parentId === null ? undefined : kindOf.get(parentId);
  if (parentId !== null && !parentKind) {
    throw new Error(`registry_entities ${id}: parent ${parentId} is not an entity of the part–whole graph`);
  }
  const relationClosed = relation === null ? null : closed<ParentRelation>(relation, PARENT_RELATIONS, "registry_entities.parent_relation");
  const row = rowExact.get(id) ?? [];
  const mai = maiExact.get(id) ?? [];
  const kind = kindOf.get(id) as RegistryKind;
  const record: RegistryEntityRecord = {
    id,
    name: text(r, "canonical_name"),
    kind,
    laterality: lateralityOf.get(id) as Laterality,
    status: closed<EntityStatus>(text(r, "status"), ENTITY_STATUS, "registry_entities.status"),
    note: maybeText(r, "note") ?? "",
    parent: parentId === null || parentKind === undefined
      ? null
      : { id: parentId, kind: parentKind, relation: relationClosed as ParentRelation },
    // the primary container leads; the registry's relation rows follow
    partOf: unique([...(relationClosed === "part_of" ? [parentId ?? ""] : []), ...(partOfBy.get(id) ?? [])]),
    memberOf: unique(memberOfBy.get(id) ?? []),
    instances: [...(instancesBy.get(id) ?? [])].sort((a, b) => sideRank(a) - sideRank(b) || a.localeCompare(b)),
    address: row[0] !== undefined
      ? { space: "region", id: row[0] }
      : mai[0] !== undefined
      ? { space: "structure", id: mai[0] }
      : null,
    alsoKnownAs: [
      ...[...row.slice(1), ...(rowClose.get(id) ?? [])].map((a) => addressKey({ space: "region", id: a })),
      ...mai.slice(1).map((a) => addressKey({ space: "structure", id: a })),
    ],
    names: namesBy.get(id) ?? [],
  };
  entities.push(record);
  if (record.address === null) {
    if (kind === "STRUCTURE" || kind === "INSTANCE") registered.push(record);
    continue;
  }
  const key = addressKey(record.address);
  const owner = addressToCanonical.get(key);
  if (owner !== undefined && owner !== id) {
    throw new Error(`${key} is claimed by both ${owner} and ${id}`);
  }
  if (!classIds[record.address.space].has(record.address.id)) {
    throw new Error(`entity ${id}: "${key}" is not the id of a generated MindLink class`);
  }
  addressToCanonical.set(key, id);
}
for (const e of registered) {
  const clash = (["region", "structure"] as const).find((space) => classIds[space].has(e.id));
  if (clash) throw new Error(`registered entity ${e.id} collides with a ${clash} address`);
}

// ── 3. instruments ──
const instrumentTargets = new Map<string, RegistryInstrumentTarget[]>();
for (
  const r of all(
    "SELECT instrument_id, entity_id, role FROM registry_instrument_targets ORDER BY instrument_id, entity_id, role",
  )
) {
  const entity = text(r, "entity_id");
  if (!kindOf.has(entity)) continue; // territory-only and construct-only rows carry no structure
  const inst = text(r, "instrument_id");
  const target: RegistryInstrumentTarget = {
    entity,
    role: closed<InstrumentTargetRole>(text(r, "role"), INSTRUMENT_TARGET_ROLES, "registry_instrument_targets.role"),
  };
  instrumentTargets.set(inst, [...(instrumentTargets.get(inst) ?? []), target]);
}
const instruments: RegistryInstrumentRecord[] = all(
  "SELECT id, canonical_name FROM registry_entities WHERE kind = 'INSTRUMENT' ORDER BY id",
).map((r) => {
  const id = text(r, "id");
  return {
    id,
    name: text(r, "canonical_name"),
    key: instrumentKey.get(id) ?? null,
    modulatorClass: instrumentClass.get(id) ?? null,
    targets: instrumentTargets.get(id) ?? [],
  };
});

// ── 4. emit registry.generated.ts ──
const kindCount = (k: RegistryKind): number => entities.filter((e) => e.kind === k).length;
const counts = Object.fromEntries(REGISTRY_KIND_VALUES.map((k) => [k, kindCount(k)]));
const name = (n: RegistryName): string =>
  `{ text: ${q(n.text)}, norm: ${q(n.norm)}, type: ${q(n.type)}, scheme: ${q(n.scheme)} }`;
const parent = (p: RegistryEntityRecord["parent"]): string =>
  p === null ? "null" : `{ id: ${q(p.id)}, kind: ${q(p.kind)}, relation: ${q(p.relation)} }`;
const binding = (b: { kind: GeometryKind; asset: string; predicate: BindingPredicate }): string =>
  `{ kind: ${q(b.kind)}, asset: ${q(b.asset)}, predicate: ${q(b.predicate)} }`;
const byKey = <T>(m: ReadonlyMap<string, T>): [string, T][] => [...m].sort((a, b) => a[0].localeCompare(b[0]));

let out = `// GENERATED by scripts/gen-mindlink-identity.ts — do not hand-edit.
// MindLink's projection of the canonical registry of record (the identity law:
// one thing, one ID — knowledge/docs/identity-law.md). Every brain thing the
// registry holds, keyed by canonical id, with the MindLink address it resolves
// to, its part–whole graph, its geometry bindings and every instrument target.
//
// Registry build: ${buildId}
// Entities: ${entities.length} (${kindCount("STRUCTURE")} structures, ${kindCount("INSTANCE")} instances).
// Addresses of record: ${addressToCanonical.size} generated classes
// (${sharedIds.length} id strings are shared by a region row and a Mai structure: ${sharedIds.join(", ")});
// ${registered.length} registry structures carry their canonical id as address
// (their classes live in structures.registered.generated.ts).
// Regenerate: deno run --allow-read=<brain_facts.db>,packages/mindlink --allow-write=packages/mindlink scripts/gen-mindlink-identity.ts
import type { GeometryBinding, RegistryEntityRecord, RegistryInstrumentRecord, RegistryKind } from "./registry.ts";

/** The registry build this projection was generated from. */
export const REGISTRY_BUILD_ID = ${q(buildId)};

/** Entity counts per registry kind. */
export const REGISTRY_KIND_COUNTS: Readonly<Record<RegistryKind, number>> = ${q(counts)};

/** Every entity of the part–whole graph, keyed by canonical id. */
export const REGISTRY_ENTITIES: Readonly<Record<string, RegistryEntityRecord>> = {
`;
for (const e of entities) {
  out += `  ${q(e.id)}: { id: ${q(e.id)}, name: ${q(e.name)}, kind: ${q(e.kind)}, laterality: ${q(e.laterality)}, status: ${q(e.status)}, note: ${q(e.note)}, parent: ${parent(e.parent)}, partOf: ${list(e.partOf)}, memberOf: ${list(e.memberOf)}, instances: ${list(e.instances)}, address: ${e.address === null ? "null" : `{ space: ${q(e.address.space)}, id: ${q(e.address.id)} }`}, alsoKnownAs: ${list(e.alsoKnownAs)}, names: [${e.names.map(name).join(", ")}] },\n`;
}
out += `};

/** "<space>:<id>" → canonical id. Spaces: region = a lateralized region row, structure = a Mai index structure. */
export const ADDRESS_TO_CANONICAL: Readonly<Record<string, string>> = {\n`;
for (const [address, canonical] of byKey(addressToCanonical)) out += `  ${q(address)}: ${q(canonical)},\n`;
out += `};

/** Canonical ids of the structures whose class lives in structures.registered.generated.ts. */
export const REGISTERED_STRUCTURE_IDS: readonly string[] = ${list(registered.map((e) => e.id))};

/** Every instrument of the registry, keyed by canonical id. */
export const REGISTRY_INSTRUMENTS: Readonly<Record<string, RegistryInstrumentRecord>> = {
`;
for (const i of instruments) {
  out += `  ${q(i.id)}: { id: ${q(i.id)}, name: ${q(i.name)}, key: ${i.key === null ? "null" : q(i.key)}, modulatorClass: ${i.modulatorClass === null ? "null" : q(i.modulatorClass)}, targets: [${
    i.targets.map((t) => `{ entity: ${q(t.entity)}, role: ${q(t.role)} }`).join(", ")
  }] },\n`;
}
out += `};

/** Every geometry asset bound to an entity, keyed by canonical id. */
export const REGISTRY_GEOMETRY: Readonly<Record<string, readonly GeometryBinding[]>> = {
`;
for (const [entity, bindings] of byKey(geometryBy)) out += `  ${q(entity)}: [${bindings.map(binding).join(", ")}],\n`;
out += `};\n`;
await Deno.writeTextFile(REGISTRY_OUT, out);

// ── 5. emit structures.registered.generated.ts ──
const classNameOf = new Map<string, string>();
const taken = new Set<string>();
for (const e of registered) {
  const base = e.id.split("-").map(cap).join("");
  let cls = base;
  for (let n = 2; taken.has(cls); n++) cls = `${base}${n}`;
  taken.add(cls);
  classNameOf.set(e.id, cls);
}
const SIDE_OF: Readonly<Partial<Record<Laterality, Side>>> = { LEFT: "L", RIGHT: "R", MIDLINE: "M" };

let reg = `// GENERATED by scripts/gen-mindlink-identity.ts — do not hand-edit.
// The registry structures with no Mai-index or region-row class of their own
// (${registered.length} of them: substantia nigra, Broca's area, the basolateral
// amygdala, the limbic lobe, the brain itself, …). One class each, whose id IS its
// canonical id. They complete the part–whole graph so that no walk dead-ends.
// They carry no atlas coordinates of record — absent data stays absent.
//
// Registry build: ${buildId}
import { BrainPartClass, type Side } from "./core/mod.ts";

`;
for (const e of registered) {
  const side = SIDE_OF[e.laterality];
  reg += `/** ${e.name.replaceAll("*/", "*∕")} — registry ${e.kind.toLowerCase()}, ${e.status.toLowerCase().replaceAll("_", " ")}. */\n`;
  reg += `export class ${classNameOf.get(e.id) ?? ""} extends BrainPartClass {\n`;
  reg += `  readonly id = ${q(e.id)};\n`;
  reg += `  override readonly name = ${q(e.name)};\n`;
  reg += `  readonly abbr = "";\n`;
  reg += `  readonly category = "Registry structures";\n`;
  reg += `  readonly pages = "";\n`;
  if (side !== undefined) reg += `  override readonly side: Side = ${q(side)};\n`;
  reg += `}\n\n`;
}
reg += `/** Every registered structure class, in canonical-id order. */\n`;
reg += `export const REGISTERED_STRUCTURE_CLASSES: readonly (new () => BrainPartClass)[] = [\n`;
for (const e of registered) reg += `  ${classNameOf.get(e.id) ?? ""},\n`;
reg += `];\n`;
await Deno.writeTextFile(REGISTERED_OUT, reg);

const geometryBindings = [...geometryBy.values()].reduce((n, b) => n + b.length, 0);
console.log(`${REGISTRY_OUT}: ${entities.length} entities, ${addressToCanonical.size} addresses of record, ${registered.length} registered`);
console.log(`${REGISTERED_OUT}: ${registered.length} classes`);
console.log(
  `instruments ${instruments.length} (${instruments.reduce((n, i) => n + i.targets.length, 0)} targets) · geometry bindings ${geometryBindings} · names kept ${
    entities.reduce((n, e) => n + e.names.length, 0)
  }, dropped ${droppedNames} (class/label)`,
);
db.close();
