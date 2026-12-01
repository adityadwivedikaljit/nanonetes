/* Iowa Gambling Task (Bechara et al., 1994) — standard 100-trial payoff schedules. */
export default {
  id: "igt",
  name: "Iowa gambling task",
  group: "Decision-making & risk",
  measures: "Affective decision-making, reversal sensitivity",
  minutes: 10,
  mode: "performance",
  regions: ["vmpfc", "ofc", "amy", "acn", "ins"],
  refs: "Bechara, Damasio & Damasio (1994); standard payoff schedule",
  brief: [
    "Four decks. You start with a loan of ₹2,000 of play money and 100 card draws. Each card wins some money — but some decks also take money back. Some decks are bad in the long run, some are good. Nobody tells you which.",
    "The classic scoring is a net score: (good-deck choices) − (bad-deck choices). Healthy deciders typically drift toward the good decks before they can say why — the somatic-marker story.",
  ],
  async mount(stage, T) {
    // Bechara schedules (per 10 cards): A: +100 each, losses [150,200,250,300,350] on 5; B: +100, one 1250;
    // C: +50, losses [25,50,75,50,25] on 5; D: +50, one 250. Net per 10: A −250, B −250, C +250, D +250.
    const schedule = {
      A: { win: 100, losses: [150, 200, 250, 300, 350] },
      B: { win: 100, losses: [1250] },
      C: { win: 50, losses: [25, 50, 75, 50, 25] },
      D: { win: 50, losses: [250] },
    };
    // deterministic shuffled-ish draw queues regenerated per deck
    const queues = {};
    for (const d of ["A", "B", "C", "D"]) {
      const q = [];
      while (q.length < 100) {
        const ten = Array(10).fill(0);
        schedule[d].losses.forEach((l, i) => (ten[i] = l));
        q.push(...T.shuffled(ten));
      }
      queues[d] = q;
    }
    const drawn = { A: 0, B: 0, C: 0, D: 0 };

    stage.append(
      T.el("div", { class: "stage-note", id: "bank" }, ""),
      T.el("div", { class: "deck-row", id: "decks" }),
      T.el("div", { class: "stage-sub", id: "msg" }, "Pick a deck."));
    const bankEl = stage.querySelector("#bank");
    const msg = stage.querySelector("#msg");
    const decks = ["A", "B", "C", "D"].map((d) => {
      const b = T.el("button", { class: "deck", type: "button", "data-key": d }, `Deck ${d}`);
      stage.querySelector("#decks").append(b);
      return b;
    });

    let bank = 2000;
    const results = T.observations();
    for (let i = 0; i < 100; i++) {
      T.setProgress(`Card ${i + 1} / 100 · bank ₹${bank}`);
      bankEl.textContent = `₹${bank}`;
      const choice = await T.awaitChoice({ buttons: decks, deadline: null });
      const deck = choice.key;
      const loss = queues[deck][drawn[deck]++];
      drawn[deck] = drawn[deck];
      const win = schedule[deck].win;
      bank += win - loss;
      results.push({
        trial: i + 1, deck, win, loss,
        net: win - loss, bank,
        quality: (deck === "A" || deck === "B") ? "bad" : "good",
      });
      msg.textContent = loss ? `+₹${win}, then −₹${loss} back` : `+₹${win}`;
      await T.wait(650);
      msg.textContent = "Pick a deck.";
    }

    const net = (d) => results.filter((r) => r.deck === d).length;
    const netScore = (net("C") + net("D")) - (net("A") + net("B"));
    const firstHalf = results.slice(0, 50);
    const secondHalf = results.slice(50);
    const goodPct = (rs) => Math.round((rs.filter((r) => r.quality === "good").length / rs.length) * 100);

    return {
      metrics: [
        { key: "net", label: "Net score", primary: true, value: netScore, display: String(netScore), hint: "(C+D) − (A+B); above 0 drifts toward the good decks" },
        { key: "goodPct", label: "Good-deck choices", value: goodPct(results), display: goodPct(results) + "%" },
        { key: "shift", label: "Learning shift", value: goodPct(secondHalf) - goodPct(firstHalf), display: `${goodPct(firstHalf)}% → ${goodPct(secondHalf)}%`, hint: "first half vs second half" },
        { key: "finalBank", label: "Final bank", value: bank, display: `₹${bank}` },
        { key: "deckDraws", label: "A / B / C / D", value: net("A") + net("B") + net("C") + net("D"), display: `${net("A")} / ${net("B")} / ${net("C")} / ${net("D")}` },
      ],
      trials: results,
    };
  },
};
