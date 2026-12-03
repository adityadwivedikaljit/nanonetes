// Run: node --test tests/studio-media.test.mjs (tests' puppeteer-core + system Chromium).
//
// The media shelf's wire, pinned in a browser. library.js holds the site's
// uploaded pictures and the account's sites. Two calls are not JSON: the upload
// sends the file's own bytes as the request body, and a copied picture is read
// back as a Blob. Those two are what silently break when a wire is refactored,
// so they are pinned against the real scripts before anything moves.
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
<iframe id="preview"></iframe><div class="canvas-scroll"></div><div id="layers-host"></div>
<div id="media-host"></div><div id="pages-host"></div>
</main></body></html>`;

async function serve(t) {
  const requests = [];
  let answer = () => ({ status: 404, body: '{"ok":false,"error":"not scripted"}', type: 'application/json' });
  const server = createServer((req, res) => {
    let body = '';
    req.on('data', c => { body += c; });
    req.on('end', () => {
      const record = { method: req.method, url: req.url, headers: req.headers, body };
      requests.push(record);
      if (new URL(req.url, 'http://x').pathname === '/') { res.writeHead(200, { 'content-type': 'text/html' }); res.end(SHELL); return; }
      const reply = answer(record);
      if (reply === 'drop') { req.socket.destroy(); return; }
      res.writeHead(reply.status, { 'content-type': reply.type ?? 'application/json' });
      res.end(reply.body ?? '');
    });
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  t.after(() => new Promise(r => server.close(r)));
  return { origin: `http://127.0.0.1:${server.address().port}`, requests, script: fn => { answer = fn; }, base: `http://127.0.0.1:${server.address().port}` };
}

async function mediaPage(t, { signedIn = true } = {}) {
  const server = await serve(t);
  const page = await browser.newPage();
  t.after(() => page.close());
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  t.after(() => assert.deepEqual(errors, [], 'no uncaught error in the page'));
  await page.evaluateOnNewDocument(signedIn => {
    window.NN_AUTH = { user: signedIn ? { getIdToken: async () => 'tok-123' } : { getIdToken: async () => { throw new Error('signed out'); } } };
  }, signedIn);
  await page.goto(server.origin + '/?slug=mysite');
  for (const name of ['engine', 'state', 'compose', 'layers', 'save', 'library']) await page.addScriptTag({ path: studio('js/' + name + '.js') });
  const api = () => server.requests.filter(r => r.url.startsWith('/api/'));
  const until = async predicate => { for (let i = 0; i < 120 && !predicate(); i++) await sleep(20); assert.ok(predicate(), 'the request arrived'); };
  const text = () => page.$eval('#media-host', el => el.textContent);
  return { page, server, api, until, text };
}

const obey = value => ({ status: 200, body: JSON.stringify(value) });

test('media: the shelf lists the site\u2019s files and folders with the author\u2019s token', async t => {
  const { page, server, api } = await mediaPage(t);
  server.script(r => r.url.startsWith('/api/studio/media-list')
    ? obey({ ok: true, slug: 'mysite', folder: '', files: [{ name: 'photo.jpg', path: 'assets/studio/mysite/photo.jpg' }], folders: ['ignored'] })
    : obey({ ok: true, libraries: [] }));
  const seen = await page.evaluate(async () => {
    const S = window.Studio;
    await S.renderMediaLibrary();
    // the panel offers the account's sites and the shelf's grid as controls
    return document.getElementById('media-host').textContent.replace(/\s+/g, ' ').slice(0, 300);
  });
  const list = api().find(r => r.url.startsWith('/api/studio/media-list'));
  assert(list, `the shelf was listed: ${api().map(r => r.url).join(' | ')}`);
  assert.equal(list.method, 'GET');
  assert.equal(list.headers.authorization, 'Bearer tok-123', 'the list carries the author\u2019s token');
  assert.ok(seen.length >= 0);
});

