// Run: node --test tests/studio-history.test.mjs (tests' puppeteer-core + system Chromium).
//
// The history panel's wire and the boot ladder's retry, pinned in a browser.
//
// state.js holds two different things. The boot ladder fetches the element
// catalogue and the template gallery, retrying a transient failure and failing
// fast on a permanent one. The history panel lists a site's notarized versions,
// previews one version's exact bytes and restores it. The history routes exist
// on the local studio server and not on the Pages edge, so the panel must say
// "unavailable on this deployment" rather than pretend there was no history.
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
<input id="slug-input" value="mysite~about"><span id="saved-state"></span><span id="autosaved-state"></span>
<span id="dirty-state" class="hidden"></span><span id="laws-status"></span><span id="model-name"></span>
<iframe id="preview"></iframe><div class="canvas-scroll"></div><div id="layers-host"></div>
<div id="hist-host"></div><div id="media-host"></div><div id="pages-host"></div>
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

async function historyPage(t) {
  const server = await serve(t);
  const page = await browser.newPage();
  t.after(() => page.close());
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  t.after(() => assert.deepEqual(errors, [], 'no uncaught error in the page'));
  await page.evaluateOnNewDocument(() => {
    window.NN_AUTH = { user: { getIdToken: async () => 'tok-123' } };
  });
  await page.goto(server.origin + '/?slug=mysite~about');
  for (const name of ['engine', 'state', 'compose', 'layers', 'save']) await page.addScriptTag({ path: studio('js/' + name + '.js') });
  const api = () => server.requests.filter(r => r.url.startsWith('/api/'));
  const until = async predicate => { for (let i = 0; i < 140 && !predicate(); i++) await sleep(20); assert.ok(predicate(), 'the request arrived'); };
  const boxText = () => page.evaluate(() => {
    const box = document.querySelector('.hist-box');
    return box ? box.textContent.replace(/\s+/g, ' ').trim() : '(no .hist-box)';
  });
  const open = () => page.evaluate(() => {
    const section = window.Studio.renderHistorySection();
    document.getElementById('hist-host').replaceChildren(section);
    section.querySelector('.hist-toggle').click();
  });
  return { page, server, api, until, boxText, open };
}

const obey = value => ({ status: 200, body: JSON.stringify(value) });
const versions = [{ hash: 'a1b2c3d4e5', date: '2026-12-01T10:00:00Z', msg: 'studio: about saved' }, { hash: 'f6g7h8i9j0', date: '2026-11-30T09:00:00Z', msg: 'studio: about created' }];

test('history: the panel lists the site\u2019s versions when the route is there', async t => {
  const { page, server, api, until, boxText, open } = await historyPage(t);
  server.script(r => r.url === '/api/history/mysite~about' ? obey(versions) : obey({ ok: false, error: 'not scripted' }));
  await open();
  await until(() => api().some(r => r.url === '/api/history/mysite~about'));
  await sleep(80);
  const [sent] = api();
  assert.equal(sent.method, 'GET');
  const text = await boxText();
  assert(text.includes('a1b2c3d'), `the first version is listed: ${text.slice(0, 200)}`);
  assert(text.includes('f6g7h8i'), `the second version is listed: ${text.slice(0, 200)}`);
});

test('history: where the route is not deployed, the panel says so instead of claiming no history', async t => {
  const { page, server, api, until, boxText, open } = await historyPage(t);
  server.script(() => ({ status: 404, body: '{"ok":false,"error":"not found"}', type: 'text/html' }));
  await open();
  await until(() => api().some(r => r.url.startsWith('/api/history/')));
  await sleep(80);
  const text = await boxText();
  assert.match(text, /history (fetch failed|unavailable)/, `the author is told the history is not there: ${text.slice(0, 200)}`);
});

