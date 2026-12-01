/* Tower of London (planar move problem) — transform the start ball
   configuration into the target in as few moves as possible; minimum moves
   computed exactly (BFS over the tiny state space). The readout: perfect
   solutions and the moves-over-minimum ratio. The hosted instrument for the
   matrix's graded tol levers (ang-l, ba9-l, cd-l, cg-m, mfg-l, smg-l, spl-l).
   Refs: Shallice (1982); the matrix's graded region folders. */
export default {
  id: "tol",
  name: "Tower of London (planar moves)",
  group: "Working memory & speed",
  measures: "Planning ahead — problems solved within the minimum move count, and the moves-over-minimum ratio",
  minutes: 6,
  mode: "performance",
  regions: ["mfg", "cd", "ang", "cg", "smg"],
  refs: "Shallice (1982); matrix grounds in the graded region folders",
  brief: [
    "Three pegs, three balls. Make your board match the target board: click a topmost ball, then click the peg it should drop onto. Pegs hold 3, 2 and 1 balls.",
    "Every problem has a minimum number of moves. Matching the target in exactly that many is the perfect readout.",
  ],
  async mount(stage, T) {
    const BALLS = ["●", "◆", "▲"];
    const CAP = [3, 2, 1];
    const key = (st) => st.join("|");

    const legalMoves = (st) => {
      const out = [];
      for (let from = 0; from < 3; from++) {
        if (!st[from].length) continue;
        for (let to = 0; to < 3; to++) {
          if (to === from || st[to].length >= CAP[to]) continue;
          out.push([from, to]);
        }
      }
      return out;
    };
    const apply = (st, m) => {
      const s = st.slice();
      s[m[1]] = s[m[1]].concat(s[m[0]].slice(-1));
      s[m[0]] = s[m[0]].slice(0, -1);
      return s;
    };
    const minMoves = (start, target) => {
      const seen = new Set([key(start)]);
      let frontier = [start], d = 0;
      while (frontier.length) {
        if (frontier.some((s) => key(s) === key(target))) return d;
        d++;
        const next = [];
        for (const s of frontier) {
          for (const m of legalMoves(s)) {
            const ns = apply(s, m);
            if (!seen.has(key(ns))) { seen.add(key(ns)); next.push(ns); }
          }
        }
        frontier = next;
      }
      return d;
    };

    // problems: targets are canonical arrangements; start = target after k random moves.
    // Peg capacities are [3, 2, 1] left to right (the brief says so), so a
    // target may never stack two balls on the third peg: the old targets 5 and
    // 6 did ([[], [1], [0,2]] and [[2], [], [1,0]]), which made those boards
    // unsolvable — the block could never score, for anyone.
    const TARGETS = [
      [[0, 1], [2], []],
      [[], [0, 1], [2]],
      [[0], [2, 1], []],
      [[1], [0], [2]],
      [[0, 2], [1], []],
      [[2], [0, 1], []],
      [[0, 2], [], [1]],
      [[2, 1], [0], []],
    ];
    const KS = [2, 2, 2, 3, 3, 3, 4, 4];
    const problems = TARGETS.map((target, i) => {
      let start = target;
      for (let m = 0; m < KS[i]; m++) {
        const moves = legalMoves(start);
        start = apply(start, moves[Math.floor(Math.random() * moves.length)]);
      }
      if (key(start) === key(target)) { // degenerate: nudge once
        start = apply(start, legalMoves(start)[0]);
      }
      return { target, start, min: minMoves(start, target) };
    });

    const board = T.el("div", { class: "block-grid", style: "position:relative;display:flex;gap:26px;justify-content:center;align-items:flex-end;height:200px" });
    const targetPane = T.el("div", { style: "text-align:center" });
    const status = T.el("div", { class: "stage-sub", id: "st" }, "");
    const hint = T.el("div", { class: "stage-sub" }, "click a topmost ball, then a peg");
    const renderState = (st) => {
      const pegs = T.el("div", { style: "display:flex;gap:22px;align-items:flex-end" });
      st.forEach((peg, pi) => {
        const col = T.el("div", { style: "display:flex;flex-direction:column-reverse;align-items:center;width:64px" });
        const stack = T.el("div", { style: "display:flex;flex-direction:column-reverse;align-items:center;justify-content:flex-start;height:" + (CAP[pi] * 30) + "px" });
        peg.forEach((ball) => {
          const b = T.el("div", { style: "width:26px;height:26px;line-height:26px;text-align:center;border-radius:50%;border:2px solid var(--ink);font-size:13px" }, BALLS[ball]);
          b.dataset.peg = String(pi);
          b.style.cursor = "pointer";
          stack.append(b);
        });
        const base = T.el("div", { style: "width:64px;height:6px;background:var(--rule)" });
        col.append(stack, base);
        col.dataset.peg = String(pi);
        col.style.cursor = "pointer";
        col.addEventListener("click", () => pegClick(pi));
        pegs.append(col);
      });
      return pegs;
    };
    let st = null, sel = null, problemIx = 0, moves = 0;
    const trials = T.observations();
    let pegClick = () => {};
    const redraw = () => {
      board.innerHTML = "";
      board.append(renderState(st));
    };
    const showTarget = (target) => {
      targetPane.innerHTML = "<div class='stage-sub'>target</div>";
      const t = T.el("div", { style: "display:flex;gap:10px;justify-content:center" });
      target.forEach((peg, pi) => {
        const col = T.el("div", { style: "display:flex;flex-direction:column-reverse;align-items:center;height:" + (CAP[pi] * 22) + "px" });
        peg.forEach((ball) => {
          const b = T.el("div", { style: "width:18px;height:18px;line-height:18px;text-align:center;border-radius:50%;border:2px solid var(--ink);font-size:10px" }, BALLS[ball]);
          col.append(b);
        });
        t.append(col);
      });
      targetPane.append(t);
    };
    stage.append(targetPane, board, status, hint);

    for (const prob of problems) {
      st = prob.start;
      moves = 0;
      const min = prob.min;
      showTarget(prob.target);
      redraw();
      status.textContent = `Problem ${problemIx + 1} / ${problems.length} — minimum ${min} move${min === 1 ? "" : "s"}.`;
      const done = await new Promise((resolve) => {
        pegClick = (pi) => {
          if (sel === null) {
            if (!st[pi].length) return;
            sel = pi;
            status.textContent = `Ball from peg ${pi + 1} — click the destination peg.`;
            return;
          }
          if (pi === sel) { sel = null; status.textContent = "Deselected."; return; }
          if (st[pi].length >= CAP[pi]) { status.textContent = "That peg is full."; return; }
          st = apply(st, [sel, pi]);
          sel = null;
          moves++;
          redraw();
          if (key(st) === key(prob.target)) resolve({ moves, min });
        };
      });
      const perfect = done.moves === min ? 1 : 0;
      trials.push({ problem: problemIx + 1, min, moves: done.moves, perfect, ratio: +(done.moves / min).toFixed(2) });
      status.textContent = perfect ? `Perfect — ${min} moves.` : `Solved in ${done.moves} (minimum ${min}).`;
      problemIx++;
      await T.wait(1100);
    }

    const perfects = trials.filter((r) => r.perfect).length;
    const ratio = +(trials.reduce((s, r) => s + r.ratio, 0) / trials.length).toFixed(2);

    return {
      metrics: [
        { key: "perfects", label: "Perfect solutions", primary: true, value: perfects, display: `${perfects}/8`, hint: "solved in the exact minimum moves" },
        { key: "ratio", label: "Moves ÷ minimum", value: ratio, display: `${ratio}×`, hint: "1.00× is flawless planning" },
        { key: "categories", label: "Problems", value: trials.length, display: String(trials.length) },
      ],
      trials,
    };
  },
};
