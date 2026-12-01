/* Insomnia Severity Index (Bastien, Vallières & Morin, 2001). ISI — 7 items, scored 0–28.
   DOI: 10.1016/S1389-9457(00)00065-1. Free for clinical and research use. */
import { runScale } from "./scale-common.js";

const ITEMS = [
  "The SEVERITY of your insomnia problem(s): Difficulty falling asleep",
  "The SEVERITY of your insomnia problem(s): Difficulty staying asleep",
  "The SEVERITY of your insomnia problem(s): Problem waking up too early",
  "How SATISFIED/DISSATISFIED are you with your current sleep pattern?",
  "How NOTICEABLE to others do you think your sleep problem is in terms of impairing quality of life?",
  "How WORRIED/DISTRESSED are you about your current sleep problem?",
  "To what extent do you consider your sleep problem to INTERFERE with daily functioning (fatigue, mood, concentration, memory)?",
].map(text => ({ text, reverse: false }));

const OPTIONS = ["Not at all", "A little", "Somewhat", "Much", "Very much"];

export default {
  id: "isi",
  name: "ISI",
  group: "Self-report scales",
  measures: "Insomnia severity, past two weeks",
  minutes: 2,
  mode: "scale",
  regions: ["hip", "dlpfc", "acc"],
  refs: "Bastien, Vallières & Morin (2001). doi:10.1016/S1389-9457(00)00065-1. Scored 0–28.",
  brief: [
    "Seven questions about your sleep over the past two weeks. Scored 0–28 with bands: no clinically significant insomnia (0–7), subthreshold (8–14), moderate (15–21), severe (22–28).",
  ],
  async mount(stage, T) {
    const { results, raw } = await runScale(stage, T, { items: ITEMS, options: OPTIONS });
    const band = raw <= 7 ? "none" : raw <= 14 ? "subthreshold" : raw <= 21 ? "moderate" : "severe";
    return {
      metrics: [
        { key: "total", label: "ISI total", primary: true, value: raw, display: `${raw} / 28`, hint: `band: ${band}` },
        { key: "band", label: "Band", value: null, display: band },
      ],
      trials: results,
    };
  },
};
