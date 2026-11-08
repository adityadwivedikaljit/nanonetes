/* Shared header behaviour: hamburger toggle for both brand and battery pages. */
(function () {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  // close after choosing a destination
  nav.addEventListener("click", (e) => {
    if (e.target.closest("a")) {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
  // Escape closes, focus returns to the toggle
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.focus();
    }
  });
})();

/* theme toggle (brand + battery headers) */
const tbtn = document.getElementById("theme-toggle");
if (tbtn) tbtn.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  try { localStorage.setItem("nanonetes-theme", next); } catch (e) {}
});

/* ISSUE-64 (CEO 2026-11-04): the Studio link — ADMIN-ONLY. The nav renders
 * it only when a signed-in user holds the admin claim (NN_AUTH.isAdmin);
 * everyone else never sees the door. Subtle reveal so its arrival reads as
 * a small event, not a layout jump. */
(function () {
  const nav = document.getElementById("site-nav");
  if (!nav) return;
  const reveal = () => {
    if (!(window.NN_AUTH && window.NN_AUTH.isAdmin && window.NN_AUTH.isAdmin())) return;
    if (document.getElementById("nav-studio")) return;
    const a = document.createElement("a");
    a.href = "/studio/";
    a.id = "nav-studio";
    a.className = "nav-studio";
    a.textContent = "Studio";
    const contact = nav.querySelector('a[href="#contact"]');
    nav.insertBefore(a, contact || nav.lastElementChild);
  };
  if (window.NN_AUTH && window.NN_AUTH.onAuth) window.NN_AUTH.onAuth(reveal);
  else { window.addEventListener("load", reveal); setTimeout(reveal, 1200); }
})();

/* ISSUE-64: the subtle-life pass — restrained motion for the brand page.
 * Typography-first law holds: no boxes, no decorations; the type itself
 * arrives. (a) the hero lines rise softly on load, staggered; (b) sections
 * reveal once on first scroll into view; (c) the brand dot breathes. */
(function () {
  const style = document.createElement("style");
  style.textContent = [
    "@media (prefers-reduced-motion: reduce){.rise,.reveal{opacity:1!important;transform:none!important;transition:none!important}.brand-dot{animation:none!important}}",
    ".rise{opacity:0;transform:translateY(14px);animation:nn-rise .7s cubic-bezier(.2,.7,.2,1) forwards}",
    "@keyframes nn-rise{to{opacity:1;transform:none}}",
    ".reveal{opacity:0;transform:translateY(18px);transition:opacity .8s cubic-bezier(.2,.7,.2,1),transform .8s cubic-bezier(.2,.7,.2,1)}",
    ".reveal.in{opacity:1;transform:none}",
    ".brand-dot{animation:nn-breathe 3.2s ease-in-out infinite;transform-origin:center}",
    "@keyframes nn-breathe{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.25);opacity:.75}}",
  ].join("");
  document.head.append(style);

  // (a) stagger the manifesto hero's children on load
  const hero = document.querySelector(".manifesto");
  if (hero) [...hero.children].forEach((child, i) => {
    child.classList.add("rise");
    child.style.animationDelay = (0.14 * i) + "s";
  });

  // (b) reveal sections once on first intersection.
  // A section that starts [hidden] has no layout box, so the observer never
  // fires for it — on the instrument runner the brief/run/results sections are
  // shown later by the engine and stayed at opacity 0 (unreadable). Hidden
  // sections are watched for their 'hidden' attribute instead, and revealed the
  // moment the engine shows them.
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }
  }, { threshold: 0.12 });
  const watch = new MutationObserver((muts) => {
    for (const m of muts) {
      const t = m.target;
      if (t instanceof HTMLElement && !t.hidden && t.classList.contains("reveal")) {
        t.classList.add("in");
        // MutationObserver has no unobserve() — this threw on every page that
        // reveals a [hidden] section (the instrument runner, every trial).
        watch.disconnect();
        break;
      }
    }
  });
  document.querySelectorAll("section, footer").forEach((s) => {
    s.classList.add("reveal");
    if (s.hidden) {
      watch.observe(s, { attributes: true, attributeFilter: ["hidden"] });
    } else {
      io.observe(s);
    }
  });

  // (c) the wordmark's dot breathes (it lives on .wordmark::before)
  const dotStyle = document.createElement("style");
  dotStyle.textContent = ".wordmark::before{animation:nn-breathe 3.2s ease-in-out infinite;transform-origin:center}@media (prefers-reduced-motion: reduce){.wordmark::before{animation:none!important}}";
  document.head.append(dotStyle);
})();
