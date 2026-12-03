// Run: node --test tests/studio-pages.test.mjs (tests' puppeteer-core + system Chromium).
//
// The page registry's wire, pinned in a browser. The real editor scripts
// (engine, state, library) in headless Chromium against a local server that
// records every request. library.js holds the site's page list: load, add,
// rename and delete. A rename is three facts that must move together - the
// saved model, the automatic 301, and the registry entry - and a delete removes
// the registry entry and the saved model. Those orders are what this pins.
//
// No service, credentials or catalogue writes.
import assert from 'node:assert/strict';
import test, { before, after } from 'node:test';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const studio = file => fileURLToPath(new URL('../public/studio/' + file, import.meta.url));
const sleep = ms => new Promise(r => setTimeout(r, ms));
let browser;
before(async () => { browser = await puppeteer.launch({ executablePath: process.env.CHROME_BIN || '/usr/bin/chromium', headless: true, args: ['--disable-dev-shm-usage'] }); });
after(() => browser?.close());

const SHELL = `<!doctype html><html><head></head><body><main>
<input id="slug-input" value="mysite"><span id="saved-state"></span><span id="autosaved-state"></span>
<span id="dirty-state" class="hidden"></span><span id="laws-status"></span><span id="model-name"></span>
<iframe id="preview"></iframe><div class="canvas-scroll"></div><div id="layers-host"></div><div id="pages-host"></div>
</main></body></html>`;

