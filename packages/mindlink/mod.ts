// packages/mindlink/mod.ts — MindLink v0.2 public API.
// THE BRAIN AS CLASSES (CEO law 2026-10-02): every region, structure,
// system and network is a class; classification is a lattice of
// interfaces + the taxonomy registry. Substrate: shared/brain instance
// data + the atlas JSONs of record.
export * from "./core.ts";
export * from "./lobes.ts";
export * from "./systems.generated.ts";
export * from "./networks.generated.ts";
export * from "./taxonomy.ts";
// scoped: the 109 region classes and 919 structure classes collide with
// spine names by design (e.g. Amygdala the structure class) — namespace them
export * as Regions from "./regions.generated.ts";
export * as Structures from "./structures.generated.ts";
// deep-anatomy layers (2026-10-04, CEO round)
export * from "./descriptions.ts";
export * from "./quantitative.ts";
export * from "./quantitative.authored.ts";
export * from "./connectivity.ts";
export * from "./connectome.ts";
export * from "./partonomy.ts";
export * from "./regions.ts";
