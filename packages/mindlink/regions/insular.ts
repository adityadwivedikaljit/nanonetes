// regions/insular.ts — the insular partition (charter §2): the hidden lobe
// of the lateral fissure. Citation law as across the authored layer.
import type { RegionRecord } from "./registry.ts";
import { InsularCortex } from "./generated.ts";
import { SOURCES, maiLocator } from "../knowledge/sources.ts";

export const insularRecords: readonly RegionRecord[] = [{
  instance: InsularCortex.left,
  descriptions: {
    anatomical: {
      kind: "anatomical",
      text: "The insula is a pyramidal hidden lobe folded deep within the lateral (Sylvian) fissure, capped by the frontal, parietal and temporal opercula. Its surface divides into an anterior part — three short gyri — and a posterior part with two long gyri, separated by the central sulcus of the insula, and ringed by the circular sulcus, which separates it from the opercula. Cytoarchitectonically it is agranular/dysgranular allocortex-adjacent: a three-to-five-layer cortex unlike the six-layer neocortex of the lobes.",
      citations: [
        { ...SOURCES.maiAtlas, locator: maiLocator("y −43.7…+1.4 mm", 19, "Ins") },
        { ...SOURCES.nolte, locator: "ch. 34" },
      ],
    },
    functional: {
      kind: "functional",
      text: "Interoceptive cortex: the insula maps the body's internal state — pain, temperature, visceral sensation, taste — integrating it with emotion and salience assignment. Anterior insula couples interoception with executive control and awareness; posterior insula carries primary interosensory representation. It is a hub of the salience network, toggling between the default-mode and central-executive networks.",
      citations: [
        { source: "Craig", work: "How Do You Feel? An Interoceptive Moment with Your Neurobiological Self, Princeton, 2015", locator: "ch. 2–8", kind: "textbook" },
        { source: "Menon & Uddin", work: "Saliency, switching, attention and control: a network model of insula function, Brain Struct Funct 2010", locator: "214:655–667 · PMC2899886 (full text held)", kind: "paper" },
      ],
    },
  },
},
];
