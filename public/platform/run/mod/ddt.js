/* Delay discounting — Kirby 27-item MCQ (Kirby, Petry & Bickel, 1999). */
export default {
  id: "ddt",
  name: "Delay discounting",
  group: "Decision-making & risk",
  measures: "Impulsivity, temporal preference (k)",
  minutes: 4,
  mode: "scale",
  regions: ["vmpfc", "fpc", "acn", "dlpfc"],
  refsHtml: `Kirby, K. N., Petry, N. M., &amp; Bickel, W. R. (1999). <em>Journal of Experimental Psychology: Applied, 5</em>(3), 241–253. <a href='https://doi.org/10.1037/1076-898X.5.3.241' target='_blank' rel='noopener'>doi:10.1037/1076-898X.5.3.241</a>`,
  brief: [
    "Twenty-seven choices between a smaller amount of money today and a larger amount later. Answer as if real — there are no trick items.",
    "The pattern of choices implies a discounting rate k: how steeply future value decays for you. Higher k = steeper temporal discounting.",
  ],
  safety: "Hypothetical money only — this is a research measure, not financial advice.",
  async mount(stage, T) {
    /* Kirby's 27 items: [smallAmount, smallDelayDays, largeAmount, largeDelayDays, k] */
    const ITEMS = [
      [54, 117, 55, 1, 0.996], [55, 7, 75, 56, 0.996], [19, 53, 25, 146, 0.994],
      [47, 90, 50, 4, 0.977], [67, 3, 75, 31, 0.965], [49, 21, 60, 179, 0.955],
      [49, 30, 62, 14, 0.897], [40, 20, 55, 88, 0.868], [57, 21, 62, 179, 0.858],
      [31, 7, 45, 30, 0.833], [15, 2, 35, 186, 0.833], [25, 4, 53, 68, 0.806],
      [69, 91, 85, 20, 0.778], [14, 165, 25, 83, 0.775], [34, 186, 40, 8, 0.758],
      [54, 30, 67, 118, 0.736], [52, 89, 60, 27, 0.718], [33, 14, 49, 30, 0.703],
      [27, 21, 50, 118, 0.686], [69, 99, 85, 14, 0.670], [80, 5, 85, 157, 0.654],
      [24, 47, 35, 27, 0.641], [27, 39, 50, 68, 0.635], [59, 94, 80, 20, 0.627],
      [17, 160, 55, 13, 0.620], [20, 119, 55, 7, 0.616], [33, 111, 40, 7, 0.611],
    ];
    stage.append(T.el("div", { class: "stage-note", id: "q" }, ""));
    const opts = T.el("div", { class: "scale-options" });
    stage.append(opts);

    const results = T.observations();
    const ks = [];
    for (let i = 0; i < ITEMS.length; i++) {
      const [sA, sD, lA, lD, k] = ITEMS[i];
      T.setProgress(`Choice ${i + 1} / 27`);
      stage.querySelector("#q").textContent = `₹${sA} today, or ₹${lA} in ${lD} days?`;
      opts.replaceChildren(
        T.el("button", { class: "scale-opt", type: "button", "data-key": "S" },
          T.el("span", {}, `₹${sA} today`), T.el("small", {}, "now")),
        T.el("button", { class: "scale-opt", type: "button", "data-key": "L" },
          T.el("span", {}, `₹${lA} in ${lD} days`), T.el("small", {}, "later")),
      );
      const choice = await T.awaitChoice({ buttons: [...opts.children] });
      const choseSmall = choice.key === "S";
      results.push({ item: i + 1, smallNow: sA, smallDelay: sD, largeLater: lA, largeDelay: lD, choice: choseSmall ? "small-now" : "large-later", k: k });
      if (choseSmall) ks.push(k);
    }
    // k estimate: geometric mean of chosen-item k values (consistent responders: standard approximation)
    const gmean = ks.length ? Math.exp(ks.reduce((a, x) => a + Math.log(x), 0) / ks.length) : null;

    return {
      metrics: [
        { key: "k", label: "Discounting rate k", primary: true, value: gmean === null ? null : Math.round(gmean * 10000) / 10000, display: gmean === null ? "—" : gmean.toFixed(4), hint: "geometric mean over chosen items; higher = steeper" },
        { key: "nowBias", label: "Small-now choices", value: Math.round((ks.length / 27) * 100), display: Math.round((ks.length / 27) * 100) + "%", hint: `${ks.length}/27 items` },
        { key: "kBand", label: "Band", value: null, display: gmean === null ? "—" : gmean >= 0.05 ? "steep (typical of substance-use samples)" : gmean >= 0.01 ? "moderate" : gmean >= 0.0025 ? "shallow" : "very shallow", hint: "Kirby sample bands" },
      ],
      trials: results,
    };
  },
};
