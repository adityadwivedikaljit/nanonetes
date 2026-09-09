/* =====================================================================
   ANUBHUTI — behaviour for deepali-srivastava
   Router · dual theme · burger · reveals · feeling-loom tool ·
   WhatsApp booking. No dependencies.
   ===================================================================== */
"use strict";

const CONFIG = {
  whatsapp: "917813524213",         // ← lead-sheet number; verify on first call
  business: "Deepali Srivastava (Anubhuti Counselling Center)",
};

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

(function initTheme() {
  const saved = localStorage.getItem("deepali-theme");
  if (saved) document.documentElement.dataset.theme = saved;
})();

const VIEWS = ["home", "loom", "weave", "care", "questions", "visit"];
function route() {
  const raw = location.hash.slice(1) || "home";
  const name = raw.split("?")[0];
  const view = VIEWS.includes(name) ? name : "home";
  $$(".view").forEach(v => v.classList.toggle("active", v.dataset.view === view));
  $$("[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === view));
  document.title = (view === "home" ? "" : view.charAt(0).toUpperCase() + view.slice(1) + " · ") +
    "Anubhuti — Deepali Srivastava, Lucknow";
  window.scrollTo({ top: 0, behavior: "auto" });
}

/* ---------- signature tool: the feeling loom ---------- */
const TEMPLATES = [
  w => `There's ${w.weight} ${w.place === "everywhere" ? "everywhere in my life" : `sitting ${w.place}`}, and it's been ${w.since}. I'd like help untangling it.`,
  w => `I've been carrying ${w.weight} ${w.place} for ${w.since === "hard to say" ? "as long as I can remember" : w.since} — I think it's time it had a pattern I can read.`,
  w => `Mostly it shows up as ${w.weight}, ${w.place}, ${w.since}. I want to understand it before I fix anything.`,
];
function bindLoom() {
  const board = $(".loom-board"); if (!board) return;
  const picked = { weight: null, place: null, since: null };
  $$(".chips").forEach(row => {
    row.addEventListener("click", e => {
      const chip = e.target.closest(".chip"); if (!chip) return;
      row.querySelectorAll(".chip").forEach(c => c.classList.remove("on"));
      chip.classList.add("on");
      picked[row.dataset.thread] = chip.textContent.trim();
      weave(picked);
    });
  });
  function weave(p) {
    if (!p.weight || !p.place || !p.since) return;
    const t = TEMPLATES[Math.floor(Math.random() * TEMPLATES.length)];
    $("#wovenSentence").textContent = t(p);
    $("#woven").hidden = false;
    try { sessionStorage.setItem("anubhuti-sentence", $("#wovenSentence").textContent); } catch (e) {}
  }
}
/* pre-fill the booking note if the visitor wove a sentence */
function prefillFromLoom() {
  const note = $("#f-note") || null;
  if (note) return; // this site's form has no note field; sentence is copied by the visitor
}

function bindBooking() {
  const form = $("#bookForm"); if (!form) return;
  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = form.name.value.trim(), who = form.who.value, mode = form.mode.value;
    if (!name || !who || !mode) { alert("Please add your name, who it's for, and the mode."); return; }
    let sentence = "";
    try { sentence = sessionStorage.getItem("anubhuti-sentence") || ""; } catch (e) {}
    const lines = [
      `Hello ${CONFIG.business}, I found your website and would like to book a session.`,
      "",
      `Name: ${name}`,
      `For: ${who}`,
      `Mode: ${mode}`,
    ];
    if (sentence) lines.push("", `Where I'm starting from: ${sentence}`);
    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const btn = $("#themeToggle");
  if (btn) btn.addEventListener("click", () => {
    const cur = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = cur;
    localStorage.setItem("deepali-theme", cur);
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
  bindLoom(); prefillFromLoom(); bindBooking();
  window.addEventListener("hashchange", route);
  route();
});
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
  if (!localStorage.getItem('deepali-theme')) document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
});
