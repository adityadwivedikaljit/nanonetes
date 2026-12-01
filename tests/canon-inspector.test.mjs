// Run: node --test tests/canon-inspector.test.mjs (tests' puppeteer-core + system Chromium).
// No service, credentials or catalogue writes. The fixture uses the real browser
// engine, state, inspector, history and iframe renderer; only boot chrome is omitted.
import assert from 'node:assert/strict';
import test, { before, after } from 'node:test';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const studio = file => fileURLToPath(new URL('../public/studio/' + file, import.meta.url));
let browser;
before(async () => { browser = await puppeteer.launch({ executablePath: process.env.CHROME_BIN || '/usr/bin/chromium', headless: true, args: ['--disable-dev-shm-usage'] }); });
after(() => browser?.close());

async function fixture(t) {
  const page = await browser.newPage();
  t.after(() => page.close());
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  t.after(() => assert.deepEqual(errors, []));
  await page.setViewport({ width: 900, height: 780 });
  await page.setContent(`<main><button id="other">Other placement</button><button id="undo">Undo</button><button id="redo">Redo</button><button id="bulk">Select both</button><button id="external">External CSS change</button></main><div style="display:flex;min-height:0;flex:1"><iframe id="preview" title="Canvas" style="flex:1"></iframe><section id="right" class="panel" style="width:272px"><div id="inspector"></div></section></div>`);
  await page.addStyleTag({ path: studio('studio.css') });
  await page.addStyleTag({ path: studio('canon-inspector.css') });
  for (const name of ['engine', 'state', 'canon-inspector', 'inspector']) await page.addScriptTag({ path: studio('js/' + name + '.js') });
  await page.evaluate(() => {
    const S = window.Studio;
    const original = { id: 'source-id', name: 'Article link', html: '<article class="c-stage" style="--c-inline:8px"><a href="/one">Read <em>more</em> now</a><p>Next</p></article>', css: '.c-stage{--c-ink:navy} @media (min-width:1px){.c-stage{--c-extra:"a;b"}}', js: '', tokens: {}, provenance: { rev: 3 } };
    // This is the actual composer and journal, just without autosave/debounce.
    S.focusPreview = () => {};
    S.runCompose = S.scheduleCompose = () => {
      S.recordCompose();
      const result = window.StudioEngine.composeHandler(S.state.model);
      if (!result.html) throw Error(result.error);
      S.$('#preview').srcdoc = result.html;
    };
    const ids = [S.insertCanon(original), S.insertCanon(original)];
    const select = i => { S.state.selectedId = ids[i]; S.state.selectedKind = 'canon'; S.state.multiSel = []; S.renderInspector(); };
    select(0);
    const base = S.state.journalIndex;
    window.inspectCopies = () => ({ copies: S.state.model.slots.main.map(s => s.props.instance), original, edits: S.state.journalIndex - base });
    S.$('#other').onclick = () => select(1 - ids.indexOf(S.state.selectedId));
    S.$('#undo').onclick = S.undo;
    S.$('#redo').onclick = S.redo;
    S.$('#bulk').onclick = () => { S.state.multiSel = ids; S.renderInspector(); };
    S.$('#external').onclick = () => S.updateCanon({ ...S.selectedCanon(), css: '.c-stage { color: navy }' });
    // Simulate a non-focus-stealing application repaint while typing.
    window.addEventListener('keydown', e => { if (e.key === 'F2') S.renderInspector(); });
  });
  const click = name => page.locator(`::-p-aria([name="${name}"][role="button"])`).setTimeout(2500).click();
  const field = name => `.canon-inspector [aria-label="${name}"]`;
  const fill = (name, value) => page.locator(field(name)).setTimeout(2500).fill(value);
  const select = (name, value) => page.select(field(name), value);
  const value = name => page.$eval(field(name), el => el.value);
  const data = () => page.evaluate(() => window.inspectCopies());
  const shot = async name => { if (process.env.CANON_INSPECTOR_SHOTS) await (await page.$('#right')).screenshot({ path: `${process.env.CANON_INSPECTOR_SHOTS}/${name}.png` }); };
  return { page, click, fill, select, value, field, data, shot };
}

