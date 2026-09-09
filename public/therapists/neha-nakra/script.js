/* =====================================================================
   THE CLEAR PICTURE — behaviour for neha-nakra
   Hash router · dual theme · burger · reveals · assessment triage
   wizard (3 steps) · WhatsApp booking. No dependencies.
   ===================================================================== */
"use strict";

/* ---------- config (verify whatsapp on first call) ---------- */
const CONFIG = {
  whatsapp: "916327494247",          // from lead sheet — verify
  business: "Dr. Neha Nakra",
};

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

/* ---------- theme ---------- */
(function initTheme() {
  const saved = localStorage.getItem("nakra-theme");
  if (saved) document.documentElement.dataset.theme = saved;
  else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches)
    document.documentElement.dataset.theme = "dark";
})();
function bindTheme() {
  const btn = $("#themeToggle");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const cur = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = cur;
    localStorage.setItem("nakra-theme", cur);
  });
}

/* ---------- reveals ---------- */
function bindReveals() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("revealed"); io.unobserve(e.target); }
    });
  }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });
  $$("[data-reveal]").forEach(el => io.observe(el));
}

/* ---------- burger ---------- */
function bindBurger() {
  const burger = $("#burger"), nav = $("#mainNav");
  if (!burger || !nav) return;
  burger.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", (e) => {
    if (e.target.closest("a")) {
      nav.classList.remove("open");
      burger.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      nav.classList.remove("open");
      burger.classList.remove("open");
      burger.focus();
    }
  });
}

/* ---------- router ---------- */
function parseHash() {
  const raw = (location.hash || "#home").slice(1);
  const [path, query] = raw.split("?");
  const args = {};
  if (query) query.split("&").forEach(kv => {
    const [k, v = ""] = kv.split("=");
    args[decodeURIComponent(k)] = decodeURIComponent(v);
  });
  return { page: path || "home", args };
}
const TITLES = {
  home: "Dr. Neha Nakra — Clinical Psychologist & Psychometric Assessment, Apollo Noida",
  about: "About — Dr. Neha Nakra, Clinical Psychologist (RCI)",
  method: "The Method — Dr. Neha Nakra, Assessment Process",
  assessments: "Assessments — Dr. Neha Nakra, Noida",
  triage: "Find your assessment — Dr. Neha Nakra",
  faq: "FAQ — Dr. Neha Nakra",
  visit: "Book — Dr. Neha Nakra, Apollo Hospitals Noida",
};
function show(page) {
  const target = $(`#view-${page}`) || $("#view-home");
  $$(".view").forEach(v => v.classList.toggle("active", v === target));
  $$(".nav-link").forEach(a => a.classList.toggle("active", a.dataset.nav === (target.dataset.view || "home")));
  $$("[data-reveal]", target).forEach(el => el.classList.add("revealed"));
  window.scrollTo({ top: 0, behavior: "auto" });
  document.title = TITLES[page] || TITLES.home;
}
function bindRouter() {
  window.addEventListener("hashchange", () => show(parseHash().page));
  show(parseHash().page);
}

/* ---------- triage wizard ---------- */
const QUESTIONS = [
  {
    q: "Who is this for?",
    opts: [
      { key: "child-primary", label: "My child — primary school (6–11)" },
      { key: "child-senior",  label: "My child — middle/senior school (11+)" },
      { key: "teen",          label: "My teenager" },
      { key: "adult",         label: "Myself — an adult" },
    ],
  },
  {
    q: "What are you noticing most?",
    opts: [
      { key: "learning",   label: "Reading, writing or math is a hard struggle" },
      { key: "attention",  label: "Focus, sitting still, finishing anything" },
      { key: "social",     label: "Social communication differences" },
      { key: "inside",     label: "Worry, sadness, anger — the inside weather" },
      { key: "future",     label: "No struggle — stream & career direction" },
    ],
  },
  {
    q: "What do you need at the end of it?",
    opts: [
      { key: "school",     label: "Documentation the school/board will accept" },
      { key: "clarity",    label: "A clear answer — what is actually going on" },
      { key: "plan",       label: "A treatment / support plan" },
      { key: "self",       label: "Self-understanding for me or my child" },
    ],
  },
];

