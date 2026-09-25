/* =====================================================================
   DR. ANJALI GUPTA — script.js
   Behaviour: chapter router (hash "pages"), light/dark theme with memory,
   mobile chapter drawer, booking form -> WhatsApp deep link, toasts.
   Written for a book-like single-file site: no frameworks, no build.
   ===================================================================== */

/* ---------- 0. Config — the only block to edit per client ---------- */
const CONFIG = {
  name: 'Dr. Anjali Gupta',
  // NOTE: WhatsApp number from the lead sheet — verify with the client
  // on the first call before this site goes live.
  whatsapp: '918480281171',
};

/* ---------- 1. Theme engine (two toggles: sidebar + topbar) ---------- */
(function initTheme() {
  const saved = localStorage.getItem('anjali-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.setAttribute('data-theme', saved || (prefersDark ? 'dark' : 'light'));

  function flip() {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('anjali-theme', next);
  }
  document.getElementById('themeToggle').addEventListener('click', flip);
  document.getElementById('themeToggleTop').addEventListener('click', flip);
})();

/* ---------- 2. Mobile chapter drawer (declared BEFORE the router so the
   router's closeDrawer() calls never hit an uninitialized binding) ---------- */
const burger = document.getElementById('burger');
const sidebar = document.getElementById('sidebar');

function closeDrawer() {
  sidebar.classList.remove('open');
  burger.setAttribute('aria-expanded', 'false');
}
burger.addEventListener('click', () => {
  const open = sidebar.classList.toggle('open');
  burger.setAttribute('aria-expanded', String(open));
});
/* tap outside the open drawer closes it */
document.addEventListener('click', (e) => {
  if (sidebar.classList.contains('open') && !sidebar.contains(e.target) && !burger.contains(e.target)) closeDrawer();
});
/* Escape closes the drawer */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeDrawer();
});

/* ---------- 3. Chapter router ------------------------------------------------
   Each <section class="view" data-view="…"> is one chapter. Hash routes:
   #home, #clinician, #working, #ledger, #words, #questions, #registry. */
(function initRouter() {
  const views = document.querySelectorAll('.view');
  const links = document.querySelectorAll('[data-nav]');

  function current() {
    const route = (location.hash || '#home').slice(1).split('?')[0] || 'home';
    return route;
  }

  function show(page) {
    let found = false;
    views.forEach((v) => {
      const match = v.dataset.view === page;
      v.classList.toggle('active', match);
      if (match) found = true;
    });
    if (!found) { show('home'); return; }
    links.forEach((l) => l.classList.toggle('active', l.dataset.nav === page));
    window.scrollTo({ top: 0, behavior: 'auto' });
    closeDrawer();
  }

  links.forEach((l) => l.addEventListener('click', (e) => {
    e.preventDefault();
    const target = l.dataset.nav;
    history.pushState(null, '', '#' + target);
    show(target);
  }));

  window.addEventListener('popstate', () => show(current()));
  show(current());
})();

/* ---------- 4. Registry form -> WhatsApp deep link ---------- */
(function initRegistry() {
  const form = document.getElementById('registryForm');
  const toast = document.getElementById('toast');
  let timer;

  function say(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('show'), 3800);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const forWhom = form.for.value.trim();
    const mode = form.mode.value;

    if (!name || !forWhom || !mode) {
      say('Please complete the name, “for whom”, and mode entries.');
      if (!name) form.name.classList.add('invalid');
      return;
    }
    form.name.classList.remove('invalid');

    /* compose the registry entry exactly as a front desk would read it */
    const entry = [
      `Registry entry — ${CONFIG.name}`,
      '',
      `Name: ${name}`,
      `For: ${forWhom}`,
      `Mode: ${mode}`,
    ];
    if (form.when.value.trim()) entry.push(`Preferred time: ${form.when.value.trim()}`);
    if (form.note.value.trim()) entry.push(`Note: ${form.note.value.trim()}`);
    entry.push('', 'Please confirm the earliest available slot. Thank you.');

    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(entry.join('\n'))}`, '_blank', 'noopener');
    say('Opening WhatsApp with your registry entry…');
    form.reset();
  });
})();
try {
  var sysTheme = window.matchMedia('(prefers-color-scheme: dark)');
  var followSystem = function (e) {
    if (!localStorage.getItem('anjali-theme')) document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
  };
  if (typeof sysTheme.addEventListener === 'function') sysTheme.addEventListener('change', followSystem);
  else if (typeof sysTheme.addListener === 'function') sysTheme.addListener(followSystem);
} catch (err) { /* theme-follow is progressive enhancement — must never break the page */ }