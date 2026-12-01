const {production, request} = window.StudioClientAPI;
const byId = (id) => document.getElementById(id);
const list = byId('client-list');
const search = byId('search');
const sort = byId('sort');
const action = byId('state-action');
const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
const numbers = new Intl.NumberFormat('en');
let projects = [];

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

const count = (n, noun) => `${numbers.format(n)} ${noun}${n === 1 ? '' : 's'}`;
const fold = (text) => text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
const segment = (part) => typeof part === 'string' && part !== '' && part !== '.' && part !== '..' && !/[\\/\p{Cc}]/u.test(part);
const localPath = (path) => typeof path === 'string' && path.split('/').every(segment);

function readDirectory(data) {
  if (data?.version !== 1 || !Array.isArray(data.projects)) throw new Error('Unrecognized directory format');
  return data.projects.map((record, index) => {
    if (!record || !segment(record.id) || !localPath(record.entry) || !Array.isArray(record.pages)
      || record.pages.some((page) => !localPath(page?.path))) throw new Error('Invalid project in directory');
    const { id, entry, pages } = record;
    const title = typeof record.title === 'string' ? record.title.trim() : '';
    const name = (typeof record.name === 'string' && record.name.trim()) || title || id;
    return { id, entry, pages, name, title, index, searchable: fold(`${name}\n${title}\n${id}`) };
  });
}

function pageLinks(project, path, isEntry) {
  const links = element('div', isEntry ? 'site-actions' : 'page-links');
  const edit = element('a', '', isEntry ? 'Open editor' : 'Edit page');
  const view = element('a', '', production ? 'Preview draft' : isEntry ? 'View site' : 'View page');
  const id = encodeURIComponent(project.id);
  edit.href = `/studio/client-edit?id=${id}&page=${encodeURIComponent(path)}`;
  view.href = `/client-sites/${id}/${path.split('/').map(encodeURIComponent).join('/')}`;
  const context = isEntry ? project.name : `${path} — ${project.name}`;
  for (const link of [edit, view]) link.setAttribute('aria-label', `${link.textContent}: ${context}`);
  links.append(edit, view);
  return links;
}

function pageItem(project, page) {
  const li = element('li');
  const identity = element('div', 'page-identity');
  identity.append(element('h3', '', page.title || page.path));
  if (page.title && page.title !== page.path) identity.append(element('p', '', page.path));
  li.append(identity, pageLinks(project, page.path, false));
  return li;
}

function clientItem(project) {
  const li = element('li');
  const row = element('div', 'client-row');
  const identity = element('div', 'identity');
  identity.append(element('h2', '', project.name));
  const subtitle = (project.title !== project.name && project.title) || project.id;
  if (subtitle !== project.name) identity.append(element('p', '', subtitle));
  row.append(identity);
  li.append(row);

  const n = project.pages.length;
  if (n > 1 || (n === 1 && project.pages[0].path !== project.entry)) {
    const toggle = element('button', 'page-count', count(n, 'page'));
    const panel = element('ul', 'page-list');
    panel.hidden = true;
    panel.id = `pages-${project.index}`;
    panel.setAttribute('role', 'list');
    panel.setAttribute('aria-label', `Pages for ${project.name}`);
    toggle.type = 'button';
    toggle.setAttribute('aria-label', `${count(n, 'page')} for ${project.name}`);
    toggle.setAttribute('aria-controls', panel.id);
    toggle.setAttribute('aria-expanded', 'false');
    toggle.addEventListener('click', () => {
      const opening = panel.hidden;
      if (opening && !panel.childElementCount) panel.replaceChildren(...project.pages.map((p) => pageItem(project, p)));
      panel.hidden = !opening;
      toggle.setAttribute('aria-expanded', String(opening));
    });
    row.append(toggle);
    li.append(panel);
  } else {
    row.append(element('span', 'page-count', count(n, 'page')));
  }
  row.append(pageLinks(project, project.entry, true));
  return li;
}

function state(title, hint = '', label = '', onClick = null) {
  byId('state').hidden = !title;
  byId('state-title').textContent = title;
  byId('state-hint').textContent = hint;
  action.textContent = label;
  action.hidden = !onClick;
  action.onclick = onClick;
}

function clearSearch() {
  search.value = '';
  render();
  search.focus();
}

function render() {
  const terms = fold(search.value.trim()).split(/\s+/).filter(Boolean);
  const found = projects.filter((p) => terms.every((term) => p.searchable.includes(term)));
  found.sort((a, b) => {
    const alpha = collator.compare(a.name, b.name) || collator.compare(a.id, b.id);
    if (sort.value === 'pages') return b.pages.length - a.pages.length || alpha;
    return sort.value === 'reverse' ? -alpha : alpha;
  });
  byId('controls').hidden = projects.length === 0;
  byId('column-labels').hidden = found.length === 0;
  const status = byId('results');
  status.textContent = terms.length ? `Showing ${numbers.format(found.length)} of ${count(projects.length, 'website')}` : '';
  list.replaceChildren(...found.map(clientItem));
  if (!projects.length) {
    state('No client sites yet', production ? 'Create your first draft site to start editing.' : 'There are no client projects in this local directory. You can still open a new blank site.');
  } else if (!found.length) {
    state('No matching clients', 'Try another name, site title or ID.', 'Clear search', clearSearch);
  } else {
    state('');
  }
}

