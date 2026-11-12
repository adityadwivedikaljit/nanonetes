// studio/js/presence.js — G8: LIVE presence. Wix Studio shows who else is in
// the file (avatars + the page they are on). The header used to carry three
// HARDCODED mock avatars — a lie. This makes presence real over a
// BroadcastChannel: every open studio tab announces itself (name + current
// page) twice a second, peers render as a facepile, and a tab that goes silent
// drops off. It is genuinely live across tabs of the same browser; a
// cross-device channel (an edge WebSocket / Durable Object) is the remaining
// step, and this layer is written to ride one without changing the UI.
(() => {
  const S = window.Studio;
  const host = document.getElementById("presence");
  if (!S || !host) return;

  const CH = "nn-studio-presence";
  const key = (k) => { try { return sessionStorage.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* private mode */ } };
  let id = key("nn-presence-id");
  if (!id) { id = Math.random().toString(36).slice(2, 8); set("nn-presence-id", id); }
  let name = key("nn-presence-name");
  if (!name) { name = "Editor " + id.slice(0, 2).toUpperCase(); set("nn-presence-name", name); }

  const bc = typeof BroadcastChannel === "function" ? new BroadcastChannel(CH) : null;
  const peers = new Map(); // id -> { id, name, page, t }
  const page = () => (S.state && S.state.model && S.state.model.title) ? S.state.model.title : "Home";
  const initials = (n) => String(n).trim().split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase() || "?";
  const self = { id, name };

  const render = () => {
    const live = [...peers.values()];
    host.replaceChildren();
    // Wix shows YOU + the others; we show self first (accented), then peers
    for (const pv of [{ id, name, page: page(), self: true }, ...live]) {
      const el = document.createElement("span");
      el.className = "presence-av" + (pv.self ? " is-self" : "");
      el.textContent = initials(pv.name);
      el.title = pv.name + " — Current Page: " + (pv.page || "Home");
      host.append(el);
    }
    host.dataset.count = String(live.length);
  };

  const beat = () => { try { bc && bc.postMessage({ type: "beat", id, name, page: page() }); } catch { /* ignore */ } };

  if (bc) {
    bc.onmessage = (e) => {
      const d = e.data || {};
      if (!d.id || d.id === id) return;
      if (d.type === "bye") { peers.delete(d.id); render(); return; }
      peers.set(d.id, { id: d.id, name: d.name, page: d.page, t: Date.now() });
      render();
    };
  }

  render();
  beat();
  // heartbeat + prune peers that went silent (a closed/crashed tab)
  setInterval(() => { beat(); render(); }, 2000);
  setInterval(() => {
    const now = Date.now();
    let changed = false;
    for (const [k, v] of peers) if (now - v.t > 6500) { peers.delete(k); changed = true; }
    if (changed) render();
  }, 3000);
  window.addEventListener("beforeunload", () => { try { bc && bc.postMessage({ type: "bye", id }); } catch { /* ignore */ } });
})();
