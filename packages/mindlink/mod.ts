// packages/mindlink/mod.ts — MindLink v0.2 public API.
// THE BRAIN AS CLASSES (CEO law 2026-10-02): every region, structure,
// system and network is a class; classification is a lattice of
// interfaces + the taxonomy registry. Substrate: shared/brain instance
// data + the atlas JSONs of record.
export * from "./core/mod.ts";
// the deep structure module (2026-11-25): one typed object per brain structure,
// read through the structure itself — core/NeuralStructure.ts
export * from "./core/NeuralStructure.ts";
export * from "./core/structure.ts";
export { Instrument } from "./core/instrument.ts";
export * from "./lobes.ts";
export * from "./systems/generated.ts";
export * from "./systems/networks.generated.ts";
export * from "./taxonomy.ts";
// scoped: the 109 region classes and 919 structure classes collide with
// spine names by design (e.g. Amygdala the structure class) — namespace them
export * as Regions from "./regions/generated.ts";
export * as Structures from "./structures.generated.ts";
// registry structures with no Mai-index or region-row class of their own
// (substantia nigra, Broca's area, the limbic lobe, the brain itself, …)
export * as RegisteredStructures from "./structures.registered.generated.ts";
// deep-anatomy layers (2026-10-04, CEO round)
export * from "./knowledge/descriptions.ts";
export * from "./knowledge/quantitative.ts";
export * from "./knowledge/quantitative.authored.ts";
export * from "./knowledge/corpus.ts";
export * from "./knowledge/corpus.authored.ts";
export * from "./knowledge/connectivity.ts";
export * from "./knowledge/connectome/registry.ts";
export * from "./partonomy.ts";
export * from "./regions/registry.ts";
