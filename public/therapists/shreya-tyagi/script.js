/* =====================================================================
   THE BODY SPEAKS FIRST — behaviour for shreya-tyagi
   Router · dual theme (dusk/day) · burger · reveals · 90-second arrival
   walkthrough · WhatsApp booking. No dependencies.
   ===================================================================== */
"use strict";

const CONFIG = {
  whatsapp: "916306793018",         // ← lead-sheet number; verify on first call
  business: "Ms. Shreya Tyagi",
};

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

(function initTheme() {
  const saved = localStorage.getItem("shreya-theme");
  if (saved) document.documentElement.dataset.theme = saved;
  // default: dark (dusk) as set in the HTML
})();

const VIEWS = ["home", "room", "dmt", "arrive", "questions", "visit"];
function route() {
  const raw = location.hash.slice(1) || "home";
  const name = raw.split("?")[0];
  const view = VIEWS.includes(name) ? name : "home";
  $$(".view").forEach(v => v.classList.toggle("active", v.dataset.view === view));
  $$("[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === view));
  document.title = (view === "home" ? "" : view.charAt(0).toUpperCase() + view.slice(1) + " · ") +
    "Shreya Tyagi — Dance-Movement Therapy, Noida";
  window.scrollTo({ top: 0, behavior: "auto" });
}

/* ---------- signature tool: the 90-second arrival ---------- */
const ARRIVE = [
  { el: "#as1", t: 4,  say: "Both feet on the floor. Let the floor take all of it." },
  { el: "#as2", t: 22, say: "Scan: jaw… shoulders… chest… gut. Which one is loudest?" },
  { el: "#as3", t: 46, say: "Give the loud one a tiny movement. A circle, a stretch, a sigh. Ten seconds. Nobody's watching." },
  { el: "#as4", t: 74, say: "One word for how that felt. Say it out loud." },
];
function bindArrive() {
  const btn = $("#arriveBtn"); if (!btn) return;
  const status = $("#arriveStatus");
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  btn.addEventListener("click", () => {
    $$(".astep").forEach(s => s.classList.remove("on"));
    status.hidden = false;
    const t0 = Date.now();
    ARRIVE.forEach(step => {
      setTimeout(() => {
        $$(".astep").forEach(s => s.classList.remove("on"));
        const el = $(step.el); if (el) el.classList.add("on");
        status.textContent = step.say;
      }, reduce ? 0 : step.t * 1000);
    });
    if (reduce) { status.textContent = "Land → scan → move → name. In the room, this takes ninety unhurried seconds."; }
    else setTimeout(() => {
      $$(".astep").forEach(s => s.classList.add("on"));
      status.textContent = "That's an arrival. Imagine it with a guide, in a room that knows how to hold it.";
    }, 90 * 1000);
  });
}

function bindBooking() {
  const form = $("#bookForm"); if (!form) return;
  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = form.name.value.trim(), who = form.who.value, mode = form.mode.value;
    if (!name || !who || !mode) { alert("Please add your name, what it's for, and the mode."); return; }
    const lines = [
      `Hello ${CONFIG.business}, I found your website and would like to book a session.`,
      "",
      `Name: ${name}`,
      `For: ${who}`,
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
    localStorage.setItem("shreya-theme", cur);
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
  bindArrive(); bindBooking();
  window.addEventListener("hashchange", route);
  route();
});
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
  if (!localStorage.getItem('shreya-theme')) document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
});
