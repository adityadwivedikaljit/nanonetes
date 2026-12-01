/* Balloon Analogue Risk Task (Lejuez et al., 2002) — 30 balloons, 128-pump cap. */
export default {
  id: "bart",
  name: "Balloon analogue risk",
  group: "Decision-making & risk",
  measures: "Risk-taking, balanced gains vs explosions",
  minutes: 5,
  mode: "performance",
  regions: ["acn", "ins", "acc", "vmpfc", "dlpfc"],
  refsHtml: `Lejuez, C. W., et al. (2002). <em>Journal of Personality and Social Psychology, 82</em>(5), 756–769. <a href='https://doi.org/10.1037/0022-3514.82.5.756' target='_blank' rel='noopener'>doi:10.1037/0022-3514.82.5.756</a>`,
  brief: [
    "Thirty balloons. Each pump inflates the balloon and adds ₹0.05 to that balloon's pot — but every pump risks popping it, which forfeits the pot. Bank a balloon at any moment to keep its money.",
    "The pop point is random per balloon. The headline measure is your average pumps on the balloons you did not pop — your risk set-point.",
  ],
  async mount(stage, T) {
    const N = 30, CAP = 128, PUMP_VALUE = 0.05;
    const balloons = Array.from({ length: N }, () => Math.floor(1 + Math.random() * (CAP - 1)));

    const balloon = T.el("div", { class: "balloon", id: "bl", role: "img", "aria-label": "balloon" });
    const counter = T.el("div", { class: "stage-note", id: "ct", style: "margin-top:18px" }, "");
    stage.append(balloon, counter);
    const buttons = T.buttonRow(stage, [
      { key: "p", label: "Pump", hint: "P" },
      { key: "b", label: "Bank it", hint: "B" },
    ]);

    let total = 0, i = 0;
    const results = T.observations();
    const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

    while (i < N) {
      const bp = balloons[i];
      let pumps = 0, popped = false;
      T.setProgress(`Balloon ${i + 1} / ${N} · banked ₹${total.toFixed(2)}`);
      counter.textContent = `Balloon ${i + 1}: ₹${(pumps * PUMP_VALUE).toFixed(2)} in the balloon`;
      balloon.classList.remove("pop");
      balloon.style.transform = "scale(0.35)";

      while (true) {
        const choice = await T.awaitChoice({ keys: ["p", "b"], buttons, deadline: null });
        if (choice.key === "p") {
          pumps++;
          balloon.style.transform = `scale(${Math.min(1.6, 0.35 + pumps * 0.035)})`;
          counter.textContent = `Balloon ${i + 1}: ₹${(pumps * PUMP_VALUE).toFixed(2)} in the balloon`;
          if (pumps >= bp) {
            popped = true;
            balloon.classList.add("pop");
            counter.textContent = `Popped at ${pumps} pumps — ₹${(pumps * PUMP_VALUE).toFixed(2)} lost.`;
            results.push({ balloon: i + 1, pumps, popped: 1, banked: 0, breakpoint: bp });
            await T.wait(900);
            break;
          }
        } else {
          const earned = pumps * PUMP_VALUE;
          total += earned;
          counter.textContent = `Banked ₹${earned.toFixed(2)}.`;
          results.push({ balloon: i + 1, pumps, popped: 0, banked: earned, breakpoint: bp });
          await T.wait(500);
          break;
        }
      }
      i++;
    }

    const unexploded = results.filter((r) => !r.popped).map((r) => r.pumps);
    const adj = mean(unexploded);
    const popped = results.filter((r) => r.popped).length;

    return {
      metrics: [
        { key: "adjustedPumps", label: "Adjusted pumps", primary: true, value: adj === null ? null : Math.round(adj * 10) / 10, display: adj === null ? "—" : (Math.round(adj * 10) / 10).toString(), hint: "mean pumps on unexploded balloons — the risk set-point" },
        { key: "explosions", label: "Explosions", value: popped, display: `${popped}/${N}` },
        { key: "earnings", label: "Total earned", value: Math.round(total * 100), display: `₹${total.toFixed(2)}`, hint: "play money" },
        { key: "pumpsTotal", label: "Total pumps", value: results.reduce((a, r) => a + r.pumps, 0), display: String(results.reduce((a, r) => a + r.pumps, 0)) },
      ],
      trials: results,
    };
  },
};
