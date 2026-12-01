/* Rosenberg Self-Esteem Scale (Rosenberg, 1965). 10 items, scored 0–30. Public domain. */
import { runScale } from "./scale-common.js";
const ITEMS = [
  { text: "On the whole, I am satisfied with myself.", r: false },
  { text: "At times I think I am no good at all.", r: true },
  { text: "I feel that I have a number of good qualities.", r: false },
  { text: "I am able to do things as well as most other people.", r: false },
  { text: "I feel I do not have much to be proud of.", r: true },
  { text: "I certainly feel useless at times.", r: true },
  { text: "I wish I could have more respect for myself.", r: true },
  { text: "All in all, I am inclined to feel that I am a failure.", r: true },
  { text: "I take a positive attitude toward myself.", r: false },
  { text: "I wish I could have more respect for myself.", r: true },
];
const OPTIONS = ["Strongly disagree", "Disagree", "Agree", "Strongly agree"];
export default {
  id: "rses", name: "Rosenberg Self-Esteem", group: "Self-report scales",
  measures: "Global self-esteem", minutes: 2, mode: "scale",
  regions: ["vmpfc", "dlpfc", "acc"],
  refs: "Rosenberg, M. (1965). Society and the adolescent self-image. Princeton University Press. Scored 0–30.",
  brief: ["Ten statements about your general self-worth. Answer based on how you feel right now."],
  async mount(stage, T) {
    const { results, raw } = await runScale(stage, T, { items: ITEMS, options: OPTIONS });
    const band = raw <= 15 ? "low" : raw <= 25 ? "normal" : "high";
    return { metrics: [
      { key: "total", label: "Self-esteem", primary: true, value: raw, display: `${raw} / 30`, hint: `band: ${band}` },
      { key: "band", label: "Band", value: null, display: band },
    ], trials: results };
  },
};
