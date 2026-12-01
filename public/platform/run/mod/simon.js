/* Simon Task (Simon & Rudell, 1967) — spatial compatibility effect. */
export default {
  id: "simon",
  name: "Simon Task",
  group: "Attention & cognitive control",
  measures: "Spatial compatibility, interference control",
  minutes: 4,
  mode: "performance",
  regions: ["acc", "dlpfc", "spl", "m1"],
  refs: "Simon, J. R., & Rudell, A. P. (1967). doi:10.1037/h0024563",
  brief: [
    "A coloured square appears on the left or right side of the screen. Respond to its COLOUR, not its position: Blue = F (left key), Red = J (right key).",
    "When the square's position matches the correct response side, you respond faster. When they conflict (e.g. a blue square on the right side), the Simon effect appears as extra reaction time.",
  ],
  async mount(stage, T) {
    const N = 60;
    stage.append(T.el("div", { class: "stim", id: "stim", "aria-hidden": "true" }));
    const stim = stage.querySelector("#stim");
    const buttons = T.buttonRow(stage, [
      { key: "f", label: "Blue", hint: "F" },
      { key: "j", label: "Red", hint: "J" },
    ]);
    const trials = [];
    for (let i = 0; i < N; i++) {
      const color = Math.random() < 0.5 ? "blue" : "red";
      const side = Math.random() < 0.5 ? "left" : "right";
      trials.push({ color, side, congruent: (color === "blue" && side === "left") || (color === "red" && side === "right") });
    }
    const results = T.observations();
    for (let i = 0; i < N; i++) {
      const t = trials[i];
      T.setProgress(`Trial ${i + 1} / ${N}`);
      stim.textContent = "■";
      stim.style.color = t.color === "blue" ? "#5FB4E5" : "#E56B4E";
      stim.style.transform = `translateX(${t.side === "left" ? "-140%" : "140%"}) translateY(-50%)`;
      stim.textContent = "■";
      await T.wait(200);
      const t0 = T.now();
      // the on-screen buttons must be a real answer path, not decoration
      const choice = await T.awaitChoice({ keys: ["f", "j"], buttons, deadline: 2000 });
      const rt = Math.round(T.now() - t0);
      stim.textContent = "";
      stim.style.position = ""; stim.style.left = ""; stim.style.right = "";
      const correct = (t.color === "blue" && choice.key === "f") || (t.color === "red" && choice.key === "j");
      const con = (t.color === "blue" && t.side === "left") || (t.color === "red" && t.side === "right");
      results.push({ trial: i + 1, color: t.color, side: t.side, congruent: con ? "con" : "inc", response: choice.key, correct: correct ? 1 : 0, rt: choice.key ? rt : null });
    }
    const conRts = results.filter(r => r.congruent && r.correct).map(r => r.rt);
    const incRts = results.filter(r => !r.congruent && r.correct).map(r => r.rt);
    const mean = (xs) => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
    const mCon = mean(conRts), mInc = mean(incRts);
    const cost = mCon !== null && mInc !== null ? mInc - mCon : null;
    const acc = results.filter(r => r.correct).length / results.length;
    return {
      metrics: [
        { key: "cost", label: "Simon effect", primary: true, value: cost === null ? null : Math.round(cost), display: cost === null ? "—" : Math.round(cost) + " ms", hint: "incongruent minus congruent RT" },
        { key: "rtMean", label: "Mean RT", value: mean([...conRts, ...incRts]) ? Math.round(mean([...conRts, ...incRts])) : null, display: mean([...conRts, ...incRts]) ? Math.round(mean([...conRts, ...incRts])) + " ms" : "—" },
        { key: "accuracy", label: "Accuracy", value: Math.round(results.filter(r => r.correct).length / results.length * 100), display: Math.round(results.filter(r => r.correct).length / results.length * 100) + "%" },
      ],
      trials: results,
    };
  },
};
