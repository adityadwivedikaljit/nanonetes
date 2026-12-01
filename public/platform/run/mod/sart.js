/* Sustained Attention to Response Task (SART) — Robertson et al. (1997).
   DOI: 10.1080/13554799708405048. Digits 1–9, withhold response to 3. */
export default {
  id: "sart",
  name: "Sustained Attention (SART)",
  group: "Attention & cognitive control",
  measures: "Sustained attention, mind-wandering vulnerability",
  minutes: 5,
  mode: "performance",
  regions: ["dlpfc", "acc", "vlpfcR", "sma"],
  refs: "Robertson, Manly, Andrade, Baddeley & Yiend (1997). doi:10.1080/13554799708405048",
  brief: [
    "Digits 1–9 appear one at a time. Press SPACE for every digit — except 3. This is a long, monotonous task by design.",
    "The SART measures lapses in sustained attention. Errors of commission (responding to 3) index mind-wandering vulnerability.",
  ],
  async mount(stage, T) {
    const N = 100, STIM_MS = 250, ISI = 900;
    const digits = [];
    for (let i = 0; i < N; i++) digits.push(1 + Math.floor(Math.random() * 9));

    stage.append(T.el("div", { class: "nback-stim", id: "stim", "aria-hidden": "true" }));
    const stim = stage.querySelector("#stim");
    const buttons = T.buttonRow(stage, [{ key: " ", label: "RESPOND", hint: "SPACE" }]);

    const results = T.observations();
    for (let i = 0; i < N; i++) {
      const digit = digits[i];
      const isTarget = digit === 3; // withhold on 3
      T.setProgress(`Digit ${i + 1} / ${N}`);
      stim.textContent = "";
      await T.wait(900);
      stim.textContent = String(digit);
      const t0 = T.now();
      // The digit is on screen for 250 ms, then a blank mask — and the response
      // window runs through the mask, as in Robertson et al. (1997). A 250 ms
      // window alone is shorter than an ordinary simple RT, so every person
      // (and the autopilot) produced omissions instead of hits.
      const response = T.awaitChoice({ keys: [" "], buttons, deadline: STIM_MS + ISI });
      await T.wait(STIM_MS);
      stim.textContent = "";
      const choice = await response;
      const rt = Math.round(T.now() - t0);
      const pressed = choice.key === " ";
      const outcome = isTarget ? (pressed ? "commission" : "correct-rejection") : (pressed ? "hit" : "omission");
      results.push({ trial: i + 1, digit, isGoNoGo: isTarget ? 1 : 0, response: pressed ? "press" : "withheld", outcome, correct: (pressed !== isTarget) ? 1 : 0, rt: pressed ? rt : null });
    }

    const goTrials = results.filter(r => !r.isGoNoGo);
    const hits = goTrials.filter(r => r.outcome === "hit");
    const nogo = results.filter(r => r.isGoNoGo);
    const commissions = nogo.filter(r => r.outcome === "commission");
    const rts = hits.map(r => r.rt);
    const mean = (xs) => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
    const cv = mean(rts) ? (Math.sqrt(rts.reduce((a, x) => a + (x - mean(rts)) ** 2, 0) / rts.length) / mean(rts)) : null;

    return {
      metrics: [
        { key: "commission", label: "Commission errors", primary: true, value: Math.round((commissions.length / (nogo.length || 1)) * 100), display: Math.round((commissions.length / (nogo.length || 1)) * 100) + "%", hint: "responded to 3 — mind-wandering index" },
        { key: "meanRt", label: "Mean RT", value: mean(rts) ? Math.round(mean(rts)) : null, display: mean(rts) ? Math.round(mean(rts)) + " ms" : "—" },
        { key: "cv", label: "RT variability (CV)", value: cv ? Math.round(cv * 100) : null, display: cv ? Math.round(cv * 100) + "%" : "—", hint: "higher = more attentional drift" },
        { key: "accuracy", label: "Overall accuracy", value: Math.round(results.filter(r => r.correct).length / results.length * 100), display: Math.round(results.filter(r => r.correct).length / results.length * 100) + "%" },
      ],
      trials: results,
    };
  },
};
