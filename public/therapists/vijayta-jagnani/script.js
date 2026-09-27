/* Ms. Vijayta Jagnani — "First-Name Basis" behaviour.
   Theme with memory (two-way with the boot script in <head>),
   hello form -> WhatsApp deep link. No libraries. */

/* ---------- config: the only block to edit per client ---------- */
const CONFIG = {
  name: 'Ms. Vijayta Jagnani',
  // CRM number — confirm with client before live
  whatsapp: '917941593585',
};

/* ---------- theme ---------- */
const themeToggle = document.getElementById('theme-toggle');
themeToggle.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try { localStorage.setItem('vijayta-theme', next); } catch (e) { console.warn('[theme] could not persist:', e); }
});

/* ---------- hello form -> WhatsApp deep link ---------- */
(function initHelloForm() {
  const form = document.getElementById('hello-form');
  const errorOut = document.getElementById('hello-error');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.elements.name.value.trim();
    const brings = form.elements.brings.value.trim();
    const when = form.elements.when.value.trim();

    if (!name || !brings) {
      errorOut.textContent = "A name, and a line about what brings you — that's all this needs.";
      for (const f of [form.elements.name, form.elements.brings]) f.classList.toggle('invalid', !f.value.trim());
      return;
    }
    for (const f of [form.elements.name, form.elements.brings]) f.classList.remove('invalid');
    errorOut.textContent = '';

    const message = [
      `Hello — I'd like to book a session with ${CONFIG.name}.`,
      '',
      `Name: ${name}`,
      `What brings me: ${brings}`,
    ];
    if (when) message.push(`Preferred time: ${when}`);
    message.push('', 'Please let me know the earliest available slot. Thank you.');

    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message.join('\n'))}`, '_blank', 'noopener');
    form.reset();
  });
})();
