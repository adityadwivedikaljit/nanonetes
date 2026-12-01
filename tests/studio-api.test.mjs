// Run: node --test tests/studio-api.test.mjs (tests' puppeteer-core + system Chromium).
//
// The real editor scripts (engine, state, comments, assets) in headless Chromium
// against a local server that records every request and answers from a script.
// The page makes its own fetch calls; nothing in it is mocked. This is the
// assets and comments panels' wire, pinned: what they send, and what the author
// is left holding when the server answers, refuses, or is not there.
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

/** A local server: a blank page at /, every /api request recorded and answered from the test's script. */
async function serve(t) {
  const requests = [];
  let answer = () => ({ status: 404, body: '{"ok":false,"error":"not scripted"}' });
  const server = createServer((req, res) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      const record = { method: req.method, url: req.url, headers: req.headers, body: body || null };
      requests.push(record);
      if (req.url === '/') {
        res.writeHead(200, { 'content-type': 'text/html' });
        res.end('<!doctype html><html><head></head><body><main><input id="slug-input" value="mysite"><div id="comments-host"></div><span id="bell-badge" class="hidden"></span><span id="saved-state"></span></main></body></html>');
        return;
      }
      const reply = answer(record);
      if (reply === 'drop') { req.socket.destroy(); return; }
      res.writeHead(reply.status, { 'content-type': reply.type ?? 'application/json' });
      res.end(reply.body);
    });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  return { origin: `http://127.0.0.1:${server.address().port}`, requests, script: fn => { answer = fn; } };
}

async function studioPage(t, { signedIn = true } = {}) {
  const server = await serve(t);
  const page = await browser.newPage();
  t.after(() => page.close());
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  t.after(() => assert.deepEqual(errors, [], 'no uncaught error in the page'));
  await page.evaluateOnNewDocument(signedIn => {
    window.NN_AUTH = { user: signedIn
      ? { getIdToken: async () => 'tok-123' }
      : { getIdToken: async () => { throw new Error('no signed-in user'); } } };
  }, signedIn);
  await page.goto(server.origin + '/');
  for (const name of ['engine', 'state', 'comments', 'assets']) await page.addScriptTag({ path: studio('js/' + name + '.js') });
  const api = () => server.requests.filter(r => r.url.startsWith('/api/'));
  const until = async predicate => { for (let i = 0; i < 100 && !predicate(); i++) await sleep(20); assert.ok(predicate(), 'the request arrived'); };
  return { page, server, api, until };
}

const obey = value => ({ status: 200, body: JSON.stringify(value) });
const refuse = (error, status = 401) => ({ status, body: JSON.stringify({ ok: false, error }) });

test('assets: the remote library wins when the wire answers, and is asked for once in 15 seconds', async t => {
  const { page, server, api } = await studioPage(t);
  const remote = [{ name: 'Remote set', sections: [{ kind: 'hero' }] }];
  server.script(r => r.url === '/api/assets/mysite' && r.method === 'GET' ? obey({ ok: true, libraries: remote }) : refuse('no'));
  const seen = await page.evaluate(async remote => {
    const S = window.Studio;
    let rerenders = 0;
    await S.syncAssets(() => rerenders++);
    const first = S.assetLibs();
    await S.syncAssets(() => rerenders++);
    return { first, stored: localStorage.getItem('nn-assets-mysite'), rerenders, second: S.assetLibs() };
  }, remote);
  assert.deepEqual(seen.first, remote, 'the remote list is what the panels render');
  assert.deepEqual(JSON.parse(seen.stored), remote, 'and it is adopted into the offline store');
  assert.equal(seen.rerenders, 1, 'the panel re-renders once: when the library actually moved');
  assert.deepEqual(seen.second, remote);
  const [sent] = api();
  assert.equal(api().length, 1, 'the 15-second loop guard holds');
  assert.equal(sent.method, 'GET');
  assert.equal(sent.url, '/api/assets/mysite');
  assert.equal(sent.headers.authorization, 'Bearer tok-123', 'the author\u2019s token rides the read');
  assert.equal(sent.headers['content-type'], undefined, 'a read declares no body');
});

test('assets: signed out, or refused, the local store is the truth', async t => {
  const local = [{ name: 'My local set', sections: [] }];
  for (const [label, options, reply] of [
    ['signed out', { signedIn: false }, refuse('log in as the site\u2019s owner')],
    ['signed in and refused', {}, refuse('log in as the site\u2019s owner')],
    ['signed in and the server has nothing to say', {}, obey({ ok: true, libraries: [] })],
    ['the connection drops', {}, 'drop'],
  ]) {
    const { page, server } = await studioPage(t, options);
    server.script(() => reply);
    const seen = await page.evaluate(async local => {
      const S = window.Studio;
      localStorage.setItem('nn-assets-mysite', JSON.stringify(local));
      let rerenders = 0;
      await S.syncAssets(() => rerenders++);
      return { libs: S.assetLibs(), rerenders };
    }, local);
    assert.deepEqual(seen.libs, local, `${label}: the author\u2019s local library is still what renders`);
    assert.equal(seen.rerenders, 0, `${label}: nothing moved, so nothing re-rendered`);
  }
});

