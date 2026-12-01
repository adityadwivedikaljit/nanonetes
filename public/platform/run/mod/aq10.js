/* AQ-10 Autism Spectrum Quotient — Short Form (Allison, Auyeung & Baron-Cohen, 2012).
   DOI: 10.1037/a0026352. 10 items, scored 0 or 1 each, total 0–10. */
import { runScale } from "./scale-common.js";

const ITEMS = [
  { text: "I often notice small sounds when others do not.", agree_is_positive: true },
  { text: "I usually concentrate more on the whole picture, rather than the small details.", agree_is_positive: false },
  { text: "I find it easy to do more than one thing at once.", agree_is_positive: false },
  { text: "If there is an interruption, I can switch back to what I was doing very quickly.", agree_is_positive: false },
  { text: "I find it easy to 'read between the lines' when someone is talking to me.", agree_is_positive: false },
  { text: "I know how to tell if someone listening to me is getting bored.", agree_is_positive: false },
  { text: "When I'm reading a story I find it difficult to work out the characters' intentions.", agree_is_positive: true },
  { text: "I like to collect information about categories of things (e.g. types of car, types of bird, types of train, types of plant).", agree_is_positive: true },
  { text: "I find it easy to work out what someone is thinking or feeling just by looking at their face.", agree_is_positive: false },
  { text: "I find it difficult to work out people's intentions.", agree_is_positive: true },
];

const OPTIONS = ["Definitely agree", "Slightly agree", "Slightly disagree", "Definitely disagree"];

export default {
  id: "aq10",
  name: "AQ-10",
  group: "Self-report scales",
  measures: "Autism spectrum traits",
  minutes: 2,
  mode: "scale",
  regions: ["dlpfc", "vmpfc", "fug"],
  refs: "Allison, Auyeung & Baron-Cohen (2012). doi:10.1037/a0026352. Scored 0–10; ≥ 6 warrants referral.",
  brief: [
    "Ten statements about social communication, imagination and attention to detail. Answer based on how you typically feel or behave.",
    "A score of 6 or above suggests further assessment by a qualified clinician may be helpful. This is a screening tool, not a diagnosis.",
  ],
  async mount(stage, T) {
    const { results, raw } = await runScale(stage, T, { items: ITEMS, options: OPTIONS });
    const band = raw >= 6 ? "above threshold" : "below threshold";
    return {
      metrics: [
        { key: "total", label: "AQ-10 total", primary: true, value: raw, display: `${raw} / 10`, hint: `band: ${band}` },
        { key: "threshold", label: "Threshold", value: null, display: band },
      ],
      trials: results,
    };
  },
};
