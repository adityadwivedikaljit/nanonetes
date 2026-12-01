/* Random-dot motion discrimination (Newsome & Paré 1988; Shadlen et al.
   1996) — a field of flickering dots in which a coherent fraction drifts
   left or right; the participant judges the dominant direction. Hosted
   instrument for the matrix's graded motion-discrimination levers (8
   occipital regions). Rendered on a <canvas> — no external assets. */
export default {
  id: "mdot",
  name: "Motion discrimination",
  group: "Attention & cognitive control",
  measures: "Motion-coherence sensitivity — direction-discrimination accuracy across coherence levels",
  minutes: 4,
  mode: "performance",
  regions: ["ba17", "ba18", "mog", "mog"],
  refs: "Newsome & Paré (1988); Shadlen et al. (1996)",
  brief: [
    "A cloud of dots flickers in a dark field. A fraction of them drift together — all left or all right — while the rest scatter randomly. Call the dominant direction: F = left, J = right.",
    "Across the scored trials the coherent fraction steps down — half the dots, then a quarter, then none. How far down that ladder you still track the drift is your motion-coherence threshold.",
  ],
  async mount(stage, T) {
    const SIZE = 420;
    const NDOTS = 120;
    const SPEED = 110;     // coherent drift speed, px per second
    const TRIALMS = 1200;  // dot window — answer inside it
    const FIXMS = 450;     // fixation before the dots appear
    const GAPMS = 220;     // blank after the response
    const KEYS = [
      { key: "f", label: "◄ Left" },
      { key: "j", label: "Right ►" },
    ];

    const canvas = T.el("canvas", {
      width: SIZE,
      height: SIZE,
      role: "img",
      "aria-label": "Animated field of moving dots",
      style: "display:block;margin:0 auto;border:2px solid var(--rule);border-radius:8px;background:#0a0c10;max-width:92vw",
    });
    const status = T.el("div", { class: "stage-sub", id: "st" }, "");
    stage.append(canvas, status);
    const buttons = T.buttonRow(stage, KEYS);
    const ctx = canvas.getContext("2d");

    const dots = Array.from({ length: NDOTS }, () => ({
      x: Math.random() * SIZE,
      y: Math.random() * SIZE,
    }));
    const role = new Uint8Array(NDOTS); // 1 = coherent drift on this trial
    let dir = 1;                        // drift sign, set per trial
    let moving = false;
    let last = 0;
    let raf = 0;
    let live = true;

    const frame = (ts) => {
      if (!live || !canvas.isConnected) { live = false; return; }
      const dt = last ? Math.min(ts - last, 50) : 16.7;
      last = ts;
      if (moving) {
        const step = (SPEED * dt) / 1000;
        for (let i = 0; i < NDOTS; i++) {
          const d = dots[i];
          if (role[i]) {
            d.x += dir * step;
            if (d.x >= SIZE) d.x -= SIZE;
            if (d.x < 0) d.x += SIZE;
          } else {
            d.x = Math.random() * SIZE; // noise pool replots every frame
            d.y = Math.random() * SIZE;
          }
        }
      }
      ctx.fillStyle = "#0a0c10";
      ctx.fillRect(0, 0, SIZE, SIZE);
      if (moving) {
        ctx.fillStyle = "rgba(245,245,241,.92)";
        for (const d of dots) {
          ctx.beginPath();
          ctx.arc(d.x, d.y, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // hairline fixation cross between trials
        ctx.strokeStyle = "rgba(245,245,241,.85)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(SIZE / 2 - 9, SIZE / 2);
        ctx.lineTo(SIZE / 2 + 9, SIZE / 2);
        ctx.moveTo(SIZE / 2, SIZE / 2 - 9);
        ctx.lineTo(SIZE / 2, SIZE / 2 + 9);
        ctx.stroke();
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    // which dots drift coherently is re-drawn at random every trial
    const setRoles = (coherence) => {
      role.fill(0);
      const order = T.shuffled(dots.map((_, i) => i));
      for (let i = 0; i < Math.round(NDOTS * coherence); i++) role[order[i]] = 1;
    };

    const runTrial = async (coherence, side) => {
      status.textContent = "";
      await T.wait(FIXMS);
      dir = side === "left" ? -1 : 1;
      setRoles(coherence);
      moving = true;
      const t0 = T.now();
      const choice = await T.awaitChoice({ keys: ["f", "j"], buttons, deadline: TRIALMS });
      moving = false;
      const answer = choice.key === "f" ? "left" : choice.key === "j" ? "right" : "none";
      const rt = choice.key ? Math.round(T.now() - t0) : null;
      const correct = answer === side ? 1 : 0;
      await T.wait(GAPMS);
      return { answer, rt, correct };
    };

    // practice — one walk down the coherence ladder, unscored, with feedback
    const ladder = [0.5, 0.25, 0];
    for (let i = 0; i < ladder.length; i++) {
      T.setProgress(`Practice ${i + 1} / 3`);
      const side = Math.random() < 0.5 ? "left" : "right";
      const res = await runTrial(ladder[i], side);
      status.textContent = res.answer === "none"
        ? "Too slow — answer inside the dot window: F = left, J = right."
        : res.correct ? `Correct — the drift was ${side}.` : `It drifted ${side}.`;
      await T.wait(1000);
    }
    status.textContent = "";

    // 30 scored trials — coherence cycles [0.5, 0.25, 0.0] × random direction
    const plan = [];
    for (let c = 0; c < 10; c++) {
      for (const coherence of ladder) {
        plan.push({ coherence, direction: Math.random() < 0.5 ? "left" : "right" });
      }
    }
    const block = T.shuffled(plan);

    const trials = T.observations();
    for (let i = 0; i < block.length; i++) {
      const t = block[i];
      T.setProgress(`Trial ${i + 1} / ${block.length}`);
      const res = await runTrial(t.coherence, t.direction);
      trials.push({
        trial: i + 1,
        coherence: t.coherence,
        direction: t.direction,
        answer: res.answer,
        rt: res.rt,
        correct: res.correct,
      });
    }

    // psychometric readout — accuracy falls toward chance as signal thins
    const pct = (rows) => rows.length
      ? Math.round(100 * rows.filter((r) => r.correct).length / rows.length)
      : null;
    const accHigh = pct(trials.filter((r) => r.coherence === 0.5));
    const accMid = pct(trials.filter((r) => r.coherence === 0.25));
    const accLow = pct(trials.filter((r) => r.coherence === 0));
    const accAll = Math.round(100 * trials.filter((r) => r.correct).length / trials.length);
    const rts = trials.filter((r) => r.correct && r.rt !== null).map((r) => r.rt);
    const rtMean = rts.length ? Math.round(rts.reduce((a, b) => a + b, 0) / rts.length) : null;

    // stop the loop — no leaked animation frames after the task ends
    live = false;
    cancelAnimationFrame(raf);

    return {
      metrics: [
        { key: "accHigh", label: "Accuracy @ 50% coherence", primary: true, value: accHigh, display: accHigh === null ? "—" : `${accHigh}%`, hint: "10 trials — half the dots drift together" },
        { key: "accMid", label: "Accuracy @ 25% coherence", value: accMid, display: accMid === null ? "—" : `${accMid}%`, hint: "10 trials — a quarter of the dots drift together" },
        { key: "accLow", label: "Accuracy @ 0% coherence", value: accLow, display: accLow === null ? "—" : `${accLow}%`, hint: "10 trials — pure noise; 50% is chance" },
        { key: "accuracy", label: "Overall accuracy", value: accAll, display: `${accAll}%` },
        { key: "rtMean", label: "Mean RT", value: rtMean, display: T.ms(rtMean), hint: "correct trials" },
      ],
      trials,
    };
  },
};
