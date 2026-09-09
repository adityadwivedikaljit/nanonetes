/* =====================================================================
   THE REHEARSAL ROOM — behaviour for shireen-dargan
   Router · dual theme (stage/rehearsal) · curtain rise · reveals ·
   WhatsApp booking. No dependencies.
   ===================================================================== */
"use strict";

const CONFIG = {
  whatsapp: "917735896042",         // ← lead-sheet number; verify on first call
  business: "Ms. Shireen Dargan",
};

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

(function initTheme() {
  const saved = localStorage.getItem("shireen-theme");
  if (saved) document.documentElement.dataset.theme = saved;
  // default is dark (data-theme="dark" in HTML) — the stage
})();

const VIEWS = ["home", "studio", "method", "firstclass", "questions", "visit"];
function route() {
  const raw = location.hash.slice(1) || "home";
  const name = raw.split("?")[0];
  const view = VIEWS.includes(name) ? name : "home";
  $$(".view").forEach(v => v.classList.toggle("active", v.dataset.view === view));
  $$("[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === view));
  document.title = (view === "home" ? "" : view.charAt(0).toUpperCase() + view.slice(1) + " · ") +
    "Ms. Shireen Dargan — Drama & Movement Therapy, Gurugram";
  window.scrollTo({ top: 0, behavior: "auto" });
}

/* curtain rise — one orchestrated entrance, once per load */
function riseCurtain() {
  const stage = $(".hero-stage");
  if (!stage) return;
  setTimeout(() => stage.classList.add("risen"), 350);
}

function bindBooking() {
  const form = $("#bookForm"); if (!form) return;
  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = form.name.value.trim(), who = form.who.value, mode = form.mode.value;
    if (!name || !who || !mode) { alert("Please add your name, who it's for, and what draws you here."); return; }
    const lines = [
      `Hello ${CONFIG.business}, I found your website and would like to book a session.`,
      "",
      `Name: ${name}`,
      `For: ${who}`,
      `Drawn by: ${mode}`,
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
    localStorage.setItem("shireen-theme", cur);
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
  riseCurtain();
});
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
  if (!localStorage.getItem('shireen-theme')) document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
});
