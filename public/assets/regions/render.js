// assets/regions/render.js — THE PER-REGION & FUNCTIONAL-TERRITORY PAGE RENDERER.
// Renders both:
//   • the 122 individual 3D anatomical regions (sfg-l, ba9-l, amg-l, cl-l, …)
//   • the functional territories & canonical networks (dlpfc, vlpfc, vmpfc,
//     dmpfc, ofc, apfc, mpfc, dacc, sgacc, pcc, tpj, ipl, ppc, fef, sma-complex,
//     pmc, m1, s1, v1, mt-v5, a1, ffa, ppa, broca, wernicke, mtl, basal-ganglia,
//     dmn, cen, salience, dan, van, papez, reward-circuit, …)

const ID = window.__REGION_ID__;

const [corr, regionsDoc, knowledge, crosswalk] = await Promise.all([
  fetch("/assets/brain/data/correlates.json").then((r) => r.json()),
  fetch("/assets/brain/data/regions.json").then((r) => r.json()),
  fetch("/assets/brain/data/knowledge.json").then((r) => r.json()),
  fetch("/assets/brain/data/hosted-instruments.json").then((r) => r.json()),
]);

const regionById = new Map();
for (const r of regionsDoc.regions) regionById.set(r.id, r);

const meta = regionById.get(ID) || null;
const kn = (knowledge.parts && knowledge.parts[ID]) || null;
const circuit = (!meta && knowledge.circuits && knowledge.circuits[ID]) || null;
const isCircuit = Boolean(circuit && !meta);

const NETWORK_RE = /Co-engaged through the (.+?) network of record/;
function effectOf(row) {
  const t = (row.observedEffect || "").trim();
  const m = t.match(NETWORK_RE);
  if (m) return { text: `Member of the ${m[1]} network — the instrument drives it; no pair-level finding is on record.`, generic: true };
  return { text: t || "No effect note on record for this pair.", generic: false };
}

const targetRegionIds = isCircuit ? (circuit.members || []) : [ID];
const rawRows = [];
for (const rid of targetRegionIds) {
  for (const r of (corr.parts[rid] || [])) {
    rawRows.push({ ...r, _rid: rid });
  }
}
const seenRows = new Set();
const rows = rawRows.filter((row) => {
  const k = [row.instrument, row.role, row.tier, row.credibility, row.observedEffect, row.hosted].join("|");
  if (seenRows.has(k)) return false;
  seenRows.add(k);
  return true;
});
const hosted = crosswalk.hosted || crosswalk;

const LOBE_HUES = {
  frontal: ["#8FAFDA", "Frontal — executive control, planning, speech & motor action"],
  temporal: ["#B48FDA", "Temporal — memory, audition, language & ventral object stream"],
  parietal: ["#8FDAA7", "Parietal — spatial attention, somatosensation & sensorimotor integration"],
  occipital: ["#DAB48F", "Occipital — retinotopic & extrastriate visual hierarchy"],
  limbic: ["#DA8FAF", "Limbic — emotion, valuation & declarative memory consolidation"],
  insula: ["#D98FB8", "Insula & claustrum — interoception, salience & consciousness binding"],
  cerebellum: ["#8FDADA", "Cerebellum — predictive timing, coordination & internal models"],
  cerebellar: ["#8FDADA", "Cerebellum — predictive timing, coordination & internal models"],
  brainstem: ["#9ADAB0", "Brainstem — ascending neuromodulation, cranial nuclei & vital relay"],
};
const firstMember = isCircuit ? regionById.get(targetRegionIds[0] || "") : meta;
const lobeKey = ((meta && meta.lobe) || (firstMember && firstMember.lobe) || "").toLowerCase();
let hue = LOBE_HUES[lobeKey];
if (!hue) {
  let h = 0;
  for (const c of ID) h = (h * 31 + c.charCodeAt(0)) % 360;
  hue = [`hsl(${h}, 45%, 70%)`, isCircuit ? "Functional territory / cognitive network" : ""];
}
const [ACCENT, lobeLine] = hue;
document.documentElement.style.setProperty("--region-accent", ACCENT);

const displayTitle = isCircuit ? circuit.label : ((meta && meta.name) || (kn && kn.name) || ID);
const displayAbbr = isCircuit ? (circuit.abbr || ID.toUpperCase()) : (meta && meta.abbr) || "";
const sideTxt = meta ? (meta.side === "M" ? "midline" : `${meta.side} hemisphere`) : (isCircuit ? `${targetRegionIds.length} constituent 3D regions` : "");
const mniTxt = meta && Array.isArray(meta.mni) && meta.mni.length === 3 ? ` · MNI (${meta.mni.join(", ")})` : "";

