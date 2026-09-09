/* =====================================================================
   TWO CHAIRS — behaviour for kajal-sharma
   Router · dual theme · burger · reveals · alone/together switch ·
   WhatsApp booking. No dependencies.
   ===================================================================== */
"use strict";

const CONFIG = {
  whatsapp: "919434337136",         // ← lead-sheet number; verify on first call
  business: "Ms. Kajal Sharma",
};

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

/* theme */
(function initTheme() {
  const saved = localStorage.getItem("kajal-theme");
  if (saved) document.documentElement.dataset.theme = saved;
  else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches)
    document.documentElement.dataset.theme = "dark";
})();

/* router */
const VIEWS = ["home", "rooms", "alone", "together", "questions", "visit"];
function route() {
  const raw = location.hash.slice(1) || "home";
  const name = raw.split("?")[0];
  const view = VIEWS.includes(name) ? name : "home";
  $$(".view").forEach(v => v.classList.toggle("active", v.dataset.view === view));
  $$("[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === view));
  document.title = (view === "home" ? "" : view.charAt(0).toUpperCase() + view.slice(1) + " · ") +
    "Ms. Kajal Sharma — Clinical Psychologist, GK-1 Delhi";
  window.scrollTo({ top: 0, behavior: "auto" });
}

/* alone/together mode switch on home */
function bindMode() {
  const a = $("#msAlone"), t = $("#msTogether"), line = $("#modeLine");
  if (!a || !t) return;
  const set = (mode) => {
    const on = mode === "together";
    a.classList.toggle("active", !on); t.classList.toggle("active", on);
    a.setAttribute("aria-selected", String(!on)); t.setAttribute("aria-selected", String(on));
    line.innerHTML = on
      ? 'Together, then — the door on the right says <a href="#together" data-nav="together">Together</a>.'
      : 'Solo work first — the door on the left says <a href="#alone" data-nav="alone">Alone</a>.';
  };
  a.addEventListener("click", () => set("alone"));
  t.addEventListener("click", () => set("together"));
}

/* booking */
function bindBooking() {
  const form = $("#bookForm"); if (!form) return;
  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = form.name.value.trim(), room = form.room.value;
    if (!name || !room) { alert("Please add your name and choose a room."); return; }
    const lines = [
      `Hello ${CONFIG.business}, I found your website and would like to book a session.`,
      "",
      `Name: ${name}`,
      `Room: ${room}`,
    ];
    if (form.when.value.trim()) lines.push(`Preferred time: ${form.when.value.trim()}`);
    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const btn = $("#themeToggle");
  if (btn) btn.addEventListener("click", () => {
    const cur = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = cur;
    localStorage.setItem("kajal-theme", cur);
  });
  const burger = $("#burger"), nav = $("#mainNav");
  if (burger && nav) {
    burger.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      burger.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", e => { if (e.target.closest("a")) { nav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); } });
  }
  document.documentElement.classList.add("js");
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("revealed"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  $$("[data-reveal]").forEach(el => io.observe(el));
  bindMode(); bindBooking();
  window.addEventListener("hashchange", route);
  route();
});
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
  if (!localStorage.getItem('kajal-theme')) document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
});
