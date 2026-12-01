/* N-back, 2-back letters (Kirchner, 1958; Owen et al., 2005 meta-analytic standard). */
import { dprime } from "../engine.js";
export default {
  id: "nback",
  name: "N-back (2)",
  group: "Working memory & speed",
  measures: "Working-memory updating, sustained attention",
  minutes: 6,
  mode: "performance",
  regions: ["dlpfc", "acc", "spl", "aud", "stg"],
  refs: "Kirchner (1958); Owen et al. (2005)",
  brief: [
    "Letters appear one at a time. Press the MATCH button only when the current letter is the same as the one two steps back. Otherwise do nothing.",
    "You must keep a rolling window of recent letters in mind and update it every step. d′ summarises how sharply you separate targets from look-alikes.",
  ],
  async mount(stage, T) {
    const LETTERS = ["B", "C", "D", "F", "H", "K", "L", "M", "N", "P", "R", "S", "T"];
    const N = 48, N_TARGET = 14, ISI = 400, STIM_MS = 1800;

    // build a sequence with exactly N_TARGET matches at known positions
    const seq = [];
    for (let i = 0; i < N; i++) seq.push(LETTERS[Math.floor(Math.random() * LETTERS.length)]);
    const targetPos = T.shuffled([...Array(N).keys()].slice(2)).slice(0, N_TARGET);
    for (const p of targetPos) seq[p] = seq[p - 2];

    stage.append(T.el("div", { class: "nback-stim", id: "stim", "aria-hidden": "true" }));
    const stim = stage.querySelector("#stim");
    const buttons = T.buttonRow(stage, [{ key: " ", label: "MATCH", hint: "SPACE" }]);

    const results = T.observations();
    for (let i = 0; i < N; i++) {
      const letter = seq[i];
      const isTarget = i >= 2 && letter === seq[i - 2];
      T.setProgress(`Letter ${i + 1} / ${N}`);
      stim.textContent = letter;
      const t0 = T.now();
      const choice = await T.awaitChoice({ keys: [" "], buttons, deadline: STIM_MS });
      const rt = Math.round(T.now() - t0);
      const pressed = choice.key === " ";
      const outcome = isTarget ? (pressed ? "hit" : "miss") : (pressed ? "false-alarm" : "correct-rejection");
      results.push({
        trial: i + 1, letter, twoBack: i >= 2 ? seq[i - 2] : "—",
        isTarget: isTarget ? 1 : 0, response: pressed ? "match" : "—", outcome,
        correct: (isTarget === pressed) ? 1 : 0, rt: pressed ? rt : null,
      });
      stim.textContent = "";
      await T.wait(ISI);
    }

    const targets = results.filter((r) => r.isTarget);
    const nonTargets = results.filter((r) => !r.isTarget);
    const hits = targets.filter((r) => r.outcome === "hit");
    const fa = nonTargets.filter((r) => r.outcome === "false-alarm");
    const hitRts = hits.map((r) => r.rt);
    const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
    const dpv = Math.round(dprime(hits.length, targets.length, fa.length, nonTargets.length) * 100) / 100;

    return {
      metrics: [
        { key: "dprime", label: "d′", primary: true, value: dpv, display: dpv === null ? "—" : dpv.toFixed(2), hint: "signal sensitivity — look-alike resistance" },
        { key: "hits", label: "Hits", value: Math.round((hits.length / (targets.length || 1)) * 100), display: Math.round((hits.length / (targets.length || 1)) * 100) + "%", hint: `${hits.length}/${targets.length} targets caught` },
        { key: "fa", label: "False alarms", value: Math.round((fa.length / (nonTargets.length || 1)) * 100), display: Math.round((fa.length / (nonTargets.length || 1)) * 100) + "%" },
        { key: "rt", label: "RT on hits", value: Math.round(mean(hitRts)) || null, display: T.ms(mean(hitRts)) },
      ],
      trials: results,
    };
  },
};
