/* Wisconsin Card Sorting Test (computerized, 6-correct category rule) —
   match each response card to one of four key cards by colour, shape or
   number; the sorting rule shifts unannounced. Perseverative errors after
   the shift are THE fronto-executive readout. The hosted instrument for the
   matrix's graded wcst levers (ang-l, ba9-l, cd-l, cg-m, mfg-l, smg-l, spl-l).
   Refs: Grant & Berg (1948); Heaton et al. (1993) manual. */
export default {
  id: "wcst",
  name: "Wisconsin card sorting",
  group: "Attention & cognitive control",
  measures: "Rule abstraction and set-shifting — categories completed, perseverative and non-perseverative errors",
  minutes: 6,
  mode: "performance",
  regions: ["mfg", "ba9", "cg", "cd", "ang", "spl", "smg"],
  refs: "Grant & Berg (1948); Heaton et al. (1993); matrix grounds in the graded region folders",
  brief: [
    "Four key cards sit in a row. A deck deals you one card at a time — play it to whichever key card you think it belongs with, by colour, shape, or number.",
    "The feedback tells you right or wrong. When you've found the pattern, trust it — until it quietly stops being true.",
  ],
  async mount(stage, T) {
    const COLORS = ["#c62828", "#2e7d32", "#1565c0", "#b58900"];
    const COLOR_NAMES = ["red", "green", "blue", "yellow"];
    const SHAPES = ["▲", "★", "✚", "●"];
    const SHAPE_NAMES = ["triangle", "star", "cross", "circle"];
    // key cards: each dimension permuted (canonical key set)
    const KEYS = [
      { color: 0, shape: 0, num: 1 },
      { color: 1, shape: 1, num: 2 },
      { color: 2, shape: 2, num: 3 },
      { color: 3, shape: 3, num: 4 },
    ];
    const DIMS = ["color", "shape", "num"];

    const drawCard = (c) => {
      const el = T.el("div", { style: "display:flex;align-items:center;justify-content:center;gap:2px;background:var(--raise,#fff);color:" + COLORS[c.color] + ";border:2px solid var(--rule,#ddd);border-radius:8px;width:86px;height:118px;font-size:22px;font-weight:600" });
      el.textContent = SHAPES[c.shape].repeat(c.num);
      return el;
    };

    const row = T.el("div", { style: "display:flex;gap:14px;justify-content:center" });
    const keyEls = KEYS.map((k, i) => {
      const holder = T.el("div", { style: "display:flex;flex-direction:column;align-items:center;gap:6px" });
      const b = T.el("button", { type: "button", style: "background:transparent;border:none;padding:0;cursor:pointer", "aria-label": `key card ${i + 1}` });
      b.append(drawCard(k));
      const lab = T.el("div", { class: "stage-sub" }, `pile ${i + 1}`);
      holder.append(b, lab);
      row.append(holder);
      return { btn: b, holder };
    });
    const deckRow = T.el("div", { style: "display:flex;justify-content:center;margin:14px 0" });
    const deckEl = T.el("div", {});
    deckRow.append(deckEl);
    const status = T.el("div", { class: "stage-sub", id: "st" }, "");
    const hint = T.el("div", { class: "stage-sub" }, "click the pile the card belongs with");
    stage.append(deckRow, row, status, hint);

    // response deck: cover the space so every rule is solvable every trial
    const DECK = [];
    for (let c = 0; c < 4; c++) for (let s = 0; s < 4; s++) for (let n = 1; n <= 4; n++) {
      if (n === 1 && s === 0 && c === 0) continue;
      if (n === 2 && s === 1 && c === 1) continue;
      if (n === 3 && s === 2 && c === 2) continue;
      if (n === 4 && s === 3 && c === 3) continue;
      DECK.push({ color: c, shape: s, num: n });
    }
    for (let i = DECK.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [DECK[i], DECK[j]] = [DECK[j], DECK[i]];
    }
    const hand = DECK.slice(0, 60);

    const matches = (card, key, dim) =>
      dim === "color" ? card.color === key.color : dim === "shape" ? card.shape === key.shape : card.num === key.num;

    const rules = ["color", "shape", "num"];
    let ruleIdx = 0, run = 0, dealt = 0;
    const trials = T.observations();
    let perseverative = 0, nonPersev = 0, categories = 0;
    let prevRuleIdx = null;

    const playOne = (card) => new Promise((resolve) => {
      let settled = false;
      const handlers = keyEls.map(({ btn }, pile) => {
        const h = () => {
          if (settled) return;
          settled = true;
          handlers.forEach(({ off }) => off());
          resolve(pile);
        };
        btn.addEventListener("click", h);
        return { off: () => btn.removeEventListener("click", h) };
      });
    });

    status.textContent = "Find the rule.";
    for (const card of hand) {
      if (dealt >= hand.length) break;
      dealt++;
      deckEl.innerHTML = "";
      deckEl.append(drawCard(card));
      const pile = await playOne(card);
      const rule = rules[ruleIdx];
      const correct = matches(card, KEYS[pile], rule) ? 1 : 0;
      const matchesPrev = prevRuleIdx !== null && pile !== null && matches(card, KEYS[pile], rules[prevRuleIdx]);
      if (correct) run++;
      else {
        if (matchesPrev) perseverative++; else nonPersev++;
        run = 0;
      }
      trials.push({ trial: dealt, color: COLOR_NAMES[card.color], shape: SHAPE_NAMES[card.shape], num: card.num, pile: pile + 1, rule, correct });
      status.textContent = correct ? "✓" : "✗";
      if (run >= 6) {
        categories++;
        prevRuleIdx = ruleIdx;
        ruleIdx = (ruleIdx + 1 + Math.floor(Math.random() * 2)) % 3; // shift, never to a repeat of the same rule twice in a row
        run = 0;
        status.textContent = "✓ — the pattern changed.";
      }
      await T.wait(420);
    }

    const totalErrors = perseverative + nonPersev;
    return {
      metrics: [
        { key: "categories", label: "Categories completed", primary: true, value: categories, display: String(categories), hint: "six correct in a row = one category; the rule shifts after each" },
        { key: "perservative", label: "Perseverative errors", value: perseverative, display: String(perseverative), hint: "played the OLD rule after the shift — THE fronto-executive readout" },
        { key: "nonPersev", label: "Other errors", value: nonPersev, display: String(nonPersev) },
        { key: "totalErrors", label: "Total errors", value: totalErrors, display: String(totalErrors) },
      ],
      trials,
    };
  },
};
