/* =====================================================================
   THE KITCHEN-GARDEN OF HEALTH — behaviour for sarita-chauhan
   Router · dual theme · burger · reveals · vitals-garden beds · booking.
   ===================================================================== */
"use strict";

const CONFIG = {
  whatsapp: "917780370912",         // ← lead-sheet number; verify on first call
  business: "Dr. Sarita Chauhan",
};

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

(function initTheme() {
  const saved = localStorage.getItem("sarita-theme");
  if (saved) document.documentElement.dataset.theme = saved;
})();

const VIEWS = ["home", "garden", "beds", "plates", "questions", "visit"];
function route() {
  const raw = location.hash.slice(1) || "home";
  const name = raw.split("?")[0];
  const view = VIEWS.includes(name) ? name : "home";
  $$(".view").forEach(v => v.classList.toggle("active", v.dataset.view === view));
  $$("[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === view));
  document.title = (view === "home" ? "" : view.charAt(0).toUpperCase() + view.slice(1) + " · ") +
    "Dr. Sarita Chauhan — Health Psychologist, Noida";
  window.scrollTo({ top: 0, behavior: "auto" });
}

/* ---------- signature tool: the vitals garden ---------- */
const WORDS = ["parched", "dry", "holding", "watered", "lush"];
const LEVELS = [ /* by fill level 0..4 */ null, "#B65C38", "#C98A4B", "#7E9464", "#5F7A4E"];
const ADVICE = {
  sleep: "Your sleep bed is the driest — and it waters every other bed. A first hour spent on sleep usually pays the fastest dividends everywhere else.",
  mood: "The mood bed is struggling. Mood work is slow gardening — steady sessions, honest tending — and it's the core of what this practice does.",
  body: "Your body is holding the strain. This is health psychology's home turf: the body's story and the mind's story, read as one document.",
  stress: "The stress bed is overrun. Stress work here is practical — load inventory, boundary skills, and the physiology explained until it stops being mysterious.",
};
function bindBeds() {
  const beds = $$(".bed"); if (!beds.length) return;
  const state = {};
  beds.forEach(bed => {
    const meter = $(".bed-meter", bed), fill = $(".bed-fill", bed), word = $(".bed-word", bed);
    let level = 2; /* start at "holding" */
    const paint = () => {
      fill.style.height = (level * 25) + "%";
      fill.style.background = LEVELS[level] || "var(--sage)";
      word.textContent = WORDS[level];
      meter.setAttribute("aria-valuenow", String(level));
    };
    const set = lv => { level = Math.max(0, Math.min(4, lv)); paint(); state[bed.dataset.bed] = level; advise(); };
    meter.addEventListener("click", e => {
      const rect = meter.getBoundingClientRect();
      set(Math.round(((e.clientY - rect.top) / rect.height) * 4));
    });
    meter.addEventListener("keydown", e => {
      if (e.key === "ArrowUp") { e.preventDefault(); set(level + 1); }
      if (e.key === "ArrowDown") { e.preventDefault(); set(level - 1); }
    });
    paint(); state[bed.dataset.bed] = level;
  });
  function advise() {
    const beds = $$(".bed");
    let lowest = null, lv = 5;
    beds.forEach(b => {
      const meter = $(".bed-meter", b);
      const v = Number(meter.getAttribute("aria-valuenow"));
      if (v < lv) { lv = v; lowest = b.dataset.bed; }
    });
    if (lowest && ADVICE[lowest]) {
      $("#bedsAdvice").textContent = ADVICE[lowest];
      $("#bedsNote").hidden = false;
    }
  }
}

function bindBooking() {
  const form = $("#bookForm"); if (!form) return;
  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = form.name.value.trim(), about = form.about.value, mode = form.mode.value;
    if (!name || !about || !mode) { alert("Please add your name, what it's about, and the mode."); return; }
    const lines = [
      `Hello ${CONFIG.business}, I found your website and would like to request a consultation.`,
      "",
      `Name: ${name}`,
      `About: ${about}`,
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
    localStorage.setItem("sarita-theme", cur);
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
  bindBeds(); bindBooking();
  window.addEventListener("hashchange", route);
  route();
});
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
  if (!localStorage.getItem('sarita-theme')) document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
});