document.title = `${displayTitle} — Regions — Nanonetes`;
document.getElementById("region-name").textContent = displayTitle;
document.getElementById("region-meta").innerHTML =
  `${displayAbbr ? "<strong>" + displayAbbr + "</strong> · " : ""}` +
  `${sideTxt ? sideTxt + mniTxt + " · " : ""}` +
  `<strong>${rows.length}</strong> graded pairs · <strong>${new Set(rows.map((r) => r.instrument)).size}</strong> instruments`;
document.getElementById("region-lobe").textContent = isCircuit
  ? `${circuit.relation === "system" ? "Canonical intrinsic cognitive network" : "Functional cortical / subcortical territory"}${circuit.cite ? " · " + circuit.cite : ""}`
  : lobeLine;

// THE DOOR BACK TO THE 3D ATLAS
{
  const atlas = document.createElement("a");
  atlas.href = isCircuit ? `/brain/?circuit=${encodeURIComponent(ID)}` : `/brain/?region=${encodeURIComponent(ID)}`;
  atlas.textContent = isCircuit ? `Light all ${targetRegionIds.length} regions in the 3D atlas ↗` : "View in the 3D atlas ↗";
  atlas.style.cssText =
    "display:inline-block;margin:4px 0 18px;padding:8px 14px;border-radius:8px;" +
    "border:1px solid color-mix(in srgb, " + ACCENT + " 45%, transparent);" +
    "background:color-mix(in srgb, " + ACCENT + " 12%, transparent);" +
    "color:inherit;font-size:13.5px;font-weight:500;text-decoration:none;";
  document.getElementById("region-lobe")?.after(atlas);
}

// WHAT IT DOES & WHERE IT SITS
const does = document.getElementById("region-does");
const doesCite = document.getElementById("region-does-cite");
const sits = document.getElementById("region-sits");
const sitsCite = document.getElementById("region-sits-cite");

if (isCircuit) {
  if (circuit.desc) {
    document.getElementById("region-does-block").style.display = "block";
    does.textContent = circuit.desc;
    if (circuit.cite && doesCite) doesCite.textContent = circuit.cite;
  }
} else {
  const fn = kn && kn.functional && kn.functional.text;
  if (fn || (meta && meta.node)) {
    document.getElementById("region-does-block").style.display = "block";
    does.textContent = fn || meta.node;
    const c0 = kn && kn.functional && kn.functional.citations && kn.functional.citations[0];
    if (c0 && doesCite) doesCite.textContent = `${c0.source} — ${c0.work}${c0.locator ? " (" + c0.locator + ")" : ""}`;
  }
  if (kn && kn.anatomical && kn.anatomical.text) {
    document.getElementById("region-sits-block").style.display = "block";
    sits.textContent = kn.anatomical.text;
    const c0 = kn.anatomical.citations && kn.anatomical.citations[0];
    if (c0 && sitsCite) sitsCite.textContent = `${c0.source} — ${c0.work}${c0.locator ? " (" + c0.locator + ")" : ""}`;
  }
}

// PARTONOMY: either constituent 3D regions (for a territory) or parent territories & networks (for a region)
{
  const pBlock = document.getElementById("region-partonomy-block");
  const pLabel = document.getElementById("region-partonomy-label");
  const pRow = document.getElementById("region-partonomy");
  if (pBlock && pLabel && pRow) {
    if (isCircuit && targetRegionIds.length) {
      pBlock.style.display = "block";
      pLabel.textContent = `Constituent 3D anatomical regions (${targetRegionIds.length})`;
      for (const rid of targetRegionIds) {
        const r = regionById.get(rid);
        const a = document.createElement("a");
        a.className = "terr-chip";
        a.href = `/regions/${encodeURIComponent(rid)}/`;
        const side = r && r.side && r.side !== "M" ? ` (${r.side})` : "";
        a.innerHTML = `<strong>${(r && r.abbr) || rid}</strong><span>${((r && r.name) || rid) + side} ↗</span>`;
        pRow.appendChild(a);
      }
    } else if (kn && Array.isArray(kn.partonomy) && kn.partonomy.length) {
      pBlock.style.display = "block";
      pLabel.textContent = "Member of functional territories & networks";
      for (const p of kn.partonomy) {
        const a = document.createElement("a");
        a.className = "terr-chip";
        a.href = `/regions/${encodeURIComponent(p.id)}/`;
        a.innerHTML = `<strong>${p.abbr}</strong><span>${p.label.replace(/\s*\([^)]*\)\s*$/, "")} ↗</span>`;
        pRow.appendChild(a);
      }
    }
  }
}

