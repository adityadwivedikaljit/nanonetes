// Node 22.18+, Linux, util-linux unshare, iproute2, system Chromium and tests/puppeteer-core.
// Independent document smoke, not Studio user-flow E2E or a pixel-parity assertion.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { lstat, mkdtemp, open, readFile, realpath, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { networkInterfaces } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { setTimeout as sleep } from 'node:timers/promises';
import puppeteer from 'puppeteer-core';
import { canonDocument } from '../shared/webnetes/canon-document.ts';

const file = fileURLToPath(import.meta.url);
const { values: opt } = parseArgs({ options: {
  full: { type: 'boolean' }, sample: { type: 'string' }, id: { type: 'string', multiple: true }, recheck: { type: 'string' },
  'self-test': { type: 'boolean' }, 'data-dir': { type: 'string' }, workers: { type: 'string' },
  'expect-count': { type: 'string' }, 'timeout-ms': { type: 'string' }, 'settle-ms': { type: 'string' },
  screenshots: { type: 'string' }, help: { type: 'boolean' },
} });
if (opt.help) {
  console.log(`node ${file} [--sample N (default 32) | --full | --id ID [--id ID ...] | --self-test]
  --data-dir DIR     generated canon-data directory; read-only, no Studio server required
  --expect-count N   fail before testing if the entire index doesn't have exactly N unique items
  --recheck REPORT   reuse runtime-identical entries after repacking; rerun changed IDs or input errors
  --workers N        1–8 concurrent isolated contexts (default 4); recycle browser every 256 IDs
  --timeout-ms N     deadline per ID (default 8000); --settle-ms N observation after load (default 100)
  --screenshots N    up to N live screenshots (first selected entries); default 0
Output: new /tmp/canon-corpus-smoke-* directory, incremental entries.ndjson and final result.json.
Exit 1: failed/asset-degraded entries or incomplete run; 2: infrastructure/configuration error.`);
  process.exit(0);
}
function integer(key, fallback, min, max) {
  const n = opt[key] === undefined ? fallback : Number(opt[key]);
  if (!Number.isSafeInteger(n) || n < min || n > max) throw Error(`--${key}: expected ${min}..${max}`);
  return n;
}
const workers = integer('workers', 4, 1, 8), timeoutMs = integer('timeout-ms', 8000, 200, 60000);
const settleMs = integer('settle-ms', 100, 0, timeoutMs - 1), shots = integer('screenshots', 0, 0, 16);
const sample = integer('sample', 32, 1, 100000), controls = !!opt['self-test'];
assert([opt.full, opt.sample, opt.id, opt.recheck, controls].filter(Boolean).length <= 1, 'Choose one selection mode');

// Kernel-enforced offline, including DNS, sockets not visible to CDP, and Chromium background tasks.
// Do not inherit an active Chrome profile, flags files, host network, or CDP debugging port.
if (process.env.CANON_SMOKE_PRIVATE_NET !== '1') {
  const child = spawnSync('/usr/bin/unshare', ['--user', '--map-current-user', '--net', '--keep-caps', '--',
    '/bin/sh', '-ec', '/usr/bin/ip link set lo up; exec "$@"', 'canon-smoke', process.execPath, file, ...process.argv.slice(2)],
  { stdio: 'inherit', env: { ...process.env, CANON_SMOKE_PRIVATE_NET: '1' } });
  if (child.error) throw child.error;
  process.exit(child.status ?? 2);
}
assert.deepEqual(Object.keys(networkInterfaces()), ['lo'], 'Refusing to run outside private loopback');
const dir = resolve(opt['data-dir'] ?? fileURLToPath(new URL('../public/studio/canon-data/', import.meta.url)));
const MIB = 1024 * 1024;
const digest = b => createHash('sha256').update(b).digest('hex');
const compact = s => String(s).slice(0, 700);
const msSince = t => Math.round(performance.now() - t);
const elapsed = performance.now();
const failures = new Set(['runtime-error', 'empty-mount', 'mount-error', 'missing-assets', 'timeout', 'input-error', 'harness-error']);
const mime = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', avif: 'image/avif', ico: 'image/x-icon', woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf', mp4: 'video/mp4', webm: 'video/webm', bin: 'application/octet-stream' };

