// Run: node --test tests/studio-surface.test.mjs (tests' puppeteer-core + system Chromium).
//
// The save and load path's wire, pinned in a browser. The real editor scripts
// (engine, state, compose, layers, save) in headless Chromium against a local
// server that records every request. The page makes its own fetch calls.
//
// save.js decides what the author is told from three answers: the status, the
// server's envelope, and whether the deployment carries a law report. Every
// branch it can take is here before the file is migrated to the API client:
// a real save, the site-publish fallback to a single-page save, a publish
// where every page was skipped, a 401, a signed-out autosave, a draft that
// wins over the published copy, and a site custom-code load and save.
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
<input id="slug-input" value="mysite">
<span id="saved-state"></span><span id="autosaved-state"></span><span id="dirty-state" class="hidden"></span>
<span id="laws-status"></span><div id="domain-strip" class="hidden"><a id="ds-url"></a><button id="ds-copy"></button><button id="ds-connect"></button></div>
<span id="model-name"></span><div id="layers-host"></div>
<iframe id="preview"></iframe><div class="canvas-scroll"></div>
</main></body></html>`;

async function serve(t) {
  const requests = [];
  let answer = () => ({ status: 404, body: '{"ok":false,"error":"not scripted"}' });
  const server = createServer((req, res) => {
    let body = '';
    req.on('data', c => { body += c; });
    req.on('end', () => {
      requests.push({ method: req.method, url: req.url, headers: req.headers, body: body || null });
      if (req.url.split('?')[0] === '/') { res.writeHead(200, { 'content-type': 'text/html' }); res.end(SHELL); return; }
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

async function savePage(t, { signedIn = true } = {}) {
  const server = await serve(t);
  const page = await browser.newPage();
  t.after(() => page.close());
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  t.after(() => assert.deepEqual(errors, [], 'no uncaught error in the page'));
  await page.evaluateOnNewDocument(signedIn => {
    window.NN_AUTH = { user: signedIn ? { getIdToken: async () => 'tok-123' } : { getIdToken: async () => { throw new Error('signed out'); } } };
  }, signedIn);
  await page.goto(server.origin + '/');
  for (const name of ['engine', 'state', 'compose', 'layers', 'save']) await page.addScriptTag({ path: studio('js/' + name + '.js') });
  const api = () => server.requests.filter(r => r.url.startsWith('/api/'));
  const flash = () => page.$eval('#saved-state', el => el.textContent);
  const badge = () => page.$eval('#laws-status', el => el.textContent);
  const until = async predicate => { for (let i = 0; i < 100 && !predicate(); i++) await sleep(20); assert.ok(predicate(), 'the request arrived'); };
  return { page, server, api, flash, badge, until };
}

const obey = value => ({ status: 200, body: JSON.stringify(value) });

test('save: a real save posts the model with the author\u2019s token and says what the deployment did', async t => {
  const { page, server, api, flash, badge } = await savePage(t);
  // the local deployment answers with the shared handler: a model, a law report, and a written copy
  server.script(r => r.url === '/api/publish/mysite' && r.method === 'POST'
    ? obey({ ok: true, site: 'mysite', published: ['mysite'], skipped: [], lawReport: { ok: true, checks: 12, violationsCount: 0 } })
    : { status: 404, body: '{"ok":false,"error":"not scripted"}' });
  const seen = await page.evaluate(async () => {
    const S = window.Studio;
    await S.runCompose();   // the draft merge, then the model
    await S.saveSlug();
    return { dirty: S.isDirty(), word: document.getElementById('autosaved-state').textContent, domain: document.getElementById('ds-url').textContent };
  });
  const [sent] = api();
  assert.equal(sent.method, 'POST');
  assert.equal(sent.url, '/api/publish/mysite');
  assert.equal(sent.headers['content-type'], 'application/json');
  assert.equal(sent.headers.authorization, 'Bearer tok-123', 'the save carries the author\u2019s token');
  assert.deepEqual(JSON.parse(sent.body).siteCustom, [], 'the live site custom-code list rides the publish');
  assert.match(await flash(), /published 1 page/, `says what was published: ${await flash()}`);
  assert.equal(await badge(), 'laws · clean · 12');
  assert.equal(seen.dirty, false, 'a real save re-baselines: the page is no longer dirty');
  assert.equal(seen.word, 'Autosaved');
  assert.match(seen.domain, /:\/\/mysite\.nanonetes\.com/, 'the live URL appears only after a real save');
});

test('save: an older deployment has no site publish - the page save is used, and the author is told', async t => {
  const { page, server, api, flash, badge } = await savePage(t);
  server.script(r =>
    r.url === '/api/publish/mysite' ? { status: 404, body: '{"ok":false,"error":"not found"}' }
      : r.url === '/api/save' ? obey({ ok: true, slug: 'mysite' })   // the edge answer: no law report
        : { status: 404, body: '{"ok":false,"error":"not scripted"}' });
  await page.evaluate(async () => { const S = window.Studio; await S.runCompose(); await S.saveSlug(); });
  const calls = api();
  assert.equal(calls[0].url, '/api/publish/mysite');
  assert.equal(calls[1].url, '/api/save', 'the fallback is a page save');
  assert.deepEqual(JSON.parse(calls[1].body), { slug: 'mysite', model: JSON.parse(calls[1].body).model });
  assert.match(await flash(), /this page only/, 'the author is told the publish was not site-wide');
});

test('save: the site publish ran and every page was skipped - that is not a success', async t => {
  const { page, server, flash } = await savePage(t);
  server.script(() => obey({ ok: false, site: 'mysite', published: [], skipped: ['a', 'b'], lawReport: { ok: false, checks: 0, violationsCount: 0 }, error: 'the publish plan could not be built' }));
  await page.evaluate(async () => { const S = window.Studio; await S.runCompose(); await S.saveSlug(); });
  assert.match(await flash(), /publish refused: the publish plan could not be built/, await flash());
});

test('save: signed out, the autosave posts bare and the refusal is shown by name', async t => {
  const { page, server, api, flash, until } = await savePage(t, { signedIn: false });
  server.script(() => ({ status: 401, body: JSON.stringify({ ok: false, error: 'log in as the site\u2019s owner to save' }) }));
  const seen = await page.evaluate(async () => {
    const S = window.Studio;
    // The autosave only runs for a dirty page: compose, then drift the model the
    // way an author's edit does, and let dirtyCheck see it.
    await S.runCompose();
    S.dirtyCheck();
    S.state.model.title = 'An edit worth autosaving';
    S.dirtyCheck();
    const dirty = S.isDirty();
    await S.saveDraft();   // never throws: it flashes
    return { dirty, flash: document.getElementById('saved-state').textContent };
  });
  await until(() => api().some(r => r.url === '/api/save'));
  const draft = api().find(r => r.url === '/api/save');
  assert(draft, 'the autosave reached the server');
  assert.equal(draft.headers.authorization, undefined, 'a signed-out autosave posts bare');
  assert.equal(JSON.parse(draft.body).slug, 'draft-mysite', 'an autosave can never overwrite a published site');
  assert.equal(seen.dirty, true, 'the page was dirty when the autosave ran');
  assert.match(seen.flash, /draft not saved: log in as the site\u2019s owner to save/, seen.flash);
});

test('save: a signed-out publish is refused in the server\u2019s words, and no fallback is attempted', async t => {
  const { page, server, api, flash } = await savePage(t, { signedIn: false });
  server.script(r => r.url === '/api/publish/mysite' ? { status: 401, body: JSON.stringify({ ok: false, error: 'log in as the site\u2019s owner to publish' }) } : obey({ ok: true }));
  const result = await page.evaluate(async () => { const S = window.Studio; await S.runCompose(); return S.saveSlug(); });
  assert.deepEqual(result, { ok: false, error: 'log in as the site\u2019s owner to publish' });
  assert.match(await flash(), /log in as the site\u2019s owner to publish/);
  assert.equal(api().length, 1, 'a 401 ends the save: no page fallback');
});

test('save: load prefers the autosaved draft and says so; without one it loads the published copy', async t => {
  const model = { title: 'The saved page', theme: 'beauty', layout: 'single', slots: { main: [] } };
  for (const [label, reply, expectSource] of [
    ['the draft wins', obey({ ok: true, slug: 'mysite', source: 'draft', model: { ...model, title: 'Draft title' } }), 'draft'],
    ['no draft', { status: 404, body: '{"ok":false,"reason":"nothing"}' }, 'published'],
    ['an older deployment has no working route', 'drop', 'published'],
  ]) {
    const { page, server, api, flash } = await savePage(t);
    server.script(r =>
      r.url === '/api/working/mysite' ? reply
        : r.url === '/api/site/mysite' ? obey({ ok: true, slug: 'mysite', model })
          : r.url === '/api/site-custom/mysite' ? obey({ ok: true, site: 'mysite', custom: [] })
            : { status: 404, body: '{"ok":false,"error":"not scripted"}' });
    const seen = await page.evaluate(async () => {
      const S = window.Studio;
      const out = await S.loadSlug('mysite');
      return { out, title: S.state.model.title, status: document.getElementById('laws-status').textContent, flash: document.getElementById('saved-state').textContent };
    });
    assert.equal(seen.out.source, expectSource, `${label}: source`);
    if (expectSource === 'draft') {
      assert.equal(seen.title, 'Draft title', `${label}: the draft's model is what opens`);
      assert.match(seen.status, /restored your autosaved draft/);
    } else {
      assert.equal(seen.title, 'The saved page', `${label}: the published model opens`);
      assert.match(seen.status, /loaded mysite/);
    }
    const working = api().find(r => r.url === '/api/working/mysite');
    assert.equal(working.headers.authorization, 'Bearer tok-123', `${label}: the working read carries the author\u2019s token`);
  }
});

