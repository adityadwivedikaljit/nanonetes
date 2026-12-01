/* Eriksen flanker (Eriksen & Eriksen, 1974). */
export default {
  id: "flanker",
  name: "Eriksen flanker",
  group: "Attention & cognitive control",
  measures: "Conflict monitoring, distractor filtering",
  minutes: 4,
  mode: "performance",
  regions: ["acc", "vassoc", "vlpfcR", "m1", "pul"],
  refsHtml: `Eriksen, B. A., &amp; Eriksen, C. W. (1974). <em>Perception &amp; Psychophysics, 16</em>(1), 143–149. <a href='https://doi.org/10.3758/BF03212709' target='_blank' rel='noopener'>doi:10.3758/BF03212709</a>`,
  brief: [
    "Five arrows appear in a row. Respond only to the direction of the middle arrow: F = pointing left, J = pointing right.",
    "On some trials the flanking arrows point the same way (congruent); on others they fight it (incongruent). The reaction-time gap between the two is the flanker effect.",
  ],
  async mount(stage, T) {
    const KEYS = [
      { key: "f", label: "◄ Left" },
      { key: "j", label: "Right ►" },
    ];
    const trials = [];
    for (let i = 0; i < 12; i++) {
      trials.push({ dir: "left", congruent: true }, { dir: "right", congruent: true },
        { dir: "left", congruent: false }, { dir: "right", congruent: false });
    }
    const block = T.shuffled(trials);

    stage.append(
      T.el("div", { class: "fixation", id: "fix" }, "+"),
      T.el("div", { class: "stim", id: "stim", "aria-hidden": "true" }));
    const stim = stage.querySelector("#stim");
    const buttons = T.buttonRow(stage, KEYS);

    const results = T.observations();
    for (let i = 0; i < block.length; i++) {
      const t = block[i];
      T.setProgress(`Trial ${i + 1} / ${block.length}`);
      stim.textContent = "";
      await T.wait(340 + Math.random() * 260);
      const arrow = t.dir === "left" ? "<" : ">";
      const flank = t.congruent ? arrow : (t.dir === "left" ? ">" : "<");
      stim.textContent = flank + flank + arrow + flank + flank;
      const t0 = T.now();
      const choice = await T.awaitChoice({ keys: ["f", "j"], buttons, deadline: 2500 });
      stim.textContent = "";
      const rt = Math.round(T.now() - t0);
      const correct = choice.key !== null && choice.key === (t.dir === "left" ? "f" : "j");
      results.push({
        trial: i + 1, condition: t.congruent ? "con" : "inc", target: t.dir,
        response: choice.key === "f" ? "left" : choice.key === "j" ? "right" : "none",
        correct: correct ? 1 : 0, rt: choice.key ? rt : null,
      });
      await T.wait(200);
    }

    const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
    const con = mean(results.filter((r) => r.condition === "con" && r.correct).map((r) => r.rt));
    const inc = mean(results.filter((r) => r.condition === "inc" && r.correct).map((r) => r.rt));
    const cost = con !== null && inc !== null ? inc - con : null;
    const acc = results.filter((r) => r.correct).length / results.length;

    return {
      metrics: [
        { key: "cost", label: "Flanker cost", primary: true, value: cost === null ? null : Math.round(cost), display: T.ms(cost), hint: "incongruent minus congruent RT" },
        { key: "rtMean", label: "Mean RT", value: con === null ? null : Math.round((con + inc) / 2), display: T.ms((con + inc) / 2) },
        { key: "accuracy", label: "Accuracy", value: Math.round(acc * 100), display: Math.round(acc * 100) + "%" },
      ],
      trials: results,
    };
  },
};
