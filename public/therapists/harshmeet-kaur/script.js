/* Harshmeet Kaur — "The Listening Room" behaviour.
   Theme with memory, booking form -> WhatsApp deep link. No libraries. */

/* ---------- config: the only block to edit per client ---------- */
const CONFIG = {
  name: 'Harshmeet Kaur (PhD)',
  practice: 'Counselling With Harshmeet',
  // CRM number, not a verified public practice line —
  // confirm with the client before this site goes live.
  whatsapp: '919872788768',
};

/* ---------- theme (two-way with the boot script in <head>) ---------- */
const themeToggle = document.getElementById('theme-toggle');
themeToggle.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try { localStorage.setItem('harshmeet-theme', next); } catch (e) { console.warn('[theme] could not persist:', e); }
});

/* ---------- booking form -> WhatsApp deep link ---------- */
(function initBooking() {
  const form = document.getElementById('booking-form');
  const errorOut = document.getElementById('booking-error');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const bringing = form.bringing.value.trim();

    if (!name || !bringing) {
      errorOut.textContent = 'Two small things. Your name, and what brings you.';
      for (const f of [form.name, form.bringing]) f.classList.toggle('invalid', !f.value.trim());
      return;
    }
    for (const f of [form.name, form.bringing]) f.classList.remove('invalid');
    errorOut.textContent = '';

    const note = [
      `Sit with me — ${CONFIG.practice}`,
      '',
      `Name: ${name}`,
      `Bringing: ${bringing}`,
    ];
    if (form.when.value.trim()) note.push(`Preferred time: ${form.when.value.trim()}`);
    note.push('', 'Please tell me the earliest time you have. Thank you.');

    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(note.join('\n'))}`, '_blank', 'noopener');
    form.reset();
  });
})();
