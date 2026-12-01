/* Checkerboard reversal — pattern-reversal attention probe (the VEP
   reversal paradigm as a behavioural task): an 8×8 board inverts its tones
   every 500 ms; occasional border flashes ask whether the flash fell before
   or after the next reversal. The hosted instrument for the matrix's graded
   checkerboard-reversal levers (8 occipital regions).
   Refs: Spekreijse (1966); Odom et al. (2004, ISCEV standard). */
export default {
  id: "crev",
  name: "Checkerboard reversal",
  group: "Working memory & speed",
  measures: "Reversal-locked attention — probe accuracy against the reversal clock",
  minutes: 4,
  mode: "performance",
  regions: ["ba17", "ba18", "cun", "mog"],
  refs: "Spekreijse (1966); Odom et al. (2004, ISCEV standard)",
  brief: [
    "A checkerboard flips its shades every half second — steady as a clock. Sometimes the frame flashes white a moment BEFORE or AFTER a flip; your job is to say which.",
    "The readout: how precisely your attention is locked to the reversal clock.",
  ],
  async mount(stage, T) {
    const board = T.el("div", { style: "display:grid;grid-template-columns:repeat(8,40px);width:320px;margin:0 auto;border:4px solid var(--rule);border-radius:4px" });
    const flashPane = T.el("div", { style: "width:328px;height:6px;margin:0 auto 8px;background:transparent;transition:background .08s" });
    const status = T.el("div", { class: "stage-sub", id: "st" }, "");
    const hint = T.el("div", { class: "stage-sub" }, "F = flash came BEFORE the flip · J = AFTER the flip");
    stage.append(flashPane, board, status, hint);

    const cells = [];
    for (let i = 0; i < 64; i++) {
      const c = T.el("div", { style: "width:40px;height:40px;background:#2a2a2e" });
      board.append(c);
      cells.push(c);
    }
    let phase = 0;
    const paint = () => {
      cells.forEach((c, i) => {
        const r = Math.floor(i / 8), col = i % 8;
        c.style.background = (r + col) % 2 === phase ? "#2a2a2e" : "#cfcfcf";
      });
    };
    paint();

    let resolvePress = null;
    const press = (v) => { if (resolvePress) { const r = resolvePress; resolvePress = null; r(v); } };
    const keyHandler = (e) => {
      const k = e.key.toLowerCase();
      if (k === "f") { e.preventDefault(); press("pre"); }
      else if (k === "j") { e.preventDefault(); press("post"); }
    };
    window.addEventListener("keydown", keyHandler);
    const btns = T.el("div", { style: "display:flex;gap:12px;justify-content:center;margin-top:8px" });
    const bf = T.el("button", { class: "btn", type: "button" }, "before (F)");
    const bp = T.el("button", { class: "btn", type: "button" }, "after (J)");
    bf.addEventListener("click", () => press("pre"));
    bp.addEventListener("click", () => press("post"));
    btns.append(bf, bp);
    stage.append(btns);

    const ask = async () => {
      const t0 = performance.now();
      const answer = await new Promise((resolve) => {
        resolvePress = resolve;
        setTimeout(() => { if (resolvePress) { const r = resolvePress; resolvePress = null; r(null); } }, 2500);
      });
      const rt = answer === null ? null : Math.round(performance.now() - t0);
      return { answer, rt };
    };

    status.textContent = "Watch the flips. Answer the frame flashes.";
    const trials = T.observations();
    let reversals = 0;
    let stop = false;
    // the reversal clock runs while probes interleave
    const clock = (async () => {
      while (!stop) {
        await T.wait(500);
        phase = 1 - phase;
        paint();
        reversals++;
      }
    })();

    for (let n = 1; n <= 24; n++) {
      status.textContent = `Probe ${n} / 24`;
      const before = Math.random() < 0.5;
      // wait a random number of flips, then flash relative to the next one
      const preFlips = 1 + Math.floor(Math.random() * 2);
      let flipsWaited = 0;
      const startRev = reversals;
      while (reversals - startRev < preFlips) await T.wait(120);
      // flash: schedule so it lands just before or just after the NEXT flip
      if (before) flashPane.style.background = "#ffffff";
      await T.wait(before ? 380 : 520);
      if (!before) flashPane.style.background = "#ffffff";
      await T.wait(120);
      flashPane.style.background = "transparent";
      const truth = before ? "pre" : "post";
      const { answer, rt } = await ask();
      trials.push({ trial: n, flashBefore: truth, answer: answer ?? "none", rt, correct: answer === truth ? 1 : 0 });
      await T.wait(400);
    }
    stop = true;

    window.removeEventListener("keydown", keyHandler);
    btns.remove();
    const acc = Math.round(100 * trials.filter((r) => r.correct).length / trials.length);
    const ok = trials.filter((r) => r.correct && r.rt !== null);
    const meanRT = ok.length ? Math.round(ok.reduce((s, r) => s + r.rt, 0) / ok.length) : null;

    return {
      metrics: [
        { key: "accuracy", label: "Probe accuracy", primary: true, value: acc, display: `${acc}%`, hint: "flash-vs-reversal order judged across 24 probes" },
        { key: "meanRT", label: "Probe RT", value: meanRT, display: meanRT === null ? "—" : `${meanRT} ms` },
        { key: "reversals", label: "Reversals attended", value: reversals, display: String(reversals) },
      ],
      trials,
    };
  },
};
