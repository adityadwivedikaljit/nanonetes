/* =====================================================================
   THE MIND MAPPERS ATLAS — behaviour for priyanka-srivastava
   Router · dual theme · burger · reveals · territory atlas · booking.
   ===================================================================== */
"use strict";

const CONFIG = {
  whatsapp: "917339050908",         // ← lead-sheet number; her Instagram lists +91 9560388966 — verify on first call
  business: "Dr. Priyanka Srivastava",
};

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

(function initTheme() {
  const saved = localStorage.getItem("priyanka-theme");
  if (saved) document.documentElement.dataset.theme = saved;
})();

const VIEWS = ["home", "founder", "atlas", "trust", "questions", "visit"];
function route() {
  const raw = location.hash.slice(1) || "home";
  const name = raw.split("?")[0];
  const view = VIEWS.includes(name) ? name : "home";
  $$(".view").forEach(v => v.classList.toggle("active", v.dataset.view === view));
  $$("[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === view));
  document.title = (view === "home" ? "" : view.charAt(0).toUpperCase() + view.slice(1) + " · ") +
    "Mind Mappers — Dr. Priyanka Srivastava, Noida";
  window.scrollTo({ top: 0, behavior: "auto" });
}

/* territory atlas */
const TERR = {
  assessment: ["The Testing Bench",
    "Testing here starts with your question — school placement, diagnosis, memory concerns, personality clarity — and selects only the instruments that answer it. A feedback sitting walks you through the results in plain language; the written report is yours to keep and share."],
  therapy: ["The Consulting Rooms",
    "Individual therapy for anxiety, depression, adjustment and burnout — paced at clinic pace, which is to say: unhurried. Adults and older adults; family members included when the work calls for them."],
  rehab: ["The Long Road",
    "Rehabilitation psychology is the patient discipline: recovery after illness, injury and long treatment. Function first, then routine, then meaning — with the family taught how to help without burning out."],
  training: ["The Workshop",
    "Internships and supervised training in psychometric testing, report-writing and case work — the training Mind Mappers' own reviewers describe in their testimonials. Enquiries from psychology students welcome."],
};
function bindAtlas() {
  $$(".territory").forEach(t => t.addEventListener("click", () => {
    const d = TERR[t.dataset.terr]; if (!d) return;
    $("#tdTitle").textContent = d[0];
    $("#tdBody").textContent = d[1];
    $("#terrDetail").hidden = false;
    $("#terrDetail").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }));
  const close = $("#terrClose");
  if (close) close.addEventListener("click", () => { $("#terrDetail").hidden = true; });
}

function bindBooking() {
  const form = $("#bookForm"); if (!form) return;
  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = form.name.value.trim(), terr = form.terr.value, mode = form.mode.value;
    if (!name || !terr || !mode) { alert("Please add your name, territory, and mode."); return; }
    const lines = [
      `Hello ${CONFIG.business} (Mind Mappers), I found your website and would like to book a consultation.`,
      "",
      `Name: ${name}`,
      `Territory: ${terr}`,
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
    localStorage.setItem("priyanka-theme", cur);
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
  bindAtlas(); bindBooking();
  window.addEventListener("hashchange", route);
  route();
});
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
  if (!localStorage.getItem('priyanka-theme')) document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
});