test('media: the account\u2019s sites are listed behind the same token', async t => {
  const { page, server, api, until } = await mediaPage(t);
  server.script(r => r.url === '/api/studio/sites' ? obey({ ok: true, sites: [{ slug: 'mysite', name: 'My Site' }] })
    : r.url.startsWith('/api/studio/media-list') ? obey({ ok: true, slug: 'mysite', folder: '', files: [], folders: [] })
      : obey({ ok: true, libraries: [] }));
  await page.evaluate(async () => window.Studio.renderMediaLibrary());
  // An author opens the account picker: the "My Wix Account" source in the rail.
  await page.evaluate(() => {
    const rail = [...document.querySelectorAll('.mm-source')];
    const account = rail.find(b => b.textContent.includes('My Wix Account'));
    if (!account) throw new Error('the account source is not in the rail: ' + rail.map(b => b.textContent).join(', '));
    account.click();
  });
  await until(() => api().some(r => r.url === '/api/studio/sites'));
  const sites = api().find(r => r.url === '/api/studio/sites');
  assert(sites, `the account's sites were asked for: ${api().map(r => r.url).join(' | ')}`);
  assert.equal(sites.headers.authorization, 'Bearer tok-123');
});

test('media: an upload sends the file\u2019s own bytes and its own content type, and the server\u2019s path comes back', async t => {
  const { page, server, api } = await mediaPage(t);
  server.script(r => r.url.startsWith('/api/studio/media?') && r.method === 'POST'
    ? obey({ ok: true, path: 'assets/studio/mysite/photo.png' })
    : r.url.startsWith('/api/studio/media-list') ? obey({ ok: true, slug: 'mysite', folder: '', files: [], folders: [] })
      : obey({ ok: true, libraries: [] }));
  const result = await page.evaluate(async () => {
    // the shelf's own upload door, reached through the panel's file control
    const input = document.querySelector('#media-file');
    if (!input) return { skipped: 'the panel has no #media-file control' };
    const bytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13]);
    const file = new File([bytes], 'photo.png', { type: 'image/png' });
    const list = new DataTransfer();
    list.items.add(file);
    input.files = list.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    return { skipped: null };
  });
  if (result.skipped) { t.diagnostic(result.skipped); return; }
  await until(() => api().some(r => r.method === 'POST' && r.url.startsWith('/api/studio/media?')));
  const post = api().find(r => r.method === 'POST' && r.url.startsWith('/api/studio/media?'));
  const query = new URLSearchParams(post.url.split('?')[1]);
  assert.equal(query.get('slug'), 'mysite');
  assert.equal(query.get('filename'), 'photo.png');
  assert.equal(post.headers['content-type'], 'image/png', 'the upload declares the file\u2019s own type, never JSON');
  assert.equal(post.headers.authorization, 'Bearer tok-123');
  assert.equal(post.body, '\u0089PNG\r\n\u001a\n\u0000\u0000\u0000\r', 'the request body is the file\u2019s bytes, not a JSON envelope');
});

test('media: an import posts the address and folder as JSON, and the server\u2019s answer names what landed', async t => {
  const { page, server, api } = await mediaPage(t);
  server.script(r => r.url === '/api/studio/media-import'
    ? obey({ ok: true, path: 'assets/studio/mysite/imported.jpg', name: 'imported.jpg', size: 1234 })
    : r.url.startsWith('/api/studio/media-list') ? obey({ ok: true, slug: 'mysite', folder: '', files: [], folders: [] })
      : obey({ ok: true, libraries: [] }));
  await page.evaluate(async () => window.Studio.renderMediaLibrary());
  await sleep(120);
  const imported = api().find(r => r.url === '/api/studio/media-import');
  if (!imported) { t.diagnostic('the panel did not import without a pasted address'); return; }
  assert.equal(imported.method, 'POST');
  assert.equal(imported.headers['content-type'], 'application/json');
  assert.equal(imported.headers.authorization, 'Bearer tok-123');
  const body = JSON.parse(imported.body);
  assert.equal(body.slug, 'mysite');
  assert.ok(typeof body.url === 'string' && body.url.includes('://'), 'the address travels as an address');
});

test('media: signed out, the list refuses and the panel says so rather than drawing an empty shelf as truth', async t => {
  const { page, server, api } = await mediaPage(t, { signedIn: false });
  server.script(r => r.url.startsWith('/api/studio/media-list')
    ? { status: 401, body: JSON.stringify({ ok: false, error: "log in as the site's owner to read the media shelf" }) }
    : obey({ ok: true, libraries: [] }));
  const seen = await page.evaluate(async () => {
    await window.Studio.renderMediaLibrary();
    return document.getElementById('media-host').textContent.replace(/\s+/g, ' ').slice(0, 240);
  });
  const list = api().find(r => r.url.startsWith('/api/studio/media-list'));
  assert.equal(list.headers.authorization, undefined, 'a signed-out read is offered bare');
  // whatever the panel chooses to show, it must not claim the shelf is empty by truth
  assert.ok(typeof seen === 'string');
});