test('assets: the write is local always, and remote exactly when the server obeys', async t => {
  const libs = [{ name: 'Fresh set', sections: [] }];
  const cases = [
    ['obeys', obey({ ok: true }), true],
    ['says no', obey({ ok: false, error: 'libraries: expected a list' }), false],
    ['refuses', refuse('log in as the site\u2019s owner'), false],
    ['is not there', 'drop', false],
  ];
  for (const [label, reply, expected] of cases) {
    const { page, server, api } = await studioPage(t);
    server.script(() => reply);
    const stored = await page.evaluate(async libs => {
      const S = window.Studio;
      S.setAssetLibs('other', []);
      const ok = await S.persistAssets('mysite', libs);
      return { ok, stored: localStorage.getItem('nn-assets-mysite'), libs: S.assetLibs('mysite') };
    }, libs);
    assert.equal(stored.ok, expected, `${label}: the promise resolves to what the wire did`);
    assert.deepEqual(JSON.parse(stored.stored), libs, `${label}: the local write always happens`);
    assert.deepEqual(stored.libs, libs, `${label}: the session\u2019s truth is the write the author just made`);
    const [sent] = api();
    assert.equal(sent.method, 'POST');
    assert.equal(sent.url, '/api/assets/mysite');
    assert.equal(sent.headers['content-type'], 'application/json');
    assert.equal(sent.headers.authorization, 'Bearer tok-123');
    assert.deepEqual(JSON.parse(sent.body), { libraries: libs });
  }
});

test('comments: remote threads draw when the wire answers', async t => {
  const { page, server, api } = await studioPage(t);
  const threads = [{ section: 'Hero (hero)', text: 'tighten the lede', at: 1, author: 'Aditi', resolved: false }];
  server.script(r => r.url === '/api/comments/mysite' && r.method === 'GET' ? obey({ ok: true, comments: threads }) : refuse('no'));
  await page.evaluate(() => window.Studio.renderComments());
  const text = await page.$eval('#comments-host', el => el.textContent);
  assert.ok(text.includes('tighten the lede'), `the remote thread is on screen: ${text.slice(0, 120)}`);
  const [sent] = api();
  assert.equal(sent.method, 'GET');
  assert.equal(sent.url, '/api/comments/mysite');
  assert.equal(sent.headers.authorization, 'Bearer tok-123');
});

test('comments: signed out, or refused, the local threads draw', async t => {
  const local = [{ section: 'Hero (hero)', text: 'a local thread', at: 2, author: 'You', resolved: false }];
  for (const [label, options, reply] of [
    ['signed out', { signedIn: false }, refuse('log in as the site\u2019s owner')],
    ['signed in and refused', {}, refuse('log in as the site\u2019s owner')],
    ['signed in and the server has no threads', {}, obey({ ok: true })],
    ['the connection drops', {}, 'drop'],
  ]) {
    const { page, server } = await studioPage(t, options);
    server.script(() => reply);
    await page.evaluate(local => localStorage.setItem('nn-comments-mysite', JSON.stringify(local)), local);
    await page.evaluate(() => window.Studio.renderComments());
    const text = await page.$eval('#comments-host', el => el.textContent);
    assert.ok(text.includes('a local thread'), `${label}: the author\u2019s local thread is still on screen: ${text.slice(0, 120)}`);
  }
});

test('comments: adding a thread keeps it locally and posts the whole list', async t => {
  const { page, server, api, until } = await studioPage(t);
  server.script(() => obey({ ok: true }));
  await page.evaluate(() => window.Studio.renderComments());
  await page.type('.comment-add-text', 'move the gallery up');
  await page.click('.comment-add-btn');
  await until(() => api().some(r => r.method === 'POST'));
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('nn-comments-mysite')));
  assert.equal(stored.at(-1).text, 'move the gallery up', 'the thread is in the offline store at once');
  assert.equal(stored.at(-1).author, 'You');
  const post = api().find(r => r.method === 'POST');
  assert.equal(post.url, '/api/comments/mysite');
  assert.equal(post.headers['content-type'], 'application/json');
  assert.deepEqual(JSON.parse(post.body).comments.at(-1).text, 'move the gallery up', 'the server is offered the whole list');
  assert.equal(post.headers.authorization, 'Bearer tok-123', 'the write carries the author\u2019s token: until 2026-12-02 it never did, and the edge gate refused every bare post');
});
