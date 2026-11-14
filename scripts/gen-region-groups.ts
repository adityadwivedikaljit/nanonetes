/**
 * gen-region-groups.ts — derive + curate the whole-brain group graph.
 *
 *   deno run -A scripts/gen-region-groups.ts
 *     → shared/brain/region-groups.json
 *     → public/assets/brain/data/region-groups.json
 *
 * Three layers, all addressed objects in the ontology:
 *   1. Lateralized families — every L/R twin in the data gets a group whose
 *      members are the twins (the group is SIDE-AGNOSTIC; side lives on the
 *      member). Derived from the data, never invented.
 *   2. Lobe families — one per lobe, guaranteeing 100% region coverage.
 *   3. Curated families — anatomical wholes, prefrontal/cingulate/parietal
 *      functional territories (dlPFC, vlPFC, vmPFC, dmPFC, OFC, aPFC, mPFC,
 *      dACC, sgACC, PCC, TPJ, IPL, PPC, FEF, SMA/pre-SMA, PMC, M1, S1, V1,
 *      MT+/V5, A1, FFA/VWFA, PPA, Broca, Wernicke, MTL, Striatum, Basal
 *      ganglia), and canonical intrinsic networks (DMN, CEN/FPCN, Salience,
 *      DAN, VAN, Papez, Reward), each cited.
 */
import { atlasDataFromRaw, type AnchoredPart } from "../shared/models/brain.ts";

const parts: readonly AnchoredPart[] =
  atlasDataFromRaw(JSON.parse(await Deno.readTextFile("public/assets/brain/data/regions.json"))).parts;

type Group = {
  id: string;
  label: string;
  abbr?: string;
  relation: "anatomical" | "functional" | "system";
  members: string[];
  cite: string;
  desc?: string;
};
const groups: Group[] = [];
const push = (g: Group): void => { groups.push(g); };

// ── 1. lateralized families: every abbr with both -l and -r instances ──
const byAbbr = new Map<string, AnchoredPart[]>();
for (const r of parts) {
  const list = byAbbr.get(r.abbr) ?? [];
  byAbbr.set(r.abbr, [...list, r]);
}
for (const [abbr, list] of byAbbr) {
  const sides = new Set(list.map((r) => r.side));
  if (!(sides.has("L") && sides.has("R"))) continue; // only true L/R twins
  push({
    id: abbr.toLowerCase(),
    abbr,
    label: `${list[0]!.name.replace(/ \(L\)| \(R\)/g, "")} — bilateral`,
    relation: "anatomical",
    members: list.map((r) => r.id),
    cite: "Mai, Majtanik & Paxinos, Atlas of the Human Brain (4th ed., 2016) — bilateral homologous pair",
  });
}

// ── 2. lobe families: guaranteed 100% coverage ──
for (const key of ["frontal", "parietal", "temporal", "occipital", "insula", "limbic", "cerebellum", "brainstem"] as const) {
  const label = {
    frontal: "Frontal lobe",
    parietal: "Parietal lobe",
    temporal: "Temporal lobe",
    occipital: "Occipital lobe",
    insula: "Insula",
    limbic: "Limbic lobe & medial ring",
    cerebellum: "Cerebellum",
    brainstem: "Brainstem",
  }[key];
  push({
    id: `lobe-${key}`,
    label: label!,
    relation: "anatomical",
    members: parts.filter((r) => r.lobe === key).map((r) => r.id),
    cite: "Mai, Majtanik & Paxinos, Atlas of the Human Brain (4th ed., 2016) — lobe taxonomy",
  });
}

// ── 3. curated families (prefrontal divisions, functional territories, systems & networks) ──
const F = (
  id: string,
  label: string,
  relation: Group["relation"],
  cite: string,
  members: string[],
  abbr?: string,
  desc?: string,
): void => {
  // members may be region ids OR previously-defined group ids (nesting)
  const unknown = members.filter((m) =>
    !parts.some((r) => r.id === m) && !groups.some((g) => g.id === m)
  );
  if (unknown.length) throw new Error(`family ${id}: unknown region ids ${unknown.join(", ")}`);
  push({
    id,
    label,
    relation,
    members,
    cite,
    ...(abbr ? { abbr } : {}),
    ...(desc ? { desc } : {}),
  });
};

