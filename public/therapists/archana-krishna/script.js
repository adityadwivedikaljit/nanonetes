/* Dr. Archana Krishna — "The Prospectus" behaviour.
   Theme with memory, contents scroll-spy (IntersectionObserver — the
   platform's own), office register form -> WhatsApp deep link.
   No libraries. */

/* ---------- config: the only block to edit per client ---------- */
const CONFIG = {
  name: 'Dr. Archana Krishna',
  // CRM number — confirm with client before live.
  whatsapp: '919599042746',
};

/* ---------- theme (two-way with the boot script in <head>) ---------- */
const themeToggle = document.getElementById('theme-toggle');
themeToggle.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try { localStorage.setItem('archana-theme', next); } catch (e) { console.warn('[theme] could not persist:', e); }
});

/* ---------- contents scroll-spy: the strip follows the entry you read ---------- */
const contentsLinks = [...document.querySelectorAll('.contents-link')];
const watched = contentsLinks
  .map((link) => document.getElementById(link.getAttribute('href').slice(1)))
  .filter(Boolean);

if ('IntersectionObserver' in window && watched.length) {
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
        for (const link of contentsLinks) {
          const on = link.getAttribute('href') === '#' + top;
          if (on) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        }
      }
    },
    { rootMargin: '-92px 0px -55% 0px', threshold: [0, 0.2, 0.6] }
  );
  watched.forEach((s) => spy.observe(s));
}

/* ---------- office register form -> WhatsApp deep link ---------- */
(function initRegister() {
  const form = document.getElementById('office-form');
  const errorOut = document.getElementById('reg-error');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const forWhom = form.for.value.trim();
    const place = form.mode.value;

    if (!name || !forWhom) {
      errorOut.textContent = 'The register requires a name, and whom the consultation is for.';
      for (const f of [form.name, form.for]) f.classList.toggle('invalid', !f.value.trim());
      return;
    }
    for (const f of [form.name, form.for]) f.classList.remove('invalid');
    errorOut.textContent = '';

    const entry = [
      `Office register — ${CONFIG.name}`,
      '',
      `Name: ${name}`,
      `Consultation is for: ${forWhom}`,
      `Place: ${place}`,
    ];
    if (form.when.value.trim()) entry.push(`Preferred day or hour: ${form.when.value.trim()}`);
    entry.push('', 'Kindly confirm the earliest available appointment. Thank you.');

    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(entry.join('\n'))}`, '_blank', 'noopener');
    form.reset();
  });
})();
