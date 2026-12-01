/* Emotional Stroop — name the INK colour of words; threat words slow colour
   naming vs neutral words (the attentional-bias readout). The hosted
   instrument for the matrix's graded emotional-stroop levers (45 regions:
   tp-l, ptg-m, amg, prg, scg-m...).
   Refs: Williams, Mathews & MacLeod (1996); matrix grounds incl.
   10.1093/scan/nsq039 (subcallosal emotional-Stroop fMRI). */
export default {
  id: "estroop",
  name: "Emotional Stroop (ink naming)",
  group: "Attention & cognitive control",
  measures: "Attentional bias — the colour-naming slowdown on threat words vs neutral words",
  minutes: 4,
  mode: "performance",
  regions: ["tp", "ptg", "amg", "prg", "scg"],
  refs: "Williams, Mathews & MacLeod (1996); matrix grounds incl. 10.1093/scan/nsq039",
  brief: [
    "Words appear one at a time, each in a coloured ink. Your job is only the INK: press R, G, B or Y for red, green, blue, yellow. Ignore what the word says.",
    "Some words are unpleasant, some are neutral. The slowdown on the unpleasant ones — the bias — is the readout this instrument exists for.",
  ],
  async mount(stage, T) {
    const COLORS = [
      { key: "r", label: "R", name: "red", hex: "#c62828" },
      { key: "g", label: "G", name: "green", hex: "#2e7d32" },
      { key: "b", label: "B", name: "blue", hex: "#1565c0" },
      { key: "y", label: "Y", name: "yellow", hex: "#b58900" },
    ];
    const NEG = ["death", "danger", "panic", "failure", "attack", "threat", "grief", "disease",
                 "trauma", "funeral", "victim", "crisis", "wounds", "poison", "burden", "storm",
                 "knife", "snare", "ruin", "dread"];
    const NEU = ["table", "curtain", "spoon", "meadow", "kettle", "pillow", "ladder", "fabric",
                 "napkin", "racket", "cabinet", "saucer", "basket", "marble", "hammock", "slipper",
                 "lantern", "cupboard", "trowel", "pitcher"];

    const stim = T.el("div", { class: "stage-sub", id: "stim", role: "status", "aria-live": "assertive" }, "");
    stim.style.fontSize = "min(11vw, 72px)";
    stim.style.fontWeight = "700";
    stim.style.minHeight = "1.3em";
    const status = T.el("div", { class: "stage-sub", id: "st" }, "");
    const keysRow = T.el("div", { class: "stage-sub" }, "R = red · G = green · B = blue · Y = yellow");
    stage.append(stim, status, keysRow);

    let resolvePress = null;
    const press = (v) => { if (resolvePress) { const r = resolvePress; resolvePress = null; r(v); } };
    const keyHandler = (e) => {
      const k = e.key.toLowerCase();
      const c = COLORS.find((x) => x.key === k);
      if (c) { e.preventDefault(); press(c.name); }
    };
    window.addEventListener("keydown", keyHandler);
    const btns = T.el("div", { style: "display:flex;gap:10px;justify-content:center;margin-top:8px" });
    for (const c of COLORS) {
      const b = T.el("button", { class: "btn", type: "button" }, c.label);
      b.title = c.name;
      b.style.borderColor = c.hex;
      b.addEventListener("click", () => press(c.name));
      btns.append(b);
    }
    stage.append(btns);

    const ask = async (word, ink) => {
      stim.textContent = word;
      stim.style.color = ink.hex;
      const t0 = performance.now();
      const answer = await new Promise((resolve) => {
        resolvePress = resolve;
        setTimeout(() => { if (resolvePress) { const r = resolvePress; resolvePress = null; r(null); } }, 3000);
      });
      const rt = answer === null ? null : Math.round(performance.now() - t0);
      stim.textContent = "";
      await T.wait(220);
      return { answer, rt };
    };

    // practice: 4 unscored
    status.textContent = "Practice — ink only, ignore the word.";
    for (const [word, ci] of [["table", 1], ["danger", 0], ["spoon", 3], ["storm", 2]]) {
      stim.textContent = word;
      stim.style.color = COLORS[ci].hex;
      const a = await new Promise((r) => { resolvePress = r; setTimeout(() => { if (resolvePress) { const rr = resolvePress; resolvePress = null; rr(null); } }, 3000); });
      stim.textContent = "";
      status.textContent = a === COLORS[ci].name ? "Good." : `That ink was ${COLORS[ci].name}.`;
      await T.wait(550);
    }

    // main: 20 negative + 20 neutral, ink randomized, no immediate word repeat
    const deck = [];
    for (const w of NEG) deck.push({ word: w, valence: "negative" });
    for (const w of NEU) deck.push({ word: w, valence: "neutral" });
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    const trials = T.observations();
    let n = 0;
    for (const t of deck) {
      n++;
      status.textContent = `Trial ${n} / ${deck.length}`;
      const ink = COLORS[Math.floor(Math.random() * COLORS.length)];
      const { answer, rt } = await ask(t.word, ink);
      trials.push({ trial: n, word: t.word, valence: t.valence, ink: ink.name, answer: answer ?? "none", rt, correct: answer === ink.name ? 1 : 0 });
    }
    window.removeEventListener("keydown", keyHandler);
    btns.remove();

    const rtOf = (val) => trials.filter((r) => r.valence === val && r.correct && r.rt !== null).map((r) => r.rt);
    const mean = (a) => (a.length ? Math.round(a.reduce((s, v) => s + v, 0) / a.length) : null);
    const rtNeg = mean(rtOf("negative"));
    const rtNeu = mean(rtOf("neutral"));
    const bias = rtNeg !== null && rtNeu !== null ? rtNeg - rtNeu : null;
    const acc = Math.round(100 * trials.filter((r) => r.correct).length / trials.length);

    return {
      metrics: [
        { key: "bias", label: "Emotional bias", primary: true, value: bias, display: bias === null ? "—" : `${bias} ms`, hint: "mean ink RT on threat words − neutral words (positive = bias)" },
        { key: "rtNegative", label: "Mean RT — threat", value: rtNeg, display: rtNeg === null ? "—" : `${rtNeg} ms` },
        { key: "rtNeutral", label: "Mean RT — neutral", value: rtNeu, display: rtNeu === null ? "—" : `${rtNeu} ms` },
        { key: "accuracy", label: "Accuracy", value: acc, display: `${acc}%` },
      ],
      trials,
    };
  },
};