// ── Prefrontal Cortex (PFC) Divisions ──
F("ifg", "Inferior frontal gyrus (IFG)", "anatomical",
  "Mai, Majtanik & Paxinos, Atlas of the Human Brain (4th ed.) — opercular + triangular + orbital parts",
  ["ifgop-l", "ifgtr-l", "ifgor-l"],
  "IFG",
  "Ventrolateral frontal convolution comprising pars opercularis (BA44), pars triangularis (BA45), and pars orbitalis (BA47); core substrate for speech production, syntactic processing, and response inhibition.");

F("vlpfc", "Ventrolateral prefrontal cortex (vlPFC)", "functional",
  "Gazzaniga, Ivry & Mangun, Cognitive Neuroscience (4th ed., ch. 12) — BA44/45/47 territory across the inferior frontal gyrus",
  ["ifgop-l", "ifgtr-l", "ifgor-l"],
  "vlPFC",
  "Ventrolateral prefrontal territory (IFG opercular, triangular, and orbital divisions; BA44/45/47). Supports controlled semantic retrieval, rule maintenance, cognitive reappraisal of emotion, and motor response stopping.");

F("dlpfc", "Dorsolateral prefrontal cortex (dlPFC)", "functional",
  "Gazzaniga, Ivry & Mangun, Cognitive Neuroscience (4th ed., ch. 12); Miller & Cohen (2001) Annu Rev Neurosci — BA9/46 territory across middle and superior frontal gyri and inferior frontal sulcus",
  ["ba9-l", "mfg-l", "ifs-l"],
  "dlPFC",
  "Dorsolateral prefrontal convexity (BA9/46 across the middle frontal gyrus and inferior frontal sulcus). Central hub of active working-memory manipulation, goal maintenance, top-down attentional control, and cognitive set-shifting.");

F("vmpfc", "Ventromedial prefrontal cortex (vmPFC)", "functional",
  "Damasio (1996) Phil Trans R Soc B; Hiser & Koenigs (2018) Biol Psychiatry — medial orbitofrontal, gyrus rectus, subcallosal/subgenual (BA25), and ventral frontopolar (BA10/11) territory",
  ["fp-m", "sg-l", "ba25-m", "scg-m", "ptg-m", "ba10-l", "ba11-l"],
  "vmPFC",
  "Ventromedial prefrontal territory spanning gyrus rectus, medial orbitofrontal cortex, ventral frontopolar cortex (BA10/11), and subgenual/subcallosal cingulate (BA25). Integrates subjective value, somatic markers, fear extinction, and self-referential affect.");

F("dmpfc", "Dorsomedial prefrontal cortex (dmPFC)", "functional",
  "Amodio & Frith (2006) Nat Rev Neurosci; Etkin et al. (2011) Trends Cogn Sci — medial superior frontal gyrus, paracingulate cortex, BA8/9 medial bank, and pre-SMA",
  ["sfg-l", "sma-m", "pcg-m", "ba8-l", "ba9-l"],
  "dmPFC",
  "Dorsomedial prefrontal territory encompassing the medial superior frontal gyrus, paracingulate cortex (BA32), and medial BA8/9. Supports mentalizing (Theory of Mind), social inference, conflict monitoring, and conscious appraisal of threat.");

F("ofc", "Orbitofrontal cortex (OFC)", "functional",
  "Rolls (2004) Brain Cogn; Wallis (2007) Annu Rev Neurosci — orbital gyri, gyrus rectus, orbital IFG, olfactory sulcus, and BA11",
  ["ofg-l", "sg-l", "ifgor-l", "olfs-l", "ba11-l"],
  "OFC",
  "Ventral prefrontal surface resting on the orbital plates (orbital gyri, gyrus rectus, pars orbitalis, BA11/47). Encodes outcome value, reversal learning, reward-punishment contingencies, and sensory-specific satiety.");

