/* Perceived Stress Scale-4 (Cohen, 1983; Warttig et al., 2013 short form). 4 items. */
import { runScale } from "./scale-common.js";
const ITEMS = [
  { text: "In the last month, how often have you felt that you were unable to control the important things in your life?", r: false },
  { text: "In the last month, how often have you felt confident about your ability to handle your personal problems?", r: true },
  { text: "In the last month, how often have you felt that things were going your way?", r: true },
  { text: "In the last month, how often have you felt that difficulties were piling up so high that you could not overcome them?", r: false },
];
const OPTIONS = ["Never", "Almost never", "Sometimes", "Fairly often", "Very often"];
export default {
  id: "pss4", name: "Perceived Stress Scale-4", group: "Self-report scales",
  measures: "Perceived stress (ultra-short)", minutes: 1, mode: "scale",
  regions: ["amy", "acc", "vmpfc"],
  refs: "Cohen (1983); Warttig et al. (2013) 4-item short form validation. Scored 0–16.",
  brief: ["Four questions about stress in the last month. The shortest validated stress measure."],
  async mount(stage, T) {
    const { results, raw } = await runScale(stage, T, { items: ITEMS, options: OPTIONS });
    const band = raw <= 5 ? "low" : raw <= 10 ? "moderate" : "high";
    return { metrics: [
      { key: "total", label: "PSS-4 total", primary: true, value: raw, display: `${raw} / 16`, hint: `band: ${band}` },
      { key: "band", label: "Band", value: null, display: band },
    ], trials: results };
  },
};
