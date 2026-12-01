/* Digit span, forward + backward (WAIS-IV lineage), two trials per length,
   discontinuation after both trials fail at a length. */
export default {
  id: "digitspan",
  name: "Digit span",
  group: "Working memory & speed",
  measures: "Verbal working memory, attention",
  minutes: 5,
  mode: "performance",
  regions: ["broca", "smg", "dlpfc", "aud"],
  refs: "Wechsler (WAIS-IV); Woods et al. (2011)",
  brief: [
    "Digits appear one per second. Type them back in order. Forward block: as shown. Backward block: in reverse order.",
    "Two chances per length; the sequence grows until both attempts at a length fail. Span is the longest length you mastered.",
  ],
  async mount(stage, T) {
    const stageNode = stage;
    const display = T.el("div", { class: "nback-stim", id: "d", "aria-hidden": "true" });
    const echo = T.el("div", { class: "digit-echo", id: "echo" });
    const keypad = T.el("div", { class: "keypad", id: "pad" });
    stageNode.append(display, echo, keypad);

    const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "⌫", "OK"];
    const pads = keys.map((k) => {
      const b = T.el("button", { type: "button" }, k);
      keypad.append(b);
      return b;
    });

    function inputSequence() {
      return new Promise((resolve) => {
        let entry = "";
        echo.textContent = "";
        const handlers = pads.map((b, i) => {
          const h = () => {
            const k = keys[i];
            if (k === "⌫") entry = entry.slice(0, -1);
            else if (k === "OK") { if (entry) { cleanup(); resolve(entry); return; } }
            else if (entry.length < 12) entry += k;
            echo.textContent = entry.split("").join(" ");
          };
          b.addEventListener("click", h);
          return h;
        });
        const onKey = (e) => {
          if (/^[0-9]$/.test(e.key) && entry.length < 12) { entry += e.key; }
          else if (e.key === "Backspace") entry = entry.slice(0, -1);
          else if (e.key === "Enter" && entry) { cleanup(); resolve(entry); return; }
          else return;
          echo.textContent = entry.split("").join(" ");
        };
        const cleanup = () => {
          window.removeEventListener("keydown", onKey);
          handlers.forEach((h, i) => pads[i].removeEventListener("click", h));
        };
        window.addEventListener("keydown", onKey);
      });
    }

    const results = T.observations();
    const span = { forward: null, backward: null };

    for (const mode of ["forward", "backward"]) {
      let length = 3, failStreak = 0, best = null, trialNo = 0;
      while (failStreak < 2 && length <= 9) {
        for (let attempt = 0; attempt < 2 && failStreak < 2; attempt++) {
          trialNo++;
          T.setProgress(`${mode} · length ${length} · attempt ${attempt + 1}/2`);
          const seq = Array.from({ length }, () => Math.floor(Math.random() * 10));
          // avoid accidental trivial repeats
          if (length > 1 && seq.every((d) => d === seq[0])) seq[seq.length - 1] = (seq[0] + 1) % 10;
          display.textContent = "";
          await T.wait(700);
          for (const d of seq) {
            display.textContent = String(d);
            await T.wait(900);
            display.textContent = "";
            await T.wait(120);
          }
          const shown = seq.join("");
          display.textContent = mode === "forward" ? "Your turn — type it in order" : "Your turn — type it reversed";
          display.style.fontSize = "22px";
          const answer = await inputSequence();
          display.style.fontSize = "";
          const target = mode === "forward" ? shown : shown.split("").reverse().join("");
          const correct = answer === target;
          results.push({ mode, trial: trialNo, length, shown, answer, correct: correct ? 1 : 0 });
          if (correct) { best = length; failStreak = 0; }
          else failStreak++;
          await T.wait(500);
        }
        if (failStreak < 2) length++;
      }
      span[mode] = best;
    }

    const totalSpan = (span.forward ?? 0) + (span.backward ?? 0);
    return {
      metrics: [
        { key: "spanTotal", label: "Total span", primary: true, value: totalSpan, display: `${span.forward ?? 0} + ${span.backward ?? 0} = ${totalSpan}`, hint: "forward + backward; WAIS-style" },
        { key: "spanForward", label: "Forward span", value: span.forward, display: String(span.forward ?? "—"), hint: "storage" },
        { key: "spanBackward", label: "Backward span", value: span.backward, display: String(span.backward ?? "—"), hint: "storage + manipulation" },
        { key: "trials", label: "Trials played", value: results.length, display: String(results.length) },
      ],
      trials: results,
    };
  },
};
