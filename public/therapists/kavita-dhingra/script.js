/* Dr. Kavita Dhingra — "The Parent's Guide" behaviour.
   Theme with memory, contents scroll-spy (IntersectionObserver — the
   platform's own), talk form -> WhatsApp deep link. No libraries. */

/* ---------- config: the only block to edit per client ---------- */
const CONFIG = {
  name: 'Dr. Kavita Dhingra',
  // Clinic line from the practice's Justdial listing (Tedhi Pulia, Lucknow).
  // The CRM row carries a different number — confirm with the client
  // before this page goes live.
  whatsapp: '918460386610',
};

/* ---------- theme (two-way with the boot script in <head>) ---------- */
const themeToggle = document.getElementById('theme-toggle');
themeToggle.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try { localStorage.setItem('kavita-theme', next); } catch (e) { console.warn('[theme] could not persist:', e); }
});

/* ---------- contents scroll-spy: the pill follows the part you read ---------- */
const links = [...document.querySelectorAll('.guide-link')];
const sections = links
  .map((l) => document.getElementById(l.getAttribute('href').slice(1)))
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
        for (const l of links) {
          const on = l.getAttribute('href') === '#' + top;
          if (on) l.setAttribute('aria-current', 'true');
          else l.removeAttribute('aria-current');
        }
      }
    },
    { rootMargin: '-92px 0px -55% 0px', threshold: [0, 0.2, 0.6] }
  );
  sections.forEach((s) => spy.observe(s));
}

/* ---------- talk form -> WhatsApp deep link ---------- */
(function initTalkForm() {
  const form = document.getElementById('talk-form');
  const errorOut = document.getElementById('talk-error');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const forWhom = form.for.value.trim();

    if (!name || !forWhom) {
      errorOut.textContent = 'The note needs your name, and who the visit is for.';
      for (const f of [form.name, form.for]) f.classList.toggle('invalid', !f.value.trim());
      return;
    }
    for (const f of [form.name, form.for]) f.classList.remove('invalid');
    errorOut.textContent = '';

    const note = [
      `Note to the centre — ${CONFIG.name}`,
      '',
      `Name: ${name}`,
      `For: ${forWhom}`,
    ];
    if (form.concern.value.trim()) note.push(`Noticed: ${form.concern.value.trim()}`);
    if (form.when.value.trim()) note.push(`Preferred time: ${form.when.value.trim()}`);
    note.push('', 'Please confirm the earliest available appointment. Thank you.');

    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(note.join('\n'))}`, '_blank', 'noopener');
    form.reset();
  });
})();
