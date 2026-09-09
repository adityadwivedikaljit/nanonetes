/* =====================================================================
   THE WEATHER REPORT — behaviour for geeta-pande
   Router · dual theme · burger · reveals · internal-weather picker ·
   WhatsApp booking. No dependencies.
   ===================================================================== */
"use strict";

const CONFIG = {
  whatsapp: "917604411977",         // ← lead-sheet number; verify on first call
  business: "Ms. Geeta Pande",
};

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

(function initTheme() {
  const saved = localStorage.getItem("geeta-theme");
  if (saved) document.documentElement.dataset.theme = saved;
})();

const VIEWS = ["home", "station", "report", "forecasts", "questions", "visit"];
function route() {
  const raw = location.hash.slice(1) || "home";
  const name = raw.split("?")[0];
  const view = VIEWS.includes(name) ? name : "home";
  $$(".view").forEach(v => v.classList.toggle("active", v.dataset.view === view));
  $$("[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === view));
  document.title = (view === "home" ? "" : view.charAt(0).toUpperCase() + view.slice(1) + " · ") +
    "Geeta Pande — Stress, Anger & Career Counselling, Noida";
  window.scrollTo({ top: 0, behavior: "auto" });
}

/* ---------- signature tool: internal weather report ---------- */
const WX = {
  storm: ["Storm reading",
    "Loud, fast, everywhere at once. Storms are exhausting precisely because they demand response from every part of you at the same time. A first consult here starts with separating the fronts — what's yours to steer, what's just weather, what needs sheltering until it passes."],
  fog: ["Fog reading",
    "Heavy, grey, unmoving — the hardest weather to describe and the easiest to dismiss. Fog work is slow-motion navigation: small bearings, short distances, one landmark at a time, until the shape of the field comes back."],
  heat: ["Heat reading",
    "Simmering, tight, close to boiling — heat is anger's meteorology. The work is the pressure valve: early gauges, honest releases, and the difference between a controlled vent and a burst pipe."],
  still: ["Still reading",
    "Clear, level, workable. Good weather is the right time to build — the skills, the routines, the scripts — so the next front meets a prepared sky. Maintenance sessions are underrated."],
};
function bindWeather() {
  const picker = $(".wx-picker"); if (!picker) return;
  $$(".wx").forEach(b => b.addEventListener("click", () => {
    $$(".wx").forEach(x => { x.classList.remove("on"); x.setAttribute("aria-checked", "false"); });
    b.classList.add("on"); b.setAttribute("aria-checked", "true");
    const d = WX[b.dataset.wx];
    $("#wxTitle").textContent = d[0];
    $("#wxBody").textContent = d[1];
    $("#wxReport").hidden = false;
  }));
}

function bindBooking() {
  const form = $("#bookForm"); if (!form) return;
  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = form.name.value.trim(), front = form.front.value, mode = form.mode.value;
    if (!name || !front || !mode) { alert("Please add your name, the front, and the mode."); return; }
    const lines = [
      `Hello ${CONFIG.business}, I found your website and would like to request a consultation.`,
      "",
      `Name: ${name}`,
      `Front: ${front}`,
      `Mode: ${mode}`,
    ];
    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const btn = $("#themeToggle");
  if (btn) btn.addEventListener("click", () => {
    const cur = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = cur;
    localStorage.setItem("geeta-theme", cur);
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
  bindWeather(); bindBooking();
  window.addEventListener("hashchange", route);
  route();
});
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
  if (!localStorage.getItem('geeta-theme')) document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
});
