/* Stroop colour–word interference (Stroop, 1935; MacLeod, 1991).
   Pacing guarantees: every stimulus stays ≥ 1.6 s; a lapse pauses the block
   and re-presents the trial; the scored summary requires the full block at
   ≥ 80% accuracy. */
export default {
  id: "stroop",
  name: "Stroop colour–word",
  group: "Attention & cognitive control",
  measures: "Interference control, selective attention",
  minutes: 4,
  mode: "performance",
  regions: ["acc", "dlpfc", "fug", "vassoc", "m1"],
  refsHtml: `Stroop, J. R. (1935). <em>Journal of Experimental Psychology, 18</em>(6), 643–662. · MacLeod, C. M. (1991). <a href='https://doi.org/10.1037/0033-2909.109.2.163' target='_blank' rel='noopener'>doi:10.1037/0033-2909.109.2.163</a>`,
  brief: [
    "One rule, four colours: a colour word appears, printed in one of four inks. Respond to the ink it is printed in — never what the word says.",
    "Half the trials are congruent (word matches ink), half incongruent (word fights the ink). The extra time incongruent trials cost you is the classic Stroop effect.",
    "Each word stays on screen for at least 1.6 seconds, and the block pauses if you step away — a scored result needs the full block at 80% accuracy or better.",
  ],
  async mount(stage, T) {
    const COLORS = [
      { name: "red", key: "r", label: "Red" },
      { name: "green", key: "g", label: "Green" },
      { name: "blue", key: "b", label: "Blue" },
      { name: "yellow", key: "y", label: "Yellow" },
    ];
    // BOTH handles: the keyboard answers with the letter (r/g/b/y) while the
    // on-screen buttons carry data-key="red"… — looking up only by letter
    // threw on every button click and tore the run down ('Something
    // interrupted this run'), so the buttons were dead for mouse users.
    const byKey = Object.fromEntries(COLORS.flatMap((c) => [[c.key, c], [c.name, c]]));
    const N = 48, MIN_EXPOSURE = 1600, RESPONSE_TIMEOUT = 3500, ACC_GATE = 0.8;

    stage.append(
      T.el("div", { class: "fixation", id: "fix" }, "+"),
      T.el("div", { class: "stim", id: "stim", "aria-hidden": "true" }));
    const stim = stage.querySelector("#stim");
    const fix = stage.querySelector("#fix");

    const buttons = T.buttonRow(stage, COLORS.map((c) => ({ key: c.name, label: c.label, hint: c.key.toUpperCase() })));

    // trial pool with equal congruent/incongruent split
    const pool = [];
    for (let i = 0; i < N / 2; i++) {
      const word = COLORS[Math.floor(Math.random() * 4)];
      pool.push({ word, ink: word, congruent: true });
      let ink = COLORS[Math.floor(Math.random() * 4)];
      while (ink === word) ink = COLORS[Math.floor(Math.random() * 4)];
      pool.push({ word, ink, congruent: false });
    }
    const block = T.shuffled(pool);

    const results = T.observations();

    // one response window; a lapse resolves {key:null} and the caller pauses
    const responseWindow = (deadline) =>
      new Promise((resolve) => {
        const t0 = T.now();
        let done = false;
        const finish = (key) => {
          if (done) return;
          done = true;
          window.removeEventListener("keydown", onKey);
          buttons.forEach((b) => b.removeEventListener("click", onBtn));
          clearTimeout(timer);
          resolve(key === null ? { key: null, rt: null } : { key, rt: T.now() - t0 });
        };
        const onKey = (e) => {
          if (e.repeat) return;
          const k = e.key.toLowerCase();
          if (COLORS.some((c) => c.key === k)) { e.preventDefault(); finish(k); }
        };
        const onBtn = (e) => finish(e.currentTarget.dataset.key);
        const timer = setTimeout(() => finish(null), deadline);
        window.addEventListener("keydown", onKey);
        buttons.forEach((b) => b.addEventListener("click", onBtn));
      });

    async function presentTrial(t) {
      stim.textContent = "";
      await T.wait(320 + Math.random() * 280);
      stim.textContent = t.word.name.toUpperCase();
      stim.className = "stim ink-" + t.ink.name;
      const t0 = T.now();
      const choice = await responseWindow(RESPONSE_TIMEOUT);
      if (choice.key === null) {
        // lapse: pause the block, re-present the SAME trial
        stim.textContent = "";
        stim.className = "stim";
        fix.hidden = false;
        fix.textContent = "Paused — press any key or tap to continue";
        fix.style.fontSize = "17px";
        await new Promise((resolve) => {
          const onKey = () => { cleanup(); resolve(); };
          const onClick = () => { cleanup(); resolve(); };
          const cleanup = () => {
            window.removeEventListener("keydown", onKey);
            buttons.forEach((b) => b.removeEventListener("click", onClick));
          };
          window.addEventListener("keydown", onKey);
          buttons.forEach((b) => b.addEventListener("click", onClick));
        });
        fix.textContent = "+";
        fix.style.fontSize = "";
        fix.hidden = true;
        await presentTrial(t); // same trial, fresh
        return;
      }
      const rt = Math.round(T.now() - t0);
      const correct = byKey[choice.key].name === t.ink.name;
      results.push({
        trial: results.length + 1, word: t.word.name, ink: t.ink.name,
        congruent: t.congruent ? "con" : "inc",
        response: byKey[choice.key].name,
        correct: correct ? 1 : 0, rt,
      });
      stim.textContent = "";
      stim.className = "stim";
      // minimum exposure: hold the word on screen for at least 1.6 s total
      const hold = Math.max(230, MIN_EXPOSURE - rt);
      await T.wait(hold);
    }

    for (let i = 0; i < block.length; i++) {
      T.setProgress(`Trial ${results.length + 1} / ${N}`);
      await presentTrial(block[i]);
    }

    const con = results.filter((r) => r.congruent === "con" && r.correct).map((r) => r.rt);
    const inc = results.filter((r) => r.congruent === "inc" && r.correct).map((r) => r.rt);
    const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
    const mC = mean(con), mI = mean(inc);
    const cost = mC !== null && mI !== null ? mI - mC : null;
    const nOk = results.filter((r) => r.correct).length;
    const acc = nOk / results.length;
    const incomplete = acc < ACC_GATE;

    return {
      incomplete,
      metrics: incomplete
        ? [
            { key: "attempted", label: "Trials answered", value: results.length, display: `${results.length} / ${N}` },
            { key: "accuracy", label: "Accuracy", value: Math.round(acc * 100), display: Math.round(acc * 100) + "%", hint: `a scored block needs ≥ ${ACC_GATE * 100}%` },
          ]
        : [
            { key: "cost", label: "Stroop cost", primary: true, value: cost === null ? null : Math.round(cost), display: T.ms(cost), hint: "incongruent minus congruent RT" },
            { key: "rtCon", label: "Congruent RT", value: mC === null ? null : Math.round(mC), display: T.ms(mC) },
            { key: "rtInc", label: "Incongruent RT", value: mI === null ? null : Math.round(mI), display: T.ms(mI) },
            { key: "accuracy", label: "Accuracy", value: Math.round(acc * 100), display: Math.round(acc * 100) + "%", hint: `${nOk}/${results.length} trials` },
          ],
      trials: results,
    };
  },
};
