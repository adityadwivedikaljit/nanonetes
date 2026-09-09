/* =====================================================================
   THE FIRST GOOD HOUR — behaviour for sadaf-rais
   Router · dual theme · burger · reveals · teaser triage · WhatsApp booking.
   No dependencies. Degrades gracefully without JS.
   ===================================================================== */
"use strict";

/* ---------- config (verify whatsapp on first call) ---------- */
const CONFIG = {
  whatsapp: "919252937182",         // ← lead-sheet number; verify on first call
  business: "Ms. Sadaf Rais",
  mapQuery: "S-35 Greater Kailash Part 1 Delhi",
};

/* ---------- helpers ---------- */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

/* ---------- theme ---------- */
(function initTheme() {
  const saved = localStorage.getItem("sadaf-theme");
  if (saved) document.documentElement.dataset.theme = saved;
  else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches)
    document.documentElement.dataset.theme = "dark";
})();
function bindTheme() {
  const btn = $("#themeToggle"); if (!btn) return;
  btn.addEventListener("click", () => {
    const cur = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = cur;
    localStorage.setItem("sadaf-theme", cur);
  });
}

/* ---------- router ---------- */
const VIEWS = ["home", "practice", "assessment", "begin", "questions", "visit"];
function route() {
  const raw = location.hash.slice(1) || "home";
  const [name, argQ] = raw.split("?");
  const view = VIEWS.includes(name) ? name : "home";
  $$(".view").forEach(v => v.classList.toggle("active", v.dataset.view === view));
  $$("[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === view));
  document.title = (view === "home" ? "" : view.charAt(0).toUpperCase() + view.slice(1) + " · ") +
    "Ms. Sadaf Rais — Clinical Psychologist, GK-1 Delhi";
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  return { view, argQ };
}
function bindRouter() {
  window.addEventListener("hashchange", route);
}

/* ---------- burger ---------- */
function bindBurger() {
  const burger = $("#burger"), nav = $("#mainNav"); if (!burger || !nav) return;
  burger.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", e => {
    if (e.target.closest("a")) {
      nav.classList.remove("open"); burger.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
    }
  });
}

/* ---------- reveals ---------- */
function bindReveals() {
  document.documentElement.classList.add("js");
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("revealed"); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  $$("[data-reveal]").forEach(el => io.observe(el));
}

/* ---------- teaser triage ---------- */
const TEASER = {
  clarity:  ["Assessment is your door.", "When something needs a name before it needs a plan, the first hour is an assessment hour — history, measures chosen for your question, and plain-language feedback."],
  stuck:    ["Therapy, unhurried and structured.", "Long 'fine' is its own kind of symptom. Weekly conversational therapy that moves — reviewed openly at regular intervals."],
  body:     ["Anxiety work starts in the body.", "Racing heart, tight chest, static sleep — assessment clarifies what the worry actually is; therapy teaches the body it can stand down."],
  decide:   ["Clarity first, decisions second.", "Big decisions made inside fog stay foggy. A few structured hours can return the decision to the deciding part of you."],
  again:    ["Recurrence is information.", "If this has visited before, assessment maps the pattern — and the plan is built so the next visit is shorter."],
};
function bindTeaser() {
  const box = $("#teaserAnswer"); if (!box) return;
  $$("#teaserChips .chip").forEach(ch => ch.addEventListener("click", () => {
    $$("#teaserChips .chip").forEach(c => c.classList.remove("on"));
    ch.classList.add("on");
    const d = TEASER[ch.dataset.t];
    $("#taTitle").textContent = d[0];
    $("#taBody").textContent = d[1];
    box.hidden = false;
  }));
}

/* ---------- booking → WhatsApp ---------- */
function bindBooking() {
  const form = $("#bookForm"); if (!form) return;
  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = form.name.value.trim(), who = form.who.value, mode = form.mode.value;
    if (!name || !who || !mode) { alert("Please add your name, who it's for, and a starting point."); return; }
    const lines = [
      `Hello ${CONFIG.business}, I found your website and would like to book a first consultation.`,
      "",
      `Name: ${name}`,
      `For: ${who}`,
      `Starting point: ${mode}`,
    ];
    if (form.when.value.trim()) lines.push(`Preferred time: ${form.when.value.trim()}`);
    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
  });
}

/* ---------- init ---------- */
document.addEventListener("DOMContentLoaded", () => {
  bindTheme(); bindRouter(); bindBurger(); bindReveals(); bindTeaser(); bindBooking();
  route();
});
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
  if (!localStorage.getItem('sadaf-theme')) document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
});