test('save: load with no persistence anywhere says so instead of pretending', async t => {
  const { page, server, flash } = await savePage(t);
  server.script(() => ({ status: 404, body: '{"ok":false,"reason":"not built by the studio"}' }));
  const out = await page.evaluate(async () => { const S = window.Studio; return S.loadSlug('mysite'); });
  assert.equal(out.ok, false);
  const status = await page.$eval('#laws-status', el => el.textContent);
  assert.match(status, /no persistence backend/);
});

test('save: the site custom-code list loads and saves, and a refusal keeps the author\u2019s truth', async t => {
  const custom = [{ name: 'site script', code: 'console.log(1)', placement: 'body-end', category: 'essential', scope: 'all-pages' }];
  for (const [label, script, expect] of [
    ['it saves', () => obey({ ok: true, site: 'mysite', custom }), { ok: true }],
    ['the server refuses', () => ({ status: 400, body: JSON.stringify({ ok: false, error: 'the body is not JSON' }) }), 'the body is not JSON'],
    ['the connection drops', () => 'drop', 'offline'],
  ]) {
    const { page, server, api } = await savePage(t);
    server.script(r =>
      r.url === '/api/site-custom/mysite' && r.method === 'POST' ? script()
        : r.url === '/api/site-custom/mysite' ? obey({ ok: true, site: 'mysite', custom })
          : { status: 404, body: '{"ok":false,"error":"not scripted"}' });
    const seen = await page.evaluate(async custom => {
      const S = window.Studio;
      await S.loadSiteCustom();
      S.state.siteCustom = custom;
      const out = await S.saveSiteCustom();
      return { out, flash: document.getElementById('saved-state').textContent, custom: S.state.siteCustom };
    }, custom);
    if (expect.ok) {
      assert.equal(seen.out.ok, true, `${label}: the save succeeded`);
      assert.deepEqual(seen.custom, custom);
    } else {
      assert.equal(seen.out.ok, false, `${label}: the refusal is reported`);
      assert.equal(seen.out.error, expect, `${label}: the server's words reach the author`);
    }
    const post = api().find(r => r.method === 'POST' && r.url === '/api/site-custom/mysite');
    assert.equal(post.headers.authorization, 'Bearer tok-123', `${label}: the write carries the author\u2019s token`);
    assert.deepEqual(JSON.parse(post.body), { custom });
  }
});