test('finds nested and inline declarations; Apply and Reset are per-placement undo steps', async t => {
  const { page, click, fill, value, field, data, shot } = await fixture(t);
  await click('Tokens');
  assert.deepEqual(await page.$$eval(field('Design token') + ' option', ns => ns.map(n => n.value)), ['--c-extra', '--c-ink', '--c-inline']);
  await fill('Search tokens', 'a;b');
  assert.equal(await value('Token value'), '"a;b"');
  await fill('Token value', '"updated"');
  const focused = await page.$(field('Token value'));
  await page.keyboard.press('F2');
  assert.ok(await focused.evaluate(el => document.activeElement === el));
  assert.equal(await value('Token value'), '"updated"');
  assert.equal((await data()).edits, 0);
  await click('Apply changes');
  const result = await data();
  assert.deepEqual(result.copies[0].tokens, { '--c-extra': '"updated"' });
  assert.deepEqual(result.copies[0].provenance, { rev: 3 });
  assert.deepEqual(result.copies[1], result.original);
  assert.equal(result.edits, 1);
  await shot('tokens');
  await click('Reset token');
  await click('Apply changes');
  assert.deepEqual((await data()).copies[0].tokens, {});
  assert.equal(await value('Token value'), '"a;b"');
  await page.click('#undo');
  assert.equal(await value('Token value'), '"updated"');
  await page.click('#redo');
  assert.equal(await value('Token value'), '"a;b"');
});

test('semantic edits preserve inline children, link attributes, accessible names and order', async t => {
  const { page, click, fill, select, data, shot } = await fixture(t);
  await select('Element', '1'); // article > a
  await fill('Text part 1', 'Explore ');
  await fill('href', '/two');
  await fill('New attribute name', 'aria-label');
  await click('Add attribute');
  await fill('aria-label', 'Explore the article');
  await page.locator('summary::-p-text(Structure)').click();
  await click('Move later');
  await select('Child element type', 'strong');
  await click('Add child');
  await fill('Element text', ' today');
  await shot('elements');
  await click('Apply changes');
  const { copies, original, edits } = await data();
  assert.match(copies[0].html, /<p>Next<\/p><a href="\/two" aria-label="Explore the article">Explore <em>more<\/em> now<strong> today<\/strong><\/a>/);
  assert.deepEqual(copies[1], original);
  assert.equal(edits, 1);
  await click('Remove element');
  await click('Apply changes');
  assert.ok(!(await data()).copies[0].html.includes('<strong>'));
  await page.click('#undo');
  assert.equal((await data()).copies[0].html, copies[0].html);
});

test('raw edits share one draft and behavior runs in the real sandbox, not Studio', async t => {
  const { page, click, fill, select, data, shot } = await fixture(t);
  await click('Source');
  const html = '<article class="c-root"><button>Start</button></article>';
  const css = '.c-root { --c-ink: teal; color: var(--c-ink) }';
  const js = 'function mountComponent(root) { document.body.dataset.behavior = "mounted"; root.querySelector("button").textContent = "Ready"; }';
  await fill('HTML source', html);
  await select('Source language', 'css'); await fill('CSS source', css);
  await select('Source language', 'js'); await fill('JavaScript source', js);
  await click('Tokens');
  await fill('Token value', 'purple');
  await click('Source');
  await shot('source');
  assert.equal((await data()).edits, 0);
  await click('Apply changes');
  const { copies, original, edits } = await data();
  assert.deepEqual(copies[0], { ...original, html, css, js, tokens: { '--c-ink': 'purple' } });
  assert.deepEqual(copies[1], original);
  assert.equal(edits, 1);
  const canvas = await (await page.$('#preview')).contentFrame();
  const handle = await canvas.waitForSelector('iframe[data-canon-frame]');
  const child = await handle.contentFrame();
  await child.waitForSelector('body[data-behavior="mounted"]');
  assert.equal(await child.$eval('button', b => b.textContent), 'Ready');
  assert.equal(await child.$eval('.c-root', n => getComputedStyle(n).color), 'rgb(128, 0, 128)');
  assert.equal(await handle.evaluate(f => f.sandbox.value), 'allow-scripts');
  assert.equal(await page.evaluate(() => document.body.dataset.behavior), undefined);
  assert.equal(await canvas.evaluate(() => document.body.dataset.behavior), undefined);
  await page.click('#other');
  await click('Source');
  assert.equal(await page.$eval('[aria-label="HTML source"]', e => e.value), original.html);
});

test('concurrent source changes do not overwrite drafts; placement and bulk tools remain available', async t => {
  const { page, click, fill, select, value, data } = await fixture(t);
  assert.ok(await page.$('#inspector .design-group'));
  await click('Source');
  await select('Source language', 'css');
  await fill('CSS source', 'article { color: red }');
  await page.click('#external');
  assert.equal(await value('CSS source'), 'article { color: red }');
  assert.ok(await page.locator('::-p-aria([name="Apply changes"][role="button"])').map(b => b.disabled).wait());
  assert.match(await page.$eval('.canon-inspector [role="status"]', el => el.textContent), /saved CSS changed/);
  await click('Discard draft');
  assert.equal(await value('CSS source'), '.c-stage { color: navy }');
  assert.equal((await data()).edits, 1);
  await page.click('#bulk');
  assert.equal(await page.$('.canon-inspector'), null);
  assert.match(await page.$eval('#inspector', n => n.textContent), /2 sections selected/);
});
