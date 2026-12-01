// Arch/Linux: start the native scripts/studio-server.ts on 8773 with a NEW /tmp
// directory as its second application argument (isolated site store, Git disabled).
// After packaging the real catalogue and engine, run: node tests/webnetes-canon.e2e.mjs
// Never connects to an existing browser; no API seeding, synthetic events, or mock responses.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { mkdtemp, readFile, realpath, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import puppeteer from 'puppeteer-core';

const origin = 'http://127.0.0.1:8773';
const slug = 'canon-e2e-' + randomUUID().slice(0, 8);
const indexPath = '/studio/canon-data/index.json';
const specimens = ['21st-dev__blocks__v-accordion-10__12161', '21st-dev__ui__accordion-05__5863'];
const heading = 'Local editorial heading', copyHeading = 'Independent duplicate heading';
const color = '#c4e6dc', computedColor = 'rgb(196, 230, 220)';
const stages = [], errors = [], blockedRequests = [];
const report = { slug, origin, stages, errors, blockedRequests };
const evidence = await mkdtemp('/tmp/webnetes-canon-e2e-');
console.log('Evidence:', evidence);
let browser, page, step = 'setup', profile;
const ok = id => stages.some(s => s.id === id && s.status === 'passed');

// Refuse the normal dev server even if somebody restarted it on the test port.
async function isolatedStore() {
  const ss = execFileSync('ss', ['-H', '-ltnp', 'sport = :8773'], { encoding: 'utf8' });
  const pid = ss.match(/127\.0\.0\.1:8773\s.*pid=(\d+)/)?.[1];
  assert.ok(pid, 'No owned native loopback listener on port 8773');
  const args = (await readFile(`/proc/${pid}/cmdline`, 'utf8')).split('\0').filter(Boolean);
  const i = args.findIndex(s => /(?:^|\/)studio-server\.ts$/.test(s));
  assert.ok(i >= 0 && args[i+1] === '8773' && args[i+2], 'Refusing non-isolated server');
  const cwd = await realpath(`/proc/${pid}/cwd`);
  assert.equal(await realpath(resolve(cwd, args[i])), await realpath(fileURLToPath(new URL('../scripts/studio-server.ts', import.meta.url))));
  const dir = await realpath(resolve(cwd, args[i+2]));
  assert.ok(dir.startsWith('/tmp/'), 'Site store must be a dedicated /tmp directory');
  return dir;
}

async function guard(p, offlineFile) {
  p.setDefaultTimeout(6500);
  await p.setBypassServiceWorker(true);
  await p.setCacheEnabled(false);
  if (offlineFile) await p.setOfflineMode(true);
  await p.setRequestInterception(true);
  p.on('request', req => {
    const u = new URL(req.url());
    const inline = ['data:', 'about:', 'blob:'].includes(u.protocol);
    const local = !offlineFile && u.origin === origin;
    let allowed = inline || (offlineFile ? req.url() === offlineFile : local);
    if (local && !['GET', 'HEAD', 'OPTIONS'].includes(req.method())) {
      const body = req.postData();
      let site; try { site = JSON.parse(body || '{}').slug; } catch { /* not an authorized save */ }
      allowed = req.method() === 'POST' && u.pathname === '/api/save' && site === 'draft-' + slug;
    }
    if (!allowed) blockedRequests.push({ step, offline: !!offlineFile, method: req.method(), url: u.origin + u.pathname });
    void (allowed ? req.continue() : req.abort('blockedbyclient')).catch(() => {});
  });
  p.on('pageerror', e => errors.push({ step, kind: 'pageerror', message: e.message }));
  p.on('console', m => { if (m.type() === 'error') errors.push({ step, kind: 'console', message: m.text().slice(0, 400) }); });
  p.on('dialog', d => { if (d.type() === 'beforeunload') void d.accept(); else void d.dismiss(); });
}

