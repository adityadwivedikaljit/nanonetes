/* Nanonetes battery engine.
   Precise stimulus timing (performance.now + rAF), unified keyboard/pointer
   input, per-trial logging, metric computation (mean/SD RT, accuracy, d'),
   CSV export, and local run history — all client-side, nothing uploaded.
   Region names resolve against /assets/brain/regions.json (Mai et al. nomenclature). */

export const REGIONS_URL = "/assets/brain/data/region-chips.json";
let regionIndex = null;
async function regions() {
  if (!regionIndex) {
    regionIndex = await fetch(REGIONS_URL).then((r) => r.json());
  }
  return regionIndex;
}

/* ---------- registry ---------- */

export const TESTS = {
  stroop:        { mod: "/assets/battery/tests/stroop.js",        group: "Attention & cognitive control" },
  flanker:       { mod: "/assets/battery/tests/flanker.js",       group: "Attention & cognitive control" },
  gonogo:        { mod: "/assets/battery/tests/gonogo.js",        group: "Attention & cognitive control" },
  stopsignal:    { mod: "/assets/battery/tests/stopsignal.js",    group: "Attention & cognitive control" },
  switching:     { mod: "/assets/battery/tests/switching.js",     group: "Attention & cognitive control" },
  nback:         { mod: "/assets/battery/tests/nback.js",         group: "Working memory & speed" },
  digitspan:     { mod: "/assets/battery/tests/digitspan.js",     group: "Working memory & speed" },
  corsi:         { mod: "/assets/battery/tests/corsi.js",         group: "Working memory & speed" },
  rt:            { mod: "/assets/battery/tests/rt.js",            group: "Working memory & speed" },
  sdmt:          { mod: "/assets/battery/tests/sdmt.js",          group: "Working memory & speed" },
  priming:       { mod: "/assets/battery/tests/priming.js",       group: "Memory & adaptation" },
  oddball:       { mod: "/assets/battery/tests/oddball.js",       group: "Attention & cognitive control" },
  reward:        { mod: "/assets/battery/tests/reward.js",        group: "Decision-making & risk" },
  estroop:       { mod: "/assets/battery/tests/estroop.js",       group: "Attention & cognitive control" },
  mrotation:     { mod: "/assets/battery/tests/mrotation.js",     group: "Working memory & speed" },
  antisaccade:   { mod: "/assets/battery/tests/antisaccade.js",   group: "Attention & cognitive control" },
  cpt:           { mod: "/assets/battery/tests/cpt.js",           group: "Attention & cognitive control" },
  arithmetic:    { mod: "/assets/battery/tests/arithmetic.js",    group: "Working memory & speed" },
  wcst:          { mod: "/assets/battery/tests/wcst.js",          group: "Attention & cognitive control" },
  cyberball:     { mod: "/assets/battery/tests/cyberball.js",     group: "Decision-making & risk" },
  tol:           { mod: "/assets/battery/tests/tol.js",           group: "Working memory & speed" },
  ravens:        { mod: "/assets/battery/tests/ravens.js",        group: "Working memory & speed" },
  semdecide:     { mod: "/assets/battery/tests/semdecide.js",     group: "Language & semantics" },
  vsearch:       { mod: "/assets/battery/tests/vsearch.js",       group: "Attention & cognitive control" },
  ant:           { mod: "/assets/battery/tests/ant.js",           group: "Attention & cognitive control" },
  rhyme:         { mod: "/assets/battery/tests/rhyme.js",         group: "Language & semantics" },
  crev:          { mod: "/assets/battery/tests/crev.js",          group: "Working memory & speed" },
  mdot:          { mod: "/assets/battery/tests/mdot.js",          group: "Attention & cognitive control" },
  igt:           { mod: "/assets/battery/tests/igt.js",           group: "Decision-making & risk" },
  ddt:           { mod: "/assets/battery/tests/ddt.js",           group: "Decision-making & risk" },
  bart:          { mod: "/assets/battery/tests/bart.js",          group: "Decision-making & risk" },
  iat:           { mod: "/assets/battery/tests/iat.js",           group: "Decision-making & risk" },
  phq9:          { mod: "/assets/battery/tests/phq9.js",          group: "Self-report scales" },
  gad7:          { mod: "/assets/battery/tests/gad7.js",          group: "Self-report scales" },
  pss10:         { mod: "/assets/battery/tests/pss10.js",         group: "Self-report scales" },
  who5:          { mod: "/assets/battery/tests/who5.js",          group: "Self-report scales" },
  stai6:         { mod: "/assets/battery/tests/stai6.js",         group: "Self-report scales" },
  trailmaking:   { mod: "/assets/battery/tests/trailmaking.js",   group: "Attention & cognitive control" },
  dass21:        { mod: "/assets/battery/tests/dass21.js",        group: "Self-report scales" },
  k10:           { mod: "/assets/battery/tests/k10.js",            group: "Self-report scales" },
  audit:         { mod: "/assets/battery/tests/audit.js",           group: "Self-report scales" },
  sart:          { mod: "/assets/battery/tests/sart.js",             group: "Attention & cognitive control" },
  simon:         { mod: "/assets/battery/tests/simon.js",             group: "Attention & cognitive control" },
  swls:          { mod: "/assets/battery/tests/swls.js",               group: "Self-report scales" },
  isi:           { mod: "/assets/battery/tests/isi.js",                 group: "Self-report scales" },
  grit:          { mod: "/assets/battery/tests/grit.js",                 group: "Self-report scales" },
  ess:           { mod: "/assets/battery/tests/ess.js",                   group: "Self-report scales" },
  aq10:          { mod: "/assets/battery/tests/aq10.js",                   group: "Self-report scales" },
  rses:           { mod: "/assets/battery/tests/rses.js",               group: "Self-report scales" },
  brs:            { mod: "/assets/battery/tests/brs.js",                 group: "Self-report scales" },
  pss4:           { mod: "/assets/battery/tests/pss4.js",                 group: "Self-report scales" },
};