const cache = new Map(), packHashes = new Map();
async function localFile(rel, limit) {
  if (typeof rel !== 'string' || !/^[\w.-]+(?:\/[\w.-]+)*$/.test(rel) || rel.split('/').some(s => s.startsWith('.'))) throw Error('Invalid pack/asset path');
  const path = join(dir, rel);
  if (await realpath(path) !== path || !path.startsWith(dir + sep)) throw Error('Refusing linked pack/asset');
  const stat = await lstat(path);
  if (!stat.isFile() || stat.size > limit) throw Error(`Not a regular file within size limit: ${rel}`);
  return path;
}
// Group by pack and cache only the four most recently accessed (including in-flight reads).
async function payload(item) {
  if (controls) return item.payload;
  const rel = item.pack;
  if (typeof rel !== 'string' || !rel.endsWith('.json')) throw Error('Missing pack path');
  let p = cache.get(rel);
  if (p) cache.delete(rel);
  else p = (async () => {
    const b = await readFile(await localFile(rel, 24 * MIB));
    const hash = digest(b);
    if (packHashes.has(rel) && packHashes.get(rel) !== hash) throw Error(`Pack changed during run: ${rel}`);
    packHashes.set(rel, hash);
    return JSON.parse(b);
  })();
  cache.set(rel, p);
  if (cache.size > 4) cache.delete(cache.keys().next().value);
  const pack = await p;
  assert(pack && Object.hasOwn(pack, item.id), 'ID absent from declared pack');
  return pack[item.id];
}

// Benign controls use the same runner, builder, frame, and classification as real entries.
const controlCases = [
  ['js-only', '', 'host.appendChild(document.createElement("button")).textContent="Mounted"', 'mounted'],
  ['sync-error', '<p>Static content</p>', 'throw Error("sync-control")', 'runtime-error'],
  ['async-error', '<p>Static content</p>', 'setTimeout(()=>{throw Error("async-control")},0)', 'runtime-error'],
  ['rejection', '<p>Static content</p>', 'Promise.reject(Error("rejection-control"))', 'runtime-error'],
  ['empty', '', '', 'empty-source'], ['hidden', '<span hidden>Hidden</span>', '', 'nonvisual'],
  ['erased', '<p>Removed</p>', 'host.replaceChildren()', 'empty-mount'],
  ['missing', '<img src="/studio/canon-data/assets/missing.png">', '', 'missing-assets'],
  ['slow', '<img src="/studio/canon-data/assets/slow.png">', '', 'timeout'],
  ['uncalled', '<p>Looks mounted; no callback exists</p>', null, 'mount-error'],
].map(([id, html, body, expected]) => ({ id, name: id, expected, payload: { html, css: '', js: body === null ? '' : `function mountComponent(host){${body}}` } }));

async function selection() {
  if (controls) return { items: controlCases, indexSize: controlCases.length, mode: 'self-test' };
  const b = await readFile(await localFile('index.json', 32 * MIB)), index = JSON.parse(b);
  assert(index.version === 1 && Array.isArray(index.items) && index.items.length, 'Invalid/empty catalogue index');
  const ids = new Set();
  for (const { id, name } of index.items) {
    assert(typeof id === 'string' && id.length && typeof name === 'string' && !ids.has(id), `Invalid/duplicate ID: ${id}`);
    ids.add(id);
  }
  if (opt['expect-count']) assert.equal(ids.size, integer('expect-count', 1, 1, 1000000), 'Index count mismatch');
  let items = index.items;
  const mode = opt.recheck ? 'recheck' : opt.id ? 'ids' : opt.full ? 'full' : 'sample';
  if (opt.id) {
    const wanted = new Set(opt.id);
    for (const id of wanted) assert(ids.has(id), `ID not in index: ${id}`);
    items = items.filter(i => wanted.has(i.id));
  } else if (mode === 'sample' && sample < items.length) {
    items = Array.from({ length: sample }, (_, n) => items[Math.floor(n * (items.length - 1) / Math.max(sample - 1, 1))]);
  }
  return { items: [...items].sort((a, b) => String(a.pack).localeCompare(String(b.pack))), indexSize: ids.size, indexSha256: digest(b), indexBytes: b, mode };
}