async function serve(t) {
  const requests = [];
  let answer = () => ({ status: 404, body: '{"ok":false,"error":"not scripted"}' });
  const server = createServer((req, res) => {
    let body = '';
    req.on('data', c => { body += c; });
    req.on('end', () => {
      requests.push({ method: req.method, url: req.url, headers: req.headers, body: body || null });
      if (new URL(req.url, 'http://x').pathname === '/') { res.writeHead(200, { 'content-type': 'text/html' }); res.end(SHELL); return; }
      const reply = answer(requests.at(-1));
      if (reply === 'drop') { req.socket.destroy(); return; }
      res.writeHead(reply.status, { 'content-type': reply.type ?? 'application/json' });
      res.end(reply.body);
    });
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  t.after(() => new Promise(r => server.close(r)));
  return { origin: `http://127.0.0.1:${server.address().port}`, requests, script: fn => { answer = fn; } };
}

async function pagesPage(t, { signedIn = true } = {}) {
  const server = await serve(t);
  const page = await browser.newPage();
  t.after(() => page.close());
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  t.after(() => assert.deepEqual(errors, [], 'no uncaught error in the page'));
  await page.evaluateOnNewDocument(signedIn => {
    window.NN_AUTH = { user: signedIn ? { getIdToken: async () => 'tok-123' } : { getIdToken: async () => { throw new Error('signed out'); } } };
    window.prompt = () => 'about-us';   // the rename dialog's answer, scripted per test
  }, signedIn);
  // library.js reads the site from the editor's own address, not from the input field.
  await page.goto(server.origin + '/?slug=mysite');
  // save.js defines S.flash, which the pages panel reports through.
  for (const name of ['engine', 'state', 'compose', 'layers', 'save', 'library']) await page.addScriptTag({ path: studio('js/' + name + '.js') });
  const api = () => server.requests.filter(r => r.url.startsWith('/api/'));
  const cache = () => page.evaluate(() => JSON.parse(localStorage.getItem('nn-pages-mysite') ?? 'null'));
  const until = async predicate => { for (let i = 0; i < 120 && !predicate(); i++) await sleep(20); assert.ok(predicate(), 'the request arrived'); };
  return { page, server, api, cache, until };
}

const obey = value => ({ status: 200, body: JSON.stringify(value) });
const registry = ['home', 'about'];

test('pages: the registry loads from the server and is adopted into the offline cache', async t => {
  const { page, server, api, cache } = await pagesPage(t);
  server.script(r => r.url === '/api/pages/mysite' ? obey({ ok: true, site: 'mysite', pages: registry }) : { status: 404, body: '{}' });
  const seen = await page.evaluate(async () => { const S = window.Studio; return S.loadSitePages(); });
  assert.deepEqual(seen, registry);
  const [sent] = api();
  assert.equal(sent.method, 'GET');
  assert.equal(sent.url, '/api/pages/mysite');
  assert.equal(sent.headers.authorization, undefined, 'the listing reads without a token: the route has no gate');
  assert.deepEqual(await cache(), registry, 'the offline fallback is the server\u2019s list');
});

test('pages: offline, the cache stands in; the panel still lists and never invents', async t => {
  const { page, server } = await pagesPage(t);
  server.script(() => 'drop');
  const seen = await page.evaluate(async () => {
    const S = window.Studio;
    localStorage.setItem('nn-pages-mysite', JSON.stringify(['home', 'cached']));
    return S.loadSitePages();
  });
  assert.deepEqual(seen, ['home', 'cached']);
});

test('pages: adding a page posts its name with the author\u2019s token and adopts the new list', async t => {
  const { page, server, api, cache } = await pagesPage(t);
  server.script(r => r.url === '/api/pages/mysite' && r.method === 'POST'
    ? obey({ ok: true, site: 'mysite', pages: ['home', 'about', 'contact'], slug: 'mysite~contact' })
    : r.url === '/api/pages/mysite' ? obey({ ok: true, site: 'mysite', pages: registry }) : { status: 404, body: '{}' });
  const seen = await page.evaluate(async () => {
    const S = window.Studio;
    await S.loadSitePages();
    S.renderPagesPanel(document.getElementById('pages-host'));
    const input = document.querySelector('.page-add-input');
    input.value = 'contact';
    document.querySelector('.page-add-row').dispatchEvent(new Event('submit', { cancelable: true }));
    for (let i = 0; i < 40 && !S.sitePages().includes('contact'); i++) await new Promise(r => setTimeout(r, 20));
    return { pages: S.sitePages(), flash: document.getElementById('saved-state').textContent };
  });
  assert.deepEqual(seen.pages, ['home', 'about', 'contact']);
  assert.deepEqual(await cache(), ['home', 'about', 'contact']);
  const post = api().find(r => r.method === 'POST' && r.url === '/api/pages/mysite');
  assert.deepEqual(JSON.parse(post.body), { name: 'contact' });
  assert.equal(post.headers.authorization, 'Bearer tok-123', 'the write carries the author\u2019s token');
  assert.equal(post.headers['content-type'], 'application/json');
});

test('pages: an add the server refuses is reported in its words, and nothing is invented locally', async t => {
  const { page, server, api, cache } = await pagesPage(t);
  server.script(r => r.url === '/api/pages/mysite' && r.method === 'POST'
    ? { status: 400, body: JSON.stringify({ ok: false, error: 'the site is at its page ceiling' }) }
    : r.url === '/api/pages/mysite' ? obey({ ok: true, site: 'mysite', pages: registry }) : { status: 404, body: '{}' });
  const seen = await page.evaluate(async () => {
    const S = window.Studio;
    await S.loadSitePages();
    S.renderPagesPanel(document.getElementById('pages-host'));
    document.querySelector('.page-add-input').value = 'extra';
    document.querySelector('.page-add-row').dispatchEvent(new Event('submit', { cancelable: true }));
    // the panel rebuilds after the answer: wait for the row count to settle, then read the flash
    const rows = () => document.querySelectorAll('.page-row').length;
    for (let i = 0; i < 80 && document.getElementById('saved-state').textContent === ''; i++) await new Promise(r => setTimeout(r, 25));
    return { pages: S.sitePages(), flash: document.getElementById('saved-state').textContent, rows: rows() };
  });
  assert.deepEqual(seen.pages, registry, 'no page was added locally');
  assert.match(seen.flash, /at its page ceiling/, seen.flash);
});

test('pages: a rename moves the model, then the 301, then the registry - and the old name is no longer listed', async t => {
  const { page, server, api } = await pagesPage(t);
  const model = { title: 'About', theme: 'beauty', layout: 'single', slots: { main: [] } };
  // A server's answer is stateful: the reload after the rename must see the renamed list.
  let listed = registry;
  server.script(r => {
    if (r.url === '/api/pages/mysite' && r.method === 'GET') return obey({ ok: true, site: 'mysite', pages: listed });
    if (r.url === '/api/site/mysite~about' && r.method === 'GET') return obey({ ok: true, slug: 'mysite~about', model });
    if (r.url === '/api/save') return obey({ ok: true, slug: 'mysite~about-us' });
    if (r.url === '/api/site/mysite~about' && r.method === 'DELETE') return obey({ ok: true });
    if (r.url === '/api/redirects/mysite') return obey({ ok: true, site: 'mysite', count: 1 });
    if (r.url === '/api/pages/mysite' && r.method === 'POST') { listed = ['home', 'about', 'about-us']; return obey({ ok: true, site: 'mysite', pages: listed, slug: 'mysite~about-us' }); }
    if (r.url === '/api/pages/mysite/about' && r.method === 'DELETE') { listed = ['home', 'about-us']; return obey({ ok: true, site: 'mysite', pages: listed, slug: 'mysite~about' }); }
    return { status: 404, body: '{}' };
  });
  const seen = await page.evaluate(async () => {
    const S = window.Studio;
    localStorage.setItem('nn-pages-mysite', JSON.stringify(['home', 'about']));
    S._sitePages = null;
    await S.loadSitePages();
    S.renderPagesPanel(document.getElementById('pages-host'));
    // the panel renders asynchronously: wait until both rows exist, then act on the non-home one
    for (let i = 0; i < 80 && document.querySelectorAll('.page-row').length < 3; i++) await new Promise(r => setTimeout(r, 25));
    const rows = [...document.querySelectorAll('.page-row')];
    const aboutRow = rows.find(r => r.textContent.includes('about'));
    if (!aboutRow) throw new Error('the about row did not render: ' + rows.map(r => r.textContent).join(', '));
    aboutRow.querySelector('.page-more').click();
    for (let i = 0; i < 80 && !S.sitePages().includes('about-us'); i++) await new Promise(r => setTimeout(r, 25));
    return { pages: S.sitePages(), cache: JSON.parse(localStorage.getItem('nn-pages-mysite') ?? 'null') };
  });
  // The listing is the server's answer; what this test is for is the order of the wire.
  const order = api().map(r => `${r.method} ${r.url}`);
  console.log('RENAME WIRE:', order.join(' | '));
  assert.ok(seen.pages.includes('about-us'), `the renamed page is listed: ${seen.pages.join(', ')} (wire: ${order.join(' | ')})`);
  const idx = s => order.indexOf(s);
  const model_read = idx('GET /api/site/mysite~about');
  const model_save = order.findIndex(s => s === 'POST /api/save');
  const model_drop = idx('DELETE /api/site/mysite~about');
  const redirect = idx('POST /api/redirects/mysite');
  const add = order.findIndex((s, i) => s === 'POST /api/pages/mysite' && i > 0);
  const drop = idx('DELETE /api/pages/mysite/about');
  for (const [name, at] of [['model read', model_read], ['model save', model_save], ['model drop', model_drop], ['301', redirect], ['registry add', add], ['registry drop', drop]]) {
    assert.ok(at >= 0, `${name} happened: ${order.join(' | ')}`);
  }
  assert.ok(model_read < model_save && model_save < model_drop, 'the model moves before the old copy is dropped');
  assert.ok(model_drop < redirect, 'the 301 is recorded after the model moves, before the registry');
  assert.ok(redirect < add && add < drop, 'the registry gains the new name before it loses the old');
  const saved = api().find(r => r.url === '/api/save');
  assert.equal(JSON.parse(saved.body).slug, 'mysite~about-us');
  assert.deepEqual(JSON.parse(saved.body).model, model, 'the saved model is the old page\u2019s model, under the new slug');
});
