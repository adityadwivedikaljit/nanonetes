/* Stroop colour–word interference (Stroop, 1935; MacLeod, 1991). */
export default {
  id: "stroop",
  name: "Stroop colour–word",
  group: "Attention & cognitive control",
  measures: "Interference control, selective attention",
  minutes: 4,
  mode: "performance",
  regions: ["acc", "dlpfc", "fug", "vassoc", "m1"],
  refs: "Stroop (1935); MacLeod (1991), Millisecond-level implementation",
  brief: [
    "One rule, four colours: a colour word appears, printed in one of four inks. Respond to the ink it is printed in — never what the word says.",
    "Half the trials are congruent (word matches ink), half incongruent (word fights the ink). The extra time incongruent trials cost you is the classic Stroop effect — a read-out of how strongly automatic reading pulls against your control.",
  ],
  async mount(stage, T) {
    const COLORS = [
      { name: "red", key: "r", label: "Red" },
      { name: "green", key: "g", label: "Green" },
      { name: "blue", key: "b", label: "Blue" },
      { name: "yellow", key: "y", label: "Yellow" },
    ];
    const byKey = Object.fromEntries(COLORS.map((c) => [c.key, c]));

    const trials = [];
    for (let i = 0; i < 48 / 2; i++) {
      const word = COLORS[Math.floor(Math.random() * 4)];
      trials.push({ word, ink: word, congruent: true });
      let ink = COLORS[Math.floor(Math.random() * 4)];
      while (ink === word) ink = COLORS[Math.floor(Math.random() * 4)];
      trials.push({ word, ink, congruent: false });
    }
    const block = T.shuffled(trials);

    stage.append(
      T.el("div", { class: "fixation", id: "fix" }, "+"),
      T.el("div", { class: "stim", id: "stim", "aria-hidden": "true" }));
    const stim = stage.querySelector("#stim");
    const fix = stage.querySelector("#fix");

    const buttons = T.buttonRow(stage, COLORS.map((c) => ({ key: c.name, label: c.label, hint: c.key.toUpperCase() })));

    const results = [];
    for (let i = 0; i < block.length; i++) {
      const t = block[i];
      T.setProgress(`Trial ${i + 1} / ${block.length}`);
      stim.textContent = "";
      await T.wait(320 + Math.random() * 280);
      stim.textContent = t.word.name.toUpperCase();
      stim.className = "stim ink-" + t.ink.name;
      const t0 = T.now();
      const choice = await T.awaitChoice({
        keys: COLORS.map((c) => c.key),
        buttons,
        deadline: 3500,
      });
      stim.textContent = "";
      stim.className = "stim";
      const rt = Math.round(T.now() - t0);
      const correct = choice.key === t.ink.key;
      results.push({
        trial: i + 1, word: t.word.name, ink: t.ink.name,
        congruent: t.congruent ? "con" : "inc",
        response: choice.key ? byKey[choice.key]?.name : "none",
        correct: correct ? 1 : 0, rt: choice.key ? rt : null,
      });
      await T.wait(230);
    }

    const con = results.filter((r) => r.congruent === "con" && r.correct && r.rt);
    const inc = results.filter((r) => r.congruent === "inc" && r.correct && r.rt);
    const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
    const mC = mean(con.map((r) => r.rt));
    const mI = mean(inc.map((r) => r.rt));
    const cost = mC !== null && mI !== null ? mI - mC : null;
    const acc = results.filter((r) => r.correct).length / results.length;

    return {
      metrics: [
        { key: "cost", label: "Stroop cost", primary: true, value: cost === null ? null : Math.round(cost), display: T.ms(cost), hint: "incongruent minus congruent RT" },
        { key: "rtCon", label: "Congruent RT", value: mC === null ? null : Math.round(mC), display: T.ms(mC) },
        { key: "rtInc", label: "Incongruent RT", value: mI === null ? null : Math.round(mI), display: T.ms(mI) },
        { key: "accuracy", label: "Accuracy", value: Math.round(acc * 100), display: Math.round(acc * 100) + "%", hint: `${results.filter((r) => r.correct).length}/${results.length} trials` },
      ],
      trials: results,
    };
  },
};