// Hash precisely what is built/tested; license, provenance, and packing boundaries are not inputs.
function runtimeHash(name, spec) {
  assert(spec && ['html', 'css', 'js'].every(k => typeof spec[k] === 'string'), 'Invalid entry');
  const missing = (spec.missing ?? []).map(m => JSON.stringify([m.kind, m.reference])).sort();
  return digest(JSON.stringify([name, spec.html, spec.css, spec.js, missing, [...(spec.assets ?? [])].sort()]));
}
const assetChecks = new Map();
async function checkAssets(spec) {
  const bad = [];
  for (const rel of spec.assets ?? []) {
    if (!assetChecks.has(rel)) assetChecks.set(rel, (async () => {
      const expected = /^assets\/([a-f0-9]{64})\.[a-z0-9]+$/.exec(rel)?.[1];
      if (!expected) return false;
      return digest(await readFile(await localFile(rel, 24 * MIB))) === expected;
    })().catch(() => false));
    if (!await assetChecks.get(rel)) bad.push(compact(rel));
  }
  return bad;
}
// Existing full reports may predate per-row hashes. Recover them only from the original
// immutable pack, matching its bytes against the SHA-256 captured in that browser run.
async function reconcile(items, oldReport, result) {
  const prev = JSON.parse(await readFile(oldReport, 'utf8')), priorDir = resolve(oldReport, '..');
  assert(prev.complete && ['full', 'recheck'].includes(prev.mode) && prev.selected === prev.indexSize, 'Recheck requires a complete full-corpus report');
  const priorIndex = await readFile(join(priorDir, 'index-at-start.json'));
  assert.equal(digest(priorIndex), prev.indexSha256, 'Prior index evidence does not match report');
  const oldNames = new Map(JSON.parse(priorIndex).items.map(i => [i.id, i.name]));
  const oldRows = new Map((await readFile(join(priorDir, 'entries.ndjson'), 'utf8')).trimEnd().split('\n').map(s => { const row = JSON.parse(s); return [row.id, row]; }));
  assert.equal(oldRows.size, prev.completed, 'Prior journal incomplete');
  assert(prev.timeoutMs === timeoutMs && prev.settleMs === settleMs, 'Recheck with the same deadlines and observation window');
  if (prev.builderSha256) assert.equal(prev.builderSha256, result.builderSha256, 'Builder changed; a new full run requires coordination');
  const changes = new Set(), work = [], reuse = []; let metadataOnly = 0;
  for (const item of items) {
    const row = oldRows.get(item.id); let same = false, currentHash, repacked = false;
    try {
      const now = await payload(item); currentHash = runtimeHash(item.name, now);
      if (row && row.outcome !== 'input-error' && !(await checkAssets(now)).length) {
        repacked = item.pack !== row.pack || packHashes.get(item.pack) !== prev.packSha256[row.pack];
        let before = row.runtimeSha256;
        if (!before && !repacked && oldNames.get(item.id) === item.name) before = currentHash;
        if (!before && prev.packSha256[row.pack]) {
          const then = await payload({ id: item.id, pack: row.pack });
          if (packHashes.get(row.pack) === prev.packSha256[row.pack]) before = runtimeHash(oldNames.get(item.id), then);
        }
        // A restored file can fix a prior local 404 without changing its logical asset path.
        same = before === currentHash && !row.assets?.some(a => a.includes('/studio/canon-data/assets/') || a.startsWith('Declared asset unavailable'));
      }
    } catch { /* Missing old evidence/current files require live testing, never a silent pass. */ }
    if (same) {
      if (repacked) metadataOnly++;
      reuse.push({ ...row, pack: item.pack, runtimeSha256: currentHash, ...(row.screenshot && { screenshot: resolve(priorDir, row.screenshot) }) });
    } else { work.push(item); changes.add(item.pack); }
    oldRows.delete(item.id);
  }
  result.metadataOnlyReused = metadataOnly; result.verifiedAssetFiles = assetChecks.size;
  Object.assign(result, { previousReport: resolve(oldReport), previousIndexSha256: prev.indexSha256, changedPacks: [...changes], removedIds: [...oldRows.keys()],
    previousElapsedMs: prev.elapsedMs, previousChromium: prev.chromium ?? prev.previousChromium, previousBuilderSha256: prev.builderSha256 ?? null,
    reuseEvidence: 'Unchanged IDs keep their previous browser measurements and builder revision; only retested rows use this run’s builder.', reused: reuse.length });
  assert(work.length < items.length, 'All IDs changed: refusing to silently launch a second full run');
  return { work, reuse };
}