const OUTCOMES = {
  "learning":  { title: "Start with a <em>Learning Disability assessment</em>",
    body: "A learning struggle is the most consequential thing to test properly — because 'slow' and 'dyslexic' lead to opposite kinds of help. A cognitive + achievement battery separates the two in writing. Add the documentation goal (school/board) and the report is built for exactly that audience." },
  "attention": { title: "Start with an <em>ADHD assessment</em> — done differentially",
    body: "Attention complaints are the most commonly mislabelled. The right battery measures attention directly AND screens for the anxiety or learning issues that imitate it — so the answer, whichever way it lands, is trustworthy. Bring teacher inputs if you can; they sharpen the picture." },
  "social":    { title: "Start with an <em>Autism screening</em> pathway",
    body: "Social communication differences deserve a careful, gold-standard screening with a structured developmental history — never a checklist verdict. Where a fuller work-up is indicated, you'll get a clear referral path rather than a vague 'maybe'. Screening first is the proportionate, calm step." },
  "inside":    { title: "Start with an <em>Emotional & personality assessment</em>",
    body: "When the weather inside is the question, standardised emotional inventories (read together with clinical interview, never one score alone) give the answer depth — and hand any future therapist a running start. If therapy itself is what's needed, a first consultation may be enough; the honest version is decided in the room, not on this page." },
  "future":    { title: "Start with <em>Educational & career aptitude</em>",
    body: "Stream and career decisions shouldn't be family folklore. Aptitude-interest profiling maps how this particular mind actually works — and turns the class 8/10/12 decision into a data-informed conversation instead of an argument." },
};

function bindTriage() {
  const stage = $("#tStage"), result = $("#tResult");
  const optsBox = $("#tOpts"), qBox = $("#tQ");
  const label = $("#tLabel"), back = $("#tBack"), skip = $("#tSkip"), restart = $("#tRestart");
  if (!stage || !optsBox) return;
  let step = 0;
  const answers = [];

  function dots() {
    $$(".t-step-dot").forEach(d => {
      const n = +d.dataset.dot;
      d.classList.toggle("on", n === step + 1);
      d.classList.toggle("done", n <= step);
    });
  }
  function render() {
    dots();
    label.textContent = `STEP ${step + 1} OF 3`;
    back.hidden = step === 0;
    skip.hidden = step < 2;
    const Q = QUESTIONS[step];
    qBox.textContent = Q.q;
    optsBox.innerHTML = "";
    Q.opts.forEach(o => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "t-opt" + (answers[step] === o.key ? " on" : "");
      b.textContent = o.label;
      b.addEventListener("click", () => {
        answers[step] = o.key;
        $$(".t-opt", optsBox).forEach(x => x.classList.remove("on"));
        b.classList.add("on");
        setTimeout(() => {
          if (step < 2) { step++; render(); }
          else finish();
        }, 220);
      });
      optsBox.appendChild(b);
    });
  }
  function finish() {
    const noticing = answers[1] || "learning";
    const who = answers[0] || "child-primary";
    const goal = answers[2] || "clarity";
    const out = OUTCOMES[noticing] || OUTCOMES.learning;
    const whoLine = who.startsWith("adult") ? "For an adult, the same battery applies with calmer pacing."
      : who === "teen" ? "Teenagers get the same rigour with extra care that the process never feels like an exam they can fail."
      : "With young children, testing is paced playfully across sittings — fresh, fair, and fatigue-proof.";
    const goalLine = goal === "school" ? "Since school documentation is the goal, the report is formatted for boards and accommodations from page one."
      : goal === "plan" ? "Since a support plan is the goal, the recommendations section is where the real work happens."
      : goal === "self" ? "Since understanding is the goal, expect the feedback session to be the most valuable hour."
      : "Since clarity is the goal, you're exactly who assessment is for.";
    stage.hidden = true;
    result.hidden = false;
    $("#tResultTitle").innerHTML = out.title;
    $("#tResultBody").innerHTML = `${out.body} ${whoLine} ${goalLine}`;
    label.textContent = "COMPLETE";
    dots();
    $$(".t-step-dot").forEach(d => { d.classList.add("done"); d.classList.remove("on"); });
  }
  back.addEventListener("click", () => { if (step > 0) { step--; render(); } });
  skip.addEventListener("click", () => { location.hash = "#visit"; });
  restart.addEventListener("click", () => {
    step = 0; answers.length = 0;
    result.hidden = true; stage.hidden = false; render();
  });
  render();
}

/* ---------- booking → WhatsApp ---------- */
function bindBooking() {
  const form = $("#bookForm");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#fName");
    if (!name.value.trim()) {
      name.closest(".field").classList.add("invalid");
      name.focus();
      return;
    }
    name.closest(".field")?.classList.remove("invalid");
    const v = id => $(id).value;
    const lines = [
      `Hello, I'd like to book an appointment with ${CONFIG.business} (via your website).`,
      ``,
      `Name: ${v("#fName").trim()}`,
      `For: ${v("#fWho")}`,
      `Main question: ${v("#fConcern")}`,
      `Preferred slot: ${v("#fWhen")}`,
    ];
    if (v("#fNote").trim()) lines.push(`Note: ${v("#fNote").trim()}`);
    const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener");
  });
}

/* ---------- boot ---------- */
document.documentElement.classList.add("js");
document.addEventListener("DOMContentLoaded", () => {
  bindTheme();
  bindBurger();
  bindReveals();
  bindRouter();
  bindTriage();
  bindBooking();
});
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
  if (!localStorage.getItem('nakra-theme')) document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
});