async function shot(id, target = page) {
  const path = join(evidence, id + '.png');
  await target.screenshot({ path, timeout: 10000 });
  return path;
}
async function stage(id, deps, fn) {
  const missing = deps.filter(d => !ok(d));
  if (missing.length) { stages.push({ id, status: 'blocked', by: missing }); return; }
  step = id;
  try {
    const detail = await fn();
    stages.push({ id, status: 'passed', detail, screenshot: await shot(id) });
  } catch (err) {
    stages.push({ id, status: 'failed', reason: err.message, screenshot: await shot(id + '-failed').catch(() => null) });
  }
  console.log(id, stages.at(-1).status, stages.at(-1).reason || '');
}
async function until(check, label, ms = 7500) {
  let last;
  for (const end = Date.now() + ms; Date.now() < end; await sleep(100)) {
    try { const v = await check(); if (v) return v; } catch (e) { last = e.message; }
  }
  throw Error(label + (last ? ': ' + last : ''));
}
const click = (selector, owner = page) => owner.locator(selector).click();
const field = label => `.canon-inspector [aria-label="${label}"]`;
const pressButton = (label, owner = page) => click(`::-p-aria([name="${label}"][role="button"])`, owner);
const fill = (selector, value) => page.locator(selector).fill(value);
const frameOf = async (owner, sel) => (await owner.waitForSelector(sel)).contentFrame();
const canvas = () => frameOf(page, '#preview');
const rendered = async owner => Promise.all((await owner.$$('iframe[data-canon-frame]')).map(async el => {
  assert.equal(await el.evaluate(f => f.getAttribute('sandbox')), 'allow-scripts');
  const f = await el.contentFrame();
  return f.$eval('.c-stage', s => ({ id: s.id.replace(/^stage-/, ''), title: s.querySelector('h2,h3')?.textContent,
    background: getComputedStyle(s).backgroundColor }));
}));
const waitRows = (host, test, message) => until(async () => { const rows = await rendered(await host()); return test(rows) && rows; }, message);
const full = rows => rows.length === 3 && rows[0].id === specimens[0] && rows[0].title === 'Changelog' &&
  rows.slice(1).every(r => r.id === specimens[1]) && rows[1].title === heading && rows[1].background === computedColor &&
  rows[2].title === copyHeading && rows[2].background === 'rgba(0, 0, 0, 0)';
