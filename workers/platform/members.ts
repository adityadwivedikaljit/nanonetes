import { type StudioSessionEnv } from '../edge/studio-production/auth.ts';
import { handleClientAuthoring, readPublishedClient, type StudioBaselineBucket, type StudioStateBucket, type StudioStorage } from '../edge/studio-production/client-store.ts';
import { cookie, fail, input, json, partition, Problem, readBytes, record, sameOrigin, secret, uidKey, write } from './storage.ts';

export const STUDIO='https://studio.nanonetes.com', BRAND='https://nanonetes.com';
const SESSION='__Host-webnetes-member';
const setCookie=(name:string,value:string,ttl:number)=>`${name}=${value}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${ttl}`;
const redirect=(url:string,headers:HeadersInit={})=>new Response(null,{status:303,headers:{'location':url,'cache-control':'private, no-store','referrer-policy':'no-referrer',...headers}});
export interface Member { owner:string; email:string; verified:boolean; expires:number; staff?:boolean }
export interface PlatformEnv extends StudioSessionEnv {state:StudioStateBucket;ASSETS:{fetch(req:Request):Promise<Response>}; memberPublishing?:boolean;PUBLIC_LIMIT?:{limit(o:{key:string}):Promise<{success:boolean}>};}
export async function member(req:Request,env:PlatformEnv):Promise<Member|null>{const token=cookie(req,SESSION);if(!/^[a-f0-9]{48}$/.test(token))return null;const v=await env.STUDIO_SITES.get('members/sessions/'+await uidKey(token));if(!v)return null;const m=JSON.parse(v) as Member;return /^[a-f0-9]{64}$/.test(m.owner)&&m.expires>Date.now()?m:null;}
export async function memberLogin(req:Request,env:PlatformEnv):Promise<Response|null>{
 const u=new URL(req.url);if(u.origin!==STUDIO)return null;
 // ONE LOGIN FOR THE COMPANY (docs/backend-and-auth.md §3). `/member/signin`
 // used to bounce the browser through the apex and back as a cross-site form
 // POST — a POST that arrives with `Origin: null` and is refused by design,
 // which is why nobody could enter the member Studio. The company session is a
 // Domain=.nanonetes.com cookie, so it is already present on this host: the
 // studio asks `auth.nanonetes.com` who it belongs to, server to server, and
 // mints the member session from that answer. No cross-site form, no Origin to
 // trust, no second sign-in.
 if(u.pathname==='/member/signin'&&req.method==='GET'){
   // The entry point every "sign in to Studio" link uses. It must USE the
   // company session, not bounce to the login page: the browser is already on
   // this host, so the Domain=.nanonetes.com cookie is right here. A signed-in
   // person is exchanged straight into their workspace; only someone with no
   // company session at all sees the login page.
   const company=cookie(req,'nn_session')||'';
   if(/^[a-f0-9]{64}$/.test(company)){
     const res=await fetch('https://auth.nanonetes.com/api/me',{method:'GET',headers:{cookie:'nn_session='+company,accept:'application/json'},redirect:'manual',signal:AbortSignal.timeout(5000)}).catch(()=>null);
     const me=res&&res.ok?await res.json().catch(()=>null) as {user?:{id?:unknown;email?:unknown;isAdmin?:unknown;verified?:unknown}}|null:null;
     const user=me?.user;
     if(user&&typeof user.id==='string'&&user.id){
       const owner=await uidKey('nanonetes/member/'+user.id), token=secret(),ttl=3600;
       const prev=cookie(req,SESSION);if(/^[a-f0-9]{48}$/.test(prev))await env.STUDIO_SITES.delete('members/sessions/'+await uidKey(prev));
       await env.STUDIO_SITES.put('members/sessions/'+await uidKey(token),JSON.stringify({owner,email:typeof user.email==='string'?user.email:'',verified:user.verified===true,staff:user.isAdmin===true,expires:Date.now()+ttl*1000}),{expirationTtl:ttl});
       const h=new Headers({'location':'/member/','cache-control':'no-store','referrer-policy':'no-referrer'});h.append('set-cookie',setCookie(SESSION,token,ttl));
       return new Response(null,{status:303,headers:h});
     }
   }
   return redirect('/studio/login.html');
 }
 if(u.pathname==='/member/exchange'&&req.method==='POST'){
   try{
    // Transport A (kept for the studio's own login page): a Firebase ID token.
    // Transport B (the company session): no body at all — the cookie decides.
    const company=cookie(req,'nn_session')||'';
    let identity:{uid:string;email:string;emailVerified:boolean;admin:boolean;anonymous:boolean};
    if(/^[a-f0-9]{64}$/.test(company)){
      const res=await fetch('https://auth.nanonetes.com/api/me',{method:'GET',headers:{cookie:'nn_session='+company,accept:'application/json'},redirect:'manual',signal:AbortSignal.timeout(5000)}).catch(()=>null);
      if(!res||!res.ok)throw new Problem(401,'Sign in with Nanonetes first.');
      const me=await res.json() as {user?:{id?:unknown;email?:unknown;isAdmin?:unknown;verified?:unknown}};
      const user=me?.user;
      if(!user||typeof user.id!=='string')throw new Problem(401,'Sign in with Nanonetes first.');
      identity={uid:user.id,email:typeof user.email==='string'?user.email:'',emailVerified:user.verified===true,admin:user.isAdmin===true,anonymous:false};
    } else {
      const body=await readBytes(req.body,24576).catch(()=>new Uint8Array(0));
      if(body.length)throw new Problem(415,'Expected a sign-in form or a company session.');
      throw new Problem(401,'Sign in with Nanonetes first.');
    }
    if(identity.anonymous)throw new Problem(403,'A registered account is required.');
    const owner=await uidKey('nanonetes/member/'+identity.uid), token=secret(),ttl=3600;
    const prev=cookie(req,SESSION);if(/^[a-f0-9]{48}$/.test(prev))await env.STUDIO_SITES.delete('members/sessions/'+await uidKey(prev));
    await env.STUDIO_SITES.put('members/sessions/'+await uidKey(token),JSON.stringify({owner,email:identity.email,verified:identity.emailVerified,staff:identity.admin===true,expires:Date.now()+ttl*1000}),{expirationTtl:ttl});
    const h=new Headers({'location':'/member/','cache-control':'no-store','referrer-policy':'no-referrer'}); h.append('set-cookie',setCookie(SESSION,token,ttl)); return new Response(null,{status:303,headers:h});
   }catch(e){return fail(e);}
 }
 if(u.pathname==='/member/session'){try{if(req.method==='DELETE'){sameOrigin(req);const token=cookie(req,SESSION);if(/^[a-f0-9]{48}$/.test(token))await env.STUDIO_SITES.delete('members/sessions/'+await uidKey(token));return new Response(null,{status:204,headers:{'set-cookie':setCookie(SESSION,'',0),'cache-control':'no-store'}});}if(req.method!=='GET')return json({error:'Method not allowed'},405);const m=await member(req,env);return m?json({email:m.email,emailVerified:m.verified,staff:m.staff===true,workspaceId:m.owner,expiresAt:Math.floor(m.expires/1000)}):json({error:'Sign in with Nanonetes.'},401);}catch(e){return fail(e);}}
 return null;
}
const empty='{"version":1,"projects":[]}';
const baseline:StudioBaselineBucket={get(k){return Promise.resolve(k==='index.json'?{size:empty.length,httpEtag:'"member"',body:new Blob([empty]).stream()}:null);},head(k){return Promise.resolve(k==='index.json'?{size:empty.length,httpEtag:'"member"'}:null);}};
const ADDRESS=/^[a-z0-9]+(?:-[a-z0-9]+)*-wn$/;
interface Assignment {owner:string|null;id:string}
const key=(host:string)=>'platform/hostname/'+host;
export async function ownerStorage(env:PlatformEnv,owner:string,id:string,canon?:StudioBaselineBucket):Promise<StudioStorage>{
 if(!/^[a-f0-9]{64}$/.test(owner))throw Error('Invalid owner partition');
 const host=id+'.nanonetes.com', hosts=new Map<string,string>();if(env.memberPublishing&&ADDRESS.test(id)){const a=await record<Assignment>(env.state,key(host));if(a?.value.owner===owner&&a.value.id===id)hosts.set(host,id);}
 return {baseline,state:partition(env.state,'members/'+owner+'/'),hosts,...(canon?{canon}:{}),memberOnly:true};
}
export async function workspaceAPI(req:Request,env:PlatformEnv,m:Member,canon:StudioBaselineBucket):Promise<Response>{try{
 const u=new URL(req.url);if(u.origin!==STUDIO||!u.pathname.startsWith('/member/api/client-'))throw new Problem(404,'Not found.');if(!['GET','HEAD'].includes(req.method))sameOrigin(req);
 u.pathname=u.pathname.slice('/member'.length);const id=u.searchParams.get('id')||'';const store=await ownerStorage(env,m.owner,id,canon);
 if(u.pathname==='/api/client-projects'&&req.method==='POST'){
   const o=await input(req,2048);if(typeof o.name!=='string'||o.name.trim().length<1||o.name.length>120||/[\p{C}]/u.test(o.name))throw new Problem(400,'Choose a site name of 1–120 characters.');
   const label=o.slug===undefined||o.slug===''?'s-'+secret().slice(0,24):o.slug;if(typeof label!=='string'||label.length>55||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(label))throw new Problem(400,'Use lowercase letters, numbers or single hyphens.');
   const site=label.endsWith('-wn')?label:label+'-wn';const list=await record<{id:string;name:string}[]>(store.state,'v1/created.json');if((list?.value.length||0)>=5)throw new Problem(409,'Your workspace has reached its five-site limit.');if(list?.value.some(x=>x.name.toLowerCase()===o.name!.toString().trim().toLowerCase()||x.id===site))throw new Problem(409,'A site with that name or address is already in your workspace.');
   const k=key(site+'.nanonetes.com'),prior=await record<Assignment>(env.state,k);if(prior?.value.owner || !await write(env.state,k,{owner:m.owner,id:site},prior?.tag??null))throw new Problem(409,'That address is taken. Choose another.');
   const creation=await handleClientAuthoring(new Request(u,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:o.name.trim(),slug:site})}),store);
   if(!creation?.ok){const claim=await record<Assignment>(env.state,k);if(claim?.value.owner===m.owner)await write(env.state,k,{owner:null,id:site},claim.tag);}
   return creation??json({error:'Creation failed.'},503);
 }
 if(u.pathname==='/api/client-publish'&&(!m.verified||!env.memberPublishing))throw new Problem(403,m.verified?'Publication is not enabled for this hostname.':'Verify your Nanonetes email before publishing.');
 return await handleClientAuthoring(new Request(u,req),store)??json({error:'Not found'},404);
 }catch(e){return fail(e);}}