F("apfc", "Anterior / Rostrolateral prefrontal cortex (aPFC / RLPFC)", "functional",
  "Ramnani & Owen (2004) Nat Rev Neurosci; Koechlin et al. (1999) Nature — frontal pole, frontomarginal gyrus, and BA10",
  ["fp-m", "fmg-l", "ba10-l"],
  "aPFC",
  "Rostralmost prefrontal territory (frontopolar cortex BA10 and frontomarginal gyrus). Apex of the rostro-caudal executive hierarchy: cognitive branching, prospective memory, subgoal integration, and counterfactual prospection.");

F("mpfc", "Medial prefrontal cortex (mPFC)", "functional",
  "Euston, Gruber & McNaughton (2012) Neuron — full medial prefrontal wall from dmPFC and anterior cingulate to vmPFC",
  ["fp-m", "sfg-l", "sg-l", "pcg-m", "cg-m", "ba24-m", "ba25-m", "scg-m", "ptg-m", "ba10-l"],
  "mPFC",
  "Medial wall of the prefrontal lobe spanning dorsomedial (dmPFC) and ventromedial (vmPFC) divisions alongside rostral/paracingulate cortex. Core anterior hub of the Default Mode Network, autobiographical self-representation, and value-guided decision making.");

F("pfc", "Prefrontal cortex (PFC)", "anatomical",
  "Fuster, The Prefrontal Cortex (5th ed.) — frontal pole + superior/middle/inferior/orbital frontal gyri + BA8/9/10/11/44/45/24/25 + nested dlPFC/vlPFC/vmPFC/dmPFC/OFC territories",
  ["fp-m", "sfg-l", "mfg-l", "ifgop-l", "ifgtr-l", "ifgor-l", "ofg-l", "sg-l", "fmg-l", "sfs-l", "ifs-l", "ba8-l", "ba9-l", "ba10-l", "ba11-l", "ba44-l", "ba45-l", "vlpfc", "dlpfc", "vmpfc", "dmpfc", "ofc", "apfc", "mpfc"],
  "PFC",
  "The complete prefrontal association cortex anterior to premotor areas: orchestrates executive control, working memory, value computation, goal-directed planning, and behavioural inhibition.");

// ── Cingulate & Medial Divisions ──
F("dacc", "Dorsal anterior / anterior midcingulate cortex (dACC / aMCC)", "functional",
  "Shackman et al. (2011) Nat Rev Neurosci; Vogt (2005) Nat Rev Neurosci — BA24/32 anterior/midcingulate and paracingulate cortex",
  ["cg-m", "ba24-m", "pcg-m"],
  "dACC",
  "Dorsal anterior cingulate / anterior midcingulate cortex (BA24/32 and paracingulate bank). Central hub of conflict monitoring, error detection (ERN), cognitive effort allocation, pain affect, and adaptive control.");

F("midcingulate-anterior", "Anterior midcingulate cortex (BA24/32)", "anatomical",
  "BA 24/32 — anterior cingulate (midcingulate in the Vogt nomenclature)",
  ["ba24-m", "cg-m"],
  "aMCC",
  "Anterior midcingulate division (BA24/32): integrates negative affect, pain, and cognitive control demands to bias motor and autonomic output.");

F("sgacc", "Subgenual anterior cingulate cortex (sgACC / BA25)", "functional",
  "Mayberg et al. (2005) Neuron; Drevets et al. (2008) — BA25 subgenual cingulate, subcallosal and paraterminal gyri",
  ["ba25-m", "scg-m", "ptg-m"],
  "sgACC",
  "Subgenual cingulate region beneath the genu of the corpus callosum (BA25, subcallosal and paraterminal gyri). Regulates visceromotor autonomic tone, sadness/dysphoria, and HPA-axis stress reactivity; primary target of DBS for treatment-resistant depression.");

F("subgenual", "Subgenual cingulate cortex (BA25)", "anatomical",
  "BA 25 — subgenual cingulate (posterior-subgenual territory)",
  ["ba25-m"],
  "BA25");

F("pcc", "Posterior cingulate & retrosplenial cortex (PCC / RSC)", "functional",
  "Leech & Sharp (2014) Brain — posterior cingulate (BA23/31) and isthmus / retrosplenial cortex",
  ["cg-m-2", "ba23-m", "icg-m"],
  "PCC",
  "Posterior cingulate gyrus (BA23/31) and retrosplenial isthmus. Posterior core hub of the Default Mode Network; supports autobiographical memory retrieval, spatial scene construction, and internally directed thought.");

