// Add Elements / Catalogue. Only the index is shared across searches. Source
// bytes stay outside Studio's document; every live specimen has an opaque origin.
(() => {
  const S = window.Studio;
  const { el } = S;
  const base = new URL('/studio/canon-data/', location.origin);
  const pageSize = 6;
  const packs = new Map();
  const filters = { category: '', subcategory: '', group: '', query: '', page: 0 };
  const number = new Intl.NumberFormat('en');
  const fold = text => text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  let indexRequest, view;

  async function json(url) {
    const res = await fetch(url, { mode: 'same-origin', redirect: 'error' });
    if (!res.ok) throw new Error(`Server returned ${res.status}.`);
    return res.json();
  }

  function index() {
    return indexRequest ??= json(new URL('index.json', base)).then(data => {
      if (data.version !== 1 || !Array.isArray(data.items) || !Array.isArray(data.categories)) throw new Error('Unsupported catalogue format.');
      const subcategories = new Map();
      const rows = data.items.map(item => {
        const words = [item.name, item.id, item.category, item.subcategory, item.group];
        if (![...words, item.pack].every(v => typeof v === 'string')) throw new Error('Invalid catalogue entry.');
        if (item.subcategory) {
          for (const cat of ['', item.category]) {
            if (!subcategories.has(cat)) subcategories.set(cat, new Set());
            subcategories.get(cat).add(item.subcategory);
          }
        }
        return { item, keywords: fold(words.join(' ')) };
      });
      return { rows, categories: data.categories, subcategories };
    }).catch(error => { indexRequest = null; throw error; });
  }

  async function payloadFor(item) {
    const url = new URL(item.pack, base);
    if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) throw new Error('Invalid component pack.');
    let request = packs.get(url.href);
    if (request) packs.delete(url.href);
    else request = json(url).catch(error => {
      if (packs.get(url.href) === request) packs.delete(url.href);
      throw error;
    });
    packs.set(url.href, request);
    if (packs.size > 8) packs.delete(packs.keys().next().value);
    const pack = await request;
    const payload = Object.hasOwn(pack, item.id) && pack[item.id];
    if (!payload || !['html', 'css', 'js'].every(k => typeof payload[k] === 'string')) throw new Error('This entry is missing from its pack.');
    return payload;
  }

  // The id identifies the upstream entry. Do not copy archive metadata or opt
  // a placement into fetching remote media just because its source links to it.
  function instance(item, payload) {
    return { id: item.id, name: item.name, html: payload.html, css: payload.css, js: payload.js, tokens: {} };
  }

  // Runs inside the opaque thumbnail only. Frame the actual specimen, not the
  // top-left corner of its demo stage. Full previews and saved bytes stay 1:1.
  function fitThumbnail() {
    const mount = document.getElementById('mount');
    if (!mount) return;
    document.documentElement.style.overflow = 'hidden';
    const roots = [...mount.querySelectorAll('.c-root')];
    if (!roots.length) roots.push(mount);
    let pending = false;
    function fit() {
      pending = false;
      mount.style.transform = 'none';
      const boxes = roots.map(n => n.getBoundingClientRect()).filter(r => r.width && r.height);
      if (!boxes.length || !innerWidth || !innerHeight) return;
      const x = Math.min(...boxes.map(r => r.left)), y = Math.min(...boxes.map(r => r.top));
      const w = Math.max(...boxes.map(r => r.right)) - x, h = Math.max(...boxes.map(r => r.bottom)) - y;
      // A complete page should show a readable opening, not a microscopic strip.
      const height = Math.min(h, innerHeight * 3);
      const scale = Math.min(1.8, (innerWidth - 12) / w, (innerHeight - 12) / height);
      const origin = mount.getBoundingClientRect();
      const dx = (innerWidth - w * scale) / 2 - origin.left - (x - origin.left) * scale;
      const dy = (innerHeight - height * scale) / 2 - origin.top - (y - origin.top) * scale;
      mount.style.transformOrigin = '0 0';
      mount.style.transform = `translate(${dx}px,${dy}px) scale(${scale})`;
    }
    function queue() { if (!pending) { pending = true; requestAnimationFrame(fit); } }
    const observer = new ResizeObserver(queue);
    roots.forEach(root => observer.observe(root));
    addEventListener('resize', queue); addEventListener('load', queue); queue();
  }

  // Only the rendered copy is hydrated. insert() always receives the unchanged
  // pack payload. No thumbnail or modal gives its opaque document a network URL.
  async function prepared(item, data, signal, thumbnail) {
    const doc = window.CanonRuntime.document(data);
    if (!document.querySelector('meta[name="studio-mode"][content="production"]')) return { html: doc, warnings: [] };
    if (!window.PrivatePreview) throw Error('Private preview transport is unavailable.');
    return window.PrivatePreview.prepare(doc, { signal, thumbnail });
  }

  function frame(doc, name, thumbnail) {
    if (typeof doc !== 'string' || !doc.trim()) throw new Error('Empty preview document.');
    const f = el('iframe', { title: `Live preview: ${name}`, sandbox: 'allow-scripts', referrerpolicy: 'no-referrer' });
    if (thumbnail) { f.inert = true; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); }
    f.srcdoc = thumbnail ? `${doc}<script>(${fitThumbnail.toString()})();<\/script>` : doc;
    return f;
  }

  function action(label, onClick, accessibleName) {
    const btn = el('button', { type: 'button', class: 'canon-action' }, label);
    if (accessibleName) btn.setAttribute('aria-label', accessibleName);
    btn.addEventListener('click', onClick);
    return btn;
  }

  async function insert(item, button, feedback, afterInsert) {
    if (button.getAttribute('aria-busy') === 'true') return;
    button.setAttribute('aria-busy', 'true');
    feedback.textContent = 'Adding component…';
    try {
      const data = instance(item, await payloadFor(item));
      if (!button.isConnected || !button.getClientRects().length) return;
      if (typeof S.insertCanon !== 'function') throw new Error('Insertion is not available in this editor.');
      const result = await S.insertCanon(data);
      if (result === false || result?.ok === false) throw new Error('The editor could not insert this component.');
      feedback.textContent = `${item.name} added.`;
      afterInsert?.();
    } catch (error) {
      feedback.textContent = `Not added. ${error.message} Try Insert again.`;
    } finally { button.removeAttribute('aria-busy'); }
  }

  function resourceNotes(item) {
    // The importer's external total includes passive HTTPS links. Do not count
    // those twice or imply enabling them will recover a stripped stylesheet.
    const disabledRemote = (item.externalAssetCount ?? 0) - (item.linkedMediaCount ?? 0);
    return [[item.unavailableAssetCount, 'Unavailable assets'], [disabledRemote, 'Upstream assets not packaged'], [item.linkedMediaCount, 'Linked media blocked by default']]
      .filter(([count]) => Number.isInteger(count) && count > 0)
      .map(([count, label]) => `${label}: ${number.format(count)}`);
  }

  function provenance(item, payload) {
    const value = typeof payload.license === 'string' ? payload.license : payload.license?.declared;
    const license = typeof value === 'string' && value.trim() ? value : 'Unknown';
    const source = typeof payload.source === 'string' && payload.source.trim() ? payload.source : 'Unknown';
    const citation = el('details', {}, el('summary', {}, 'Source record'), el('p', {}, 'Component ID: ', el('code', {}, item.id)));
    if (typeof payload.license?.record === 'string') citation.append(el('p', {}, 'License record: ', el('code', {}, payload.license.record)));
    const info = el('aside', { class: 'canon-provenance', 'aria-label': 'Source and rights' },
      el('p', {}, `Source: ${source}. Declared upstream license: ${license}.`),
      el('p', {}, 'Review the code license and separate media rights before redistribution.'), citation);
    const notes = resourceNotes(item);
    if (notes.length) info.append(el('p', {}, notes.join('. ') + '.'));
    if (item.linkedMediaCount > 0) info.append(el('p', {}, 'This preview does not load linked media. To enable it after insertion, open Inspector → Source, turn on Allow linked media, then Apply changes.'));
    if (item.externalAssetCount > 0 || item.unavailableAssetCount > 0) info.append(el('p', {}, 'Replace missing assets or styles as needed. Enabling linked media does not restore missing files.'));
    return info;
  }

  function openPreview(v, item, rowStatus) {
    const title = el('h2', { id: 'canon-preview-title' }, item.name);
    const feedback = el('p', { class: 'canon-feedback', role: 'status' });
    const stage = el('div', { class: 'canon-full-stage' }, 'Loading preview…');
    const dialog = el('dialog', { class: 'canon-dialog', 'aria-labelledby': title.id });
    const close = action('Close', () => dialog.close());
    const add = action('Insert', e => insert(item, e.currentTarget, feedback, () => {
      rowStatus.textContent = `${item.name} added.`;
      dialog.close();
    }), `Insert ${item.name}`);
    close.autofocus = true;
    dialog.append(el('header', {}, title, close), stage, el('footer', {}, feedback, add));
    v.root.append(dialog);
    // A native dialog cannot hear Escape once focus enters an opaque-origin
    // iframe. Accept only a close request from this dialog's own specimen.
    let specimen;
    const onMessage = e => {
      if (dialog.open && e.source === specimen?.contentWindow && e.origin === 'null' && e.data === 'studio:close-canon-preview') dialog.close();
    };
    window.addEventListener('message', onMessage);
    const controller = new AbortController();
    dialog.addEventListener('close', () => { controller.abort(); window.removeEventListener('message', onMessage); dialog.remove(); }, { once: true });
    dialog.showModal();
    payloadFor(item).then(async payload => {
      if (!dialog.open) return;
      stage.after(provenance(item, payload));
      const result = await prepared(item, instance(item, payload), controller.signal, false);
      if (!dialog.open || !dialog.isConnected) return;
      feedback.textContent = result.warnings.join(' ');
      specimen = frame(result.html, item.name, false);
      specimen.srcdoc += '<script>addEventListener("keydown",e=>{if(e.key==="Escape"&&!e.defaultPrevented)parent.postMessage("studio:close-canon-preview","*")});<\/script>';
      stage.replaceChildren(specimen);
    }).catch(() => { if (dialog.open) stage.textContent = 'Preview unavailable. Close and reopen to retry.'; });
  }

  function tile(v, item) {
    const name = el('h3', {}, item.name);
    const path = el('p', { class: 'canon-path' }, [item.category, item.subcategory, item.group].filter(Boolean).join(' / '));
    // Missing optional resources do not remove a component from the shelf.
    for (const note of resourceNotes(item)) path.append(el('br'), note);
    const stage = el('div', { class: 'canon-stage', 'aria-hidden': 'true', inert: '' }, 'Loading preview…');
    const feedback = el('p', { class: 'canon-feedback', role: 'status' });
    const preview = action('Preview', () => openPreview(v, item, feedback), `Preview ${item.name}`);
    const add = action('Insert', e => insert(item, e.currentTarget, feedback), `Insert ${item.name}`);
    const row = el('li', { class: 'canon-tile' }, stage, name, path, el('div', { class: 'canon-tools' }, preview, add), feedback);
    v.thumbs.set(stage, item);
    v.observer.observe(stage);
    return row;
  }

  async function loadThumb(stage, item, signal) {
    try {
      const data = instance(item, await payloadFor(item));
      if (!stage.isConnected || signal.aborted) return;
      const result = await prepared(item, data, signal, true);
      if (!stage.isConnected || signal.aborted) return;
      stage.replaceChildren(frame(result.html, item.name, true));
      if (result.warnings.length) stage.parentElement.querySelector('.canon-feedback').textContent = result.warnings.join(' ');
    } catch (error) { if (stage.isConnected && !signal.aborted) stage.textContent = 'Preview unavailable: ' + error.message; }
  }

  function showPage(v) {
    const { matches } = v;
    const start = filters.page * pageSize;
    const end = Math.min(start + pageSize, matches.length);
    v.total.textContent = matches.length ? `${number.format(start + 1)}–${number.format(end)} of ${number.format(matches.length)}` : '0 results';
    // Keep the active page control focusable even at the boundary.
    v.prev.setAttribute('aria-disabled', String(start === 0));
    v.next.setAttribute('aria-disabled', String(end >= matches.length));
    v.observer.disconnect();
    v.controller?.abort(); v.controller = new AbortController();
    v.list.replaceChildren(...matches.slice(start, end).map(({ item }) => tile(v, item)));
    v.empty.hidden = matches.length > 0;
    v.host.scrollTop = 0;
  }

  function filter(v) {
    const { category, subcategory, group, query } = filters;
    const terms = fold(query).split(' ').filter(Boolean);
    v.matches = v.data.rows.filter(({ item, keywords }) =>
      (!category || item.category === category) && (!subcategory || item.subcategory === subcategory) &&
      (!group || item.group === group) && terms.every(word => keywords.includes(word)));
    filters.page = Math.min(filters.page, Math.max(0, Math.ceil(v.matches.length / pageSize) - 1));
    showPage(v);
  }

  function fields(v) {
    const select = (id, label) => {
      const control = el('select', { id });
      return [control, el('label', { for: id }, label, control)];
    };
    const [cat, catLabel] = select('canon-category', 'Category');
    const [sub, subLabel] = select('canon-subcategory', 'Subcategory');
    cat.append(new Option('All categories', ''), ...v.data.categories.map(c => new Option(`${c.name} (${number.format(c.count)})`, c.name)));
    cat.value = filters.category;
    const updateSub = () => {
      const subs = [...(v.data.subcategories.get(filters.category) ?? [])].sort((a, b) => a.localeCompare(b));
      sub.replaceChildren(new Option('All subcategories', ''), ...subs.map(s => new Option(s, s)));
      sub.value = filters.subcategory;
      sub.disabled = !subs.length;
    };
    const [group, groupLabel] = select('canon-group', 'Group');
    const updateGroups = () => {
      const counts = new Map();
      for (const { item } of v.data.rows) {
        if (!item.group || (filters.category && item.category !== filters.category) || (filters.subcategory && item.subcategory !== filters.subcategory)) continue;
        counts.set(item.group, (counts.get(item.group) ?? 0) + 1);
      }
      group.replaceChildren(new Option('All groups', ''), ...[...counts].sort(([a], [b]) => a.localeCompare(b)).map(([g, count]) => new Option(`${g} (${number.format(count)})`, g)));
      group.value = filters.group;
      groupLabel.hidden = !counts.size;
    };
    updateSub(); updateGroups();
    cat.onchange = () => { filters.category = cat.value; filters.subcategory = ''; filters.group = ''; filters.page = 0; updateSub(); updateGroups(); filter(v); };
    sub.onchange = () => { filters.subcategory = sub.value; filters.group = ''; filters.page = 0; updateGroups(); filter(v); };
    group.onchange = () => { filters.group = group.value; filters.page = 0; filter(v); };
    return el('div', { class: 'canon-filters' }, catLabel, subLabel, groupLabel);
  }

  async function mount(v) {
    v.root.replaceChildren(el('h2', {}, 'Component catalogue'), el('p', { role: 'status' }, 'Loading catalogue…'));
    try { v.data = await index(); }
    catch {
      if (view === v) v.root.replaceChildren(el('h2', {}, 'Component catalogue'), el('p', { role: 'status' }, 'The catalogue could not load. Built-in elements are still available.'), action('Retry catalogue', async () => {
        // Do not strand focus on a removed Retry button while the request runs.
        S.$('#lib-search').focus(); await mount(v);
      }));
      return;
    }
    if (view !== v) return;
    const heading = el('h2', {}, 'Component catalogue');
    v.total = el('span', { role: 'status', 'aria-atomic': 'true', 'aria-label': 'Components shown' });
    const page = (label, step) => action(label, e => {
      if (e.currentTarget.getAttribute('aria-disabled') !== 'true') { filters.page += step; showPage(v); }
    }, `${label} results`);
    v.prev = page('Previous', -1); v.next = page('Next', 1);
    const pager = el('nav', { class: 'canon-pager', 'aria-label': 'Component results' }, v.total, v.prev, v.next);
    v.list = el('ul', { class: 'canon-results', 'aria-label': 'Components' });
    v.empty = el('p', { class: 'canon-empty' }, 'No matching components. Try a different keyword or broaden the filters.');
    v.root.replaceChildren(heading, fields(v), pager, v.list, v.empty);
    v.observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || !target.isConnected || view !== v) continue;
        v.observer.unobserve(target);
        void loadThumb(target, v.thumbs.get(target), v.controller.signal);
      }
    }, { root: v.host, rootMargin: '64px' });
    filter(v);
  }

  S.canonLibrary = {
    show(host, query) {
      if (view?.root.parentElement === host) { this.search(query); return; }
      const root = el('section', { class: 'canon-library', 'aria-label': 'Component catalogue' });
      view = { host, root, thumbs: new WeakMap() };
      host.replaceChildren(root);
      filters.query = query;
      void mount(view);
    },
    search(query) {
      if (filters.query === query) return;
      filters.query = query; filters.page = 0;
      if (view?.list) filter(view);
    },
    hide() {
      view?.root.querySelector('dialog[open]')?.close();
      view?.observer?.disconnect();
      view?.controller?.abort();
      view?.list?.replaceChildren();
      view = null;
    },
  };
})();
