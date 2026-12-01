/* Rhyming judgment — do two written words rhyme? (phonological access via
   the orthographic route; the classic mismatch is eye-rhymes like GOOD/FOOD).
   The hosted instrument for the matrix's graded rhyming-judgment levers
   (7 regions incl. ifgop-l, pte-l, smg-l).
   Refs: the rhyme-judgment literature; matrix grounds in the graded folders. */
export default {
  id: "rhyme",
  name: "Rhyming judgment",
  group: "Language & semantics",
  measures: "Phonological access — speed and accuracy of rhyme decisions on eye-rhyme traps",
  minutes: 4,
  mode: "performance",
  regions: ["ifg", "pte", "smg", "stg"],
  refs: "matrix grounds in the graded region folders; the GOOD/FOOD eye-rhyme design",
  brief: [
    "Two words appear. Do they RHYME — do they sound alike at the end? Judge by EAR, not by eye: some pairs share letters but not sounds (GOOD–FOOD does not rhyme).",
    "The readout: how fast the sound of language arrives when spelling tries to mislead you.",
  ],
  async mount(stage, T) {
    const PAIRS = [
      ["cat", "hat", true], ["good", "food", false], ["bake", "break", true], ["cough", "bough", false],
      ["moon", "spoon", true], ["love", "move", false], ["plain", "plane", true], ["bowl", "howl", false],
      ["light", "night", true], ["tough", "cough", false], ["heat", "treat", true], ["word", "lord", false],
      ["chair", "share", true], ["pear", "wear", true], ["dough", "through", false], ["mast", "past", true],
      ["soul", "wool", false], ["bead", "deed", true], ["fear", "bear", true], ["month", "wonth", false],
    ];
    const stim = T.el("div", { class: "stage-sub", id: "stim", role: "status", "aria-live": "assertive" }, "");
    stim.style.fontSize = "min(9vw, 52px)";
    stim.style.fontWeight = "600";
    stim.style.minHeight = "1.4em";
    const status = T.el("div", { class: "stage-sub", id: "st" }, "");
    const hint = T.el("div", { class: "stage-sub" }, "F = they rhyme · J = they don't");
    stage.append(stim, status, hint);

    let resolvePress = null;
    const press = (v) => { if (resolvePress) { const r = resolvePress; resolvePress = null; r(v); } };
    const keyHandler = (e) => {
      const k = e.key.toLowerCase();
      if (k === "f") { e.preventDefault(); press(true); }
      else if (k === "j") { e.preventDefault(); press(false); }
    };
    window.addEventListener("keydown", keyHandler);
    const btns = T.el("div", { style: "display:flex;gap:12px;justify-content:center;margin-top:8px" });
    const by = T.el("button", { class: "btn", type: "button" }, "rhymes (F)");
    const bn = T.el("button", { class: "btn", type: "button" }, "doesn't (J)");
    by.addEventListener("click", () => press(true));
    bn.addEventListener("click", () => press(false));
    btns.append(by, bn);
    stage.append(btns);

    const ask = async (a, b) => {
      stim.textContent = `${a}  ·  ${b}`;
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

    status.textContent = "Practice — judge by ear, not by eye.";
    for (const [a, b, truth] of [["cat", "hat", true], ["good", "food", false], ["moon", "spoon", true]]) {
      stim.textContent = `${a} · ${b}`;
      const ans = await new Promise((r) => { resolvePress = r; setTimeout(() => { if (resolvePress) { const rr = resolvePress; resolvePress = null; rr(null); } }, 3000); });
      stim.textContent = "";
      status.textContent = ans === truth ? "Good." : truth ? "They do rhyme — by sound." : "Careful: they LOOK alike, but don't rhyme.";
      await T.wait(650);
    }

    const deck = PAIRS.slice().sort(() => Math.random() - 0.5);
    const trials = T.observations();
    let n = 0;
    status.textContent = "Go — by ear.";
    for (const [a, b, truth] of deck) {
      n++;
      status.textContent = `Pair ${n} / ${deck.length}`;
      const { answer, rt } = await ask(a, b);
      trials.push({ trial: n, pair: `${a}/${b}`, truth: truth ? 1 : 0, answer: answer === null ? "none" : answer ? "yes" : "no", rt, correct: answer === truth ? 1 : 0 });
    }
    window.removeEventListener("keydown", keyHandler);
    btns.remove();

    const ok = trials.filter((r) => r.correct && r.rt !== null);
    const acc = Math.round(100 * trials.filter((r) => r.correct).length / trials.length);
    const meanRT = ok.length ? Math.round(ok.reduce((s, r) => s + r.rt, 0) / ok.length) : null;
    // the eye-rhyme index: accuracy on letter-similar non-rhymes vs plain pairs
    const traps = trials.filter((r) => /good\/food|love\/move|cough\/bough|bowl\/howl|tough\/cough|word\/lord|dough\/through|soul\/wool|month\/wonth/.test(r.pair));
    const trapAcc = traps.length ? Math.round(100 * traps.filter((r) => r.correct).length / traps.length) : null;

    return {
      metrics: [
        { key: "meanRT", label: "Rhyme-decision RT", primary: true, value: meanRT, display: meanRT === null ? "—" : `${meanRT} ms`, hint: "mean speed on correct judgments" },
        { key: "accuracy", label: "Accuracy", value: acc, display: `${acc}%` },
        { key: "trapAcc", label: "Eye-rhyme accuracy", value: trapAcc, display: trapAcc === null ? "—" : `${trapAcc}%`, hint: "accuracy when spelling tries to mislead" },
      ],
      trials,
    };
  },
};