F("cingulate-posterior", "Posterior cingulate cortex", "anatomical",
  "cingulate gyrus, posterior division (MNI y −40)",
  ["cg-m-2"]);

F("cingulate", "Cingulate cortex (full belt)", "anatomical",
  "Mai, Majtanik & Paxinos (4th ed.) — anterior + posterior + isthmus + BA23/24/25 + paracingulate",
  ["cg-m", "cg-m-2", "icg-m", "pcg-m", "ba23-m", "ba24-m", "ba25-m"],
  "Cing",
  "Full limbic cingulate belt arching around the corpus callosum from subgenual BA25 and anterior BA24/32 through posterior BA23/31 to the parahippocampal isthmus.");

// ── Parietal, Temporal & Association Territories ──
F("tpj", "Temporoparietal junction (TPJ)", "functional",
  "Corbetta & Shulman (2002) Nat Rev Neurosci; Saxe & Kanwisher (2003) NeuroImage — supramarginal + angular gyri (BA39/40) + posterior superior temporal sulcus",
  ["smg-l", "ang-l", "ba39-l", "ba40-l", "sts-l"],
  "TPJ",
  "Multimodal association zone at the intersection of the inferior parietal lobule (supramarginal BA40, angular BA39) and posterior superior temporal sulcus. Drives stimulus-driven attentional reorienting (Ventral Attention Network) and Theory of Mind attribution.");

F("ipl", "Inferior parietal lobule (IPL)", "anatomical",
  "Mai, Majtanik & Paxinos (4th ed.) — supramarginal gyrus (BA40) + angular gyrus (BA39)",
  ["smg-l", "ang-l", "ba39-l", "ba40-l"],
  "IPL",
  "Inferior parietal lobule comprising the supramarginal (BA40) and angular (BA39) gyri: phonological working memory, tool-use praxis, semantic integration, numerical cognition, and episodic retrieval.");

F("ppc", "Posterior parietal cortex (PPC)", "functional",
  "Andersen & Buneo (2002) Annu Rev Neurosci — superior parietal lobule, intraparietal sulcus, inferior parietal lobule, and precuneus",
  ["spl-l", "ips-l", "smg-l", "ang-l", "pcun-m", "ba39-l", "ba40-l"],
  "PPC",
  "Dorsal and lateral parietal association cortex (SPL, IPS, IPL, precuneus): sensorimotor coordinate transformations, visuospatial attention, saccade/reach planning, and working-memory capacity.");

F("precuneus", "Precuneus", "anatomical",
  "precuneus — medial parietal",
  ["pcun-m"]);

// ── Motor, Premotor, Oculomotor & Somatosensory Territories ──
F("fef", "Frontal eye field (FEF / BA8)", "functional",
  "Paus (1996) Neuropsychologia; Glasser et al. (2016) Nature — BA8 at the caudal middle/superior frontal sulcus and precentral junction",
  ["ba8-l", "sfs-l", "prg-l"],
  "FEF",
  "Oculomotor and attentional control field at the junction of the superior frontal sulcus and precentral gyrus (BA8): voluntary saccade generation, antisaccade suppression, and covert spatial attention.");

F("sma-complex", "Supplementary motor complex (SMA / pre-SMA)", "functional",
  "Nachev, Kennard & Husain (2008) Nat Rev Neurosci — supplementary motor area (medial BA6) and paracentral lobule",
  ["sma-m", "ba6-l", "pcl-m"],
  "SMA",
  "Medial premotor territory (SMA proper and rostral pre-SMA): internally generated movement sequences, bimanual coordination, response-conflict resolution, and stopping initiation.");

F("pmc", "Premotor cortex (PMC / BA6)", "functional",
  "Rizzolatti & Luppino (2001) Neuron — lateral dorsal/ventral premotor cortex (BA6) and precentral gyrus",
  ["ba6-l", "prg-l", "prg-r"],
  "PMC",
  "Lateral premotor strip (BA6): sensory-guided movement selection, visuomotor transformations, and action observation.");

