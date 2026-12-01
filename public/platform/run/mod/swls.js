/* Satisfaction with Life Scale (Diener, Emmons, Larsen & Griffin, 1985).
   SWLS — 5 items, scored 5–35. Public domain for research/clinical use.
   DOI: 10.1037/0022-3514.49.1.71 */
import { runScale } from "./scale-common.js";

const ITEMS = [
  "In most ways my life is close to my ideal.",
  "The conditions of my life are excellent.",
  "I am satisfied with my life.",
  "So far I have gotten the important things I want in life.",
  "If I could live my life over, I would change almost nothing.",
].map(text => ({ text, reverse: false }));

const OPTIONS = ["Strongly disagree", "Disagree", "Slightly disagree", "Neither agree nor disagree", "Slightly agree", "Agree", "Strongly agree"];

export default {
  id: "swls",
  name: "SWLS",
  group: "Self-report scales",
  measures: "Global life satisfaction",
  minutes: 2,
  mode: "scale",
  regions: ["vmpfc", "dlpfc"],
  refs: "Diener, Emmons, Larsen & Griffin (1985). doi:10.1037/0022-3514.49.1.71. Scored 5–35.",
  brief: [
    "Five statements about your overall life satisfaction. Answer honestly — there are no wrong answers.",
    "Scores 31–35 = highly satisfied; 5–9 = extremely dissatisfied.",
  ],
  async mount(stage, T) {
    const { results, raw } = await runScale(stage, T, { items: ITEMS, options: OPTIONS });
    const band = raw >= 31 ? "high" : raw >= 21 ? "average" : raw >= 15 ? "slightly low" : "low";
    return {
      metrics: [
        { key: "total", label: "SWLS total", primary: true, value: raw, display: `${raw} / 35`, hint: `band: ${band} satisfaction` },
        { key: "band", label: "Band", value: null, display: band },
      ],
      trials: results,
    };
  },
};
