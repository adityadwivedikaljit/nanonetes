// node scripts/canon-test.cjs [optional-id-substring]. No network/server/CDP profile required.
// Every payload runs in its own opaque-origin iframe in a disposable headless Chromium.
'use strict';
const fs=require('node:fs'),p=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=p.resolve(__dirname,'../public/studio/canon-data'),privateDir=p.resolve(__dirname,'../canon-snapshot'),digest=b=>crypto.createHash('sha256').update(b).digest('hex');
const filter=process.argv[2]||'',read=path=>JSON.parse(fs.readFileSync(p.join(root,path),'utf8'));
const index=read('index.json'),byPack=new Map(),seen=new Set(),counts=new Map(),assets=new Set();
assert.equal(index.version,1);for(const i of index.items){for(const k of ['id','name','category','subcategory','group','pack'])assert.equal(typeof i[k],'string');assert(!seen.has(i.id));seen.add(i.id);counts.set(i.category,(counts.get(i.category)||0)+1);assert.match(i.pack,/^packs\/[0-9a-f]{64}\.json$/);if(!byPack.has(i.pack))byPack.set(i.pack,[]);byPack.get(i.pack).push(i);}
assert.deepEqual(index.categories,[...counts].map(([name,count])=>({name,count})));assert.equal(index.items.length,JSON.parse(fs.readFileSync(p.join(privateDir,'build.json'))).items);
let playwright;try{playwright=require('playwright');}catch{playwright=require(p.join(require('node:os').homedir(),'.npm-global/lib/node_modules/playwright'));}
const tmp=fs.mkdtempSync(p.join(privateDir,'.b'));process.env.TMPDIR=tmp;
const policy="default-src 'none'; connect-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob: https://canon.test/studio/canon-data/assets/; media-src data: blob: https://canon.test/studio/canon-data/assets/; font-src data: https://canon.test/studio/canon-data/assets/; frame-src about:; object-src 'none'; form-action 'none'; base-uri 'none'";
async function browserBatch({rows,policy}){
  const safe=s=>JSON.stringify(s).replaceAll('<','\\u003c');
  async function one([id,e]){
    const frame=document.createElement('iframe');frame.sandbox='allow-scripts';frame.width=720;frame.height=400;
    const result=await new Promise(resolve=>{
      const finish=r=>{clearTimeout(timer);removeEventListener('message',handler);frame.remove();resolve({id,...r});};
      const handler=m=>{if(m.source===frame.contentWindow&&m.data?.id===id)finish(m.data);};addEventListener('message',handler);
      const timer=setTimeout(()=>finish({error:'mount timeout'}),15000);
      frame.srcdoc=`<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}"><main id="mount"></main><script>
      const id=${safe(id)}, result={id,network:[]}; let failed='';
      addEventListener('error',ev=>{ if(ev.message==='ResizeObserver loop completed with undelivered notifications.')result.resizeObserverNotice=true;else if(ev.message)failed=ev.message; });addEventListener('unhandledrejection',ev=>{failed=String(ev.reason)});
      addEventListener('securitypolicyviolation',ev=>{if (/^https?:/.test(ev.blockedURI))result.network.push(ev.violatedDirective+':'+ev.blockedURI);});
      try {const style=document.createElement('style');style.textContent=${safe(e.css)};document.head.append(style); const host=document.querySelector('#mount');host.innerHTML=${safe(e.html)};
      if(!host.firstElementChild)throw Error('no root element');
      ${e.js.replace(/<\/script/gi,'<\\/script')}
      const dispose=mountComponent(host);if(typeof dispose!=='function')throw Error('no teardown');
      function check(q,fn){const el=host.querySelector(q);if(!el||!fn(el))throw Error('interaction failed: '+q);result.interaction=true;}
      if(id.endsWith('quantity-stepper-button__1402'))check('#quantity-increase',el=>{const o=host.querySelector('#quantity-value'),n=+o.value;el.click();const up=(+o.value===n+1);dispose();el.click();return up&&+o.value===n+1;});
      if(id.endsWith('8bit-date-picker__13130'))check('[id="8bit-trigger-13130"]',el=>{const d=host.querySelector('dialog'),day=host.querySelector('.c-day');el.click();if(!d.open||!day)return false;day.click();return !d.open&&day.getAttribute('aria-selected')==='true';});
      if(id.endsWith('feedback-slider__2564'))check('input[type=range]',el=>{el.value='2';el.dispatchEvent(new Event('input'));return host.querySelector('output.c-note').value==='GOOD';});
      if(id.endsWith('button-group-multi-select__55'))check('.c-icon-button',el=>{const v=el.getAttribute('aria-pressed');el.click();return v!==el.getAttribute('aria-pressed');});
      // Force an actual computed layout, not merely parsing markup. Static/visually hidden
      // specimens are allowed. Browser success is a mount/teardown test, not pixel parity.
      host.firstElementChild.getBoundingClientRect();
      setTimeout(()=>{try{dispose();dispose();if(failed)throw Error(failed);}catch(e){result.error=String(e)}parent.postMessage(result,'*');},0);
      } catch(e){result.error=String(e);parent.postMessage(result,'*');}
      <\/script>`;document.body.append(frame);
    });return result;
  }
  return Promise.all(rows.map(one));
}
(async()=>{
  let browser;const failures=[],net=[],expectedCsp=new Set(),resizeNotices=new Set(),interactions=[],blocked=[],assetRequests=new Set();let attempted=0;
  try{
    browser=await playwright.chromium.launch({headless:true,chromiumSandbox:true,executablePath:process.env.CANON_CHROMIUM||'/usr/bin/chromium',args:['--disable-background-networking','--no-first-run','--disable-sync','--disable-breakpad','--host-resolver-rules=MAP * ~NOTFOUND']});
    // Do not inject Playwright's service-worker registration shim: reading navigator.serviceWorker
    // itself throws in opaque origins. CSP, sandbox, fresh profile and intercepted routes suffice.
    const context=await browser.newContext({reducedMotion:'reduce'});
    await context.route('**/*',async route=>{const url=new URL(route.request().url());if(url.origin==='https://canon.test'&&url.pathname==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Canon offline mount test</title><body>'});
      const m=/^\/studio\/canon-data\/(assets\/[0-9a-f]{64}\.[a-z0-9]+)$/.exec(url.pathname);
      if(url.origin==='https://canon.test'&&m&&assets.has(m[1])){assetRequests.add(m[1]);return route.fulfill({path:p.join(root,m[1]),headers:{'access-control-allow-origin':'*'}}).catch(()=>{});}
      blocked.push(url.href);return route.abort();});
    const page=await context.newPage();await page.goto('https://canon.test/');
    for(const [pack,items] of byPack){const bytes=fs.readFileSync(p.join(root,pack));assert.equal(p.basename(pack,'.json'),digest(bytes));const entries=JSON.parse(bytes);assert.deepEqual(Object.keys(entries),items.map(i=>i.id));
      const rows=[];for(const i of items){const entry=entries[i.id];assert(entry.html&&entry.css&&entry.js);for(const k of entry.assets){assert.match(k,/^assets\/[a-f0-9]{64}\.[a-z0-9]+$/);if(!assets.has(k)){assert.equal(p.basename(k,p.extname(k)),digest(fs.readFileSync(p.join(root,k))));assets.add(k);}assert([entry.html,entry.css,entry.js].some(s=>s.includes('/studio/canon-data/'+k)),'declared, unused asset '+i.id);}
        for(const s of [entry.html,entry.css,entry.js])for(const m of s.matchAll(/\/studio\/canon-data\/(assets\/[a-f0-9]{64}\.[a-z0-9]+)/g))assert(entry.assets.includes(m[1]),'undeclared asset '+i.id);
        if(i.id.includes(filter))rows.push([i.id,entry]);}
      for(let i=0;i<rows.length;i+=6){let result=await page.evaluate(browserBatch,{rows:rows.slice(i,i+6),policy});for(const r of result){attempted++;if(r.error){failures.push([r.id,r.error]);if(failures.length<16)console.error(r.id,r.error);}if(r.resizeObserverNotice)resizeNotices.add(r.id);for(const violation of new Set(r.network||[])){const url=violation.slice(violation.indexOf(':')+1);if(entries[r.id].linkedMedia.some(v=>v===url||new URL(v).origin===new URL(url).origin))expectedCsp.add(r.id);else net.push([r.id,violation]);}if(r.interaction)interactions.push(r.id);}if((attempted%1000)<result.length)console.log('Mounted/attempted',attempted);}
    }
    assert(attempted>0);if(!filter){assert.equal(attempted,index.items.length);assert.equal(interactions.length,4);assert.deepEqual([...assets].sort(),fs.readdirSync(p.join(root,'assets')).map(f=>'assets/'+f).sort());}
    const report={indexSha256:digest(fs.readFileSync(p.join(root,'index.json'))),browser:browser.version(),entries:attempted,passes:attempted-failures.length,failures,interactionChecks:interactions,verifiedAssetHashes:assets.size,distinctAssetRequests:assetRequests.size,itemsWithExpectedLinkedMediaCspBlock:expectedCsp.size,nativeResizeObserverNotices:[...resizeNotices],outsideRequestsBlocked:blocked,unexpectedExternalCspViolations:net};
    console.log(JSON.stringify({...report,failures:failures.length,unexpectedExternalCspViolations:net.length,outsideRequestsBlocked:blocked.length}));
    if(!filter)fs.writeFileSync(p.join(privateDir,'browser-verification.json'),JSON.stringify(report,null,2)+'\n');
    if(failures.length||net.length||blocked.length)process.exitCode=1;
  }finally{if(browser)await browser.close();fs.rmSync(tmp,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
