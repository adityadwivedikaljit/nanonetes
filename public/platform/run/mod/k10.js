/* Kessler Psychological Distress Scale (K10) — Kessler et al. 2002.
   WHO World Mental Health Survey instrument. Public domain. */
import { runScale } from "./scale-common.js";

const ITEMS = [
  "Did you feel tired out for no good reason?",
  "Did you feel nervous?",
  "Did you feel so nervous that nothing could calm you down?",
  "Did you feel hopeless?",
  "Did you feel restless or fidgety?",
  "Did you feel so restless you could not sit still?",
  "Did you feel depressed?",
  "Did you feel that everything was an effort?",
  "Did you feel so sad that nothing could cheer you up?",
  "Did you feel worthless?",
].map(text => ({ text, reverse: false }));

const OPTIONS = ["None of the time", "A little of the time", "Some of the time", "Most of the time", "All of the time"];

export default {
  id: "k10",
  name: "K10",
  group: "Self-report scales",
  measures: "Psychological distress, past 30 days",
  minutes: 2,
  mode: "scale",
  regions: ["acc", "amy", "dlpfc", "ins"],
  refs: "Kessler et al. (2002). WHO World Mental Health Survey. scored 10–50; bands at 20/30.",
  brief: [
    "Ten questions about emotional distress in the past 30 days. Used by the WHO as a cross-cultural screening tool.",
    "A score above 20 suggests moderate distress; above 30 suggests severe distress warranting professional attention.",
  ],
  safety: "Tele-MANAS 14416 (India) — free, 24×7.",
  async mount(stage, T) {
    const { results, raw } = await runScale(stage, T, { items: ITEMS, options: OPTIONS });
    const band = raw <= 15 ? "low" : raw <= 21 ? "moderate" : raw <= 29 ? "high" : "very high";
    return {
      metrics: [
        { key: "total", label: "K10 total", primary: true, value: raw, display: `${raw} / 50`, hint: `band: ${band}` },
        { key: "band", label: "Band", value: null, display: band },
      ],
      trials: results,
    };
  },
};
