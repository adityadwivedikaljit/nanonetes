import assert from "node:assert/strict";
import { handleClientAuthoring, isClientAuthoringPath, readPublishedClient, type StudioStorage } from "./client-store.ts";

// An R2 double shared by independent handler invocations. The precondition and
// mutation happen together at put time, not when the caller originally did get.
class Bucket {
  private data = new Map<string, { bytes: Uint8Array<ArrayBuffer>; etag: string }>();
  puts: string[] = [];
  requests = 0;
  beforePut?: (key: string) => Promise<void>;
  seed(key: string, text: string) {
    this.data.set(key, {bytes: new TextEncoder().encode(text), etag: crypto.randomUUID()});
  }
  head(key: string) {
    this.requests++;
    const item = this.data.get(key);
    return Promise.resolve(item ? {size:item.bytes.length, httpEtag: `"${item.etag}"`} : null);
  }
  async get(key: string) {
    const meta = await this.head(key), item = this.data.get(key);
    return meta && item ? {...meta, body:new Blob([item.bytes]).stream()} : null;
  }
  async put(key: string, value: string, {onlyIf}: {onlyIf: Headers}) {
    await this.beforePut?.(key);
    const prev = this.data.get(key);
    assert.ok(onlyIf.has('if-match') || onlyIf.get('if-none-match') === '*');
    if (onlyIf.has('if-match') ? `"${prev?.etag}"` !== onlyIf.get('if-match') : !!prev) return null;
    this.seed(key, value); this.puts.push(key); return this.head(key);
  }
}
const projects = ['alpha', 'beta'].map(id=>({id, name:id.toUpperCase(), title:id, entry:'index.html', pages:[{path:'index.html', title:id}], source:`import/${id}`, kind:'portfolio', clientId:id, variant:'', files:3}));
const html = '<!doctype html><link rel="stylesheet" href="/css/site.css"><h1>café</h1>';
const css = 'h1 { color: green; }';
function fixture() {
  const baseline = new Bucket(), state = new Bucket();
  baseline.seed('index.json', JSON.stringify({version:1, projects}));
  for(const p of projects) {
    baseline.seed(`sites/${p.id}/index.html`,html); baseline.seed(`sites/${p.id}/css/site.css`,css);
    baseline.seed(`sites/${p.id}/picture.webp`,'pixels');
  }
  const storage = {baseline, state, hosts:new Map([['alpha.example.com','alpha'], ['beta.example.com','beta']])} satisfies StudioStorage;
  const call = (path: string, method='GET', data?:unknown) => handleClientAuthoring(new Request('https://studio.example.com'+path,{method,...(data===undefined ? {} : {headers:{'content-type':'application/json'},body:JSON.stringify(data)})}), storage).then(r=>{assert.ok(r);return r});
  const live = (host:string, path='/') => readPublishedClient(new Request('https://'+host+path), storage);
  return {baseline,state,storage,call,live};
}
const page=(id='alpha')=>`/api/client-page?id=${id}&page=index.html`;
const style='/api/client-style?id=alpha&path=css%2Fsite.css';
const publication='/api/client-publication?id=alpha';

Deno.test('directory and source retain local editor shape; untouched live host falls through', async()=>{
  const {call,live,baseline,state} = fixture();
  assert.deepEqual(await (await call('/api/client-projects')).json(),{version:1,projects});
  const doc= await (await call(page())).json();
  assert.deepEqual(doc,{html,revision:'007ad4029cf35d451843398851645da2dfddc1b99d54b01fbb31b06f8aa26b8d',id:'alpha',path:'index.html',edited:false,styles:['css/site.css'],previewBase:'https://studio.example.com/client-sites/alpha/index.html'});
  assert.equal(await live('alpha.example.com'),null);
  assert.deepEqual([...baseline.puts,...state.puts],[]);
});

