// Run against the exact Wrangler dry-run bundle. Only this emulator supplies a
// synthetic Google key; the deployed Worker has no test key, bypass or test URL.
import assert from 'node:assert/strict';
import {generateKeyPairSync,sign,randomUUID,createHash} from 'node:crypto';
import {readFile,stat,mkdtemp,writeFile} from 'node:fs/promises';
import {join,resolve,extname} from 'node:path';
import {tmpdir} from 'node:os';
import {createRequire} from 'node:module';
const [bundle,assets,wranglerPackage]=process.argv.slice(2);
if(!bundle||!assets||!wranglerPackage)throw Error('Pass the bundled Worker, staged asset directory, and installed wrangler/package.json');
const require=createRequire(resolve(wranglerPackage));const {Miniflare}=require('miniflare');
const kp=generateKeyPairSync('rsa',{modulusLength:2048});const kid=randomUUID();const jwk={...kp.publicKey.export({format:'jwk'}),alg:'RS256',kid};
function token(admin){const now=Math.floor(Date.now()/1000);const seg=v=>Buffer.from(JSON.stringify(v)).toString('base64url');const payload=seg({alg:'RS256',kid})+'.'+seg({iss:'https://securetoken.google.com/nanonetes',aud:'nanonetes',sub:'disposable-workerd-user',iat:now,exp:now+300,auth_time:now,admin});return payload+'.'+sign('RSA-SHA256',Buffer.from(payload),kp.privateKey).toString('base64url');}
const root='https://studio.nanonetes.com';let session='';const checks=[];
const workerOptions={name:'studio-runtime-test',modules:true,scriptPath:resolve(bundle),compatibilityDate:'2026-11-30',durableObjects:{STUDIO_STATE:{className:'StudioState',useSQLite:true}},
 serviceBindings:{ASSETS:async r=>{const path=resolve(assets,'.'+decodeURIComponent(new URL(r.url).pathname));if(!path.startsWith(resolve(assets)+'/'))return new Response(null,{status:404});try{const size=(await stat(path)).size;return new Response(r.method==='HEAD'?null:await readFile(path),{headers:{'content-length':String(size),'etag':'"immutable"','content-type':({' .html':'text/html','.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'})[extname(path)]||'application/octet-stream'}});}catch{return new Response(null,{status:404});}}},
 outboundService:async r=>new URL(r.url).hostname==='www.googleapis.com'?Response.json({keys:[jwk]},{headers:{'cache-control':'public,max-age=3600'}}):new Response('unchanged Pages origin',{headers:{'x-studio-origin':'legacy'}})};
