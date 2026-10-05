// packages/mindlink/sources.ts — the scholarly sources of record for
// MindLink descriptions and quantitative records. A citation must resolve
// to an entry here (or carry its own full provenance) before it ships.
export const SOURCES = {
  maiAtlas: {
    source: "Mai, Majtanik & Paxinos",
    work: "Atlas of the Human Brain, 4th ed., Academic Press/Elsevier",
    kind: "atlas",
  } as const,
  kandel: {
    source: "Kandel, Koester, Mack & Siegelbaum",
    work: "Principles of Neural Science, 6th ed., McGraw Hill",
    kind: "textbook",
  } as const,
  nolte: {
    source: "Nolte",
    work: "The Human Brain: An Introduction to Its Functional Anatomy, 7th ed., Elsevier",
    kind: "textbook",
  } as const,
  craig: {
    source: "A.D. Craig",
    work: "How Do You Feel? An Interoceptive Moment with Your Neurobiological Self, Princeton UP, 2015",
    kind: "textbook",
  } as const,
  raichle: {
    source: "Raichle & Snyder",
    work: "A default mode of brain function: a brief history of an evolving idea, NeuroImage 2007",
    locator: "37(4):1083–1090",
    kind: "paper",
  } as const,
  raichle2001: {
    source: "Raichle, MacLeod, Snyder, Powers, Gusnard & Shulman",
    work: "A default mode of brain function, Proc Natl Acad Sci U S A 2001",
    locator: "98(2):676–682 · PMC14647 (full text held: resources/papers/)",
    kind: "paper",
  } as const,
  menon: {
    source: "Menon",
    work: "Large-scale brain networks and psychopathology: a unifying triple network model, Trends in Cognitive Sciences 2011",
    locator: "15(10):483–506",
    kind: "paper",
  } as const,
  menonUddin: {
    source: "Menon & Uddin",
    work: "Saliency, switching, attention and control, Brain Struct Funct 2010",
    locator: "214:655–667",
    kind: "paper",
  } as const,
  yeo2011: {
    source: "Yeo, Krienen, Sepulcre et al.",
    work: "The organization of the human cerebral cortex estimated by intrinsic functional connectivity, J Neurophysiol 2011",
    locator: "106(3):1125–1165 · PMC3174820 (full text held: resources/papers/)",
    kind: "paper",
  } as const,
  gazzaniga: {
    source: "Gazzaniga, Ivry & Mangun",
    work: "Cognitive Neuroscience: The Biology of the Mind, 4th ed., W. W. Norton",
    kind: "textbook", // chapter titles verified against the held PDF's TOC
  } as const,
  buzsaki2006: {
    source: "György Buzsáki",
    work: "Rhythms of the Brain, Oxford University Press, 2006",
    kind: "textbook",
  } as const,
  duvernoy: {
    source: "Naidich, Duvernoy, Delman, Sorensen, Kollias & Haacke",
    work: "Duvernoy's Atlas of the Human Brain Stem and Cerebellum: High-Field MRI, Springer",
    kind: "atlas",
  } as const,
  moore: {
    source: "Josephine C. Moore",
    work: "Brain Atlas and Functional Systems",
    kind: "atlas",
  } as const,
  mori: {
    source: "Mori, Wakana, van Zijl & Nagae-Poetscher",
    work: "MRI Atlas of Human White Matter, Elsevier Academic Press",
    kind: "atlas",
  } as const,
  vhs2011: {
    source: "van den Heuvel & Sporns",
    work: "Rich-club organization of the human connectome, Journal of Neuroscience 2011",
    locator: "31(44):15775–15786 (full text held: resources/papers/)",
    kind: "paper",
  } as const,
  brainAtlas: {
    source: "The Brain Atlas",
    work: "The Brain Atlas (held full text: resources/The Brain Atlas.pdf; title verified from PDF metadata)",
    kind: "atlas",
  } as const,
  paus: {
    source: "Tomas Paus",
    work: "Population Neuroscience, Springer (held full text: resources/)",
    kind: "textbook",
  } as const,
  basicNeurochemistry: {
    source: "Siegel, Agranoff, Albers et al. (eds.)",
    work: "Basic Neurochemistry: Molecular, Cellular and Medical Aspects, 6th ed., Lippincott-Raven 1999 — NCBI Bookshelf NBK27964 (public domain; searchable, not browsable)",
    kind: "textbook",
  } as const,
} as const;

/** A verified Mai plate-anchor locator, e.g.
    "axial plates, MNI y −43.7…+1.4 mm, 19 plates (labels Ins)".
    Anchors are machine-derived from the extracted atlas
    (resources/extraction-mai/anchors_109.json) — never from memory. */
export function maiLocator(yRange: string, nPlates: number, labels: string) {
  return `axial plates, MNI ${yRange}, ${nPlates} plates (labels ${labels})`;
}
