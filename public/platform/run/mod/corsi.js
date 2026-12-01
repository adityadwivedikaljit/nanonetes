/* Corsi block-tapping (Corsi, 1972; Kessels et al., 2000 standard 9-block). */
export default {
  id: "corsi",
  name: "Corsi blocks",
  group: "Working memory & speed",
  measures: "Visuospatial working memory",
  minutes: 4,
  mode: "performance",
  regions: ["spl", "hip", "phg", "sma"],
  refs: "Corsi (1972); Kessels et al. (2000)",
  brief: [
    "Nine blocks sit on the instrument. They flash in a sequence — tap them back in the same order. Two chances per length; the sequence grows until both attempts fail.",
    "Where digits test the ear, Corsi tests the eye: the visuospatial sketchpad.",
  ],
  async mount(stage, T) {
    // fixed quasi-random layout (Kessels et al. pattern, normalised)
    const LAYOUT = [
      [0.18, 0.26], [0.06, 0.62], [0.32, 0.78], [0.52, 0.14], [0.58, 0.52],
      [0.74, 0.82], [0.86, 0.42], [0.88, 0.12], [0.40, 0.42],
    ];
    const grid = T.el("div", { class: "block-grid", id: "grid", role: "group", "aria-label": "Corsi blocks" });
    const status = T.el("div", { class: "stage-sub", id: "st" }, "");
    stage.append(grid, status);
    const blocks = LAYOUT.map(([x, y], i) => {
      const b = T.el("button", { class: "block", type: "button", "data-idx": String(i), "aria-label": `block ${i + 1}` });
      b.style.position = "absolute";
      b.style.left = `calc(${(x * 100).toFixed(0)}% - 42px)`;
      b.style.top = `calc(${(y * 100).toFixed(0)}% - 42px)`;
      grid.append(b);
      return b;
    });
    // switch grid to relative container positioning
    grid.style.position = "relative";
    grid.style.display = "block";
    grid.style.width = "min(420px, 92%)";
    grid.style.height = "min(300px, 46vh)";

    function playSequence(seq) {
      return new Promise((resolve) => {
        let i = 0;
        const step = () => {
          if (i >= seq.length) { resolve(); return; }
          const b = blocks[seq[i]];
          b.classList.add("lit");
          setTimeout(() => { b.classList.remove("lit"); i++; setTimeout(step, 180); }, 420);
        };
        step();
      });
    }
    function tapSequence(len) {
      return new Promise((resolve) => {
        const taps = [];
        const handlers = blocks.map((b) => {
          const h = () => {
            b.classList.add("lit");
            setTimeout(() => b.classList.remove("lit"), 160);
            taps.push(Number(b.dataset.idx));
            if (taps.length >= len) {
              handlers.forEach((h2, i2) => blocks[i2].removeEventListener("click", h2));
              resolve(taps);
            }
          };
          b.addEventListener("click", h);
          return h;
        });
      });
    }

    const results = T.observations();
    let length = 2, failStreak = 0, span = null, trialNo = 0;
    while (failStreak < 2 && length <= 9) {
      for (let attempt = 0; attempt < 2 && failStreak < 2; attempt++) {
        trialNo++;
        T.setProgress(`Sequence length ${length} · attempt ${attempt + 1}/2`);
        let seq = T.shuffled([...Array(9).keys()]).slice(0, length);
        // prevent immediate cell repetition ambiguity: all unique already (slice of shuffled)
        status.textContent = "Watch…";
        await T.wait(800);
        await playSequence(seq);
        status.textContent = "Your turn — tap the same order";
        const taps = await tapSequence(length);
        const correct = taps.join(",") === seq.join(",");
        results.push({ trial: trialNo, length, shown: seq.join(","), tapped: taps.join(","), correct: correct ? 1 : 0 });
        if (correct) { span = length; failStreak = 0; } else failStreak++;
        status.textContent = correct ? "Correct." : "Not quite.";
        await T.wait(700);
      }
      if (failStreak < 2) length++;
    }

    return {
      metrics: [
        { key: "span", label: "Corsi span", primary: true, value: span, display: String(span ?? "—"), hint: "longest sequence fully reproduced" },
        { key: "trials", label: "Trials played", value: results.length, display: String(results.length) },
        { key: "perfectRuns", label: "Perfect sequences", value: results.filter((r) => r.correct).length, display: String(results.filter((r) => r.correct).length) },
      ],
      trials: results,
    };
  },
};
