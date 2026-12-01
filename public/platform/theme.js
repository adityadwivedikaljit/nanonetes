(() => {
  let stored;
  try { stored = localStorage.getItem('nanonetes-theme'); } catch {}
  document.documentElement.dataset.theme = ['dark','light'].includes(stored) ? stored : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
})();
