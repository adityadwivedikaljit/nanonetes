/* Three-stimulus oddball — the classic novelty/target paradigm.
   Respond to the rare TARGET only; standards pass by; rare NOVELS bait the
   hand. Reads the orienting/update circuitry the matrix grades as oddball
   stimulator + assessor levers (tos-l, cg-m, pcun-m, smg-l, ips-l, mtg-l...).
   Refs: Polich (2007), the P3a/P3b updating model; matrix grounds incl.
   hbm.22755 (visual oddball, tos-l). */
export default {
  id: "oddball",
  name: "Oddball (target / novel)",
  group: "Attention & cognitive control",
  measures: "Rare-target detection speed and novel-item bait resistance — the orienting-and-update circuit",
  minutes: 4,
  mode: "performance",
  regions: ["tos", "cg", "ips", "smg", "pcun"],
  refs: "Polich (2007); matrix grounds incl. 10.1002/hbm.22755 (tos-l)",
  brief: [
    "A letter streams by. Most of the time it is O — do nothing. When you see X, press FAST. Strange new symbols will try to bait your hand: they are not targets.",
    "The readout: how fast you catch the rare target, and whether the novels steal your presses.",
  ],
  async mount(stage, T) {
    const stim = T.el("div", { class: "stage-sub", id: "stim", role: "status", "aria-live": "assertive" }, "");
    stim.style.fontSize = "min(20vw, 130px)";
    stim.style.fontWeight = "700";
    stim.style.minHeight = "1.2em";
    const status = T.el("div", { class: "stage-sub", id: "st" }, "");
    const hint = T.el("div", { class: "stage-sub" }, "press F (or tap) only for X");
    stage.append(stim, status, hint);

    const NOVELS = ["§", "Ω", "⌘", "¥", "Δ", "◊"];
    const plan = [];
    for (let i = 0; i < 60; i++) plan.push({ item: "O", kind: "standard" });
    const slots = [...Array(60).keys()].slice(2); // no rare items in the first two
    const pick = () => slots.splice(Math.floor(Math.random() * slots.length), 1)[0];
    for (let i = 0; i < 12; i++) plan[pick()] = { item: "X", kind: "target" };
    for (let i = 0; i < 6; i++) plan[pick()] = { item: NOVELS[i], kind: "novel" };

    let resolvePress = null;
    const press = (v) => { if (resolvePress) { const r = resolvePress; resolvePress = null; r(v); } };
    const keyHandler = (e) => {
      if (e.key.toLowerCase() === "f" || e.key === " " || e.key === "Enter") { e.preventDefault(); press(true); }
    };
    window.addEventListener("keydown", keyHandler);
    const btn = T.el("button", { class: "btn", type: "button", style: "display:block;margin:10px auto 0" }, "TARGET! (F)");
    btn.addEventListener("click", () => press(true));
    stage.append(btn);

    // practice: 3 standards, 2 targets
    status.textContent = "Practice — only X earns a press.";
    for (const [item, kind] of [["O", "standard"], ["X", "target"], ["O", "standard"], ["X", "target"], ["O", "standard"]]) {
      stim.textContent = item;
      await T.wait(kind === "target" ? 1200 : 450);
      stim.textContent = "";
      await T.wait(300);
      status.textContent = kind === "target" ? "That was a target — F." : "Standard — hands off.";
    }

    const trials = T.observations();
    let n = 0;
    for (const t of plan) {
      n++;
      status.textContent = `Trial ${n} / ${plan.length}`;
      stim.textContent = t.item;
      const t0 = performance.now();
      const pressed = await new Promise((resolve) => {
        resolvePress = resolve;
        setTimeout(() => { if (resolvePress) { const r = resolvePress; resolvePress = null; r(false); } }, t.kind === "target" ? 1500 : 700);
      });
      const rt = pressed ? Math.round(performance.now() - t0) : null;
      stim.textContent = "";
      await T.wait(280);
      trials.push({ trial: n, item: t.item, kind: t.kind, pressed: pressed ? 1 : 0, rt });
    }
    window.removeEventListener("keydown", keyHandler);
    btn.remove();

    const tgt = trials.filter((r) => r.kind === "target");
    const hits = tgt.filter((r) => r.pressed);
    const targetRt = hits.length ? Math.round(hits.reduce((s, r) => s + (r.rt ?? 0), 0) / hits.length) : null;
    const novelFb = trials.filter((r) => r.kind === "novel" && r.pressed).length;
    const stdFb = trials.filter((r) => r.kind === "standard" && r.pressed).length;
    const acc = Math.round(100 * (hits.length + (6 - novelFb) + (42 - stdFb)) / 60);

    return {
      metrics: [
        { key: "targetRt", label: "Target RT", primary: true, value: targetRt, display: targetRt === null ? "—" : `${targetRt} ms`, hint: `mean speed on ${hits.length}/12 targets caught` },
        { key: "hits", label: "Targets caught", value: hits.length, display: `${hits.length}/12` },
        { key: "novelBait", label: "Novel baits taken", value: novelFb, display: `${novelFb}/6`, hint: "false presses on the strange symbols" },
        { key: "standardSlips", label: "Standard slips", value: stdFb, display: `${stdFb}/42` },
        { key: "accuracy", label: "Overall correct", value: acc, display: `${acc}%` },
      ],
      trials,
    };
  },
};
