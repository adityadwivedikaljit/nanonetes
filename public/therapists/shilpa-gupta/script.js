/* Dr. Shilpa Gupta — "The Studio Door" behaviour.
   Theme with memory, door-panel scroll-spy (IntersectionObserver — the
   platform's own), booking form -> WhatsApp deep link. No libraries. */

/* ---------- config: the only block to edit per client ---------- */
const CONFIG = {
  name: 'Dr. Shilpa Gupta',
  // Verified public line (EmoAid site): +91 8302 997 891 — reconfirm before live.
  whatsapp: '918302997891',
};

/* ---------- theme (two-way with the boot script in <head>) ---------- */
const themeToggle = document.getElementById('theme-toggle');
themeToggle.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try { localStorage.setItem('shilpa-theme', next); } catch (e) { console.warn('[theme] could not persist:', e); }
});

/* ---------- door-panel scroll-spy: the panel follows the page you read ---------- */
const links = [...document.querySelectorAll('.panel-nav a')];
const sections = links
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
        for (const a of links) {
          const on = a.getAttribute('href') === '#' + top;
          if (on) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        }
      }
    },
    { rootMargin: '-40px 0px -55% 0px', threshold: [0, 0.2, 0.6] }
  );
  sections.forEach((s) => spy.observe(s));
}

/* ---------- booking form -> WhatsApp deep link ---------- */
(function initBooking() {
  const form = document.getElementById('booking-form');
  const errorOut = document.getElementById('booking-error');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const forWhom = form.for.value.trim();
    const mode = form.mode.value;

    if (!name || !forWhom) {
      errorOut.textContent = 'The note needs a name, and who the session is for — that is all the door asks.';
      for (const f of [form.name, form.for]) f.classList.toggle('invalid', !f.value.trim());
      return;
    }
    for (const f of [form.name, form.for]) f.classList.remove('invalid');
    errorOut.textContent = '';

    const note = [
      `Step-in note — ${CONFIG.name}`,
      '',
      `Name: ${name}`,
      `For: ${forWhom}`,
      `Meeting: ${mode}`,
    ];
    if (form.when.value.trim()) note.push(`Preferred day: ${form.when.value.trim()}`);
    note.push('', 'Please confirm the earliest available slot. Thank you.');

    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(note.join('\n'))}`, '_blank', 'noopener');
    form.reset();
  });
})();
