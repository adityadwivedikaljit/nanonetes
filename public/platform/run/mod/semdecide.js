/* Semantic decision — concrete/abstract judgment on words; speeded lexical
   semantic access. The hosted instrument for the matrix's graded
   semantic-decision levers (ang-l, ba22-l, cos-l, ifgop-l, ifgtr-l, pte-l,
   stg-l, ttg-l). Refs: Binder et al. (2009) semantic-processing
   meta-analysis; the matrix's graded region folders. */
export default {
  id: "semdecide",
  name: "Semantic decision (concrete/abstract)",
  group: "Language & semantics",
  measures: "Semantic access — speed and accuracy judging word meaning type",
  minutes: 4,
  mode: "performance",
  regions: ["ang", "ba22", "stg", "ttg", "ifg"],
  refs: "Binder et al. (2009); matrix grounds in the graded region folders",
  brief: [
    "A word appears. Decide what KIND of meaning it carries: CONCRETE (a thing you could point at — table, storm) or ABSTRACT (a thing you could only think — mercy, delay).",
    "The readout: how fast and how exactly the meaning system sorts.",
  ],
  async mount(stage, T) {
    const CONCRETE = ["table", "storm", "bridge", "hammer", "pepper", "velvet", "engine", "basket",
                      "marble", "lantern", "saddle", "carpet", "anchor", "beacon", "trowel", "ribbon"];
    const ABSTRACT = ["mercy", "delay", "virtue", "doubt", "glory", "pity", "chaos", "wisdom",
                      "honour", "patience", "sorrow", "justice", "silence", "courage", "restraint", "void"];
    const stim = T.el("div", { class: "stage-sub", id: "stim", role: "status", "aria-live": "assertive" }, "");
    stim.style.fontSize = "min(10vw, 60px)";
    stim.style.fontWeight = "600";
    stim.style.minHeight = "1.3em";
    const status = T.el("div", { class: "stage-sub", id: "st" }, "");
    const hint = T.el("div", { class: "stage-sub" }, "F = concrete (a thing) · J = abstract (an idea)");
    stage.append(stim, status, hint);

    let resolvePress = null;
    const press = (v) => { if (resolvePress) { const r = resolvePress; resolvePress = null; r(v); } };
    const keyHandler = (e) => {
      const k = e.key.toLowerCase();
      if (k === "f") { e.preventDefault(); press("concrete"); }
      else if (k === "j") { e.preventDefault(); press("abstract"); }
    };
    window.addEventListener("keydown", keyHandler);
    const btns = T.el("div", { style: "display:flex;gap:12px;justify-content:center;margin-top:8px" });
    const bc = T.el("button", { class: "btn", type: "button" }, "concrete (F)");
    const ba = T.el("button", { class: "btn", type: "button" }, "abstract (J)");
    bc.addEventListener("click", () => press("concrete"));
    ba.addEventListener("click", () => press("abstract"));
    btns.append(bc, ba);
    stage.append(btns);

    const ask = async (word) => {
      stim.textContent = word;
      const t0 = performance.now();
      const answer = await new Promise((resolve) => {
        resolvePress = resolve;
        setTimeout(() => { if (resolvePress) { const r = resolvePress; resolvePress = null; r(null); } }, 3000);
      });
      const rt = answer === null ? null : Math.round(performance.now() - t0);
      stim.textContent = "";
      await T.wait(240);
      return { answer, rt };
    };

    status.textContent = "Practice — no score.";
    for (const [w, truth] of [["hammer", "concrete"], ["pity", "abstract"], ["velvet", "concrete"], ["chaos", "abstract"]]) {
      stim.textContent = w;
      const a = await new Promise((r) => { resolvePress = r; setTimeout(() => { if (resolvePress) { const rr = resolvePress; resolvePress = null; rr(null); } }, 3000); });
      stim.textContent = "";
      status.textContent = a === truth ? "Good." : `${w} is ${truth}.`;
      await T.wait(550);
    }

    const deck = [];
    for (const w of CONCRETE) deck.push({ word: w, truth: "concrete" });
    for (const w of ABSTRACT) deck.push({ word: w, truth: "abstract" });
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    const trials = T.observations();
    let n = 0;
    status.textContent = "Go — concrete (F) or abstract (J).";
    for (const t of deck) {
      n++;
      status.textContent = `Word ${n} / ${deck.length}`;
      const { answer, rt } = await ask(t.word);
      trials.push({ trial: n, word: t.word, truth: t.truth, answer: answer ?? "none", rt, correct: answer === t.truth ? 1 : 0 });
    }
    window.removeEventListener("keydown", keyHandler);
    btns.remove();

    const ok = trials.filter((r) => r.correct && r.rt !== null);
    const acc = Math.round(100 * trials.filter((r) => r.correct).length / trials.length);
    const meanRT = ok.length ? Math.round(ok.reduce((s, r) => s + r.rt, 0) / ok.length) : null;

    return {
      metrics: [
        { key: "meanRT", label: "Semantic RT", primary: true, value: meanRT, display: meanRT === null ? "—" : `${meanRT} ms`, hint: "mean speed on correct judgments" },
        { key: "accuracy", label: "Accuracy", value: acc, display: `${acc}%` },
        { key: "solved", label: "Correct", value: ok.length, display: `${ok.length}/32` },
      ],
      trials,
    };
  },
};
