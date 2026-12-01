/* Task switching — explicit colour cues, parity/magnitude (Monsell, 2003). */
export default {
  id: "switching",
  name: "Task switching",
  group: "Attention & cognitive control",
  measures: "Cognitive flexibility, switch cost",
  minutes: 6,
  mode: "performance",
  regions: ["dlpfc", "acc", "spl", "fug"],
  refs: "Monsell (2003), explicit-cuing paradigm",
  brief: [
    "A digit from 1–9 (never 5) appears under a coloured frame. Yellow frame: answer odd or even (F/J). Blue frame: answer less or greater than five (F/J).",
    "Sometimes the task repeats, sometimes it switches. The slowdown on switch trials is the switch cost — the price of reconfiguring control.",
  ],
  async mount(stage, T) {
    const N = 96;
    const digits = [1, 2, 3, 4, 6, 7, 8, 9];
    const stageNode = stage;

    const cueBox = T.el("div", { class: "cue", id: "cue" }, "—");
    const stim = T.el("div", { class: "stim", id: "stim", "aria-hidden": "true" });
    stageNode.append(cueBox, stim);

    const buttons = T.buttonRow(stageNode, [
      { key: "f", label: "Odd / Low", hint: "F" },
      { key: "j", label: "Even / High", hint: "J" },
    ]);

    const results = T.observations();
    let prevTask = null;
    for (let i = 0; i < N; i++) {
      const task = i === 0 || Math.random() < 0.5 ? (prevTask === "parity" ? "magnitude" : "parity") : (prevTask === "parity" ? "parity" : "magnitude");
      const digit = digits[Math.floor(Math.random() * digits.length)];
      T.setProgress(`Trial ${i + 1} / ${N}`);
      cueBox.textContent = task === "parity" ? "ODD or EVEN" : "LESS or GREATER than 5";
      cueBox.style.color = task === "parity" ? "#FFD75E" : "#7FD7FF";
      cueBox.style.borderColor = task === "parity" ? "#FFD75E" : "#7FD7FF";
      stim.textContent = "";
      await T.wait(600);
      stim.textContent = String(digit);
      stim.style.color = "var(--white)";
      const t0 = T.now();
      const choice = await T.awaitChoice({ keys: ["f", "j"], buttons, deadline: 3000 });
      stim.textContent = "";
      const rt = Math.round(T.now() - t0);
      const correct = task === "parity"
        ? choice.key === ((digit % 2 === 1) ? "f" : "j")
        : choice.key === ((digit < 5) ? "f" : "j");
      results.push({
        trial: i + 1, task, digit,
        switch: prevTask !== null && prevTask !== task ? "switch" : prevTask === task ? "repeat" : "first",
        correct: correct ? 1 : 0, rt: choice.key ? rt : null,
      });
      prevTask = task;
      await T.wait(180);
    }

    const rep = results.filter((r) => r.switch === "repeat" && r.correct).map((r) => r.rt);
    const swi = results.filter((r) => r.switch === "switch" && r.correct).map((r) => r.rt);
    const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
    const mR = mean(rep), mS = mean(swi);
    const cost = mR !== null && mS !== null ? mS - mR : null;
    const acc = results.filter((r) => r.correct).length / results.length;

    return {
      metrics: [
        { key: "cost", label: "Switch cost", primary: true, value: cost === null ? null : Math.round(cost), display: T.ms(cost), hint: "switch minus repeat RT" },
        { key: "rtRepeat", label: "Repeat RT", value: mR === null ? null : Math.round(mR), display: T.ms(mR) },
        { key: "rtSwitch", label: "Switch RT", value: mS === null ? null : Math.round(mS), display: T.ms(mS) },
        { key: "accuracy", label: "Accuracy", value: Math.round(acc * 100), display: Math.round(acc * 100) + "%" },
      ],
      trials: results,
    };
  },
};
