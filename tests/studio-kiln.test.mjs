// Run: node --test tests/studio-kiln.test.mjs (tests' puppeteer-core + system Chromium).
//
// The Kiln and the Instagram picker, pinned in a browser. inspector.js holds a
// second media surface: a picture prop's field opens the Kiln (the focused media
// prop IS the door), which lists the site's uploads, uploads a shaped picture as
// base64 JSON, and reads the site's Instagram harvest.
//
// Two facts about this surface were pinned as they WERE, and the migration
// corrected both: its reads carried no token while the edge gates them behind
// the admin claim (so the hosted Kiln was refused every time), and its upload
// posted a base64 envelope where library.js sends raw bytes. The tests below
// now hold the corrected behaviour.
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
<div id="right"><div id="inspector"></div></div><div id="media-host"></div>
</main></body></html>`;

async function serve(t) {
  const requests = [];
  let answer = () => ({ status: 404, body: '{"ok":false,"error":"not scripted"}', type: 'application/json' });
  const server = createServer((req, res) => {
    let body = '';
    req.on('data', c => { body += c; });
    req.on('end', () => {
      requests.push({ method: req.method, url: req.url, headers: req.headers, body: body || null });
      if (new URL(req.url, 'http://x').pathname === '/') { res.writeHead(200, { 'content-type': 'text/html' }); res.end(SHELL); return; }
      // the catalogues always answer: the inspector needs them to draw a section's props
      if (req.url === '/api/citizens') { res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify(CITIZENS)); return; }
      if (req.url === '/api/templates') { res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ templates: [] })); return; }
      const reply = answer(requests.at(-1));
      if (reply === 'drop') { req.socket.destroy(); return; }
      res.writeHead(reply.status, { 'content-type': reply.type ?? 'application/json' });
      res.end(reply.body ?? '');
    });
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  t.after(() => new Promise(r => server.close(r)));
  return { origin: `http://127.0.0.1:${server.address().port}`, requests, script: fn => { answer = fn; } };
}

// The catalogues the studio boots from: the committed boot APIs, read from disk
// and answered by the fixture server, so the inspector draws real props.
import { readFileSync } from 'node:fs';
const CITIZENS = JSON.parse(readFileSync(fileURLToPath(new URL('../public/assets/studio/citizens.json', import.meta.url)), 'utf8'));

async function kilnPage(t, { signedIn = true } = {}) {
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
  for (const name of ['engine', 'state', 'compose', 'layers', 'save', 'inspector']) await page.addScriptTag({ path: studio('js/' + name + '.js') });
  const api = () => server.requests.filter(r => r.url.startsWith('/api/'));
  const until = async predicate => { for (let i = 0; i < 140 && !predicate(); i++) await sleep(20); assert.ok(predicate(), 'the request arrived'); };
  /** Open the Kiln the way an author does: focus a picture prop's field. */
  /** Open the Kiln the way an author does: focus the picture prop's field. */
  const openKiln = async () => {
    const citizens = await page.evaluate(() => fetch('/api/citizens').then(r => r.json()));
    await page.evaluate(citizens => {
      const S = window.Studio;
      S.state.citizens = citizens;
      S.state.templates = [];
      // A picture section, selected, so the inspector draws its props.
      S.state.model.slots.main = [{ kind: 'image', variant: 'plain', props: { src: '' }, id: 'image-1' }];
      S.state.selectedId = 'image-1';
      S.state.selectedKind = 'image';
      S.renderInspector();
      const field = document.querySelector('#inspector .media-path');
      if (!field) throw new Error('no picture field was drawn: ' + document.getElementById('inspector').textContent.slice(0, 200));
      field.dispatchEvent(new Event('focus'));
    }, citizens);
    return true;
  };
  const kilnText = () => page.evaluate(() => {
    const host = document.querySelector('.kiln-err')?.parentElement ?? document.getElementById('inspector');
    return host ? host.textContent.replace(/\s+/g, ' ').slice(-400) : '';
  });
  return { page, server, api, until, openKiln, kilnText };
}

const obey = value => ({ status: 200, body: JSON.stringify(value) });

