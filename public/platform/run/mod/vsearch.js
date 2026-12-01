/* Visual search (feature vs conjunction) — find the target among
   distractors; conjunction search costs grow with set size, pop-out does
   not (Treisman & Gelade 1980). The hosted instrument for the matrix's
   graded visual-search levers (ba17-m, ba18-m, cun-m, iog-l, lgg-m, mog-l,
   ocp-m, sog-l). Rendered as CSS-positioned glyphs — no canvas, no assets. */
export default {
  id: "vsearch",
  name: "Visual search (feature / conjunction)",
  group: "Attention & cognitive control",
  measures: "Search efficiency — RT × set-size slope for conjunction vs feature targets",
  minutes: 4,
  mode: "performance",
  regions: ["ba17", "ba18", "mog", "sog", "cun"],
  refs: "Treisman & Gelade (1980); matrix grounds in the graded region folders",
  brief: [
    "A field of coloured bars appears. Find the target: on FEATURE trials it is the only one of its colour; on CONJUNCTION trials it shares colour with some and tilt with others — only the combination is unique.",
    "The readout: how much harder your eyes work as the field grows.",
  ],
  async mount(stage, T) {
    const field = T.el("div", { style: "position:relative;width:min(520px,94%);height:min(340px,50vh);margin:0 auto;border:2px solid var(--rule);border-radius:8px;overflow:hidden;background:var(--raise,#fff)" });
    const status = T.el("div", { class: "stage-sub", id: "st" }, "");
    const hint = T.el("div", { class: "stage-sub" }, "click the RED VERTICAL bar — in both trial kinds");
    stage.append(field, status, hint);

    const mkBar = (color, vertical, x, y) => {
      const b = T.el("div", { style: `position:absolute;width:${vertical ? 8 : 26}px;height:${vertical ? 26 : 8}px;background:${color};border-radius:2px;left:${x}%;top:${y}%` });
      b.style.cursor = "pointer";
      return b;
    };
    const COLORS = ["#1565c0", "#2e7d32", "#b58900"]; // blue, green, ochre — target is red
    const RED = "#c62828";

    let resolvePick = null;
    field.addEventListener("click", (e) => {
      if (!resolvePick) return;
      const isTarget = e.target === resolvePick.el;
      const r = resolvePick; resolvePick = null;
      // resolvePick is { el, t0, resolve } — the promise is r.resolve, not r
      // (calling r() threw "r is not a function" on every click and on every
      // 6 s timeout, so the trial never resolved and the block hung)
      r.resolve({ hit: isTarget, rt: Math.round(performance.now() - r.t0) });
    });

    const runTrial = async (kind, setSize) => {
      field.innerHTML = "";
      await new Promise((r) => setTimeout(r, 250));
      const target = mkBar(RED, true, 6 + Math.random() * 88, 6 + Math.random() * 88);
      const items = [target];
      for (let i = 0; i < setSize - 1; i++) {
        if (kind === "feature") {
          // feature distractors: red but always HORIZONTAL — the target pops
          // as the only vertical red; a red vertical distractor would be a
          // second target (the classic feature-design law)
          items.push(mkBar(RED, false, 4 + Math.random() * 90, 4 + Math.random() * 90));
        } else {
          // conjunction: half the distractors are red+tilted, half blue/green+vertical
          const red = i % 2 === 0;
          items.push(mkBar(red ? RED : COLORS[i % COLORS.length], red ? false : Math.random() < 0.5, 4 + Math.random() * 90, 4 + Math.random() * 90));
        }
      }
      const t0 = performance.now();
      resolvePick = { el: target, t0, resolve: null };
      const result = await new Promise((resolve) => {
        resolvePick.resolve = resolve;
        setTimeout(() => { if (resolvePick) { const r = resolvePick; resolvePick = null; r.resolve({ hit: false, rt: null }); } }, 6000);
      });
      field.innerHTML = "";
      await new Promise((r) => setTimeout(r, 200));
      return result;
    };

    // practice: one of each
    status.textContent = "Practice — click the red vertical bar.";
    for (const [k, s] of [["feature", 8], ["conjunction", 8]]) {
      status.textContent = `Practice (${k}) — click the red vertical bar.`;
      await runTrial(k, s);
    }

    const plan = [];
    for (const kind of ["feature", "conjunction"]) {
      for (const size of [8, 16, 24]) {
        for (let r = 0; r < 3; r++) plan.push({ kind, size });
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
      status.textContent = `Search ${n} / ${plan.length} — ${p.kind}, ${p.size} items`;
      const res = await runTrial(p.kind, p.size);
      trials.push({ trial: n, kind: p.kind, setSize: p.size, hit: res.hit ? 1 : 0, rt: res.rt });
    }

    const rtFor = (kind, size) => {
      const rs = trials.filter((r) => r.kind === kind && r.setSize === size && r.hit && r.rt !== null).map((r) => r.rt);
      return rs.length ? rs.reduce((s, v) => s + v, 0) / rs.length : null;
    };
    const slope = (kind) => {
      const pairs = [8, 16, 24].map((s) => [s, rtFor(kind, s)]).filter(([, rt]) => rt !== null);
      if (pairs.length < 2) return null;
      const mx = pairs.reduce((s, p) => s + p[0], 0) / pairs.length;
      const my = pairs.reduce((s, p) => s + p[1], 0) / pairs.length;
      return Math.round(pairs.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / pairs.reduce((s, p) => s + (p[0] - mx) ** 2, 0));
    };
    const conjSlope = slope("conjunction");
    const featSlope = slope("feature");
    const acc = Math.round(100 * trials.filter((r) => r.hit).length / trials.length);

    return {
      metrics: [
        { key: "conjSlope", label: "Conjunction slope", primary: true, value: conjSlope, display: conjSlope === null ? "—" : `${conjSlope} ms/item`, hint: "the serial-search cost — grows with field size" },
        { key: "featSlope", label: "Feature slope", value: featSlope, display: featSlope === null ? "—" : `${featSlope} ms/item`, hint: "pop-out — should sit near zero" },
        { key: "accuracy", label: "Targets found", value: acc, display: `${acc}%` },
      ],
      trials,
    };
  },
};
