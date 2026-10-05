// packages/mindlink/structures.authored.ts — the knowledge layer for the 919
// structures of record (architecture charter §5): records are BOUND to their
// structure classes (typed), and readable through the class itself.
import type { Citation } from "./descriptions.ts";
import { bindKnowledge } from "../core/mod.ts";
import type { StructureClassType } from "../core/mod.ts";
import { structuresGyriFrontoparietal } from "./structures/gyri-frontoparietal.ts";
import { structuresGyriTemporoOccipitalLimbic } from "./structures/gyri-temporo-occipital-limbic.ts";
import { structuresCortexRegions } from "./structures/cortex-regions.ts";
import { structuresFibersNeurovascularI } from "./structures/fibers-neurovascular-i.ts";
import { structuresFibersNeurovascularII } from "./structures/fibers-neurovascular-ii.ts";
import { structuresNucleiDeepI } from "./structures/nuclei-deep-i.ts";
import { structuresNucleiDeepII } from "./structures/nuclei-deep-ii.ts";
import { structuresVentricularSystem } from "./structures/ventricular-system.ts";
import { structuresCranialOsteology } from "./structures/cranial-osteology.ts";

export interface StructureDescriptionRecord {
  /** The Mai-index structure CLASS this record describes (typed binding). */
  readonly structure: StructureClassType;
  readonly anatomical: { readonly text: string; readonly citations: readonly Citation[] };
  readonly functional?: { readonly text: string; readonly citations: readonly Citation[] };
}

const all: readonly StructureDescriptionRecord[] = [
  ...structuresGyriFrontoparietal,
  ...structuresGyriTemporoOccipitalLimbic,
  ...structuresCortexRegions,
  ...structuresFibersNeurovascularI,
  ...structuresFibersNeurovascularII,
  ...structuresNucleiDeepI,
  ...structuresNucleiDeepII,
  ...structuresVentricularSystem,
  ...structuresCranialOsteology,
];

// first-wins by class (duplicated Mai names share one class)
const index = new Map<StructureClassType, StructureDescriptionRecord>();
for (const r of all) if (!index.has(r.structure)) {
  index.set(r.structure, r);
  bindKnowledge(r.structure, r); // the entity itself now carries its record
}

export function structureDescriptionFor(structure: StructureClassType): StructureDescriptionRecord | undefined {
  return index.get(structure);
}
export const authoredStructureRecords = all;
export const authoredStructureClasses: readonly StructureClassType[] = [...index.keys()];
