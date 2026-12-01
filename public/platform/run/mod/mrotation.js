/* Mental rotation (rotated letter judgment) — decide normal vs mirrored for
   a letter shown at various angles; RT grows linearly with angular disparity
   (the classic mental-rotation signature). The hosted instrument for the
   matrix's graded mental-rotation levers (20 regions).
   Refs: Shepard & Metzler (1971); Cooper & Shepard (1973). */
export default {
  id: "mrotation",
  name: "Mental rotation (rotated letter)",
  group: "Working memory & speed",
  measures: "Mental-rotation speed — RT × angular disparity slope and mirror-discrimination accuracy",
  minutes: 4,
  mode: "performance",
  regions: ["ips", "spl", "pcun", "ba9"],
  refs: "Shepard & Metzler (1971); Cooper & Shepard (1973)",
  brief: [
    "A single letter appears, tipped at some angle. Is it a normal letter or its mirror image? Press N for normal, M for mirrored.",
    "The readout: your answer speed as the tip angle grows — the mind's own rotation curve.",
  ],
  async mount(stage, T) {
    const LETTERS = ["R", "F", "G", "J", "P"];
    const ANGLES = [0, 60, 120, 180, 240, 300];

    const stim = T.el("div", { class: "stage-sub", id: "stim", role: "status" }, "");
    stim.style.fontSize = "min(26vw, 170px)";
    stim.style.fontWeight = "700";
    stim.style.minHeight = "1.2em";
    const status = T.el("div", { class: "stage-sub", id: "st" }, "");
    const hint = T.el("div", { class: "stage-sub" }, "N = normal   ·   M = mirrored");
    stage.append(stim, status, hint);

    let resolvePress = null;
    const press = (v) => { if (resolvePress) { const r = resolvePress; resolvePress = null; r(v); } };
    const keyHandler = (e) => {
      const k = e.key.toLowerCase();
      if (k === "n") { e.preventDefault(); press("normal"); }
      else if (k === "m") { e.preventDefault(); press("mirrored"); }
    };
    window.addEventListener("keydown", keyHandler);
    const btns = T.el("div", { style: "display:flex;gap:12px;justify-content:center;margin-top:8px" });
    const bn = T.el("button", { class: "btn", type: "button" }, "normal (N)");
    const bm = T.el("button", { class: "btn", type: "button" }, "mirrored (M)");
    bn.addEventListener("click", () => press("normal"));
    bm.addEventListener("click", () => press("mirrored"));
    btns.append(bn, bm);
    stage.append(btns);

    const ask = async (ch, angle, mirrored) => {
      stim.textContent = ch;
      stim.style.transform = `rotate(${angle}deg) scaleX(${mirrored ? -1 : 1})`;
      const t0 = performance.now();
      const answer = await new Promise((resolve) => {
        resolvePress = resolve;
        setTimeout(() => { if (resolvePress) { const r = resolvePress; resolvePress = null; r(null); } }, 6000);
      });
      const rt = answer === null ? null : Math.round(performance.now() - t0);
      stim.textContent = "";
      stim.style.transform = "";
      await T.wait(250);
      return { answer, rt };
    };

    // practice: 3 unscored
    status.textContent = "Practice — normal, or flipped?";
    for (const [ch, a, m] of [["R", 0, false], ["R", 120, true], ["F", 240, false]]) {
      stim.textContent = ch;
      stim.style.transform = `rotate(${a}deg) scaleX(${m ? -1 : 1})`;
      const a2 = await new Promise((r) => { resolvePress = r; setTimeout(() => { if (resolvePress) { const rr = resolvePress; resolvePress = null; rr(null); } }, 6000); });
      stim.textContent = "";
      status.textContent = a2 === (m ? "mirrored" : "normal") ? "Good." : `That was ${m ? "mirrored" : "normal"}.`;
      await T.wait(550);
    }

    // main: 5 letters × 6 angles, mirrored counterbalanced → 60 trials is long; use 2 letters × 6 angles × 2 + 12 fillers = 36
    const plan = [];
    for (const ch of ["R", "G"]) {
      for (const a of ANGLES) {
        plan.push({ ch, angle: a, mirrored: false });
        plan.push({ ch, angle: a, mirrored: true });
      }
    }
    for (let i = plan.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [plan[i], plan[j]] = [plan[j], plan[i]];
    }
    const trials = T.observations();
    let n = 0;
    for (const p of plan) {
      n++;
      status.textContent = `Trial ${n} / ${plan.length}`;
      const truth = p.mirrored ? "mirrored" : "normal";
      const { answer, rt } = await ask(p.ch, p.angle, p.mirrored);
      trials.push({ trial: n, letter: p.ch, angle: p.angle, mirrored: p.mirrored ? 1 : 0, answer: answer ?? "none", rt, correct: answer === truth ? 1 : 0 });
    }
    window.removeEventListener("keydown", keyHandler);
    btns.remove();

    const correct = trials.filter((r) => r.correct && r.rt !== null);
    const acc = Math.round(100 * trials.filter((r) => r.correct).length / trials.length);
    // rotation slope: linear fit RT = a + b·min(angle, 360−angle) — the disparity is bidirectional
    const pts = correct.map((r) => ({ d: Math.min(r.angle, 360 - r.angle), rt: r.rt }));
    const mx = pts.reduce((s, p) => s + p.d, 0) / pts.length;
    const my = pts.reduce((s, p) => s + p.rt, 0) / pts.length;
    const slope = pts.length > 1
      ? Math.round(pts.reduce((s, p) => s + (p.d - mx) * (p.rt - my), 0) / pts.reduce((s, p) => s + (p.d - mx) ** 2, 0))
      : null;
    const meanRT = my === undefined ? null : Math.round(my);

    return {
      metrics: [
        { key: "slope", label: "Rotation slope", primary: true, value: slope, display: slope === null ? "—" : `${slope} ms/30°`, hint: "RT growth per unit of angular disparity — the mental rotation curve" },
        { key: "meanRT", label: "Mean RT", value: meanRT, display: `${meanRT} ms` },
        { key: "accuracy", label: "Accuracy", value: acc, display: `${acc}%` },
      ],
      trials,
    };
  },
};
