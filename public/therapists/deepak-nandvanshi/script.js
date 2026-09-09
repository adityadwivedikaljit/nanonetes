/* =====================================================================
   THE WORKSHOP — behaviour for deepak-nandvanshi
   Router · dual theme · burger · reveals · 3-column thought record ·
   WhatsApp booking. No dependencies.
   ===================================================================== */
"use strict";

const CONFIG = {
  whatsapp: "919132562373",         // ← lead-sheet number; his site lists +91 92356 91635 — verify on first call
  business: "Dr. Deepak Nandvanshi",
};

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

(function initTheme() {
  const saved = localStorage.getItem("deepak-theme");
  if (saved) document.documentElement.dataset.theme = saved;
})();

const VIEWS = ["home", "bench", "craft", "record", "rooms", "questions", "visit"];
function route() {
  const raw = location.hash.slice(1) || "home";
  const name = raw.split("?")[0];
  const view = VIEWS.includes(name) ? name : "home";
  $$(".view").forEach(v => v.classList.toggle("active", v.dataset.view === view));
  $$("[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === view));
  document.title = (view === "home" ? "" : view.charAt(0).toUpperCase() + view.slice(1) + " · ") +
    "Dr. Deepak Nandvanshi — CBT Psychologist, Lucknow";
  window.scrollTo({ top: 0, behavior: "auto" });
}

/* ---------- signature tool: the thought record ---------- */
const PROMPTS = [
  "Say the thought out loud in the voice of a friend. Would you let a friend talk to you that way?",
  "What's the evidence FOR it — specifically, not vaguely? And what's the evidence AGAINST?",
  "What would you tell a colleague in exactly this spot, with exactly this thought?",
  "If the worst reading were true, what would you do next? (Notice: there IS a next.)",
  "What are you not saying in that thought — what's the fairer, fuller sentence?",
  "Ten years from now, what does this moment look like from there?",
];
let promptIdx = -1;
function bindRecord() {
  const btn = $("#recSubmit"); if (!btn) return;
  btn.addEventListener("click", () => {
    const sit = $("#recSit").value.trim();
    const th  = $("#recThought").value.trim();
    const fe  = $("#recFeel").value.trim();
    if (!sit || !th || !fe) { alert("Fill all three columns first — the structure only works whole."); return; }
    promptIdx = (promptIdx + 1 + Math.floor(Math.random() * 2)) % PROMPTS.length;
    $("#recPrompt").textContent = PROMPTS[promptIdx];
    $("#recExamine").hidden = false;
    $("#recExamine").scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
  const again = $("#recAnother");
  if (again) again.addEventListener("click", () => {
    promptIdx = (promptIdx + 1) % PROMPTS.length;
    $("#recPrompt").textContent = PROMPTS[promptIdx];
  });
}

/* booking */
function bindBooking() {
  const form = $("#bookForm"); if (!form) return;
  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = form.name.value.trim(), track = form.track.value, mode = form.mode.value;
    if (!name || !track || !mode) { alert("Please add your name, the door, and the mode."); return; }
    const lines = [
      `Hello ${CONFIG.business}, I found your website and would like to book a session.`,
      "",
      `Name: ${name}`,
      `Track: ${track}`,
      `Mode: ${mode}`,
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
    localStorage.setItem("deepak-theme", cur);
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
  bindRecord(); bindBooking();
  window.addEventListener("hashchange", route);
  route();
});
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
  if (!localStorage.getItem('deepak-theme')) document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
});
