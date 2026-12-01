// packages/mindlink/core/neural_structure.test.ts — the deep structure module,
// tested through its interface (the interface is the test surface).
//
// Every assertion reads through the structure object or through the brain;
// none reaches into the graph. The first test must stay first: it proves the
// not-built guard on a brain nobody has built yet (each test file runs in its
// own isolate, and nothing builds at import).
import { deepStrictEqual, equal, ok, throws } from "node:assert";
import { brainConnectome } from "../knowledge/connectome/registry.ts";
import { matrixCorrelates, seededInstruments } from "../knowledge/correlates.authored.ts";
import { Hippocampus, REGION_INSTANCES } from "../regions/generated.ts";
import { SubstantiaNigra } from "../structures.registered.generated.ts";
import { DentateGyrus } from "../structures.generated.ts";
import { buildMindLink, type MindLinkAggregate } from "./aggregate.ts";
import {
  AmbiguousNameError,
  MindLinkNotBuiltError,
  type NeuralStructure,
  UnmodelledError,
  UnknownStructureError,
} from "./NeuralStructure.ts";
import {
  ADDRESS_TO_CANONICAL,
  REGISTRY_BUILD_ID,
  REGISTRY_ENTITIES,
  REGISTERED_STRUCTURE_IDS,
} from "./registry.generated.ts";
import { addressKey } from "./registry.ts";
import type { KnowledgeLayer } from "./structure.ts";
import { STRUCTURES_BY_ID } from "./universe.ts";

const brain = (): MindLinkAggregate => buildMindLink();
const ids = (structures: readonly NeuralStructure[]): string[] => structures.map((s) => s.canonicalId).sort();
/** What a call threw; `undefined` when it did not throw at all. */
function thrownBy(call: () => unknown): unknown {
  try {
    call();
  } catch (error) {
    return error;
  }
  return undefined;
}

Deno.test("not-built guard: a deep read before buildMindLink() throws and names the structure", () => {
  const caught = thrownBy(() => new DentateGyrus().canonicalId);
  ok(caught instanceof MindLinkNotBuiltError);
  ok(caught.message.includes('"dg"'), caught.message);
});

Deno.test("one entity: the dentate gyrus is one object under every name", () => {
  const ml = brain();
  const dg = ml.structure("Dentate Gyrus");
  equal(dg.id, "dg"); // the MindLink address of record, unchanged
  equal(dg.canonicalId, "dentate-gyrus"); // the id Memory 1, Memory 2 and the instruments use
  ok(dg === ml.structure("dentate-gyrus"));
  ok(dg === ml.structure("dg"));
  ok(dg === ml.structure("structure:dg"));
  equal(new DentateGyrus().canonicalId, "dentate-gyrus"); // a fresh instance reads deep too
  equal(dg.registry.laterality, "NOT_APPLICABLE"); // no side is held by any component
  deepStrictEqual(dg.instances, []); // … so no side is invented
  equal(dg.subparts.length, 0);
});

Deno.test("part–whole: the hippocampus holds its six parts, and each knows its parent", () => {
  const ml = brain();
  const hp = ml.structure("hippocampus");
  deepStrictEqual(ids(hp.subparts), [
    "ca1-field",
    "ca2-field",
    "ca3-field",
    "dentate-gyrus",
    "fields-of-hippocampus",
    "subiculum",
  ]);
  for (const part of hp.subparts) ok(part.partOf === hp, part.canonicalId);
  const dg = ml.structure("Dentate Gyrus");
  deepStrictEqual(dg.ancestors().map((s) => s.canonicalId), ["hippocampus", "limbic-lobe", "brain"]);
  equal(ml.brain.canonicalId, "brain");
  ok(ml.brain.descendants().includes(dg));
});

Deno.test("sides: a side is an instance of its concept, never a part of it", () => {
  const ml = brain();
  const hp = ml.structure("hippocampus");
  deepStrictEqual(ids(hp.instances), ["hippocampus-left", "hippocampus-right"]);
  ok(Hippocampus.left === ml.structure("hi-l"));
  ok(Hippocampus.left === ml.structure(Hippocampus.left));
  ok(Hippocampus.left.concept === hp);
  equal(Hippocampus.left.subparts.length, hp.subparts.length); // a side lists its concept's parts
  ok(hp.subparts.every((part) => !hp.instances.includes(part)));
  equal(hp.partOf?.canonicalId, "limbic-lobe");
  equal(Hippocampus.left.partOf?.canonicalId, "limbic-lobe"); // a side sits where its concept sits
  deepStrictEqual(hp.containers.map((c) => c.id).sort(), ["limbic-lobe", "limbic-system"]);
  equal(hp.containers.find((c) => c.id === "limbic-system")?.kind, "SYSTEM");
});

