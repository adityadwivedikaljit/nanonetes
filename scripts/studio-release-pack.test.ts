import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { citizenManifest, templatesHandler } from '../shared/webnetes/studio/handlers.ts';
import { checkConfig, LOGIN, pack, PRIVATE } from './studio-release-pack.ts';

const hash=(b:Uint8Array|string)=>createHash('sha256').update(b).digest('hex');
const encoder=new TextEncoder();
const config={name:'studio-staging',main:'worker.ts',assets:{directory:'../../.studio-release/assets',binding:'ASSETS',run_worker_first:true,html_handling:'none',not_found_handling:'none'}};
const baseline='.studio-local/client-library';
const id='portfolio-sample', source='nanonetes/public/clients/sample';
function setup(test:(t:ReturnType<typeof fixture>)=>void){const tmp=Deno.makeTempDirSync();try{test(fixture(tmp));}finally{Deno.removeSync(tmp,{recursive:true});}}
function fixture(dir:string){
  const root=join(dir,'repo'), out=join(dir,'staged');
  function write(rel:string,data:string|Uint8Array){const f=join(root,rel);Deno.mkdirSync(dirname(f),{recursive:true});Deno.writeFileSync(f,typeof data==='string'?encoder.encode(data):data);}
  const json=(rel:string,v:unknown)=>write(rel,JSON.stringify(v));
  write('workers/studio/wrangler.jsonc',JSON.stringify(config));
  write('public/studio/index.html','<script src="/studio/js/editor.js"></script>');
  for(const key of [...LOGIN,'/studio/projects.html','/studio/client-edit.html','/studio/private-visitor.html','/studio/js/session.js','/studio/js/client-api.js','/studio/js/client-release.js','/studio/js/engine.js','/studio/js/editor.js','/studio/js/private-preview.js','/studio/js/private-visitor.js'])write('public'+key,key.endsWith('.html')?'<p>Entry</p>':'/* release */');
  json('public/studio/ig-profiles.json',[]);json('public/assets/studio/citizens.json',citizenManifest());json('public/assets/studio/templates.json',templatesHandler());
  const media=new Uint8Array([0,12,255]), asset='assets/'+hash(media)+'.png';
  const packBody=JSON.stringify({button:{html:'<img src="/studio/canon-data/'+asset+'">',css:'',js:'',assets:[asset],missing:[]}}), shard='packs/'+hash(packBody)+'.json';
  const index=JSON.stringify({version:1,items:[{id:'button',category:'Actions',pack:shard}],categories:[{name:'Actions',count:1}]}),notices=JSON.stringify({assets:{[asset]:['original/photo.png']}});
  const catalogue='public/studio/canon-data/';write(catalogue+asset,media);write(catalogue+shard,packBody);write(catalogue+'index.json',index);write(catalogue+'notices.json',notices);
  const sizes=[media.byteLength,...[packBody,index,notices].map(s=>encoder.encode(s).length)];
  json('canon-snapshot/browser-verification.json',{indexSha256:hash(index),entries:1,passes:1,failures:[],verifiedAssetHashes:1});
  json('canon-snapshot/build.json',{items:1,packCount:1,assets:1,public:{files:4,bytes:sizes.reduce((a,b)=>a+b),maxFileBytes:Math.max(...sizes)}});
  write(catalogue+'packs/'+hash('old')+'.json','old');write(catalogue+'assets/'+hash('old')+'.png','old');
  write('public/studio/js/unused.js','never ship');write('public/index.html','brand');write('public/assets/brand/auth.js','legacy');
  const html='<img src="art/a.jpg"><style>p { background: url(instagram/reel.jpg) }</style>', paths=['index.html','art/a.jpg','instagram/reel.jpg'];
  const ledger:Record<string,string>={};for(const [i,rel] of paths.entries()){const b=[html,'admitted photo','internal media'][i]!;ledger[source+'/'+rel]=hash(b);write(baseline+'/sites/'+id+'/'+rel,b);}
  write('public/clients/sample/index.html',html);write('aside-sites/public/sample/index.html',html);
  write(baseline+'/sites/'+id+'/overrides.css','not admitted');write(baseline+'/sites/'+id+'/extra.jpg','not admitted');write('.studio-local/client-edits/'+id+'/index.html','mutable edit');
  const row={id,clientId:id,name:'Sample',title:'Sample',variant:'',entry:'index.html',pages:[{path:'index.html',title:'Sample'}],kind:'portfolio',source,files:3};
  json(baseline+'/index.json',{version:1,projects:[row]});json(baseline+'/source-files.json',ledger);json(baseline+'/import-summary.json',{sourceFiles:3,copiedFiles:3,missing:[]});
  const aside=[{slug:'sample',sub:'known'}];json('roster/sites.json',{apex:'nanonetes.com',therapists:[]});json('aside/aside-subs.json',{apex:'nanonetes.com',sites:aside});
  const router=(sites:unknown)=>'const APEX = "nanonetes.com";\nconst SITES = '+JSON.stringify(sites)+';';write('roster/site-map.js',router({}));write('aside-sites/public/_worker.js',router({known:'sample'}));
  write('public/sitemap.xml','<urlset><url><loc>https://nanonetes.com/clients/sample/</loc></url></urlset>');
  function staged(path:string){return Deno.readTextFileSync(join(out,'assets',path));}
  return {root,out,dir,write,json,asset,shard,ledger,row,staged};
}
Deno.test('fresh immutable package is repeatable and only reachable, admitted bytes are staged',()=>setup(t=>{
  const first=pack(t.root,t.out), second=pack(t.root,join(t.dir,'again'));assert.equal(first.version,second.version);assert.equal(hash(Deno.readFileSync(first.manifest)),first.version);
  const m=JSON.parse(Deno.readTextFileSync(first.manifest));assert.equal(m.files.length,first.files);assert.equal(m.files.reduce((n:number,f:{bytes:number})=>n+f.bytes,0),first.bytes);
  for(const f of m.files)assert.equal(hash(Deno.readFileSync(join(t.out,'assets',f.path))),f.sha256);
  assert.deepEqual(m.files.filter((x:{access:string})=>x.access==='login').map((x:{path:string})=>x.path).sort(),[...LOGIN].sort());assert.ok(m.files.every((f:{path:string})=>!f.path.includes('instagram/')&&!f.path.includes('extra.jpg')&&!f.path.includes('unused.js')&&!f.path.includes(hash('old'))&&!f.path.includes('overrides')&&!f.path.includes('auth.js')&&f.path!=='/index.html'));
  assert.deepEqual(JSON.parse(t.staged(PRIVATE+'/hosts.json')),{'known.nanonetes.com':id});assert.deepEqual(JSON.parse(t.staged(PRIVATE+'/paths.json')),{'/clients/sample/':id});
  const index=JSON.parse(t.staged(PRIVATE+'/index.json'));assert.match(index.baselineVersion,/^[a-f0-9]{64}$/);assert.equal(index.projects[0].publicBase,'https://known.nanonetes.com/');assert.deepEqual(index.projects[0].blockedMedia,['instagram/reel.jpg']);assert.deepEqual(index.projects[0].assetPaths,['art/a.jpg','index.html']);assert.equal(t.staged(PRIVATE+'/sites/'+id+'/art/a.jpg'),'admitted photo');assert.equal(first.catalogue.packs,1);
  assert.equal(Deno.statSync(t.out).mode!&0o777,0o700);assert.equal(Deno.statSync(first.manifest).mode!&0o777,0o400);assert.throws(()=>pack(t.root,t.out),Deno.errors.AlreadyExists);assert.equal(hash(Deno.readFileSync(first.manifest)),first.version);
}));
Deno.test('a mismatched apex variant is not live there; route changes change the baseline pin',()=>setup(t=>{
  const v=pack(t.root,t.out); const before=JSON.parse(t.staged(PRIVATE+'/index.json')).baselineVersion;
  t.write('public/clients/sample/index.html','a different version');t.write('aside-sites/public/sample/index.html','not the snapshot');const next=pack(t.root,join(t.dir,'again'));assert.notEqual(v.version,next.version);assert.deepEqual(next.library.unmatchedApexMounts,['/clients/sample/']);
  const read=(path:string)=>JSON.parse(Deno.readTextFileSync(join(next.assets,PRIVATE,path)));
  assert.deepEqual(read('hosts.json'),{});assert.deepEqual(read('paths.json'),{});assert.equal(read('index.json').projects[0].publicBase,null);assert.notEqual(read('index.json').baselineVersion,before);
}));
Deno.test('reject unverified catalogue, omitted sites, missing local media, altered snapshots and noncanonical inputs',()=>{
  for(const [msg,fn] of [
    ['checksum corruption',(t:ReturnType<typeof fixture>)=>t.write('public/studio/canon-data/'+t.asset,'wrong')],
    ['missing active shard',(t:ReturnType<typeof fixture>)=>Deno.removeSync(join(t.root,'public/studio/canon-data',t.shard))],
    ['stale native boot',(t:ReturnType<typeof fixture>)=>t.json('public/assets/studio/templates.json',[])],
    ['stale browser proof',(t:ReturnType<typeof fixture>)=>t.json('canon-snapshot/browser-verification.json',{})],
    ['unknown render dependency',(t:ReturnType<typeof fixture>)=>t.write('public/studio/projects.html','<img src="/brand.bmp">')],
    ['missing site',(t:ReturnType<typeof fixture>)=>t.write('public/sitemap.xml','<loc>https://nanonetes.com/clients/missing/</loc>')],
    ['source ledger disagreement',(t:ReturnType<typeof fixture>)=>t.write(baseline+'/sites/'+id+'/index.html','changed')],
    ['missing snapshotted media',(t:ReturnType<typeof fixture>)=>Deno.removeSync(join(t.root,baseline,'sites',id,'art/a.jpg'))],
    ['symlink instead of photo',(t:ReturnType<typeof fixture>)=>{const path=join(t.root,baseline,'sites',id,'art/a.jpg');Deno.removeSync(path);Deno.symlinkSync(join(t.root,'public/index.html'),path);}],
    ['index traversal',(t:ReturnType<typeof fixture>)=>t.json(baseline+'/index.json',{version:1,projects:[{...t.row,pages:[{path:'../bad.html',title:'Invalid'}]}]})],
    ['forbidden research path',(t:ReturnType<typeof fixture>)=>t.json(baseline+'/index.json',{version:1,projects:[{...t.row,pages:[{path:'research/a.html',title:'Invalid'}]}]})],
    ['worker map mismatch',(t:ReturnType<typeof fixture>)=>t.write('aside-sites/public/_worker.js','const APEX = "nanonetes.com";const SITES = {"wrong":"sample"};')],
  ] as const)setup(t=>{fn(t);assert.throws(()=>pack(t.root,t.out),Error,msg);assert.throws(()=>Deno.statSync(t.out),Deno.errors.NotFound);});
});
Deno.test('only an unconditional worker-first configuration pointing at the isolated asset root is accepted',()=>{
  const root='/some/root';checkConfig(root,'// stage\n'+JSON.stringify(config).replace('"main"','/* only */"main"').replace(/}$/,',}'));
  for(const value of [false,[],['/*'],null])assert.throws(()=>checkConfig(root,JSON.stringify({...config,assets:{...config.assets,run_worker_first:value}})));
  for(const a of [{directory:'../../public'},{binding:'STATIC'},{html_handling:'auto-trailing-slash'},{not_found_handling:'single-page-application'}])assert.throws(()=>checkConfig(root,JSON.stringify({...config,assets:{...config.assets,...a}})));
  assert.throws(()=>checkConfig(root,JSON.stringify({...config,main:'../edge/worker.ts'})));assert.throws(()=>checkConfig(root,JSON.stringify({...config,env:{production:{assets:{...config.assets,run_worker_first:false}}}})));
});
