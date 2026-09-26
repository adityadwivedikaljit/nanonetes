/* Dr. Aarushi Dewan — "The Case File" behaviour.
   Theme with memory, tab scroll-spy (IntersectionObserver — the platform's
   own), register form -> WhatsApp deep link. No libraries. */

/* ---------- config: the only block to edit per client ---------- */
const CONFIG = {
  name: 'Dr. Aarushi Dewan',
  // VERIFIED public practice line (+91 81128 11279, Practo/LinkedIn 2026-09-27).
  // The lead-sheet number (6484963282) is contradicted by public sources —
  // reconfirm with the client on the first call before this site goes live.
  whatsapp: '918112811279',
};

/* ---------- theme (two-way with the boot script in <head>) ---------- */
const themeToggle = document.getElementById('theme-toggle');
themeToggle.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try { localStorage.setItem('aarushi-theme', next); } catch (e) { console.warn('[theme] could not persist:', e); }
});

/* ---------- tab scroll-spy: the ribbon follows the record you read ---------- */
const tabs = [...document.querySelectorAll('.tab')];
const sections = tabs
  .map((t) => document.getElementById(t.getAttribute('href').slice(1)))
  .filter(Boolean);

if ('IntersectionObserver' in window && sections.length) {
  const visible = new Map();
  const spy = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.set(entry.target.id, entry.intersectionRatio);
        else visible.delete(entry.target.id);
      }
      let top = null;
      for (const [id, ratio] of visible) {
        if (top === null || ratio > visible.get(top)) top = id;
      }
      if (top) {
        for (const t of tabs) {
          const on = t.getAttribute('href') === '#' + top;
          if (on) t.setAttribute('aria-current', 'true');
          else t.removeAttribute('aria-current');
        }
      }
    },
    { rootMargin: '-90px 0px -55% 0px', threshold: [0, 0.2, 0.6] }
  );
  sections.forEach((s) => spy.observe(s));
}

/* ---------- register form -> WhatsApp deep link ---------- */
(function initRegister() {
  const form = document.getElementById('register-form');
  const errorOut = document.getElementById('reg-error');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const forWhom = form.for.value.trim();
    const mode = form.mode.value;

    if (!name || !forWhom) {
      errorOut.textContent = 'The register needs a name, and who the session is for.';
      for (const f of [form.name, form.for]) f.classList.toggle('invalid', !f.value.trim());
      return;
    }
    for (const f of [form.name, form.for]) f.classList.remove('invalid');
    errorOut.textContent = '';

    const entry = [
      `Register entry — ${CONFIG.name}`,
      '',
      `Name: ${name}`,
      `For: ${forWhom}`,
      `Mode: ${mode}`,
    ];
    if (form.when.value.trim()) entry.push(`Preferred time: ${form.when.value.trim()}`);
    entry.push('', 'Please confirm the earliest available slot. Thank you.');

    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(entry.join('\n'))}`, '_blank', 'noopener');
    form.reset();
  });
})();
