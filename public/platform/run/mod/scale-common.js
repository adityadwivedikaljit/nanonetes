/* Shared Likert-scale runner for the self-report instruments.
   Renders one item at a time with numbered options; computes raw,
   reversed, and banded scores; records per-item trials. */
export async function runScale(stage, T, spec) {
  const { items, options, title } = spec;
  const progress = T.el("div", { class: "scale-progress" }, T.el("i", { id: "bar", style: "width:0%" }));
  const item = T.el("p", { class: "scale-item", id: "item" }, "");
  const opts = T.el("div", { class: "scale-options" });
  stage.append(progress, item, opts);
  const bar = stage.querySelector("#bar");

  const results = T.observations();
  for (let i = 0; i < items.length; i++) {
    T.setProgress(`Item ${i + 1} / ${items.length}`);
    bar.style.width = `${(i / items.length) * 100}%`;
    item.textContent = items[i].text;
    opts.replaceChildren(
      ...options.map((o, oi) =>
        T.el("button", { class: "scale-opt", type: "button", "data-key": String(oi) },
          T.el("span", {}, o), T.el("small", {}, String(oi + 1))))
    );
    const choice = await T.awaitChoice({ buttons: [...opts.children] });
    const value = Number(choice.key) + 1;
    results.push({ item: i + 1, text: items[i].text, value, reversed: items[i].reverse ? 1 : 0 });
  }
  bar.style.width = "100%";

  const scored = results.map((r) => ({
    ...r,
    score: r.reversed ? options.length + 1 - r.value : r.value,
  }));
  const raw = scored.reduce((a, r) => a + r.score, 0);
  return { results: scored, raw };
}
