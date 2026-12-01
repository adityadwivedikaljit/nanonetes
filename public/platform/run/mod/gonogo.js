/* Go / No-Go (Donders type-C lineage; modern form per Wessel, 2018). */
export default {
  id: "gonogo",
  name: "Go / No-Go",
  group: "Attention & cognitive control",
  measures: "Response inhibition, commission errors",
  minutes: 5,
  mode: "performance",
  regions: ["vlpfcR", "sma", "stn", "acc", "m1"],
  refs: "Wessel (2018); Donders (1868)",
  brief: [
    "Letters appear one at a time. Press SPACE for every letter — except X. Withhold for X.",
    "Most trials are go trials, which makes pressing automatic. The interest is in the X trials: can the brake win against momentum? Commission errors on X trials are the measure.",
  ],
  async mount(stage, T) {
    const N = 160, P_NOGO = 0.25, STIM_MS = 450, ISI_MS = 500;
    const seq = [];
    for (let i = 0; i < N; i++) seq.push(Math.random() < P_NOGO ? "X" : "O");

    stage.append(T.el("div", { class: "stim", id: "stim", "aria-hidden": "true" }));
    const stim = stage.querySelector("#stim");

    const results = T.observations();
    for (let i = 0; i < N; i++) {
      const letter = seq[i];
      T.setProgress(`Trial ${i + 1} / ${N}`);
      stim.textContent = "";
      await T.wait(ISI_MS + Math.random() * 120);
      stim.textContent = letter;
      stim.style.color = letter === "X" ? "var(--stim-red)" : "var(--white)";
      const t0 = T.now();
      const choice = await T.awaitChoice({ keys: [" "], deadline: STIM_MS });
      const rt = Math.round(T.now() - t0);
      stim.textContent = "";
      const pressed = choice.key === " ";
      const isGo = letter === "O";
      let outcome, correct;
      if (isGo) { outcome = pressed ? "hit" : "omission"; correct = pressed; }
      else { outcome = pressed ? "commission" : "correct-rejection"; correct = !pressed; }
      results.push({
        trial: i + 1, stimulus: letter, type: isGo ? "go" : "no-go",
        response: pressed ? "press" : "withheld", outcome,
        correct: correct ? 1 : 0, rt: pressed ? rt : null,
      });
    }

    const go = results.filter((r) => r.type === "go");
    const nogo = results.filter((r) => r.type === "no-go");
    const hits = go.filter((r) => r.outcome === "hit");
    const com = nogo.filter((r) => r.outcome === "commission");
    const goRt = hits.map((r) => r.rt);
    const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
    const sd = (xs) => { if (xs.length < 2) return null; const m = mean(xs); return Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1)); };
    const mRt = mean(goRt), sRt = sd(goRt);
    const dp = (mRt && sRt)
      ? (() => {
          const zH = 0.5 + (hits.length / go.length - 0.5) * 0.94;
          const zF = 0.5 + (com.length / nogo.length - 0.5) * 0.94;
          return Math.round((zH - zF) * 100) / 100;
        })()
      : null;

    return {
      metrics: [
        { key: "commission", label: "Commission errors", primary: true, value: Math.round((com.length / nogo.length) * 100), display: Math.round((com.length / nogo.length) * 100) + "%", hint: "pressed on X trials" },
        { key: "goRt", label: "Go RT", value: mRt === null ? null : Math.round(mRt), display: T.ms(mRt) },
        { key: "rtv", label: "RT variability", value: sRt === null ? null : Math.round(sRt), display: T.ms(sRt), hint: "SD of go RTs — inattention reads here" },
        { key: "omission", label: "Omissions", value: Math.round(((go.length - hits.length) / go.length) * 100), display: Math.round(((go.length - hits.length) / go.length) * 100) + "%" },
        { key: "dprime", label: "d′", value: dp, display: dp === null ? "—" : String(dp), hint: "sensitivity, hits vs false alarms" },
      ],
      trials: results,
    };
  },
};
