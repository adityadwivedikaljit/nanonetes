/* Grit Scale — Short Form (Duckworth & Quinn, 2009). 8 items, scored 1–5 per item.
   DOI: 10.1037/a0014261. */
import { runScale } from "./scale-common.js";

const ITEMS = [
  { text: "I finish whatever I begin.", reverse: false },
  { text: "New ideas and projects sometimes distract me from previous ones.", reverse: true },
  { text: "I am a hard worker.", reverse: false },
  { text: "I have been obsessed with a certain idea or project for a short time but later lost interest.", reverse: true },
  { text: "I have overcome setbacks to conquer an important challenge.", reverse: false },
  { text: "I become interested in different pursuits every few months.", reverse: true },
  { text: "I am diligent.", reverse: false },
  { text: "I have difficulty maintaining my focus on projects that take more than a few months to complete.", reverse: true },
];

const OPTIONS = ["Not at all like me", "Not much like me", "Somewhat like me", "Mostly like me", "Very much like me"];

export default {
  id: "grit",
  name: "Grit Scale (short)",
  group: "Self-report scales",
  measures: "Perseverance and passion for long-term goals",
  minutes: 2,
  mode: "scale",
  regions: ["dlpfc", "acc", "fpc"],
  refs: "Duckworth & Quinn (2009). doi:10.1037/a0014261. Scored 1–5 (mean).",
  brief: [
    "Eight statements about perseverance and consistency of interest. Answer as honestly as possible.",
    "Grit predicts long-term achievement across domains — it measures your ability to sustain effort and interest over years.",
  ],
  async mount(stage, T) {
    const { results, raw } = await runScale(stage, T, { items: ITEMS, options: OPTIONS });
    const scored = results.map(r => ({ ...r, score: r.value }));
    const mean = scored.reduce((a, r) => a + r.score, 0) / scored.length;
    const grit = Math.round(mean * 100) / 100;
    const band = grit >= 4.25 ? "extremely gritty" : grit >= 3.75 ? "high" : grit >= 3.25 ? "moderate" : grit >= 2.75 ? "low-moderate" : "low";
    return {
      metrics: [
        { key: "grit", label: "Grit score", primary: true, value: grit, display: grit.toFixed(2) + " / 5", hint: `band: ${band}` },
        { key: "band", label: "Band", value: null, display: band },
      ],
      trials: scored.map(r => ({ item: r.item, text: r.text, value: r.value, score: r.score })),
    };
  },
};
