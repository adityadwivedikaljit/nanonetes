// The router MUST verify an admin before calling handleClientAuthoring, including
// preview assets. Only readPublishedClient is a public interface. Both operate on
// private bindings; neither trusts an address, project, or storage key in a header.
import { visitorCSS, visitorHTML } from "../../../scripts/studio-client-visitor.ts";

interface Meta { size: number; httpEtag: string }
interface ObjectBody extends Meta { body: ReadableStream<Uint8Array> }
export interface StudioBaselineBucket {
  get(key: string): Promise<ObjectBody | null>;
  head(key: string): Promise<Meta | null>;
}
export interface StudioStateBucket extends StudioBaselineBucket {
  put(key: string, value: string, options: {onlyIf: Headers}): Promise<Meta | null>;
}
export interface StudioStorage {
  /** Member sites may publish only at an explicitly provisioned tenant host. */
  memberOnly?: boolean;
  /** Immutable for this deployment's lifetime, including historical releases. */
  baseline: StudioBaselineBucket;
  state: StudioStateBucket;
  /** Trusted deployment catalog; never derived from request headers, JSON or query. */
  hosts: ReadonlyMap<string, string>;
  /** Optional explicit permission for an imported site to use the reserved apex path. */
  pathIds?: ReadonlySet<string>;
  /** Exact verified original path mounts on nanonetes.com; never synthesized from a slug. */
  mounts?: ReadonlyMap<string,string>;
  /** Immutable content-addressed passive media, keyed by bare filename. */
  canon?: StudioBaselineBucket;
  /** SHA-256 of the immutable imported bundle; a different bundle fails closed. */
  baselineVersion?: string;
}
interface Page { path: string; title: string }
interface Project { id: string; name: string; title: string; entry: string; pages: Page[]; kind?: string; source?: string; clientId?: string; variant?: string; files?: number; assetPaths?:string[]; assets?:{path:string;bytes:number;sha256:string}[]; blockedMedia?:string[];publicBase?:string|null }
interface Site { project: Project; blank: boolean }
interface Draft { revision: string; files: Record<string, string>; media:Record<string,string[]> }
interface Release { parent: string | null; draft: Draft; baselineVersion:string|null }
interface Live { revision: string; current: string | null }
type Row = Record<string, unknown>;
const KIB=1024, MIB=KIB*KIB;
const LIMIT={index:4*MIB, created:256*KIB, metadata:256*KIB, source:32*MIB, jsonSource:2*MIB, json:6*MIB, asset:100*MIB, sites:4096, createdSites:1024, pages:256, edits:256, styles:24, media:96, passive:2*MIB};
const CANON='/studio/canon-data/assets/', MEDIA='_studio-media/';
const mediaPattern=/^[a-f0-9]{64}\.(?:avif|webp|jpe?g|png|gif|svg|woff2?|ttf|otf|mp3|wav|mp4|webm)$/;
const mediaName=(s:unknown):s is string=>typeof s==='string'&&mediaPattern.test(s);
function mediaRefs(text:string){const found=new Set<string>();let pos=0;
  while((pos=text.indexOf(CANON,pos))!==-1){pos+=CANON.length;const name=/^[a-f0-9]{64}\.[a-z0-9]{1,5}(?![a-z0-9._/%-])/i.exec(text.slice(pos,pos+90))?.[0];
    if(name){if(!mediaName(name))reject(422,'Unsupported packaged media reference.');found.add(name);if(found.size>LIMIT.media)reject(413,'Too many packaged media assets.');}
    else if(/^[a-zA-Z0-9.%/_-]/.test(text.charAt(pos)))reject(422,'Invalid packaged media reference.');
  }return [...found];}
