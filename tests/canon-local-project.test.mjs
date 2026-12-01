// End-to-end from an unnamed local page: no repository sites, Git credentials or public hosts.
import assert from 'node:assert/strict';
import test from 'node:test';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import puppeteer from 'puppeteer-core';

const repo=fileURLToPath(new URL('..',import.meta.url));
const id='21st-dev__ui__space-login__19968';
async function wait(f,label) {
  let why;for(let i=0;i<100;i++){try{const v=await f();if(v)return v;}catch(e){why=e;}await delay(100);}
  throw Error(label+(why?': '+why.message:''));
}

test('unnamed draft reopens, publishes locally, and downloaded page renders its bundled image offline',async()=>{
  const store=await mkdtemp(join(tmpdir(),'studio-local-project-'));
  const socket=createServer();socket.listen(0,'127.0.0.1');await once(socket,'listening');
  const port=socket.address().port;await new Promise(resolve=>socket.close(resolve));const origin='http://127.0.0.1:'+port;
  const server=spawn('deno',['run','--cached-only','--allow-net=127.0.0.1:'+port,'--allow-read=.,'+store,'--allow-write='+store,'scripts/studio-server.ts',String(port),store],{cwd:repo,stdio:'ignore'});
  let browser;
  try{
    await wait(async()=>(await fetch(origin)).ok,'Local editor did not start');
    const denied=await fetch(origin+'/api/save',{method:'POST',headers:{origin:'https://test.invalid'}});assert.equal(denied.status,403);
    browser=await puppeteer.launch({executablePath:'/usr/bin/chromium',headless:true,pipe:true,args:['--disable-background-networking','--no-first-run','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'],defaultViewport:{width:1440,height:900}});
    const context=await browser.createBrowserContext({downloadBehavior:{policy:'allow',downloadPath:store}});
    const page=await context.newPage();await page.setRequestInterception(true);
    page.on('dialog',d=>{if(d.type()==='beforeunload')void d.accept();else void d.dismiss();});
    page.on('request',r=>{const u=new URL(r.url());void (u.origin===origin||['about:','blob:','data:'].includes(u.protocol)?r.continue():r.abort());});
    await page.goto(origin+'/studio/editor',{waitUntil:'domcontentloaded'});await page.locator('#lib-search').fill(id);
    await page.locator('::-p-aria([name="Insert Space Login"][role="button"])').click();
    const slug=await wait(()=>new URL(page.url()).searchParams.get('slug'),'Draft never received a recovery URL');assert.match(slug,/^untitled-[a-f0-9]{8}$/);
    const draft=await readFile(join(store,'aside','draft-'+slug,'index.html'),'utf8');assert.ok(draft.includes(id));
    await page.reload();await wait(async()=>page.frames().some(f=>f.parentFrame()?.parentFrame()),'Recovered placement not visible');
    await page.locator('::-p-aria([name="Publish locally"][role="button"])').click();
    const link=await wait(()=>page.$eval('#ds-url',a=>a.getAttribute('href')),'Local visitor link missing');assert.equal(link,origin+'/site/'+slug+'/');
    const live=await fetch(link);assert.equal(live.status,200);assert.match(await live.text(),/data-canon-frame/);
    await page.locator('#top-more > summary').click();await page.locator('#tm-export').click();
    const file=join(store,slug+'.html');await wait(async()=>(await stat(file)).size>0,'Page download missing');
    const downloaded=await readFile(file,'utf8');assert.match(downloaded,/data:image\/png;base64,/);
    const guest=await browser.createBrowserContext();const offline=await guest.newPage();await offline.setOfflineMode(true);
    await offline.goto(pathToFileURL(file).href);const img=await wait(async()=>{for(const f of offline.frames()){const n=await f.evaluate(()=>Array.from(document.images).find(i=>i.src.startsWith('data:image/png;base64,')&&i.naturalWidth>0)?.naturalWidth);if(n)return n;}},'Packaged PNG did not render offline');
    console.log('Isolated draft, local published page, and portable HTML verified at',store,'; offline image width:',img);
  }finally{if(browser)await browser.close();server.kill();}
});
