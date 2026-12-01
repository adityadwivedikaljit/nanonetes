/* Perceived Stress Scale-10 (Cohen, Kamarck & Mermelstein, 1983). */
import { runScale } from "./scale-common.js";

const ITEMS = [
  "Been upset because of something that happened unexpectedly?",
  "Felt unable to control the important things in your life?",
  "Felt nervous and stressed?",
  "Felt confident about your ability to handle your personal problems?",
  "Felt that things were going your way?",
  "Found that you could not cope with all the things that you had to do?",
  "Been able to control irritations in your life?",
  "Felt that you were on top of things?",
  "Been angered because of things that happened that were outside of your control?",
  "Felt difficulties were piling up so high that you could not overcome them?",
].map((t, i) => ({ text: t, reverse: [3, 4, 6, 7].includes(i) }));

const OPTIONS = ["Never", "Almost never", "Sometimes", "Fairly often", "Very often"];

export default {
  id: "pss10",
  name: "PSS-10",
  group: "Self-report scales",
  measures: "Perceived stress, past month",
  minutes: 3,
  mode: "scale",
  regions: ["amy", "acc", "hip", "vmpfc"],
  refsHtml: `Cohen, S., Kamarck, T., &amp; Mermelstein, R. (1983). <em>Journal of Health and Social Behavior, 24</em>(4), 385–396. <a href='https://doi.org/10.2307/2136404' target='_blank' rel='noopener'>doi:10.2307/2136404</a>`,
  brief: [
    "Ten questions about your feelings and thoughts during the last month. In the last month, how often have you…?",
    "The PSS measures perceived stress — not the events themselves, but the load you carry them with.",
  ],
  async mount(stage, T) {
    const { results, raw } = await runScale(stage, T, { items: ITEMS, options: OPTIONS });
    const band = raw <= 13 ? "low" : raw <= 26 ? "moderate" : "high";
    return {
      metrics: [
        { key: "total", label: "PSS-10 total", primary: true, value: raw, display: `${raw} / 40`, hint: `band: ${band} perceived stress` },
        { key: "band", label: "Band", value: null, display: band },
      ],
      trials: results,
    };
  },
};
