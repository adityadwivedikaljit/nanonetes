/* Repetition priming (lexical decision with repeated items) — the behavioral
   mirror of cortical repetition suppression: responses speed to previously
   seen items. The hosted readout for the matrix's graded repetition-suppression
   inhibitor levers (tos-l, ttg-l, sma-m).
   Refs: Scarborough, Cortese & Sherry (1984); Forster & Davis (1984). */
export default {
  id: "priming",
  name: "Repetition priming",
  group: "Memory & adaptation",
  measures: "Perceptual priming — the speed-up to previously seen items (the behavioral mirror of repetition suppression)",
  minutes: 4,
  mode: "performance",
  regions: ["tos", "ttg", "sma"],
  refs: "Scarborough, Cortese & Sherry (1984); Forster & Davis (1984)",
  brief: [
    "A stream of letter strings flashes by. Decide as fast as you can: real word (F / left) or not a word (J / right).",
    "Some words come back a second time. The speed-up on their return — the priming effect — is the readout this instrument exists for.",
  ],
  async mount(stage, T) {
    const WORDS = ["river", "table", "garden", "window", "silver", "candle", "forest", "butter",
                   "corner", "bridge", "paper", "winter", "circle", "danger", "market", "doctor"];
    const ONCE = ["meadow", "harbor", "pencil", "throne", "planet", "velvet", "tunnel", "anchor",
                  "ribbon", "saddle", "manner", "column", "beacon", "plunge", "cobalt", "yearn"];
    const PSEUDO = ["rable", "minter", "gosten", "wandle", "bircle", "plower", "crace", "fland",
                    "sostle", "trame", "blint", "quost", "hendle", "proke", "slace", "vinted"];

    const stim = T.el("div", { class: "stage-sub", id: "stim", role: "status", "aria-live": "assertive" }, "");
    stim.style.fontSize = "min(13vw, 84px)";
    stim.style.fontWeight = "600";
    stim.style.minHeight = "1.2em";
    const status = T.el("div", { class: "stage-sub", id: "st" }, "");
    const keys = T.el("div", { class: "stage-sub" }, "F = word   ·   J = not a word");
    stage.append(stim, status, keys);

    let resolvePress = null;
    const onPress = (which) => {
      if (resolvePress) { const r = resolvePress; resolvePress = null; r(which); }
    };
    const keyHandler = (e) => {
      const k = e.key.toLowerCase();
      if (k === "f" || e.key === "ArrowLeft") { e.preventDefault(); onPress("word"); }
      else if (k === "j" || e.key === "ArrowRight") { e.preventDefault(); onPress("pseudo"); }
    };
    window.addEventListener("keydown", keyHandler);
    const btns = T.el("div", { style: "display:flex;gap:12px;justify-content:center;margin-top:8px" });
    const bw = T.el("button", { class: "btn", type: "button" }, "word (F)");
    const bp = T.el("button", { class: "btn", type: "button" }, "not a word (J)");
    bw.addEventListener("click", () => onPress("word"));
    bp.addEventListener("click", () => onPress("pseudo"));
    btns.append(bw, bp);
    stage.append(btns);

    const ask = async (item, deadlineMs) => {
      stim.textContent = item;
      const t0 = performance.now();
      const answer = await new Promise((resolve) => {
        resolvePress = resolve;
        setTimeout(() => { if (resolvePress) { const r = resolvePress; resolvePress = null; r(null); } }, deadlineMs);
      });
      const rt = answer === null ? null : Math.round(performance.now() - t0);
      stim.textContent = "";
      await T.wait(250);
      return { answer, rt };
    };

    // practice: 4 unscored trials
    status.textContent = "Practice — no score, just the rhythm.";
    for (const [item, truth] of [["table", "word"], ["plome", "pseudo"], ["garden", "word"], ["crace", "pseudo"]]) {
      stim.textContent = "";
      await T.wait(400);
      status.textContent = "real word, or not?";
      const { answer } = await ask(item, 3000);
      status.textContent = answer === truth ? "Good." : answer === null ? "Too slow — faster." : `That was a ${truth}.`;
      await T.wait(600);
    }

    // main: 16 words ×2 (repeated), 16 words ×1, 16 pseudowords; lag ≥ 6
    status.textContent = "Go — real word (F) or not (J).";
    const trials = T.observations();
    let repQueue = WORDS.map((w) => w).sort(() => Math.random() - 0.5);
    const firstShow = [];
    const secondShow = [];
    const onceShow = ONCE.sort(() => Math.random() - 0.5).map((w) => ({ item: w, kind: "word-once" }));
    const pseudoShow = PSEUDO.sort(() => Math.random() - 0.5).map((w) => ({ item: w, kind: "pseudo" }));
    // interleave: rep-first shows early, rep-second shows ≥6 trials later
    const stream = [];
    for (let i = 0; i < 16; i++) {
      stream.push({ item: repQueue[i], kind: "word-rep1" });
      if (i % 4 === 3) stream.push(onceShow[i - 3], onceShow[i - 2], onceShow[i - 1], onceShow[i]);
      if (i % 4 === 3) stream.push(pseudoShow[i - 3], pseudoShow[i - 2], pseudoShow[i - 1], pseudoShow[i]);
    }
    for (let i = 0; i < 16; i++) secondShow.push({ item: repQueue[i], kind: "word-rep2" });
    // splice second shows at every 3rd slot past position 8 (lag ≥ 6)
    const tail = [];
    for (let i = 0; i < secondShow.length; i += 2) tail.push(secondShow[i], onceShow[16 + i / 2 | 0] ?? secondShow[i], secondShow[i + 1]);
    const main = [...stream, ...tail.filter((x) => x && x.item)].slice(0, 64);

    let n = 0;
    for (const t of main) {
      n++;
      status.textContent = `Trial ${n} / ${main.length}`;
      const truth = t.kind === "pseudo" ? "pseudo" : "word";
      const { answer, rt } = await ask(t.item, 2500);
      const correct = answer === truth ? 1 : 0;
      trials.push({ trial: n, item: t.item, kind: t.kind, rt, correct });
    }
    window.removeEventListener("keydown", keyHandler);
    btns.remove();

    const rtOf = (kind) => trials.filter((r) => r.kind === kind && r.correct && r.rt !== null).map((r) => r.rt);
    const mean = (a) => (a.length ? Math.round(a.reduce((s, v) => s + v, 0) / a.length) : null);
    const rtRep2 = mean(rtOf("word-rep2"));
    const rtOnce = mean([...rtOf("word-rep1"), ...rtOf("word-once")]);
    const priming = rtRep2 !== null && rtOnce !== null ? rtOnce - rtRep2 : null;
    const acc = Math.round(100 * trials.filter((r) => r.correct).length / trials.length);

    return {
      metrics: [
        { key: "priming", label: "Priming effect", primary: true, value: priming, display: priming === null ? "—" : `${priming} ms`, hint: "mean RT unrepeated − mean RT repeated (positive = priming)" },
        { key: "rtRepeated", label: "Mean RT — repeated", value: rtRep2, display: rtRep2 === null ? "—" : `${rtRep2} ms` },
        { key: "rtUnrepeated", label: "Mean RT — unrepeated", value: rtOnce, display: rtOnce === null ? "—" : `${rtOnce} ms` },
        { key: "accuracy", label: "Accuracy", value: acc, display: `${acc}%` },
      ],
      trials,
    };
  },
};