// THE FIGURE — three 1 mm slices + rotatable 3D boundary-voxel model
{
  const slot = document.getElementById("region-partonomy-block")?.style.display === "block"
    ? document.getElementById("region-partonomy-block")
    : document.getElementById("region-sits-block");
  if (slot) {
    const fig = document.createElement("figure");
    fig.className = "region-figure";

    const img = document.createElement("img");
    img.src = `/assets/regions/figures/${encodeURIComponent(ID)}.png`;
    img.alt = `${displayTitle}: axial, coronal and sagittal 1 mm slices through the structure's centre, lit against the rest of the brain in grey.`;
    img.loading = "lazy";
    img.decoding = "async";
    img.width = 1548;
    img.height = 512;
    img.onerror = () => fig.remove();

    const stage = document.createElement("div");
    stage.className = "region-model";
    stage.hidden = true;

    const cap = document.createElement("figcaption");
    cap.textContent = "axial · coronal · sagittal 1 mm slices — the territory is lit, the rest of the brain is grey";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "region-figure-3d";
    btn.textContent = "Rotate it in 3D ▸";
    btn.onclick = async () => {
      btn.disabled = true;
      btn.textContent = "Loading the voxels…";
      try {
        const mod = window.__regionModelMod || (window.__regionModelMod = await import("/assets/regions/model-view.js"));
        img.style.display = "none";
        stage.hidden = false;
        await mod.mountRegionModel(stage, ID, typeof ACCENT === "string" ? ACCENT : null);
        cap.textContent = "1 mm boundary voxels — drag to orbit, scroll to zoom";
        btn.hidden = true;
      } catch (err) {
        console.warn("3D model unavailable:", err);
        btn.disabled = false;
        btn.textContent = "3D unavailable here";
      }
    };
    cap.append(" ", btn);
    fig.append(img, stage, cap);
    slot.after(fig);
  }
}

// SCIENTIFIC DOSSIER: Connectome pathways + Neurochemistry, Oscillations & Morphometrics
if (kn && (kn.connectome || kn.quantitative || (kn.qualitative && kn.qualitative.length))) {
  const sci = document.getElementById("region-sci");
  if (sci) {
    sci.hidden = false;
    sci.innerHTML = `<h2>Connectivity, neurochemistry & physiology</h2><p class="region-note">Authored tractography, electrophysiology, and neurotransmitter records from the MindLink ontology.</p>`;
    const grid = document.createElement("div");
    grid.className = "sci-grid";

    if (kn.connectome && ((kn.connectome.efferents && kn.connectome.efferents.length) || (kn.connectome.afferents && kn.connectome.afferents.length))) {
      const card = document.createElement("div");
      card.className = "sci-card";
      const eff = kn.connectome.efferents || [];
      const aff = kn.connectome.afferents || [];
      card.innerHTML = `<h3>Connectome pathways (${eff.length} efferent · ${aff.length} afferent)</h3>`;
      const ul = document.createElement("ul");
      for (const e of eff.slice(0, 6)) {
        const li = document.createElement("li");
        const href = regionById.has(e.to) ? `/regions/${encodeURIComponent(e.to)}/` : null;
        li.innerHTML = `→ ${href ? `<a href="${href}">${e.toName}</a>` : e.toName}` +
          `<span class="sci-tract">${e.tract || e.modality}</span>`;
        ul.appendChild(li);
      }
      for (const e of aff.slice(0, 6)) {
        const li = document.createElement("li");
        const href = regionById.has(e.from) ? `/regions/${encodeURIComponent(e.from)}/` : null;
        li.innerHTML = `← ${href ? `<a href="${href}">${e.fromName}</a>` : e.fromName}` +
          `<span class="sci-tract">${e.tract || e.modality}</span>`;
        ul.appendChild(li);
      }
      card.appendChild(ul);
      grid.appendChild(card);
    }

    const q = kn.quantitative;
    const qual = kn.qualitative || [];
    if (q || qual.length) {
      const card = document.createElement("div");
      card.className = "sci-card";
      card.innerHTML = `<h3>Neurochemistry, oscillations & morphometrics</h3>`;
      const ul = document.createElement("ul");
      if (q && q.neurochemistry) {
        if (q.neurochemistry.principalTransmitter) {
          const li = document.createElement("li");
          li.textContent = `Principal transmitter: ${q.neurochemistry.principalTransmitter}`;
          ul.appendChild(li);
        }
        for (const m of (q.neurochemistry.modulators || [])) {
          const li = document.createElement("li");
          li.textContent = `Modulator: ${m}`;
          ul.appendChild(li);
        }
      }
      if (q && q.electrophysiology && Array.isArray(q.electrophysiology.oscillations)) {
        for (const o of q.electrophysiology.oscillations) {
          const li = document.createElement("li");
          const c0 = o.citations && o.citations[0];
          li.textContent = `Oscillation band: ${o.band} (${o.bandHz[0]}–${o.bandHz[1]} Hz${o.species ? ", " + o.species : ""})${c0 ? " — " + c0.source : ""}`;
          ul.appendChild(li);
        }
      }
      if (q && q.morphometrics) {
        for (const [k, arr] of Object.entries(q.morphometrics)) {
          if (Array.isArray(arr) && arr.length) {
            const li = document.createElement("li");
            const v0 = arr[0];
            li.textContent = `${k}: ${v0.value} ${v0.unit}${v0.citation ? " (" + v0.citation.source + ")" : ""}`;
            ul.appendChild(li);
          }
        }
      }
      for (const a of qual) {
        const li = document.createElement("li");
        li.textContent = a.text;
        ul.appendChild(li);
      }
      if (ul.childElementCount) {
        card.appendChild(ul);
        grid.appendChild(card);
      }
    }

    if (grid.childElementCount) sci.appendChild(grid);
    else sci.hidden = true;
  }
}