export async function recoveryKey(env:PlatformEnv,m:Member){const k='members/'+m.owner+'/recovery-key';let saved=await record<string>(env.state,k);if(!saved){const key=secret()+secret().slice(0,16);await write(env.state,k,key,null);saved=await record<string>(env.state,k);}if(!saved)return json({error:'Recovery unavailable.'},503);return json({workspaceId:m.owner,key:saved.value});}
export async function memberPreview(req:Request,env:PlatformEnv,m:Member,canon:StudioBaselineBucket){const u=new URL(req.url);if(!u.pathname.startsWith('/member/preview/'))return null;u.pathname='/client-sites/'+u.pathname.slice('/member/preview/'.length);return await handleClientAuthoring(new Request(u,req),await ownerStorage(env,m.owner,'',canon));}
export async function memberWebsite(req:Request,env:PlatformEnv,lookupHost?:string){const u=new URL(req.url);const label=u.hostname.split('.')[0]||'';if(!lookupHost&&(!ADDRESS.test(label)||u.hostname!==label+'.nanonetes.com'))return null;if(!['GET','HEAD'].includes(req.method))return json({error:'Method not allowed'},405);if(req.headers.get('service-worker')==='script')return json({error:'Service workers are unavailable on member sites.'},403);
 const a=await record<Assignment>(env.state,key(lookupHost??u.hostname));if(!env.memberPublishing||!a?.value.owner)return new Response('Site not published.',{status:404,headers:{'x-webnetes-member':'unpublished','cache-control':'no-store'}});
 const store=await ownerStorage(env,a.value.owner,a.value.id);const publicURL=new URL(u);if(lookupHost)publicURL.hostname=a.value.id+'.nanonetes.com';store.hosts=new Map([[publicURL.hostname,a.value.id]]);
 // No request cookies, referrer, authorization headers or account information enter a member site.
 const r=await readPublishedClient(new Request(publicURL,{method:req.method}),store);if(!r)return new Response('Site not published.',{status:404,headers:{'x-webnetes-member':'unpublished','cache-control':'no-store'}});const h=new Headers(r.headers);h.delete('set-cookie');h.set('referrer-policy','no-referrer');h.set('x-content-type-options','nosniff');
 if(h.get('content-type')?.startsWith('text/html'))h.set('content-security-policy',"sandbox allow-scripts allow-forms allow-popups; default-src 'none'; script-src 'unsafe-inline' https:; style-src 'unsafe-inline' https:; img-src https: data: blob:; font-src https: data:; media-src https: data:; frame-src https://nanonetes.com/platform/embed/ https://www.nanonetes.com/platform/embed/ about:; connect-src 'none'; form-action 'none'; object-src 'none'; worker-src 'none'; base-uri 'none'");
 return new Response(r.body,{status:r.status,headers:h});}
