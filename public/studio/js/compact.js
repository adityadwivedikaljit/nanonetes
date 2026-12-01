// At compact widths each tool gets the whole workspace, rather than a zero-width canvas.
(() => {
  const views = document.getElementById('workspace-views');
  const bench = document.getElementById('workbench');
  const shelf = document.getElementById('left');
  const compact = matchMedia('(max-width: 1024px)');
  function show(pane) {
    bench.dataset.pane = pane;
    for (const button of views.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.pane === pane));
    }
    if (pane === 'shelf') shelf.classList.remove('wx-collapsed');
  }
  for (const button of views.querySelectorAll('button')) {
    button.addEventListener('click', () => show(button.dataset.pane));
  }
  bench.querySelector('.rail').addEventListener('click', e => {
    if (compact.matches && e.target.closest('button[id^="tab-"]')) show(shelf.classList.contains('wx-collapsed') ? 'canvas' : 'shelf');
  });
  document.getElementById('wx-add-close').addEventListener('click', () => { if (compact.matches) show('canvas'); });
})();