Deno.test("singletons: one object per registry structure, and the same object every time", () => {
  const ml = brain();
  const structural = Object.values(REGISTRY_ENTITIES).filter((r) => r.kind === "STRUCTURE" || r.kind === "INSTANCE");
  equal(ml.structures.length, structural.length);
  equal(new Set(ml.structures).size, ml.structures.length);
  // 120 rows of record, 110 singletons: the merged Brodmann rows are their standard entity's object
  for (const row of new Set(REGION_INSTANCES)) ok(ml.at({ space: "region", id: row.id }) === row, row.id);
  for (const id of STRUCTURES_BY_ID.keys()) {
    const first = ml.at({ space: "structure", id });
    ok(first !== undefined, id);
    ok(ml.at({ space: "structure", id }) === first, id);
  }
});

Deno.test("addresses: a string shared by two files names two classes — and the code says so", () => {
  const ml = brain();
  equal(ml.at({ space: "region", id: "ppo-l" })?.canonicalId, "planum-polare-left");
  equal(ml.at({ space: "structure", id: "ppo-l" })?.canonicalId, "planum-polare-lateral-part");
  // the bare string is refused: it names two structures
  const caught = thrownBy(() => ml.structure("ppo-l"));
  ok(caught instanceof AmbiguousNameError);
  equal(caught.candidates.length, 2);
  ok(ml.structure("region:ppo-l") === ml.at({ space: "region", id: "ppo-l" }));
});

Deno.test("alias classes: a second Mai entry for one thing reads the same entity", () => {
  const ml = brain();
  const ec = ml.structure("ec");
  ok(ml.structure("ent") === ec);
  equal(ec.canonicalId, "entorhinal-cortex");
});

Deno.test("no orphan, no dead end: every structure is bound and every parent walk terminates", () => {
  const ml = brain();
  for (const s of ml.structures) {
    ok(REGISTRY_ENTITIES[s.canonicalId] !== undefined, s.canonicalId);
    const chain = s.ancestors();
    ok(!chain.includes(s), s.canonicalId);
    if (chain.length > 0) equal(chain[chain.length - 1]?.partOf, undefined, s.canonicalId);
    for (const part of s.subparts) ok(part.partOf === s || part.partOf === s.concept, part.canonicalId);
  }
});

Deno.test("the 214 missing structures are classes now, unanchored and honest about it", () => {
  const ml = brain();
  equal(REGISTERED_STRUCTURE_IDS.length, 214);
  const nigra = new SubstantiaNigra(); // a fresh instance of the generated class…
  equal(nigra.id, "substantia-nigra"); // …whose address IS its canonical id
  equal(nigra.mni, undefined); // no coordinates are held, so none are invented
  equal(nigra.anchored, false);
  equal(nigra.canonicalId, "substantia-nigra"); // …and it reads deep
  ok(ml.structure("substantia-nigra") === ml.structure("Substantia nigra"));
  const amygdala = ml.structure("amygdala");
  equal(ml.structure("basolateral-amygdala").partOf?.canonicalId, "amygdala");
  ok(amygdala.subparts.some((part) => part.canonicalId === "basolateral-amygdala"));
});

Deno.test("instruments, both ways: every graded pair is on the structure and on the instrument", () => {
  const ml = brain();
  equal(ml.instruments.length, 90);
  equal(ml.instruments.filter((i) => i.actions.length > 0).length, seededInstruments.length);
  equal(ml.instruments.reduce((n, i) => n + i.actions.length, 0), matrixCorrelates.length);
  for (const instrument of ml.instruments) {
    for (const action of instrument.actions) {
      ok(action.target.instruments.actions.includes(action), `${instrument.key} on ${action.target.canonicalId}`);
    }
  }
  const stroop = ml.instruments.find((i) => i.key === "stroop");
  ok(stroop);
  const amcc = ml.structure("cg-m");
  ok(amcc.instruments.stimulators.includes(stroop));
  ok(stroop.stimulates.includes(amcc));
  // the pair-key law survives the join: one instrument, three roles, on one structure
  deepStrictEqual([...new Set(stroop.on(amcc).map((a) => a.role))].sort(), ["assessor", "inhibitor", "stimulator"]);
});

Deno.test("the level rule: a concept reads its sides, and nothing rolls from a part up to its whole", () => {
  const ml = brain();
  const hp = ml.structure("hippocampus");
  ok(hp.instruments.actions.length > 0); // the concept reads what its sides are graded on
  for (const side of hp.instances) {
    for (const action of side.instruments.actions) ok(hp.instruments.actions.includes(action));
  }
  const connectome = hp.knowledge.connectome;
  equal(connectome.state, "recorded");
  equal(connectome.state === "recorded" ? connectome.via : "", "entity-law");
  // the dentate gyrus is a PART of the hippocampus: what it lacks stays its own
  const dg = ml.structure("Dentate Gyrus");
  equal(dg.instruments.actions.length, 0);
  equal(dg.knowledge.connectome.state, "unmeasured");
});

