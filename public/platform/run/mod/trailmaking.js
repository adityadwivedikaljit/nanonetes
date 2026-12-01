/* Trail Making Test A & B (Army Individual Test Battery, 1944; Reitan, 1958).
   Public domain paradigm. Digital implementation: circled targets on a grid,
   connect-the-dots by tapping/clicking in sequence. Errors auto-flagged. */
export default {
  id: "trailmaking",
  name: "Trail Making A & B",
  group: "Attention & cognitive control",
  measures: "Visual search, processing speed (A); set-shifting (B)",
  minutes: 6,
  mode: "performance",
  regions: ["spl", "dlpfc", "acc", "vassoc", "m1"],
  refs: "Army Individual Test Battery (1944); Reitan (1958). Public domain paradigm.",
  brief: [
    "Part A: tap circles numbered 1–25 in order, as fast as you can.",
    "Part B: alternate between numbers (1–13) and letters (A–L): 1→A→2→B→3…",
    "The B−A difference isolates the cost of set-shifting from visual search speed.",
  ],
  async mount(stage, T) {
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    stage.style.cssText = "position:relative;width:100%;aspect-ratio:1;max-width:520px;margin:0 auto;background:var(--panel);border-radius:14px;overflow:hidden";

    function makeTrialA() {
      return Array.from({length:25}, (_,i)=>({label:String(i+1), num:i+1, letter:null}));
    }
    function makeTrialB() {
      const items = [];
      for (let i = 0; i < 13; i++) { items.push({label:String(i+1), num:i+1, letter:null}); items.push({label:String.fromCharCode(65+i), num:null, letter:i}); }
      return items;
    }
    function layout(items, w, h) {
      const pad = 42, iw = w-2*pad, ih = h-2*pad;
      return items.map((_, i) => {
        const golden = 2.39996;
        const r = Math.sqrt((i+0.5)/items.length);
        const a = i * golden * Math.PI;
        return { x: pad + iw/2 + iw/2*r*Math.cos(a)*0.92, y: pad + ih/2 + ih/2*r*Math.sin(a)*0.92 };
      });
    }

    async function runPart(label, items) {
      const w = stage.clientWidth || 500, h = stage.clientHeight || 500;
      const pos = layout(items, w, h);
      const nodes = items.map((it, i) => {
        const c = document.createElement("div");
        c.style.cssText = `position:absolute;left:${pos[i].x-22}px;top:${pos[i].y-22}px;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:14px;background:rgba(255,255,255,.1);border:1.5px solid rgba(245,245,241,.45);color:#F0EBE0;cursor:pointer;user-select:none;transition:transform .1s`;
        c.textContent = it.label;
        c.dataset.idx = i;
        stage.append(c);
        return c;
      });
      T.setProgress(`Trail ${label} · tap 1 → ${items.length}`);
      let next = 0, t0 = 0, errors = 0;
      const startTs = performance.now();
      const handlers = nodes.map((c, i) => {
        const h = () => {
          if (i === next) {
            if (next === 0) t0 = performance.now();
            c.style.borderColor = "#7ED0A5"; c.style.color = "#7ED0A5";
            next++;
            if (next >= items.length) { cleanup(); }
          } else { errors++; c.style.borderColor = "var(--stim-red)"; setTimeout(()=>{c.style.borderColor="rgba(245,245,241,.45)";}, 250); }
        };
        c.addEventListener("click", h);
        return { c, h };
      });
      function cleanup() { handlers.forEach(({c,h}) => c.removeEventListener("click", h)); }
      await new Promise(res => {
        const check = setInterval(() => { if (next >= items.length) { clearInterval(check); res(); } }, 200);
        setTimeout(() => { clearInterval(check); res(); }, 120000);
      });
      const rt = Math.round(performance.now() - t0);
      nodes.forEach(n => n.remove());
      handlers.forEach(h => {});
      return { rt, errors, count: items.length };
    }

    const results = T.observations();
    // Part A: numbers 1-25
    let a = makeTrialA();
    const rA = await runPart("A", a.map((_,i)=>({label:String(i+1)})));
    results.push({ part: "A", items: 25, rt: rA.rt, errors: rA.errors });
    await sleep(600);
    // Part B: alternate 1,A,2,B…
    const bItems = [];
    for (let i = 0; i < 13; i++) { bItems.push(String(i+1)); bItems.push(String.fromCharCode(65+i)); }
    const rB = await runPart("B", bItems);
    results.push({ part: "B", items: 26, rt: rB.rt, errors: rB.errors });

    const cost = rB.rt - rA.rt;
    return {
      metrics: [
        { key: "cost", label: "B−A cost", primary: true, value: cost, display: cost + " ms", hint: "set-shifting cost" },
        { key: "rtA", label: "Trail A time", value: rA.rt, display: rA.rt + " ms" },
        { key: "rtB", label: "Trail B time", value: rB.rt, display: rB.rt + " ms" },
        { key: "errors", label: "Total errors", value: rA.errors + rB.errors, display: String(rA.errors + rB.errors) },
      ],
      trials: results,
    };
  },
};