// THE PAPERS OF RECORD
(async () => {
  try {
    const doc = await (await fetch("/assets/brain/data/region-papers.json")).json();
    const paperRows = [];
    const seenDoi = new Set();
    for (const rid of targetRegionIds) {
      for (const r of ((doc.regions || {})[rid] || [])) {
        const k = `${r.doi}|${r.instrument}|${r.role}`;
        if (seenDoi.has(k)) continue;
        seenDoi.add(k);
        paperRows.push(r);
      }
    }
    if (!paperRows.length) return;
    const sec = document.createElement("section");
    sec.className = "region-papers";
    sec.innerHTML = `<h2>Papers of record (${paperRows.length})</h2><p class="region-note">Peer-reviewed DOIs carried by admitted rows of the correlate matrix for this ${isCircuit ? "territory" : "region"}.</p>`;
    const ul = document.createElement("ul");
    for (const r of paperRows) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = `https://doi.org/${r.doi}`;
      a.rel = "noopener";
      a.target = "_blank";
      a.textContent = r.doi;
      li.append(a);
      if (r.instrument) {
        const chip = document.createElement("span");
        chip.className = "role-chip " + (r.role || "");
        chip.innerHTML = `<b>${r.instrument}</b>${r.role ? " · " + r.role : ""}`;
        li.append(chip);
      }
      ul.append(li);
    }
    sec.append(ul);
    document.getElementById("region-story")?.after(sec);
  } catch { /* optional */ }
})();

// THE INSTRUMENT STORY — grouped by instrument, with Role Filter Tabs + Live Search
const story = new Map();
for (const row of rows) {
  if (!story.has(row.instrument)) story.set(row.instrument, []);
  story.get(row.instrument).push(row);
}
const storySec = document.getElementById("region-story");
const h2 = document.createElement("h2");
h2.textContent = "How it is measured & modulated — the graded instruments";
storySec.appendChild(h2);
const note = document.createElement("p");
note.className = "region-note";
note.textContent = "Every instrument below is graded in the correlate matrix — filter by role (Stimulates / Assesses / Inhibits) or search by paradigm name or observed neural effect.";
storySec.appendChild(note);