Deno.test("absence is stated, never filled: what the dentate gyrus does not hold", () => {
  const ml = brain();
  const dg = ml.structure("Dentate Gyrus");
  deepStrictEqual(dg.instruments.assessors, []);
  deepStrictEqual(dg.instruments.stimulators, []);
  deepStrictEqual(dg.instruments.inhibitors, []);
  deepStrictEqual(dg.sockets.efferents, []);
  equal(dg.knowledge.quantitative.state, "unmeasured");
  equal(dg.receptors.state, "unmeasured");
  equal(dg.knowledge.descriptions.state, "recorded");
  const expected: readonly KnowledgeLayer[] = ["instruments", "sockets", "quantitative", "connectome"];
  for (const layer of expected) ok(dg.unmeasured.includes(layer), layer);
  // geometry: an atlas point label and nothing else — no volume mesh exists for it
  ok(dg.geometry.length > 0);
  ok(dg.geometry.every((g) => g.kind === "point-label"));
  // the hippocampus' left side does hold a curved surface mesh
  ok(Hippocampus.left.geometry.some((g) => g.kind === "surface-mesh" && g.asset === "volume/regions/hi-l.glb"));
});

Deno.test("connections of record: every socket has structures at both ends and a citation", () => {
  const ml = brain();
  const sent = ml.structures.flatMap((s) => s.sockets.efferents.filter((k) => k.from === s));
  equal(sent.length, brainConnectome.edges.length);
  for (const socket of sent) {
    ok(ml.structures.includes(socket.from) && ml.structures.includes(socket.to));
    ok(socket.evidence.citations.length > 0); // the citation law binds sockets
  }
  ok(Hippocampus.left.sockets.afferents.length > 0);
});

Deno.test("words → the one entity: resolution, ambiguity, and prose", () => {
  const ml = brain();
  const ca3 = ml.resolve("CA3");
  ok(ca3.state === "resolved");
  equal(ca3.state === "resolved" ? ca3.structure.canonicalId : "", "ca3-field");
  equal(ml.resolve("no-such-structure-at-all").state, "unknown");
  throws(() => ml.structure("no-such-structure-at-all"), UnknownStructureError);
  // "dentate gyrus" is both a canonical name and an alias of the hippocampus in the registry:
  // the canonical name wins, and the part is never swallowed by its whole
  const dg = ml.resolve("dentate gyrus");
  ok(dg.state === "resolved");
  equal(dg.state === "resolved" ? dg.structure.canonicalId : "", "dentate-gyrus");
  const sentence = "The electrode tip was placed in CA3, near the dentate gyrus.";
  const mentions = ml.mentionsIn(sentence);
  deepStrictEqual(
    mentions.map((m) => [m.text, m.resolution.state === "resolved" ? m.resolution.structure.canonicalId : m.resolution.state]),
    [["CA3", "ca3-field"], ["dentate gyrus", "dentate-gyrus"]],
  );
  equal(sentence.slice(mentions[1]?.start ?? 0, mentions[1]?.end ?? 0), "dentate gyrus");
});

Deno.test("computation: a pure-function seam per structure, and an honest error where none is authored", () => {
  const ml = brain();
  const ca3 = ml.structure("ca3-field");
  equal(ca3.transduction, undefined);
  throws(() => ca3.transduce({}, 0, 0.001), UnmodelledError);
  const dg = ml.structure("Dentate Gyrus");
  const scaffold = dg.transduction;
  ok(scaffold);
  deepStrictEqual([...scaffold.incoming], ["perforant-path"]);
  deepStrictEqual([...scaffold.outgoing], ["mossy-fibers"]);
  throws(() => dg.transduce({}, scaffold.init(), 0.001), UnmodelledError); // scaffolded, not yet written
});

Deno.test("the identity projection agrees with itself", () => {
  ok(REGISTRY_BUILD_ID.length > 0);
  for (const [key, canonical] of Object.entries(ADDRESS_TO_CANONICAL)) {
    const record = REGISTRY_ENTITIES[canonical];
    ok(record !== undefined, key);
    if (record?.address) equal(addressKey(record.address), key);
  }
});

Deno.test("the old surface reads the same brain", () => {
  const ml = brain();
  equal(ml.nodes.length, 120);
  ok(ml.recordFor("hi-l") !== undefined);
  ok(ml.structure("hi-l") === Hippocampus.left);
  equal(ml.coverage.batteryInstruments, 33);
});