F("m1", "Primary motor cortex (M1 / BA4)", "functional",
  "Kandel, Principles of Neural Science (6th ed.) — precentral gyrus (BA4) and anterior paracentral lobule",
  ["prg-l", "prg-r", "ba4-r", "pcl-m"],
  "M1",
  "Somatotopically organized primary motor strip along the precentral gyrus and paracentral lobule (BA4): direct corticospinal execution of voluntary movement.");

F("motor", "Motor execution system", "functional",
  "primary motor strip (BA4), premotor (BA6), SMA, paracentral lobule",
  ["ba4-r", "ba6-l", "prg-l", "prg-r", "sma-m", "pcl-m"]);

F("s1", "Primary somatosensory cortex (S1 / BA1–3)", "functional",
  "Kaas (1983) Physiol Rev — postcentral gyrus (BA3a, 3b, 1, 2) and posterior paracentral lobule",
  ["pog-l", "ba1-r", "pcl-m"],
  "S1",
  "Primary somatosensory strip along the postcentral gyrus (BA3b/3a/1/2): contralateral tactile discrimination, proprioception, and two-point localization.");

F("somatosensory", "Somatosensory system", "functional",
  "postcentral gyrus + BA1",
  ["pog-l", "ba1-r"]);

// ── Visual, Auditory & Language Territories ──
F("v1", "Primary visual cortex (V1 / Striate / BA17)", "functional",
  "Wandell, Dumoulin & Brewer (2007) Neuron — calcarine sulcus and surrounding cuneus/lingual banks (BA17)",
  ["ba17-m", "cs-m", "cun-m", "lgg-m"],
  "V1",
  "Retinotopically mapped primary visual (striate) cortex lining the calcarine sulcus (BA17): earliest cortical stage of orientation, spatial-frequency, contrast, and binocular disparity processing.");

F("mt-v5", "Middle temporal visual motion complex (MT+ / V5)", "functional",
  "Kolster et al. (2010) J Neurosci; Born & Bradley (2005) Annu Rev Neurosci — ascending limb of inferior temporal sulcus and lateral occipitotemporal junction",
  ["mog-l", "tos-l", "its-l", "ba18-m"],
  "MT+/V5",
  "Extrastriate motion-selective complex at the temporo-occipital junction: coherent motion perception, speed/direction discrimination, and optic-flow integration.");

F("ffa", "Ventral occipitotemporal & fusiform complex (FFA / VWFA / BA37)", "functional",
  "Kanwisher, McDermott & Chun (1997) J Neurosci; Dehaene & Cohen (2011) Trends Cogn Sci — fusiform gyrus, BA37, and inferior temporal/occipital cortex",
  ["fug-l", "ba37-l", "itg-l", "iog-l"],
  "FFA/VWFA",
  "Ventral visual stream territory along the lateral fusiform gyrus and occipitotemporal cortex (BA37): invariant face recognition (FFA), visual word-form orthographic decoding (VWFA), and high-level object categorization.");

F("ppa", "Parahippocampal place area (PPA)", "functional",
  "Epstein & Kanwisher (1998) Nature — posterior parahippocampal gyrus, collateral sulcus, and anterior lingual gyrus",
  ["phg-l", "cos-l", "lgg-m"],
  "PPA",
  "Scene-selective region spanning the posterior parahippocampal cortex and collateral sulcus: encodes local spatial layout, landmarks, and environmental geometry.");

F("visual", "Visual cortex", "anatomical",
  "primary (BA17) + association (BA18) + cuneus + lingual gyrus",
  ["ba17-m", "ba18-m", "cun-m", "lgg-m", "ocp-m"]);

F("occipital-gyri", "Occipital gyri", "anatomical",
  "superior/middle/inferior occipital gyri",
  ["sog-l", "mog-l", "iog-l"]);

F("a1", "Primary & belt auditory cortex (A1 / Heschl / BA41–42)", "functional",
  "Hackett (2011) Hear Res — transverse temporal gyrus of Heschl (BA41/42), planum temporale, and planum polare",
  ["ttg-l", "ba41-l", "pte-l", "ppo-l"],
  "A1",
  "Tonotopically organized auditory core on Heschl's gyrus (BA41) and surrounding belt on the superior temporal plane (BA42, planum temporale, planum polare): pitch, spectrotemporal modulation, and early phonetic decoding.");

