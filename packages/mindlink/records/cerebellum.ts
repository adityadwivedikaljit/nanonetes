// packages/mindlink/records/cerebellum.ts — Wave A: the cerebellar family.
import type { RegionRecord } from "../regions.ts";
import { CerebellarHemisphereLInstance, VermisOfCerebellumMInstance, CerebellarTonsilLInstance } from "../regions.generated.ts";
import { SOURCES } from "../sources.ts";

export const cerebellumRecords: readonly RegionRecord[] = [
  {
    instance: CerebellarHemisphereLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "Each cerebellar hemisphere is the lateral, massively foliated cerebellar mass — a thin cortex (three layers: molecular, Purkinje, granular) corrugated into folia and lobules (I–X) over a white core holding the four deep nuclei; it attaches to the brainstem by the inferior, middle and superior peduncles and sits in the posterior fossa beneath the tentorium.", citations: [{ ...SOURCES.duvernoy, locator: "cerebellum, hemispheres" }] },
      functional: { kind: "functional", text: "The brain's calibration engine: the lateral (neocerebellar) hemispheres plan and time skilled movements and participate in language/working-memory loops through pontine-thalamic connections with prefrontal cortex. Hemispheric lesions give ipsilateral limb ataxia — dysmetria, intention tremor, dysdiadochokinesia — 'mistakes in the metrics of movement'.", citations: [{ ...SOURCES.moore, locator: "cerebellum, functional systems" }] },
    },
  },
  {
    instance: VermisOfCerebellumMInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The vermis is the cerebellum's midline worm — the unpaired cortical strip linking the hemispheres across the midline from lingula to nodule (lobules I–X), with the anterior vermis in the anterior lobe, the posterior vermis (pyramid, uvula) and the flocculonodular arch behind.", citations: [{ ...SOURCES.duvernoy, locator: "cerebellum, vermis" }] },
      functional: { kind: "functional", text: "Axial posture and gaze-holding: the vermis (with flocculonodulus) governs trunk/proximal equilibrium, saccade accuracy and the vestibulo-ocular reflex — vermian lesions produce truncal ataxia (the drunk sway), nystagmus and gait instability while limbs may test cleanly.", citations: [{ ...SOURCES.moore, locator: "cerebellum, functional systems" }] },
    },
  },
  {
    instance: CerebellarTonsilLInstance,
    descriptions: {
      anatomical: { kind: "anatomical", text: "The cerebellar tonsils are the paired rounded lobules at the posterior vermis' inferolateral aspect (lobule H IX), straddling the foramen magnum's rim — the lowest paramedian cerebellar structures, directly above the medulla.", citations: [{ ...SOURCES.duvernoy, locator: "cerebellum, inferior surface" }] },
      functional: { kind: "functional", text: "The foramen magnum's sentinels: their descent (Chiari I malformation, or herniation under pressure) compresses the medulla's vital centres and dams CSF — tonsillar herniation is the terminal event of posterior-fossa pressure; their position also gates the classic Chiari headache and syrinx mechanisms.", citations: [{ ...SOURCES.moore, locator: "cerebellum, functional systems" }] },
    },
  },
];
