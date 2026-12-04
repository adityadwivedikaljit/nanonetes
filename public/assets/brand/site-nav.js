// Shared site navigation behaviour. The menu itself is CSS (hover and focus);
// this file only handles the touch drawer, the theme control and the scroll state.
(() => {
  const head = document.querySelector('.nn-head');
  if (!head) return;
  document.documentElement.classList.add('nn-nav-ready');

  const burger = head.querySelector('.nn-burger');
  const close = () => {
    document.body.classList.remove('nn-nav-open');
    burger?.setAttribute('aria-expanded', 'false');
  };
  burger?.addEventListener('click', () => {
    const open = document.body.classList.toggle('nn-nav-open');
    burger.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  matchMedia('(min-width: 1181px)').addEventListener('change', close);
  head.addEventListener('click', (e) => { if (e.target.closest('.nn-main a')) close(); });

  // Theme control: one owner for the whole public site.
  const theme = head.querySelector('#theme-toggle');
  if (theme && !window.__nnThemeBound) {
    window.__nnThemeBound = true;
    const apply = () => {
      const dark = document.documentElement.getAttribute('data-theme') === 'dark';
      theme.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    };
    apply();
    theme.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('nanonetes-theme', next); } catch {}
      apply();
    });
  }


  // The phone chapter index starts closed; a reader opens it when needed.
  const rail = document.querySelector('.rail details');
  if (rail) {
    const railMobile = matchMedia('(max-width: 760px)');
    const sizeRail = () => { rail.open = !railMobile.matches; };
    sizeRail();
    railMobile.addEventListener('change', sizeRail);
    rail.addEventListener('click', (e) => { if (railMobile.matches && e.target.closest('a')) rail.open = false; });
  }

  const onScroll = () => head.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
