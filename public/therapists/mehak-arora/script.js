/* =====================================================================
   FIELD NOTES — behaviour for mehak-arora
   Hash router (with ?a= args) · dual theme · burger · reveal observer
   · age-band tabs · Feelings Guide translator · WhatsApp booking.
   No dependencies. Everything degrades gracefully without JS.
   ===================================================================== */
"use strict";

/* ---------- config (verify whatsapp on first call) ---------- */
const CONFIG = {
  whatsapp: "919805076238",          // from lead sheet — verify
  business: "Mehak Arora",
  mapQuery: "Sushant Lok, Gurugram",
};

/* ---------- tiny helpers ---------- */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

/* ---------- theme ---------- */
(function initTheme() {
  const saved = localStorage.getItem("mehak-theme");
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
    localStorage.setItem("mehak-theme", cur);
  });
}

/* ---------- reveal observer (html gets .js class first) ---------- */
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

/* ---------- router with ?a= args ---------- */
function parseHash() {
  // returns { page, args }
  const raw = (location.hash || "#home").slice(1);
  const [path, query] = raw.split("?");
  const args = {};
  if (query) query.split("&").forEach(kv => {
    const [k, v = ""] = kv.split("=");
    args[decodeURIComponent(k)] = decodeURIComponent(v);
  });
  const page = path || "home";
  return { page, args };
}
function show(page, args) {
  const target = $(`#view-${page}`) || $("#view-home");
  $$(".view").forEach(v => v.classList.toggle("active", v === target));
  $$(".nav-link").forEach(a => a.classList.toggle("active", a.dataset.nav === (target.dataset.view || "home")));
  // re-trigger reveal state on freshly shown view
  $$("[data-reveal]", target).forEach(el => el.classList.add("revealed"));
  window.scrollTo({ top: 0, behavior: "auto" });
  if (page === "services" && args && args.a) setBand(args.a);
  document.title = TITLES[page] || TITLES.home;
}
const TITLES = {
  home: "Mehak Arora — Child & Adolescent Clinical Psychologist, Sushant Lok Gurugram",
  about: "About Mehak — Mehak Arora, Child & Family Clinical Psychologist",
  approach: "What sessions look like — Mehak Arora, Gurugram",
  services: "Services by age — Mehak Arora, Child & Family Therapy",
  translator: "The Feelings Guide — Mehak Arora",
  faq: "Parent FAQ — Mehak Arora",
  visit: "Book a session — Mehak Arora, Sushant Lok Gurugram",
};
function bindRouter() {
  window.addEventListener("hashchange", () => {
    const { page, args } = parseHash();
    show(page, args);
  });
  // intercept nav clicks that carry data-args
  $$("[data-args]").forEach(a => {
    a.addEventListener("click", () => {
      const { page } = parseHash();
      // hash change will fire; but if already on page, apply manually
      setTimeout(() => {
        const { page: p, args } = parseHash();
        if (p === "services" && args.a) setBand(args.a);
      }, 0);
    });
  });
  const { page, args } = parseHash();
  show(page, args);
}

/* ---------- age-band tabs ---------- */
function setBand(band) {
  const valid = ["3-6", "7-12", "13-17", "family"];
  if (!valid.includes(band)) band = "3-6";
  $$(".age-tab").forEach(t => {
    const on = t.dataset.band === band;
    t.classList.toggle("active", on);
    t.setAttribute("aria-selected", String(on));
  });
  $$(".band").forEach(p => p.classList.toggle("active", p.dataset.bandPanel === band));
}
function bindTabs() {
  $$(".age-tab").forEach(t => t.addEventListener("click", () => setBand(t.dataset.band)));
}

