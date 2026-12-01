/* Simple and two-choice reaction time (Donders 1868 subtraction logic). */
export default {
  id: "rt",
  name: "Reaction time",
  group: "Working memory & speed",
  measures: "Processing speed, decision time",
  minutes: 3,
  mode: "performance",
  regions: ["m1", "vis", "pul", "cer", "psc"],
  refs: "Donders (1868); Luce (1986)",
  brief: [
    "Block one: a circle appears — press any key, as fast as you can (20 trials). Block two: an arrow points left or right — press the matching key (40 trials).",
    "The difference between the two is roughly your decision time: the cost of choosing, separate from seeing and moving.",
  ],
  async mount(stage, T) {
    const stim = T.el("div", { class: "stim", id: "stim", "aria-hidden": "true" });
    stage.append(stim);
    const results = T.observations();
    const N_SIMPLE = 20, N_CHOICE = 40;

    /* simple block: any key */
    for (let i = 0; i < N_SIMPLE; i++) {
      T.setProgress(`Simple · ${i + 1}/${N_SIMPLE}`);
      stim.textContent = "";
      stim.style.color = "var(--white)";
      await T.wait(900 + Math.random() * 1800);
      stim.textContent = "●";
      const t0 = T.now();
      const choice = await T.awaitChoice({ keys: "abcdefghijklmnopqrstuvwxyz ".split(""), deadline: 2000 });
      stim.textContent = "";
      const rt = Math.round(T.now() - t0);
      results.push({
        trial: i + 1, block: "simple", stimulus: "●",
        response: choice.key === null ? "none" : choice.key,
        correct: choice.key ? 1 : 0, rt: choice.key ? rt : null,
      });
    }

    /* choice block */
    for (let i = 0; i < N_CHOICE; i++) {
      T.setProgress(`Choice · ${i + 1}/${N_CHOICE}`);
      stim.textContent = "";
      await T.wait(700 + Math.random() * 1500);
      const dir = Math.random() < 0.5 ? "left" : "right";
      stim.textContent = dir === "left" ? "◄" : "►";
      const t0 = T.now();
      const choice = await T.awaitChoice({ keys: ["f", "j"], deadline: 2000 });
      stim.textContent = "";
      const rt = Math.round(T.now() - t0);
      results.push({
        trial: N_SIMPLE + i + 1, block: "choice", stimulus: dir,
        response: choice.key === "f" ? "left" : choice.key === "j" ? "right" : "none",
        correct: choice.key === (dir === "left" ? "f" : "j") ? 1 : 0, rt: choice.key ? rt : null,
      });
    }

    const pick = (b, f = (r) => r.correct && r.rt) => results.filter((r) => r.block === b && f(r)).map((r) => r.rt);
    const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
    const sd = (xs) => { if (!xs || xs.length < 2) return null; const m = mean(xs); return Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1)); };
    const s = pick("simple"), c = pick("choice");
    const mS = mean(s), mC = mean(c);
    const cv = mC && sd(c) ? sd(c) / mC : null;
    const decision = mS !== null && mC !== null ? mC - mS : null;
    const choiceAcc = results.filter((r) => r.block === "choice" && r.correct).length / N_CHOICE;

    return {
      metrics: [
        { key: "decision", label: "Decision time", primary: true, value: decision === null ? null : Math.round(decision), display: T.ms(decision), hint: "choice RT − simple RT (Donders subtraction)" },
        { key: "simpleRt", label: "Simple RT", value: mS === null ? null : Math.round(mS), display: T.ms(mS) },
        { key: "choiceRt", label: "Choice RT", value: mC === null ? null : Math.round(mC), display: T.ms(mC) },
        { key: "cv", label: "RT variability (CV)", value: cv === null ? null : Math.round(cv * 100), display: cv === null ? "—" : Math.round(cv * 100) + "%", hint: "within-block consistency" },
        { key: "choiceAcc", label: "Choice accuracy", value: Math.round(choiceAcc * 100), display: Math.round(choiceAcc * 100) + "%" },
      ],
      trials: results,
    };
  },
};
