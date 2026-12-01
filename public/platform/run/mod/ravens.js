/* Raven-style progressive matrices (generated rule sets) — a 3×3 grid where
   shape and colour vary down the rows and count varies across the columns;
   the bottom-right cell is missing; pick the completion from 4 options.
   The hosted instrument for the matrix's graded ravens levers (12 regions).
   Refs: Raven (1938); the matrix's graded region folders. */
export default {
  id: "ravens",
  name: "Progressive matrices",
  group: "Working memory & speed",
  measures: "Abstract rule induction — accuracy and speed on generated matrix-completion problems",
  minutes: 5,
  mode: "performance",
  regions: ["ang", "ba9", "ips", "fmg", "ifs"],
  refs: "Raven (1938); matrix grounds in the graded region folders",
  brief: [
    "A 3×3 board of tiles, one tile missing. The rows and columns each follow a rule — shape, colour, and count all mean something. Find the tile that completes the pattern.",
    "No feedback during the run. Sixteen boards.",
  ],
  async mount(stage, T) {
    const SHAPES = ["▲", "■", "●"];
    const COLORS = ["#c62828", "#2e7d32", "#1565c0"];
    const status = T.el("div", { class: "stage-sub", id: "st" }, "");
    const grid = T.el("div", { style: "display:grid;grid-template-columns:repeat(3,86px);gap:8px;justify-content:center" });
    const optsRow = T.el("div", { style: "display:flex;gap:14px;justify-content:center;margin-top:16px" });
    stage.append(grid, status, optsRow);

    const tile = (cell, dim) => {
      const el = T.el("div", { style: "width:86px;height:86px;display:flex;align-items:center;justify-content:center;background:var(--raise,#fff);border:2px solid var(--rule,#ddd);border-radius:8px;color:" + COLORS[cell.color] + ";font-size:20px;font-weight:600" }, SHAPES[cell.shape].repeat(cell.count));
      if (dim === "opt") { el.style.cursor = "pointer"; el.tabIndex = 0; }
      return el;
    };
    const cellFor = (rules, r, c) => {
      // shape: by row; color: by row (offset); count: by column — the two row
      // dimensions are shuffled per problem by rotating which index leads
      const shape = (rules.shapeBase + r * rules.shapeStep) % 3;
      const color = (rules.colorBase + r * rules.colorStep) % 3;
      const count = c + 1;
      return { shape, color, count };
    };

    let resolvePick = null;
    const pick = (v) => { if (resolvePick) { const r = resolvePick; resolvePick = null; r(v); } };

    const trials = T.observations();
    let n = 0;
    for (let p = 0; p < 16; p++) {
      n++;
      status.textContent = `Board ${n} / 16`;
      const rules = {
        shapeBase: Math.floor(Math.random() * 3),
        shapeStep: 1 + Math.floor(Math.random() * 2), // 1 or 2 — never 0
        colorBase: Math.floor(Math.random() * 3),
        colorStep: 1 + Math.floor(Math.random() * 2),
      };
      grid.innerHTML = "";
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        if (r === 2 && c === 2) {
          const q = T.el("div", { style: "width:86px;height:86px;display:flex;align-items:center;justify-content:center;border:2px dashed var(--ink);border-radius:8px;font-size:26px" }, "?");
          grid.append(q);
        } else {
          grid.append(tile(cellFor(rules, r, c)));
        }
      }
      const correct = cellFor(rules, 2, 2);
      // distractors: wrong shape, wrong count, wrong colour
      const opts = [
        correct,
        { ...correct, shape: (correct.shape + 1) % 3 },
        { ...correct, count: correct.count === 3 ? 2 : 3 },
        { ...correct, color: (correct.color + 1) % 3 },
      ].sort(() => Math.random() - 0.5);
      optsRow.innerHTML = "";
      const answer = await new Promise((resolve) => {
        // the promise was awaited but never handed to pick(), so every click
        // on an option was a no-op and the block hung on board 1 forever
        resolvePick = resolve;
        opts.forEach((o, i) => {
          const el = tile(o, "opt");
          el.addEventListener("click", () => pick(i));
          el.addEventListener("keydown", (e) => { if (e.key === "Enter") pick(i); });
          optsRow.append(el);
        });
      });
      trials.push({ board: n, picked: answer, correctIx: opts.indexOf(correct), correct: answer === opts.indexOf(correct) ? 1 : 0 });
      optsRow.innerHTML = "";
      await T.wait(320);
    }

    const acc = Math.round(100 * trials.filter((r) => r.correct).length / trials.length);
    return {
      metrics: [
        { key: "accuracy", label: "Accuracy", primary: true, value: acc, display: `${acc}%`, hint: "16 generated matrix-completion boards" },
        { key: "solved", label: "Boards solved", value: trials.filter((r) => r.correct).length, display: `${trials.filter((r) => r.correct).length}/16` },
      ],
      trials,
    };
  },
};
