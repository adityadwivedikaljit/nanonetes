// shared/mod.ts — barrel for the platform's typed vocabulary.
// Backend (workers), scripts, and the web/ frontend all import from here, so a
// contract has exactly one definition (the anti-drift law that would have caught
// the B5 client/server mismatch at compile time).

// Closed vocabularies (enums over strings, standards §11.1).
export * from "./enums.ts";
// The JSON boundary + parsing toolbox + branded ids.
export * from "./json.ts";
export * from "./parse.ts";
export * from "./ids.ts";
// Domain models (Phase 1) — each also re-exports its own parsers.
export * from "./models/mod.ts";
// The brain ontology (brief 015): the Brain aggregate + facets + queries.
export * from "./brain/mod.ts";