const srcdocAttr = s => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const activeDocs = new Map();
async function serve(req, res) {
  const { pathname, searchParams } = new URL(req.url, 'http://127.0.0.1');
  if (req.method === 'GET' && pathname === '/studio/' && activeDocs.has(searchParams.get('case'))) {
    // No executable content in the parent. The escaped attribute is decoded only as iframe srcdoc.
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(`<!doctype html><meta charset=utf-8><title>Local corpus smoke</title><style>body{margin:0}iframe{border:0;width:100vw;height:100vh;display:block}</style><iframe sandbox="allow-scripts" referrerpolicy="no-referrer" srcdoc="${srcdocAttr(activeDocs.get(searchParams.get('case')))}"></iframe>`);
  }
  const asset = pathname.match(/^\/studio\/canon-data\/(assets\/[\w.-]+)$/)?.[1];
  const type = asset && mime[extname(asset).slice(1)];
  if (req.method === 'GET' && type) {
    if (controls && asset === 'assets/slow.png') return; // closed with the control's context/deadline
    if (!controls) {
      const path = await localFile(asset, 24 * MIB);
      res.writeHead(200, { 'Content-Type': type, 'Access-Control-Allow-Origin': '*', 'X-Content-Type-Options': 'nosniff' });
      const stream = createReadStream(path); res.on('close', () => stream.destroy());
      stream.on('error', () => res.destroy()); stream.pipe(res); return;
    }
  }
  res.writeHead(404); res.end();
}