async function load() {
  const retrying = document.activeElement === action;
  byId('clients').setAttribute('aria-busy', 'true');
  state('Loading client directory…');
  byId('directory-signin').hidden = true;
  byId('new-site').disabled = true;
  try {
    projects = readDirectory(await request('/api/client-projects'));
    byId('new-site').disabled = false;
    const pages = projects.reduce((total, p) => total + p.pages.length, 0);
    const totals = byId('totals');
    totals.replaceChildren(element('span', '', count(projects.length, 'website')), element('span', '', count(pages, 'page')));
    totals.hidden = false;
    render();
    if (retrying && document.activeElement === document.body) (projects.length ? search : byId('directory')).focus();
    if (openOnLoad) { openOnLoad = false; openCreate(); }
  } catch (error) {
    projects = []; list.replaceChildren();
    for (const key of ['totals', 'controls', 'column-labels']) byId(key).hidden = true;
    byId('results').textContent = '';
    byId('directory-signin').hidden = !error.auth;
    state(error.auth ? 'Sign in to open the directory' : 'Client directory unavailable', error.auth ? `${error.message} Sign in, then try again.` : production ? error.message : 'Check that the local Studio server is running, then try again.', 'Try again', load);
    if (retrying && document.activeElement === document.body) action.focus();
  } finally {
    byId('clients').removeAttribute('aria-busy');
  }
}

search.addEventListener('input', render);
search.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && search.value) { event.preventDefault(); clearSearch(); }
});
sort.addEventListener('change', render);

const dialog = byId('create-dialog'), nameField = byId('site-name'), slugField = byId('site-slug');
let submitting = false, slugTyped = false, openOnLoad = production && new URLSearchParams(location.search).get('new') === '1';
byId('directory-actions').hidden = !production;
byId('new-site').hidden = !production;
byId('blank-site').hidden = production;
function openCreate() { if (production && !dialog.open) { dialog.showModal(); nameField.focus(); } }
byId('new-site').onclick = openCreate;
if (production) document.querySelector('[data-studio-signout]').addEventListener('click', e => {
  if ((nameField.value || slugField.value) && !confirm('Sign out and discard the unfinished site form?')) { e.preventDefault(); e.stopPropagation(); }
});
window.addEventListener('studio-session-expired',e=>{
  if (!production || !dialog.open || !(nameField.value || slugField.value)) return;
  e.preventDefault(); byId('create-signin').hidden=false;
  creationError('Your session expired. Sign in in a new tab, then submit this form again.');
});
byId('create-cancel').onclick = () => dialog.close();
dialog.oncancel = event => { if (submitting) event.preventDefault(); };
function creationError(text, field) {
  byId('create-error').textContent = text;
  if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); }
}
nameField.oninput = () => {
  nameField.removeAttribute('aria-invalid');
  if (!slugTyped) slugField.value = fold(nameField.value).replace(/[^a-z0-9]+/g, '-').slice(0, 63).replace(/^-|-$/g, '');
};
slugField.oninput = () => { slugTyped = true; slugField.removeAttribute('aria-invalid'); };
byId('create-form').onsubmit = async event => {
  event.preventDefault();
  if (!production || submitting) return;
  const name = nameField.value.trim(), slug = slugField.value;
  if (!name || name.length > nameField.maxLength || /[\p{Cc}\p{Cs}\p{Cf}]/u.test(name)) return creationError('Enter a site name of 1–120 characters, without control characters.', nameField);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > slugField.maxLength) return creationError('Enter a slug of 1–63 characters using lowercase letters, numbers and single hyphens.', slugField);
  if (projects.some(p => p.id === slug)) return creationError('That site slug is already in the directory. Choose another.', slugField);
  submitting = true;
  for (const el of [nameField, slugField, byId('create-submit'), byId('create-cancel')]) el.disabled = true;
  byId('create-signin').hidden = true;
  creationError('Creating draft site…');
  try {
    const result = await request('/api/client-projects', {method:'POST', data:{name, slug}}), p = result.project;
    if (result.ok !== true || !segment(p?.id) || !localPath(p.entry)) throw Error('Could not confirm the new site. Check the directory before retrying.');
    location.assign('/studio/client-edit?' + new URLSearchParams({id:p.id, page:p.entry}));
  } catch (error) {
    byId('create-signin').hidden = !error.auth;
    creationError(error.auth ? `${error.message} Keep this form open, sign in, then try again.` : error.message);
  } finally {
    submitting = false;
    for (const el of [nameField, slugField, byId('create-submit'), byId('create-cancel')]) el.disabled = false;
  }
};
load();
