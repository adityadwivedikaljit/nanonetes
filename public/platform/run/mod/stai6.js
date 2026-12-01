/* STAI-6 short form (Marteau & Bekker, 1992), from the Spielberger State-Trait
   Anxiety Inventory. Items 1, 4, 5 reverse-scored; reported 20–80. */
import { runScale } from "./scale-common.js";

const ITEMS = [
  { text: "I feel calm", reverse: true },
  { text: "I feel tense", reverse: false },
  { text: "I feel upset", reverse: false },
  { text: "I feel relaxed", reverse: true },
  { text: "I feel content", reverse: true },
  { text: "I feel worried", reverse: false },
];

const OPTIONS = ["Not at all", "Somewhat", "Moderately so", "Very much so"];

export default {
  id: "stai6",
  name: "STAI-6",
  group: "Self-report scales",
  measures: "State anxiety, right now",
  minutes: 1,
  mode: "scale",
  regions: ["amy", "acc", "ins"],
  refs: "Marteau & Bekker (1992); 20–80, three reverse-scored items",
  brief: [
    "Six questions about how you feel at this moment. It takes under a minute — which makes it ideal for sampling repeatedly: before and after a meeting, a session, a commute.",
    "Run it again later and compare: state anxiety is, by design, a moving number.",
  ],
  async mount(stage, T) {
    const { results, raw } = await runScale(stage, T, { items: ITEMS, options: OPTIONS });
    const normed = Math.round(20 + ((raw - 6) / 18) * 60);
    const band = normed <= 34 ? "low state anxiety" : normed <= 44 ? "moderate" : "high state anxiety";
    return {
      metrics: [
        { key: "normed", label: "State anxiety", primary: true, value: normed, display: `${normed} / 80`, hint: `band: ${band}` },
        { key: "raw", label: "Raw total", value: raw, display: `${raw} / 24` },
        { key: "band", label: "Band", value: null, display: band },
      ],
      trials: results,
    };
  },
};