/* ---------- Feelings Guide translator ---------- */
const FEELINGS = {
  tantrums: {
    label: "Volcano tantrums",
    mean: "Usually an overloaded nervous system, not a naughty child. Big feelings arrive faster than the words to hold them — so they come out as weather.",
    help: "In the room: we find the triggers (they're almost never random), then build your child's vocabulary and calming routine — and yours, for the storm minutes.",
  },
  sleep: {
    label: "Sleep battles",
    mean: "Night-time is when defences come down. Fear of the dark, of separation, or of the next school day often waits until the lights go out.",
    help: "In the room: a gentle map of what the bedtime resistance is protecting, a routine that engineers calm, and a plan you can start this week.",
  },
  school: {
    label: "School refusal",
    mean: "Rarely about laziness. It's the body refusing something the mouth can't name — a friendship rupture, a fear of failure, a teacher moment that stuck.",
    help: "In the room: we decode the specific threat, rebuild the child's sense of 'I can cope', and coordinate with school so adults pull the same rope.",
  },
  screens: {
    label: "Screen standoffs",
    mean: "Often the last battle your child can win. Screens are also genuine self-soothing — the question is what they're soothing.",
    help: "In the room: we work on what the escape is escaping from, then design limits the child helped write — the only limits that survive past Thursday.",
  },
  worries: {
    label: "Growing worries",
    mean: "Anxiety loves growing minds. What starts as one worry learns to recruit others — tummy aches, 'what if' chains, bedtime interrogations.",
    help: "In the room: age-appropriate CBT — worries get named, sized, argued with, and shrunk. You learn the exact phrases that help and the ones that feed.",
  },
  quiet: {
    label: "Going quiet",
    mean: "A quiet child is often the loudest alarm. Withdrawal protects something — a hurt, a shame, a feeling with no safe outlet.",
    help: "In the room: patience, side-by-side activity, and zero pressure to perform. The words come when the room feels safe — my job is the safety.",
  },
  anger: {
    label: "Anger with no address",
    mean: "Anger is a body-guard for softer feelings — hurt, unfairness, fear. Teens feel six things and express one.",
    help: "In the room: anger gets respected, not punished out. We find what it's guarding, and build a way to say the underneath-thing before it explodes.",
  },
  friends: {
    label: "Friendship trouble",
    mean: "For school-age children, friendship IS the weather. Exclusion or a broken best-friendship can masquerade as 'everything is fine, I don't want to go'.",
    help: "In the room: social decoding — what happened, what it meant, what to try. Confidence rebuilt from small wins, not pep talks.",
  },
  body: {
    label: "Tummy aches, no cause",
    mean: "The gut is a second brain that files stress reports. Medically-unexplained aches are real aches — the cause just isn't medical.",
    help: "In the room: we find the stressor behind the symptom, teach the body a new alarm volume, and loop in your paediatrician so everyone's calm about it.",
  },
  regress: {
    label: "Going backwards",
    mean: "Regression is a retreat to safer ground — often after a change: new sibling, new school, a loss, or tension at home.",
    help: "In the room: we find what changed, give the feeling a container, and quietly rebuild the milestones — without shaming the retreat.",
  },
};

function bindTeaser() {
  const chips = $$("#teaserChips .feel-chip");
  const answer = $("#teaserAnswer");
  if (!chips.length || !answer) return;
  chips.forEach(c => c.addEventListener("click", () => {
    chips.forEach(x => x.classList.remove("on"));
    c.classList.add("on");
    const f = FEELINGS[c.dataset.behaviour];
    if (!f) return;
    answer.innerHTML = `
      <div class="tr-card">
        <h4>${f.label}</h4>
        <p class="tr-mean">${f.mean}</p>
        <p><strong>What helps:</strong> ${f.help}</p>
      </div>`;
  }));
}

function bindGuide() {
  const chips = $$("#guideChips .feel-chip");
  const btn = $("#translateBtn");
  const result = $("#guideResult");
  if (!chips.length || !btn || !result) return;
  const chosen = new Set();
  chips.forEach(c => c.addEventListener("click", () => {
    const k = c.dataset.behaviour;
    if (chosen.has(k)) { chosen.delete(k); c.classList.remove("on"); }
    else { chosen.add(k); c.classList.add("on"); }
  }));
  btn.addEventListener("click", () => {
    if (!chosen.size) {
      result.innerHTML = `<div class="tr-empty"><p>pick at least one — even the small ones count</p></div>`;
      return;
    }
    const items = Array.from(chosen).map(k => FEELINGS[k]).filter(Boolean);
    const share = item => `
      <div class="tr-card">
        <h4>${item.label}</h4>
        <p class="tr-mean">${item.mean}</p>
        <p><strong>What helps:</strong> ${item.help}</p>
      </div>`;
    const patterns = items.length;
    result.innerHTML = `
      <div class="tr-out">
        <p class="tr-count">${patterns === 1 ? "1 pattern" : patterns + " patterns"} · your private reading</p>
        ${items.map(share).join("")}
        <div class="tr-card" style="border-style:dashed">
          <h4 style="color:var(--accent-ink)">The next step</h4>
          <p>Multiple patterns together is exactly what a first session untangles — not one behaviour, but the one knot underneath. <a href="#visit" data-nav="visit"><strong>Bring this list to a booking →</strong></a></p>
        </div>
      </div>`;
    // wire the CTA inside the injected HTML (router listens to hashchange already)
  });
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
      `Main concern: ${v("#fConcern")}`,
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
  bindTabs();
  bindTeaser();
  bindGuide();
  bindBooking();
});
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
  if (!localStorage.getItem('mehak-theme')) document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
});
