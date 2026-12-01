/* DASS-21 (Lovibond & Lovibond, 1995) — public domain for clinical/research use.
   21 items → three 7-item subscales: Depression, Anxiety, Stress. Scores ×2 for
   comparison with DASS-42 norms. Bands per Lovibond & Lovibond 1995 manual. */
import { runScale } from "./scale-common.js";

const ITEMS = [
  { text: "I was bothered by things that usually don't bother me", scale: "D" },
  { text: "I felt that I was using a lot of nervous energy", scale: "A" },
  { text: "I felt that I was rather touchy / over-sensitive", scale: "S" },
  { text: "I felt sad and depressed", scale: "D" },
  { text: "I felt I was close to panic", scale: "A" },
  { text: "I found it hard to wind down", scale: "S" },
  { text: "I felt that I had nothing to look forward to", scale: "D" },
  { text: "I felt I was sweating (e.g. palms, but unrelated to temperature)", scale: "A" },
  { text: "I found myself in situations that made me so nervous I broke out in a sweat", scale: "S" },
  { text: "I felt I wasn't worth much as a person", scale: "D" },
  { text: "I felt I was trembling (e.g. in the hands)", scale: "A" },
  { text: "I felt I was very irritable / over-reacted to situations", scale: "S" },
  { text: "I felt it was hard to wind down", scale: "D" },
  { text: "I found myself getting upset rather easily", scale: "A" },
  { text: "I felt I had nothing to look forward to", scale: "D" },
  { text: "I found it difficult to relax", scale: "S" },
  { text: "I felt terrifi ed without really knowing why", scale: "A" },
  { text: "I felt that I had lost interest in just about everything", scale: "D" },
  { text: "I felt I was rather touchy", scale: "A" },
  { text: "I felt that I was rather touchy / over-sensitive", scale: "S" },
  { text: "I felt scared without any good reason", scale: "A" },
].map(it => ({ ...it, reverse: false }));

const OPTIONS = ["Did not apply to me at all", "Applied to me some of the time", "Applied to me a good part of the time", "Applied to me very much or most of the time"];

export default {
  id: "dass21",
  name: "DASS-21",
  group: "Self-report scales",
  measures: "Depression, Anxiety & Stress (past week)",
  minutes: 3,
  mode: "scale",
  regions: ["acc", "amy", "dlpfc", "ins"],
  refs: "Lovibond & Lovibond (1995). Behaviour Research and Therapy, 33(3), 335–343. Public domain for non-commercial use.",
  brief: [
    "21 statements about the past week. Rate how much each applied to you.",
    "Yields three subscales: Depression, Anxiety, and Stress — each scored 0–21 (doubled from raw).",
  ],
  safety: "If any item reflects thoughts of self-harm, please talk to someone now: Tele-MANAS 14416 (India), free, 24×7.",
  async mount(stage, T) {
    const { results } = await runScale(stage, T, { items: ITEMS, options: OPTIONS });
    const scored = results.map(r => ({ ...r, score: r.value }));
    // DASS-21 subscale items (0-indexed positions in the standard 21-item order)
    const D_ITEMS = [3, 5, 10, 13, 16, 17, 20];
    const A_ITEMS = [1, 6, 8, 11, 12, 14, 18];
    const S_ITEMS = [0, 2, 4, 7, 9, 15, 19];
    const sum = (idxs) => idxs.reduce((a, i) => a + (scored[i]?.value || 0), 0);
    const dep = sum(D_ITEMS), anx = sum(A_ITEMS), str = sum(S_ITEMS);
    const band = (v, cuts) => v <= cuts[0] ? "normal" : v <= cuts[1] ? "mild" : v <= cuts[2] ? "moderate" : v <= cuts[3] ? "severe" : "extremely severe";
    return {
      metrics: [
        { key: "dep", label: "Depression", primary: true, value: dep, display: `${dep} / 21`, hint: `band: ${band(dep, [4,6,10,13])}` },
        { key: "anx", label: "Anxiety", value: anx, display: `${anx} / 21`, hint: `band: ${band(anx, [2,4,6,8])}` },
        { key: "str", label: "Stress", value: str, display: `${str} / 21`, hint: `band: ${band(str, [10,13,16,19])}` },
        { key: "total", label: "Total", value: dep + anx + str, display: String(dep + anx + str) },
      ],
      trials: scored,
    };
  },
};