F("broca", "Broca's area (IFG opercular & triangular / BA44–45)", "functional",
  "Friederici (2011) Physiol Rev; Hagoort (2005) Trends Cogn Sci — pars opercularis (BA44) and pars triangularis (BA45)",
  ["ifgop-l", "ifgtr-l", "ba44-l", "ba45-l"],
  "Broca",
  "Classical anterior language zone in the left inferior frontal gyrus (pars opercularis BA44 and pars triangularis BA45): hierarchical syntactic structure building, phonological-articulatory sequencing, and controlled semantic selection.");

F("wernicke", "Wernicke's area (posterior STG & planum temporale / BA22)", "functional",
  "Binder et al. (2009) Cereb Cortex; Hickok & Poeppel (2007) Nat Rev Neurosci — posterior superior temporal gyrus (BA22), planum temporale, and supramarginal junction",
  ["ba22-l", "stg-l", "pte-l", "smg-l"],
  "Wernicke",
  "Posterior perisylvian language comprehension zone (BA22, posterior STG, planum temporale): spectrotemporal speech-to-phoneme mapping, lexical-semantic access, and auditory-motor integration.");

F("language", "Language network (perisylvian dorsal & ventral streams)", "functional",
  "Hickok & Poeppel (2007) Nat Rev Neurosci; Friederici (2011) — Broca (IFG/BA44-45) + Wernicke (STG/BA22/PT) + angular/supramarginal + middle temporal semantic hub",
  ["ifgop-l", "ifgtr-l", "ba44-l", "ba45-l", "ba22-l", "stg-l", "pte-l", "smg-l", "ang-l", "mtg-l", "ba21-l"],
  "Lang",
  "Complete perisylvian language network linking inferior frontal (BA44/45) and temporoparietal (BA22, PT, SMG, Angular, MTG) nodes across dorsal phonological-articulatory and ventral lexical-semantic streams.");

F("temporal-gyri", "Temporal gyri", "anatomical",
  "superior/middle/inferior temporal, fusiform, inferior temporal area BA37",
  ["stg-l", "mtg-l", "itg-l", "fug-l", "pte-l"]);

F("temporal-pole", "Temporal pole", "anatomical",
  "anterior temporal pole (left instance of record)",
  ["tp-l"]);

// ── Medial Temporal Lobe & Subcortical Complexes ──
F("mtl", "Medial temporal lobe memory system (MTL)", "functional",
  "Squire, Stark & Clark (2004) Annu Rev Neurosci — bilateral hippocampus, amygdala, parahippocampal, entorhinal (BA28), perirhinal/rhinal, and uncus",
  ["hi-l", "hi-r", "amg-l", "amg-r", "phg-l", "ec-l", "un-l", "ba28-l", "hf-l", "rhs-l"],
  "MTL",
  "Medial temporal declarative memory and emotional-tagging complex (bilateral hippocampus, amygdala, entorhinal BA28, parahippocampal cortex, uncus): episodic encoding, pattern separation/completion, spatial navigation, and affective consolidation.");

F("medial-temporal", "Medial temporal complex", "anatomical",
  "hippocampus, amygdala, entorhinal & parahippocampal cortex",
  ["hi-l", "amg-l", "ec-l", "phg-l"]);

F("striatum", "Striatum", "anatomical",
  "caudate + putamen",
  ["cd-l", "pu-l"]);

F("dorsal-striatum", "Dorsal striatum (caudate & putamen, bilateral)", "functional",
  "Balleine, Delgado & Hikosaka (2007) J Neurosci — bilateral caudate nucleus and putamen",
  ["cd-l", "cd-r", "pu-l", "pu-r"],
  "dStriatum",
  "Bilateral dorsal striatal input stage of the basal ganglia: goal-directed action-outcome contingency learning (caudate/dorsomedial) and stimulus-response habit automation (putamen/dorsolateral).");

F("lentiform", "Lentiform nucleus", "anatomical",
  "putamen + external globus pallidus",
  ["pu-l", "egp-l"]);