type Fixture=ReturnType<typeof fixture>;
const putPage=async(f:Fixture,text:string,id='alpha')=>{
  const prior=await (await f.call(page(id))).json();return f.call(page(id),'PUT',{revision:prior.revision,html:text});
};
const putStyle=async(f:Fixture,text:string)=>{
  const prior=await (await f.call(style)).json();return f.call(style,'PUT',{revision:prior.revision,css:text});
};
const publish=async(f:Fixture,id='alpha')=>{
  const {revision,draftRevision}=await (await f.call('/api/client-publication?id='+id)).json();
  return f.call('/api/client-publish?id='+id,'POST',{revision,draftRevision});
};
const rollback=async(f:Fixture)=>{
  const {revision}=await (await f.call(publication)).json();return f.call('/api/client-rollback?id=alpha','POST',{revision});
};
// Release both independent requests only after each has reached its conditional PUT.
function collide(bucket:Bucket, suffix:string) {
  const gate=Promise.withResolvers<void>();let arrivals=0;
  bucket.beforePut=async key=>{if(!key.endsWith(suffix)||arrivals>=2)return;if(++arrivals===2)gate.resolve();await gate.promise;};
}
Deno.test('two independent saves with the same revision have one durable winner on both absent and existing draft keys',async()=>{
  const f=fixture();
  for(const suffix of ['first','next']) {
    const {revision}=await (await f.call(page())).json();collide(f.state,'/draft.json');
    const texts=['left-'+suffix,'right-'+suffix];
    const result=await Promise.all(texts.map(html=>f.call(page(),'PUT',{html,revision})));
    assert.deepEqual(result.map(r=>r.status).sort(),[200,409]);
    const winner=result.findIndex(r=>r.status===200), loser=result[1-winner]!;
    const current=await (await f.call(page())).json();assert.equal(current.html,texts[winner]);assert.equal(current.edited,true);
    assert.equal((await loser.json()).revision,current.revision);assert.equal(await f.live('alpha.example.com'),null);
  }
  assert.equal((await (await f.call(page('beta'))).json()).html,html);
  assert.deepEqual(f.baseline.puts,[]);
});
Deno.test('page and style form one frozen release; two saves after publish and after rollback never leak to live',async()=>{
  const f=fixture(),host='alpha.example.com';
  assert.equal((await putPage(f,'<h1>One</h1>')).status,200);assert.equal((await putStyle(f,'body{color:blue}')).status,200);
  assert.equal(await f.live(host),null);assert.equal((await f.call(publication)).status,200);
  const first=await (await publish(f)).json();assert.equal(first.liveUrl,'https://alpha.example.com/');
  assert.equal(await (await f.live(host))?.text(),'<h1>One</h1>');assert.equal(await (await f.live(host,'/css/site.css'))?.text(),'body{color:blue}');
  assert.equal((await putPage(f,'<h1>Two</h1>')).status,200);assert.equal((await putStyle(f,'body{color:red}')).status,200);
  assert.equal(await (await f.live(host))?.text(),'<h1>One</h1>');assert.equal(await (await f.live(host,'/css/site.css'))?.text(),'body{color:blue}');
  const second=await (await publish(f)).json();assert.notEqual(second.current,first.current);
  assert.equal(await (await f.live(host))?.text(),'<h1>Two</h1>');assert.equal((await (await f.call(publication)).json()).previous,first.current);
  const restored=await (await rollback(f)).json();assert.equal(restored.current,first.current);
  assert.equal(await (await f.live(host))?.text(),'<h1>One</h1>');assert.equal(await (await f.live(host,'/css/site.css'))?.text(),'body{color:blue}');
  assert.equal((await (await f.call(page())).json()).html,'<h1>Two</h1>');assert.equal((await putPage(f,'3')).status,200);assert.equal((await putStyle(f,'body{color:black}')).status,200);
  assert.equal(await (await f.live(host))?.text(),'<h1>One</h1>');assert.equal(await (await f.live(host,'/css/site.css'))?.text(),'body{color:blue}');
  assert.equal((await rollback(f)).status,200);assert.equal(await f.live(host),null);assert.equal((await rollback(f)).status,409);
  assert.equal((await (await f.call(page('beta'))).json()).html,html);assert.equal(await f.live('beta.example.com'),null);assert.deepEqual(f.baseline.puts,[]);
});
Deno.test('capture reviewed draft only, reject stale release tokens, fail atomically at each write boundary',async()=>{
  const f=fixture(),host='alpha.example.com'; await putPage(f,'good');await publish(f);
  const original=await (await f.call(publication)).json();
  for(const fault of ['/blobs/','/draft.json']){f.state.beforePut=key=>{if(key.includes(fault))throw Error('injected');return Promise.resolve();};
    assert.equal((await putPage(f,'candidate-'+fault)).status,503);assert.equal((await (await f.call(page())).json()).html,'good');assert.equal(await (await f.live(host))?.text(),'good');}
  delete f.state.beforePut;await putPage(f,'new');
  assert.equal((await f.call('/api/client-publish?id=alpha','POST',{revision:original.revision,draftRevision:original.draftRevision})).status,409);
  for(const fault of ['/releases/','/live.json']){f.state.beforePut=key=>{if(key.includes(fault))throw Error('private bucket note');return Promise.resolve();};
    const r=await publish(f); assert.equal(r.status,503);assert.doesNotMatch(await r.text(),/private bucket note/);
    assert.equal((await (await f.call(publication)).json()).current,original.current);assert.equal(await (await f.live(host))?.text(),'good');}
  delete f.state.beforePut;const halt=Promise.withResolvers<void>(),arrived=Promise.withResolvers<void>();
  f.state.beforePut=async key=>{if(key.includes('/releases/')){arrived.resolve();await halt.promise;}};
  const inFlight=publish(f);await arrived.promise;await putPage(f,'newer unsent edit');halt.resolve();assert.equal((await inFlight).status,200);
  assert.equal(await (await f.live(host))?.text(),'new');assert.equal((await (await f.call(page())).json()).html,'newer unsent edit');
  f.state.beforePut=key=>{if(key.endsWith('/live.json'))throw Error('unavailable');return Promise.resolve();};
  assert.equal((await rollback(f)).status,503);assert.equal(await (await f.live(host))?.text(),'new');
  delete f.state.beforePut;assert.equal((await f.call('/api/client-rollback?id=alpha','POST',{revision:original.revision})).status,409);
});
Deno.test('competing publish and rollback operations cannot overwrite a winning pointer',async()=>{
  const f=fixture();await putPage(f,'v1');await publish(f);await putPage(f,'v2');await publish(f);await putPage(f,'v3');
  collide(f.state,'/live.json');const [p,r]=await Promise.all([publish(f),rollback(f)]);
  assert.deepEqual([p.status,r.status].sort(),[200,409]);assert.equal(await (await f.live('alpha.example.com'))?.text(),p.ok?'v3':'v1');
});
Deno.test('only an admin router may call any private route, including HEAD and preview asset aliases',async()=>{
  const f=fixture();
  // The main router owns verified identity. This harness pins the dispatch contract:
  // if a new store route is not classified as private it must not handle it either.
  const behindRouter=(req:Request,verifiedAdmin:boolean)=>isClientAuthoringPath(new URL(req.url).pathname)&&!verifiedAdmin?Promise.resolve(new Response(null,{status:403})):handleClientAuthoring(req,f.storage);
  for(const [path,method] of [['/api/client-projects','POST'],[page(),'GET'],[style,'PUT'],[publication,'GET'],['/api/client-publish?id=alpha','POST'],['/api/client-rollback?id=alpha','POST'],['/client-sites','GET'],['/client-sites/alpha/index.html','GET'],['/client-sites/alpha/picture.webp','HEAD']] as const){
    const req=new Request('https://studio.example.com'+path,{method,headers:{'x-admin':'true','x-forwarded-host':'alpha.example.com'}});assert.equal((await behindRouter(req,false))?.status,403);
  }
  assert.equal(f.state.requests+f.baseline.requests,0);assert.equal(await behindRouter(new Request('https://studio.example.com/api/unrelated'),true),null);
  assert.equal((await behindRouter(new Request('https://studio.example.com'+page()),true))?.status,200);
});
Deno.test('snapshot path, file types, URL and origin validation cannot cross projects or introduce a file',async()=>{
  const f=fixture();f.baseline.seed('sites/beta/exclusive.css','body{}');f.baseline.seed('sites/alpha/not-in-pages.html','unlisted');
  for(const path of ['../beta/exclusive.css','/index.html','.hidden','x//y','x\\y','%2fsecret','a:b','x\u0000b',' x','a/..','foo?bar','a#b']){
    assert.equal((await f.call('/api/client-style?id=alpha&path='+encodeURIComponent(path))).status,400,path);
  }
  assert.equal((await f.call('/api/client-style?id=../beta&path=exclusive.css')).status,400);
  for(const path of ['/api/client-style?id=alpha&path=exclusive.css','/api/client-style?id=alpha&path=missing.css','/api/client-style?id=alpha&path=index.html','/api/client-page?id=alpha&page=not-in-pages.html','/client-sites/alpha/not-in-pages.html','/client-sites/alpha/key.pem','/api/client-page?id=absent'])assert.equal((await f.call(path)).status,404,path);
  for(const path of ['/client-sites/alpha/css%2fsite.css','/client-sites/alpha/%xx','/client-sites/alpha/%252e%252e/a.css','/api/client-page?id=alpha&id=beta','/api/client-page?id=alpha&host=beta.example.com'])assert.equal((await f.call(path)).status,400,path);
  const cross=await handleClientAuthoring(new Request('https://studio.example.com'+page(),{method:'PUT',headers:{Origin:'https://evil.example.com','content-type':'application/json'},body:'{}'}),f.storage);assert.equal(cross?.status,403);
  const {revision}=await (await f.call(page())).json();
  for(const data of [{html:42,revision},{html:'a',revision:'no'},{html:'\ud800',revision},{html:'p',revision,host:'owned.example.com'}])assert.equal((await f.call(page(),'PUT',data)).status,400);
  assert.equal((await f.call(page(),'POST',{})).status,405);assert.equal((await f.call('/api/client-projects','DELETE')).status,405);assert.deepEqual(f.state.puts,[]);
});
Deno.test('preview is private, opaque-origin sandboxed and response-only; published original hostname cannot be overridden',async()=>{
  const f=fixture();await putPage(f,'<h1>private draft</h1><img src="/picture.webp">');
  const preview=await f.call('/client-sites/alpha/');assert.match(preview.headers.get('content-security-policy')!,/sandbox allow-scripts;/);assert.doesNotMatch(preview.headers.get('content-security-policy')!,/allow-same-origin/);
  assert.equal(preview.headers.get('cache-control'),'private, no-store');assert.match(await preview.text(),/src="\/client-sites\/alpha\/picture.webp"/);
  assert.doesNotMatch((await (await f.call(page())).json()).html,/studio-local-visitor/);
  const image=await f.call('/client-sites/alpha/picture.webp');assert.equal(image.headers.get('content-type'),'image/webp');assert.equal(await image.text(),'pixels');assert.equal(await (await f.call('/client-sites/alpha/picture.webp','HEAD')).text(),'');
  await publish(f);const spoof={Host:'alpha.example.com','X-Forwarded-Host':'alpha.example.com'};
  for(const actual of ['https://studio.example.com/','https://unknown.example.com/?host=alpha.example.com&id=alpha','https://alpha.example.com:1234/','https://nanonetes.com/site/alpha/','https://nanonetes.com/site/_studio/alpha/']) assert.equal(await readPublishedClient(new Request(actual,{headers:spoof}),f.storage),null,actual);
  assert.equal(await (await f.live('alpha.example.com','/?id=beta&host=beta.example.com'))?.text(),'<h1>private draft</h1><img src="/picture.webp">');
  const head=await readPublishedClient(new Request('https://alpha.example.com/',{method:'HEAD'}),f.storage);assert.equal(head?.status,200);assert.equal(await head?.text(),'');
});
Deno.test('blank registration is atomic, named, editable and not publicly routable before a separate publish',async()=>{
  const f=fixture(),create=(data:unknown)=>f.call('/api/client-projects','POST',data);
  collide(f.state,'created.json');const rr=await Promise.all([create({name:'New & Co',slug:'new-co'}),create({name:'New & Co',slug:'new-co'})]);assert.deepEqual(rr.map(r=>r.status).sort(),[201,409]);
  const {project}=await rr.find(r=>r.ok)!.json();assert.equal(project.name,'New & Co');assert.equal(project.id,'new-co');assert.equal(project.entry,'index.html');
  const listing=await (await f.call('/api/client-projects')).json();assert.deepEqual(listing.projects.at(-1),project);
  for(const data of [{name:'New & CO',slug:'other'},{name:'Other',slug:'new-co'},{name:'Alpha',slug:'first'},{name:'Other',slug:'beta'}])assert.equal((await create(data)).status,409);
  for(const slug of ['api','studio','sitemap','mindlink','admin','../alpha','_studio','a.b','α','xn--a'])assert.equal((await create({name:'Other',slug})).status,400);
  const src=await (await f.call(page('new-co'))).json();assert.match(src.html,/<h1>New &amp; Co<\/h1>/);assert.deepEqual(src.styles,['style.css']);assert.equal(src.edited,false);
  const dest='/site/_studio/new-co/';assert.equal(await f.live('nanonetes.com',dest),null);assert.equal((await putPage(f,'<h1>Final</h1>','new-co')).status,200);assert.equal(await f.live('nanonetes.com',dest),null);
  const pub=await publish(f,'new-co');assert.equal(pub.status,200);assert.equal((await pub.json()).liveUrl,'https://nanonetes.com'+dest);
  const live=await f.live('nanonetes.com',dest);assert.equal(live?.status,200);assert.equal(await live?.text(),'<h1>Final</h1>');assert.match(live?.headers.get('content-security-policy')??'',/sandbox/);
  assert.equal(await f.live('new-co.nanonetes.com'),null);assert.equal(await f.live('nanonetes.com','/site/new-co/'),null);
  assert.deepEqual(f.baseline.puts,[]);
});
Deno.test('original apex mount publishes only cited immutable media and rolls back to Pages', async()=>{
  const f=fixture(),media=new Bucket(),s:StudioStorage={...f.storage,hosts:new Map(),mounts:new Map([['/clients/alpha/','alpha']]),canon:media};
  const call=async(path:string,method='GET',data?:unknown)=>{const r=await handleClientAuthoring(new Request('https://studio.example.com'+path,{method,...(data===undefined?{}:{headers:{'content-type':'application/json'},body:JSON.stringify(data)})}),s);assert.ok(r);return r;};
  const files=[];for(let i=0;i<5;i++){const text='test bytes '+i;const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)));const name=Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('')+'.png';media.seed(name,text);files.push(name);}
  const src=await(await call(page())).json();const next=files.map(x=>`<img src="/studio/canon-data/assets/${x}">`).join('');await call(page(),'PUT',{revision:src.revision,html:next});
  const info=await(await call(publication)).json();assert.equal(info.liveUrl,'https://nanonetes.com/clients/alpha/');assert.equal(info.mediaCount,5);
  const approval={draftRevision:info.draftRevision,revision:info.revision};assert.equal((await call('/api/client-publish?id=alpha','POST',approval)).status,409);
  const prepare=()=>call('/api/client-prepare?id=alpha','POST',{draftRevision:info.draftRevision});assert.equal((await(await prepare()).json()).done,false);assert.equal((await(await prepare()).json()).done,true);
  const receipt=await(await call('/api/client-publish?id=alpha','POST',approval)).json();assert.equal(receipt.ok,true);
  const live=(path:string)=>readPublishedClient(new Request('https://nanonetes.com/clients/alpha/'+path),s);
  assert.equal(await(await live(''))?.text(),next.replaceAll('/studio/canon-data/assets/','/clients/alpha/_studio-media/'));
  assert.equal(await(await live('_studio-media/'+files[0]))?.text(),'test bytes 0');assert.equal((await live('_studio-media/'+'a'.repeat(64)+'.png'))?.status,404);
  await call('/api/client-rollback?id=alpha','POST',{revision:receipt.revision});assert.equal(await live(''),null);
});
Deno.test('unmapped imported sites are not publishable without a trusted public path grant',async()=>{
  const f=fixture();f.storage.hosts.delete('alpha.example.com');assert.equal((await (await f.call(publication)).json()).liveUrl,null);
  assert.equal((await publish(f)).status,409);assert.deepEqual(f.state.puts,[]);
  const grant:StudioStorage={...f.storage,pathIds:new Set(['alpha'])};
  const pub=await handleClientAuthoring(new Request('https://studio.example.com/api/client-publish?id=alpha',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({revision:'baseline',draftRevision:'baseline'})}),grant);assert.equal(pub?.status,200);
  const dest=new Request('https://nanonetes.com/site/_studio/alpha/');assert.equal((await readPublishedClient(dest,grant))?.status,200);assert.equal(await readPublishedClient(dest,f.storage),null);
});
Deno.test('enforce actual streamed request/source byte caps; reject bad UTF-8 and oversized metadata',async()=>{
  const f=fixture(),{revision}=await (await f.call(page())).json();
  const req=(raw:BodyInit,headers?:Record<string,string>)=>handleClientAuthoring(new Request('https://studio.example.com'+page(),{method:'PUT',headers:{'content-type':'application/json',...headers},body:raw}),f.storage);
  assert.equal((await req(new Uint8Array([0xff])))?.status,400);assert.equal((await req('{}',{'content-type':'application/jsonish'}))?.status,415);
  assert.equal((await req('{}',{'content-length':String(7*1024**2)}))?.status,413);
  const stream=new ReadableStream({start(ctl){ctl.enqueue(new Uint8Array(4*1024**2));ctl.enqueue(new Uint8Array(3*1024**2));ctl.close();}});
  assert.equal((await req(stream))?.status,413);
  assert.equal((await f.call(page(),'PUT',{html:'é'.repeat(1024**2+1),revision})).status,413);assert.deepEqual(f.state.puts,[]);
  f.baseline.seed('sites/alpha/index.html','x'.repeat(32*1024**2+1));assert.equal((await f.call(page())).status,413);
  f.baseline.seed('index.json','{');assert.equal((await f.call('/api/client-projects')).status,503);
});
