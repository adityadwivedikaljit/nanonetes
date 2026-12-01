// Load in trusted, top-level Studio chrome only. The Worker, not this UI, protects every resource and mutation.
if (window.top === window) {
  const member=!!document.querySelector('meta[name="studio-scope"][content="member"]');
  const endpoint = member ? '/member/session' : '/api/studio/session';
  const login = member ? '/member/signin' : '/studio/login.html';
  const options = {credentials:"same-origin", cache:"no-store", redirect:"error"};
  const channel = typeof BroadcastChannel === "function" ? new BroadcastChannel("studio-session-events") : null;
  let timer, sequence = 0, restored = false, leaving = false;
  const notice = document.createElement("p");
  notice.setAttribute("role", "alert");
  notice.hidden = true;
  document.body.append(notice);
  function leave(reason = "") {
    if (leaving) return;
    if (reason === '#expired' && !window.dispatchEvent(new Event('studio-session-expired',{cancelable:true}))) { clearTimeout(timer); return; }
    leaving = true;
    clearTimeout(timer);
    document.body.hidden = true;
    location.replace(login + reason);
  }
  async function check() {
    const run = ++sequence;
    try {
      const res = await fetch(endpoint, {...options,signal:AbortSignal.timeout(12000)});
      if (run !== sequence || leaving) return;
      if (res.status === 401 || res.status === 403) { leave("#expired"); return; }
      if (!res.ok) throw new Error("unavailable");
      const {expiresAt} = await res.json();
      if (run !== sequence || leaving) return;
      if (!Number.isSafeInteger(expiresAt)) throw new Error("invalid expiration");
      // Use the server clock where available. Never extend a session by checking it.
      const serverTime = Date.parse(res.headers.get("Date") || "");
      const remaining = expiresAt * 1000 - (Number.isFinite(serverTime) ? serverTime : Date.now());
      if (remaining <= 0) { leave("#expired"); return; }
      clearTimeout(timer);
      timer = setTimeout(() => leave("#expired"), Math.min(remaining, 900000));
      document.body.hidden = false; restored = false; notice.hidden = true;
    } catch {
      if (run !== sequence || leaving) return;
      if (restored) { leave("#connection"); return; }
      notice.textContent = "Studio could not verify your session. Reconnect and return to this tab to check again.";
      notice.hidden = false;
    }
  }
  document.addEventListener("click", async event => {
    const button = event.target instanceof Element && event.target.closest("[data-studio-signout]");
    if (!button) return;
    event.preventDefault();
    if (button.disabled || leaving) return;
    button.disabled = true;
    try {
      const res = await fetch(endpoint, {...options,method:"DELETE",signal:AbortSignal.timeout(12000)});
      if (!res.ok) throw new Error("unavailable");
      channel?.postMessage("signed-out");
      leave();
    } catch { notice.textContent = "Studio could not confirm sign-out. Reconnect and choose Sign out again."; notice.hidden = false; button.disabled = false; }
  });
  if (channel) channel.onmessage = e => { if (e.data === "signed-out") leave(); };
  window.addEventListener("pagehide", () => { ++sequence; document.body.hidden = true; restored = true; });
  window.addEventListener("pageshow", event => { if (event.persisted) void check(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) void check(); });
  window.addEventListener("online", check);
  void check();
}
