/* Symbol Digit Modalities Test — 90-second written-substitution analogue (Smith, 1982). */
export default {
  id: "sdmt",
  name: "Symbol–digit modalities",
  group: "Working memory & speed",
  measures: "Processing speed, incidental learning",
  minutes: 3,
  mode: "performance",
  regions: ["spl", "itg", "vis", "vassoc", "dlpfc"],
  refs: "Smith (1982), Symbol Digit Modalities Test",
  brief: [
    "A key pairs nine symbols with digits. Below, symbols appear without their digits — type the matching digit for each, left to right, as many as you can in 90 seconds.",
    "The score is correct substitutions in 90 seconds — one of the most sensitive single markers of processing speed in clinical neuropsychology.",
  ],
  async mount(stage, T) {
    const KEY = [
      { sym: "▲", d: "1" }, { sym: "●", d: "2" }, { sym: "■", d: "3" },
      { sym: "◆", d: "4" }, { sym: "▼", d: "5" }, { sym: "★", d: "6" },
      { sym: "✚", d: "7" }, { sym: "☰", d: "8" }, { sym: "✕", d: "9" },
    ];
    const bySym = Object.fromEntries(KEY.map((k) => [k.sym, k.d]));
    const TOTAL_MS = 90_000;

    stage.append(T.el("div", { class: "stage-note", style: "margin-bottom:16px" }, "Type the digit that matches each symbol. Row auto-advances."));

    const keyRow = T.el("div", { class: "sdmt-key" });
    for (const k of KEY) keyRow.append(T.el("div", { class: "sdmt-cell" }, k.sym, T.el("small", {}, k.d)));
    stage.append(keyRow);

    const rows = T.el("div", { class: "sdmt-rows" });
    stage.append(rows);
    const N_ITEMS = 63; // 9 rows of 7
    const items = [];
    for (let i = 0; i < N_ITEMS; i++) {
      const sym = KEY[Math.floor(Math.random() * 9)].sym;
      const item = T.el("div", { class: "sdmt-item" }, sym, T.el("input", {
        inputmode: "numeric", maxlength: "1", "aria-label": `item ${i + 1}`, "data-i": String(i),
      }));
      items.push(item);
      rows.append(item);
    }
    const inputs = items.map((it) => it.querySelector("input"));
    inputs[0].focus();
    const observed = T.observations();
    inputs.forEach((inp, i) => {
      inp.addEventListener("input", () => {
        inp.value = inp.value.replace(/[^0-9]/g, "").slice(0, 1);
        if (inp.value) observed.push({item:i+1,value:Number(inp.value),correct:Number(inp.value===bySym[items[i].textContent])});
        if (inp.value && i + 1 < inputs.length) inputs[i + 1].focus();
      });
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Backspace" && !inp.value && i > 0) inputs[i - 1].focus();
      });
    });

    const clock = T.el("div", { class: "stage-sub", id: "clock" }, "90.0 s");
    stage.append(clock);
    const t0 = T.now();
    const ticking = setInterval(() => {
      const left = Math.max(0, TOTAL_MS - (T.now() - t0));
      clock.textContent = (left / 1000).toFixed(1) + " s";
    }, 100);
    await T.wait(TOTAL_MS);
    clearInterval(ticking);
    inputs.forEach((inp) => (inp.disabled = true));

    let correct = 0, attempted = 0;
    const scored = [];
    items.forEach((it, i) => {
      const sym = it.textContent;
      const ans = it.querySelector("input").value;
      if (ans) attempted++;
      const ok = ans === bySym[sym];
      if (ok) correct++;
      scored.push({ item: i + 1, symbol: sym, answer: ans || "", target: bySym[sym], correct: ok ? 1 : 0 });
    });

    return {
      metrics: [
        { key: "sdmt", label: "Correct in 90 s", primary: true, value: correct, display: String(correct), hint: "written SDMT norms range widely by age" },
        { key: "attempted", label: "Attempted", value: attempted, display: String(attempted) },
        { key: "precision", label: "Precision", value: attempted ? Math.round((correct / attempted) * 100) : null, display: attempted ? Math.round((correct / attempted) * 100) + "%" : "—", hint: "correct of attempted" },
      ],
      trials: scored,
    };
  },
};
