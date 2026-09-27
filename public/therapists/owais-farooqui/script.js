/* Dr. Owais Akram Farooqui — "The Quarter-Century Spine" behaviour.
   Theme with memory, spine scroll-spy (IntersectionObserver — the
   platform's own), register form -> WhatsApp deep link. No libraries. */

/* ---------- config: the only block to edit per client ---------- */
const CONFIG = {
  name: 'Dr. Owais Akram Farooqui',
  // CRM number — confirm with client before live.
  whatsapp: '918064012708',
};

/* ---------- theme (two-way with the boot script in <head>) ---------- */
const themeToggle = document.getElementById('theme-toggle');
themeToggle.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try { localStorage.setItem('owais-theme', next); } catch (e) { console.warn('[theme] could not persist:', e); }
});

/* ---------- spine scroll-spy: the index follows the entry you read ---------- */
const links = [...document.querySelectorAll('.index-link')];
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
    { rootMargin: '-96px 0px -55% 0px', threshold: [0, 0.2, 0.6] }
  );
  sections.forEach((s) => spy.observe(s));
}

/* ---------- register form -> WhatsApp deep link ---------- */
(function initRegister() {
  const form = document.getElementById('register-form');
  const errorOut = document.getElementById('reg-error');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    // form.elements (not form.<name>) — HTMLFormElement's own `name`
    // property would shadow a control called "name".
    const nameField = form.elements.name;
    const forField = form.elements.for;
    const name = nameField.value.trim();
    const forWhom = forField.value.trim();
    const mode = form.elements.mode.value;

    if (!name || !forWhom) {
      errorOut.textContent = 'An entry needs a name, and who the session is for.';
      nameField.classList.toggle('invalid', !name);
      forField.classList.toggle('invalid', !forWhom);
      return;
    }
    nameField.classList.remove('invalid');
    forField.classList.remove('invalid');
    errorOut.textContent = '';

    const entry = [
      `Register entry — ${CONFIG.name}`,
      '',
      `Name: ${name}`,
      `For: ${forWhom}`,
      `Mode: ${mode}`,
    ];
    if (form.elements.when.value.trim()) entry.push(`Preferred time: ${form.elements.when.value.trim()}`);
    entry.push('', 'Please confirm the earliest available slot. Thank you.');

    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(entry.join('\n'))}`, '_blank', 'noopener');
    form.reset();
  });
})();