const isMount=(p:string)=>/^\/(?:clients|therapists)\/[a-z0-9]+(?:[-_][a-z0-9]+)*\/$/.test(p) && p.length<=160;
const SEED='baseline', CREATED='v1/created.json', APEX='nanonetes.com', MOUNT='/site/_studio/';
const routes=new Set(['/api/client-projects','/api/client-page','/api/client-style','/api/client-publication','/api/client-prepare','/api/client-publish','/api/client-rollback']);
export const isClientAuthoringPath=(path:string)=>routes.has(path)||path==='/client-sites'||path.startsWith('/client-sites/');
const reserved=new Set('www admin administrator api app auth assets cdn crm dashboard dev mail mindlink nanonetes root site sitemap static studio support webnetes staging preview localhost account login logout register settings system media ftp smtp imap pop webmail status docs help test demo new'.split(' '));
const MIME:Readonly<Record<string,string>>={html:'text/html; charset=utf-8',htm:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',mjs:'text/javascript; charset=utf-8',json:'application/json',webmanifest:'application/manifest+json',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',avif:'image/avif',webp:'image/webp',gif:'image/gif',svg:'image/svg+xml',ico:'image/x-icon',woff2:'font/woff2',woff:'font/woff',ttf:'font/ttf',otf:'font/otf',mp4:'video/mp4',webm:'video/webm',mp3:'audio/mpeg',wav:'audio/wav',pdf:'application/pdf',vtt:'text/vtt'};
const encoder=new TextEncoder();
const isRow=(v:unknown):v is Row=>v!==null && typeof v==='object' && !Array.isArray(v);
const isId=(v:unknown):v is string=>typeof v==='string' && /^[a-z0-9][a-z0-9_-]{0,79}$/.test(v);
const isSlug=(v:unknown):v is string=>typeof v==='string' && v.length<=63 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v);
const isText=(v:unknown,max:number):v is string=>typeof v==='string' && v.length<=max && !/[\p{Cc}\p{Cs}]/u.test(v);
const isPath=(v:unknown):v is string=>isText(v,500) && encoder.encode(v).length<=700 && !/[\\:%?#]/.test(v) && v.split('/').every(s=>s.length>0&&!s.startsWith('.')&&s===s.trim());
const ext=(path:string)=>/\.([\w]+)$/.exec(path)?.[1]?.toLowerCase()??'';
const isHtml=(path:string)=>['html','htm'].includes(ext(path));
const isSha=(v:unknown):v is string=>typeof v==='string' && /^[0-9a-f]{64}$/.test(v);
const isVersion=(v:unknown):v is string=>typeof v==='string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
const isRevision=(v:unknown):v is string=>v===SEED||isVersion(v);
const prefix=(id:string)=>`v1/projects/${id}/`;
const baseKey=(id:string,path:string)=>`sites/${id}/${path}`;
const blankStyle=':root { font-family: system-ui, sans-serif; }\n';
const escapeHTML=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;', '"':'&quot;',"'":'&#39;'}[c]!));
function blankSource(site:Site,path:string) {
  if (!site.blank) return null;
  if (path==='style.css') return blankStyle;
  const name=escapeHTML(site.project.name);
  return path==='index.html'?`<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${name}</title><link rel="stylesheet" href="style.css"></head><body><main><h1>${name}</h1></main></body></html>\n`:null;
}
function blankProject(id:string,name:string):Project {return {id,name,title:name,entry:'index.html',pages:[{path:'index.html',title:name}],kind:'blank',clientId:id,variant:'',files:2,assetPaths:['index.html','style.css']};}
class Problem extends Error {constructor(readonly status:number, message:string, readonly extra:Row={}){super(message);}}
function reject(status:number,message:string,extra?:Row):never {throw new Problem(status,message,extra);}
function corrupt():never {throw new Error('Invalid private storage record');}
const json=(value:unknown,status=200)=>Response.json(value,{status,headers:{'cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'}});
const errorResponse=(e:unknown)=>e instanceof Problem?json({error:e.message,...e.extra},e.status):json({error:'Client storage unavailable.'},503);
function allowed(req:Request,methods:string[]) {return methods.includes(req.method)?null:new Response(null,{status:405,headers:{Allow:methods.join(', '),'cache-control':'no-store'}});}
function keys(o:Row,allow:string[]) {if(Object.keys(o).some(k=>!allow.includes(k))) reject(400,'Unexpected request field.');}
function queries(u:URL,allow:string[]) {for(const key of u.searchParams.keys()) if(!allow.includes(key)||u.searchParams.getAll(key).length!==1) reject(400,'Invalid query parameters.');}
const hex=(buf:ArrayBuffer)=>Array.from(new Uint8Array(buf),v=>v.toString(16).padStart(2,'0')).join('');
function* chunks(text:string){for(let i=0;i<text.length;){let end=Math.min(text.length,i+32768);if(end<text.length&&/[\uD800-\uDBFF]/.test(text.charAt(end-1)))end--;yield text.slice(i,end);i=end;}}
async function digest(text:string) {
  const DS=(crypto as Crypto & {DigestStream?:new (algorithm:string)=>WritableStream<Uint8Array>&{digest:Promise<ArrayBuffer>}}).DigestStream;
  if(!DS||text.length<256*KIB)return hex(await crypto.subtle.digest('SHA-256',encoder.encode(text)));
  const stream=new DS('SHA-256'),wire=stream.getWriter();for(const chunk of chunks(text))await wire.write(encoder.encode(chunk));await wire.close();return hex(await stream.digest);
}
// JSON remains API-compatible, but large source strings are escaped and emitted
// a chunk at a time instead of allocating a second full document in the isolate.
function sourceJSON(meta:Row,key:string,text:string){function* encoded(){yield JSON.stringify(meta).slice(0,-1)+',"'+key+'":"';for(const part of chunks(text))yield JSON.stringify(part).slice(1,-1);yield '"}';}
  const it=encoded();const stream=new ReadableStream<Uint8Array>({pull(ctl){const r=it.next();if(r.done)ctl.close();else ctl.enqueue(encoder.encode(r.value));}});
  return new Response(stream,{headers:{'content-type':'application/json','cache-control':'private, no-store','x-content-type-options':'nosniff'}});
}
function sizeCheck(size:number,max:number) {if(!Number.isSafeInteger(size)||size<0) corrupt(); if(size>max) reject(413,'File exceeds the size limit.');}
async function bytesStream(body:ReadableStream<Uint8Array>, max:number, hint=0) {
  const reader=body.getReader();let bytes=new Uint8Array(Math.min(max,Math.max(1024,hint))),length=0;
  try {for(;;){const {value,done}=await reader.read();if(done)break;
    const n=length+value.length;if(n>max){await reader.cancel();reject(413,'Body exceeds the size limit.');}
    if(n>bytes.length){const next=new Uint8Array(Math.min(max,Math.max(n,bytes.length*2)));next.set(bytes);bytes=next;}
    bytes.set(value,length);length=n;
  }}finally{reader.releaseLock();}
  return bytes.subarray(0,length);
}
// Incremental decoding avoids a second full-size byte buffer on large UTF-8 saves.
async function textStream(body:ReadableStream<Uint8Array>,max:number,_hint=0){
  const decoder=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}),r=body.getReader();let size=0,part='',pieces:string[]=[];
  try{for(;;){const {value,done}=await r.read();if(done)break;size+=value.byteLength;if(size>max){await r.cancel();reject(413,'Body exceeds the size limit.');}part+=decoder.decode(value,{stream:true});if(part.length>=64*KIB){pieces.push(part);part='';}}return pieces.join('')+part+decoder.decode();}finally{pieces=[];r.releaseLock();}
}
async function objectText(obj:ObjectBody,max:number) {
  if(obj.size>max){await obj.body.cancel();reject(413,'File exceeds the size limit.');}
  sizeCheck(obj.size,max); return await textStream(obj.body,max,obj.size);
}
async function input(req:Request,max:number) {
  if(req.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase()!=='application/json') reject(415,'Expected application/json.');
  const size=req.headers.get('content-length'); if(size!==null && (!/^\d+$/.test(size)||Number(size)>max)) reject(413,'Invalid request size.');
  if(!req.body)reject(400,'Expected JSON body.');
  try {const o:unknown=JSON.parse(await textStream(req.body,max));if(isRow(o))return o;}catch(e){if(e instanceof Problem)throw e;}
  return reject(400,'Invalid UTF-8 JSON object.');
}
async function record(bucket:StudioBaselineBucket,key:string,max:number) {
  const obj=await bucket.get(key);if(!obj)return null;
  return {tag:obj.httpEtag, data:JSON.parse(await objectText(obj,max)) as unknown};
}
// Missing-key creation and subsequent replacement both use R2's strongly
// consistent conditional PUT. Never replace a failed condition with a plain PUT.
function put(bucket:StudioStateBucket,key:string,value:string,tag:string|null){
  if(tag!==null && !/^"[^"\r\n]+"$/.test(tag))corrupt();
  return bucket.put(key,value,{onlyIf:new Headers(tag===null?{'If-None-Match':'*'}:{'If-Match':tag})});
}
function imported(v:unknown):Project {
  if(!isRow(v)||!isId(v.id)||!isText(v.name,512)||!v.name||!isText(v.title,1024)||!isPath(v.entry)||!Array.isArray(v.pages)||v.pages.length<1||v.pages.length>LIMIT.pages)corrupt();
  const pages=v.pages.map((p:unknown):Page=>{if(!isRow(p)||!isPath(p.path)||!isHtml(p.path)||!isText(p.title,1024))corrupt();return {path:p.path,title:p.title};});
  if(new Set(pages.map(p=>p.path)).size!==pages.length||!pages.some(p=>p.path===v.entry))corrupt();
  const p:Project={id:v.id,name:v.name,title:v.title,entry:v.entry,pages};
  for(const key of ['kind','source','clientId','variant'] as const){const s=v[key];if(s!==undefined){if(!isText(s,1024))corrupt();p[key]=s;}}
  if(v.files!==undefined){if(typeof v.files!=='number'||!Number.isSafeInteger(v.files)||v.files<0)corrupt();p.files=v.files;}
  if(v.assetPaths!==undefined){if(!Array.isArray(v.assetPaths)||v.assetPaths.length>4096||!v.assetPaths.every(isPath))corrupt();p.assetPaths=v.assetPaths;}
  if(v.assets!==undefined){if(!Array.isArray(v.assets)||v.assets.length>4096)corrupt();p.assets=v.assets.map((a:unknown)=>{if(!isRow(a)||!isPath(a.path)||typeof a.bytes!=='number'||!Number.isSafeInteger(a.bytes)||a.bytes<0||!isSha(a.sha256))corrupt();return {path:a.path,bytes:a.bytes,sha256:a.sha256};});}
  if(v.blockedMedia!==undefined){if(!Array.isArray(v.blockedMedia)||v.blockedMedia.length>4096||!v.blockedMedia.every(x=>isText(x,4096)))corrupt();p.blockedMedia=v.blockedMedia;}
  if(v.publicBase!==undefined){if(v.publicBase!==null&&(!isText(v.publicBase,2048)||!/^https:\/\/[^\s@?#]+\/$/.test(v.publicBase)))corrupt();p.publicBase=v.publicBase;}
  return p;
}
const fold=(s:string)=>s.normalize('NFKD').replace(/\p{M}/gu,'').trim().replace(/\s+/g,' ').toLowerCase();
const goodName=(s:unknown):s is string=>isText(s,120)&&!!s.trim()&&!/[\p{Cf}]/u.test(s);
async function directory(s:StudioStorage){
  const [base,created]=await Promise.all([record(s.baseline,'index.json',LIMIT.index),record(s.state,CREATED,LIMIT.created)]);
  if(!base||!isRow(base.data)||base.data.version!==1||!Array.isArray(base.data.projects)||base.data.projects.length>LIMIT.sites)corrupt();
  if(s.baselineVersion!==undefined && (!isSha(s.baselineVersion)||s.baselineVersion!==base.data.baselineVersion))corrupt();
  if(base.data.baselineVersion!==undefined && base.data.baselineVersion!==s.baselineVersion)corrupt();
  const sites=base.data.projects.map((v:unknown):Site=>({project:imported(v),blank:false}));
  const rows:{id:string;name:string}[]=[];
  if(created){if(!Array.isArray(created.data)||created.data.length>LIMIT.createdSites)corrupt();for(const c of created.data){if(!isRow(c)||!isSlug(c.id)||!goodName(c.name))corrupt();rows.push({id:c.id,name:c.name});sites.push({project:blankProject(c.id,c.name),blank:true});}}
  const byId=new Map(sites.map(site=>[site.project.id,site] as const));if(byId.size!==sites.length)corrupt();
  return {sites,byId,rows,tag:created?.tag??null};
}
type Directory=Awaited<ReturnType<typeof directory>>;
function trustedHost(host:string){return host.length<=253 && host.includes('.') && host.split('.').every(isSlug) && host!==APEX && !reserved.has(host.split('.')[0]!);}
function liveUrl(s:StudioStorage,site:Site){
  for(const [host,id] of s.hosts)if(id===site.project.id && trustedHost(host)) return `https://${host}/`;
  for(const [root,id] of s.mounts??[])if(id===site.project.id&&isMount(root))return `https://${APEX}${root}`;
  if(s.memberOnly)return null;
  return site.blank||s.pathIds?.has(site.project.id)?`https://${APEX}${MOUNT}${site.project.id}/`:null;
}
async function create(req:Request,s:StudioStorage,d:Directory){
  const o=await input(req,2048); keys(o,['name','slug']);
  if(!goodName(o.name))reject(400,'Enter a site name of 1–120 characters.');
  const name=o.name.trim().normalize('NFC'),id=o.slug??fold(name).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  if(!isSlug(id)||reserved.has(id)||id.startsWith('xn--'))reject(400,'Choose a valid, non-reserved slug.');
  if(d.sites.some(({project:p})=>[p.id,p.clientId].includes(id)||fold(p.name)===fold(name))||Array.from(s.hosts).some(([h,p])=>h.split('.')[0]===id||p===id)||s.pathIds?.has(id))reject(409,'Site name or slug is already registered.');
  const rows=JSON.stringify([...d.rows,{id,name}]);
  if(d.rows.length>=(s.memberOnly?5:LIMIT.createdSites)||encoder.encode(rows).length>LIMIT.created)reject(409,'Directory is full.');
  if(!await put(s.state,CREATED,rows,d.tag))reject(409,'Directory changed. Reload before registering.');
  return json({ok:true,project:blankProject(id,name)},201);
}
function parseDraft(d:unknown):Draft {
  if(!isRow(d)||!isRevision(d.revision)||!isRow(d.files)||Object.keys(d.files).length>LIMIT.edits)corrupt();
  const files:Record<string,string>=Object.create(null);
  for(const [p,hash] of Object.entries(d.files)){if(!isPath(p)||(!isHtml(p)&&ext(p)!=='css')||!isSha(hash))corrupt();files[p]=hash;}
  const media:Record<string,string[]>=Object.create(null);if(d.media!==undefined){if(!isRow(d.media))corrupt();for(const [p,list] of Object.entries(d.media)){if(!files[p]||!Array.isArray(list)||list.length>LIMIT.media||!list.every(mediaName))corrupt();media[p]=list;}}
  return {revision:d.revision,files,media};
}
async function getDraft(s:StudioStorage,id:string){const row=await record(s.state,prefix(id)+'draft.json',LIMIT.metadata);return {tag:row?.tag??null,draft:row?parseDraft(row.data):parseDraft({revision:SEED,files:{}})};}
async function getLive(s:StudioStorage,id:string):Promise<{tag:string|null;live:Live}>{
  const row=await record(s.state,prefix(id)+'live.json',2048); if(!row)return {tag:null,live:{revision:SEED,current:null}};
  const o=row.data;if(!isRow(o)||!isVersion(o.revision)||(o.current!==null&&!isVersion(o.current)))corrupt();
  return {tag:row.tag,live:{revision:o.revision,current:o.current}};
}
async function release(s:StudioStorage,id:string,version:string):Promise<Release>{
  const row=await record(s.state,prefix(id)+'releases/'+version+'.json',LIMIT.metadata); const o=row?.data;
  if(!isRow(o)||(o.parent!==null&&!isVersion(o.parent))||(o.baselineVersion!==null&&!isSha(o.baselineVersion)))corrupt();return {parent:o.parent,draft:parseDraft(o.draft),baselineVersion:o.baselineVersion};
}
const citedMedia=(d:Draft)=>new Set(Object.values(d.media).flat());
function b64(bytes:Uint8Array){let out='';for(let i=0;i<bytes.length;i+=3*8192)out+=btoa(String.fromCharCode(...bytes.subarray(i,i+3*8192)));return out;}
async function freezeMedia(s:StudioStorage,id:string,files:Iterable<string>){
  for(const name of files){const key=prefix(id)+'media/'+name;
    if(await s.state.head(key))continue;
    const obj=await s.canon?.get(name);if(!obj)reject(422,'A cited packaged media file is unavailable.');
    if(obj.size>LIMIT.passive){await obj.body.cancel();reject(413,'Packaged media exceeds the limit.');}sizeCheck(obj.size,LIMIT.passive);
    const data=await bytesStream(obj.body,LIMIT.passive,obj.size);if(data.length!==obj.size || hex(await crypto.subtle.digest('SHA-256',data))!==name.split('.')[0])reject(422,'Packaged media failed its content hash.');
    await put(s.state,key,b64(data),null);
  }
}
async function releasedMedia(req:Request,s:StudioStorage,id:string,d:Draft,name:string){
  if(!mediaName(name)||!citedMedia(d).has(name))reject(404,'Asset not in this release.');
  const key=prefix(id)+'media/'+name,headers={'content-type':MIME[ext(name)]!,'cache-control':'no-store','x-content-type-options':'nosniff','content-security-policy':"sandbox; default-src 'none'; style-src 'unsafe-inline'",'access-control-allow-origin':'*','referrer-policy':'no-referrer'};
  if(req.method==='HEAD'){if(!await s.state.head(key))corrupt();return new Response(null,{headers});}
  const obj=await s.state.get(key);if(!obj)corrupt();const raw=atob(await objectText(obj,Math.ceil(LIMIT.passive/3)*4));const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));
  if(hex(await crypto.subtle.digest('SHA-256',bytes))!==name.split('.')[0])corrupt();return new Response(bytes,{headers});
}
async function publication(req:Request,s:StudioStorage,site:Site,route:string){
  const id=site.project.id,url=liveUrl(s,site);
  const [{live,tag},{draft}]=await Promise.all([getLive(s,id), getDraft(s,id)]);
  const media=Array.from(citedMedia(draft)).sort(), preparedKey=prefix(id)+'prepared/'+draft.revision;
  if(req.method==='GET'){const old=live.current?await release(s,id,live.current):null;return json({...live,previous:old?.parent??null,draftRevision:draft.revision,liveUrl:url,mediaCount:media.length});}
  if(route==='/api/client-prepare'){
    const body=await input(req,1024);keys(body,['draftRevision']);
    if(!url||body.draftRevision!==draft.revision)reject(409,'No matching publishable draft.');
    if(media.length>LIMIT.media)reject(413,'Too many media assets for one release.');
    const rec=await record(s.state,preparedKey,256), start=rec?.data??0;
    if(typeof start!=='number'||!Number.isSafeInteger(start)||start<0||start>media.length)corrupt();
    const stop=Math.min(start+4,media.length);
    if(start<stop){await freezeMedia(s,id,media.slice(start,stop));if(!await put(s.state,preparedKey,String(stop),rec?.tag??null))reject(409,'Another publication is preparing the same draft.');}
    return json({ok:true,prepared:stop,total:media.length,done:stop===media.length});
  }
  const o=await input(req,2048),publish=route==='/api/client-publish'; keys(o,publish?['revision','draftRevision']:['revision']);
  if(!isRevision(o.revision)||(publish&&!isRevision(o.draftRevision)))reject(400,'Expected publication revision.');
  if(o.revision!==live.revision||(publish&&o.draftRevision!==draft.revision))reject(409,'Publication or draft changed. Review again.');
  let next:string|null;
  if(publish){
    if(!url)reject(409,'No approved public location for this project.');
    next=crypto.randomUUID();
    // Blobs are durable before they enter draft.json. This exact manifest and
    // its parent become immutable BEFORE flipping one pointer. Concurrent saves
    // can only build a later draft; they cannot change this release's bytes.
    if(media.length>LIMIT.media)reject(413,'Too many media assets for one release.');
    if(media.length>4){if((await record(s.state,preparedKey,256))?.data!==media.length)reject(409,'Prepare the media for this draft before publishing.');}
    else await freezeMedia(s,id,media);
    const payload=JSON.stringify({parent:live.current,draft,baselineVersion:site.blank?null:s.baselineVersion??null});
    if(encoder.encode(payload).length>LIMIT.metadata)reject(413,'Release exceeds the size limit.');
    if(!await put(s.state,prefix(id)+'releases/'+next+'.json',payload,null))reject(409,'Release collision. Retry.');
  }else{
    if(!live.current)reject(409,'No publication to roll back.');
    next=(await release(s,id,live.current)).parent;
    if(next)await release(s,id,next); // corrupt/missing history must not replace a working live pointer
  }
  const pointer:Live={revision:crypto.randomUUID(),current:next};
  if(!await put(s.state,prefix(id)+'live.json',JSON.stringify(pointer),tag))reject(409,'Publication changed. Review again.');
  return json({ok:true,...pointer,liveUrl:url});
}
function listed(site:Site,path:string){const p=site.project;return p.pages.some(pg=>pg.path===path)||(p.assetPaths?p.assetPaths.includes(path):p.assets?p.assets.some(a=>a.path===path):true);}
async function exists(s:StudioStorage,site:Site,path:string){return listed(site,path)&&(site.blank?blankSource(site,path)!==null:!!await s.baseline.head(baseKey(site.project.id,path)));}
async function source(s:StudioStorage,site:Site,path:string,draft:Draft){
  const id=site.project.id,sha=draft.files[path];
  if(sha){const obj=await s.state.get(prefix(id)+'blobs/'+sha);if(!obj)corrupt();const text=await objectText(obj,LIMIT.source);return {text,revision:sha,edited:true};}
  const blank=blankSource(site,path);
  let text:string;
  if(blank!==null)text=blank;else{const obj=site.blank?null:await s.baseline.get(baseKey(id,path));if(!obj)reject(404,'Project file not found.');text=await objectText(obj,LIMIT.source);}
  return {text,revision:await digest(text),edited:false};
}
function linkedStyles(html:string,path:string){
  const origin='https://studio.invalid',found=new Set<string>();
  for(const [tag] of html.matchAll(/<link\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi)){
    const attrs=Object.fromEntries(Array.from(tag.matchAll(/\s+([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g),m=>[m[1]!.toLowerCase(),m[2]??m[3]??m[4]??'']));
    if(!attrs.rel?.toLowerCase().split(/\s+/).includes('stylesheet')||!attrs.href)continue;
    try{const u=new URL(attrs.href,origin+'/'+path),p=decodeURIComponent(u.pathname.slice(1));if(u.origin===origin&&isPath(p)&&ext(p)==='css')found.add(p);}catch{/* not a supported local URL */}
    if(found.size>LIMIT.styles)reject(413,'Too many linked stylesheets.');
  }return [...found];
}
const encodePath=(p:string)=>p.split('/').map(encodeURIComponent).join('/');
async function edit(req:Request,s:StudioStorage,site:Site,path:string,isStyle:boolean,u:URL){
  const id=site.project.id;
  if(isStyle?ext(path)!=='css':!site.project.pages.some(p=>p.path===path))reject(404,'Not an editable project file.');
  if(!listed(site,path))reject(404,'Project file not found.');
  const field=isStyle?'css':'html', {tag,draft}=await getDraft(s,id);
  if(req.method==='GET'){
    const old=await source(s,site,path,draft),candidates=isStyle?[]:linkedStyles(old.text,path),present=await Promise.all(candidates.map(p=>exists(s,site,p)));
    return sourceJSON({revision:old.revision,edited:old.edited,id,path,previewBase:u.origin+(s.memberOnly?'/member/preview/':'/client-sites/')+id+'/'+encodePath(path),...(!isStyle?{styles:candidates.filter((_,i)=>present[i])}:{})},field,old.text);
  }
  // Do not materialize the old 32-MiB draft next to its replacement.
  const prior=draft.files[path]??(await source(s,site,path,draft)).revision;
  let text:string,expected:unknown;
  const mime=req.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase();
  if(mime===(isStyle?'text/css':'text/html')){
    expected=/^"([0-9a-f]{64})"$/.exec(req.headers.get('if-match')??'')?.[1];
    if(!isSha(expected)||!req.body)reject(400,'Raw source needs a quoted If-Match SHA-256.');
    if(prior!==expected)reject(409,'File changed. Reload before saving.',{revision:prior});
    const len=req.headers.get('content-length');if(len!==null&&(!/^\d+$/.test(len)||Number(len)>LIMIT.source))reject(413,'Source exceeds 32 MiB.');
    try{text=await textStream(req.body,LIMIT.source);}catch(e){if(e instanceof Problem)throw e;reject(400,'Invalid UTF-8 source.');}
  }else{
    const o=await input(req,LIMIT.json);keys(o,[field,'revision']);if(typeof o[field]!=='string'||/[\p{Cs}]/u.test(o[field]))reject(400,'Edit requires UTF-8 source.');text=o[field];expected=o.revision;
    if(encoder.encode(text).length>LIMIT.jsonSource)reject(413,'Use a raw UTF-8 PUT for sources over 2 MiB.');
  }
  if(!/\S/.test(text)||!isSha(expected))reject(400,'Edit requires source and its SHA-256 revision.');
  if(expected!==prior)reject(409,'File changed. Reload before saving.',{revision:prior});
  const revision=await digest(text);if(revision===prior)return json({ok:true,id,path,revision});
  const media={...draft.media},refs=mediaRefs(text);if(refs.length)media[path]=refs;else delete media[path];
  const payload=JSON.stringify({revision:crypto.randomUUID(),files:{...draft.files,[path]:revision},media});
  if((!draft.files[path]&&Object.keys(draft.files).length>=LIMIT.edits)||encoder.encode(payload).length>LIMIT.metadata-256)reject(413,'Draft exceeds the size limit.');
  // A null immutable-blob PUT is success: the same project already owns this
  // SHA-256 blob. Only the subsequent successful draft CAS makes the edit visible.
  await put(s.state,prefix(id)+'blobs/'+revision,text,null);
  if(!await put(s.state,prefix(id)+'draft.json',payload,tag)){
    const latest=await getDraft(s,id);reject(409,'Draft changed. Reload before saving.',{revision:latest.draft.files[path]??prior});
  }
  return json({ok:true,id,path,revision});
}
function decoded(raw:string){if(/%2f|%5c/i.test(raw))reject(400,'Invalid path encoding.');try{return decodeURIComponent(raw);}catch{return reject(400,'Invalid path encoding.');}}
function assetPath(raw:string,p:Project,pretty=false){const d=decoded(raw);let path=!d?p.entry:d.endsWith('/')?d+'index.html':d;if(!isPath(path))reject(400,'Invalid project file path.');
  if(pretty&&!ext(path)&&p.pages.some(pg=>pg.path===path+'.html'))path+='.html';return path;}
// Work in tag-sized pieces. In particular never run a backtracking tag regex
// across multi-megabyte escaped settings or iframe srcdoc, nor rewrite JS text.
function mountedHTML(html:string,root:string,preview:boolean){
  const parts:string[]=[];let cursor=0,hasHead=false;const tags=/<!--|<([a-z][\w:-]*)\b/gi,boot=preview?visitorHTML('',root):'';
  const scope=(p:string)=>p.startsWith('/')&&!p.startsWith('//')&&!p.startsWith(root)&&!p.startsWith(CANON)?root+p.slice(1):p;
  for(let found=tags.exec(html);found;found=tags.exec(html)){
    const start=found.index,name=found[1]?.toLowerCase();if(!name){const end=html.indexOf('-->',tags.lastIndex);tags.lastIndex=end<0?html.length:end+3;continue;}
    const suffix=/["'>]/g;suffix.lastIndex=tags.lastIndex;let end=0;
    for(let q=suffix.exec(html);q;q=suffix.exec(html)){if(q[0]==='>'){end=suffix.lastIndex;break;}const close=html.indexOf(q[0],suffix.lastIndex);if(close<0)break;suffix.lastIndex=close+1;}
    if(!end)break;
    const tag=html.slice(start,end);let next=tag;
    if(tag.length<64*KIB){next=tag.replace(/(\s[\w:-]+\s*=\s*)("[^"]*"|'[^']*'|[^\s>]+)/g,(full,prefix:string,quoted:string)=>{
      const key=prefix.trim().split(/\s*=/)[0]!.toLowerCase(),q=quoted[0],wrapped=q==='"'||q==="'",value=wrapped?quoted.slice(1,-1):quoted;
      const dest=['src','href','poster','action','data-src'].includes(key)?scope(value):key==='style'?visitorCSS(value,root):key==='srcset'?value.replace(/(^|,)(\s*)(\/(?!\/)[^\s,]+)/g,(_m,c,w,p)=>c+w+scope(p)):value;
      return dest===value?full:prefix+(wrapped?q+dest+q:dest);
    });if(preview&&((name==='meta'&&/http-equiv\s*=\s*["']?refresh\b/i.test(tag))||(name==='link'&&/rel\s*=\s*["']?(?:preconnect|dns-prefetch|prefetch|prerender)\b/i.test(tag))))next='';}
    if(name==='head'&&!hasHead){hasHead=true;next+=boot;}
    if(next!==tag){parts.push(html.slice(cursor,start),next);cursor=end;}
    tags.lastIndex=end;
    if(name==='script'||name==='style'){const close=new RegExp('</'+name+'\\s*>','ig');close.lastIndex=end;const stop=close.exec(html);if(!stop)break;if(name==='style'){const css=html.slice(end,stop.index),changed=visitorCSS(css,root);if(changed!==css){parts.push(html.slice(cursor,end),changed);cursor=stop.index;}}tags.lastIndex=close.lastIndex;}
  }
  const out=parts.length?parts.join('')+html.slice(cursor):html;
  return boot&&!hasHead?out.replace(/^(\s*<!doctype[^>]*>)?/i,match=>match+boot):out;
}
function previewPolicy(origin:string,mount:string){
  const project=origin+mount,packaged=origin+'/studio/canon-data/assets/';
  return "sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline' "+project+"; style-src 'unsafe-inline' "+project+"; img-src data: blob: "+project+' '+packaged+"; font-src data: "+project+' '+packaged+"; media-src data: blob: "+project+' '+packaged+"; frame-src about:; connect-src 'none'; object-src 'none'; form-action 'none'; worker-src 'none'; base-uri "+project+"; frame-ancestors 'self'";
}
async function asset(req:Request,s:StudioStorage,site:Site,path:string,draft:Draft,mount:string|null,preview:boolean){
  const type=ext(path),mime=Object.hasOwn(MIME,type)?MIME[type]:null;if(!mime||!listed(site,path)||(isHtml(path)&&!site.project.pages.some(p=>p.path===path)))reject(404,'Project file not found.');
  const scoped=mount!==null,origin=new URL(req.url).origin;
  const headers=new Headers({'content-type':mime,'cache-control':preview?'private, no-store':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'});
  if(scoped){const policy=preview?previewPolicy(origin,mount):"sandbox allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox; default-src 'none'; script-src 'unsafe-inline' https:; style-src 'unsafe-inline' https:; img-src data: blob: https:; media-src data: blob: https:; font-src data: https:; frame-src about: https:; connect-src https:; form-action https:; object-src 'none'; worker-src 'none'; base-uri "+origin+mount;
    headers.set('content-security-policy',type==='svg'?"sandbox; default-src 'none'; style-src 'unsafe-inline'":policy);headers.set('x-dns-prefetch-control','off');
    // Never grant credentialed CORS or allow untrusted uploaded JS as a service worker.
    if(req.headers.get('service-worker')==='script') reject(403,'Service workers are not allowed.');
    if(!isHtml(path)&&req.headers.get('origin')==='null'){headers.set('access-control-allow-origin','null');headers.set('vary','Origin');}
  }
  const id=site.project.id,hash=draft.files[path],blank=blankSource(site,path);
  if(hash||blank!==null||(scoped&&(isHtml(path)||type==='css'))){const {text}=await source(s,site,path,draft);
    let result=text;
    if(scoped && req.method!=='HEAD'){if(isHtml(path))result=mountedHTML(text,mount,preview);else if(type==='css')result=visitorCSS(text,mount);}
    if(!preview && (isHtml(path)||type==='css') && citedMedia(draft).size)result=result.replaceAll(CANON,(mount??'/')+'_studio-media/');
    return new Response(req.method==='HEAD'?null:result,{headers});
  }
  if(site.blank)reject(404,'Project file not found.');
  const key=baseKey(id,path);
  if(req.method==='HEAD'){const obj=await s.baseline.head(key);if(!obj)reject(404,'Project file not found.');sizeCheck(obj.size,LIMIT.asset);return new Response(null,{headers});}
  const obj=await s.baseline.get(key);if(!obj)reject(404,'Project file not found.');
  if(obj.size>LIMIT.asset){await obj.body.cancel();reject(413,'Asset exceeds the size limit.');}sizeCheck(obj.size,LIMIT.asset);
  // Stream binary media directly; keep the cap even for a misconfigured assets adapter.
  let total=0;const bounded=obj.body.pipeThrough(new TransformStream<Uint8Array,Uint8Array>({transform(chunk,ctl){total+=chunk.byteLength;if(total>LIMIT.asset)throw Error('Asset exceeds limit');ctl.enqueue(chunk);}}));
  return new Response(bounded,{headers});
}
/** Admin-only. No auth credentials or auth decisions belong to this store. */
export async function handleClientAuthoring(request:Request,storage:StudioStorage):Promise<Response|null>{
  const u=new URL(request.url),route=u.pathname;if(!isClientAuthoringPath(route))return null;
  try{
    const preview=route==='/client-sites'||route.startsWith('/client-sites/'),directoryRoute=route==='/api/client-projects',style=route==='/api/client-style',file=style||route==='/api/client-page';
    const denied=allowed(request,preview?['GET','HEAD']:directoryRoute?['GET','POST']:file?['GET','PUT']:route==='/api/client-publication'?['GET']:['POST']);if(denied)return denied;
    if(!['GET','HEAD'].includes(request.method)){const origin=request.headers.get('origin');if((origin!==null && origin!==u.origin)||request.headers.get('sec-fetch-site')==='cross-site')reject(403,'Cross-origin mutation refused.');}
    if(!preview)queries(u,directoryRoute?[]:file?['id',style?'path':'page']:['id']);
    const parts=preview?route.slice('/client-sites/'.length).split('/'):[],id=preview?parts.shift():u.searchParams.get('id');
    if(!directoryRoute&&!isId(id))reject(400,'Invalid project ID.');
    const d=await directory(storage);
    if(directoryRoute)return request.method==='GET'?json({version:1,projects:d.sites.map(p=>p.project)}):await create(request,storage,d);
    const site=d.byId.get(id!);if(!site)reject(404,'Unknown project.');
    if(preview){const path=assetPath(parts.join('/'),site.project);return await asset(request,storage,site,path,(await getDraft(storage,site.project.id)).draft,'/client-sites/'+id+'/',true);}
    if(file){const path=u.searchParams.get(style?'path':'page')??(style?'':site.project.entry);if(!isPath(path))reject(400,'Invalid project file path.');return await edit(request,storage,site,path,style,u);}
    return await publication(request,storage,site,route);
  }catch(e){return errorResponse(e);}
}
/** Public original-host reader. Null delegates to the existing Pages host, never
 * to private assets. A dangling release pointer or storage error fails closed. */
export async function readPublishedClient(request:Request,storage:StudioStorage):Promise<Response|null>{
  const u=new URL(request.url);if(!['GET','HEAD'].includes(request.method)||u.protocol!=='https:'||u.port||u.username||u.password)return null;
  const reservedMount=u.hostname===APEX&&u.pathname.startsWith(MOUNT);
  const apexMount=u.hostname===APEX ? Array.from(storage.mounts??[]).find(([m])=>isMount(m)&&(u.pathname.startsWith(m)||u.pathname===m.slice(0,-1))) : undefined;
  const parts=reservedMount?u.pathname.slice(MOUNT.length).split('/'):[];
  const id=reservedMount?parts.shift():apexMount?.[1]??(trustedHost(u.hostname)?storage.hosts.get(u.hostname):null);
  if(!isId(id))return null;
  try{
    const {live}=await getLive(storage,id);if(!live.current)return null;
    const site=(await directory(storage)).byId.get(id);if(!site)corrupt();
    if(reservedMount&&!(site.blank||storage.pathIds?.has(id)))return null;
    const mount=reservedMount?MOUNT+id+'/':apexMount?.[0]??null;
    if(mount&&u.pathname===mount.slice(0,-1))return new Response(null,{status:308,headers:{location:mount+u.search,'cache-control':'no-store'}});
    const snap=await release(storage,id,live.current);
    if(!site.blank&&snap.baselineVersion!==(storage.baselineVersion??null))corrupt();
    const raw=mount?u.pathname.slice(mount.length):u.pathname.slice(1);
    if(raw.startsWith(MEDIA))return await releasedMedia(request,storage,id,snap.draft,raw.slice(MEDIA.length));
    const path=assetPath(raw,site.project,true);
    // Existing origins may also serve SEO, contact routes and independently hosted assets.
    if(!reservedMount&&!listed(site,path))return null;
    return await asset(request,storage,site,path,snap.draft,mount,false);
  }catch(e){return errorResponse(e);}
}
