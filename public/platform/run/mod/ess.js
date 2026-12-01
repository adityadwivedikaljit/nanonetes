/* Epworth Sleepiness Scale (Johns, 1991). 8 items, scored 0–24. Free for clinical use.
   DOI: 10.1136/jnnp.54.6.540 */
import { runScale } from "./scale-common.js";

const ITEMS = [
  "Sitting and reading",
  "Watching TV",
  "Sitting inactive in a public place (e.g. a theatre or meeting)",
  "As a passenger in a car for an hour without a break",
  "Lying down to rest in the afternoon when circumstances permit",
  "Sitting and talking to someone",
  "Sitting quietly after a lunch without alcohol",
  "In a car, while stopped for a few minutes in traffic",
].map(text => ({ text: "How likely are you to doze off in the following situation: " + text, reverse: false }));

const OPTIONS = ["Would never doze", "Slight chance", "Moderate chance", "High chance"];

export default {
  id: "ess",
  name: "Epworth Sleepiness Scale",
  group: "Self-report scales",
  measures: "Daytime sleepiness",
  minutes: 2,
  mode: "scale",
  regions: ["thal", "dlpfc", "hip"],
  refs: "Johns (1991). Sleep, 14(6), 540–545. doi:10.1136/jnnp.54.6.540. Scored 0–24.",
  brief: [
    "Eight situations. Rate your chance of dozing off in each — 0 = would never doze, 1 = slight chance, 2 = moderate chance, 3 = high chance.",
    "A score above 10 suggests excessive daytime sleepiness worth discussing with a doctor.",
  ],
  async mount(stage, T) {
    const { results, raw } = await runScale(stage, T, { items: ITEMS, options: OPTIONS });
    const band = raw <= 5 ? "lower normal" : raw <= 10 ? "normal daytime alertness" : raw <= 15 ? "mild sleepiness" : raw <= 20 ? "moderate sleepiness" : "severe sleepiness";
    return {
      metrics: [
        { key: "total", label: "ESS total", primary: true, value: raw, display: `${raw} / 24`, hint: `band: ${band}` },
        { key: "band", label: "Band", value: null, display: band },
      ],
      trials: results,
    };
  },
};