// Installed before navigation, in the child realm, to capture even initial script errors from
// out-of-process iframes. No exposed Node bindings, no messages accepted from sibling frames.
function diagnostics() {
  if (window === top) return;
  const diag = { errors: [], assets: [] };
  Object.defineProperty(window, '__canonSmokeObservations', { value: diag });
  const push = (list, msg) => { if (list.length < 8) list.push(String(msg).slice(0, 500)); };
  addEventListener('error', e => {
    if (e instanceof ErrorEvent) push(diag.errors, `${e.message} (${e.lineno}:${e.colno})`);
    else if (e.target?.localName) push(diag.assets, `${e.target.localName}: ${e.target.currentSrc || e.target.src || e.target.href || '(resource)'}`);
  }, true);
  addEventListener('unhandledrejection', e => push(diag.errors, `Unhandled rejection: ${e.reason?.message ?? e.reason}`));
}
function inspectMount() {
  const mount = document.getElementById('mount'), diag = window.__canonSmokeObservations;
  if (!diag || !mount || origin !== 'null') throw Error('Missing child diagnostics, production mount, or opaque origin');
  const htmlChars = mount.innerHTML.trim().length;
  const children = mount.childElementCount, text = !!mount.textContent.trim();
  let layout = false;
  for (const el of mount.querySelectorAll('*')) {
    if (/^(SCRIPT|STYLE|TEMPLATE|META|LINK|TITLE|DESC)$/i.test(el.tagName) || el.matches('.c-stage')) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0 && el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) { layout = true; break; }
  }
  if (!layout) for (const node of mount.childNodes) if (node.nodeType === 3 && node.textContent.trim()) {
    const range = document.createRange(); range.selectNodeContents(node); const r = range.getBoundingClientRect();
    if (r.width && r.height && mount.checkVisibility({ visibilityProperty: true, opacityProperty: true })) { layout = true; break; }
  }
  const broken = [], pending = [];
  for (const img of mount.querySelectorAll('img')) {
    const src = img.currentSrc || img.getAttribute('src'); if (!src) continue;
    if (img.complete && !img.naturalWidth && broken.length < 8) broken.push(src.slice(0, 180));
    if (!img.complete && pending.length < 8) pending.push(src.slice(0, 180));
  }
  return { htmlChars, children, text, layout, broken, pending, errors: diag.errors, assetErrors: diag.assets };
}
function deadline(p, ms, message) {
  let timer;
  return Promise.race([p, new Promise((_, reject) => { timer = setTimeout(() => reject(Object.assign(Error(message), { name: 'TimeoutError' })), ms); })]).finally(() => clearTimeout(timer));
}
async function probe(browser, origin, item, n, out) {
  const start = performance.now(), token = String(n), url = `${origin}/studio/?case=${token}`;
  const budget = controls && item.id === 'slow' ? Math.min(2000, timeoutMs) : timeoutMs;
  const row = { id: item.id, pack: item.pack }, errors = [], assets = [];
  const add = (a, v) => { const s = compact(v); if (a.length < 8 && !a.includes(s)) a.push(s); };
  let context, phase = 'input', ended = false;
  try {
    const spec = await payload(item);
    assert(spec && ['html','css','js'].every(k => typeof spec[k] === 'string'), 'Missing HTML, CSS or JS string');
    row.runtimeSha256 = runtimeHash(item.name, spec);
    for (const rel of await checkAssets(spec)) add(assets, `Declared asset unavailable or hash mismatch: ${rel}`);
    const sourceEmpty = !spec.html.trim();
    const missing = Array.isArray(spec.missing) ? spec.missing : [];
    if (missing.length) row.declaredMissing = { count: missing.length, examples: missing.slice(0, 3).map(m => `${compact(m.kind)}: ${compact(m.reference)}`) };
    activeDocs.set(token, canonDocument({ name: item.name, html: spec.html, css: spec.css, js: spec.js, tokens: {} }));
    phase = 'create-context'; context = await browser.createBrowserContext();
    const check = async () => {
      phase = 'create-page'; const page = await context.newPage(); if (ended) return;
      page.on('pageerror', e => add(errors, e.message));
      page.on('error', e => add(errors, `Page: ${e.message}`));
      page.on('dialog', d => { void d.dismiss().catch(() => {}); });
      page.on('request', req => {
        const u = req.url();
        const passive = ['image','font','media'].includes(req.resourceType());
        const allowed = req.method() === 'GET' && ((u === url && req.frame() === page.mainFrame()) ||
          (passive && (u.startsWith(`${origin}/studio/canon-data/assets/`) || /^(data:|blob:)/.test(u))));
        if (!allowed && passive) add(assets, `blocked ${u}`);
        void (allowed ? req.continue() : req.abort('blockedbyclient')).catch(() => {});
      });
      page.on('response', r => { if (r.status() >= 400 && ['image','font','media'].includes(r.request().resourceType())) add(assets, `${r.status()} ${r.url()}`); });
      page.on('requestfailed', r => { if (['image','font','media'].includes(r.resourceType())) add(assets, `${r.failure()?.errorText}: ${r.url()}`); });
      // Function-level V8 counters distinguish a real callback invocation from static HTML
      // that happens to look mounted. No changes to the production document or its JS bytes.
      const cdp = await page.createCDPSession();
      await Promise.all([page.evaluateOnNewDocument(diagnostics), page.setRequestInterception(true), cdp.send('Profiler.enable')]);
      await cdp.send('Profiler.startPreciseCoverage', { callCount: true, detailed: false });
      phase = 'frame-load'; await page.goto(url, { waitUntil: 'load', timeout: 0 }); if (ended) return;
      const frame = page.mainFrame().childFrames().find(f => f.url() === 'about:srcdoc');
      assert(frame && await page.$eval('iframe', f => f.getAttribute('sandbox') === 'allow-scripts' && f.contentDocument === null), 'Production frame did not load with an opaque origin');
      phase = 'settle'; await sleep(settleMs); if (ended) return;
      phase = 'inspect-mount'; const { errors: childErrors, assetErrors, broken, ...dom } = await frame.evaluate(inspectMount);
      for (const e of childErrors) add(errors, e);
      for (const e of [...assetErrors, ...broken]) add(assets, e);
      const coverage = await cdp.send('Profiler.takePreciseCoverage');
      dom.invokedMountFunctions = coverage.result.reduce((sum, s) => sum + s.functions.filter(f => f.functionName === 'mountComponent' && f.ranges[0]?.count > 0).length, 0);
      row.mount = dom;
      row.outcome = errors.length ? 'runtime-error' : !dom.invokedMountFunctions ? 'mount-error' :
        (!dom.children && !dom.text && !sourceEmpty) ? 'empty-mount' : (assets.length || missing.length) ? 'missing-assets' :
        !dom.children && !dom.text ? 'empty-source' : !dom.layout ? 'nonvisual' : 'mounted';
      if (row.outcome === 'mount-error') row.detail = 'No observed invocation of mountComponent in browser function coverage';
      if (n < shots) { phase = 'screenshot'; const name = `sample-${n + 1}.png`; await page.screenshot({ path: join(out, name) }); row.screenshot = name; }
    };
    await deadline(check(), Math.max(1, budget - msSince(start)), `ID exceeded ${budget} ms`);
  } catch (e) {
    row.outcome = e.name === 'TimeoutError' || /timed out/i.test(e.message) ? 'timeout' : phase === 'input' ? 'input-error' : phase === 'inspect-mount' ? 'mount-error' : 'harness-error';
    Object.assign(row, { phase, detail: compact(e.message), ...(row.outcome === 'timeout' && { budgetMs: budget, elapsedAtTimeoutMs: msSince(start) }) });
  } finally {
    ended = true; activeDocs.delete(token);
    if (context) await deadline(context.close(), 10000, `Could not release context for ${item.id}`);
  }
  if (errors.length) row.errors = errors;
  if (assets.length) row.assets = assets;
  if (errors.length && row.outcome !== 'timeout' && !['mount-error','harness-error'].includes(row.outcome)) row.outcome = 'runtime-error';
  row.elapsedMs = msSince(start);
  return row;
}

