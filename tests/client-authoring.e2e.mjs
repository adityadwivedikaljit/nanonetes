// node tests/client-authoring.e2e.mjs — isolated Chromium, real Studio UI and
// production store handlers, disposable in-memory objects + synthetic session.
import assert from 'node:assert/strict';
import {mkdtemp, readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
const here = fileURLToPath(import.meta.url), root = fileURLToPath(new URL('../', import.meta.url));
if (process.argv.includes('--serve')) await serve(); else await exercise();

async function serve() {
  const {handleClientAuthoring,readPublishedClient} = await import('../workers/edge/studio-production/client-store.ts');
  class Bucket {
    data=new Map();
    seed(k,text){this.data.set(k,{text,httpEtag:'"'+crypto.randomUUID()+'"'});}
    async head(k){const o=this.data.get(k);return o?{httpEtag:o.httpEtag,size:new Blob([o.text]).size}:null;}
    async get(k){const h=await this.head(k);return h?{...h,body:new Blob([this.data.get(k).text]).stream()}:null;}
    async put(k,v,{onlyIf:h}){const old=this.data.get(k);if(h.has('if-match')?old?.httpEtag!==h.get('if-match'):old)return null;this.seed(k,v);return await this.head(k);}
  }
  const baseline=new Bucket(),state=new Bucket(),storage={baseline,state,hosts:new Map()};
  const unmapped={id:'unmapped',name:'Original client',title:'Independent original',entry:'index.html',pages:[{path:'index.html',title:'Original'}]};
  baseline.seed('index.json',JSON.stringify({version:1,projects:[unmapped]}));baseline.seed('sites/unmapped/index.html','<!doctype html><h1>An independent original</h1>');
  let session='initial';
  const json=(v,status=200)=>Response.json(v,{status});
  Deno.serve({hostname:'127.0.0.1',port:0,onListen:({port})=>console.log('FIXTURE http://127.0.0.1:'+port)},async req=>{
    const url=new URL(req.url),p=url.pathname;
    if(p==='/__expire' && req.method==='POST'){session='expired';return json({ok:true});}
    if(p==='/__live') {const r=await readPublishedClient(new Request('https://nanonetes.com/site/_studio/art-desk/'),storage);return r||new Response(null,{status:404});}
    if(p==='/studio/login.html')return new Response('<!doctype html><title>Fixture sign-in</title><form method="post" action="/__signin"><button>Restore test session</button></form>',{headers:{'content-type':'text/html'}});
    if(p==='/__signin' && req.method==='POST'){session='restored';return new Response(null,{status:303,headers:{location:'/','Set-Cookie':'fixture=restored; HttpOnly; SameSite=Strict; Path=/'}});}
    const auth=session!=='expired' && req.headers.get('cookie')?.split('; ').includes('fixture='+session);
    if(!auth)return json({error:'invalid_session'},401);
    if(p==='/api/studio/session' && req.method==='DELETE'){session='expired';return new Response(null,{status:204});}
    if(p==='/api/studio/session')return json({uid:'fixture-admin',expiresAt:Math.floor(Date.now()/1000)+900});
    const r=await handleClientAuthoring(req,storage);if(r)return r;
    if(p==='/favicon.ico')return new Response(null,{status:204});
    const shell=p==='/'||p==='/studio/'?'projects.html':p==='/studio/client-edit'?'client-edit.html':null;
    if(!shell && (!p.startsWith('/studio/')||p.includes('..')))return new Response(null,{status:404});
    try{
      if(shell){const template=await readFile(join(root,'public/studio',shell),'utf8');return new Response(template.replace('</head>','<meta name="studio-mode" content="production"><script type="module" src="/studio/js/session.js"></script></head>'),{headers:{'content-type':'text/html','cache-control':'no-store'}});}
      const mime={js:'text/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml',png:'image/png'};
      return new Response(await Deno.readFile(join(root,'public',p)),{headers:{'content-type':mime[p.split('.').pop()]||'application/octet-stream'}});
    }catch{return new Response(null,{status:404});}
  });
}
async function exercise() {
  const {default:puppeteer}=await import('puppeteer-core');
  const work=await mkdtemp(join(tmpdir(),'studio-authoring-proof-'));console.log('Evidence:',work);
  const proc=spawn('deno',['run','--no-config','--no-lock','--cached-only','--allow-net=127.0.0.1','--allow-read='+root,here,'--serve'],{stdio:['ignore','pipe','inherit']});
  let browser,page;
  try {
    const base=await new Promise((resolve,reject)=>{proc.stdout.on('data',b=>{const m=/FIXTURE (http:\/\/127\.0\.0\.1:\d+)/.exec(String(b));if(m)resolve(m[1]);});proc.once('exit',c=>reject(Error('Test server exited: '+c)));});
    browser=await puppeteer.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/lib/chromium/chromium',headless:true,pipe:true,args:['--disable-background-networking','--disable-sync','--no-first-run','--disable-dev-shm-usage','--proxy-server=http://127.0.0.1:9','--proxy-bypass-list=127.0.0.1','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
    const context=await browser.createBrowserContext();await context.setCookie({name:'fixture',value:'initial',domain:'127.0.0.1',path:'/',httpOnly:true,sameSite:'Strict'});
    const errors=[],failures=[],calls=[];const tab=async(view={width:1280,height:850})=>{const p=await context.newPage();p.setDefaultTimeout(7000);await p.setViewport(view);p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))calls.push([r.method(),new URL(r.url()).pathname]);});p.on('response',r=>{if(r.status()>=400)failures.push([r.status(),new URL(r.url()).pathname]);});return p;};
    page=await tab();
    const wait=(p,sel)=>p.waitForSelector(sel,{visible:true});
    const text=(p,sel)=>p.$eval(sel,e=>e.innerText);
    const status=(p,msg,sel='#status')=>p.waitForFunction((s,m)=>document.querySelector(s)?.textContent.includes(m),{},sel,msg);
    // These tabs are in this test's disposable headless browser, not a desktop browser.
    const click=async(p,sel)=>{await p.bringToFront();await p.locator(sel).click();};const fill=async(p,sel,v)=>{await p.bringToFront();await p.locator(sel).fill(v);};
    const shot=async(p,name)=>{const file=join(work,name+'.png');await p.screenshot({path:file});console.log(name);};
    const signOut=p=>p.locator('[data-studio-signout]').click();
    const nav=(p,sel)=>Promise.all([p.waitForNavigation({waitUntil:'domcontentloaded'}),click(p,sel)]);
    const live=()=>fetch(base+'/__live');
    const create=async()=>{await click(page,'#create-submit');await status(page,'Enter a site name','#create-error');await fill(page,'#site-name','Art desk');await fill(page,'#site-slug','INVALID');await click(page,'#create-submit');await status(page,'Enter a slug','#create-error');await fill(page,'#site-slug','studio');await click(page,'#create-submit');await status(page,'non-reserved','#create-error');assert.equal(await page.$eval('#site-name',e=>e.value),'Art desk');await shot(page,'02-create-validation');await fill(page,'#site-slug','art-desk');await nav(page,'#create-submit');await wait(page,'#element:not([disabled])');};
    await page.goto(base+'/?new=1');await wait(page,'#create-dialog[open]');await shot(page,'01-create-entry');await create();
    assert.equal(new URL(page.url()).searchParams.get('id'),'art-desk');assert.doesNotMatch(await text(page,'body'),/save locally|local working copy/i);assert.equal((await live()).status,404);
    const heading='#element-fields textarea', preview=async p=>{const el=await p.$('#preview');return await el.contentFrame();};
    await fill(page,heading,'First working title');await status(page,'Unsaved changes','#draft-state');await shot(page,'03-dirty-editor');
    await click(page,'#release-open');await status(page,'Save your draft','#release-note');assert.equal(await page.$eval('#release-publish',e=>e.disabled),true);await click(page,'#release-close');
    await click(page,'#save');await status(page,'Draft saved.');assert.equal((await live()).status,404);await click(page,'[data-mode="saved"]');await (await preview(page)).waitForFunction(()=>document.querySelector('h1')?.textContent==='First working title');
    await click(page,'#release-open');await wait(page,'#release-publish:not([disabled])');await click(page,'#release-publish');await status(page,'https://nanonetes.com/site/_studio/art-desk/','#release-question');await shot(page,'04-publish-target');assert.equal((await live()).status,404);await click(page,'#release-back');await click(page,'#release-publish');await click(page,'#release-confirm');await status(page,'Publication confirmed.','#release-note');assert.match(await (await live()).text(),/First working title/);await click(page,'#release-close');
    const phone=await tab({width:390,height:844});await phone.goto(base);await wait(phone,'#client-list > li');await shot(phone,'05-mobile-directory');await nav(phone,'a[aria-label="Open editor: Art desk"]');await wait(phone,'#element:not([disabled])');
    await fill(page,heading,'My competing title');await fill(phone,heading,'Second editor title');await click(phone,'#save');await status(phone,'Draft saved.');await click(page,'#save');await status(page,'Save conflict');await click(page,'#review-conflict');await wait(page,'#conflict-dialog[open]');assert.match(await page.$eval('#conflict-mine',e=>e.value),/My competing title/);assert.match(await page.$eval('#conflict-server',e=>e.value),/Second editor title/);await shot(page,'06-conflict-both-sources');await click(page,'#conflict-keep');await click(page,'#save');await status(page,'Draft saved.');assert.match(await (await live()).text(),/First working title/);
    await click(phone,'#release-open');await wait(phone,'#release-publish:not([disabled])');await click(phone,'#release-publish');await fill(page,heading,'Another saved change');await click(page,'#save');await status(page,'Draft saved.');await click(phone,'#release-confirm');await status(phone,'Refresh and review','#release-note');assert.match(await (await live()).text(),/First working title/);await click(phone,'#release-refresh');await wait(phone,'#release-publish:not([disabled])');await click(phone,'#release-publish');await click(phone,'#release-confirm');await status(phone,'Publication confirmed.','#release-note');
    await click(phone,'#release-rollback');await status(phone,'https://nanonetes.com/site/_studio/art-desk/','#release-question');assert.ok(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await shot(phone,'07-mobile-rollback');await click(phone,'#release-confirm');await status(phone,'Rollback confirmed.','#release-note');assert.match(await (await live()).text(),/First working title/);await click(phone,'#release-rollback');await status(phone,'Remove the only Studio release','#release-question');await click(phone,'#release-confirm');await status(phone,'Rollback confirmed.','#release-note');assert.equal((await live()).status,404);await click(phone,'#release-close');
    await nav(phone,'#home');await wait(phone,'#client-list > li');await nav(phone,'a[aria-label="Open editor: Original client"]');await wait(phone,'#release-open:not([disabled])');await click(phone,'#release-open');await status(phone,'no verified live destination','#release-note');assert.ok(await phone.$eval('#release-publish',e=>e.disabled));await shot(phone,'08-unmapped-mobile');await click(phone,'#release-close');
    await fill(page,heading,'Preserved through expiry');await fetch(base+'/__expire',{method:'POST'});await click(page,'#save');await wait(page,'#session-notice');assert.equal(await page.$eval(heading,e=>e.value),'Preserved through expiry');await shot(page,'09-expired-session');
    const nextTab=context.waitForTarget(t=>t.url()===base+'/studio/login.html');await click(page,'#session-notice a');const auth=await(await nextTab).page();await nav(auth,'button');await click(page,'#reconnect');await status(page,'Session restored');assert.equal(await page.$eval(heading,e=>e.value),'Preserved through expiry');await click(page,'#save');await status(page,'Draft saved.');
    await fill(page,heading,'Do not lose this form');page.once('dialog',d=>d.dismiss());await signOut(page);assert.ok(page.url().includes('/studio/client-edit'));assert.equal(await page.$eval(heading,e=>e.value),'Do not lose this form');await click(page,'#save');await status(page,'Draft saved.');await Promise.all([page.waitForNavigation(),signOut(page)]);assert.equal(new URL(page.url()).pathname,'/studio/login.html');
    assert.deepEqual(errors,[]);assert.ok(calls.some(([m,p])=>m==='DELETE'&&p==='/api/studio/session'));assert.ok(!calls.some(([,p])=>p==='/api/save'||p.startsWith('/api/publish/'))); console.log('Production authoring checks passed. HTTP refusals:',JSON.stringify(failures));
  }catch(e){if(page)await page.screenshot({path:join(work,'failure.png')}).catch(()=>{});throw e;}
  finally{await browser?.close();proc.kill('SIGTERM');}
}
