/* AUDIT — Alcohol Use Disorders Identification Test (WHO, Saunders et al. 1993). Public domain. */
import { runScale } from "./scale-common.js";

const ITEMS = [
  "How often do you have a drink containing alcohol?",
  "How many drinks do you have on a typical day when you are drinking?",
  "How often do you have six or more drinks on one occasion?",
  "How often during the last year have you found that you were not able to stop drinking once you had started?",
  "How often during the last year have you failed to do what was normally expected from you because of drinking?",
  "How often during the last year have you needed a first drink in the morning to get yourself going after a heavy drinking session?",
  "How often during the last year have you had a feeling of guilt or remorse after drinking?",
  "How often during the last year have you been unable to remember what happened the night before because you had been drinking?",
  "Have you or someone else been injured as a result of your drinking?",
  "Has a relative, friend, doctor or other health worker been concerned about your drinking or suggested you cut down?",
].map(text => ({ text, reverse: false }));

const OPTS_FREQ = ["Never", "Monthly or less", "2–4× a month", "2–3× a week", "4+× a week"];
const OPTS_AMT = ["1–2", "3–4", "5–6", "7–9", "10+"];
const OPTS_YESNO = ["No", "Yes, but not in the last year", "Yes, during the last year"];

export default {
  id: "audit",
  name: "AUDIT",
  group: "Self-report scales",
  measures: "Alcohol use screening, past year",
  minutes: 2,
  mode: "scale",
  regions: ["acn", "dlpfc", "ins", "amy"],
  refs: "Saunders et al. (1993). Addiction, 88(6), 791–804. WHO public domain. Scored 0–40.",
  brief: [
    "Ten questions about your drinking — developed by the WHO as a universal screening tool.",
    "A score of 8+ in most countries indicates hazardous or harmful alcohol use. This is a screening tool, not a diagnosis.",
  ],
  async mount(stage, T) {
    // Q1, Q3-8 use frequency options; Q2 uses amount; Q9-10 use yes/no
    const freqOpts = ["Never", "Monthly or less", "2–4× a month", "2–3× a week", "4+× a week"];
    const amtOpts = ["1–2", "3–4", "5–6", "7–9", "10+"];
    const ynOpts = ["No", "Yes, but not in the last year", "Yes, during the last year"];
    const questions = [
      { text: "How often do you have a drink containing alcohol?", opts: freqOpts },
      { text: "How many drinks do you have on a typical day when you are drinking?", opts: amtOpts },
      { text: "How often do you have six or more drinks on one occasion?", opts: freqOpts },
      { text: "How often during the last year have you found that you were not able to stop drinking once you had started?", opts: freqOpts },
      { text: "How often during the last year have you failed to do what was normally expected from you because of drinking?", opts: freqOpts },
      { text: "How often during the last year have you needed a first drink in the morning to get yourself going after a heavy drinking session?", opts: freqOpts },
      { text: "How often during the last year have you had a feeling of guilt or remorse after drinking?", opts: freqOpts },
      { text: "How often during the last year have you been unable to remember what happened the night before because you had been drinking?", opts: freqOpts },
      { text: "Have you or someone else been injured as a result of your drinking?", opts: ["No", "Yes, but not in the last year", "Yes, during the last year"] },
      { text: "Has a relative, friend, doctor or other health worker been concerned about your drinking or suggested you cut down?", opts: ["No", "Yes, but not in the last year", "Yes, during the last year"] },
    ];
    const { results, raw } = await runScale(stage, T, { items: questions.map(q => ({ text: q.text, reverse: false })), options: freqOpts });
    const band = raw === 0 ? "non-drinker" : raw <= 7 ? "low risk" : raw <= 13 ? "hazardous" : raw <= 19 ? "harmful" : "possible dependence";
    return {
      metrics: [
        { key: "total", label: "AUDIT total", primary: true, value: raw, display: `${raw} / 40`, hint: `band: ${band}` },
        { key: "band", label: "Band", value: null, display: band },
      ],
      trials: results,
    };
  },
};
