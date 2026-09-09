/* =====================================================================
   A PERSONAL COMMITMENT — behaviour for preeti-upadhyaya
   Router · dual theme · burger · reveals · WhatsApp booking.
   ===================================================================== */
"use strict";

const CONFIG = {
  whatsapp: "918725397749",         // ← lead-sheet number; verify on first call
  business: "Dr. Preeti Upadhyaya",
};

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

(function initTheme() {
  const saved = localStorage.getItem("preeti-theme");
  if (saved) document.documentElement.dataset.theme = saved;
})();

const VIEWS = ["home", "commitment", "care", "practical", "questions", "visit"];
function route() {
  const raw = location.hash.slice(1) || "home";
  const name = raw.split("?")[0];
  const view = VIEWS.includes(name) ? name : "home";
  $$(".view").forEach(v => v.classList.toggle("active", v.dataset.view === view));
  $$("[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === view));
  document.title = (view === "home" ? "" : view.charAt(0).toUpperCase() + view.slice(1) + " · ") +
    "Dr. Preeti Upadhyaya — Psychologist, Lucknow";
  window.scrollTo({ top: 0, behavior: "auto" });
}

function bindBooking() {
  const form = $("#bookForm"); if (!form) return;
  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = form.name.value.trim(), who = form.who.value, mode = form.mode.value;
    if (!name || !who || !mode) { alert("Please add your name, who it's for, and the mode."); return; }
    const lines = [
      `Hello ${CONFIG.business}, I found your website and would like to book a session.`,
      "",
      `Name: ${name}`,
      `For: ${who}`,
      `Mode: ${mode}`,
    ];
    if (form.note.value.trim()) lines.push(`Briefly: ${form.note.value.trim()}`);
    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const btn = $("#themeToggle");
  if (btn) btn.addEventListener("click", () => {
    const cur = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = cur;
    localStorage.setItem("preeti-theme", cur);
  });
  const burger = $("#burger"), nav = $("#mainNav");
  if (burger && nav) {
    burger.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", e => { if (e.target.closest("a")) { nav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); } });
  }
  document.documentElement.classList.add("js");
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("revealed"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  $$("[data-reveal]").forEach(el => io.observe(el));
  bindBooking();
  window.addEventListener("hashchange", route);
  route();
});
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
  if (!localStorage.getItem('preeti-theme')) document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
});
