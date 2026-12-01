// Reproduce: node tests/client-project-directory.e2e.mjs [all|landings|sources|gallery|edit]
// Evidence in a fresh /tmp directory. Real directory is strictly read-only; never connects to a user Chrome.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process';
import { mkdtemp, readFile, writeFile, mkdir, rm, cp, realpath, readdir } from 'node:fs/promises';
import { resolve, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import { createServer } from 'node:net';
import puppeteer from 'puppeteer-core';
import { visitorHTML } from '../scripts/studio-client-visitor.ts';

const base = 'http://127.0.0.1:8774', repo = fileURLToPath(new URL('../', import.meta.url));
const mode = process.argv[2] || 'all', output = await mkdtemp('/tmp/client-directory-acceptance-');
const hash = x => createHash('sha256').update(x).digest('hex');
const assetURL = (p, path, origin=base) => `${origin}/client-sites/${encodeURIComponent(p.id)}/${path.split('/').map(encodeURIComponent).join('/')}`;
const apiURL = (p,path,origin=base) => `${origin}/api/client-page?${new URLSearchParams({id:p.id,page:path})}`;
const save = async (name, data) => writeFile(join(output,name+'.json'), JSON.stringify(data,null,2));
const safeGet = async (url,origin=base) => {assert.equal(new URL(url).origin,origin);return fetch(url,{redirect:'error',signal:AbortSignal.timeout(20000)});};
const getJSON = async (url,origin=base) => {const r=await safeGet(url,origin);assert.equal(r.status,200,url);return r.json();};
const parallel = async (items, concurrency, fn) => { let n=0; const out=[]; await Promise.all(Array.from({length:Math.min(concurrency,items.length)},async()=>{for(;;){const i=n++; if(i>=items.length)break;out[i]=await fn(items[i],i);}}));return out;};
const markFailure = () => {process.exitCode=1;};
console.log('Evidence:',output);
const manifest = await getJSON(base+'/api/client-projects'), sites=manifest.projects;
assert.ok(sites.length); assert.equal(new Set(sites.map(s=>s.id)).size,sites.length);
const records = sites.flatMap(s=>s.pages.map(p=>({s,p}))); console.log('Manifest:', sites.length,'sites;',records.length,'pages');
await save('manifest',manifest);
let browser, profile;
async function launch(){
  if(browser)return browser;
  profile=await mkdtemp('/tmp/client-directory-chromium-');
  browser=await puppeteer.launch({executablePath:'/usr/lib/chromium/chromium',headless:true,pipe:true,userDataDir:profile,defaultViewport:{width:1280,height:850},args:[
    '--disable-background-networking','--disable-component-update','--disable-extensions','--disable-sync','--disable-quic','--disable-dev-shm-usage','--no-first-run','--disable-breakpad',
    '--force-webrtc-ip-handling-policy=disable_non_proxied_udp','--proxy-server=http://127.0.0.1:9','--proxy-bypass-list=127.0.0.1','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});return browser;
}
async function tab(origin=base,writeId=null){
  assert.ok(!writeId || origin!==base,'live writes are forbidden');
  const ctx=await (await launch()).createBrowserContext(), page=await ctx.newPage();
  const log={jsErrors:[],consoleErrors:[],blocked:[],localFailures:[],writes:[]};
  page.setDefaultTimeout(7000); await page.setBypassServiceWorker(true);await page.setRequestInterception(true);
  page.on('request',r=>{const u=new URL(r.url()),read=['GET','HEAD'].includes(r.method());
    const validWrite=writeId && u.origin===origin && r.method()==='PUT' && ['/api/client-style','/api/client-page'].includes(u.pathname) && u.searchParams.get('id')===writeId;
    const allowed=read&&(['about:','data:','blob:'].includes(u.protocol)||u.origin===origin)||validWrite;
    if(!allowed)log.blocked.push(`${r.method()} ${u.origin}${u.pathname}`);if(validWrite)log.writes.push(r.url());
    void (allowed?r.continue():r.abort('blockedbyclient')).catch(()=>{});
  });
  page.on('pageerror',e=>log.jsErrors.push(String(e.message).slice(0,350)));
  page.on('console',m=>{if(m.type()==='error')log.consoleErrors.push(m.text().replace(/data:[^\s]{100,}/g,'[inline data]').slice(0,450));});
  page.on('response',r=>{if(r.url().startsWith(origin+'/')&&r.status()>=400)log.localFailures.push(`${r.status()} ${new URL(r.url()).pathname}`);});
  page.on('dialog',d=>void d.dismiss());return {page,ctx,log};
}
async function landings(){
  const dir=join(output,'landings'); await mkdir(dir); await launch(); let done=0;
  const results=await parallel(sites,5,async s=>{
    const {ctx,page,log}=await tab();const row={id:s.id,kind:s.kind,log};
    try{
      const res=await page.goto(assetURL(s,s.entry),{waitUntil:'load',timeout:20000});row.status=res?.status();
      await sleep(225);row.body=await page.evaluate(()=>{
        const visible=el=>{if(!el)return false; const r=el.getBoundingClientRect(),st=getComputedStyle(el); return r.width>0&&r.height>0&&st.visibility!=='hidden'&&st.display!=='none'&&st.opacity!=='0';};
        const headings=[...document.querySelectorAll('h1,h2,h3')].filter(visible).map(n=>n.innerText.trim()).filter(Boolean);
        const text=document.body.innerText.trim().replace(/\s+/g,' ');
        const photos=[...document.images]; return {title:document.title,chars:text.length,sample:text.slice(0,180),headings:headings.slice(0,4),height:document.body.getBoundingClientRect().height,visibleImages:photos.filter(e=>visible(e)&&e.complete&&e.naturalWidth>0).length,brokenImages:photos.filter(e=>e.complete&&!e.naturalWidth&&e.currentSrc&&!e.currentSrc.startsWith('data:')).map(e=>e.currentSrc)};
      });row.meaningful=row.status===200&&row.body.height>40&&row.body.chars>=80&&(row.body.headings.length>0||row.body.visibleImages>0);
      if(!row.meaningful || log.jsErrors.length)console.log('Landing issue:',s.id,row.meaningful,log.jsErrors);
      const screenshot=join(dir,s.id+'.jpg');await page.screenshot({path:screenshot,type:'jpeg',quality:62,timeout:12000});row.screenshot=screenshot;
    }catch(e){row.error=e.message;console.log('Landing error:',s.id,row.error);}
    finally{await ctx.close();}
    if(++done%30===0)console.log('Landings:',done,'of',sites.length);
    return row;
  });
  await save('landings',results);const tally={visited:results.length,meaningful:results.filter(x=>x.meaningful).length,dropouts:results.filter(x=>!x.meaningful).map(x=>x.id),jsErrors:results.flatMap(x=>x.log.jsErrors).length,sitesWithJsErrors:results.filter(x=>x.log.jsErrors.length).map(x=>x.id),consoleErrors:results.flatMap(x=>x.log.consoleErrors).length,localHttpErrors:results.flatMap(x=>x.log.localFailures).length,screenshots:results.filter(x=>x.screenshot).length};await save('landing-counts',tally); console.log('Landing totals:',JSON.stringify(tally));if(tally.dropouts.length||tally.jsErrors||tally.localHttpErrors||tally.screenshots!==sites.length)markFailure();
}
// Parse without executing snapshots; html5lib exposes markup recovery errors as well as the parsed DOM.
async function sources(){
  const root=join(repo,'.studio-local/client-library/sites'); const rows=await parallel(records,8,async({s,p})=>{
    const row={id:s.id,path:p.path};
    try{
      const orig=await realpath(resolve(repo,'..',s.source,p.path)); assert.ok(['nanonetes/aside-sites/public/','nanonetes/public/','lead-sites/','websites/'].some(x=>relative(resolve(repo,'..'),orig).startsWith(x)),'Unexpected authored source location');
      const [author,imported,api,v]=await Promise.all([readFile(orig),readFile(join(root,s.id,p.path)),getJSON(apiURL(s,p.path)),safeGet(assetURL(s,p.path))]);
      const vr=Buffer.from(await v.arrayBuffer()); assert.equal(v.status,200); assert.match(v.headers.get('content-type')||'',/^text\/html/);
      Object.assign(row,{authorHash:hash(author),importHash:hash(imported),visitorHash:hash(vr),apiHash:hash(api.html),revision:api.revision,edited:api.edited,html:api.html,visitor:assetURL(s,p.path)});
      assert.equal(api.id,s.id);assert.equal(api.path,p.path);assert.equal(api.previewBase,row.visitor);assert.equal(row.authorHash,row.importHash,'import differs from authored source');row.expectedVisitorHash=hash(visitorHTML(api.html,'/client-sites/'+s.id+'/'));assert.equal(row.visitorHash,row.expectedVisitorHash,'visitor differs from the local projection of the editable source');assert.equal(row.apiHash,api.revision);if(!api.edited)assert.equal(row.apiHash,row.importHash);
    }catch(e){row.error=e.message;}return row;
  });
  const parser=String.raw`import sys,json,re,html5lib
from collections import Counter
ans=[]
for h in json.load(sys.stdin):
 parser=html5lib.HTMLParser(namespaceHTMLElements=False); dom=parser.parse(h); nodes=list(dom.iter()); body=dom.find('body'); title=dom.find('head/title'); refs=[]
 txt=' '.join(''.join(e.itertext()).strip() for e in nodes if e.tag in ('h1','h2','h3','p','li','a','span','button','label'))
 for e in nodes:
  t=e.tag; a=e.attrib
  for k in ('src','poster','data','href','{http://www.w3.org/1999/xlink}href'):
   if k not in a: continue
   if k=='data' and t!='object':continue
   rel=a.get('rel','').lower().split(); kind='nav' if t=='a' else 'remote-hint' if t=='link' and set(rel)&{'dns-prefetch','preconnect','canonical','alternate'} else 'asset'
   refs.append([kind,a[k]])
  if 'srcset' in a:
   refs.extend(['asset',u.split()[0]] for u in re.split(r',\s*(?![^\s,]+(?:\s|$)[^,]*;base64)',a['srcset']) if u.strip() and not a['srcset'].startswith('data:'))
  if t=='style' or 'style' in a:
   refs.extend(['asset',m.group(2)] for m in re.finditer(r'''url\(\s*(['"]?)(.*?)\1\s*\)''',(e.text or '') if t=='style' else a['style'],re.I))
 ans.append(dict(title=title.text if title is not None else '',body=body is not None,textChars=len(txt.strip()),doctype=bool(re.search(r'<!doctype\s+html',h,re.I)),parseErrors=dict(Counter(r[1] for r in parser.errors)),refs=refs))
json.dump(ans,sys.stdout)`;
  const parsed=JSON.parse(execFileSync('python3',['-I','-c',parser],{input:JSON.stringify(rows.map(x=>x.html||'')),maxBuffer:32*1024*1024}));
  const queue=new Map(),outside=new Map(),other=new Map(),pageSet=new Set(rows.map(r=>r.visitor));
  function add(reference,owner,kind){
    if(!reference?.trim()||reference.trim().startsWith('#'))return;
    let uri;try{uri=new URL(reference,owner);}catch{return;}uri.hash='';
    if(['data:','blob:','about:','javascript:'].includes(uri.protocol))return;
    if(uri.origin!==base){const k=kind+':'+(uri.hostname||uri.protocol);outside.set(k,1+(outside.get(k)||0));return;}
    if(!uri.pathname.startsWith('/client-sites/')&&!uri.pathname.startsWith('/studio/canon-data/assets/')){other.set(uri.href,kind);return;}
    if(pageSet.has(uri.href)||queue.has(uri.href))return;queue.set(uri.href,{url:uri.href,kind,example:owner});
  }
  rows.forEach((r,i)=>{delete r.html; const {refs,...p}=parsed[i];Object.assign(r,p);if(!p.doctype||!p.body||!p.title||p.textChars<40)r.error||='Incomplete HTML document';for(const [k,v] of refs)add(v,r.visitor,k);});
  const assets=[];let offset=0;while(offset<queue.size){const batch=[...queue.values()].slice(offset);offset=queue.size;
    assets.push(...await parallel(batch,8,async r=>{try{const resp=await safeGet(r.url);r.status=resp.status;r.type=resp.headers.get('content-type');const bytes=Buffer.from(await resp.arrayBuffer());r.bytes=bytes.length;assert.equal(r.status,200);assert.ok(r.bytes);if(r.type?.startsWith('text/css')){const css=bytes.toString('utf8');for(const m of css.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)|@import\s+(['"])(.*?)\3/gi))add(m[2]||m[4],r.url,'asset');} if(r.kind==='asset')assert.ok(!r.type?.includes('text/html'),'asset returned HTML');}catch(e){r.error=e.message;}return r;}));}
  await save('sources',{pages:rows,assets,offsite:Object.fromEntries(outside),outsideSiteMount:[...other]});
  const counts={pages:rows.length,authoredBytesMatch:rows.filter(r=>r.importHash&&r.authorHash===r.importHash).length,projectedVisitorMatch:rows.filter(r=>r.expectedVisitorHash&&r.visitorHash===r.expectedVisitorHash).length,htmlDocuments:rows.filter(r=>r.doctype&&r.body&&r.title&&r.textChars>=40).length,html5ParseClean:rows.filter(r=>!Object.keys(r.parseErrors).length).length,pagesWithMarkupRecovery:rows.filter(r=>Object.keys(r.parseErrors).length).length,unreadable:rows.filter(r=>r.error).map(r=>[r.id,r.path,r.error]),distinctCheckedResources:assets.length,coreAssets:assets.filter(a=>a.kind==='asset').length,missing:assets.filter(r=>r.error).map(r=>r.url),outsideSiteMount:[...other],externalReferenceOccurrences:[...outside.values()].reduce((a,b)=>a+b,0)};
  await save('source-counts',counts);console.log('Source totals:',JSON.stringify(counts));if(counts.unreadable.length||counts.missing.length||other.size||counts.pagesWithMarkupRecovery)markFailure();
}
const screenshot=(page,name)=>page.screenshot({path:join(output,name+'.png')});
const norm=t=>t.replace(/\s+/g,' ').trim();
async function directory(page,origin){await page.goto(origin+'/',{waitUntil:'domcontentloaded'});await page.waitForSelector('#client-list > li');}
async function choose(page,selector,value){
  const prefix=await page.$eval(selector,(el,v)=>[...el.options].find(o=>o.value===v)?.textContent,vSafe(value));
  assert.ok(prefix,'Missing option: '+value);const el=await page.$(selector);await el.click();await page.keyboard.type(prefix.slice(0,Math.min(prefix.length,24)));await page.keyboard.press('Enter');
  function vSafe(x){return String(x);}
}
async function follow(page,link){await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),link.click()]);}
const editId=(s,path)=>`/studio/client-edit?id=${encodeURIComponent(s.id)}&page=${encodeURIComponent(path)}`;
async function gallery(){
  const {ctx,page,log}=await tab();const steps=[];const project=sites.find(s=>s.pages.length>1),sub=project.pages.find(p=>p.path!==project.entry);let point='initial';
  async function pass(name,detail){await screenshot(page,'gallery-'+name);steps.push({name,detail});console.log('Gallery:',name);}
  try{
    await directory(page,base);const total=norm(await page.$eval('#totals',e=>e.innerText));assert.match(total,new RegExp(sites.length+' websites'));assert.match(total,new RegExp(records.length+' pages'));
    const list=async()=>page.$$eval('.site-actions a:first-child',els=>els.map(e=>new URL(e.href).searchParams.get('id')));
    const cmp=new Intl.Collator('en',{numeric:true,sensitivity:'base'}),alpha=(a,b)=>cmp.compare(a.name,b.name)||cmp.compare(a.id,b.id),asc=[...sites].sort(alpha).map(x=>x.id);
    assert.deepEqual(await list(),asc);await pass('desktop',{total});
    point='all-links';const rows=await page.$$('#client-list > li');let entries=0,pages=0;
    const verify=(a,s,p)=>{assert.equal(a[0],base+editId(s,p));assert.equal(a[1],assetURL(s,p));};
    for(const [i,li] of rows.entries()){
      const s=sites.find(s=>s.id===asc[i]);verify(await li.$$eval('.site-actions a',a=>a.map(x=>x.href)),s,s.entry);entries++;
      const toggle=await li.$('button.page-count');if(!toggle){assert.deepEqual(s.pages.map(p=>p.path),[s.entry]);pages++;continue;}
      await toggle.click();assert.equal(await toggle.evaluate(b=>b.getAttribute('aria-expanded')),'true');const links=await li.$$eval('.page-links',rs=>rs.map(r=>[...r.querySelectorAll('a')].map(a=>a.href)));assert.equal(links.length,s.pages.length);links.forEach((a,i)=>verify(a,s,s.pages[i].path));pages+=links.length;await toggle.click();
    }await pass('links',{entryPairs:entries,pagePairs:pages});
    point='sort';await choose(page,'#sort','reverse');assert.deepEqual(await list(),asc.toReversed());await pass('sort-reverse');await choose(page,'#sort','pages');assert.deepEqual(await list(),[...sites].sort((a,b)=>b.pages.length-a.pages.length||alpha(a,b)).map(x=>x.id));await pass('sort-pages');
    point='search';await page.click('#search');await page.keyboard.type(project.id);assert.deepEqual(await list(),[project.id]);await pass('search');await page.keyboard.type('-not-a-real-match');assert.equal((await list()).length,0);await page.waitForSelector('#state-action',{visible:true});await pass('no-results');await page.click('#state-action');assert.equal((await list()).length,sites.length);
    point='compact';await page.setViewport({width:375,height:812});await page.click('#search');await page.keyboard.type(project.id);await page.click('button.page-count');
    const layout=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,outside:[...document.querySelectorAll('.site-actions a,.page-links a, #search, #sort')].filter(el=>{const r=el.getBoundingClientRect();return r.width&& (r.left<0||r.right>innerWidth+1);}).map(e=>e.textContent)}));assert.ok(layout.scroll<=layout.width+1);assert.deepEqual(layout.outside,[]);await pass('compact',layout);
    point='actual-view';const row=await page.$('#client-list > li');await follow(page,await row.$('.site-actions a:nth-child(2)'));assert.equal(page.url(),assetURL(project,project.entry));assert.ok((await page.$eval('body',e=>e.innerText)).length>80);await pass('actual-view');
    point='visitor-navigation';const internal=(await page.$$('a[href]'));let go;for(const a of internal){const h=await a.evaluate(e=>e.href);if(h===assetURL(project,sub.path)&&await a.isVisible()){go=a;break;}}assert.ok(go,'No visible native subpage navigation');await follow(page,go);assert.equal(page.url(),assetURL(project,sub.path));await pass('visitor-navigation');
    point='actual-edit';await page.setViewport({width:1280,height:850});await directory(page,base);await page.click('#search');await page.keyboard.type(project.id);await follow(page,await page.$('.site-actions a:first-child'));await page.waitForSelector('#element:not([disabled])');assert.equal(page.url(),base+editId(project,project.entry));await pass('actual-edit');
    point='subpage-editor';await follow(page,await page.$('#home'));await page.waitForSelector('#client-list > li');await page.click('#search');await page.keyboard.type(project.id);await page.click('button.page-count');const deep=await page.$(`.page-links a[href="${editId(project,sub.path)}"]`);await follow(page,deep);await page.waitForSelector('#element:not([disabled])');assert.equal(await page.$eval('#page',e=>e.value),sub.path);assert.equal((await page.$$eval('#client option',a=>a.length)),sites.length);await pass('subpage-editor');
    point='subpage-view';await follow(page,await page.$('#home'));await page.waitForSelector('#client-list > li');await page.click('#search');await page.keyboard.type(project.id);await page.click('button.page-count');const deepView=await page.$(`.page-links a[href="${new URL(assetURL(project,sub.path)).pathname}"]`);await follow(page,deepView);assert.equal(page.url(),assetURL(project,sub.path));await pass('subpage-view');
  }catch(e){steps.push({name:point,error:e.message});await screenshot(page,'gallery-failure-'+point).catch(()=>{});console.error(point,e.message);markFailure();}
  finally{await save('gallery',{steps,log});await ctx.close();}
}
async function freePort(){const s=createServer();await new Promise((yes,no)=>{s.once('error',no);s.listen(0,'127.0.0.1',yes);});const port=s.address().port;await new Promise(yes=>s.close(yes));assert.notEqual(port,8774);return port;}
async function hashTree(path){const out={};for(const name of (await readdir(path,{recursive:true,withFileTypes:true})).filter(x=>x.isFile())){const file=join(name.parentPath,name.name);out[relative(path,file)]=hash(await readFile(file));}return out;}
async function editor(){
  const project=sites.find(s=>s.id==='multipage-bmd-counseling-akola-akola'),p='about.html',css='assets/site.css';assert.ok(project?.pages.some(r=>r.path===p),'Representative snapshot unavailable');
  const store=join(output,'store'),lib=join(store,'client-library'),copy=join(lib,'sites',project.id),snapshot=join(repo,'.studio-local/client-library/sites',project.id),authored=resolve(repo,'..',project.source);
  await mkdir(dirname(copy),{recursive:true});await cp(snapshot,copy,{recursive:true,force:false,errorOnExist:true});await writeFile(join(lib,'index.json'),JSON.stringify({version:1,projects:[project]}));
  const original=await hashTree(snapshot),originalCopy=await hashTree(copy),author=await hashTree(authored);assert.deepEqual(original,originalCopy);
  const wasHTML=await readFile(join(copy,p),'utf8'),wasCSS=await readFile(join(copy,css),'utf8');
  const port=await freePort(),origin=`http://127.0.0.1:${port}`;const proc=spawn('deno',['run','--no-lock','--cached-only',`--allow-net=127.0.0.1:${port}`,`--allow-read=${repo},${store}`,`--allow-write=${store}`,`--deny-write=${lib}`,join(repo,'scripts/studio-server.ts'),String(port),store],{cwd:repo,stdio:['ignore','pipe','pipe']});let serverLog='';for(const o of [proc.stdout,proc.stderr])o.on('data',v=>serverLog+=v.toString());
  const result={store,port,steps:[]};let t,v,point='start own local server';
  try{
    for(let i=0;i<100&&!serverLog.includes('Listening on');i++){assert.equal(proc.exitCode,null,serverLog);await sleep(50);}assert.ok(serverLog.includes(origin),serverLog);assert.deepEqual((await getJSON(origin+'/api/client-projects',origin)).projects.map(p=>p.id),[project.id]);
    t=await tab(origin,project.id);const {page,log}=t;result.log=log;const snap=async name=>{await screenshot(page,'edit-'+name);result.steps.push(name);};
    point='open real subpage';await directory(page,origin);await page.click('button.page-count');await follow(page,await page.$(`.page-links a[href="${editId(project,p)}"]`));await page.waitForSelector('#element:not([disabled])');
    const selected=await page.$eval('#element',e=>e.selectedOptions[0].textContent);assert.match(selected,/^h1\b/i);const field='#element-fields textarea';const old=await page.$eval(field,e=>e.value);assert.ok(old.trim().length>5);assert.equal(wasHTML.split(old).length,2,'Text not a unique source range');await snap('original');
    const newText='Acceptance office & local proof, ', marker='Acceptance office & local proof', appended='\nh1 { color: rgb(17, 83, 137) !important; }\n';
    const expected=wasHTML.replace(old,newText.replace('&','&amp;'));const expectedCSS=wasCSS+appended;
    const frame=async()=>{const f=await page.waitForSelector('#preview');return f.contentFrame();};const check=async(f)=>{await f.waitForFunction(m=>document.querySelector('h1')?.textContent.includes(m)&&getComputedStyle(document.querySelector('h1')).color==='rgb(17, 83, 137)',{},marker);return f.$eval('h1',h=>({text:h.innerText,em:h.querySelector('em')?.innerText,color:getComputedStyle(h).color}));};
    point='edit authored heading';await page.click(field);await page.keyboard.down('Control');await page.keyboard.press('a');await page.keyboard.up('Control');await page.keyboard.type(newText);await page.click('#apply-element');assert.equal(await page.$eval('#html-input',e=>e.value),expected);await snap('applied-heading');
    point='edit original shared stylesheet';await page.click('[data-tab="styles"]');await choose(page,'#sheet',css);assert.equal(await page.$eval('#css-input',e=>e.value),wasCSS);await page.click('#css-input');await page.keyboard.down('Control');await page.keyboard.press('End');await page.keyboard.up('Control');await page.keyboard.sendCharacter(appended);await page.click('#apply-css');assert.equal(await page.$eval('#css-input',e=>e.value),expectedCSS);result.unsaved=await check(await frame());await snap('applied-shared-css');
    point='before save no visitor mutation';const pending=await getJSON(apiURL(project,p,origin),origin);assert.equal(pending.html,wasHTML);assert.equal(pending.edited,false);
    point='save';await page.click('#save');await page.waitForFunction(()=>document.querySelector('#status').innerText==='Saved locally'&&document.querySelector('#save').disabled);assert.equal(log.writes.length,2);await snap('saved');
    const html=await getJSON(apiURL(project,p,origin),origin),style=await getJSON(`${origin}/api/client-style?${new URLSearchParams({id:project.id,path:css})}`,origin);assert.equal(html.edited,true);assert.equal(html.html,expected);assert.equal(style.css,expectedCSS);assert.equal(style.edited,true);const overlay=await hashTree(join(store,'client-edits',project.id));assert.deepEqual(overlay,{[p]:hash(expected),[css]:hash(expectedCSS)});result.savedHashes=overlay;
    point='actual reload';await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>document.querySelector('#status').textContent==='Local working copy');assert.equal(await page.$eval(field,e=>e.value),newText);assert.equal(await page.$eval('#html-input',e=>e.value),expected);result.reloaded=await check(await frame());await snap('reloaded');
    point='editor saved copy';await page.click('[data-mode="saved"]');await page.waitForFunction(()=>document.querySelector('#preview').src.includes('/client-sites/')&&!document.querySelector('#preview').hasAttribute('srcdoc'));const savedFrame=await page.waitForFrame(f=>f.parentFrame()===page.mainFrame()&&f.url()===assetURL(project,p,origin));result.comparison=await check(savedFrame);await snap('saved-visitor-comparison');
    point='independent visitor';v=await tab(origin);await directory(v.page,origin);await v.page.click('button.page-count');await follow(v.page,await v.page.$(`.page-links a[href="${new URL(assetURL(project,p,origin)).pathname}"]`));result.visitor=await check(v.page);assert.deepEqual(result.visitor,result.comparison);assert.deepEqual(result.visitor,result.reloaded);assert.ok(result.visitor.em,'Nested authored emphasis lost');await screenshot(v.page,'edit-independent-visitor');result.steps.push('independent-visitor');
    point='sibling shares stylesheet';await directory(v.page,origin);await follow(v.page,await v.page.$('.site-actions a:nth-child(2)'));await v.page.waitForFunction(()=>getComputedStyle(document.querySelector('h1')).color==='rgb(17, 83, 137)');assert.ok(!(await v.page.$eval('h1',e=>e.innerText)).includes(marker));await screenshot(v.page,'edit-sibling-visitor');result.steps.push('sibling-visitor');
    point='place a real Canon component';await page.click('[data-mode="inspect"]');await page.click('#catalogue-open');
    await page.locator('#lib-search').fill('21st-dev__ui__accordion-05__5863');await page.locator('::-p-aria([name="Insert Accordion 05"][role="button"])').click();
    await page.waitForSelector('#component-fields .canon-inspector',{visible:true});await page.click('#component-fields [aria-label="Component views"] button:nth-child(2)');
    await page.locator('#component-fields [aria-label="Search tokens"]').fill('--c-canvas');await page.locator('#component-fields [aria-label="Token value"]').fill('#c4e6dc');
    await page.locator('::-p-aria([name="Apply changes"][role="button"])').click();await page.click('#save');
    await page.waitForFunction(()=>document.querySelector('#status').textContent==='Saved locally'&&document.querySelector('#save').disabled);
    await page.reload({waitUntil:'domcontentloaded'});await page.waitForSelector('#element:not([disabled])');
    {const outer=await frame();const inner=await (await outer.waitForSelector('iframe[data-canon-frame]')).contentFrame();await inner.waitForFunction(()=>document.querySelector('details.c-item')&&getComputedStyle(document.querySelector('.c-stage')).backgroundColor==='rgb(196, 230, 220)');}await snap('component-after-reload');
    point='immutable originals';assert.deepEqual(await hashTree(copy),originalCopy);assert.deepEqual(await hashTree(snapshot),original);assert.deepEqual(await hashTree(authored),author);result.originalFilesUnchanged={privateImport:Object.keys(originalCopy).length,liveImport:Object.keys(original).length,authoredDirectory:Object.keys(author).length};result.visitorLog=v.log;assert.deepEqual(log.jsErrors,[]);assert.deepEqual(v.log.jsErrors,[]);console.log('Editor passed:',JSON.stringify({steps:result.steps,hashes:overlay,unchanged:result.originalFilesUnchanged,visitor:result.visitor}));
  }catch(e){result.failure={point,error:e.message};console.error(point,e.message);if(t)await screenshot(t.page,'edit-failure').catch(()=>{});markFailure();}
  finally{if(v)await v.ctx.close();if(t)await t.ctx.close();proc.kill('SIGTERM');await save('editor',result);await writeFile(join(output,'server.log'),serverLog);}
}
try{
  if(['all','landings'].includes(mode))await landings();
  if(['all','sources'].includes(mode))await sources();
  if(['all','gallery'].includes(mode))await gallery();
  if(['all','edit'].includes(mode))await editor();
  assert.ok(['all','landings','sources','gallery','edit'].includes(mode));
}finally{await browser?.close(); if(profile)await rm(profile,{recursive:true,force:true});}
