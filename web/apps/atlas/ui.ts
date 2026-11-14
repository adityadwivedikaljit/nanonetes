// web/apps/atlas/ui.ts — THE SELECTION UI (CEO 2026-11-10)
//
// One slim bar at the top centre: a chip per selected region (× removes it),
// and two searchable dropdowns — Regions (the old STRUCTURE tree, now a
// filterable index) and Neural correlates (type a term, see the regions it
// implicates, select them all in one action).
//
// The left panel is INFORMATION now, not navigation: the whole-brain read
// when nothing is selected; the card of record for one region; compact
// expandable rows for several; a term card for a correlate; a circuit card
// for a group. And the cursor card on the brain: name, lobe, one line, plus
// assessors / inhibitors / stimulators one click from /instruments/<slug>/.
//
// This module owns its DOM; the engine (main.ts) owns the data and the
// selection state and calls refresh() after every change.

export interface UIRegion {
  id: string;
  name: string;
  abbr: string;
  side: "L" | "R" | "M";
  kind: string;
  lobe: string;
  /** one line of function, from the atlas document's own `node` field */
  oneliner: string;
}

export interface UICite {
  source: string;
  work: string;
  locator?: string;
}

export interface UIKnowledgeBlock {
  text: string;
  citations: UICite[];
}

export interface UIConnectomeEdge {
  to?: string;
  toName?: string;
  from?: string;
  fromName?: string;
  modality: string;
  tract: string | null;
  direction: string;
  citation: UICite | null;
}

export interface UIKnowledge {
  anatomical: UIKnowledgeBlock | null;
  functional: UIKnowledgeBlock | null;
  connectome?: {
    efferents: UIConnectomeEdge[];
    afferents: UIConnectomeEdge[];
  } | null;
  quantitative?: {
    morphometrics?: Record<string, { value: number; unit: string; sex?: string; n?: number; citation?: UICite }[]>;
    electrophysiology?: { oscillations?: { band: string; bandHz: [number, number]; species?: string; citations?: UICite[] }[] };
    neurochemistry?: { principalTransmitter?: string; modulators?: string[] };
  } | null;
  qualitative?: { kind: string; species?: string; text: string; citations?: UICite[] }[] | null;
  modalities?: { kind: string; effect: string; basis?: string; species?: string; citations?: UICite[] }[] | null;
  partonomy?: { id: string; label: string; abbr: string; relation: string }[];
}

export type UIRole = "assessor" | "inhibitor" | "stimulator";

export interface UINeedle {
  instrument: string;
  role: string;
  tier: string;
  credibility: string;
  observedEffect: string;
  hosted: string | null;
}

export interface UITermRegion {
  id: string;
  w: number;
}

export interface UITerm {
  term: string;
  n: number;
  w: number;
  regions: UITermRegion[];
}

export interface UICorrRegion {
  id: string;
  name: string;
  abbr: string;
  lobe: string;
  kind: string;
  side: string;
  terms: string[];
  instruments: Partial<Record<UIRole, string[]>> | null;
  hasPage: boolean;
}

export interface UICircuit {
  id: string;
  label: string;
  abbr?: string;
  members: string[];
  relation: string;
  cite?: string;
  desc?: string;
}

export interface UICorrelateDoc {
  terms: UITerm[];
  regions: UICorrRegion[];
  circuits: UICircuit[];
}

export interface UIStructure {
  name: string;
  abbr: string;
  category: string;
  pages: string;
}

export interface UICounts {
  regions: number;
  structures: number;
  lobes: number;
  pairs: number;
  instruments: number;
  regionsWithInstruments: number;
}

export interface UIState {
  /** the region ids whose voxels are lit, in selection order */
  selection: string[];
  /** an active neural-correlate term, or null */
  correlate: string | null;
  /** an active circuit id, or null */
  circuit: string | null;
}

export interface UIHost {
  region(id: string): UIRegion | null;
  allRegions(): UIRegion[];
  lobeHex: Record<string, string>;
  lobeLabel: Record<string, string>;
  lobeDesc: Record<string, string>;
  counts(): UICounts;
  /** voxel volume in mm3, or null until the volume index is on disk */
  voxelsOf(id: string): number | null;
  knowledge(id: string): UIKnowledge | null;
  needles(id: string): UINeedle[] | null;
  correlate(): UICorrelateDoc | null;
  circuits(): UICircuit[] | null;
  structures(): UIStructure[] | null;
  hasPage(id: string): boolean;
  state(): UIState;
  /** open a region in the panel and light it (keeps the set) */
  toggle(id: string): void;
  /** the one-region read: select exactly this */
  only(id: string): void;
  selectMany(ids: string[]): void;
  clear(): void;
  correlateTerm(term: string | null): void;
  circuit(id: string | null): void;
  flyTo(id: string): void;
}

export interface UIHandle {
  refresh(): void;
  showHover(rid: string, x: number, y: number): void;
  hideHover(): void;
  moveHover(x: number, y: number): void;
  open(kind: "regions" | "correlates"): void;
  close(): boolean;
  isOpen(): boolean;
  closeHover(): void;
  setQuery(kind: "regions" | "correlates", q: string): void;
}

// ------------------------------------------------------------------ helpers --
function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  cls?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function byId<T extends HTMLElement>(id: string): T | null {
  return document.getElementById(id) as T | null;
}

/** Every element the panel needs is ours and is in the markup; a missing one
    is a build error, and the caller logs it once instead of painting half a
    UI. */
function need<T extends HTMLElement>(id: string): T {
  const n = document.getElementById(id);
  if (!n) throw new Error(`atlas/ui: #${id} missing from the page`);
  return n as T;
}

const LOBE_ORDER = [
  "frontal", "parietal", "temporal", "occipital", "limbic", "insula", "cerebellum", "brainstem",
];

/** "Precentral gyrus (R)" — twins are otherwise indistinguishable in a list */
function sideName(r: { name: string; side: string }): string {
  return r.side === "M" ? r.name : `${r.name} (${r.side})`;
}

const ROLE_LABEL: Record<string, string> = {
  assessor: "Assessors",
  inhibitor: "Inhibitors",
  stimulator: "Stimulators",
};
const NETWORK_RE = /Co-engaged through the (.+?) network of record/;

/** The network-template rows are honest structure, not findings — collapse
    them and let real findings lead (the engine's rule, kept). */
function effectOf(n: UINeedle): { text: string; generic: boolean } {
  const t = (n.observedEffect ?? "").trim();
  const m = t.match(NETWORK_RE);
  if (m) {
    return {
      generic: true,
      text: `Member of the ${m[1]} network — the instrument drives it; no pair-level finding is on record.`,
    };
  }
  return { generic: false, text: t || "No effect note on record for this pair." };
}

function sortNeedles(list: UINeedle[]): UINeedle[] {
  const roleRank = (r: string) => (r === "stimulator" ? 0 : r === "assessor" ? 1 : 2);
  const tierRank = (t: string) => (t === "primary" ? 0 : t === "secondary" ? 1 : t === "tertiary" ? 2 : 3);
  return list.slice().sort((a, b) => {
    const ga = effectOf(a).generic ? 1 : 0;
    const gb = effectOf(b).generic ? 1 : 0;
    return ga - gb || roleRank(a.role) - roleRank(b.role) || tierRank(a.tier) - tierRank(b.tier);
  });
}

function roleCounts(list: UINeedle[]): Record<UIRole, number> {
  const out: Record<UIRole, number> = { assessor: 0, inhibitor: 0, stimulator: 0 };
  for (const n of list) {
    if (n.role === "assessor" || n.role === "inhibitor" || n.role === "stimulator") out[n.role]++;
  }
  return out;
}

function fmtWeight(w: number): string {
  return w >= 0.001 ? w.toFixed(6).replace(/0+$/, "").replace(/\.$/, "") : w.toExponential(1);
}

function fmtInt(n: number): string {
  return n.toLocaleString("en-US");
}