/* ---------- tiny DOM + timing helpers ---------- */

export const el = (tag, attrs = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") node.className = v;
    else if (k === "html") node.innerHTML = v; // engine-authored markup only
    else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else if (v !== null && v !== undefined) node.setAttribute(k, v);
  }
  for (const c of children.flat()) {
    // a conditional child (m.hint ? small : null) used to land in the DOM as
    // the literal text "null" under every metric that carried no hint
    if (c === null || c === undefined || c === false) continue;
    node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return node;
};

export const now = () => performance.now();
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const nextFrame = () => new Promise((r) => requestAnimationFrame(r));

export function shuffled(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function mean(xs) { return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null; }
export function sd(xs) {
  if (xs.length < 2) return null;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1));
}
export function ms(x) { return x === null || x === undefined ? "—" : Math.round(x) + " ms"; }

/* d' with log-linear correction (Hautus 1995) */
export function dprime(hits, nSignals, fa, nNoise) {
  const z = (p) => {
    const a = [1.24818979, -0.68185363, 2.67823845, 3.2, 1];
    const b = [3.08025124, 2.34224655, 1.73897488, 1];
    const pl = p <= 0 ? 1e-6 : p >= 1 ? 1 - 1e-6 : p;
    const x = pl < 0.5 ? pl : 1 - pl;
    let num = 0, den = 1;
    for (let i = 0; i < 4; i++) { num = (num + a[i]) * x; den = (den + b[i]) * x; }
    const zval = pl < 0.5 ? -(num / den + 0.8) : num / den + 0.8;
    return pl < 0.5 ? -zval : zval;
  };
  const pH = (hits + 0.5) / (nSignals + 1);
  const pF = (fa + 0.5) / (nNoise + 1);
  return z(pH) - z(pF);
}

/* ---------- response capture ---------- */

