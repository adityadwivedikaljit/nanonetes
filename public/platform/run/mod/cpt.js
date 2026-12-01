/* CPT-AX (continuous performance test) — letters stream; respond to X only
   when A immediately preceded it. Omissions measure inattention, commissions
   on non-A X trials measure impulsivity. The hosted instrument for the
   matrix's graded cpt levers (ang-l, ba9-l, cg-m, ifgop, mfg-l, smg-l, spl-l).
   Refs: Rosvold et al. (1956); the CPT-AX form (Servan-Schreiber et al., 1996). */
export default {
  id: "cpt",
  name: "CPT-AX (sustained attention)",
  group: "Attention & cognitive control",
  measures: "Sustained attention and response control — hits/RT on A→X, commissions on bait X's, omissions",
  minutes: 5,
  mode: "performance",
  regions: ["mfg", "cg", "spl", "ang", "ifg"],
  refs: "Rosvold et al. (1956); Servan-Schreiber et al. (1996)",
  brief: [
    "A stream of letters runs by. Respond ONLY when you see the pair: an A immediately followed by an X.",
    "An X without its A is a trap. A missed A→X is a lapse. Both count.",
  ],
  async mount(stage, T) {
    const FILLERS = ["B", "C", "D", "E", "F", "G", "H", "K"];
    const stim = T.el("div", { class: "stage-sub", id: "stim", role: "status", "aria-live": "assertive" }, "");
    stim.style.fontSize = "min(22vw, 140px)";
    stim.style.fontWeight = "700";
    stim.style.minHeight = "1.2em";
    const status = T.el("div", { class: "stage-sub", id: "st" }, "");
    const hint = T.el("div", { class: "stage-sub" }, "press only for X right after A (F / tap)");
    stage.append(stim, status, hint);

    let resolvePress = null;
    const press = () => { if (resolvePress) { const r = resolvePress; resolvePress = null; r(true); } };
    const keyHandler = (e) => {
      if (e.key.toLowerCase() === "f" || e.key === " ") { e.preventDefault(); press(); }
    };
    window.addEventListener("keydown", keyHandler);
    const btn = T.el("button", { class: "btn", type: "button", style: "display:block;margin:10px auto 0" }, "RESPOND (F)");
    btn.addEventListener("click", press);
    stage.append(btn);

    // build 90 trials: 16 A→X targets, 14 bait X (no A), fillers
    const plan = [];
    for (let i = 0; i < 16; i++) plan.push(["A", "X", "target"]);
    for (let i = 0; i < 14; i++) plan.push([FILLERS[i % FILLERS.length], "X", "bait"]);
    while (plan.length < 90) {
      plan.push([FILLERS[Math.floor(Math.random() * FILLERS.length)], FILLERS[Math.floor(Math.random() * FILLERS.length)], "filler"]);
    }
    // interleave targets/baits into the filler stream
    const specials = plan.splice(0, 30);
    for (const s of specials) {
      const at = 2 + Math.floor(Math.random() * (plan.length - 1));
      plan.splice(at, 0, s);
    }
    // ensure bait X's are never preceded by A (would be targets)
    for (let i = 1; i < plan.length; i++) {
      if (plan[i][1] === "X" && plan[i][2] === "bait" && plan[i - 1][0] === "A") {
        plan[i][0] = "C";
      }
    }

    const trials = T.observations();
    let n = 0, prevA = false;
    const runTrial = async (letter, kind) => {
      n++;
      status.textContent = `Trial ${n} / ${plan.length}`;
      stim.textContent = letter;
      const t0 = performance.now();
      const pressed = await new Promise((resolve) => {
        resolvePress = resolve;
        setTimeout(() => { if (resolvePress) { const r = resolvePress; resolvePress = null; r(false); } }, kind === "target" || letter === "X" ? 1100 : 650);
      });
      const rt = pressed ? Math.round(performance.now() - t0) : null;
      stim.textContent = "";
      await T.wait(320);
      const truth = kind === "target" ? 1 : 0;
      trials.push({ trial: n, letter, kind, prevA: prevA ? 1 : 0, pressed: pressed ? 1 : 0, rt, correct: pressed === !!truth ? 1 : 0, error: kind === "target" ? (pressed ? 0 : "omission") : (pressed ? "commission" : "none") });
      prevA = letter === "A";
    };
    status.textContent = "Watch for A → X.";
    for (const [letter, , kind] of plan) await runTrial(letter, kind);
    window.removeEventListener("keydown", keyHandler);
    btn.remove();

    const tgt = trials.filter((r) => r.kind === "target");
    const hits = tgt.filter((r) => r.pressed);
    const hitRt = hits.length ? Math.round(hits.reduce((s, r) => s + (r.rt ?? 0), 0) / hits.length) : null;
    const omi = tgt.length - hits.length;
    const bait = trials.filter((r) => r.kind === "bait");
    const com = bait.filter((r) => r.pressed).length;
    const acc = Math.round(100 * trials.filter((r) => r.correct).length / trials.length);

    return {
      metrics: [
        { key: "hits", label: "A→X hits", primary: true, value: hits.length, display: `${hits.length}/16`, hint: "pairs caught" },
        { key: "hitRt", label: "Hit RT", value: hitRt, display: hitRt === null ? "—" : `${hitRt} ms` },
        { key: "commissions", label: "Bait X presses", value: com, display: `${com}/14`, hint: "X without its A — the impulsivity readout" },
        { key: "omissions", label: "Missed pairs", value: omi, display: `${omi}/16`, hint: "the lapses" },
        { key: "accuracy", label: "Accuracy", value: acc, display: `${acc}%` },
      ],
      trials,
    };
  },
};
