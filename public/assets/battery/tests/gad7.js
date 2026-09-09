/* GAD-7 (Spitzer et al., 2006). Screening only — not a diagnosis. */
import { runScale } from "./_scale.js";

const ITEMS = [
  "Feeling nervous, anxious, or on edge",
  "Not being able to stop or control worrying",
  "Worrying too much about different things",
  "Trouble relaxing",
  "Being so restless that it's hard to sit still",
  "Becoming easily annoyed or irritable",
  "Feeling afraid, as if something awful might happen",
].map((text) => ({ text, reverse: false }));

const OPTIONS = ["Not at all", "Several days", "More than half the days", "Nearly every day"];

export default {
  id: "gad7",
  name: "GAD-7",
  group: "Self-report scales",
  measures: "Anxiety screening, past two weeks",
  minutes: 2,
  mode: "scale",
  regions: ["amy", "acc", "ins", "dlpfc"],
  refs: "Spitzer et al. (2006); scored 0–21 with bands at 5/10/15",
  brief: [
    "Seven questions about the last two weeks. Over the last two weeks, how often have you been bothered by each problem?",
    "A screening score opens a conversation; it does not close one.",
  ],
  safety: "If anxiety is interfering with your day, Tele-MANAS 14416 (India) is free and 24×7.",
  async mount(stage, T) {
    const { results, raw } = await runScale(stage, T, { items: ITEMS, options: OPTIONS });
    const band = raw <= 4 ? "minimal" : raw <= 9 ? "mild" : raw <= 14 ? "moderate" : "severe";
    return {
      metrics: [
        { key: "total", label: "GAD-7 total", primary: true, value: raw, display: `${raw} / 21`, hint: `band: ${band}` },
        { key: "band", label: "Band", value: null, display: band },
      ],
      trials: results,
    };
  },
};