if (!rows.length) {
  storySec.innerHTML = "<h2>How it is measured</h2><p class='region-note'>No graded instrument pairs on record for this part yet.</p>";
} else {
  const roleWord = (role) => ({ stimulator: "stimulates", assessor: "assesses", inhibitor: "inhibits" }[role] || role);
  const bar = document.createElement("div");
  bar.className = "story-bar";
  const roleCounts = { all: story.size, stimulator: 0, assessor: 0, inhibitor: 0 };
  for (const [, irows] of story) {
    const rset = new Set(irows.map((r) => r.role));
    for (const r of rset) if (r in roleCounts) roleCounts[r]++;
  }
  let activeRole = "all";
  let query = "";
  const cards = [];

  const tabs = [
    ["all", `All (${roleCounts.all})`],
    ["stimulator", `Stimulates (${roleCounts.stimulator})`],
    ["assessor", `Assesses (${roleCounts.assessor})`],
    ["inhibitor", `Inhibits (${roleCounts.inhibitor})`],
  ];
  const tabBtns = [];
  for (const [rkey, label] of tabs) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "story-tab" + (rkey === "all" ? " on" : "");
    b.textContent = label;
    b.onclick = () => {
      activeRole = rkey;
      for (const tb of tabBtns) tb.classList.toggle("on", tb.dataset.role === rkey);
      filterCards();
    };
    b.dataset.role = rkey;
    tabBtns.push(b);
    bar.appendChild(b);
  }
  const searchInput = document.createElement("input");
  searchInput.type = "search";
  searchInput.className = "story-search";
  searchInput.placeholder = "Filter instruments or findings…";
  searchInput.oninput = () => {
    query = searchInput.value.trim().toLowerCase();
    filterCards();
  };
  bar.appendChild(searchInput);
  storySec.appendChild(bar);

  for (const [inst, irows] of [...story.entries()].sort((a, b) => b[1].length - a[1].length)) {
    const card = document.createElement("article");
    card.className = "region-inst";
    const rolesSet = new Set(irows.map((r) => r.role));
    const h3 = document.createElement("h3");
    const a = document.createElement("a");
    const mod = hosted[inst] || (Object.values(hosted).includes(inst) ? inst : null);
    a.href = mod ? `/instruments/${inst}/` : `/instruments/`;
    a.textContent = inst;
    h3.appendChild(a);
    if (mod) {
      import(`/assets/battery/tests/${mod}.js`).then((m) => {
        if (m.default && m.default.name) {
          a.textContent = m.default.name;
          card.dataset.hay = `${inst} ${m.default.name} ${m.default.measures || ""} ${card.dataset.fx || ""}`.toLowerCase();
        }
      }).catch(() => {});
    }
    card.appendChild(h3);
    const chips = document.createElement("p");
    chips.className = "region-roles";
    const chipSeen = new Set();
    chips.innerHTML = irows
      .filter((r) => { const k = r.role + "·" + r.via; if (chipSeen.has(k)) return false; chipSeen.add(k); return true; })
      .map((r) => `<span class="role role-${r.role}">${roleWord(r.role)} · ${r.via}</span>`).join(" ");
    card.appendChild(chips);
    const run = document.createElement("p");
    run.className = "region-runlink";
    if (mod) {
      const rl = document.createElement("a");
      rl.href = `/instruments/run/#${mod}`;
      rl.className = "role-link";
      rl.textContent = `Run ${inst} in your browser ↗`;
      run.appendChild(rl);
      const pl = document.createElement("a");
      pl.href = `/instruments/${inst}/`;
      pl.className = "role-link";
      pl.textContent = `Instrument dossier`;
      run.appendChild(pl);
    }
    card.appendChild(run);
    const fxSeen = new Set();
    const fxTexts = [];
    for (const r of irows) {
      const eff = effectOf(r);
      if (!eff.text || fxSeen.has(eff.text)) continue;
      fxSeen.add(eff.text);
      fxTexts.push(eff.text);
      const fx = document.createElement("p");
      fx.className = "region-fx" + (eff.generic ? " generic" : "");
      fx.textContent = eff.text;
      card.appendChild(fx);
      if (fxSeen.size >= 3) break;
    }
    card.dataset.fx = fxTexts.join(" ");
    card.dataset.hay = `${inst} ${fxTexts.join(" ")}`.toLowerCase();
    cards.push({ el: card, roles: rolesSet });
    storySec.appendChild(card);
  }

  function filterCards() {
    for (const c of cards) {
      const roleOk = activeRole === "all" || c.roles.has(activeRole);
      const qOk = !query || (c.el.dataset.hay || "").includes(query);
      c.el.hidden = !(roleOk && qOk);
    }
  }
}
