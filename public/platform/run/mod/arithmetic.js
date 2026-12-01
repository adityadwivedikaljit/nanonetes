/* Mental arithmetic — timed two-digit addition and subtraction, keypad
   answered. The hosted instrument for the matrix's graded arithmetic levers
   (ang-l, ba9-l, ips-l, mfg-l, smg-l). Refs: the arithmetic-cognition
   literature (Dehaene & Cohen, 1997); matrix grounds in the region folders. */
export default {
  id: "arithmetic",
  name: "Mental arithmetic",
  group: "Working memory & speed",
  measures: "Calculation speed and accuracy under time pressure — two-digit +/− without paper",
  minutes: 4,
  mode: "performance",
  regions: ["mfg", "ips", "ang", "ba9", "smg"],
  refs: "Dehaene & Cohen (1997); matrix grounds in the graded region folders",
  brief: [
    "Twenty sums and differences, two digits, no paper. Type the answer and press enter — the clock is the whole game.",
    "The readout: how fast and how exactly the calculation circuits deliver.",
  ],
  async mount(stage, T) {
    const disp = T.el("div", { class: "stage-sub", id: "q", role: "status", "aria-live": "assertive" }, "");
    disp.style.fontSize = "min(12vw, 64px)";
    disp.style.fontWeight = "700";
    disp.style.minHeight = "1.2em";
    const entry = T.el("input", { type: "text", inputmode: "numeric", autocomplete: "off", "aria-label": "your answer", style: "font-size:26px;text-align:center;width:9ch;padding:6px 10px;background:transparent;color:inherit;border:2px solid var(--rule);border-radius:6px" });
    const status = T.el("div", { class: "stage-sub", id: "st" }, "");
    stage.append(disp, entry, status);
    entry.focus();

    const problems = [];
    for (let i = 0; i < 20; i++) {
      const plus = i % 2 === 0;
      let a = 21 + Math.floor(Math.random() * 70);
      let b = 11 + Math.floor(Math.random() * 60);
      if (!plus && b > a) [a, b] = [b, a];
      const answer = plus ? a + b : a - b;
      problems.push({ a, b, plus, answer });
    }
    const trials = T.observations();
    let n = 0;
    const askOne = (p) => new Promise((resolve) => {
      disp.textContent = `${p.a} ${p.plus ? "+" : "−"} ${p.b} =`;
      entry.value = "";
      const t0 = performance.now();
      const done = () => {
        entry.removeEventListener("keydown", onKey);
        const rt = Math.round(performance.now() - t0);
        const given = parseInt(entry.value, 10);
        resolve({ rt, given: Number.isNaN(given) ? null : given });
      };
      const onKey = (e) => { if (e.key === "Enter") { e.preventDefault(); done(); } };
      entry.addEventListener("keydown", onKey);
      setTimeout(() => { if (entry.value !== "" || true) { /* soft deadline handled below */ } }, 0);
    });

    status.textContent = "Type the answer, press Enter.";
    for (const p of problems) {
      n++;
      const withTimeout = Promise.race([
        askOne(p),
        new Promise((r) => setTimeout(() => r({ rt: null, given: null }), 20000)),
      ]);
      const { rt, given } = await withTimeout;
      const correct = given === p.answer ? 1 : 0;
      status.textContent = correct ? "Correct." : given === null ? "Time — moved on." : `The answer was ${p.answer}.`;
      trials.push({ trial: n, problem: `${p.a}${p.plus ? "+" : "-"}${p.b}`, given, answer: p.answer, rt, correct });
    }
    entry.remove();

    const correctOnes = trials.filter((r) => r.correct && r.rt !== null);
    const acc = Math.round(100 * trials.filter((r) => r.correct).length / trials.length);
    const meanRT = correctOnes.length ? Math.round(correctOnes.reduce((s, r) => s + r.rt, 0) / correctOnes.length) : null;

    return {
      metrics: [
        { key: "accuracy", label: "Accuracy", primary: true, value: acc, display: `${acc}%`, hint: "20 two-digit operations" },
        { key: "meanRT", label: "Mean RT (correct)", value: meanRT, display: meanRT === null ? "—" : `${meanRT} ms` },
        { key: "solved", label: "Solved", value: correctOnes.length, display: String(correctOnes.length) },
      ],
      trials,
    };
  },
};
