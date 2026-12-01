/* Implicit Association Test — flowers vs insects × pleasant vs unpleasant
   (Greenwald, McGhee & Schwartz, 1998; D-score per Greenwald et al., 2003). */
export default {
  id: "iat",
  name: "Implicit association test",
  group: "Decision-making & risk",
  measures: "Automatic associations, evaluative congruency",
  minutes: 6,
  mode: "performance",
  regions: ["amy", "dlpfc", "vassoc", "acc"],
  refsHtml: `Greenwald, A. G., McGhee, D. E., &amp; Schwartz, J. L. K. (1998). <em>JPSP, 74</em>(6), 1464–1480. <a href='https://doi.org/10.1037/0022-3514.74.6.1464' target='_blank' rel='noopener'>doi:10.1037/0022-3514.74.6.1464</a> · D-score: Greenwald et al. (2003). <em>JPSP, 85</em>(2), 197–216. <a href='https://doi.org/10.1037/0022-3514.85.2.197' target='_blank' rel='noopener'>doi:10.1037/0022-3514.85.2.197</a>`,
  brief: [
    "Words flash in the centre. Sort each one left (E) or right (I) using the category labels shown on each side. Categories pair up and swap over the blocks — sort as fast as you can while staying accurate.",
    "The D-score compares your speed when flowers share a side with pleasant words versus when insects do. The difference indexes an automatic association, not a belief.",
  ],
  async mount(stage, T) {
    const CATS = {
      flowers: ["rose", "tulip", "daisy", "orchid"],
      insects: ["wasp", "moth", "beetle", "roach"],
      pleasant: ["joy", "love", "peace", "gift"],
      unpleasant: ["grief", "hatred", "poison", "bomb"],
    };
    /* blocks: [leftSet, rightSet, trials, isPractice] */
    const BLOCKS = [
      { left: "pleasant", right: "unpleasant", n: 16, practice: true },
      { left: "flowers", right: "insects", n: 16, practice: true },
      { left: "flowers+pleasant", right: "insects+unpleasant", n: 24, practice: true }, // congruent pair
      { left: "flowers+pleasant", right: "insects+unpleasant", n: 40, practice: false },
      { left: "unpleasant", right: "pleasant", n: 16, practice: true },
      { left: "flowers+unpleasant", right: "insects+pleasant", n: 24, practice: true }, // incongruent pair
      { left: "flowers+unpleasant", right: "insects+pleasant", n: 40, practice: false },
    ];
    const labelFor = (set) => {
      if (!set.includes("+")) return set;
      const [a, b] = set.split("+");
      return `${a} / ${b}`;
    };

    const stim = T.el("div", { class: "stim", id: "stim", "aria-hidden": "true" });
    const pair = T.el("div", { class: "pair-cols" },
      T.el("p", { class: "left", id: "pl" }, ""),
      T.el("p", { class: "right", id: "pr" }, ""));
    const blockNote = T.el("div", { class: "stage-sub", id: "bn" }, "");
    stage.append(pair, stim, blockNote);
    const pl = stage.querySelector("#pl");
    const pr = stage.querySelector("#pr");

    const results = T.observations();
    for (let b = 0; b < BLOCKS.length; b++) {
      const B = BLOCKS[b];
      T.setProgress(`Block ${b + 1} / 7`);
      pl.innerHTML = `<strong>${labelFor(B.left)}</strong><br><small>press E</small>`;
      pr.innerHTML = `<strong>${labelFor(B.right)}</strong><br><small>press I</small>`;
      blockNote.textContent = B.practice ? "Practice block — errors show a reminder." : "Test block.";
      const pool = [];
      for (let i = 0; i < B.n; i++) {
        const sets = B.left.includes("+") ? B.left.split("+") : [B.left];
        const rsets = B.right.includes("+") ? B.right.split("+") : [B.right];
        const side = Math.random() < 0.5 ? sets : rsets;
        const cat = side[Math.floor(Math.random() * side.length)];
        pool.push({ word: CATS[cat][Math.floor(Math.random() * 4)], cat,
                    side: (B.left.includes(cat) || B.left === cat) ? "left" : "right" });
      }
      for (let i = 0; i < B.n; i++) {
        const t = pool[i];
        stim.textContent = t.word;
        const t0 = T.now();
        const choice = await T.awaitChoice({ keys: ["e", "i"], deadline: 8000 });
        const rt = Math.round(T.now() - t0);
        stim.textContent = "";
        const correct = choice.key === (t.side === "left" ? "e" : "i");
        if (!correct && B.practice) {
          blockNote.textContent = `“${t.word}” belongs ${t.side === "left" ? "LEFT (E)" : "RIGHT (I)"} — go again.`;
          i--; // repeat the item in practice blocks
          continue;
        }
        results.push({
          block: b + 1, practice: B.practice ? 1 : 0, word: t.word, category: t.cat,
          response: choice.key === "e" ? "left" : choice.key === "i" ? "right" : "none",
          correct: correct ? 1 : 0, rt: choice.key ? rt : null,
        });
      }
    }

    /* D-score (Greenwald et al., 2003): test blocks 4 (congruent pair) and
       7 (incongruent pair); error trials := block mean + 600 ms */
    const blockWithPenalty = (bIdx) => {
      const b = results.filter((r) => r.block === bIdx);
      const ok = b.filter((r) => r.correct).map((r) => r.rt);
      const m = ok.reduce((a, x) => a + x, 0) / (ok.length || 1);
      return b.map((r) => ({ ...r, rt2: r.correct ? r.rt : m + 600 }));
    };
    const lCong = blockWithPenalty(4).map((r) => Math.log(r.rt2));
    const lIncong = blockWithPenalty(7).map((r) => Math.log(r.rt2));
    const m = (xs) => (xs.length ? xs.reduce((a, x) => a + x, 0) / xs.length : null);
    const sdOf = (xs) => { if (xs.length < 2) return null; const mu = m(xs); return Math.sqrt(xs.reduce((a, x) => a + (x - mu) ** 2, 0) / (xs.length - 1)); };
    const sAll = sdOf([...lCong, ...lIncong]);
    const dScore = (m(lIncong) !== null && m(lCong) !== null && sAll)
      ? (m(lIncong) - m(lCong)) / sAll
      : null;

    const accAll = results.filter((r) => !r.practice && r.correct).length / results.filter((r) => !r.practice).length;

    return {
      metrics: [
        { key: "d", label: "D-score", primary: true, value: dScore === null ? null : Math.round(dScore * 100) / 100, display: dScore === null ? "—" : dScore.toFixed(2), hint: "positive = flowers–pleasant automatic association; negative = the reverse" },
        { key: "accuracy", label: "Test accuracy", value: Math.round(accAll * 100), display: Math.round(accAll * 100) + "%", hint: "under 80% — treat D with caution" },
        { key: "medianRt", label: "Median RT", value: (() => { const rts = results.filter((r) => !r.practice && r.correct).map((r) => r.rt).sort((a, b) => a - b); return rts.length ? rts[Math.floor(rts.length / 2)] : null; })(), display: T.ms((() => { const rts = results.filter((r) => !r.practice && r.correct).map((r) => r.rt).sort((a, b) => a - b); return rts.length ? rts[Math.floor(rts.length / 2)] : null; })()) },
      ],
      trials: results,
    };
  },
};
