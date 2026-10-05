// knowledge/qualitative.authored.ts — Wave C4: the qualitative metrics of
// record (roadmap 027 Phase C). Typed by the closed QUALITATIVE_KINDS
// vocabulary, cited, species-labeled where the source is animal work.
import type { QualitativeProfile } from "./qualitative.ts";
import type { Citation } from "./descriptions.ts";
import { REGION_INSTANCES } from "../regions/generated.ts";
import { bindKnowledge } from "../core/mod.ts";
import { STRUCTURES_BY_ID } from "../core/universe.ts";

export interface QualRecord {
  /** Id of record: a region row, a structure id, or the "brain" root. */
  readonly id: string;
  readonly profile: QualitativeProfile;
}

const fig525 = (detail: string) =>
  ({ source: "Cambridge Textbook of Neuroscience for Psychiatrists", work: "Cambridge Textbook of Neuroscience for Psychiatrists (held full text: resources/)", locator: `Fig. 5.2.5, PDF p. 148 — ${detail}`, kind: "textbook" } as Citation);
const buzsaki = (t: string) =>
  ({ source: "György Buzsáki", work: "The Brain from Inside Out, Oxford University Press (held full text: resources/)", locator: t, kind: "textbook" } as Citation);
const filbey = (t: string) =>
  ({ source: "Francesca Mapua Filbey", work: "The Neuroscience of Addiction, Cambridge University Press (held full text: resources/)", locator: t, kind: "textbook" } as Citation);
const panksepp = (t: string) =>
  ({ source: "Jaak Panksepp", work: "Affective Neuroscience, Oxford University Press (held full text: resources/)", locator: t, kind: "textbook" } as Citation);

export const qualitativeRecords: readonly QualRecord[] = [
  {
    id: "lc",
    profile: { assertions: [{
      kind: "system-role", species: "comparative",
      text: "Wake-promoting system: the locus coeruleus's noradrenergic firing promotes cortical arousal and wakefulness (Cambridge Textbook of Neuroscience for Psychiatrists, Fig. 5.2.5, PDF p. 148).",
      citations: [fig525("locus coeruleus (LC): noradrenaline, wake-promoting system")],
    }] },
  },
  {
    id: "dr",
    profile: { assertions: [{
      kind: "system-role", species: "comparative",
      text: "Wake-promoting system: serotonergic raphe firing promotes wakefulness and dampens REM pressure (Cambridge Textbook of Neuroscience for Psychiatrists, Fig. 5.2.5, PDF p. 148).",
      citations: [fig525("raphe nucleus (RN): serotonin, wake-promoting system")],
    }] },
  },
  {
    id: "tmc",
    profile: { assertions: [{
      kind: "system-role", species: "comparative",
      text: "Wake-promoting system: the histaminergic tuberomammillary nucleus sustains cortical arousal (Cambridge Textbook of Neuroscience for Psychiatrists, Fig. 5.2.5, PDF p. 148).",
      citations: [fig525("tuberomammillary nucleus (TMN): histamine, wake-promoting system")],
    }] },
  },
  {
    id: "ms",
    profile: { assertions: [{
      kind: "system-role", species: "comparative",
      text: "Wake-promoting system via the basal forebrain's cholinergic arm, whose medial-septal component permits the hippocampal theta oscillator (Cambridge Textbook of Neuroscience for Psychiatrists, Fig. 5.2.5, PDF p. 148; Buzsáki, Rhythms of the Brain, PDF p. 326).",
      citations: [fig525("basal forebrain (BF): GABA, acetylcholine, glutamate — wake-promoting system")],
    }] },
  },
  {
    id: "pi-2",
    profile: { assertions: [{
      kind: "system-role", species: "comparative",
      text: "Circadian signal of record: the pineal's melatonin output is the sleep/circadian hormone arm of the sleep-promoting system (Cambridge Textbook of Neuroscience for Psychiatrists, Fig. 5.2.5, PDF p. 148).",
      citations: [fig525("pineal gland: melatonin")],
    }] },
  },
  {
    id: "hi-l",
    profile: { assertions: [{
      kind: "connectivity-note", species: "rodent",
      text: "Theta-nested gamma: during each hippocampal theta cycle approximately seven gamma cycles occur, and nested within each is a cell-assembly message (Buzsáki, The Brain from Inside Out, PDF p. 192).",
      citations: [buzsaki("PDF p. 192: '~7 gamma cycles per theta cycle', cell assemblies nested within")],
    }] },
  },
  {
    id: "sn-l",
    profile: { assertions: [{
      kind: "behavioral", species: "comparative",
      text: "Dopamine release in the mesocorticolimbic pathway signals reward and underlies reinforced learning — nigrostriatal and mesolimbic arms of one reward architecture (Filbey, The Neuroscience of Addiction, PDF pp. 68–79).",
      citations: [filbey("ch. 4: 'The release of dopamine signals reward'; dopamine as the primary neurotransmitter of the reward-signaling pathway")],
    }] },
  },
  {
    id: "vta",
    profile: { assertions: [{
      kind: "behavioral", species: "comparative",
      text: "The SEEKING circuitry: VTA dopamine energizes appetitive approach — the foraging/expectancy system Panksepp mapped (Affective Neuroscience, PDF pp. 268, 389).",
      citations: [panksepp("PDF p. 268: 'VTA dopamine systems'; p. 389: converging influences on VTA dopamine neurons")],
    }] },
  },
];

// ── addressing + registry (same law as the quantitative registry) ──
const ROOT_ID = "brain";
const instanceById = new Map(REGION_INSTANCES.map((r) => [r.id, r]));

const registry = new Map<string, QualitativeProfile>();
for (const r of qualitativeRecords) {
  const addressable = r.id === ROOT_ID || instanceById.has(r.id) || STRUCTURES_BY_ID.has(r.id);
  if (!addressable) throw new Error(`qualitative record ${r.id}: id does not resolve to an entity of record (no-orphan law)`);
  registry.set(r.id, r.profile);
  const instance = instanceById.get(r.id);
  if (instance) bindKnowledge(instance, r.profile);
  else if (r.id !== ROOT_ID) bindKnowledge(STRUCTURES_BY_ID.get(r.id)!, r.profile);
}

/** The qualitative profile of record for an id, if authored. */
export function qualitativeFor(id: string): QualitativeProfile | undefined {
  return registry.get(id);
}

/** Ids of record carrying an authored qualitative profile. */
export const authoredQualitativeIds: readonly string[] = [...registry.keys()];
