import { verifyPlatformIdentity } from '../edge/studio-production/auth.ts';
import { data,type Instrument } from './knowledge.ts';
import { type ExpiringStore,fail,input,json,Problem,readBytes,record,sameOrigin,secret,uidKey,write } from './storage.ts';
import type { PlatformEnv } from './members.ts';

const DAY=86400000, CONSENT='observations-v1', tokenOK=(s:unknown):s is string=>typeof s==='string'&&/^[a-f0-9]{48}$/.test(s);
type Observation={seq:number;item?:number;value?:number;score?:number;correct?:number;rt?:number;length?:number;reward?:number};
type Run={id:string;proof:string;at:number;consent:string;status:'partial'|'completed'|'stopped';rows:Record<string,Observation>;metrics?:Record<string,number>};
interface Link {owner:string;recipient:string;instrument:string;title:string;expires:number;revoked:boolean;runs:Record<string,Run>}
interface Ref {token:string;title:string;expires:number}
async function getLink(s:ExpiringStore,t:unknown){if(!tokenOK(t))throw new Problem(404,'Invitation is unavailable.');const k='invite/'+await uidKey(t),r=await s.get(k);if(!r)throw new Problem(404,'Invitation is unavailable.');const link=JSON.parse(new TextDecoder().decode(await readBytes(r.body,3*1024*1024))) as Link;if(link.expires<=Date.now())throw new Problem(410,'This invitation has expired.');return{k,link,tag:r.httpEtag};}
async function change(s:ExpiringStore,t:string,fn:(v:Link)=>void){for(let n=0;n<5;n++){const r=await getLink(s,t);fn(r.link);const bytes=JSON.stringify(r.link);if(new TextEncoder().encode(bytes).length>2_000_000)throw new Problem(413,'This invitation has reached its storage limit.');if(await s.put(r.k,bytes,r.tag,r.link.expires))return r.link;}throw new Problem(409,'Another update arrived. Retry.');}
function acknowledged(v:unknown):Observation{if(!v||typeof v!=='object'||Array.isArray(v))throw new Problem(400,'Invalid observation.');const o=v as Record<string,unknown>,seq=o.seq;if(typeof seq!=='number'||!Number.isInteger(seq)||seq<1||seq>512)throw new Problem(400,'Invalid observation index.');const row:Observation={seq};for(const [k,x] of Object.entries(o)){if(k==='seq')continue;if(!['item','value','score','correct','rt','length','reward','gain','loss','balance','pumps','popped','banked','moves','min','errors','items','choiceIndex','perfect','ratio'].includes(k)||typeof x!=='number'||!Number.isFinite(x)||Math.abs(x)>1e7)throw new Problem(400,'Only documented numeric observation fields are accepted.');Object.assign(row,{[k]:x});}return row;}
export async function invitations(req:Request,env:PlatformEnv,ttl:ExpiringStore,verify=verifyPlatformIdentity){const u=new URL(req.url);if(!u.pathname.startsWith('/platform/api/invitations/'))return null;
 try{sameOrigin(req);if(req.method!=='POST')throw new Problem(405,'POST required.');const action=u.pathname.split('/').pop(),b=await input(req,32000);
 if(['create','list','results','revoke','delete'].includes(action!)){
  const raw=/^Bearer (\S+)$/.exec(req.headers.get('authorization')||'')?.[1];const user=raw?await verify(raw).catch(()=>null):null;if(!user||user.anonymous)throw new Problem(401,'Sign in to manage invitations.');const owner=await uidKey('nanonetes/member/'+user.uid),idx='invite-index/'+owner;
  const index=await record<Ref[]>(env.state,idx),refs=(index?.value||[]).filter(i=>i.expires>Date.now());
  if(action==='list')return json({invitations:refs});
  if(action==='create'){
   if(!user.emailVerified||!user.email)throw new Problem(403,'Verify your account email before inviting a participant.');if(refs.length>=32)throw new Problem(409,'Remove an old invitation before creating another.');
   const ins=(await data<Instrument[]>(env.ASSETS,'instruments.json')).find(i=>i.id===b.instrument);if(!ins)throw new Problem(400,'Choose a runnable instrument.');const token=secret(),expires=Date.now()+30*DAY;
   const k='invite/'+await uidKey(token);const val:Link={owner,recipient:user.email,instrument:ins.id,title:ins.name,expires,revoked:false,runs:{}};
   if(!await ttl.put(k,JSON.stringify(val),null,expires))throw new Problem(409,'Try again.');
   if(!await write(env.state,idx,[...refs,{token,title:ins.name,expires}],index?.tag??null)){await ttl.remove(k);throw new Problem(409,'Your invitation list changed. Reload.');}
   return json({url:u.origin+'/platform/invite/#'+token,token,expires},201);
  }
  const r=await getLink(ttl,b.token);if(r.link.owner!==owner)throw new Problem(404,'Unknown invitation.');
  if(action==='results')return json({instrument:r.link.title,expires:r.link.expires,revoked:r.link.revoked,runs:Object.values(r.link.runs).map(({proof:_,...rest})=>({...rest,observations:Object.values(rest.rows).sort((a,b)=>a.seq-b.seq),rows:undefined}))});
  if(action==='revoke'){await change(ttl,b.token as string,v=>{v.revoked=true;});return json({ok:true});}
  await ttl.remove(r.k);if(index)await write(env.state,idx,refs.filter(i=>i.token!==b.token),index.tag);return json({ok:true});
 }
 if(!tokenOK(b.token))throw new Problem(404,'Unknown invitation.');const t=b.token;
 if(action==='resolve'){const {link}=await getLink(ttl,t);if(link.revoked)throw new Problem(410,'This invitation is closed.');return json({recipient:link.recipient,instrument:link.instrument,title:link.title,expires:link.expires,consentVersion:CONSENT});}
 if(action==='consent'){
  if(b.consentVersion!==CONSENT||b.accepted!==true)throw new Problem(400,'Consent is required before sharing.');const id=secret().slice(0,24),proof=secret(),fingerprint=await uidKey(proof);
  const v=await change(ttl,t,v=>{if(v.revoked)throw new Problem(410,'Invitation closed.');if(Object.keys(v.runs).length>=32)throw new Problem(429,'This invitation has reached its participant limit.');v.runs[id]={id,proof:fingerprint,at:Date.now(),status:'partial',consent:CONSENT,rows:{}};});return json({id,writeToken:proof,instrument:v.instrument,expires:v.expires},201);
 }
 if(!['observations','stop','withdraw'].includes(action||''))throw new Problem(404,'Unknown action.');if(typeof b.id!=='string'||!/^[a-f0-9]{24}$/.test(b.id)||!tokenOK(b.writeToken))throw new Problem(403,'Invalid participation receipt.');const id=b.id,proof=await uidKey(b.writeToken);
 const v=await change(ttl,t,v=>{const run=v.runs[id];if(!run||run.proof!==proof)throw new Problem(403,'Invalid participation receipt.');if(action==='withdraw'){delete v.runs[id];return;}if(action==='stop'){if(run.status==='partial')run.status='stopped';return;}if(run.status==='completed'&&b.complete===true&&b.expected===Object.keys(run.rows).length)return;if(v.revoked||run.status!=='partial')throw new Problem(410,'Collection has stopped.');
  if(!Array.isArray(b.rows)||b.rows.length>64)throw new Problem(400,'Invalid observation batch.');for(const val of b.rows){const o=acknowledged(val),old=run.rows[String(o.seq)];if(old&&JSON.stringify(old)!==JSON.stringify(o))throw new Problem(409,'Observation sequence conflict.');run.rows[String(o.seq)]=o;}
  if(b.complete===true){if(typeof b.expected!=='number'||b.expected<1||b.expected>512||Object.keys(run.rows).length!==b.expected||!Array.from({length:b.expected},(_,i)=>run.rows[String(i+1)]).every(Boolean))throw new Problem(409,'Awaiting recorded observations.');const metrics:Record<string,number>=Object.create(null);if(b.metrics&&typeof b.metrics==='object'&&!Array.isArray(b.metrics))for(const [k,val] of Object.entries(b.metrics)){if(/^[a-zA-Z][a-zA-Z0-9_-]{0,32}$/.test(k)&&typeof val==='number'&&Number.isFinite(val)&&Math.abs(val)<1e9&&Object.keys(metrics).length<32)metrics[k]=val;}run.metrics=metrics;run.status='completed';}
 });return json({ok:true,received:v.runs[id]?Object.keys(v.runs[id]!.rows).length:0});
 }catch(e){return fail(e);}}
