/* Brief Resilience Scale (Smith et al., 2008). 6 items, scored 1–5 per item, mean 1–5.
   DOI: 10.1080/17437190802251362 */
import { runScale } from "./scale-common.js";
const ITEMS = [
  { text: "I tend to bounce back quickly after hard times.", r: false },
  { text: "I have a hard time making it through stressful events.", r: true },
  { text: "It does not take me long to recover from a stressful event.", r: false },
  { text: "It is hard for me to snap back when something bad happens.", r: true },
  { text: "I usually come through difficult times with little trouble.", r: false },
  { text: "I tend to take a long time to get over set-backs in my life.", r: true },
];
const OPTIONS = ["Strongly disagree", "Disagree", "Neutral", "Agree", "Strongly agree"];
export default {
  id: "brs", name: "Brief Resilience Scale", group: "Self-report scales",
  measures: "Ability to bounce back from stress", minutes: 2, mode: "scale",
  regions: ["dlpfc", "acc", "amy"],
  refs: "Smith et al. (2008). doi:10.1080/17437190802251362. Scored 1–5 (mean of 6 items).",
  brief: ["Six statements about your ability to recover from stress. Higher scores indicate greater resilience."],
  async mount(stage, T) {
    const { results, raw } = await runScale(stage, T, { items: ITEMS, options: OPTIONS });
    const mean = raw / 6;
    const band = mean < 3.0 ? "low resilience" : mean < 4.0 ? "normal resilience" : "high resilience";
    return { metrics: [
      { key: "brs", label: "Resilience (BRS)", primary: true, value: Math.round(mean * 100) / 100, display: mean.toFixed(2) + " / 5", hint: `band: ${band}` },
      { key: "band", label: "Band", value: null, display: band },
    ], trials: results };
  },
};