/* Awaits the first matching keyboard key or a click on one of the given
   buttons. Resolves { key, rt, t } — rt measured from awaitPoint. */
export function awaitChoice({ keys = [], buttons = null, deadline = null, target = null } = {}) {
  const t0 = now();
  return new Promise((resolve) => {
    let done = false;
    const finish = (key) => {
      if (done) return;
      done = true;
      window.removeEventListener("keydown", onKey);
      if (buttons) buttons.forEach((b) => b.removeEventListener("click", onBtn));
      if (timer) clearTimeout(timer);
      resolve({ key, rt: now() - t0 });
    };
    const onKey = (e) => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (keys.includes(k)) { e.preventDefault(); finish(k); }
    };
    const onBtn = (e) => finish(e.currentTarget.dataset.key);
    let timer = deadline ? setTimeout(() => finish(null), deadline) : null;
    window.addEventListener("keydown", onKey);
    if (buttons) buttons.forEach((b) => b.addEventListener("click", onBtn));
  });
}

export function buttonRow(stage, options) {
  const row = el("div", { class: "choice-row", role: "group" });
  const buttons = options.map((o) => {
    const b = el("button", { class: "choice-btn" + (o.mod ? " " + o.mod : ""), type: "button", "data-key": o.key },
      el("span", { class: "choice-label" }, o.label),
      o.hint ? el("kbd", {}, o.hint) : null);
    row.append(b);
    return b;
  });
  stage.append(row);
  return buttons;
}

/* ---------- metrics + results ---------- */

export function rtMetrics(trials, filter = (t) => t.correct && t.rt != null) {
  const rts = trials.filter(filter).map((t) => t.rt);
  return { mean: mean(rts), sd: sd(rts), n: rts.length };
}

export function condRT(trials, cond, filter = (t) => t.correct && t.rt != null) {
  return rtMetrics(trials.filter((t) => t.cond === cond), filter);
}

export function storeHistory(id, record) {
  const key = "nanonetes-battery-" + id;
  const hist = JSON.parse(localStorage.getItem(key) || "[]");
  hist.push({ at: Date.now(), ...record });
  localStorage.setItem(key, JSON.stringify(hist.slice(-20)));
  /* C2 seam: pages that sync results to the API listen for "nn-result".
     Firing it here (once per stored run) keeps the engine free of
     network/auth code. A listener absence is the normal case. */
  try { window.dispatchEvent(new CustomEvent("nn-result", { detail: { instrument: id, record: hist[hist.length - 1] } })); } catch (e) {}
  return hist;
}
export function readHistory(id) {
  return JSON.parse(localStorage.getItem("nanonetes-battery-" + id) || "[]");
}