// --------------------------------------------------------------------- UI ----
export function mountUI(ctx: UIHost): UIHandle {
  const bar = need<HTMLElement>("selbar");
  const summary = need<HTMLElement>("selSummary");
  const chips = need<HTMLElement>("chips");
  const clearBtn = need<HTMLButtonElement>("selClear");
  const regionsBtn = need<HTMLButtonElement>("ddRegionsBtn");
  const corrBtn = need<HTMLButtonElement>("ddCorrBtn");
  const ddRegions = need<HTMLElement>("ddRegions");
  const ddCorr = need<HTMLElement>("ddCorr");
  const regionsQ = need<HTMLInputElement>("ddRegionsQ");
  const corrQ = need<HTMLInputElement>("ddCorrQ");
  const lobesEl = need<HTMLElement>("ddLobes");
  const regionsList = need<HTMLElement>("ddRegionsList");
  const corrTerms = need<HTMLElement>("ddCorrTerms");
  const corrRegions = need<HTMLElement>("ddCorrRegions");
  const paneTitle = need<HTMLElement>("paneTitle");
  const panelIntro = need<HTMLElement>("panelIntro");
  const panelInfo = need<HTMLElement>("info");
  const panelMulti = need<HTMLElement>("panelMulti");
  const panelCorr = need<HTMLElement>("panelCorr");
  const panelCircuit = need<HTMLElement>("panelCircuit");
  const infoAbbr = need<HTMLElement>("infoAbbr");
  const infoSide = need<HTMLElement>("infoSide");
  const infoLobe = need<HTMLElement>("infoLobe");
  const infoName = need<HTMLElement>("infoName");
  const infoCat = need<HTMLElement>("infoCat");
  const infoPages = need<HTMLElement>("infoPages");
  const infoDesc = need<HTMLElement>("infoDesc");
  const knAnat = need<HTMLElement>("knAnat");
  const knFunc = need<HTMLElement>("knFunc");
  const knCites = need<HTMLElement>("knCites");
  const instHost = need<HTMLElement>("infoInstruments");
  const infoPage = need<HTMLAnchorElement>("infoPage");
  const hovercard = need<HTMLElement>("hovercard");
  const lobeKey = need<HTMLElement>("lobeKey");
  const piCounts = need<HTMLElement>("piCounts");
  const idxCount = byId<HTMLElement>("idxCount");
  const indexTree = byId<HTMLElement>("indexTree");

  /** which panel view is showing, derived from the engine's state */
  type View = "intro" | "region" | "multi" | "correlate" | "circuit";
  const expanded = new Set<string>();
  /** role filter per instrument host, keyed by a stable string */
  const roleFilter = new Map<string, UIRole | null>();
  const showAll = new Set<string>();
  let openKind: "regions" | "correlates" | null = null;
  let regionsBuilt = false;
  let circuitsBuiltCount = 0;
  let lobeFilter: string | null = null;
  let regionRowMap = new Map<string, HTMLElement>();
  let circuitRowMap = new Map<string, HTMLElement>();
  let kbIndex = -1;

  // ---------------------------------------------------------------- bar ----
  function renderBar(): void {
    const st = ctx.state();
    const sel = st.selection;
    const corr = st.correlate ? ctx.correlate()?.terms.find((t) => t.term === st.correlate) : null;
    const circuit = st.circuit ? ctx.circuits()?.find((c) => c.id === st.circuit) : null;

    chips.replaceChildren();
    if (st.correlate) {
      const chip = el("button", "chip-btn term");
      chip.type = "button";
      chip.setAttribute("aria-label", `Remove correlate ${st.correlate} from the brain`);
      const dot = el("span", "dot");
      dot.style.background = ctx.lobeHex.frontal ?? "#8fb2d9";
      const nm = el("span", "nm", st.correlate);
      const cnt = el("span", "x", `${corr ? corr.regions.length : sel.length} areas · ×`);
      chip.append(dot, nm, cnt);
      chip.addEventListener("click", () => ctx.correlateTerm(null));
      chips.append(chip);
      summary.textContent = "Correlate";
    } else if (st.circuit && circuit) {
      const chip = el("button", "chip-btn term");
      chip.type = "button";
      chip.setAttribute("aria-label", `Remove circuit ${circuit.label}`);
      const dot = el("span", "dot");
      dot.style.background = "#8fb2d9";
      const nm = el("span", "nm", circuit.label);
      const cnt = el("span", "x", `${circuit.members.length} members · ×`);
      chip.append(dot, nm, cnt);
      chip.addEventListener("click", () => ctx.circuit(null));
      chips.append(chip);
      summary.textContent = "Circuit";
    } else if (sel.length) {
      for (const rid of sel) {
        const r = ctx.region(rid);
        if (!r) continue;
        const chip = el("button", "chip-btn");
        chip.type = "button";
        chip.setAttribute("aria-pressed", "true");
        chip.setAttribute("aria-label", `Remove ${r.name}${r.side !== "M" ? ` (${r.side})` : ""} from the brain`);
        const dot = el("span", "dot");
        dot.style.background = ctx.lobeHex[r.lobe] ?? "#9aa3ad";
        const abbr = el("span", "ab", r.abbr);
        const x = el("span", "x", "✕");
        // Chips stay compact (dot + abbr + ×); the full name lives in the row
        // below and in the tooltip so the bar never overflows the stage.
        chip.title = `${r.name}${r.side !== "M" ? ` (${r.side})` : ""} — ${r.lobe} lobe`;
        chip.append(dot, abbr, x);
        chip.addEventListener("click", () => ctx.toggle(rid));
        chips.append(chip);
      }
      summary.textContent = sel.length === 1 ? "1 region" : `${sel.length} regions`;
    } else {
      summary.textContent = "The whole brain";
    }
    clearBtn.hidden = sel.length === 0 && !st.correlate && !st.circuit;
  }

  // ------------------------------------------------------------- panel ----
  function showView(next: View): void {
    panelIntro.hidden = next !== "intro";
    panelInfo.hidden = next !== "region";
    panelMulti.hidden = next !== "multi";
    panelCorr.hidden = next !== "correlate";
    panelCircuit.hidden = next !== "circuit";
    paneTitle.classList.toggle("mode-region", next === "region" || next === "multi");
  }

  function renderIntro(): void {
    const c = ctx.counts();
    piCounts.replaceChildren();
    const cells: [number | string, string][] = [
      [c.regions, "regions in 3D"],
      [c.structures, "atlas structures"],
      [c.pairs, "instrument × region pairs"],
      [c.instruments, "hosted instruments"],
    ];
    for (const [v, lab] of cells) {
      const box = el("div", "pc");
      box.append(el("b", "", typeof v === "number" ? fmtInt(v) : v), el("span", "", lab));
      piCounts.append(box);
    }
    if (lobeKey && !lobeKey.childElementCount) {
      for (const key of LOBE_ORDER) {
        const hex = ctx.lobeHex[key];
        if (!hex) continue;
        const item = el("span", "lk");
        const dot = el("i");
        dot.style.background = hex;
        item.append(dot, document.createTextNode(ctx.lobeLabel[key] ?? key));
        item.title = ctx.lobeDesc[key] ?? "";
        lobeKey.append(item);
      }
    }
  }

  function renderRegionCard(rid: string): void {
    const r = ctx.region(rid);
    if (!r) return;
    infoAbbr.textContent = r.abbr;
    infoSide.textContent = r.side === "M" ? "midline" : `${r.side} hemisphere`;
    infoLobe.textContent = ctx.lobeLabel[r.lobe] ?? r.lobe;
    infoLobe.style.background = `${ctx.lobeHex[r.lobe] ?? "#666"}55`;
    infoName.textContent = r.name;
    infoCat.textContent = `atlas category: ${r.lobe ? `${ctx.lobeLabel[r.lobe] ?? r.lobe} lobe` : "mixed"}${
      r.kind === "area" ? " (cytoarchitectonic area)" : r.kind === "sulcus" ? " (sulcus)" : ""
    }`;
    const vox = ctx.voxelsOf(rid);
    infoPages.textContent = `Atlas of the Human Brain (4th ed.)${vox ? ` · ${fmtInt(vox)} mm³ of tissue` : ""}`;
    const k = ctx.knowledge(rid);
    if (k?.anatomical) {
      knAnat.textContent = k.anatomical.text;
      knCites.replaceChildren();
      for (const c of k.anatomical.citations.slice(0, 2)) {
        knCites.append(el("span", "cite", `${c.source}${c.locator ? ` · ${c.locator}` : ""}`));
      }
      (knAnat.parentElement as HTMLElement).hidden = false;
    } else {
      knAnat.textContent = r.oneliner || "No anatomical note on record for this region yet.";
      knCites.replaceChildren();
      (knAnat.parentElement as HTMLElement).hidden = false;
    }
    if (k?.functional) {
      knFunc.textContent = k.functional.text;
      (knFunc.parentElement as HTMLElement).hidden = false;
      for (const c of k.functional.citations.slice(0, 2)) {
        knCites.append(el("span", "cite", `${c.source}${c.locator ? ` · ${c.locator}` : ""}`));
      }
    } else {
      knFunc.textContent = r.oneliner || "";
      (knFunc.parentElement as HTMLElement).hidden = !r.oneliner;
    }
    infoDesc.textContent = "";
    infoDesc.hidden = true;

    // ── Partonomy (dlPFC, vlPFC, vmPFC, dmPFC, OFC, TPJ, DMN, CEN, Salience…) + Connectome + Neurochemistry/Oscillations ──
    let extraBox = document.getElementById("infoScientific");
    if (!extraBox) {
      extraBox = el("div", "info-scientific");
      extraBox.id = "infoScientific";
      instHost.before(extraBox);
    }
    extraBox.replaceChildren();
    if (k?.partonomy && k.partonomy.length) {
      const pWrap = el("div", "sci-block");
      pWrap.append(el("label", "", "Functional territories & networks"));
      const chipsRow = el("div", "sci-chips");
      for (const p of k.partonomy) {
        const b = el("button", "sci-chip");
        b.type = "button";
        b.title = `${p.label} (${p.relation}) — click to view territory in 3D`;
        b.append(el("strong", "", p.abbr), document.createTextNode(` ${p.label.replace(/\s*\([^)]*\)\s*$/, "")}`));
        b.addEventListener("click", () => ctx.circuit(p.id));
        chipsRow.append(b);
      }
      pWrap.append(chipsRow);
      extraBox.append(pWrap);
    }
    if (k?.connectome && (k.connectome.efferents.length || k.connectome.afferents.length)) {
      const cWrap = el("div", "sci-block");
      cWrap.append(el("label", "", `Connectome & white-matter tracts (${k.connectome.efferents.length} out · ${k.connectome.afferents.length} in)`));
      const ul = el("div", "sci-edges");
      const edges = [
        ...k.connectome.efferents.slice(0, 5).map((e) => ({ dir: "→", id: e.to ?? "", nm: e.toName ?? e.to ?? "", tract: e.tract, mod: e.modality })),
        ...k.connectome.afferents.slice(0, 4).map((e) => ({ dir: "←", id: e.from ?? "", nm: e.fromName ?? e.from ?? "", tract: e.tract, mod: e.modality })),
      ];
      for (const e of edges) {
        const row = el("button", "sci-edge");
        row.type = "button";
        row.append(
          el("span", "dir", e.dir),
          el("span", "nm", e.nm),
          e.tract ? el("span", "tract", e.tract) : el("span", "tract", e.mod),
        );
        if (e.id && ctx.region(e.id)) {
          row.addEventListener("click", () => ctx.only(e.id));
        }
        ul.append(row);
      }
      cWrap.append(ul);
      extraBox.append(cWrap);
    }
    if (vox || k?.quantitative || (k?.qualitative && k.qualitative.length) || (k?.modalities && k.modalities.length)) {
      const qWrap = el("div", "sci-block");
      qWrap.append(el("label", "", "Quantitative morphometrics, neurochemistry & modalities"));
      const lines = el("div", "sci-notes");
      if (vox) {
        lines.append(
          el(
            "p",
            "sci-line",
            `1 mm³ Atlas Volume: ${fmtInt(vox)} mm³ (${(vox / 1000).toFixed(2)} cm³) · Destrieux a2009s + ASEG`,
          ),
        );
      }
      const nc = k?.quantitative?.neurochemistry;
      if (nc?.principalTransmitter) {
        lines.append(el("p", "sci-line", `Principal transmitter: ${nc.principalTransmitter}`));
      }
      if (nc?.modulators?.length) {
        for (const m of nc.modulators.slice(0, 2)) {
          lines.append(el("p", "sci-line", `Neuromodulator: ${m}`));
        }
      }
      const osc = k?.quantitative?.electrophysiology?.oscillations;
      if (osc?.length) {
        const bands = osc.map((o) => `${o.band} (${o.bandHz[0]}–${o.bandHz[1]} Hz)`).join(" · ");
        lines.append(el("p", "sci-line", `Oscillations: ${bands}`));
      }
      const morph = k?.quantitative?.morphometrics;
      if (morph) {
        for (const [mkey, arr] of Object.entries(morph)) {
          if (arr?.length) {
            const first = arr[0]!;
            lines.append(el("p", "sci-line", `${mkey}: ${first.value} ${first.unit}`));
          }
        }
      }
      if (k?.qualitative?.length) {
        for (const q of k.qualitative.slice(0, 2)) {
          lines.append(el("p", "sci-line", q.text));
        }
      }
      if (k?.modalities?.length) {
        const modNames = k.modalities.map((m) => `${m.kind} (${m.effect})`).join(" · ");
        lines.append(el("p", "sci-line", `Modalities: ${modNames}`));
      }
      if (lines.childElementCount) {
        qWrap.append(lines);
        extraBox.append(qWrap);
      }
    }

    renderInstruments(instHost, ctx.needles(rid), `region:${rid}`);
    const has = ctx.hasPage(rid);
    infoPage.hidden = !has;
    if (has) {
      infoPage.href = `/regions/${rid}/`;
      infoPage.textContent = "Open region page ↗";
    }
  }

  // ----------------------------------------------- the instrument block ----
  function renderInstruments(host: HTMLElement, list: UINeedle[] | null, key: string): void {
    host.replaceChildren();
    const head = el("label", "", "Instruments that touch this part");
    host.append(head);
    if (list === null) {
      host.append(el("p", "inst-empty", "Loading the instrument matrix…"));
      return;
    }
    if (!list.length) {
      host.append(el(
        "p",
        "inst-empty",
        "No graded instrument touches this part yet — the matrix records it as open.",
      ));
      return;
    }
    const counts = roleCounts(list);
    const bar = el("div", "role-bar");
    const active = roleFilter.get(key) ?? null;
    const all = el("button", "role-tab");
    all.type = "button";
    all.append(document.createTextNode("All"), el("b", "", String(list.length)));
    all.classList.toggle("on", active === null);
    all.addEventListener("click", () => {
      roleFilter.set(key, null);
      renderInstruments(host, list, key);
    });
    bar.append(all);
    for (const role of ["assessor", "inhibitor", "stimulator"] as UIRole[]) {
      if (!counts[role]) continue;
      const b = el("button", `role-tab ${role}`);
      b.type = "button";
      b.append(document.createTextNode(ROLE_LABEL[role] ?? role), el("b", "", String(counts[role])));
      b.classList.toggle("on", active === role);
      b.addEventListener("click", () => {
        roleFilter.set(key, active === role ? null : role);
        renderInstruments(host, list, key);
      });
      bar.append(b);
    }
    host.append(bar);

    const filtered = sortNeedles(active ? list.filter((n) => n.role === active) : list);
    const ul = el("ul", "inst-list");
    const limit = showAll.has(key) ? filtered.length : 4;
    for (const n of filtered.slice(0, limit)) ul.append(renderNeedle(n));
    if (filtered.length > limit) {
      const li = el("li", "inst more");
      const btn = el("button", "", `Show all ${filtered.length} instruments ↓`);
      btn.type = "button";
      btn.addEventListener("click", () => {
        showAll.add(key);
        renderInstruments(host, list, key);
      });
      li.append(btn);
      ul.append(li);
    }
    host.append(ul);
  }

  function renderNeedle(n: UINeedle): HTMLElement {
    const li = el("li", `inst ${n.role} ${n.tier}`);
    const head = el("div", "inst-head");
    if (n.hosted) {
      const a = el("a", "inst-name", n.instrument);
      a.href = `/instruments/${n.hosted}/`;
      head.append(a);
      const run = el("a", "inst-run", "run ↗");
      run.href = `/instruments/run/#${n.hosted}`;
      run.title = "run this instrument";
      head.append(el("span", `inst-chip ${n.role}`, n.role), el("span", "inst-meta", `${n.tier} · ${n.credibility}`), run);
    } else {
      head.append(el("span", "inst-name", n.instrument), el("span", `inst-chip ${n.role}`, n.role), el("span", "inst-meta", `${n.tier} · ${n.credibility}`));
    }
    const eff = effectOf(n);
    li.append(head, el("p", `inst-fx${eff.generic ? " generic" : ""}`, eff.text));
    return li;
  }

  // --------------------------------------------------- multi-region rows ----
  function renderMulti(ids: string[]): void {
    const rows = byId<HTMLElement>("pmRows");
    const title = byId<HTMLElement>("pmTitle");
    const sub = byId<HTMLElement>("pmSub");
    if (!rows || !title || !sub) return;
    title.textContent = `${ids.length} regions, side by side`;
    sub.textContent = "Each row expands to the full read · scroll the panel";
    rows.replaceChildren();
    for (const rid of ids) {
      const r = ctx.region(rid);
      if (!r) continue;
      const row = el("div", "pm-row");
      row.dataset.rid = rid;
      const top = el("div", "pm-top");
      const dot = el("span", "dot");
      dot.style.background = ctx.lobeHex[r.lobe] ?? "#9aa3ad";
      const abbr = el("span", "a", r.abbr);
      const nm = el("span", "n", r.name);
      const lob = el("span", "l", r.side === "M" ? (ctx.lobeLabel[r.lobe] ?? r.lobe) : `${r.side} · ${ctx.lobeLabel[r.lobe] ?? r.lobe}`);
      const x = el("button", "x", "✕");
      x.type = "button";
      x.setAttribute("aria-label", `Remove ${r.name}`);
      x.addEventListener("click", () => ctx.toggle(rid));
      top.append(dot, abbr, nm, lob, x);
      row.append(top);

      const vox = ctx.voxelsOf(rid);
      const needles = ctx.needles(rid);
      const counts = needles ? roleCounts(needles) : null;
      const meta = el("div", "pm-meta");
      if (vox) meta.append(el("span", "", `${fmtInt(vox)} mm³`));
      if (counts) {
        if (counts.assessor) meta.append(el("span", "role-a", `assessors ${counts.assessor}`));
        if (counts.inhibitor) meta.append(el("span", "role-i", `inhibitors ${counts.inhibitor}`));
        if (counts.stimulator) meta.append(el("span", "role-s", `stimulators ${counts.stimulator}`));
      }
      const fn = el("p", "pm-line", r.oneliner || "");
      fn.hidden = !r.oneliner;
      row.append(fn, meta);

      const act = el("div", "pm-act");
      const expand = el("button", "", expanded.has(rid) ? "Collapse −" : "Expand +");
      expand.type = "button";
      const full = el("div", "pm-full");
      full.hidden = !expanded.has(rid);
      if (expanded.has(rid)) buildFullRead(full, r, needles);
      expand.addEventListener("click", () => {
        if (expanded.has(rid)) {
          expanded.delete(rid);
          expand.textContent = "Expand +";
          full.hidden = true;
        } else {
          expanded.add(rid);
          expand.textContent = "Collapse −";
          buildFullRead(full, r, ctx.needles(rid));
          full.hidden = false;
        }
      });
      act.append(expand);
      if (ctx.hasPage(rid)) {
        const page = el("a", "", "Open page ↗");
        page.href = `/regions/${rid}/`;
        act.append(page);
      }
      const fly = el("button", "", "Fly to");
      fly.type = "button";
      fly.addEventListener("click", () => ctx.flyTo(rid));
      act.append(fly);
      row.append(act, full);
      rows.append(row);
    }
  }

  function buildFullRead(host: HTMLElement, r: UIRegion, needles: UINeedle[] | null): void {
    host.replaceChildren();
    const k = ctx.knowledge(r.id);
    if (k?.anatomical) {
      const box = el("div", "kn");
      box.append(el("label", "", "Anatomy"), el("p", "", k.anatomical.text));
      host.append(box);
    }
    if (k?.functional) {
      const box = el("div", "kn");
      box.append(el("label", "", "Function"), el("p", "", k.functional.text));
      host.append(box);
    }
    if (!k) host.append(el("p", "pm-line", r.oneliner));
    const inst = el("div", "kn inst-block");
    host.append(inst);
    renderInstruments(inst, needles, `region:${r.id}`);
  }

  // ------------------------------------------------------ correlate card ----
  function renderCorrelate(term: string): void {
    const doc = ctx.correlate();
    panelCorr.replaceChildren();
    if (!doc) {
      panelCorr.append(el("p", "pc-prov", "Loading the correlate index…"));
      return;
    }
    const t = doc.terms.find((x) => x.term === term) ?? null;
    if (!t) {
      panelCorr.append(el("p", "pc-prov", `No term "${term}" in the correlate index.`));
      return;
    }
    const head = el("div", "pc-head");
    const x = el("button", "x", "Clear ✕");
    x.type = "button";
    x.setAttribute("aria-label", "Clear the correlate");
    x.addEventListener("click", () => ctx.correlateTerm(null));
    head.append(x);
    panelCorr.append(head, el("h2", "pc-h", t.term));
    panelCorr.append(el(
      "div",
      "pc-meta",
      `${fmtInt(t.n)} regions implicated · term weight ${fmtWeight(t.w)} · Neurosynth v7 decode`,
    ));
    panelCorr.append(el(
      "p",
      "pc-prov",
      "Every region carries a graded association weight for this term in the NeuroSynth v7 corpus of record: the mean tf-idf of studies reporting an activation peak within 10 mm of the region's MNI coordinate. The weights rank the regions — they are not a threshold, and a low weight is not an absence of function.",
    ));

    panelCorr.append(el("div", "pc-sub", "Regions, ranked by association"));
    const rows = el("div", "pc-rows");
    const sel = new Set(ctx.state().selection);
    for (const rr of t.regions) {
      const r = ctx.region(rr.id);
      if (!r) continue;
      const row = el("button", `pc-row${sel.has(rr.id) ? " on" : ""}`);
      row.type = "button";
      row.dataset.rid = rr.id;
      row.title = `${r.name} — select or deselect`;
      const dot = el("span", "dot");
      dot.style.background = ctx.lobeHex[r.lobe] ?? "#9aa3ad";
      row.append(dot, el("span", "a", r.abbr), el("span", "n", r.name), el("span", "w", fmtWeight(rr.w)), el("span", "tick", "✓"));
      row.addEventListener("click", () => ctx.toggle(rr.id));
      rows.append(row);
    }
    panelCorr.append(rows);

    // instruments on this ground = every pair recorded on an implicated region
    const agg = new Map<string, { roles: Set<string>; count: number; hosted: string | null }>();
    let anyNull = false;
    for (const rr of t.regions) {
      const needles = ctx.needles(rr.id);
      if (needles === null) {
        anyNull = true;
        continue;
      }
      for (const n of needles) {
        const cur = agg.get(n.instrument) ?? { roles: new Set<string>(), count: 0, hosted: n.hosted };
        cur.roles.add(n.role);
        cur.count++;
        if (!cur.hosted) cur.hosted = n.hosted;
        agg.set(n.instrument, cur);
      }
    }
    panelCorr.append(el("div", "pc-sub", "Instruments on this ground"));
    if (!agg.size) {
      panelCorr.append(el("p", "pc-prov", anyNull ? "Loading the instrument matrix…" : "No instrument pair is recorded on these regions."));
      return;
    }
    const ul = el("ul", "inst-list");
    const ranked = [...agg.entries()].sort((a, b) => b[1].count - a[1].count).slice(0, 8);
    for (const [name, meta] of ranked) {
      const li = el("li", "inst");
      const headEl = el("div", "inst-head");
      if (meta.hosted) {
        const a = el("a", "inst-name", name);
        a.href = `/instruments/${meta.hosted}/`;
        headEl.append(a);
      } else {
        headEl.append(el("span", "inst-name", name));
      }
      for (const role of meta.roles) headEl.append(el("span", `inst-chip ${role}`, role));
      headEl.append(el("span", "inst-meta", `${meta.count} pair${meta.count === 1 ? "" : "s"} on this ground`));
      li.append(headEl);
      ul.append(li);
    }
    panelCorr.append(ul);
  }

  // -------------------------------------------------------- circuit card ----
  function renderCircuit(id: string): void {
    panelCircuit.replaceChildren();
    const c = ctx.circuits()?.find((x) => x.id === id);
    if (!c) {
      panelCircuit.append(el("p", "pc-prov", "Loading the circuit index…"));
      return;
    }
    const head = el("div", "pc-head");
    const badge = el("span", "abbr", c.abbr ?? c.id.toUpperCase());
    const relBadge = el("span", "side", c.relation === "system" ? "cognitive network" : c.relation === "functional" ? "functional territory" : "anatomical division");
    const x = el("button", "x", "Clear ✕");
    x.type = "button";
    x.setAttribute("aria-label", "Clear the circuit");
    x.addEventListener("click", () => ctx.circuit(null));
    head.append(badge, relBadge, x);
    panelCircuit.append(head, el("h2", "pc-h", c.label));
    let totalVox = 0;
    for (const rid of c.members) {
      const v = ctx.voxelsOf(rid);
      if (v) totalVox += v;
    }
    panelCircuit.append(el(
      "div",
      "pc-meta",
      `${c.members.length} constituent 3D region${c.members.length === 1 ? "" : "s"}${totalVox ? ` · ${fmtInt(totalVox)} mm³ combined tissue` : ""}${c.cite ? ` · ${c.cite}` : ""}`,
    ));
    if (c.desc) {
      panelCircuit.append(el("p", "pc-prov", c.desc));
    }
    const pageLink = el("a", "page-link", "Open territory page ↗") as HTMLAnchorElement;
    pageLink.href = `/regions/${c.id}/`;
    pageLink.style.marginBottom = "10px";
    panelCircuit.append(pageLink);
    panelCircuit.append(el("div", "pc-sub", `Constituent 3D regions (${c.members.length})`));
    const rows = el("div", "pc-rows");
    const sel = new Set(ctx.state().selection);
    for (const rid of c.members) {
      const r = ctx.region(rid);
      if (!r) {
        rows.append(el("div", "pc-row", rid));
        continue;
      }
      const row = el("button", `pc-row${sel.has(rid) ? " on" : ""}`);
      row.type = "button";
      row.dataset.rid = rid;
      const dot = el("span", "dot");
      dot.style.background = ctx.lobeHex[r.lobe] ?? "#9aa3ad";
      const vox = ctx.voxelsOf(rid);
      row.append(
        dot,
        el("span", "a", r.abbr),
        el("span", "n", `${sideName(r)}${vox ? ` · ${fmtInt(vox)} mm³` : ""}`),
        el("span", "tick", "✓"),
      );
      row.addEventListener("click", () => ctx.only(rid));
      rows.append(row);
    }
    panelCircuit.append(rows);
    const allNeedles: UINeedle[] = [];
    const seenNeedle = new Set<string>();
    for (const rid of c.members) {
      for (const n of ctx.needles(rid) ?? []) {
        const k = `${n.instrument}|${n.role}|${n.observedEffect}`;
        if (seenNeedle.has(k)) continue;
        seenNeedle.add(k);
        allNeedles.push(n);
      }
    }
    const instBox = el("div", "instruments");
    renderInstruments(instBox, allNeedles, `circuit:${c.id}`);
    panelCircuit.append(instBox);
  }

  /** A structure row from the complete atlas index that has no 3D join: the
      card of record still opens, honestly labelled as an index entry. */
  function showStructureCard(s: UIStructure): void {
    showView("region");
    paneTitle.textContent = "Atlas index";
    infoAbbr.textContent = s.abbr;
    infoSide.textContent = "atlas index";
    infoLobe.textContent = "";
    infoLobe.style.background = "transparent";
    infoName.textContent = s.name;
    infoCat.textContent = `atlas category: ${s.category}`;
    infoPages.textContent = s.pages ? `Atlas of the Human Brain (4th ed.) — pp. ${s.pages}` : "";
    knAnat.textContent = `Listed in the Atlas of the Human Brain (4th ed.) under “${s.category}”. This structure is named on the atlas plates; the build has no separate 3D volume for it yet, so there is nothing to light on the stage.`;
    knFunc.textContent = "";
    (knFunc.parentElement as HTMLElement).hidden = true;
    knCites.replaceChildren();
    instHost.replaceChildren();
    infoDesc.hidden = true;
    infoPage.hidden = true;
    infoPage.removeAttribute("href");
  }

  // ------------------------------------------------------------ refresh ----
  function refresh(): void {
    const st = ctx.state();
    renderBar();
    if (st.correlate) {
      showView("correlate");
      renderCorrelate(st.correlate);
      paneTitle.textContent = "Neural correlate";
    } else if (st.circuit) {
      showView("circuit");
      renderCircuit(st.circuit);
      paneTitle.textContent = "Circuit";
    } else if (st.selection.length === 0) {
      showView("intro");
      paneTitle.textContent = "The brain, whole";
      renderIntro();
    } else if (st.selection.length === 1) {
      showView("region");
      paneTitle.textContent = "Region of record";
      renderRegionCard(st.selection[0] as string);
    } else {
      showView("multi");
      paneTitle.textContent = "Selected regions";
      renderMulti(st.selection);
    }
    refreshRegionTicks();
    renderCorrPanel();
    renderRegionsList();
  }

  // ------------------------------------------------------- regions list ----
  function curatedTerritories(): UICircuit[] {
    const list = ctx.circuits() ?? [];
    return list.filter((c) =>
      !c.id.startsWith("lobe-") &&
      (c.relation === "functional" ||
        c.relation === "system" ||
        ["pfc", "ifg", "ipl", "cingulate", "basal-ganglia", "striatum", "diencephalon-endocrine"].includes(c.id))
    );
  }

  function buildRegionsList(): void {
    const terrs = curatedTerritories();
    if (regionsBuilt && terrs.length === circuitsBuiltCount) return;
    regionsBuilt = true;
    circuitsBuiltCount = terrs.length;
    regionRowMap = new Map();
    circuitRowMap = new Map();
    const groups = new Map<string, UIRegion[]>();
    for (const key of LOBE_ORDER) groups.set(key, []);
    // regions come from the engine's own document, in its own order
    for (const r of regionIndex()) {
      const g = groups.get(r.lobe) ?? groups.get("frontal");
      g?.push(r);
    }
    regionsList.replaceChildren();
    if (terrs.length) {
      const th = el("div", "dd-group", `Functional territories & networks · ${terrs.length}`);
      th.dataset.lobe = "territories";
      regionsList.append(th);
      for (const c of terrs) {
        const row = el("div", "dd-row dd-territory");
        row.dataset.cid = c.id;
        row.dataset.lobe = "territories";
        row.setAttribute("role", "option");
        row.setAttribute("tabindex", "0");
        const ab = c.abbr ?? c.id.toUpperCase();
        row.setAttribute("aria-label", `${c.label}, ${c.relation}, ${c.members.length} regions`);
        const dot = el("span", "dot");
        dot.style.background = c.relation === "system" ? "#9ad4b0" : "#8fb2d9";
        const a = el("span", "a", ab);
        const n = el("span", "n", c.label.replace(/\s*\([^)]*\)\s*$/, ""));
        const l = el("span", "l", `${c.members.length} reg`);
        const tick = el("span", "tick", "✓");
        row.append(dot, a, n, l, tick);
        const trigger = () => {
          const cur = ctx.state().circuit;
          ctx.circuit(cur === c.id ? null : c.id);
        };
        row.addEventListener("click", trigger);
        row.addEventListener("keydown", (ev: KeyboardEvent) => {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            trigger();
          }
        });
        regionsList.append(row);
        circuitRowMap.set(c.id, row);
      }
    }
    for (const key of LOBE_ORDER) {
      const items = groups.get(key) ?? [];
      if (!items.length) continue;
      const h = el("div", "dd-group", `${ctx.lobeLabel[key] ?? key} · ${items.length}`);
      h.dataset.lobe = key;
      regionsList.append(h);
      for (const r of items) {
        const row = el("div", "dd-row");
        row.dataset.rid = r.id;
        row.dataset.lobe = key;
        row.setAttribute("role", "option");
        row.setAttribute("tabindex", "0");
        row.setAttribute("aria-label", `${r.name}${r.side !== "M" ? `, ${r.side} hemisphere` : ""}, ${ctx.lobeLabel[key] ?? key}`);
        const dot = el("span", "dot");
        dot.style.background = ctx.lobeHex[key] ?? "#9aa3ad";
        const a = el("span", "a", r.abbr);
        const n = el("span", "n", r.name);
        const l = el("span", "l", r.side === "M" ? "" : r.side);
        const tick = el("span", "tick", "✓");
        row.append(dot, a, n, l, tick);
        row.addEventListener("click", () => {
          ctx.toggle(r.id);
        });
        row.addEventListener("keydown", (ev: KeyboardEvent) => {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            ctx.toggle(r.id);
          }
        });
        regionsList.append(row);
        regionRowMap.set(r.id, row);
      }
    }
    // lobe filter chips
    const all = el("button", "dd-lobe on");
    all.type = "button";
    all.dataset.lobe = "";
    all.append(document.createTextNode("All"), el("b", "", String(regionIndex().length)));
    all.addEventListener("click", () => {
      lobeFilter = null;
      regionsQ.value = "";
      renderRegionsList();
    });
    lobesEl.replaceChildren(all);
    if (terrs.length) {
      const tb = el("button", "dd-lobe");
      tb.type = "button";
      tb.dataset.lobe = "territories";
      const dot = el("i");
      dot.style.background = "#8fb2d9";
      tb.append(dot, document.createTextNode("Territories & Networks"), el("span", "n", String(terrs.length)));
      tb.addEventListener("click", () => {
        lobeFilter = lobeFilter === "territories" ? null : "territories";
        regionsQ.value = "";
        renderRegionsList();
      });
      lobesEl.append(tb);
    }
    for (const key of LOBE_ORDER) {
      const n = regionIndex().filter((r) => r.lobe === key).length;
      if (!n) continue;
      const b = el("button", "dd-lobe");
      b.type = "button";
      b.dataset.lobe = key;
      const dot = el("i");
      dot.style.background = ctx.lobeHex[key] ?? "#9aa3ad";
      b.append(dot, document.createTextNode(ctx.lobeLabel[key] ?? key), el("span", "n", String(n)));
      b.addEventListener("click", () => {
        lobeFilter = lobeFilter === key ? null : key;
        regionsQ.value = "";
        renderRegionsList();
      });
      lobesEl.append(b);
    }
    // the complete atlas index (919 structures) lives here now
    if (indexTree && idxCount) {
      const list = ctx.structures();
      if (list) {
        idxCount.textContent = `· ${list.length} structures`;
        const cats = new Map<string, UIStructure[]>();
        for (const s of list) {
          const arr = cats.get(s.category) ?? [];
          arr.push(s);
          cats.set(s.category, arr);
        }
        indexTree.replaceChildren();
        for (const [cat, items] of [...cats.entries()].sort((a, b) => b[1].length - a[1].length)) {
          const g = el("div", "dd-group", `${cat} · ${items.length}`);
          indexTree.append(g);
          for (const s of items) {
            const row = el("div", "dd-row");
            row.append(el("span", "a", s.abbr), el("span", "n", s.name));
            row.title = s.pages ? `atlas pp. ${s.pages}` : s.category;
            row.addEventListener("click", () => {
              const joined = regionIndex().find((r) => r.abbr === s.abbr);
              if (joined) ctx.only(joined.id);
              else showStructureCard(s);
            });
            indexTree.append(row);
          }
        }
      } else {
        idxCount.textContent = "";
      }
    }
  }

  /** the engine's region list — static for the life of the page */
  function regionIndex(): UIRegion[] {
    return ctx.allRegions();
  }

  function renderRegionsList(): void {
    const terrs = curatedTerritories();
    if (!regionsBuilt || terrs.length !== circuitsBuiltCount) buildRegionsList();
    const q = regionsQ.value.trim().toLowerCase();
    const st = ctx.state();
    const sel = new Set(st.selection);
    let visible = 0;

    // Match functional territories & networks first
    const matchedTerritoryMembers = new Set<string>();
    for (const c of terrs) {
      const row = circuitRowMap.get(c.id);
      if (!row) continue;
      const hay = `${c.id} ${c.abbr ?? ""} ${c.label} ${c.relation} ${c.desc ?? ""}`.toLowerCase();
      const qMatch = !q || hay.includes(q);
      if (q && qMatch) {
        for (const m of c.members) matchedTerritoryMembers.add(m);
      }
      const ok = qMatch && (!lobeFilter || lobeFilter === "territories");
      row.hidden = !ok;
      if (ok) visible++;
      const active = st.circuit === c.id;
      row.classList.toggle("on", active);
      row.setAttribute("aria-selected", active ? "true" : "false");
    }

    for (const row of regionRowMap.values()) {
      const rid = row.dataset.rid ?? "";
      const r = ctx.region(rid);
      if (!r) continue;
      const lobe = row.dataset.lobe ?? "";
      const k = ctx.knowledge(rid);
      const partTags = (k?.partonomy ?? []).map((p) => `${p.id} ${p.abbr} ${p.label}`).join(" ");
      const hay = `${r.name} ${r.abbr} ${r.lobe} ${ctx.lobeLabel[r.lobe] ?? ""} ${partTags}`.toLowerCase();
      const qMatch = !q || hay.includes(q) || matchedTerritoryMembers.has(rid);
      const ok = qMatch && (!lobeFilter || lobe === lobeFilter);
      row.hidden = !ok;
      if (ok) visible++;
      row.classList.toggle("on", sel.has(rid));
      row.setAttribute("aria-selected", sel.has(rid) ? "true" : "false");
    }
    for (const g of regionsList.querySelectorAll<HTMLElement>(".dd-group")) {
      g.hidden = q !== "" || (lobeFilter !== null && g.dataset.lobe !== lobeFilter);
    }
    for (const b of lobesEl.querySelectorAll<HTMLButtonElement>(".dd-lobe")) {
      b.classList.toggle("on", lobeFilter ? b.dataset.lobe === lobeFilter : b.dataset.lobe === "");
    }
    let empty = regionsList.querySelector<HTMLElement>(".dd-empty");
    if (!visible) {
      if (!empty) {
        empty = el("div", "dd-empty");
        regionsList.append(empty);
      }
      empty.hidden = false;
      empty.textContent = q
        ? `No region matches “${regionsQ.value.trim()}”. The complete atlas index is below.`
        : "No region in this lobe.";
      regionsList.append(empty); // keep it last
    } else if (empty) {
      empty.hidden = true;
    }
  }

  function refreshRegionTicks(): void {
    if (!regionsBuilt) return;
    const sel = new Set(ctx.state().selection);
    for (const [rid, row] of regionRowMap) {
      const on = sel.has(rid);
      row.classList.toggle("on", on);
      row.setAttribute("aria-selected", on ? "true" : "false");
    }
    for (const row of corrRegions.querySelectorAll<HTMLElement>(".dd-row")) {
      const rid = row.dataset.rid ?? "";
      const on = sel.has(rid);
      row.classList.toggle("on", on);
      row.setAttribute("aria-selected", on ? "true" : "false");
    }
  }

  // -------------------------------------------------- correlates dropdown ----
  function searchTerms(q: string): UITerm[] {
    const doc = ctx.correlate();
    if (!doc) return [];
    const query = q.trim().toLowerCase();
    if (!query) return doc.terms.slice(0, 14);
    const out: { t: UITerm; e: number; p: number }[] = [];
    for (const t of doc.terms) {
      const lower = t.term.toLowerCase();
      if (!lower.includes(query)) continue;
      out.push({ t, e: lower === query ? 0 : 1, p: lower.startsWith(query) ? 0 : 1 });
    }
    out.sort((a, b) =>
      a.e - b.e || a.p - b.p || b.t.n - a.t.n || b.t.w - a.t.w || a.t.term.localeCompare(b.t.term)
    );
    return out.slice(0, 14).map((x) => x.t);
  }

  function renderCorrTerms(): void {
    corrTerms.replaceChildren();
    const doc = ctx.correlate();
    if (!doc) {
      corrTerms.append(el("div", "dd-empty", "Loading the correlate index — 2,541 terms from the v7 decode…"));
      return;
    }
    const st = ctx.state();
    const list = searchTerms(corrQ.value);
    if (!list.length) {
      corrTerms.append(el("div", "dd-empty", `No term matches “${corrQ.value.trim()}”. Try thinking, memory, reward, fear, language, inhibition, attention.`));
      return;
    }
    for (const t of list) {
      const row = el("div", `dd-term${st.correlate === t.term ? " on" : ""}`);
      row.setAttribute("role", "option");
      row.setAttribute("tabindex", "0");
      row.setAttribute("aria-selected", st.correlate === t.term ? "true" : "false");
      row.append(el("span", "t", t.term), el("span", "n", `${t.n} regions`));
      const act = () => {
        ctx.correlateTerm(t.term);
        corrQ.value = t.term;
        renderCorrTerms();
        renderCorrPanel();
      };
      row.addEventListener("click", act);
      row.addEventListener("keydown", (ev: KeyboardEvent) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          act();
        }
      });
      corrTerms.append(row);
    }
    // the active term's own line, so the state is visible even with a query typed
    if (st.correlate && !list.some((t) => t.term === st.correlate)) {
      const row = el("div", "dd-term on");
      const t = doc.terms.find((x) => x.term === st.correlate);
      row.append(el("span", "t", st.correlate), el("span", "n", `${t ? t.n : ""} regions · active`));
      row.addEventListener("click", () => {
        ctx.correlateTerm(null);
        renderCorrTerms();
        renderCorrPanel();
      });
      corrTerms.prepend(row);
    }
  }

  /** The term the panel is ABOUT: the active correlate, else the best match
      for what is typed. Typing "thinking" must list what it implicates
      immediately — making the user click a row first was a hidden step. */
  function focusedTerm(): { term: UITerm; active: boolean } | null {
    const doc = ctx.correlate();
    if (!doc) return null;
    const active = ctx.state().correlate;
    if (active) {
      const t = doc.terms.find((x) => x.term === active);
      if (t) return { term: t, active: true };
    }
    const q = corrQ.value.trim().toLowerCase();
    if (q.length < 3) return null;
    const exact = doc.terms.find((x) => x.term.toLowerCase() === q);
    if (exact) return { term: exact, active: false };
    const first = searchTerms(corrQ.value)[0];
    return first ? { term: first, active: false } : null;
  }

  function corrRow(rid: string, w: number | null, sel: Set<string>): HTMLElement {
    const r = ctx.region(rid);
    const row = el("div", `dd-row${sel.has(rid) ? " on" : ""}`);
    row.dataset.rid = rid;
    row.setAttribute("role", "option");
    row.setAttribute("tabindex", "0");
    row.setAttribute("aria-selected", sel.has(rid) ? "true" : "false");
    const dot = el("span", "dot");
    dot.style.background = ctx.lobeHex[r?.lobe ?? ""] ?? "#9aa3ad";
    row.append(
      dot,
      el("span", "a", r?.abbr ?? rid),
      el("span", "n", r ? sideName(r) : rid),
      el("span", "w", w === null ? "" : fmtWeight(w)),
      el("span", "tick", "✓"),
    );
    const act = () => ctx.toggle(rid);
    row.addEventListener("click", act);
    row.addEventListener("keydown", (ev: KeyboardEvent) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        act();
      }
    });
    return row;
  }

  function renderCorrPanel(): void {
    corrRegions.replaceChildren();
    const doc = ctx.correlate();
    if (!doc) {
      corrRegions.append(el("div", "dd-empty", "Loading the correlate index..."));
      return;
    }
    const focus = focusedTerm();
    if (!focus) {
      corrRegions.append(el(
        "div",
        "dd-empty",
        "Type a term above. Its implicated regions appear here, ranked by association; selecting the term lights them all.",
      ));
      return;
    }
    const { term: t, active } = focus;
    const sel = new Set(ctx.state().selection);
    const allOn = t.regions.length > 0 && t.regions.every((rr) => sel.has(rr.id));
    const head = el("div", "dd-group", `${t.n} regions implicated · term weight ${fmtWeight(t.w)}`);
    corrRegions.append(head);
    if (!active || !allOn) {
      const bar = el("div", "dd-all");
      const btn = el("button", "dd-all-btn", allOn ? `All ${t.n} regions selected` : `Select all ${t.n} regions`);
      btn.type = "button";
      btn.disabled = allOn;
      btn.addEventListener("click", () => ctx.correlateTerm(t.term));
      bar.append(btn);
      corrRegions.append(bar);
      if (!active) corrRegions.append(el("div", "dd-note", "Selecting the term lights every implicated region in one action; a click on any row takes that one on its own."));
    }
    for (const rr of t.regions) corrRegions.append(corrRow(rr.id, rr.w, sel));
  }

  // -------------------------------------------------------- dropdown open ----
  function syncOpen(): void {
    ddRegions.hidden = openKind !== "regions";
    ddCorr.hidden = openKind !== "correlates";
    regionsBtn.setAttribute("aria-expanded", openKind === "regions" ? "true" : "false");
    corrBtn.setAttribute("aria-expanded", openKind === "correlates" ? "true" : "false");
    if (openKind === "regions") {
      buildRegionsList();
      renderRegionsList();
    } else if (openKind === "correlates") {
      renderCorrTerms();
      renderCorrPanel();
    }
  }

  function open(kind: "regions" | "correlates"): void {
    openKind = openKind === kind ? null : kind;
    syncOpen();
    if (openKind === "regions") regionsQ.focus();
    if (openKind === "correlates") corrQ.focus();
  }

  function close(): boolean {
    if (openKind === null) return false;
    openKind = null;
    syncOpen();
    return true;
  }

  regionsBtn.addEventListener("click", (ev) => {
    ev.stopPropagation();
    open("regions");
  });
  corrBtn.addEventListener("click", (ev) => {
    ev.stopPropagation();
    open("correlates");
  });
  clearBtn.addEventListener("click", () => ctx.clear());
  regionsQ.addEventListener("input", () => renderRegionsList());
  corrQ.addEventListener("input", () => {
    renderCorrTerms();
    renderCorrPanel();
  });

  // keyboard: the search boxes walk their lists
  function keyWalk(ev: KeyboardEvent, rows: HTMLElement[]): void {
    if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
      ev.preventDefault();
      if (!rows.length) return;
      kbIndex = ev.key === "ArrowDown"
        ? Math.min(rows.length - 1, kbIndex + 1)
        : Math.max(0, kbIndex - 1);
      rows.forEach((r, i) => r.classList.toggle("kb", i === kbIndex));
      rows[kbIndex]?.scrollIntoView({ block: "nearest" });
    } else if (ev.key === "Enter" && kbIndex >= 0) {
      ev.preventDefault();
      rows[kbIndex]?.click();
    }
  }
  regionsQ.addEventListener("keydown", (ev: KeyboardEvent) => {
    const rows = [...regionsList.querySelectorAll<HTMLElement>(".dd-row")].filter((r) => !r.hidden);
    keyWalk(ev, rows);
    if (ev.key === "Escape") {
      ev.preventDefault();
      close();
      regionsBtn.focus();
    }
  });
  corrQ.addEventListener("keydown", (ev: KeyboardEvent) => {
    const rows = [...corrTerms.querySelectorAll<HTMLElement>(".dd-term")];
    keyWalk(ev, rows);
    if (ev.key === "Escape") {
      ev.preventDefault();
      close();
      corrBtn.focus();
    }
  });

  // click anywhere else closes the dropdown
  document.addEventListener("pointerdown", (ev) => {
    if (openKind === null) return;
    const t = ev.target as Node | null;
    if (t && (bar.contains(t))) return;
    close();
  });

  // --------------------------------------------------------- the hover card ----
  let hoverRid: string | null = null;
  let hoverX = 0;
  let hoverY = 0;
  let hideTimer = 0;
  let hoverRole: UIRole | null = null;

  function placeHover(): void {
    if (!hovercard || hovercard.hidden) return;
    const w = 272;
    const h = hovercard.offsetHeight || 120;
    let x = hoverX + 18;
    let y = hoverY + 16;
    if (x + w > innerWidth - 8) x = hoverX - w - 18;
    if (y + h > innerHeight - 8) y = Math.max(8, innerHeight - h - 8);
    hovercard.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
  }

  function hoverNeedles(): UINeedle[] {
    return hoverRid ? (ctx.needles(hoverRid) ?? []) : [];
  }

  function drawHover(): void {
    if (!hovercard || !hoverRid) return;
    const r = ctx.region(hoverRid);
    if (!r) return;
    hovercard.replaceChildren();
    const head = el("div", "hc-head");
    const top = el("div", "hc-top");
    top.append(el("span", "hc-abbr", r.abbr), el("span", "hc-lobe", `${r.side === "M" ? "midline" : r.side} · ${ctx.lobeLabel[r.lobe] ?? r.lobe}`));
    head.append(top, el("div", "hc-name", r.name));
    if (r.oneliner) head.append(el("p", "hc-fn", r.oneliner));
    hovercard.append(head);

    const actions = el("div", "hc-actions");
    const needles = hoverNeedles();
    const counts = roleCounts(needles);
    const selectBtn = el("button", "hc-btn");
    selectBtn.type = "button";
    const isOn = ctx.state().selection.includes(r.id);
    selectBtn.append(document.createTextNode(isOn ? "Selected" : "Select"));
    selectBtn.classList.toggle("on", isOn);
    selectBtn.addEventListener("click", () => {
      ctx.toggle(r.id);
      drawHover();
      placeHover();
    });
    actions.append(selectBtn);

    if (ctx.hasPage(r.id)) {
      const page = el("a", "hc-btn page", "Open page ↗");
      page.href = `/regions/${r.id}/`;
      actions.append(page);
    }
    for (const role of ["assessor", "inhibitor", "stimulator"] as UIRole[]) {
      const b = el("button", `hc-btn${hoverRole === role ? " on" : ""}`);
      b.type = "button";
      b.setAttribute("aria-expanded", hoverRole === role ? "true" : "false");
      b.append(document.createTextNode(ROLE_LABEL[role] ?? role), el("b", "", String(counts[role])));
      b.addEventListener("click", () => {
        hoverRole = hoverRole === role ? null : role;
        drawHover();
        placeHover();
      });
      actions.append(b);
    }
    hovercard.append(actions);

    if (hoverRole) {
      const list = hoverNeedles().filter((n) => n.role === hoverRole);
      const panel = el("div", "hc-panel");
      if (list.length > 6) {
        const filter = el("div", "hc-filter");
        const input = el("input");
        input.type = "search";
        input.placeholder = `Filter ${(ROLE_LABEL[hoverRole] ?? hoverRole).toLowerCase()}…`;
        input.setAttribute("aria-label", `Filter ${ROLE_LABEL[hoverRole] ?? hoverRole}`);
        filter.append(input);
        panel.append(filter);
        input.addEventListener("input", () => {
          hcFilter = input.value.trim().toLowerCase();
          drawHover();
          placeHover();
          const again = hovercard?.querySelector<HTMLInputElement>(".hc-filter input");
          if (again) {
            again.value = hcFilter;
            again.focus();
          }
        });
        input.value = hcFilter;
      }
      const listEl = el("div", "hc-list");
      const shown = list.filter((n) => !hcFilter || n.instrument.toLowerCase().includes(hcFilter));
      for (const n of sortNeedles(shown)) {
        const row = el(n.hosted ? "a" : "span", "hc-inst");
        if (n.hosted) (row as HTMLAnchorElement).href = `/instruments/${n.hosted}/`;
        row.append(el("span", "nm", n.instrument), el("span", "meta", `${n.tier} · ${n.credibility} · ${n.role}`));
        const eff = effectOf(n);
        row.append(el("span", `fx${eff.generic ? " generic" : ""}`, eff.text));
        listEl.append(row);
      }
      if (!shown.length) listEl.append(el("div", "hc-empty", `No ${hoverRole} on record for this region.`));
      panel.append(listEl);
      hovercard.append(panel);
    }
    hovercard.hidden = false;
    placeHover();
  }
  let hcFilter = "";

  function showHover(rid: string, x: number, y: number): void {
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = 0;
    }
    hoverX = x;
    hoverY = y;
    if (rid === hoverRid && !hovercard.hidden) {
      placeHover();
      return;
    }
    if (rid !== hoverRid) {
      hoverRid = rid;
      hoverRole = null;
      hcFilter = "";
      drawHover();
    } else {
      hovercard.hidden = false;
      placeHover();
    }
  }

  function moveHover(x: number, y: number): void {
    hoverX = x;
    hoverY = y;
    if (!hovercard.hidden) placeHover();
  }

  function hideHover(): void {
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      hideTimer = 0;
      if (hovercard) hovercard.hidden = true;
      hoverRid = null;
    }, 130) as unknown as number;
  }

  function closeHover(): void {
    if (hideTimer) clearTimeout(hideTimer);
    hoverRid = null;
    hovercard.hidden = true;
  }

  hovercard.addEventListener("pointerenter", () => {
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = 0;
    }
  });
  hovercard.addEventListener("pointerleave", () => hideHover());

  function setQuery(kind: "regions" | "correlates", q: string): void {
    if (kind === "regions") {
      regionsQ.value = q;
      buildRegionsList();
      renderRegionsList();
    } else {
      corrQ.value = q;
      renderCorrTerms();
      renderCorrPanel();
    }
  }

  // ------------------------------------------------------------ first paint ----
  renderIntro();
  syncOpen();
  // keep the index fresh if the sidecars land after us
  const tick = setInterval(() => {
    if (ctx.structures()) {
      clearInterval(tick);
      buildRegionsList();
      refresh();
    }
  }, 600);

  return {
    refresh,
    showHover,
    hideHover,
    moveHover,
    open,
    close,
    isOpen: () => openKind !== null,
    closeHover,
    setQuery,
  };
}