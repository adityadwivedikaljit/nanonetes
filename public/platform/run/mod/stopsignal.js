/* Stop-signal task (Logan & Cowan, 1984) with 1-up/1-down staircase SSD
   and SSRT by the integration method (Verbruggen et al., 2019). */
export default {
  id: "stopsignal",
  name: "Stop-signal",
  group: "Attention & cognitive control",
  measures: "Inhibitory control, SSRT",
  minutes: 8,
  mode: "performance",
  regions: ["vlpfcR", "sma", "stn", "acc", "m1"],
  refsHtml: `Logan, G. D., &amp; Cowan, W. B. (1984). <em>Psychological Review, 91</em>(3), 295–327. <a href='https://doi.org/10.1037/0033-295X.91.2.296' target='_blank' rel='noopener'>doi:10.1037/0033-295X.91.2.296</a> · Verbruggen, F., et al. (2019). <em>eLife, 8</em>, e46353. <a href='https://doi.org/10.7554/eLife.46353' target='_blank' rel='noopener'>doi:10.7554/eLife.46353</a>`,
  brief: [
    "An arrow points left or right — press F or J quickly. On a minority of trials the arrow turns red after a variable delay: that is the stop signal. Try to cancel the response entirely.",
    "A staircase tunes the delay so you cancel about half the time. From your go speed and that delay we estimate your stop-signal reaction time (SSRT) — the speed of the brake itself.",
  ],
  async mount(stage, T) {
    const N_GO = 96, P_STOP = 0.28;
    const N_STOP = Math.round(N_GO * P_STOP);
    const STIM_MS = 1250, ISI = 400;

    stage.append(T.el("div", { class: "stim", id: "stim", "aria-hidden": "true" }));
    const stim = stage.querySelector("#stim");
    const buttons = T.buttonRow(stage, [
      { key: "f", label: "◄ Left", hint: "F" },
      { key: "j", label: "Right ►", hint: "J" },
    ]);

    const N = N_GO + N_STOP;
    const isStop = new Array(N).fill(false);
    T.shuffled([...Array(N).keys()]).slice(0, N_STOP).forEach((i) => (isStop[i] = true));

    let ssd = 250;
    const results = T.observations();

    /* one response window: key or deadline; stop signal flips colour at ssd.
       The Left/Right buttons are on screen for mouse and touch users — they
       were rendered but never wired, so clicking them did nothing. */
    const responseWindow = (onStopSignal, deadline) =>
      new Promise((resolve) => {
        const t0 = T.now();
        let done = false;
        const finish = (key) => {
          if (done) return;
          done = true;
          window.removeEventListener("keydown", onKey);
          buttons.forEach((b) => b.removeEventListener("click", onClick));
          clearTimeout(stopTimer);
          clearTimeout(limit);
          resolve(key === null ? { key: null, rt: null, sawStop: stopTimerFired } : { key, rt: T.now() - t0, sawStop: stopTimerFired });
        };
        const onKey = (e) => {
          if (e.repeat) return;
          const k = e.key.toLowerCase();
          if (k === "f" || k === "j") { e.preventDefault(); finish(k); }
        };
        const onClick = (e) => finish(e.currentTarget.dataset.key);
        let stopTimerFired = false;
        const stopTimer = setTimeout(() => { stopTimerFired = true; onStopSignal(); }, ssd);
        const limit = setTimeout(() => finish(null), deadline);
        window.addEventListener("keydown", onKey);
        buttons.forEach((b) => b.addEventListener("click", onClick));
      });

    for (let i = 0; i < N; i++) {
      const stop = isStop[i];
      const dir = Math.random() < 0.5 ? "left" : "right";
      T.setProgress(`Trial ${i + 1} / ${N} · stop delay ${Math.round(ssd)} ms`);
      stim.textContent = "";
      stim.style.color = "var(--white)";
      await T.wait(ISI + Math.random() * 100);

      stim.textContent = dir === "left" ? "◄" : "►";
      const choice = await responseWindow(
        () => { stim.style.color = "var(--stim-red)"; },
        STIM_MS,
      );
      stim.textContent = "";
      stim.style.color = "var(--white)";

      const rt = choice.rt !== null ? Math.round(choice.rt) : null;
      const key = choice.key;
      const correctDir = dir === "left" ? "f" : "j";

      let outcome;
      if (!stop) {
        outcome = key === correctDir ? "correct-go" : key === null ? "go-omission" : "wrong-go";
      } else if (!choice.sawStop && key) {
        outcome = "responded-before-signal";
      } else {
        outcome = key === null ? "successfully-stopped" : "failed-stop";
        ssd = Math.min(850, Math.max(50, ssd + (key === null ? -50 : 50)));
      }

      results.push({
        trial: i + 1, type: stop ? "stop" : "go", target: dir,
        response: key === "f" ? "left" : key === "j" ? "right" : "none",
        outcome, ssd: stop ? Math.round(ssd) : "", rt,
      });
    }

    /* SSRT by integration (Verbruggen et al. 2019): find the go RT at the
       percentile matching the failed-stop rate, subtract mean SSD */
    const goRts = results.filter((r) => r.type === "go" && r.outcome === "correct-go").map((r) => r.rt).sort((a, b) => a - b);
    const signal = results.filter((r) => r.outcome === "failed-stop" || r.outcome === "successfully-stopped");
    const failed = signal.filter((r) => r.outcome === "failed-stop").length;
    const pResp = signal.length ? failed / signal.length : null;
    const meanSsd = signal.length ? signal.reduce((a, r) => a + r.ssd, 0) / signal.length : null;
    let ssrt = null;
    if (goRts.length && pResp !== null && meanSsd !== null) {
      const nIdx = Math.max(0, Math.min(goRts.length - 1, Math.round(goRts.length * (1 - pResp)) - 1));
      ssrt = goRts[nIdx] - meanSsd;
    }
    const goTrials = results.filter((r) => r.type === "go");
    const goCorrect = goTrials.filter((r) => r.outcome === "correct-go");
    const goMean = goCorrect.length ? goCorrect.reduce((a, r) => a + r.rt, 0) / goCorrect.length : null;

    return {
      metrics: [
        { key: "ssrt", label: "SSRT", primary: true, value: ssrt === null ? null : Math.round(ssrt), display: T.ms(ssrt), hint: "stop-signal reaction time — lower is a faster brake" },
        { key: "meanSsd", label: "Mean stop delay", value: meanSsd === null ? null : Math.round(meanSsd), display: T.ms(meanSsd), hint: "staircase target ≈ 50% cancellation" },
        { key: "cancelRate", label: "Cancelled", value: signal.length ? Math.round(((signal.length - failed) / signal.length) * 100) : null, display: signal.length ? Math.round(((signal.length - failed) / signal.length) * 100) + "%" : "—", hint: "of trials where the signal appeared" },
        { key: "goRt", label: "Go RT", value: goMean === null ? null : Math.round(goMean), display: T.ms(goMean) },
        { key: "goAcc", label: "Go accuracy", value: Math.round((goCorrect.length / (goTrials.length || 1)) * 100), display: Math.round((goCorrect.length / (goTrials.length || 1)) * 100) + "%" },
      ],
      trials: results,
    };
  },
};
