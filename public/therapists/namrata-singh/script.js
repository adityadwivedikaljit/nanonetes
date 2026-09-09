/* =====================================================================
   HELLO PSYCHOLOGIST — behaviour for namrata-singh
   Router · dual theme · burger · reveals · WhatsApp booking.
   No dependencies.
   ===================================================================== */
"use strict";

const CONFIG = {
  whatsapp: "918764768868",         // ← lead-sheet number; her clinic site lists +91 9369160546 — verify on first call
  business: "Namrata Singh (Hello Psychologist)",
};

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

(function initTheme() {
  const saved = localStorage.getItem("namrata-theme");
  if (saved) document.documentElement.dataset.theme = saved;
})();

const VIEWS = ["home", "practice", "who", "fair", "questions", "visit"];
function route() {
  const raw = location.hash.slice(1) || "home";
  const name = raw.split("?")[0];
  const view = VIEWS.includes(name) ? name : "home";
  $$(".view").forEach(v => v.classList.toggle("active", v.dataset.view === view));
  $$("[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === view));
  document.title = (view === "home" ? "" : view.charAt(0).toUpperCase() + view.slice(1) + " · ") +
    "Namrata Singh — Hello Psychologist, Lucknow";
  window.scrollTo({ top: 0, behavior: "auto" });
}

function bindBooking() {
  const form = $("#bookForm"); if (!form) return;
  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = form.name.value.trim(), who = form.who.value, loc = form.loc.value;
    if (!name || !who || !loc) { alert("Please add your name, who it's for, and the centre."); return; }
    const lines = [
      `Hello ${CONFIG.business}, I found your website and would like to book the free first consultation.`,
      "",
      `Name: ${name}`,
      `For: ${who}`,
      `Centre: ${loc}`,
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
    localStorage.setItem("namrata-theme", cur);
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
  if (!localStorage.getItem('namrata-theme')) document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
});