export function toCSV(rows) {
  if (!rows.length) return "";
  const cols = Object.keys(rows[0]);
  const esc = (v) => {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  return [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
}

/* A module fetch can stall (flaky mobile networks do this) — race it so the
   UI always recovers instead of hanging on a blank brief. */
const importWithTimeout = (url, ms = 8000) =>
  Promise.race([
    import(url),
    new Promise((_, rej) => setTimeout(() => rej(new Error("module load timed out")), ms)),
  ]);

/* ---------- page orchestration ---------- */

const $ = (id) => document.getElementById(id);
const sections = ["choose", "brief", "run", "results"];
/* Show one section, hide the rest.
   The brand stylesheet (nav.js) puts every <section> behind a .reveal
   opacity:0 animation and marks it revealed with .in. Its watcher fires once
   per page, so a section the engine shows LATER — the run stage, the results —
   could keep opacity:0: a blank screen with a live, playable DOM behind it
   (the block itself completed and scored; the user simply saw nothing).
   The engine owns these four sections, so it marks the one it shows as
   revealed itself and never depends on the brand watcher's timing. */
function show(id) {
  for (const s of sections) {
    const node = $(s);
    node.hidden = s !== id;
    if (s === id) node.classList.add("in");
  }
  window.scrollTo({ top: 0, behavior: "instant" });
}

function regionChips(container, regionIds) {
  container.replaceChildren();
  const unique = [...new Set(regionIds)];
  regions().then((idx) => {
    const frag = document.createDocumentFragment();
    const chips = idx.chips || idx;
    for (const rid of unique) {
      const r = chips[rid] || { name: rid, abbrev: rid, area: "", fn: "", href: "/brain/" };
      frag.append(
        el("li", {},
          el("a", {
            class: "region-chip", href: r.href || "/brain/",
            title: (r.area ? r.area + " — " : "") + (r.fn || ""),
          },
            el("strong", {}, r.abbrev || rid), " ", r.name || "")));
    }
    container.replaceChildren(frag);
  });
}

async function renderChooser() {
  const list = $("test-index");
  const frag = document.createDocumentFragment(); // build fully, then swap — immune to render races
  let group = null;
  for (const [id, t] of Object.entries(TESTS)) {
    const meta = (await importWithTimeout(t.mod)).default;
    if (meta.group !== group) {
      group = meta.group;
      const li = el("li", { class: "group-row" }, group);
      li.setAttribute("role", "presentation");
      frag.append(li);
    }
    const hist = readHistory(id);
    const last = hist.length ? hist[hist.length - 1] : null;
    frag.append(
      el("li", {},
        el("a", { class: "test-card", href: `#/` + id },
          el("span", { class: "test-name" }, meta.name),
          el("span", { class: "test-measures" }, meta.measures),
          el("span", { class: "test-meta mono" },
            `≈ ${meta.minutes} min`,
            meta.mode === "scale" ? " · self-report" : " · performance",
            last ? ` · last run ${new Date(last.at).toLocaleDateString()}` : " · first run"))));
  }
  list.replaceChildren(frag);
}

async function renderBrief(id) {
  const meta = (await importWithTimeout(TESTS[id].mod)).default;
  $("brief-title").textContent = meta.name;
  const facts = $("brief-facts");
  facts.replaceChildren(
    el("div", {}, el("dt", {}, "Measures"), el("dd", {}, meta.measures)),
    el("div", {}, el("dt", {}, "Duration"), el("dd", {}, `≈ ${meta.minutes} minutes`)),
    el("div", {}, el("dt", {}, "Mode"), el("dd", {}, meta.mode === "scale" ? "Self-report questionnaire" : "Performance task")),
    el("div", {}, el("dt", {}, "Reference"), el("dd", { html: meta.refsHtml || meta.refs }),),
  );
  const body = $("brief-body");
  body.replaceChildren(...meta.brief.map((p) => el("p", {}, p)));
  if (meta.safety) body.append(el("p", { class: "safety-note" }, meta.safety));
  regionChips($("brief-regions"), meta.regions);
  // a rejection inside a run must never read as "the instrument is broken":
  // it is caught, logged with its stack, and the brief stays up to retry
  $("begin-btn").onclick = () => {
    $("begin-btn").disabled = true;
    runTest(id)
      .catch((err) => {
        console.error("[battery] run failed:", err && err.stack || err);
        show("brief");
      })
      .finally(() => { $("begin-btn").disabled = false; });
  };
  show("brief");
  return meta;
}

async function runTest(id) {
  const meta = (await import(TESTS[id].mod)).default;
  $("run-name").textContent = meta.name;
  show("run");
  const stage = $("stage");
  stage.replaceChildren();
  const setProgress = (txt) => { $("run-progress").textContent = txt; };
  const setFoot = (html) => { $("run-foot").innerHTML = html; };
  let results;
  try {
    results = await meta.mount(stage, { el, wait, now, nextFrame, shuffled, awaitChoice, buttonRow, setProgress, setFoot, ms });
  } catch (err) {
    $("run-foot").textContent = "Something interrupted this run — choose the instrument again.";
    console.error(err);
    return;
  }
  renderResults(id, meta, results);
}

function renderResults(id, meta, results) {
  // An ungated block (e.g. accuracy below the instrument's threshold) shows
  // what happened but earns no score, no history entry, and no delta.
  $("results-title").textContent = results.incomplete ? "Block incomplete" : "Result";

  const grid = $("result-metrics");
  grid.replaceChildren();
  for (const m of results.metrics) {
    grid.append(
      el("div", { class: "metric" + (m.primary && !results.incomplete ? " primary" : "") },
        el("dt", {}, m.label),
        el("dd", {}, m.display ?? String(m.value)),
        m.hint ? el("small", {}, m.hint) : null));
  }

  const note = $("result-note");
  const prev = results.incomplete ? null : readHistory(id).slice(-1)[0];
  const primary = results.metrics.find((m) => m.primary);
  if (results.incomplete) {
    note.textContent = "A scored block needs every trial answered with at least 80% accuracy. This one stays unscored — run it again; quieter hands, same rule.";
  } else if (prev && primary && typeof prev[primary.key] === "number" && typeof primary.value === "number") {
    const delta = primary.value - prev[primary.key];
    const dir = delta === 0 ? "unchanged from" : (delta > 0 ? "+" : "−") + Math.abs(Math.round(delta * 100) / 100) + " vs";
    note.textContent = `One run is a photograph. This is run ${readHistory(id).length + 1}: ${dir} your previous (${new Date(prev.at).toLocaleDateString()}). Repeated sampling is what turns a number into a signal.`;
  } else if (primary) {
    note.textContent = "One run is a photograph. Run it again on another day — the change between runs is the signal.";
  } else {
    note.textContent = "";
  }

  if (!results.incomplete) storeHistory(id, results.metrics.reduce((a, m) => (a[m.key] = m.value, a), {}));

  const table = $("trial-table");
  table.replaceChildren();
  if (results.trials?.length) {
    const cols = Object.keys(results.trials[0]);
    table.append(el("thead", {}, el("tr", {}, cols.map((c) => el("th", { scope: "col" }, c)))));
    const tbody = el("tbody", {});
    for (const t of results.trials) tbody.append(el("tr", {}, cols.map((c) => el("td", {}, t[c] ?? ""))));
    table.append(tbody);
  } else {
    table.replaceChildren(el("caption", {}, "This instrument reports summary metrics only."));
  }
  $("csv-btn").onclick = () => {
    const blob = new Blob([toCSV(results.trials || [])], { type: "text/csv" });
    const a = el("a", { href: URL.createObjectURL(blob), download: `nanonetes-${id}-${new Date().toISOString().slice(0, 10)}.csv` });
    a.click();
    a.remove();
  };
  // "Run again" restarts the block in place. It must NOT also change the hash:
  // that fires the router, whose brief render raced the new run and left the
  // user looking at the brief while the task played invisibly behind it.
  $("again-btn2").onclick = () => { runTest(id); };
  show("results");
}

/* ---------- router ---------- */

async function route(attempt = 0) {
  const hash = location.hash.replace(/^#\/?/, "");
  try {
    if (hash && TESTS[hash]) {
      await renderBrief(hash);
    } else {
      show("choose");
      await renderChooser();
    }
  } catch (err) {
    // A flaky network can fail the lazy module import — retry once, then
    // surface the failure in the chooser instead of a blank page.
    console.warn("route failed:", err);
    if (attempt === 0) {
      await wait(600);
      return route(1);
    }
    show("choose");
    const list = $("test-index");
    list.replaceChildren(
      el("li", { class: "group-row" }, "The battery could not load on this connection — pull to refresh and try again."));
  }
}
/* The orchestrator boots only where its own sections exist: test modules are
   imported for their metadata on data-driven pages (the instruments catalog,
   the landing list), and route() there would reach for #choose and crash the
   page's console. Inert off /battery/, unchanged on it. */
if (document.getElementById("choose")) {
  window.addEventListener("hashchange", route);
  route();
}
