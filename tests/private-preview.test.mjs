// Local synthetic data only. No production session, external network, or writes.
// node --test tests/private-preview.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {createHash} from 'node:crypto';
import {mkdtemp, readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import puppeteer from 'puppeteer-core';
import {canonDocument} from '../shared/webnetes/canon-document.ts';

const hash=v=>createHash('sha256').update(v).digest('hex');
const pixel='<svg xmlns="http://www.w3.org/2000/svg" width="36" height="24"><rect width="36" height="24" fill="#268357"/></svg>';
const cat='/studio/canon-data/assets/'+hash(pixel)+'.svg', root='/client-sites/fixture/';
const scripts=['engine','state','client-edit-runtime','client-edit-source','client-edit-preview','client-api','private-preview','private-visitor','canon-library','canon-inspector','client-release','client-edit'];
const component={id:'fixture',name:'Offline sample',html:`<main class="c-root"><img id="canon-img" alt="Green specimen" src="${cat}"><img id="canon-js" alt="Script specimen"></main>`,css:`.c-root{background-image:url("${cat}")}`,js:`document.getElementById('canon-js').src="${cat}";`,tokens:{}};
const escaped=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const source=`<!doctype html><html lang="en"><head><title>Fixture source</title>
<link rel="stylesheet" href="../css/site.css"><script defer src="/js/page.js"></script></head>
<body><h1 id="heading">Private Studio specimen</h1><img id="picture" src="../img/tile.svg?cache=1" alt="Private image">
<img id="responsive" srcset="../img/tile.svg 1x, /img/tile.svg 2x" alt="Responsive image"><img id="from-js" alt="Script-created source">
<div id="swatch" style="width:48px;height:36px;background-image:url('/img/tile.svg')"></div>
<iframe data-canon-frame sandbox="allow-scripts" title="Placed component" srcdoc="${escaped(canonDocument(component))}"></iframe>
<img src="https://outside.invalid/a.png" alt="Blocked remote"><img src="/not-listed.svg" alt="Unlisted local"><img src="/img/mismatch.svg" alt="Corrupt file"><img src="/img/wrong.svg" alt="Wrong type"><img src="/img/oversize.svg" alt="Over limit"><a href="/next.html">Second page</a></body></html>`;
const files=new Map(Object.entries({
 'img/tile.svg':['image/svg+xml',pixel], 'img/mismatch.svg':['image/svg+xml',pixel], 'img/wrong.svg':['text/html','Not an image'],
 'img/oversize.svg':['image/svg+xml',pixel], 'img/unused.svg':['image/svg+xml',pixel],
 'css/site.css':['text/css','@import "../theme/colors.css" screen; #heading{background-image:url(../img/tile.svg)}'],
 'theme/colors.css':['text/css','#heading{color:rgb(11, 64, 91)}'],
 'js/page.js':['text/javascript',`document.getElementById('from-js').src='/img/tile.svg';window.fixtureRan=true;document.body.dataset.script='running';`],
}));
const project={id:'fixture',name:'Local fixture',entry:'pages/start.html',pages:[{path:'pages/start.html',title:'Private studio'},{path:'next.html',title:'Second page'}],
 assets:[...files].map(([path,[,body]])=>({path,bytes:path.includes('oversize')?30*1024*1024:Buffer.byteLength(body),sha256:path.includes('mismatch')?'0'.repeat(64):hash(body)})),assetPaths:[...files.keys()]};
const item={id:component.id,name:component.name,category:'Samples',subcategory:'Pictures',group:'Fixtures',pack:'packs/'+hash('pack')+'.json'};
const index={version:1,categories:[{name:'Samples',count:1}],items:[item]};
const shellPath=new URL('../public/studio/private-visitor.html',import.meta.url);
const shelf=`<!doctype html><meta name="studio-mode" content="production"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; media-src data:; font-src data:; frame-src about:; connect-src 'self'; base-uri 'none'"><title>Private sampler</title>
<style>body{font:16px system-ui}.canon-stage iframe{width:260px;height:100px}.canon-full-stage iframe{width:300px;height:150px}</style>
${['engine','state','client-edit-runtime','client-edit-source','private-preview','canon-library'].map(n=>`<script defer src="/studio/js/${n}.js"></script>`).join('')}
<section id="shelf"></section><output id="stored"></output><script>addEventListener('DOMContentLoaded',()=>{Studio.insertCanon=d=>{document.getElementById('stored').textContent=JSON.stringify(d);return true};Studio.canonLibrary.show(document.getElementById('shelf'),'')})</script>`;

async function fixture(){
 const stream=[],shell=await readFile(shellPath,'utf8'),staticFiles=new Map(await Promise.all(scripts.map(async n=>['/studio/js/'+n+'.js',await readFile(new URL('../public/studio/js/'+n+'.js',import.meta.url),'utf8')])));
 const editor=(await readFile(new URL('../public/studio/client-edit.html',import.meta.url),'utf8')).replace('<head>','<head><meta name="studio-mode" content="production">');
 const cssFiles=new Map(await Promise.all(['client-edit','canon-inspector','canon-library'].map(async n=>['/studio/'+n+'.css',await readFile(new URL('../public/studio/'+n+'.css',import.meta.url),'utf8')])));
 const server=createServer((req,res)=>{const u=new URL(req.url,'http://fixture.invalid'), p=u.pathname;const authorized=req.headers.cookie==='test_admin=synthetic';
  stream.push({p,search:u.search,dest:req.headers['sec-fetch-dest'],authorized,method:req.method});res.setHeader('Cache-Control','private, no-store');res.setHeader('X-Content-Type-Options','nosniff');
  const send=(type,data,status=200)=>{res.writeHead(status,{'Content-Type':type});res.end(data);};
  if(!authorized)return send('text/plain','Private.',401);
  if(req.method!=='GET')return send('text/plain','Read only.',405);
  if(staticFiles.has(p))return send('text/javascript',staticFiles.get(p));
  if(cssFiles.has(p))return send('text/css',cssFiles.get(p));
  if(p==='/studio/client-edit'){res.setHeader('Content-Security-Policy','frame-src about:');return send('text/html',editor);}
  if(p==='/api/client-style' && u.searchParams.get('id')===project.id && u.searchParams.get('path')==='css/site.css'){const path='css/site.css',css=files.get(path)[1];return send('application/json',JSON.stringify({id:project.id,path,css,revision:hash(css)}));}
  if(p==='/fixture-shelf')return send('text/html',shelf);
  if(p==='/api/client-projects')return send('application/json',JSON.stringify({projects:[project]}));
  if(p==='/api/client-page' && u.searchParams.get('id')===project.id && project.pages.some(a=>a.path===u.searchParams.get('page'))){const path=u.searchParams.get('page');return send('application/json',JSON.stringify({id:'fixture',path,revision:hash(source),styles:['css/site.css'],html:path==='pages/start.html'?source:'<!doctype html><h1>Second private page</h1>'}));}
  if(p==='/studio/canon-data/index.json')return send('application/json',JSON.stringify(index));
  if(p==='/studio/canon-data/'+item.pack)return send('application/json',JSON.stringify({[item.id]:component}));
  if(p===cat)return send('image/svg+xml',pixel);
  if(p.startsWith(root)){const rel=p.slice(root.length);if(project.pages.some(a=>a.path===rel)||!rel)return send('text/html',req.headers['sec-fetch-dest']==='document'?shell:source);if(files.has(rel))return send(...files.get(rel));}
  return send('text/plain','Not found.',404);
 });server.listen(0,'127.0.0.1');await once(server,'listening');return {origin:'http://127.0.0.1:'+server.address().port,stream,close:async()=>{server.closeAllConnections();await new Promise(r=>server.close(r));}};
}
async function waitFrame(page,selector){const element=await page.waitForSelector(selector);const f=await element.contentFrame();assert.ok(f);return f;}
const evidence=await mkdtemp(join(tmpdir(),'private-preview-evidence-'));
test('opaque project viewer and sampler hydrate private assets in their authenticated parent only', {timeout:60000},async t=>{
 const f=await fixture();let browser;
 try{
  for(const p of [root+'pages/start.html',root+'img/tile.svg','/api/client-projects','/api/client-page?id=fixture&page=pages/start.html','/studio/canon-data/index.json','/studio/canon-data/'+item.pack,cat]){
   const r=await fetch(f.origin+p);assert.equal(r.status,401,p);assert.equal(await r.text(),'Private.');
  }
  browser=await puppeteer.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/lib/chromium/chromium',headless:true,pipe:true,args:['--disable-background-networking','--disable-extensions','--disable-sync','--no-first-run','--disable-dev-shm-usage','--proxy-server=http://127.0.0.1:9','--proxy-bypass-list=127.0.0.1','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
  const context=await browser.createBrowserContext();await context.setCookie({name:'test_admin',value:'synthetic',domain:'127.0.0.1',path:'/',httpOnly:true,secure:true,sameSite:'Strict'});
  const page=await context.newPage();page.setDefaultTimeout(9000);const external=[],errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setRequestInterception(true);page.on('request',r=>{if(!r.url().startsWith(f.origin+'/')&&!/^(?:about|data):/.test(r.url())){external.push(r.url());void r.abort();}else void r.continue();});
  const start=f.stream.length;
  await page.goto(f.origin+root+'pages/start.html',{waitUntil:'load'});
  await page.waitForFunction(()=>document.querySelector('#visitor')?.hasAttribute('srcdoc') || !document.querySelector('#notice')?.textContent.includes('Loading'));
  assert.equal(await page.$eval('#visitor',n=>n.hasAttribute('srcdoc')),true,await page.$eval('#notice',n=>n.textContent));
  const child=await waitFrame(page,'#visitor');await child.waitForFunction(()=>document.body.dataset.script==='running' && ['picture','from-js'].every(k=>document.getElementById(k)?.naturalWidth===36) && document.querySelector('#responsive')?.naturalWidth>0 && document.querySelector('#responsive').currentSrc.startsWith('data:image/svg+xml;')).catch(async error=>{t.diagnostic(JSON.stringify({notice:await page.$eval('#notice',n=>n.textContent),state:await child.evaluate(()=>({text:document.body?.innerText,script:document.body?.dataset.script,imgs:[...document.images].map(i=>[i.id,i.src.slice(0,80),i.naturalWidth]),scripts:[...document.scripts].map(s=>s.textContent.slice(0,90))})),errors}));throw error;});
  assert.deepEqual(await child.evaluate(()=>[self.origin,getComputedStyle(document.querySelector('h1')).color,...['heading','swatch'].map(id=>getComputedStyle(document.getElementById(id)).backgroundImage.startsWith('url("data:image/svg+xml;base64,'))]),['null','rgb(11, 64, 91)',true,true]);
  assert.equal(await page.$eval('#visitor',n=>n.getAttribute('sandbox')),'allow-scripts');assert.deepEqual(await page.evaluate(()=>[document.cookie,'fixtureRan' in window,document.querySelector('#picture')!==null]),['',false,false]);
  const nested=await waitFrame(child,'iframe');await nested.waitForFunction(()=>document.getElementById('canon-img')?.naturalWidth===36 && document.getElementById('canon-js')?.naturalWidth===36);assert.equal(await nested.evaluate(()=>self.origin),'null');
  const notices=await page.$eval('#notice',n=>n.textContent);for(const msg of ['external','not-listed','integrity mismatch','unexpected file type','byte limit'])assert.ok(notices.includes(msg),notices);
  await page.screenshot({path:join(evidence,'viewer.png')});
  const siteRequests=f.stream.slice(start).filter(r=>r.p.startsWith(root)||r.p===cat);assert.ok(siteRequests.every(r=>r.authorized));
  assert.deepEqual(siteRequests.filter(r=>r.dest!=='empty').map(r=>[r.p,r.dest]),[[root+'pages/start.html','document']]);
  assert.equal(siteRequests.filter(r=>r.p===root+'img/tile.svg').length,1);assert.equal(siteRequests.filter(r=>r.p===cat).length,1);
  assert.ok(siteRequests.every(r=>!r.search && !/(?:oversize|not-listed|unused)/.test(r.p)));
  await child.click('a');const link=await page.waitForSelector('a#follow:not([hidden])');assert.equal(await link.evaluate(n=>n.textContent),'Open Second page');await Promise.all([page.waitForNavigation(),link.click()]);const next=await waitFrame(page,'#visitor');await next.waitForFunction(()=>document.querySelector('h1')?.textContent==='Second private page');
  const shelfStart=f.stream.length;await page.goto(f.origin+'/fixture-shelf',{waitUntil:'load'});
  const thumb=await waitFrame(page,'.canon-stage iframe');await thumb.waitForFunction(()=>document.getElementById('canon-js')?.naturalWidth===36);assert.equal(await thumb.evaluate(()=>self.origin),'null');
  await page.click('button[aria-label="Preview Offline sample"]');const modal=await waitFrame(page,'dialog .canon-full-stage iframe');await modal.waitForFunction(()=>document.getElementById('canon-img')?.naturalWidth===36);assert.equal(await modal.evaluate(()=>self.origin),'null');
  await page.screenshot({path:join(evidence,'shelf-modal.png')});await page.click('dialog button[aria-label="Insert Offline sample"]');await page.waitForFunction(()=>document.querySelector('#stored')?.textContent);
  assert.deepEqual(JSON.parse(await page.$eval('#stored',n=>n.textContent)),component);assert.ok(f.stream.slice(shelfStart).filter(r=>r.p===cat).every(r=>r.dest==='empty' && r.authorized));
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);assert.ok(f.stream.every(r=>r.method==='GET'));
  for(const p of [cat,root+'img/tile.svg'])assert.equal((await fetch(f.origin+p)).status,401);
  t.diagnostic('Synthetic viewer and sampler screenshots: '+evidence);
 }finally{if(browser)await browser.close();await f.close();}
});
