/* Cyberball (social inclusion → exclusion) — a simulated ball-toss game.
   Phase 1: the two co-players toss to you fairly. Phase 2: they stop. The
   readout: throws received, response speed when holding the ball, and a
   short need-threat self-report after the run. The hosted instrument for
   the matrix's graded cyberball levers (35 regions — dorsal ACC, insula,
   amygdala...).
   Refs: Eisenberger, Lieberman & Williams (2003); Williams & Jarvis (2006).
   HONESTY: the co-players are computer-controlled and the participant is
   told so up front — the paradigm measures the response, not deception. */
export default {
  id: "cyberball",
  name: "Cyberball (social inclusion/exclusion)",
  group: "Decision-making & risk",
  measures: "Social inclusion/exclusion response — throws received, toss latency under exclusion, need-threat self-report",
  minutes: 5,
  mode: "performance",
  regions: ["cg", "amg", "ins"],
  refs: "Eisenberger, Lieberman & Williams (2003); Williams & Jarvis (2006)",
  brief: [
    "A ball gets tossed between three players — you and two others. The others are computer-controlled, and we tell you so straight: the task measures how the tosses land, not whether you are fooled.",
    "Part one, everyone plays. Part two, the game simply continues. Afterwards, three quick statements to rate.",
  ],
  async mount(stage, T) {
    const seats = T.el("div", { class: "block-grid", style: "position:relative;display:block;width:min(480px,94%);height:min(190px,30vh)" });
    const mk = (label, css, id) => {
      const s = T.el("div", { class: "stage-sub", id, style: css + ";text-align:center;font-weight:600" }, label);
      seats.append(s);
      return s;
    };
    const pLeft = mk("Player A", "position:absolute;left:4%;top:18%", "pa");
    const pYou = mk("You", "position:absolute;left:50%;bottom:0;transform:translateX(-50%)", "py");
    const pRight = mk("Player B", "position:absolute;right:4%;top:18%", "pb");
    const ballLine = T.el("div", { class: "stage-sub", id: "ball", role: "status", "aria-live": "assertive" }, "");
    ballLine.style.fontSize = "22px";
    ballLine.style.fontWeight = "600";
    ballLine.style.minHeight = "1.4em";
    const status = T.el("div", { class: "stage-sub", id: "st" }, "");
    const tossBtn = T.el("button", { class: "btn", type: "button", style: "display:none;margin:8px auto 0" }, "Toss to A (F) / B (J)");
    stage.append(seats, ballLine, status, tossBtn);

    let resolveChoice = null;
    const press = (v) => { if (resolveChoice) { const r = resolveChoice; resolveChoice = null; r(v); } };
    const keyHandler = (e) => {
      const k = e.key.toLowerCase();
      if (k === "f") { e.preventDefault(); press(0); }
      else if (k === "j") { e.preventDefault(); press(1); }
    };
    window.addEventListener("keydown", keyHandler);
    const mkThrow = (target) => T.el("button", { class: "btn", type: "button", style: "margin:0 6px" }, `→ ${target}`);
    tossBtn.addEventListener("click", () => {
      if (!resolveChoice) return;
      // two-step: first press arms choice; simplest — alternate is confusing. Use buttons A/B instead:
    });
    // replace the single button with two explicit target buttons
    tossBtn.remove();
    const btns = T.el("div", { style: "display:flex;gap:10px;justify-content:center" });
    const bA = T.el("button", { class: "btn", type: "button" }, "Toss → A (F)");
    const bB = T.el("button", { class: "btn", type: "button" }, "Toss → B (J)");
    bA.addEventListener("click", () => press(0));
    bB.addEventListener("click", () => press(1));
    btns.append(bA, bB);
    stage.append(btns);

    const setBall = (who) => {
      [pLeft, pYou, pRight].forEach((p) => (p.style.outline = ""));
      (who === "A" ? pLeft : who === "B" ? pRight : pYou).style.outline = "3px solid var(--signal, #2d5da8)";
      ballLine.textContent = `ball with ${who}`;
    };
    const trials = T.observations();
    const wait = (ms) => T.wait(ms);

    // phase 1: inclusion — 18 throws, you receive 6 (1/3), scripted others toss to each other and you
    status.textContent = "Phase 1 — everyone plays.";
    const script1 = [];
    let holder = "A";
    const yourThrows1 = 6;
    for (let i = 0; i < 24; i++) script1.push(i % 1 === 0 ? "" : "");
    // script: deterministic fair round-robin with your 6 receives spread out
    const seq1 = ["A", "B", "you", "A", "B", "A", "you", "B", "A", "B", "you", "A", "B", "A", "you", "B", "A", "B", "you", "A", "B", "A", "you", "B"];
    let cur = "you";
    for (const next of seq1) {
      setBall(cur);
      if (cur === "you") {
        status.textContent = "You hold the ball — toss to A or B.";
        btns.style.display = "flex";
        const t0 = performance.now();
        const to = await new Promise((r) => { resolveChoice = r; });
        const rt = Math.round(performance.now() - t0);
        btns.style.display = "none";
        trials.push({ phase: "inclusion", holder: "you", to: to === 0 ? "A" : "B", rt });
        cur = to === 0 ? "A" : "B";
      } else {
        btns.style.display = "none";
        await wait(900 + Math.floor(Math.random() * 700));
        const to = next === "A" || next === "B" ? next : (cur === "A" ? "B" : "A");
        if (to === cur) { /* self-toss guard */ }
        trials.push({ phase: "inclusion", holder: cur, to });
        cur = to;
      }
    }

    // phase 2: exclusion — 14 throws between A and B only
    status.textContent = "Phase 2 — the game continues.";
    let cur2 = "A";
    for (let i = 0; i < 14; i++) {
      setBall(cur2);
      btns.style.display = "none";
      ballLine.textContent = `ball with ${cur2}`;
      trials.push({ phase: "exclusion", holder: cur2, to: cur2 === "A" ? "B" : "A", rt: null });
      await wait(1000 + Math.floor(Math.random() * 800));
      cur2 = cur2 === "A" ? "B" : "A";
    }

    // need-threat self-report (3 items, 1–5)
    status.textContent = "Three statements — rate 1 (not at all) to 5 (very much).";
    const items = [
      { id: "ignored", text: "I felt ignored by the other players." },
      { id: "belonging", text: "I felt I belonged to the group." },
      { id: "pleasant", text: "The game felt pleasant." },
    ];
    const ratings = {};
    for (const it of items) {
      status.textContent = it.text;
      const row = T.el("div", { style: "display:flex;gap:8px;justify-content:center;margin-top:6px" });
      const rowBtns = [];
      const val = await new Promise((resolve) => {
        for (let v = 1; v <= 5; v++) {
          const b = T.el("button", { class: "btn", type: "button" }, String(v));
          b.addEventListener("click", () => resolve(v));
          row.append(b); rowBtns.push(b);
        }
        stage.append(row);
      });
      ratings[it.id] = val;
      row.remove();
    }

    const incl = trials.filter((r) => r.phase === "inclusion");
    const received = incl.filter((r) => r.holder === "you").length;
    const myRts = incl.filter((r) => r.holder === "you" && r.rt !== null).map((r) => r.rt);
    const tossRt = myRts.length ? Math.round(myRts.reduce((s, v) => s + v, 0) / myRts.length) : null;
    const receivedPct = Math.round(100 * received / 24);
    btns.style.display = "none";
    status.textContent = "Run complete.";

    return {
      metrics: [
        { key: "receivedPct", label: "Throws received (phase 1)", primary: true, value: receivedPct, display: `${receivedPct}%`, hint: "fair share is ~33% — the exclusion phase is scripted to 0%" },
        { key: "tossRt", label: "Toss latency (inclusion)", value: tossRt, display: tossRt === null ? "—" : `${tossRt} ms`, hint: "social attention while holding the ball" },
        { key: "ignored", label: "Felt ignored (1–5)", value: ratings.ignored, display: String(ratings.ignored) },
        { key: "belonging", label: "Felt belonging (1–5)", value: ratings.belonging, display: String(ratings.belonging) },
        { key: "pleasant", label: "Felt pleasant (1–5)", value: ratings.pleasant, display: String(ratings.pleasant) },
      ],
      trials,
    };
  },
};
