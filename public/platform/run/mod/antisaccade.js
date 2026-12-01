/* Antisaccade (cued peripheral box, mouse analog) — on PRO trials click the
   lit box; on ANTI trials click the OPPOSITE box. Direction errors on anti
   trials are the inhibition readout. The hosted instrument for the matrix's
   graded antisaccade levers (ang-l, ba8-l, ba9-l, ifgop, ips-l, mfg-l,
   sma-m, smg-l).
   Refs: Hallett (1978); the matrix's Van Pelt saccade-adaptation grounds. */
export default {
  id: "antisaccade",
  name: "Antisaccade (cue / anti-cue)",
  group: "Attention & cognitive control",
  measures: "Oculomotor inhibition — correct anti-direction responses and their speed against pro trials",
  minutes: 4,
  mode: "performance",
  regions: ["mfg", "sma", "ba8", "ips", "ang"],
  refs: "Hallett (1978); matrix grounds incl. the saccade-adaptation profile (sma-m)",
  brief: [
    "A box flashes on one side. On BLUE-framed trials, click the lit box (pro). On RED-framed trials, click the box on the OPPOSITE side (anti).",
    "The readout: how often your hand obeys the rule instead of the flash.",
  ],
  async mount(stage, T) {
    const field = T.el("div", { class: "block-grid", style: "position:relative;display:block;width:min(520px,94%);height:min(240px,36vh)" });
    const mkBox = (side) => {
      const b = T.el("button", { class: "block", type: "button", "aria-label": side === 0 ? "left box" : "right box" });
      b.style.position = "absolute";
      b.style.width = "120px"; b.style.height = "120px";
      b.style.top = "50%"; b.style.transform = "translateY(-50%)";
      b.style.left = side === 0 ? "6%" : "auto"; b.style.right = side === 1 ? "6%" : "auto";
      return b;
    };
    const boxes = [mkBox(0), mkBox(1)];
    const cueL = T.el("div", { style: "position:absolute;left:6%;top:50%;transform:translateY(-50%);width:120px;height:120px;background:var(--raise);border:3px solid var(--ink);opacity:0" });
    const cueR = T.el("div", { style: "position:absolute;right:6%;top:50%;transform:translateY(-50%);width:120px;height:120px;background:var(--raise);border:3px solid var(--ink);opacity:0" });
    const frame = T.el("div", { style: "position:absolute;inset:0;border:4px solid var(--rule);transition:border-color .15s" });
    const status = T.el("div", { class: "stage-sub", id: "st" }, "");
    field.append(frame, cueL, cueR, boxes[0], boxes[1]);
    stage.append(field, status);
    const hint = T.el("div", { class: "stage-sub" }, "BLUE frame → click the lit box · RED frame → click the other side");
    stage.append(hint);

    const trials = T.observations();
    let n = 0;
    const run = async (kind) => {
      n++;
      status.textContent = `Trial ${n} — ${kind.toUpperCase()}`;
      frame.style.borderColor = kind === "pro" ? "var(--signal, #2d5da8)" : "#b3261e";
      await T.wait(700);
      const side = Math.random() < 0.5 ? 0 : 1;
      const cue = side === 0 ? cueL : cueR;
      cue.style.opacity = "1";
      const t0 = performance.now();
      const pick = await new Promise((resolve) => {
        const h0 = () => resolve(0), h1 = () => resolve(1);
        boxes[0].addEventListener("click", h0, { once: true });
        boxes[1].addEventListener("click", h1, { once: true });
        setTimeout(() => { if (resolve) { const r = resolve; resolve = null; r(-1); } }, 2500);
      });
      const rt = pick >= 0 ? Math.round(performance.now() - t0) : null;
      cue.style.opacity = "0";
      frame.style.borderColor = "var(--rule)";
      const truth = kind === "pro" ? side : 1 - side;
      const correct = pick === truth ? 1 : 0;
      status.textContent = rt === null ? "Too slow." : correct ? "Correct." : kind === "anti" ? "That was the flash side — the rule says OPPOSITE." : "Wrong side.";
      trials.push({ trial: n, kind, side, pick, rt, correct });
      await T.wait(650);
    };
    // practice: 2 pro, 2 anti
    status.textContent = "Practice.";
    for (const k of ["pro", "anti", "pro", "anti"]) await run(k);
    // main: 24 trials, interleaved 12/12
    const plan = [...Array(12).fill("pro"), ...Array(12).fill("anti")].sort(() => Math.random() - 0.5);
    status.textContent = "Go.";
    for (const k of plan) await run(k);

    const anti = trials.filter((r) => r.kind === "anti");
    const antiOk = anti.filter((r) => r.correct && r.rt !== null);
    const antiAcc = Math.round(100 * anti.filter((r) => r.correct).length / anti.length);
    const antiRt = antiOk.length ? Math.round(antiOk.reduce((s, r) => s + r.rt, 0) / antiOk.length) : null;
    const proOk = trials.filter((r) => r.kind === "pro" && r.correct && r.rt !== null);
    const proRt = proOk.length ? Math.round(proOk.reduce((s, r) => s + r.rt, 0) / proOk.length) : null;

    return {
      metrics: [
        { key: "antiAcc", label: "Anti accuracy", primary: true, value: antiAcc, display: `${antiAcc}%`, hint: "trials where the hand obeyed the rule, not the flash" },
        { key: "antiRt", label: "Anti RT", value: antiRt, display: antiRt === null ? "—" : `${antiRt} ms` },
        { key: "proRt", label: "Pro RT", value: proRt, display: proRt === null ? "—" : `${proRt} ms` },
      ],
      trials,
    };
  },
};