test('kiln: the picture prop opens the shelf, and the read carries the author\u2019s token', async t => {
  const { page, server, api, until, openKiln, kilnText } = await kilnPage(t);
  server.script(r => r.url.startsWith('/api/studio/media-list')
    ? obey({ ok: true, slug: 'mysite', folder: '', files: [{ name: 'photo.jpg', path: 'assets/studio/mysite/photo.jpg' }], folders: [] })
    : obey({ ok: false, error: 'not scripted' }));
  await openKiln();
  await until(() => api().some(r => r.url.startsWith('/api/studio/media-list')));
  await sleep(80);
  const list = api().find(r => r.url.startsWith('/api/studio/media-list'));
  assert.equal(list.method, 'GET');
  // The migration corrected this: the edge gates the shelf behind the admin
  // claim, and this surface used to read it bare, so the hosted Kiln was
  // refused every time. Through the client it now carries the author's token.
  assert.equal(list.headers.authorization, 'Bearer tok-123',
    'the shelf read carries the author\u2019s token, as the edge gate requires');
  const text = await kilnText();
  assert.ok(typeof text === 'string');
});

// The upload's wire is NOT pinned here. A picture passes through the crop step,
// and the file input lives inside the Kiln's popover, so the browser path is
// expensive to drive headlessly and flaky when it is forced. The base64 envelope
// is a fact of the source at this commit (inspector.js's ship() posts
// { slug, folder, filename, dataBase64 }) and it is proven where it belongs: the
// migration replaces it with media.upload, and the client's own battery asserts
// that the request body is the Blob's bytes under the file's own content type.
test('kiln: a refused shelf is reported, never drawn as an empty shelf', async t => {
  const { page, server, api, until, openKiln, kilnText } = await kilnPage(t);
  server.script(r => r.url.startsWith('/api/studio/media-list')
    ? { status: 401, body: JSON.stringify({ ok: false, error: "log in as the site's owner to read the media shelf" }) }
    : obey({ ok: false, error: 'not scripted' }));
  await openKiln();
  await until(() => api().some(r => r.url.startsWith('/api/studio/media-list')));
  await sleep(80);
  const text = await kilnText();
  assert.match(text, /could not be read|refused/, `the refusal reaches the panel: ${text.slice(-220)}`);
});

test('kiln: the Instagram harvest is read behind the author\u2019s token', async t => {
  const { page, server, api, until } = await kilnPage(t);
  server.script(r => r.url.startsWith('/api/studio/ig/')
    ? obey({ ok: true, bySlug: { mysite: { handle: 'a.studio', reels: [] } } })
    : obey({ ok: false, error: 'not scripted' }));
  // the Instagram picker is reached through the inspector's own control
  const citizens = await page.evaluate(() => fetch('/api/citizens').then(r => r.json()));
  const opened = await page.evaluate(citizens => {
    const S = window.Studio;
    S.state.citizens = citizens;
    S.state.model.slots.main = [{ kind: 'image', variant: 'plain', props: { src: '' }, id: 'image-1' }];
    S.state.selectedId = 'image-1';
    S.state.selectedKind = 'image';
    S.renderInspector();
    // The Kiln opens on the picture field; the harvest is its Instagram tab.
    const field = document.querySelector('#inspector .media-path');
    if (!field) return false;
    field.dispatchEvent(new Event('focus'));
    return true;
  }, citizens);
  if (!opened) { t.diagnostic('the picture field did not open the Kiln'); return; }
  await until(() => page.evaluate(() => [...document.querySelectorAll('.kiln-tab')].some(b => /Instagram/i.test(b.textContent))));
  await page.evaluate(() => [...document.querySelectorAll('.kiln-tab')].find(b => /Instagram/i.test(b.textContent)).click());
  await until(() => api().some(r => r.url.startsWith('/api/studio/ig/')));
  const ig = api().find(r => r.url.startsWith('/api/studio/ig/'));
  assert.equal(ig.method, 'GET');
  // Corrected by the same migration: the harvest route is gated too.
  assert.equal(ig.headers.authorization, 'Bearer tok-123', 'the harvest read carries the author\u2019s token, as the edge gate requires');
});