const opts=require('miniflare').convertV4MiniflareOptions(workerOptions);const mf=new Miniflare({...opts,cf:false,enableDevRegistry:false,logRequests:false});
const call=(path,method='GET',data,headers={})=>mf.dispatchFetch(new URL(path,root),{method,headers:{...(session?{Cookie:session}:{}),...(method==='GET'||method==='HEAD'?{}:{Origin:root}),...(data===undefined?{}:{'Content-Type':'application/json'}),...headers},...(data===undefined?{}:{body: typeof data==='string'?data:JSON.stringify(data)}),redirect:'manual'});
async function ok(r,status=200){assert.equal(r.status,status,`${r.url}: ${r.status===status?'':(await r.clone().text()).slice(0,220)}`);return r;}
const json=async(path,method,data,headers)=> (await ok(await call(path,method,data,headers))).json();
try{
 await mf.ready;
 const input=JSON.parse(await readFile(join(assets,'studio/canon-data/index.json')));const sample=input.items.find(x=>x.name==='Accordion 05')||input.items[0];const pack='/studio/canon-data/'+sample.pack;
 for(const path of ['/','/api/client-projects','/studio/projects.html','/studio/client-edit','/studio/canon-data/index.json',pack,'/client-sites/portfolio-bombay-bake-house/index.html','/api/client-publish?id=x'])await ok(await call(path),401);
 await ok(await call('/__studio-private/client-library/index.json'),404);await ok(await call('/studio/login.html'));const old=await ok(await call('https://nanonetes.com/studio/'),308);assert.equal(old.headers.get('location'),root+'/');
 await ok(await call('/api/studio/session','POST',undefined,{Authorization:'Bearer '+token(false)}),403);
 const login=await ok(await call('/api/studio/session','POST',undefined,{Authorization:'Bearer '+token(true)}),200);const cookie=login.headers.get('set-cookie');assert.match(cookie,/HttpOnly/);session=cookie.split(';')[0];checks.push('anonymous guard, private assets, single host, non-admin refusal, signed admin login');
 assert.match(await (await ok(await call('/'))).text(),/studio-mode" content="production/);await ok(await call(pack));
 const projects=(await json('/api/client-projects')).projects;assert.ok(projects.length>=163);const known=projects.find(p=>p.id==='portfolio-bombay-bake-house');assert.ok(known.assetPaths.length);const p=await json('/api/client-page?id='+known.id);assert.ok(p.html.includes('Bombay'));
 await ok(await call('/api/client-projects','POST',{name:'Denied origin',slug:'not-created'},{Origin:'https://unrelated.example'}),403);
 const id='verification-'+randomUUID().slice(0,8);const created=await ok(await call('/api/client-projects','POST',{name:'Verification draft',slug:id}),201);assert.equal((await created.json()).project.id,id);
 const page='/api/client-page?id='+id;const initial=await json(page);const put=(text,revision)=>call(page,'PUT',{html:text,revision});
 const win=await Promise.all([put('<h1>version A</h1>',initial.revision),put('<h1>version B</h1>',initial.revision)]);assert.deepEqual(win.map(r=>r.status).sort(),[200,409]);
 const base=await json(page);const large='<!doctype html><h1>Saved content</h1><!--'+'Ж'.repeat(1_250_000)+'-->';
 const raw=await ok(await call(page,'PUT',large,{'Content-Type':'text/html','If-Match':'"'+base.revision+'"'}));const saved=await raw.json();assert.equal(saved.revision,createHash('sha256').update(large).digest('hex'));assert.equal((await json(page)).html,large);checks.push('real SQLite create, concurrent CAS, multi-row UTF-8 save and reload');
 const release='/api/client-publication?id='+id, dest='https://nanonetes.com/site/_studio/'+id+'/';
 assert.equal(await (await call(dest)).text(),'unchanged Pages origin');let state=await json(release);assert.equal(state.liveUrl,dest);
 await json('/api/client-publish?id='+id,'POST',{revision:state.revision,draftRevision:state.draftRevision});assert.equal(await (await ok(await call(dest))).text(),large);
 await ok(await put('<h1>second</h1>',saved.revision));assert.equal(await (await ok(await call(dest))).text(),large);state=await json(release);await json('/api/client-publish?id='+id,'POST',{revision:state.revision,draftRevision:state.draftRevision});
 assert.equal(await (await ok(await call(dest))).text(),'<h1>second</h1>');state=await json(release);await json('/api/client-rollback?id='+id,'POST',{revision:state.revision});assert.equal(await(await ok(await call(dest))).text(),large);
 state=await json(release);await json('/api/client-rollback?id='+id,'POST',{revision:state.revision});assert.equal(await(await call(dest)).text(),'unchanged Pages origin');checks.push('budgets, explicit publish, stable live copy after save, rollback and origin restoration');
 const releaseInfo=await json('/api/client-publication?id='+known.id);assert.ok(releaseInfo.liveUrl);assert.equal(await(await call(releaseInfo.liveUrl)).text(),'unchanged Pages origin');
 await ok(await call('/api/studio/session','DELETE'),204);await ok(await call('/api/client-projects'),401);checks.push('no client auto-publication; signout revokes cookie');
 console.log(JSON.stringify({passed:checks,projects:projects.length,catalogue:input.items.length},null,2));
}finally{await mf.dispose();}
