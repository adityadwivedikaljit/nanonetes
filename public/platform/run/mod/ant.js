/* Attention Network Test (ANT) — cueing × flanker composite: alerting
   (no-cue vs double-cue), orienting (center vs spatial cue), executive
   conflict (incongruent vs congruent flankers). Fan, McCandliss, Sommer,
   Raz & Posner (2002). The hosted instrument for the matrix's graded ant
   levers (7 regions).
   Respond to the CENTER arrow's direction. */
export default {
  id: "ant",
  name: "Attention Network Test",
  group: "Attention & cognitive control",
  measures: "The three attention networks — alerting, orienting and executive-conflict effects in one task",
  minutes: 5,
  mode: "performance",
  regions: ["ang", "ips", "mfg", "cg"],
  refs: "Fan, McCandliss, Sommer, Raz & Posner (2002)",
  brief: [
    "Arrows in a line: press the direction of the MIDDLE arrow only. Some trials warn you first — sometimes generally, sometimes exactly where the line will appear.",
    "The readout: three effects at once — how much a general warning helps (alerting), how much knowing the side helps (orienting), and how much the lying flankers cost you (conflict).",
  ],
  async mount(stage, T) {
    const cueBox = T.el("div", { class: "stage-sub", id: "cue", style: "min-height:1.6em;font-size:26px;letter-spacing:8px" }, "");
    const stim = T.el("div", { class: "stage-sub", id: "stim", role: "status", "aria-live": "assertive" }, "");
    stim.style.fontSize = "min(9vw, 48px)";
    stim.style.fontWeight = "700";
    stim.style.minHeight = "1.4em";
    stim.style.letterSpacing = "6px";
    const status = T.el("div", { class: "stage-sub", id: "st" }, "");
    const hint = T.el("div", { class: "stage-sub" }, "F = middle arrow LEFT · J = middle arrow RIGHT");
    stage.append(cueBox, stim, status, hint);

    let resolvePress = null;
    const press = (v) => { if (resolvePress) { const r = resolvePress; resolvePress = null; r(v); } };
    const keyHandler = (e) => {
      const k = e.key.toLowerCase();
      if (k === "f") { e.preventDefault(); press("left"); }
      else if (k === "j") { e.preventDefault(); press("right"); }
    };
    window.addEventListener("keydown", keyHandler);
    const btns = T.el("div", { style: "display:flex;gap:12px;justify-content:center;margin-top:8px" });
    const bl = T.el("button", { class: "btn", type: "button" }, "← left (F)");
    const br = T.el("button", { class: "btn", type: "button" }, "right → (J)");
    bl.addEventListener("click", () => press("left"));
    br.addEventListener("click", () => press("right"));
    btns.append(bl, br);
    stage.append(btns);

    const row = (dir) => {
      const flank = dir === "left" ? "→" : "←";
      return `${flank}${flank}${dir === "left" ? "←" : "→"}${flank}${flank}`;
    };
    const ask = async (dir) => {
      const t0 = performance.now();
      const answer = await new Promise((resolve) => {
        resolvePress = resolve;
        setTimeout(() => { if (resolvePress) { const r = resolvePress; resolvePress = null; r(null); } }, 1800);
      });
      const rt = answer === null ? null : Math.round(performance.now() - t0);
      return { answer, rt };
    };

    // practice: 4 trials
    status.textContent = "Practice — middle arrow only.";
    for (const dir of ["left", "right", "left", "right"]) {
      cueBox.textContent = "＋";
      await T.wait(400);
      cueBox.textContent = "";
      stim.textContent = row(dir);
      const a = await new Promise((r) => { resolvePress = r; setTimeout(() => { if (resolvePress) { const rr = resolvePress; resolvePress = null; rr(null); } }, 1800); });
      stim.textContent = "";
      status.textContent = a === dir ? "Good." : a === null ? "Too slow." : "Middle arrow only.";
      await T.wait(550);
    }

    const plan = [];
    const CUES = ["none", "center", "spatial"];
    for (let i = 0; i < 36; i++) {
      plan.push({
        cue: CUES[i % 3],
        congruent: Math.random() < 0.5,
        dir: Math.random() < 0.5 ? "left" : "right",
      });
    }
    for (let i = plan.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [plan[i], plan[j]] = [plan[j], plan[i]];
    }

    const trials = T.observations();
    let n = 0;
    status.textContent = "Go.";
    for (const p of plan) {
      n++;
      status.textContent = `Trial ${n} / ${plan.length}`;
      cueBox.textContent = p.cue === "none" ? "" : p.cue === "center" ? "＋" : p.dir === "left" ? "＋  ·" : "·  ＋";
      await T.wait(400);
      cueBox.textContent = "";
      await T.wait(150);
      const center = p.congruent ? p.dir : (p.dir === "left" ? "right" : "left");
      stim.textContent = p.congruent ? row(p.dir) : row(p.dir).replace(center === "left" ? "←" : "→", center === "left" ? "→" : "←");
      const { answer, rt } = await ask(center);
      const correct = answer === center ? 1 : 0;
      stim.textContent = "";
      trials.push({ trial: n, cue: p.cue, congruency: p.congruent ? "congruent" : "incongruent", rt, correct });
      await T.wait(300);
    }
    window.removeEventListener("keydown", keyHandler);
    btns.remove();

    const rtOf = (cue, cong) => {
      const rs = trials.filter((r) => r.correct && r.rt !== null && r.cue === cue && r.congruency === cong).map((r) => r.rt);
      return rs.length ? rs.reduce((s, v) => s + v, 0) / rs.length : null;
    };
    const mean = (a) => (a.length ? Math.round(a.reduce((s, v) => s + v, 0) / a.length) : null);
    const d = (x, y) => (x !== null && y !== null ? Math.round(x - y) : null);
    const alerting = d(mean(trials.filter((r) => r.correct && r.rt !== null && r.cue === "none").map((r) => r.rt)),
                       mean(trials.filter((r) => r.correct && r.rt !== null && r.cue === "center").map((r) => r.rt)));
    const orienting = d(mean(trials.filter((r) => r.correct && r.rt !== null && r.cue === "center").map((r) => r.rt)),
                        mean(trials.filter((r) => r.correct && r.rt !== null && r.cue === "spatial").map((r) => r.rt)));
    const conflict = d(mean(trials.filter((r) => r.correct && r.rt !== null && r.congruency === "incongruent").map((r) => r.rt)),
                       mean(trials.filter((r) => r.correct && r.rt !== null && r.congruency === "congruent").map((r) => r.rt)));
    const acc = Math.round(100 * trials.filter((r) => r.correct).length / trials.length);

    return {
      metrics: [
        { key: "conflict", label: "Executive conflict", primary: true, value: conflict, display: conflict === null ? "—" : `${conflict} ms`, hint: "incongruent − congruent: the cost of lying flankers" },
        { key: "alerting", label: "Alerting effect", value: alerting, display: alerting === null ? "—" : `${alerting} ms`, hint: "no-cue − center-cue" },
        { key: "orienting", label: "Orienting effect", value: orienting, display: orienting === null ? "—" : `${orienting} ms`, hint: "center-cue − spatial-cue" },
        { key: "accuracy", label: "Accuracy", value: acc, display: `${acc}%` },
      ],
      trials,
    };
  },
};
