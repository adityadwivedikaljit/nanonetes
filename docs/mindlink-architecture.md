# MINDLINK ARCHITECTURE CHARTER — DDD on the brain's own terms
*Ratified by CEO order 2026-10-05 ("make the codebase architecture as per our
brain's architecture… Use DDD"). This document is the design of record.*

## 1. The domain, stated plainly
The domain is **neuroanatomical knowledge**: every named entity of the brain,
what it is, what it does, how it connects, and what the scholarly record says.
The **ubiquitous language is standard neuroanatomical nomenclature** (Mai 4th
ed. / Terminologia tradition). Class names speak it — no construction-era
shorthands (`WernickeL`), no BA codes in identities (`PrimaryMotorR`), no
`Instance` suffixes (`DorsolateralPrefrontalCortexLInstance`).

## 2. The brain's own architecture is the module architecture
```
packages/mindlink/
  core/            the spine: BrainEntity → Structure → Region; value objects
  lobes.ts         the brain's own gross partitions
  regions/         regional anatomy by the brain's partitions
                   (frontal, parietal, temporal, occipital, limbic, insular,
                   deep gray, brainstem, cerebellum, ventricles)
  structures.ts    the full 919-entry structural index (region IS-A structure)
  systems/         functional systems + cognitive networks (the wiring)
  knowledge/       the authored scholarly layer — descriptions, quantitative,
                   connectivity, citations — BOUND to entities
  taxonomy.ts      the query facade
```
No module is named for the order in which it was built. Waves are process,
not architecture.

## 3. The taxonomy law (one hierarchy, one name)
- `BrainRegionClass extends BrainStructureClass` — **a region IS a structure**;
  there are not two parallel hierarchies and no duplicate entity pairs.
- One entity = one class = one standard name. Data rows that name the same
  territory twice (BA 20 "inferior temporal" vs inferior temporal gyrus) MERGE
  into the standard-named class; the BA code survives as an **attribute**
  (`brodmannArea: "20"`), never as identity.
- Distinct cytoarchitectonic entities keep their standard names:
  `DorsolateralPrefrontalCortex`, `PrimaryVisualCortex`, `WernickeArea`,
  `BrocaArea` divisions, `FrontalEyeField`.
- Value objects (Vec3, Side, AxisPosition, Citation, BA code) are immutable
  data carried as attributes.

## 4. The API law (no construction noise)
- Lateralized entities are reached through **side handles**:
  `DorsolateralPrefrontalCortex.left`, `SuperiorFrontalGyrus.right`.
- Midline entities are the named export itself: `Precuneus`.
- No `Instance` suffixes anywhere in the public API. Per-side classes carry
  the side in their standard name (`SuperiorFrontalGyrusLeft`) when needed.

## 5. The knowledge law (descriptions live on the entity)
- The knowledge layer binds descriptions to entities through a typed registry;
  `descriptionOf(SomeStructureClass)` / entity `.description` accessor returns
  the authored `DescriptionSet` — never a string-keyed side table.
- Every citation resolves to `SOURCES` (the frozen pool) or carries full
  provenance. The Bhashya standard governs text.

## 6. The process law
Waves (A1, B1, …) are the CEO's run-control. Files never carry wave names.
Construction artifacts live in git history, not in the architecture.

## 7. The aggregate & the store (decision of record, 2026-10-06)
MindLink is a **read-only knowledge base**. The generated files are the store
of record — regeneration IS persistence, so there is **no repository seam**:
data access and the domain are deliberately one layer. The registries are
**immutable aggregates**: their invariants (coverage through aliases, the
917/919 authored count with its two flagged index defects, addressability of
every record) are validated once at first construction by `buildMindLink()`
(`core/aggregate.ts`), never as import-order side effects of new code. Entity
addresses are **branded at the API seam** (`EntityAddress` — a region row, a
structure id, or the root `brain`; the no-orphan law terminates at Brain).
Future authored layers (C2 onward) enter through the aggregate, not beside it.


## §0 · THE PRODUCT STATEMENT (CEO, verbatim — the pitch IS the type signature)

> "MindLink provides you digital ways to stimulate, inhibit, assess the
> activity of all your brain regions. And you can see it if you use our app
> inside a neuroimaging scanner of your choice."

Every clause is a built structure:
  "digital ways to stimulate, inhibit, assess" → the three role axes of the
    NeuralCorrelate record (stimulator / inhibitor / assessor tiers);
  "of ALL your brain regions" → the one collection: 1036 parts, measure-
    universal over the 120 anchored rows;
  "see it in a neuroimaging scanner" → modalityOfAssessment (fMRI vs
    behavioral — the tier distinction) + quant.coordinates (the MNI peaks of
    record): the app is the paradigm, the scanner is the readout, and the
    schema already stores what the scanner would show.