async function run() {
  const { items: all, indexBytes, ...indexInfo } = await selection();
  let items = all;
  const out = await mkdtemp('/tmp/canon-corpus-smoke-'); console.log(`Results: ${out}`);
  const journal = await open(join(out, 'entries.ndjson'), 'wx', 0o600);
  const result = { ...indexInfo, started: new Date().toISOString(), selected: items.length, completed: 0, browserTestedThisRun: 0, reused: 0, counts: {},
    builderSha256: digest(await readFile(new URL('../shared/webnetes/canon-document.ts', import.meta.url))),
    failedIds: [], reviewIds: [], timeoutDetails: [], workers, timeoutMs, settleMs, browserBatch: 256, dataDir: controls ? null : dir,
    checks: 'Production srcdoc in sandbox=allow-scripts; DOM/layout and observed errors/assets after load. Nonvisual is not proof of author intent; not pixel parity.',
    entries: 'entries.ndjson' };
  const server = createServer((req, res) => { void serve(req, res).catch(() => { if (!res.headersSent) res.writeHead(404); res.end(); }); });
  let browser, emitted = 0;
  const tally = row => {
    result.completed++; result.counts[row.outcome] = (result.counts[row.outcome] || 0) + 1;
    if (failures.has(row.outcome)) result.failedIds.push(row.id);
    else if (row.outcome !== 'mounted') result.reviewIds.push(row.id);
    if (row.outcome === 'timeout') result.timeoutDetails.push({ id: row.id, phase: row.phase, budgetMs: row.budgetMs, elapsedMs: row.elapsedAtTimeoutMs });
  };
  try {
    if (indexBytes) await writeFile(join(out, 'index-at-start.json'), indexBytes, { flag: 'wx' });
    if (opt.recheck) {
      const { work, reuse } = await reconcile(all, opt.recheck, result);
      for (const row of reuse) { await journal.appendFile(JSON.stringify(row) + '\n'); tally(row); }
      items = work; console.log(`Reusing ${reuse.length} measured IDs; retesting ${work.length} IDs in ${result.changedPacks.length} changed packs`);
    }
    await new Promise((ok, fail) => server.once('error', fail).listen(0, '127.0.0.1', ok));
    const origin = `http://127.0.0.1:${server.address().port}`;
    for (let base = 0; base < items.length; base += result.browserBatch) {
      browser = await puppeteer.launch({ executablePath: process.env.CHROME_BIN || '/usr/lib/chromium/chromium', pipe: true, headless: true,
        defaultViewport: { width: 960, height: 640 }, timeout: 15000, protocolTimeout: 15000,
        args: ['--disable-dev-shm-usage', '--no-proxy-server', '--disable-background-networking', '--disable-extensions', '--mute-audio', '--js-flags=--max-old-space-size=128'] });
      const status = await browser.newPage(); await status.goto('chrome://sandbox');
      const sandbox = await status.$eval('body', e => e.innerText);
      assert(/Seccomp-BPF sandbox\s+Yes/.test(sandbox) && /adequately sandboxed/.test(sandbox), 'Native Chromium sandbox not verified');
      result.sandbox = sandbox; result.chromium = await browser.version(); await status.close();
      let cursor = base, stop = false;
      const worker = async () => {
        while (!stop && cursor < Math.min(items.length, base + result.browserBatch)) {
          const n = cursor++, item = items[n];
          try {
            const row = await probe(browser, origin, item, n, out);
            await journal.appendFile(JSON.stringify(row) + '\n');
            result.browserTestedThisRun++; tally(row);
            if (failures.has(row.outcome) && (emitted++ < 25 || (row.outcome !== 'missing-assets' && result.counts[row.outcome] <= 12))) console.log(`Finding ${JSON.stringify([row.id, row.outcome, row.detail ?? row.errors?.[0] ?? row.assets?.[0] ?? row.declaredMissing?.examples[0]])}`);
            if (controls) {
              assert.equal(row.outcome, item.expected, `${item.id}: ${JSON.stringify(row)}`);
              if (item.expected === 'runtime-error') assert(row.errors.some(s => s.includes(item.id.split('-')[0] + '-control')), 'Wrong frame error attribution');
            }
            if (result.completed % 100 === 0) console.log(`${result.completed}/${all.length}, ${msSince(elapsed)} ms, ${JSON.stringify(result.counts)}`);
          } catch (e) { stop = true; throw e; }
        }
      };
      const settled = await Promise.allSettled(Array.from({ length: Math.min(workers, items.length - base) }, worker));
      const failed = settled.find(r => r.status === 'rejected'); if (failed) throw failed.reason;
      await browser.close(); browser = null;
    }
    assert.equal(result.completed, all.length); result.complete = true;
    if (indexBytes) {
      result.indexAtFinishSha256 = digest(await readFile(await localFile('index.json', 32 * MIB)));
      result.indexChanged = result.indexAtFinishSha256 !== result.indexSha256;
      if (result.indexChanged) { console.error('Index changed during this pass. Use --recheck with this report.'); process.exitCode = 1; }
    }
  } catch (e) { result.complete = false; result.fatal = compact(e.message); process.exitCode = 2; }
  finally {
    if (browser) await browser.close().catch(() => {});
    server.closeAllConnections(); server.close(); await journal.close();
    result.elapsedMs = msSince(elapsed); result.nodeMaxRssMiB = Math.round(process.resourceUsage().maxRSS / 1024);
    const current = new Set(all.map(i => i.pack));
    result.packSha256 = Object.fromEntries([...packHashes].filter(([rel]) => current.has(rel)));
    result.declaredAssetsChecked = assetChecks.size;
    await writeFile(join(out, 'result.json'), JSON.stringify(result, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
    console.log(JSON.stringify({ complete: result.complete, completed: result.completed, selected: all.length, reused: result.reused, counts: result.counts, elapsedMs: result.elapsedMs, fatal: result.fatal, report: join(out, 'result.json') }));
  }
  if (!controls && result.failedIds.length && !process.exitCode) process.exitCode = 1;
}
run().catch(e => { console.error(`Corpus smoke: ${e.message}`); process.exitCode = 2; });