F("basal-ganglia", "Basal ganglia (bilateral)", "anatomical",
  "Alexander, DeLong & Strick (1986) Annu Rev Neurosci — bilateral caudate, putamen, globus pallidus, and substantia nigra",
  ["cd-l", "cd-r", "pu-l", "pu-r", "egp-l", "egp-r", "sn-l", "sn-r"],
  "BG",
  "Subcortical forebrain and midbrain nuclei (caudate, putamen, globus pallidus, substantia nigra): parallel cortico-basal ganglia-thalamocortical loops governing action selection, procedural learning, and reinforcement gating.");

F("caudate", "Caudate nucleus", "anatomical",
  "caudate nucleus (left instance of record)",
  ["cd-l"]);

F("ventricles", "Ventricular system", "anatomical",
  "lateral ventricle, 3rd, 4th, aqueduct",
  ["lv-l", "3v-m", "4v-m", "aq-m"]);

F("brainstem-core", "Brainstem core", "anatomical",
  "midbrain, pons, medulla, red nucleus, substantia nigra, superior & inferior colliculi",
  ["mb-mes-m", "pons-m", "md-m", "rn-l", "rn-r", "sn-l", "sn-r", "sc-r", "ic-r"]);

F("diencephalon-endocrine", "Diencephalon & neuroendocrine axis", "anatomical",
  "bilateral thalamus, pituitary, pineal, mammillary body, optic chiasm",
  ["th-l", "th-r", "pit-m", "ep-m", "mb-l", "och-m"],
  "Dienceph",
  "Thalamic relay nuclei, hypothalamic mammillary bodies, optic chiasm, pituitary neuroendocrine axis, and pineal circadian gland.");

F("olfactory", "Olfactory system", "anatomical",
  "olfactory bulb + sulcus",
  ["ob-l", "olfs-l"]);

F("insular", "Insula & circular sulcus", "anatomical",
  "bilateral insula proper with circular insular sulcus and claustrum",
  ["ins-l", "ins-r", "cis-l", "cl-l", "cl-r"]);

F("sylvian", "Sylvian fissure (lateral sulcus)", "anatomical",
  "the lateral sulcus separating frontal/temporal opercula",
  ["lf-l"]);

// ── Canonical Intrinsic Cognitive Networks (Yeo-7 & Triple-Network Model) ──
F("dmn", "Default mode network (DMN)", "system",
  "Raichle et al. (2001) PNAS; Yeo et al. (2011) J Neurophysiol — medial prefrontal + posterior cingulate/precuneus + angular + lateral temporal + bilateral hippocampal formation",
  ["fp-m", "ba10-l", "cg-m-2", "ba23-m", "pcun-m", "ang-l", "ba39-l", "hi-l", "hi-r", "phg-l", "mtg-l"],
  "DMN",
  "Canonical task-negative intrinsic network anchored in the posterior cingulate/precuneus (PCC/PCun), ventromedial/anterior prefrontal cortex (vmPFC/BA10), angular gyrus, and hippocampal formation. Active during autobiographical memory, prospection, mentalizing, and mind-wandering; suppressed during externally focused executive demand.");

F("cen", "Central executive / Frontoparietal control network (CEN / FPCN)", "system",
  "Menon (2011) Trends Cogn Sci; Yeo et al. (2011) J Neurophysiol — dorsolateral prefrontal cortex (BA9/MFG/IFS) + posterior parietal cortex (IPS/IPL/SPL)",
  ["ba9-l", "mfg-l", "ifs-l", "smg-l", "ang-l", "ips-l", "spl-l", "ba39-l", "ba40-l"],
  "CEN/FPCN",
  "Frontoparietal executive control network linking dorsolateral prefrontal cortex (dlPFC) and posterior parietal cortex (IPS/IPL). Dynamically couples with task-relevant sensory/motor systems to maintain working-memory representations, rules, and goal-directed control.");

F("salience", "Salience / Cingulo-opercular network (SN)", "system",
  "Seeley et al. (2007) J Neurosci; Menon & Uddin (2010) Brain Struct Funct — bilateral anterior insula + dorsal anterior cingulate (dACC/BA24) + bilateral amygdala & thalamus",
  ["ins-l", "ins-r", "cg-m", "ba24-m", "pcg-m", "amg-l", "amg-r", "th-l", "th-r"],
  "Salience",
  "Anchored in the anterior insula and dorsal anterior cingulate cortex (dACC) with subcortical nodes in the amygdala and thalamus. Detects homeostatically, emotionally, or cognitively salient events and switches brain state from the Default Mode Network to the Central Executive Network.");