async function tabTo(sel, budget = 110) {
  for (let n=0; n<budget; n++) {
    if (await page.evaluate(s => document.activeElement?.matches(s), sel)) return;
    await page.keyboard.press('Tab');
  }
  throw Error('Not reachable by Tab: ' + sel);
}
async function keyboardSelect(selector, value) {
  await tabTo(selector);
  // Native keyboard selection. No Puppeteer select() / script-generated change event.
  const i = await page.$eval(selector, (s, v) => [...s.options].findIndex(o => o.value === v), value);
  assert.ok(i >= 0, `No option for ${value}`);
  await page.keyboard.press('Home');
  for (let n=0; n<i; n++) await page.keyboard.press('ArrowDown');
  assert.equal(await page.$eval(selector, s => s.value), value);
}
async function chooseSpecimen(row) {
  await fill('#lib-search', row.id);
  await page.waitForFunction(name => document.querySelectorAll('.canon-tile').length === 1 && document.querySelector('.canon-tile h3')?.textContent === name, {}, row.name);
}
async function semanticText(newValue) {
  await pressButton('Elements');
  const sel = field('Element');
  const v = await page.$eval(sel, s => [...s.options].find(o => /^h3(?:#| ·)/.test(o.textContent.trim()))?.value);
  assert.ok(v != null, 'First semantic h3 not offered in Elements');
  // Select the observed native option using real keyboard events. Chromium
  // keeps the inspector element selector focused when the selection repaints.
  await tabTo(sel);
  await page.keyboard.press('Home');
  for (let n=0; n<Number(v); n++) await page.keyboard.press('ArrowDown');
  assert.equal(await page.$eval(sel, s => s.value), v);
  await fill(field('Element text'), newValue);
  await pressButton('Apply changes');
}
async function selectPlaced(i) {
  await click('#tab-layers-btn');
  const rows = await page.$$('.layer-row');
  await rows[i].click({ button:'right' });
  await pressButton('Select');
}
async function realBehavior(frame) {
  // Native details and the component's compiled mountComponent must BOTH work.
  const totalOpen = await frame.$$eval('details[open]', es => es.length);
  assert.equal(totalOpen, 1, 'Expected specimen initial disclosure');
  await click('details[open] > summary', frame);
  await frame.waitForFunction(() => !document.querySelector('details[open]') && document.querySelector('.c-root')?.dataset.state === 'closed');
  await click('details > summary', frame);
  await frame.waitForFunction(() => document.querySelector('details')?.open && document.querySelector('.c-root')?.dataset.state === 'open' && document.querySelector('details p')?.getBoundingClientRect().height > 0);
}

try {
  const store = report.store = await isolatedStore();
  profile = await mkdtemp('/tmp/webnetes-canon-profile-');
  browser = await puppeteer.launch({ executablePath:'/usr/lib/chromium/chromium', headless:true, pipe:true, userDataDir:profile,
    defaultViewport:{ width:1536, height:960 }, args:[
      '--disable-background-networking','--disable-component-update','--disable-sync','--disable-extensions','--disable-quic',
      '--dns-prefetch-disable','--force-webrtc-ip-handling-policy=disable_non_proxied_udp',
      '--proxy-server=http://127.0.0.1:9','--proxy-bypass-list=<-loopback>;127.0.0.1:8773',
      '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','--no-first-run','--disable-dev-shm-usage'] });
  const context = await browser.createBrowserContext({ downloadBehavior:{ policy:'allow', downloadPath:evidence } });
  page = await context.newPage(); await guard(page);
  let entries, publishedFile, initialAccordion;
  console.log('Environment preparation is complete; formal testing is beginning.');
  await stage('01-real-shelf', [], async () => {
    const [idx, nav] = await Promise.all([page.waitForResponse(r => r.url() === origin+indexPath), page.goto(origin+'/?demo=blank', {waitUntil:'domcontentloaded'})]);
    assert.equal(nav.status(),200); assert.equal(idx.status(),200);
    const index = await idx.json(); entries = specimens.map(id => index.items.find(x => x.id === id));
    assert.ok(entries.every(Boolean), 'Real numbered-library specimens absent');
    await page.waitForSelector('.canon-tile iframe', {visible:true});
    assert.ok(await page.$$eval('.canon-results > li', a => a.length > 1), 'Shelf must display sibling results');
    const counter = await page.$eval('[aria-label="Components shown"]', el => el.textContent);
    assert.ok(counter.endsWith(new Intl.NumberFormat('en').format(index.items.length)), 'Index total must match rendered counter');
    // Provide the disposable slug through More (no page is published by this suite).
    await click('#top-more > summary'); await fill('#slug-input',slug); await click('#top-more > summary');
    return { catalogueTotal:index.items.length, counter, specimens:entries.map(x=>[x.id,x.name]) };
  });
  await stage('02-narrow-studio', ['01-real-shelf'], async () => {
    await page.setViewport({ width:390,height:844 });
    try {
      await page.waitForSelector('.canon-tile iframe',{visible:true});
      const layout = await page.evaluate(() => ({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,
        bounds:['#lib-search','#canon-category','#canon-subcategory','.canon-tools button','.canon-tools button:last-child'].map(s => {
          const el=document.querySelector(s), b=el.getBoundingClientRect(); const top=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
          return { s,x:b.x,right:b.right,w:b.width,h:b.height,hit:el===top||el.contains(top) }; })}));
      report.narrow = layout; report.narrowScreenshot = await shot('02-narrow-390');
      for (const b of layout.bounds) assert.ok(b.w>0 && b.h>0 && b.x>=0 && b.right<=390.5 && b.hit, JSON.stringify(b));
      assert.ok(layout.scrollWidth<=391, `Horizontal overflow: ${layout.scrollWidth}px at 390px`);
      for (const [pane, panel] of [['Canvas','#canvas-workspace'],['Inspector','#right'],['Shelf','#left']]) {
        await pressButton(pane);
        assert.ok(await page.$eval(panel, e => e.getBoundingClientRect().width > 250 && e.checkVisibility()), 'Compact '+pane+' panel hidden or clipped');
        await shot('02-narrow-'+pane.toLowerCase());
      }
      return layout;
    } finally { await page.setViewport({width:1536,height:960}); }
  });
  await stage('03-keyboard-filters', ['01-real-shelf'], async () => {
    await tabTo('#lib-search'); await page.keyboard.type('no-such-specimen-928371');
    await page.waitForFunction(()=>document.querySelector('.canon-empty')?.checkVisibility() && !document.querySelector('.canon-tile'));
    await page.keyboard.down('Control'); await page.keyboard.press('a'); await page.keyboard.up('Control'); await page.keyboard.press('Backspace');
    await keyboardSelect('#canon-category', entries[1].category);
    await keyboardSelect('#canon-subcategory', entries[1].subcategory);
    const paths = await page.$$eval('.canon-path', ps=>ps.map(p=>p.textContent));
    assert.ok(paths.length && paths.every(s=>s.startsWith(entries[1].category+' / '+entries[1].subcategory)));
    await tabTo('#lib-search'); await page.keyboard.type(entries[1].id);
    await page.waitForFunction(n=>document.querySelectorAll('.canon-tile').length===1 && document.querySelector('.canon-tile h3')?.textContent===n,{},entries[1].name);
    return {category:entries[1].category,sub:entries[1].subcategory,query:entries[1].id};
  });
  await stage('04-shelf-live-preview', ['01-real-shelf'], async () => {
    await chooseSpecimen(entries[1]); await pressButton('Preview '+entries[1].name);
    const frame = await frameOf(page,'.canon-dialog[open] iframe');
    try { await realBehavior(frame); await shot('04-expanded-shelf-preview'); }
    finally { await pressButton('Close', page).catch(async()=>{await click('.canon-dialog button');}); }
  });
  await stage('05-insert-two', ['01-real-shelf'], async () => {
    for (const [i,entry] of entries.entries()) {
      await chooseSpecimen(entry); await pressButton('Insert '+entry.name);
      await waitRows(canvas,r=>r.length===i+1 && r[i].id===entry.id,'Missing rendered placement '+entry.id);
    }
    assert.equal(await page.$eval('.canon-inspector h2', e=>e.textContent), entries[1].name);
    initialAccordion = (await rendered(await canvas()))[1];
    assert.equal(initialAccordion.title,'Who am I?'); assert.equal(initialAccordion.background,'rgba(0, 0, 0, 0)');
    return initialAccordion;
  });
  await stage('06-semantic-text', ['05-insert-two'], async () => {
    await click('#tab-layers-btn'); await semanticText(heading);
    return waitRows(canvas,r=>r.length===2 && r[1].title===heading && r[0].title==='Changelog','Semantic edit missing in canvas');
  });
  await stage('07-independent-duplicate', ['06-semantic-text'], async () => {
    const oldScope = await page.$eval('.canon-inspector .ci-note',e=>e.textContent);
    await page.keyboard.down('Control'); await page.keyboard.press('d'); await page.keyboard.up('Control');
    await waitRows(canvas,r=>r.length===3 && r[1].title===heading && r[2].title===heading,'Duplicate did not inherit edited content');
    assert.notEqual(await page.$eval('.canon-inspector .ci-note',e=>e.textContent),oldScope);
    await semanticText(copyHeading);
    return waitRows(canvas,r=>r.length===3 && r[1].title===heading && r[2].title===copyHeading,'Original and duplicate are not independent');
  });
  await stage('08-css-token', ['07-independent-duplicate'], async () => {
    await selectPlaced(1); await pressButton('Tokens'); await fill(field('Search tokens'),'--c-canvas');
    assert.equal(await page.$eval(field('Design token'),el=>el.value),'--c-canvas');
    await fill(field('Token value'),color); await pressButton('Apply changes');
    return waitRows(canvas,full,'Effective CSS did not change only on original');
  });
  await stage('09-undo-redo', ['08-css-token'], async () => {
    await click('#undo-btn');
    await waitRows(canvas,r=>r.length===3 && r[1].title===heading && r[1].background===initialAccordion.background && r[2].title===copyHeading,'Undo failed to restore original CSS without losing semantic edits');
    await shot('09-undo'); await click('#redo-btn');
    return waitRows(canvas,full,'Redo failed to restore computed color');
  });
  await stage('10-visitor-preview', ['08-css-token'], async () => {
    await click('#btn-preview');
    const f = await frameOf(page,'#draft-preview[open] iframe');
    try {
      await waitRows(()=>f,full,'Visitor preview differs from editor');
      assert.equal(await f.$('#nn-elem-toolbar,script[data-nn-keys]'),null);
      await realBehavior(await (await f.$$('iframe[data-canon-frame]'))[1].contentFrame());
      await shot('10-expanded-visitor');
    } finally { await click('#draft-preview button'); }
    assert.equal(await page.$('#draft-preview[open]'),null);
  });
  await stage('11-save-reload', ['08-css-token'], async () => {
    // Studio autosaves to draft-<slug>. Confirm bytes in the real writable
    // store, then reopen via Home and reload from a real server read.
    const savedPath = join(store,'aside','draft-'+slug,'index.html');
    await until(async()=>{const h=await readFile(savedPath,'utf8');return h.includes(copyHeading)&&h.includes(color);},'No final native shadow save',12000);
    await click('#page-switch-btn');
    await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),click('#page-switch-list [role="option"]')]);
    assert.equal(new URL(page.url()).searchParams.get('slug'),slug);
    await waitRows(canvas,full,'Reopened working copy differs');
    const [res] = await Promise.all([page.waitForResponse(r=>r.url()===origin+'/api/working/'+slug),page.reload({waitUntil:'domcontentloaded'})]);
    const working = await res.json(); assert.ok(res.ok() && working.ok && working.source==='draft');
    await waitRows(canvas,full,'Reloaded saved placements differ');
    return {savedPath, bytes:(await stat(savedPath)).size, source:working.source};
  });
  await stage('12-real-download', ['08-css-token'], async () => {
    await click('#top-more > summary'); await shot('12-more-download-menu');
    await pressButton('Download page HTML');
    publishedFile = join(evidence,slug+'.html');
    await until(async()=> (await stat(publishedFile)).size>0,'No complete .html download');
    const bytes = await readFile(publishedFile); const text = bytes.toString('utf8');
    assert.match(text,/<!doctype html>/i); assert.ok(text.includes(heading) && text.includes(copyHeading));
    assert.doesNotMatch(text,/data-nn-keys|nnToolbarRebuild|<script[^>]+src=["']\/studio\//);
    return {path:publishedFile,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};
  });
  await stage('13-offline-file', ['12-real-download'], async () => {
    const offline = await browser.createBrowserContext(); const p = await offline.newPage(); const url=pathToFileURL(publishedFile).href;
    try {
      await guard(p,url); await p.goto(url,{waitUntil:'load'});
      await waitRows(()=>p,full,'Offline downloaded file differs from Studio');
      const f = await (await p.$$('iframe[data-canon-frame]'))[1].contentFrame();
      await realBehavior(f); await shot('13-downloaded-page-offline',p);
      return {url,offline:true};
    } finally {await offline.close();}
  });
  assert.equal(await stat(join(store,'aside',slug)).then(()=>true,()=>false),false,'Test should never publish');
} catch(err) { stages.push({id:step,status:'blocked',reason:err.message}); }
finally {
  if (browser) await browser.close();
  if (profile) await rm(profile,{recursive:true,force:true});
  await writeFile(join(evidence,'result.json'),JSON.stringify(report,null,2));
  console.log('Result:',join(evidence,'result.json')); console.table(stages.map(({id,status,reason,by})=>({id,status,reason:reason||by?.join(',')||''})));
  if (stages.some(s=>s.status !== 'passed') || errors.some(e=>e.kind==='pageerror')) process.exitCode=1;
}
