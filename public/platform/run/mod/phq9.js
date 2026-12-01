/* PHQ-9 (Kroenke, Spitzer & Williams, 2001). Screening only — not a diagnosis. */
import { runScale } from "./scale-common.js";

const ITEMS = [
  "Little interest or pleasure in doing things",
  "Feeling down, depressed, or hopeless",
  "Trouble falling or staying asleep, or sleeping too much",
  "Feeling tired or having little energy",
  "Poor appetite or overeating",
  "Feeling bad about yourself — or that you are a failure or have let yourself or your family down",
  "Trouble concentrating on things, such as reading the newspaper or watching television",
  "Moving or speaking so slowly that other people could have noticed — or the opposite, being so fidgety or restless that you have been moving a lot more than usual",
  "Thoughts that you would be better off dead, or of hurting yourself in some way",
].map((text) => ({ text, reverse: false }));

const OPTIONS = ["Not at all", "Several days", "More than half the days", "Nearly every day"];

export default {
  id: "phq9",
  name: "PHQ-9",
  group: "Self-report scales",
  measures: "Depression screening, past two weeks",
  minutes: 3,
  mode: "scale",
  regions: ["dlpfc", "acc", "hip", "vmpfc"],
  refsHtml: `Kroenke, K., Spitzer, R. L., &amp; Williams, J. B. W. (2001). <em>Journal of General Internal Medicine, 16</em>(9), 606–613. <a href='https://doi.org/10.1046/j.1525-1497.2001.016009606.x' target='_blank' rel='noopener'>doi:10.1046/j.1525-1497.2001.016009606.x</a>`,
  brief: [
    "Nine questions about the last two weeks, exactly as published. Over the last two weeks, how often have you been bothered by each problem?",
    "This is a screening instrument, not a diagnosis — and it belongs in a conversation with a clinician, not a replacement for one.",
  ],
  safety: "If item 9 flags any thoughts of self-harm, please talk to someone now: Tele-MANAS 14416 · Kiran 1800-599-0019 (India), free, 24×7.",
  async mount(stage, T) {
    const { results, raw } = await runScale(stage, T, { items: ITEMS, options: OPTIONS });
    const band = raw <= 4 ? "minimal" : raw <= 9 ? "mild" : raw <= 14 ? "moderate" : raw <= 19 ? "moderately severe" : "severe";
    const item9 = results.find((r) => r.item === 9);
    return {
      metrics: [
        { key: "total", label: "PHQ-9 total", primary: true, value: raw, display: `${raw} / 27`, hint: `band: ${band}` },
        { key: "band", label: "Band", value: null, display: band },
        { key: "item9", label: "Item 9 (self-harm thoughts)", value: item9.value, display: OPTIONS[item9.value - 1], hint: "any positive answer deserves a conversation today" },
      ],
      trials: results,
    };
  },
};
