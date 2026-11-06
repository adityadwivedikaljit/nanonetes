/* Nanonetes experiences surface (G7) — the modulating layer of the
   Instruments page: what each experience touches, why, and what reads its
   effect. Data of record: /assets/brain/data/experiences.json (generated
   from the MindLink experience registry — never hand-edited). */
const list = document.getElementById("exp-index");
if (list) {
  const ACTION = { activate: "activates", attenuate: "attenuates", train: "trains" };
  try {
    const doc = await (await fetch("/assets/brain/data/experiences.json")).json();
    const frag = document.createDocumentFragment(); // build fully, then swap — immune to render races
    for (const e of doc.shipped) {
      const li = document.createElement("li");
      const card = document.createElement("div");
      card.className = "test-card exp-card";

      const name = document.createElement("span");
      name.className = "test-name";
      name.textContent = e.name;

      const mech = document.createElement("span");
      mech.className = "test-measures";
      mech.textContent = e.mechanism;

      const meta = document.createElement("span");
      meta.className = "test-meta mono";
      meta.textContent =
        `${e.format} · ${ACTION[e.action] ?? e.action} · ${e.sessions} session${e.sessions > 1 ? "s" : ""} · ≈ ${e.minutes} min`;

      const touches = document.createElement("span");
      touches.className = "exp-links";
      touches.append("touches: ");
      e.targets.forEach((t, i) => {
        if (i) touches.append(" · ");
        const a = document.createElement("a");
        a.href = `/brain/?region=${encodeURIComponent(t)}`;
        a.textContent = t;
        touches.append(a);
      });

      const reads = document.createElement("span");
      reads.className = "exp-links";
      reads.append("read its effect: ");
      e.measurementPair.forEach((m, i) => {
        if (i) reads.append(" · ");
        const a = document.createElement("a");
        if (m.hosted) a.href = `/instruments/run/#${m.hosted}`;
        else a.classList.add("exp-unhosted");
        a.textContent = m.instrument;
        reads.append(a);
      });

      card.append(name, meta, mech, touches, reads);
      li.append(card);
      frag.append(li);
    }
    const pend = document.createElement("li");
    pend.className = "group-row";
    pend.textContent =
      "Named and gated, not shipped: " + doc.pending.map((p) => p.name).join(" · ") +
      " — each awaits a validated measurement pair.";
    frag.append(pend);
    list.replaceChildren(frag);
  } catch {
    const li = document.createElement("li");
    li.className = "group-row";
    li.textContent = "The experiences could not load on this connection — pull to refresh and try again.";
    list.replaceChildren(li);
  }
}