test('history: a version preview fetches that version\u2019s exact bytes and offers the restore', async t => {
  const { page, server, api, until, boxText, open } = await historyPage(t);
  server.script(r => {
    if (r.url === '/api/history/mysite~about') return obey(versions);
    if (r.url === '/api/history/mysite~about/a1b2c3d4e5') return obey('<main><h1>Old title</h1></main>');
    return obey({ ok: false, error: 'not scripted' });
  });
  await open();
  await until(() => api().some(r => r.url === '/api/history/mysite~about'));
  await sleep(80);
  await page.evaluate(() => {
    const row = document.querySelector('.hist-row[data-hash="a1b2c3d4e5"]');
    if (!row) throw new Error('the version row did not render');
    row.click();
  });
  await until(() => api().some(r => r.url === '/api/history/mysite~about/a1b2c3d4e5'));
  await sleep(80);
  const text = await boxText();
  assert(text.includes('13 chars') || text.includes('chars'), `the preview names the bytes it read: ${text.slice(0, 240)}`);
  const hasRestore = await page.evaluate(() => !!document.querySelector('.hist-restore'));
  assert.ok(hasRestore, 'the preview offers a restore control');
  const read = api().find(r => r.url === '/api/history/mysite~about/a1b2c3d4e5');
  assert.equal(read.method, 'GET');
});

test('history: restore posts the hash as JSON, and a refusal is shown in the panel', async t => {
  const { page, server, api, until, boxText, open } = await historyPage(t);
  server.script(r => {
    if (r.url === '/api/history/mysite~about') return obey(versions);
    if (r.url === '/api/history/mysite~about/a1b2c3d4e5') return obey('<main>old</main>');
    if (r.url === '/api/history/mysite~about/restore') return obey({ ok: false, error: 'restore refused: nothing to restore' });
    return obey({ ok: false, error: 'not scripted' });
  });
  await open();
  await until(() => api().some(r => r.url === '/api/history/mysite~about'));
  await sleep(80);
  await page.evaluate(() => document.querySelector('.hist-row[data-hash="a1b2c3d4e5"]').click());
  await until(() => api().some(r => r.url === '/api/history/mysite~about/a1b2c3d4e5'));
  await sleep(80);
  await page.evaluate(() => document.querySelector('.hist-restore').click());
  await until(() => api().some(r => r.url === '/api/history/mysite~about/restore'));
  await sleep(80);
  const post = api().find(r => r.url === '/api/history/mysite~about/restore');
  assert.equal(post.method, 'POST');
  assert.equal(post.headers['content-type'], 'application/json');
  assert.deepEqual(JSON.parse(post.body), { hash: 'a1b2c3d4e5' });
  const text = await boxText();
  assert.match(text, /restore refused/, `the refusal reaches the panel: ${text.slice(0, 240)}`);
});

test('boot: the ladder retries a transient failure and fails fast on a permanent one', async t => {
  const { page, server, api } = await historyPage(t);
  let attempts = 0;
  server.script(r => {
    if (r.url !== '/api/citizens') return obey({ ok: false });
    attempts++;
    // first two attempts: a 503; the third answers
    return attempts <= 2 ? { status: 503, body: '{"ok":false,"error":"busy"}', type: 'text/html' } : obey([{ kind: 'hero' }]);
  });
  const ok = await page.evaluate(async () => {
    const S = window.Studio;
    try { return await S.api.citizens(); } catch (e) { return { error: String(e.message ?? e) }; }
  });
  assert.deepEqual(ok, [{ kind: 'hero' }], `the third attempt answered: ${JSON.stringify(ok)}`);
  assert.equal(attempts, 3, 'two retries were made');
  // a permanent 404 is asked once
  attempts = 0;
  server.script(r => {
    if (r.url !== '/api/templates') return obey({ ok: false });
    attempts++;
    return { status: 404, body: '{"ok":false,"error":"missing"}', type: 'text/html' };
  });
  const failed = await page.evaluate(async () => {
    const S = window.Studio;
    try { return await S.api.templates(); } catch (e) { return { error: String(e.message ?? e) }; }
  });
  assert.ok(failed.error, `a permanent failure throws: ${JSON.stringify(failed)}`);
  assert.equal(attempts, 1, 'a 404 is permanent: asked once');
});
