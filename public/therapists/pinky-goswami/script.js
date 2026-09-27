/* Dr. Pinky Goswami — "The Campus Board" behaviour.
   Theme with memory, register form -> WhatsApp deep link. No libraries. */

/* ---------- config: the only block to edit per client ---------- */
const CONFIG = {
  name: 'Dr. Pinky Goswami',
  // VERIFIED public clinic line (+91 76078 05161, 1wellnessclinic.com / Practo
  // listings, 2026-09-27) — reconfirm with the client before this site goes live.
  whatsapp: '917607805161',
};

/* ---------- theme ---------- */
const themeToggle = document.getElementById('theme-toggle');
themeToggle.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try { localStorage.setItem('pinky-theme', next); } catch (e) { console.warn('[theme] could not persist:', e); }
});

/* ---------- nav scroll-spy ---------- */
const navLinks = [...document.querySelectorAll('.board-nav a')];
const sections = navLinks
  .map((a) => document.getElementById(a.getAttribute('href').slice(1)))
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
        for (const a of navLinks) {
          if (a.getAttribute('href') === '#' + top) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        }
      }
    },
    { rootMargin: '-84px 0px -55% 0px', threshold: [0, 0.2, 0.6] }
  );
  sections.forEach((s) => spy.observe(s));
}

/* ---------- enrol form -> WhatsApp deep link ---------- */
(function initEnrol() {
  const form = document.getElementById('enrol-form');
  const errorOut = document.getElementById('enrol-error');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const forWhom = form.for.value.trim();
    const track = form.track.value;

    if (!name || !forWhom) {
      errorOut.textContent = 'The clinic needs a name, and who this is for.';
      for (const f of [form.name, form.for]) f.classList.toggle('invalid', !f.value.trim());
      return;
    }
    for (const f of [form.name, form.for]) f.classList.remove('invalid');
    errorOut.textContent = '';

    const entry = [
      `Clinic enquiry — ${CONFIG.name}`,
      '',
      `Name: ${name}`,
      `For: ${forWhom}`,
      `Track: ${track}`,
    ];
    entry.push('', 'Please confirm the earliest available slot. Thank you.');

    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(entry.join('\n'))}`, '_blank', 'noopener');
    form.reset();
  });
})();
