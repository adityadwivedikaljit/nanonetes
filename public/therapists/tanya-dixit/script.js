/* =====================================================================
   THE COLOUR OF FEELING — behaviour for tanya-dixit
   Hash router (with ?r= room deep-links) · dual theme · burger ·
   reveals · mood swatches (affect labelling) · room tabs ·
   WhatsApp booking. No dependencies.
   ===================================================================== */
"use strict";

/* ---------- config (verify whatsapp on first call) ---------- */
const CONFIG = {
  whatsapp: "918554611368",          // from lead sheet — verify
  business: "Dr. Tanya Dixit",
};

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

/* ---------- theme ---------- */
(function initTheme() {
  const saved = localStorage.getItem("tanya-theme");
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
    localStorage.setItem("tanya-theme", cur);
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
  home: "Dr. Tanya Dixit — Counselling Psychologist (PhD), Lucknow · Art Therapy",
  about: "The Listener — Dr. Tanya Dixit, Lucknow",
  rooms: "The Rooms — Dr. Tanya Dixit: Anxiety, OCD, Marriage, Children, Art Therapy",
  gallery: "The Gallery — Art Therapy with Dr. Tanya Dixit",
  approach: "Approach — Dr. Tanya Dixit",
  faq: "FAQ — Dr. Tanya Dixit",
  visit: "Begin a conversation — Dr. Tanya Dixit, Lucknow",
};
function show(page, args) {
  const target = $(`#view-${page}`) || $("#view-home");
  $$(".view").forEach(v => v.classList.toggle("active", v === target));
  $$(".nav-link").forEach(a => a.classList.toggle("active", a.dataset.nav === (target.dataset.view || "home")));
  $$("[data-reveal]", target).forEach(el => el.classList.add("revealed"));
  window.scrollTo({ top: 0, behavior: "auto" });
  if (page === "rooms" && args && args.r) setRoom(args.r);
  document.title = TITLES[page] || TITLES.home;
}
function bindRouter() {
  window.addEventListener("hashchange", () => show(parseHash().page, parseHash().args));
  show(parseHash().page, parseHash().args);
}

/* ---------- room tabs ---------- */
function setRoom(room) {
  const valid = ["anxiety", "ocd", "marriage", "children", "art"];
  if (!valid.includes(room)) room = "anxiety";
  $$(".room-tab").forEach(t => {
    const on = t.dataset.room === room;
    t.classList.toggle("active", on);
    t.setAttribute("aria-selected", String(on));
  });
  $$(".room").forEach(p => p.classList.toggle("active", p.dataset.roomPanel === room));
}
function bindRooms() {
  $$(".room-tab").forEach(t => t.addEventListener("click", () => setRoom(t.dataset.room)));
  $$(".room-card").forEach(c => c.addEventListener("click", () => {
    // cards already navigate via hash; ensure room applies if same page
    setTimeout(() => {
      const { page, args } = parseHash();
      if (page === "rooms" && args.r) setRoom(args.r);
    }, 0);
  }));
}

/* ---------- mood swatches (affect labelling) ---------- */
const MOODS = {
  grey: {
    reply: "<strong>Heavy and flat</strong> is a real colour, and it deserves a real response — not a pep talk. Depression and burnout live here. In Dr. Dixit's room, 'flat' gets taken seriously, gently, and structurally.",
    go: "The Anxiety & low-mood conversation is a good first door →",
  },
  blue: {
    reply: "<strong>Worry</strong> that follows you home is exhausting company. The good news: anxious minds respond unusually well to structured, evidence-based counselling — and Dr. Dixit has spent nine years with exactly these minds.",
    go: "Start in the Anxiety room →",
  },
  red: {
    reply: "<strong>Frayed</strong> — quick to spark, quick to guilt. Anger is usually a body-guard for softer feelings: hurt, unfairness, fear. Marriage rooms and individual rooms both work with this colour.",
    go: "The Marriage room, or an individual conversation →",
  },
  gold: {
    reply: "<strong>Running on empty</strong> — the smile that costs more each day. Low mood and exhaustion deserve the same seriousness as any injury. Bring it into the room before it becomes the wallpaper.",
    go: "Begin with one honest conversation →",
  },
  many: {
    reply: "<strong>All at once</strong> — when every feeling arrives together, words arrive last. This is precisely where <strong>art therapy</strong> earns its keep: colour and form can say what sentences can't hold yet. No talent required.",
    go: "Visit the Art therapy room →",
  },
};
function bindMoods() {
  const swatches = $$("#swatches .swatch");
  const reply = $("#moodReply");
  if (!swatches.length || !reply) return;
  swatches.forEach(sw => sw.addEventListener("click", () => {
    swatches.forEach(x => x.classList.remove("on"));
    sw.classList.add("on");
    const m = MOODS[sw.dataset.mood];
    if (!m) return;
    reply.innerHTML = `
      <p class="mood-answer">${m.reply}
      <a class="mood-go" href="#rooms?r=${sw.dataset.mood === 'blue' ? 'anxiety' : sw.dataset.mood === 'many' ? 'art' : sw.dataset.mood === 'red' ? 'marriage' : 'anxiety'}" data-nav="rooms">${m.go}</a></p>`;
  }));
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
      `Hello ${CONFIG.business}, I found your website and would like to book a session.`,
      ``,
      `Name: ${v("#fName").trim()}`,
      `For: ${v("#fWho")}`,
      `Starting room: ${v("#fConcern")}`,
      `Preferred time: ${v("#fWhen")}`,
      `Mode: ${v("#fMode")}`,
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
  bindRooms();
  bindMoods();
  bindBooking();
});
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
  if (!localStorage.getItem('tanya-theme')) document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
});
