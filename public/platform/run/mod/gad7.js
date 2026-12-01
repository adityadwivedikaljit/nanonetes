/* GAD-7 (Spitzer et al., 2006). Screening only — not a diagnosis. */
import { runScale } from "./scale-common.js";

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
  refsHtml: `Spitzer, R. L., Kroenke, K., Williams, J. B. W., &amp; Löwe, B. (2006). <em>Archives of General Psychiatry, 63</em>(8), 917–924. <a href='https://doi.org/10.1001/archpsyc.63.8.917' target='_blank' rel='noopener'>doi:10.1001/archpsyc.63.8.917</a>`,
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
