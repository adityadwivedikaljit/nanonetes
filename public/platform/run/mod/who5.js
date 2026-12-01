/* WHO-5 Wellbeing Index (WHO Regional Office for Europe, 1998; Topp et al., 2015). */
import { runScale } from "./scale-common.js";

const ITEMS = [
  "I have felt cheerful and in good spirits",
  "I have felt calm and relaxed",
  "I have felt active and vigorous",
  "I woke up feeling fresh and rested",
  "My daily life has been filled with things that interest me",
].map((text) => ({ text, reverse: false }));

const OPTIONS = ["At no time", "Some of the time", "Less than half the time", "More than half the time", "Most of the time", "All of the time"];

export default {
  id: "who5",
  name: "WHO-5",
  group: "Self-report scales",
  measures: "Subjective wellbeing, past two weeks",
  minutes: 2,
  mode: "scale",
  regions: ["vmpfc", "dlpfc", "hip"],
  refsHtml: `Topp, C. W., Østergaard, S. D., Søndergaard, S., &amp; Bech, P. (2015). <em>Psychotherapy and Psychosomatics, 84</em>(1), 12–28. <a href='https://doi.org/10.1159/000376585' target='_blank' rel='noopener'>doi:10.1159/000376585</a>`,
  brief: [
    "Five simple statements about the last two weeks. A positive instrument — it measures wellbeing, not illness.",
    "A raw total below 13 (or a percentage below 50) suggests the conversation with a professional is worth having.",
  ],
  safety: "A low WHO-5 is a flag for a conversation, not a verdict. Tele-MANAS 14416 (India) is free and 24×7.",
  async mount(stage, T) {
    const { results, raw } = await runScale(stage, T, { items: ITEMS, options: OPTIONS });
    const pct = raw * 4;
    const band = pct <= 28 ? "very poor" : pct <= 50 ? "poor" : pct < 72 ? " middling".trim() : "good";
    return {
      metrics: [
        { key: "pct", label: "Wellbeing index", primary: true, value: pct, display: `${pct} / 100`, hint: `raw ${raw}/25 · band: ${band}` },
        { key: "band", label: "Band", value: null, display: band, hint: "≤50 suggests a clinical conversation" },
      ],
      trials: results,
    };
  },
};