F("dan", "Dorsal attention network (DAN)", "system",
  "Corbetta & Shulman (2002) Nat Rev Neurosci; Yeo et al. (2011) — intraparietal sulcus (IPS) + superior parietal lobule (SPL) + frontal eye field (FEF / BA8)",
  ["ips-l", "spl-l", "ba8-l", "sfs-l", "prg-l"],
  "DAN",
  "Bilateral dorsal frontoparietal network (IPS, SPL, FEF): mediates voluntary, top-down endogenous orientation of visuospatial attention and eye movements toward task-relevant locations and features.");

F("van", "Ventral attention network (VAN)", "system",
  "Corbetta & Shulman (2002) Nat Rev Neurosci; Yeo et al. (2011) — temporoparietal junction (TPJ: SMG/ANG) + ventral frontal cortex (IFG/insula)",
  ["smg-l", "ang-l", "ba40-l", "ifgtr-l", "ifgop-l", "ins-l"],
  "VAN",
  "Ventral frontoparietal network (TPJ and ventral frontal/insular cortex): acts as a circuit-breaker that detects unexpected, behaviourally relevant stimuli outside the current focus of attention.");

F("papez", "Papez episodic memory circuit", "system",
  "Papez (1937) Arch Neurol Psychiatr; Kandel, Principles of Neural Science (6th ed., ch. 66) — hippocampus → fornix → mammillary body → anterior thalamus → cingulate → parahippocampal/entorhinal → hippocampus",
  ["hi-l", "hi-r", "fx-m", "mb-l", "th-l", "th-r", "cg-m", "cg-m-2", "icg-m", "phg-l", "ec-l"],
  "Papez",
  "Classical limbic loop linking hippocampal formation, fornix, mammillary bodies, anterior thalamic nuclei, cingulate cortex, and parahippocampal/entorhinal cortex; essential for episodic memory consolidation.");

F("reward-circuit", "Mesocorticolimbic reward & valuation pathway", "system",
  "Haber & Knutson (2010) Neuropsychopharmacology; Filbey, Neuroscience of Addiction — midbrain/SN dopaminergic nuclei → striatum (caudate/putamen) → amygdala → OFC/vmPFC/dACC/dlPFC",
  ["sn-l", "sn-r", "mb-mes-m", "cd-l", "cd-r", "pu-l", "pu-r", "amg-l", "amg-r", "ofg-l", "sg-l", "ba25-m", "fp-m", "cg-m", "ba9-l"],
  "Reward",
  "Cortico-basal ganglia-midbrain valuation circuit: computes reward prediction errors, incentive salience, subjective expected value, and effort-cost trade-offs.");

// ── coverage law: every region is a member of at least one group ──
const covered = new Set(groups.flatMap((g) => g.members));
const uncovered = parts.filter((r) => !covered.has(r.id));
if (uncovered.length) {
  throw new Error(`coverage law violated — parts without a group: ${uncovered.map((r) => r.id).join(", ")}`);
}

const out = {
  generatedBy: "scripts/gen-region-groups.ts",
  dataLimitations: [
    "The atlas build (fsaverage extraction) is LEFT-DOMINANT for cortical surface rows; bilateral subcortical/insular pairs (thalamus, caudate, putamen, pallidum, hippocampus, amygdala, red nucleus, substantia nigra, dentate nucleus, insula, claustrum) carry both L and R instances.",
    "IFG parts (opercularis/triangularis/orbitalis) exist LEFT-only, so VLPFC resolves to 3 left members; DLPFC includes BA9, MFG, and IFS.",
  ],
  groups,
};
const jsonText = JSON.stringify(out, null, 2) + "\n";
await Deno.writeTextFile(new URL("../shared/brain/region-groups.json", import.meta.url), jsonText);
await Deno.writeTextFile(new URL("../public/assets/brain/data/region-groups.json", import.meta.url), jsonText);
console.log(`region-groups.json: ${groups.length} groups · coverage ${covered.size}/${parts.length} · written to shared/brain/ and public/assets/brain/data/`);
