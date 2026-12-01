/* Probabilistic reward learning (two-armed bandit, drifting contingencies) —
   the hosted readout for the matrix's graded reward-prediction and
   reward-punishment levers (58 + 64 regions: striatum, amygdala, SN/VTA,
   hippocampus, vermis, OFC...). Win-stay / lose-shift and post-reversal
   tracking are the behavioral mirrors of the reward-circuit levers.
   Refs: the matrix's own grounds — pone.0091008 (reward/effort anticipation),
   10.1017/s0033291714002943 (MID reward/loss), pone.0127010 (risky gains),
   fnhum.2014.00656 (reward contingencies); O'Doherty (2004). */
export default {
  id: "reward",
  name: "Reward wells (probabilistic learning)",
  group: "Decision-making & risk",
  measures: "Reward tracking and loss avoidance — win-stay / lose-shift against drifting contingencies",
  minutes: 5,
  mode: "performance",
  regions: ["sn", "hi", "cd", "ver"],
  refs: "O'Doherty (2004); matrix grounds incl. pone.0091008, 10.1017/s0033291714002943, pone.0127010, fnhum.2014.00656",
  brief: [
    "Two wells hide different luck. Draw from either: sometimes the coin comes up, sometimes the penalty lands. The luck secretly swaps halfway — watch closely.",
    "The readout: do you stay after wins, shift after losses, and find the new lucky well when the floor shifts.",
  ],
  async mount(stage, T) {
    const N = 60, REVERSE_AT = 31, WIN_P = 0.7;
    const board = T.el("div", { class: "block-grid", style: "position:relative;display:block;width:min(440px,94%);height:min(220px,34vh)" });
    const mk = (label, side) => {
      const b = T.el("button", { class: "block", type: "button", "aria-label": label }, label);
      b.style.position = "absolute";
      b.style.width = "130px"; b.style.height = "110px";
      b.style.fontSize = "20px";
      b.style.left = side === 0 ? "8%" : "auto"; b.style.right = side === 1 ? "8%" : "auto";
      b.style.top = "50%"; b.style.transform = "translateY(-50%)";
      return b;
    };
    const wells = [mk("Well A", 0), mk("Well B", 1)];
    // the wells were built and then never put on the board — the block showed
    // "pick a well" over an empty stage and only a keyboard user could answer
    wells.forEach((w) => board.append(w));
    const outcome = T.el("div", { class: "stage-sub", id: "oc", role: "status", "aria-live": "assertive" }, "");
    outcome.style.fontSize = "22px";
    outcome.style.fontWeight = "600";
    outcome.style.minHeight = "1.4em";
    const status = T.el("div", { class: "stage-sub", id: "st" }, "");
    const hint = T.el("div", { class: "stage-sub" }, "F = Well A   ·   J = Well B");
    stage.append(board, outcome, status, hint);

    let resolveChoice = null;
    const choose = (v) => { if (resolveChoice) { const r = resolveChoice; resolveChoice = null; r(v); } };
    const keyHandler = (e) => {
      const k = e.key.toLowerCase();
      if (k === "f" || e.key === "ArrowLeft") { e.preventDefault(); choose(0); }
      else if (k === "j" || e.key === "ArrowRight") { e.preventDefault(); choose(1); }
    };
    window.addEventListener("keydown", keyHandler);
    wells[0].addEventListener("click", () => choose(0));
    wells[1].addEventListener("click", () => choose(1));
    board.style.position = "relative";

    // practice: 4 forced-outcome draws (no score)
    status.textContent = "Practice — pick a well, learn its temper.";
    for (let i = 0; i < 4; i++) {
      status.textContent = `Practice ${i + 1}/4 — pick a well`;
      const a = await new Promise((r) => { resolveChoice = r; });
      const win = Math.random() < 0.5;
      outcome.textContent = win ? "● coin!" : "✖ penalty";
      outcome.style.color = win ? "var(--ok, #2e7d32)" : "var(--bad, #b3261e)";
      await T.wait(700);
      outcome.textContent = "";
      await T.wait(250);
    }

    const trials = T.observations();
    let n = 0;
    const luckOf = (arm, trial) => {
      const flipped = trial >= REVERSE_AT;
      const aLucky = flipped ? 1 - WIN_P : WIN_P;
      return arm === 0 ? aLucky : 1 - aLucky;
    };
    for (let t = 1; t <= N; t++) {
      status.textContent = `Draw ${t} / ${N}${t === REVERSE_AT ? " — something shifted…" : ""}`;
      const t0 = performance.now();
      const arm = await new Promise((r) => { resolveChoice = r; });
      const rt = Math.round(performance.now() - t0);
      const win = Math.random() < luckOf(arm, t);
      outcome.textContent = win ? "● coin!" : "✖ penalty";
      outcome.style.color = win ? "var(--ok, #2e7d32)" : "var(--bad, #b3261e)";
      trials.push({ trial: t, arm, win: win ? 1 : 0, rt });
      await T.wait(600);
      outcome.textContent = "";
      await T.wait(200);
    }
    window.removeEventListener("keydown", keyHandler);
    outcome.remove();

    // metrics: win-stay / lose-shift (per-arm, excluding the last trial of a streak)
    let stayAfterWin = [0, 0], winN = [0, 0], shiftAfterLoss = [0, 0], lossN = [0, 0];
    for (let i = 0; i < trials.length - 1; i++) {
      const cur = trials[i], next = trials[i + 1];
      if (cur.win) { winN[cur.arm]++; if (next.arm === cur.arm) stayAfterWin[cur.arm]++; }
      else { lossN[cur.arm]++; if (next.arm !== cur.arm) shiftAfterLoss[cur.arm]++; }
    }
    const ratio = (a, b) => (b ? Math.round(100 * a / b) : null);
    const winStay = ratio(stayAfterWin[0] + stayAfterWin[1], winN[0] + winN[1]);
    const loseShift = ratio(shiftAfterLoss[0] + shiftAfterLoss[1], lossN[0] + lossN[1]);
    // post-reversal tracking: fraction of post-reverse draws on the (now) lucky arm
    const luckyPost = (t) => (t >= REVERSE_AT ? 1 : 0);
    const post = trials.filter((r) => r.trial >= REVERSE_AT);
    const track = post.length ? Math.round(100 * post.filter((r) => r.arm === luckyPost(r.trial)).length / post.length) : null;
    const meanRT = Math.round(trials.reduce((s, r) => s + r.rt, 0) / trials.length);

    return {
      metrics: [
        { key: "winStay", label: "Win–stay", primary: true, value: winStay, display: winStay === null ? "—" : `${winStay}%`, hint: "returned to the same well after a coin" },
        { key: "loseShift", label: "Lose–shift", value: loseShift, display: loseShift === null ? "—" : `${loseShift}%`, hint: "left the well after a penalty" },
        { key: "postReversal", label: "Post-reversal tracking", value: track, display: track === null ? "—" : `${track}%`, hint: "draws on the lucky well after the swap (chance 50%)" },
        { key: "meanRT", label: "Mean draw RT", value: meanRT, display: `${meanRT} ms` },
      ],
      trials,
    };
  },
};
