/* =====================================================================
   AAROHAN — script.js
   Behaviour: hash router (SPA "pages"), light/dark theme with memory,
   the audience switcher (signature interaction), scroll reveals,
   mobile nav, FAQ accordion polish, booking form -> WhatsApp deep link.
   No frameworks, no build step. Everything runs offline from this file.
   ===================================================================== */

/* ---------- 0. JS flag — reveal animations only hide content when JS runs,
   so a no-JS visitor (or a failed script) still sees everything ---------- */
document.documentElement.classList.add('js');

/* ---------- 0b. Site config — the only block to edit per client ---------- */
const CONFIG = {
  clinicName: 'Aarohan',
  clinician: 'Dr. Aprajita Khanna',
  // NOTE: WhatsApp number from the lead sheet — verify with the client
  // on the first call before this site goes live.
  whatsapp: '917799086233',
};

/* ---------- 1. Theme engine ---------- */
(function initTheme() {
  const saved = localStorage.getItem('arohan-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', theme);

  document.getElementById('themeToggle').addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('arohan-theme', next);
  });
})();

/* ---------- 2. Hash router ---------------------------------------------------
   Each <section class="view" data-view="…"> is one full "page".
   Routes look like #services or #services?a=teen (the ?a=… param is read
   by the audience switcher). Views fade in via CSS animation.            */
(function initRouter() {
  const views = document.querySelectorAll('.view');
  const navLinks = document.querySelectorAll('[data-nav]');
  let pendingAudience = null; // set by data-jump links, consumed on arrival

  function parseHash() {
    const raw = (location.hash || '#home').slice(1);
    const [route, query] = raw.split('?');
    const page = route || 'home';
    const params = new URLSearchParams(query || '');
    return { page, params };
  }

  function show(page, params) {
    let target = null;
    views.forEach((v) => {
      const match = v.dataset.view === page;
      v.classList.toggle('active', match);
      if (match) target = v;
    });
    if (!target) { // unknown route -> fall back to home
      show('home');
      return;
    }
    navLinks.forEach((l) => {
      l.classList.toggle('active', l.dataset.nav === page);
    });
    // services may arrive with an audience pre-selected (#services?a=teen)
    if (page === 'services' && params && params.get('a')) {
      pendingAudience = params.get('a');
      setAudience(pendingAudience);
    }
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    document.getElementById('app').setAttribute('aria-live', 'polite');
  }

  // internal links use data-nav so the router handles them + updates hash
  navLinks.forEach((l) => l.addEventListener('click', (e) => {
    e.preventDefault();
    const target = l.dataset.nav;
    // an audience jump (home cards -> services) rides along as #services?a=…
    if (l.dataset.jump) {
      history.pushState(null, '', `#services?a=${l.dataset.jump}`);
      show('services', new URLSearchParams('a=' + l.dataset.jump));
    } else {
      history.pushState(null, '', '#' + target);
      show(target);
    }
    closeMobileNav();
  }));

  window.addEventListener('popstate', () => show(parseHash().page, parseHash().params));

  /* ---------- 3. Audience switcher (Services page) -------------------------
     Tabs swap the visible panel AND rewrite the hash (#services?a=adult),
     so a family arriving from a Home card lands on their own panel.
     Declared before the initial show() call so a first-load
     #services?a=… URL can never hit an uninitialized binding.      */
  const tabs = document.querySelectorAll('.aud-tab');
  const panels = document.querySelectorAll('.aud-panel');

  function setAudience(key) {
    if (!document.querySelector(`.aud-tab[data-aud="${key}"]`)) return;
    tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.aud === key)));
    panels.forEach((p) => { p.hidden = p.dataset.aud !== key; });
  }

  tabs.forEach((t) => t.addEventListener('click', () => {
    setAudience(t.dataset.aud);
    history.replaceState(null, '', `#services?a=${t.dataset.aud}`);
  }));

  const initial = parseHash();
  show(initial.page, initial.params);
})();

/* ---------- 4. Mobile nav ---------- */
const burger = document.getElementById('burger');
const mainNav = document.getElementById('mainNav');

function closeMobileNav() {
  mainNav.classList.remove('open');
  burger.setAttribute('aria-expanded', 'false');
}
burger.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  burger.setAttribute('aria-expanded', String(open));
});

/* ---------- 5. Header shadow on scroll ---------- */
(function initHeaderShadow() {
  const header = document.getElementById('siteHeader');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ---------- 6. Scroll reveals ---------- */
(function initReveals() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
})();

/* ---------- 7. Booking form -> WhatsApp deep link ---------- */
(function initForm() {
  const form = document.getElementById('bookForm');
  const toast = document.getElementById('toast');
  let toastTimer;

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3800);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const who = form.who.value;
    const mode = form.mode.value;

    // light validation — the two questions that actually matter
    if (!name || !who || !mode) {
      showToast('Please add your name, who the session is for, and the mode.');
      if (!name) form.name.classList.add('invalid');
      return;
    }
    form.name.classList.remove('invalid');

    // compose a tidy WhatsApp message with everything the clinic needs
    const lines = [
      `Hello ${CONFIG.clinician.replace('Dr. ', 'Dr. ')},`,
      `I'd like to book a consultation at ${CONFIG.clinicName}.`,
      '',
      `Name: ${name}`,
      `For: ${who}`,
      `Mode: ${mode}`,
    ];
    if (form.phone.value.trim()) lines.push(`Phone: ${form.phone.value.trim()}`);
    if (form.when.value.trim()) lines.push(`Preferred time: ${form.when.value.trim()}`);
    if (form.msg.value.trim()) lines.push(`Note: ${form.msg.value.trim()}`);

    const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener');
    showToast('Opening WhatsApp with your details…');
    form.reset();
  });
})();

/* ---------- 8. Footer year ---------- */
document.getElementById('year').textContent = new Date().getFullYear();

try {
  var sysTheme = window.matchMedia('(prefers-color-scheme: dark)');
  var followSystem = function (e) {
    if (!localStorage.getItem('arohan-theme')) document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
  };
  if (typeof sysTheme.addEventListener === 'function') sysTheme.addEventListener('change', followSystem);
  else if (typeof sysTheme.addListener === 'function') sysTheme.addListener(followSystem);
} catch (err) { /* theme-follow is progressive enhancement — must never break the page */ }