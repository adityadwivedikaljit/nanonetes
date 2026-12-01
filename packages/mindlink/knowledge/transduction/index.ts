// packages/mindlink/knowledge/transduction/index.ts — every structure's
// computation, by canonical id.
//
// THE GENERATED-CLASS LAW MEETS POLYMORPHISM: structure classes are generated
// and never hand-edited, so a structure overrides its computation the way every
// other knowledge layer is authored — in a hand-written module bound by
// canonical id. One file per structure, one line here to register it. A
// structure with no entry has no computation of record (UnmodelledError).
import type { Transduction } from "../../core/structure.ts";
import { dentateGyrus } from "./dentate-gyrus.ts";
import { entorhinalCortex } from "./entorhinal-cortex.ts";

// Each computation carries its own state type; the index is typed at the seam.
const entries: readonly (readonly [string, Transduction])[] = [
  [dentateGyrus.structure, dentateGyrus],
  [entorhinalCortex.structure, entorhinalCortex],
];

export const transductions: ReadonlyMap<string, Transduction> = new Map(entries);
