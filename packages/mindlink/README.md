# @nanonetes/mindlink — the typed brain, v0.1 (phase 1)

MindLink's foundation: **every brain entity is a class**, classified the way
neuroscience classifies — lobe, system, network, cytoarchitecture — all at
once, as a lattice of interfaces + a runtime taxonomy.

## The shape (Dart-familiar)
- **Single-inheritance spine**: `BrainEntity` → `BrainRegionClass` /
  `BrainStructureClass` → 109 region classes → L/R/midline singletons.
- **Multi-classification**: classification interfaces + `Taxonomy`
  (systems, networks, groups — a region sits in ALL of them at once).
- **Generated law (§11.7)**: `regions.generated.ts` (109) and
  `structures.generated.ts` (919) come from
  `scripts/gen-mindlink-classes.ts` over the data of record — never edit.

## Usage
```ts
import { SuperiorFrontalGyrus, DefaultModeNetwork, LOBES } from "@nanonetes/mindlink";

SuperiorFrontalGyrusLInstance.mni;             // verified MNI152 coords
DefaultModeNetwork.members;                    // region CLASSES in the DMN
LOBES.find(l => l.key === "frontal");          // the lobe spine
```

## v0.1 boundary
The 109/919 classes carry the facts of record (coordinates, pages,
abbreviations, categories). Deep anatomy (subdivisions, connectivity,
function per entity) lands in later phases; MindLink's per-region
modality tools (inhibit/stimulate/measure) hang from `BrainRegionClass`
once the CEO names the modality vocabulary.
