// No real external requests: the browser intercepts the explicit .invalid test origin.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import test from 'node:test';
import puppeteer from 'puppeteer-core';
import { canonDocument } from '../shared/webnetes/canon-document.ts';

const pixel = '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8"/></svg>';
const localPath = '/studio/canon-data/assets/' + 'b'.repeat(64) + '.svg';
const remoteURL = 'https://asset-policy.invalid/linked.svg';
const specimen = {name:'Media policy',html:`<img id="pack" src="${localPath}"><img id="linked" src="${remoteURL}">`,css:'',js:''};

test('a sandbox can use packaged media; linked HTTPS images require an explicit instance setting', async () => {
  const server = createServer((req, res) => {
    if (req.url === localPath) { res.setHeader('Content-Type','image/svg+xml'); res.end(pixel); return; }
    res.setHeader('Content-Type','text/html'); res.end('<!doctype html><iframe sandbox="allow-scripts"></iframe>');
  });
  server.listen(0,'127.0.0.1'); await once(server,'listening');
  let browser;
  try {
    browser = await puppeteer.launch({executablePath:'/usr/bin/chromium',headless:true,pipe:true,args:['--disable-background-networking','--disable-extensions','--no-first-run','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
    const page=await browser.newPage(); let external=0;
    const origin = 'http://127.0.0.1:'+server.address().port;
    await page.setRequestInterception(true);
    page.on('request',r=>{ if(r.url()===remoteURL){external++; void r.respond({contentType:'image/svg+xml',body:pixel});}else if(r.url().startsWith(origin+'/')||r.url().startsWith('about:'))void r.continue();else void r.abort(); });
    await page.goto(origin);
    for(const allowLinkedMedia of [false,true]){
      await page.$eval('iframe',(f,doc)=>new Promise(resolve=>{f.onload=()=>resolve();f.srcdoc=doc;}),canonDocument({...specimen,allowLinkedMedia}));
      const frame=await (await page.$('iframe')).contentFrame();
      const dimensions=await frame.evaluate(()=>[document.querySelector('#pack').naturalWidth,document.querySelector('#linked').naturalWidth]);
      assert.deepEqual(dimensions,[8,allowLinkedMedia?8:0]); assert.equal(external,allowLinkedMedia?1:0);
    }
  } finally { if(browser) await browser.close(); server.closeAllConnections(); await new Promise(resolve=>server.close(resolve)); }
});
