import { type Member, type PlatformEnv, ownerStorage } from './members.ts';
import {fail,input,json,Problem,record,sameOrigin,secret,write} from './storage.ts';
export interface DomainEnv {CUSTOM_HOSTNAME_TOKEN?:string;CUSTOM_HOSTNAME_ZONE?:string;SAAS_CNAME?:string;CUSTOM_ROUTING_ACTIVE?:string}
interface Claim {owner:string;project:string;host:string;challenge:string;providerId?:string;active:boolean;checked:number;routeCode?:string}
const valid=(h:string)=>h.length<=253&&/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(h)&&!h.endsWith('.nanonetes.com')&&h!=='nanonetes.com'&&!['localhost','local','internal','invalid','test','example','onion'].includes(h.split('.').pop()!);
const enabled=(e:DomainEnv)=>e.CUSTOM_ROUTING_ACTIVE==='1'&&!!e.CUSTOM_HOSTNAME_TOKEN&&!!e.CUSTOM_HOSTNAME_ZONE&&!!e.SAAS_CNAME;
async function dns(name:string,type:'TXT'|'CNAME'){
 const url=new URL('https://cloudflare-dns.com/dns-query');url.search=new URLSearchParams({name,type}).toString();const r=await fetch(url,{headers:{accept:'application/dns-json'},redirect:'manual',signal:AbortSignal.timeout(5000)});
 if(!r.ok)throw new Problem(503,'DNS lookup unavailable. Retry later.');const j=await r.json() as {Status:number;Answer?:{name:string;type:number;data:string}[]};
 return j.Status===0?(j.Answer||[]).filter(a=>a.name.replace(/\.$/,'').toLowerCase()===name&&a.type===(type==='TXT'?16:5)).map(a=>a.data.replace(/^"|"$/g,'').replace(/\.$/,'')):[];
}
export async function domainProof(req:Request,env:PlatformEnv&DomainEnv){const u=new URL(req.url);if(req.method!=='GET'||u.protocol!=='https:'||u.pathname!=='/.well-known/webnetes-route'||!enabled(env)||!valid(u.hostname))return null;
 const v=await record<Claim>(env.state,'platform/custom-owner/'+u.hostname);if(!v?.value.routeCode||v.value.checked+600000<Date.now())return new Response(null,{status:404});
 return new Response('Webnetes HTTPS route confirmation\n\n'+v.value.routeCode+'\n\nEnter this code in your own Studio workspace. It cannot sign in or publish a site.',{headers:{'content-type':'text/plain; charset=utf-8','cache-control':'no-store','referrer-policy':'no-referrer','x-content-type-options':'nosniff'}});
}
export async function domains(req:Request,env:PlatformEnv&DomainEnv,m:Member){try{
 sameOrigin(req);const u=new URL(req.url);if(req.method!=='POST'||u.search)throw new Problem(400,'Expected a domain management POST.');if(!m.verified)throw new Problem(403,'Verify your email before connecting a domain.');
 const b=await input(req,1200),h=String(b.host||'').trim().toLowerCase(),project=String(b.project||'');if(!valid(h)||!/^[a-z0-9-]{1,63}$/.test(project))throw new Problem(400,'Enter a valid public DNS hostname and site.');
 const s=await ownerStorage(env,m.owner,project);const list=await record<{id:string}[]>(s.state,'v1/created.json');if(!list?.value.some(p=>p.id===project))throw new Problem(404,'Unknown site.');
 const k='member-domain/'+m.owner+'/'+project,old=await record<Claim>(env.state,k),global='platform/custom-owner/'+h;
 if(u.pathname==='/member/domains'){
   if(old&&old.value.host!==h)throw new Problem(409,'This site already has a domain request. Disconnect it with support before changing hosts.');const c=old?.value||{owner:m.owner,project,host:h,challenge:secret(),active:false,checked:0};if(!old&&!await write(env.state,k,c,null))throw new Problem(409,'Request changed. Reload.');
   return json({hostname:h,instructions:'Add TXT _webnetes.'+h+' with value webnetes='+c.challenge+'. '+(enabled(env)?'Your CNAME target is '+env.SAAS_CNAME+'. Wait for certificate instructions before moving live traffic.':'The platform has not enabled custom HTTPS provisioning. Do not move your live DNS yet.')});
 }
 if(!old||old.value.host!==h)throw new Problem(404,'No matching domain request.');const c=old.value;
 const txt=await dns('_webnetes.'+h,'TXT');if(!txt.includes('webnetes='+c.challenge))return json({active:false,message:'Ownership not verified. Keep the exact TXT record and retry after DNS propagation.'});
 if(!enabled(env))return json({active:false,message:'TXT ownership verified. The platform has not enabled custom-hostname routing and HTTPS provisioning. Keep live DNS unchanged.'});
 const claimed=await record<Claim>(env.state,global);if(claimed&&(claimed.value.owner!==m.owner||claimed.value.project!==project))throw new Problem(409,'This hostname is reserved for another project.');
 if(u.pathname.endsWith('/confirm')){
  if(!claimed||!c.routeCode||b.proof!==c.routeCode||claimed.value.routeCode!==c.routeCode||c.checked+600000<Date.now())throw new Problem(409,'Check HTTPS and use the current route confirmation code.');
  const active={...c,active:true,checked:Date.now(),routeCode:undefined};if(!await write(env.state,global,active,claimed.tag))throw new Problem(409,'Domain changed. Retry.');if(!await write(env.state,k,active,old.tag))throw new Problem(409,'Refresh the domain status.');return json({active:true,message:'Verified: this HTTPS hostname serves only your published site. Recheck ownership within seven days to renew this binding.'});
 }
 if(!claimed&&!await write(env.state,global,c,null))throw new Problem(409,'Hostname reservation changed.');
 const endpoint='https://api.cloudflare.com/client/v4/zones/'+encodeURIComponent(env.CUSTOM_HOSTNAME_ZONE!)+'/custom_hostnames',headers={authorization:'Bearer '+env.CUSTOM_HOSTNAME_TOKEN,'content-type':'application/json'};
 const fb=await fetch(endpoint+'/fallback_origin',{headers,redirect:'manual',signal:AbortSignal.timeout(7000)});if(!fb.ok)throw new Problem(503,'Cannot verify the platform fallback origin. No traffic was switched.');const fallback=await fb.json() as {success:boolean;result?:{status:string;origin:string}};if(!fallback.success||fallback.result?.status!=='active'||!fallback.result.origin)throw new Problem(503,'The platform fallback origin is not active.');
 const r=await fetch(c.providerId?endpoint+'/'+encodeURIComponent(c.providerId):endpoint,{method:c.providerId?'GET':'POST',headers,redirect:'manual',signal:AbortSignal.timeout(8000),...(c.providerId?{}:{body:JSON.stringify({hostname:h,ssl:{method:'txt',type:'dv'}})})});const j=await r.json() as {success:boolean;result?:{id:string;hostname:string;status:string;ssl?:{status:string;validation_records?:{txt_name?:string;txt_value?:string}[]};ownership_verification?:{name:string;value:string}}};if(!r.ok||!j.success||j.result?.hostname!==h)throw new Problem(503,'Provider has not accepted this hostname. No traffic was switched.');
 const z=j.result,cname=(await dns(h,'CNAME')).some(x=>x.toLowerCase()===env.SAAS_CNAME!.toLowerCase());const ready=z.status==='active'&&z.ssl?.status==='active'&&cname;c.providerId=z.id;c.checked=Date.now();c.active=ready&&c.active;if(ready&&!c.active)c.routeCode=secret();else delete c.routeCode;
 if(!await write(env.state,k,c,old.tag))throw new Problem(409,'Domain status changed. Check again.');const curr=await record<Claim>(env.state,global);if(!curr||curr.value.owner!==m.owner||curr.value.project!==project||!await write(env.state,global,c,curr.tag))throw new Problem(409,'Hostname state changed. Retry.');
 return json({active:c.active,proofUrl:c.routeCode?'https://'+h+'/.well-known/webnetes-route':null,message:c.active?'Verified and active.':ready?'DNS and certificate are active. Open https://'+h+'/.well-known/webnetes-route and enter its confirmation code.':'Awaiting DNS or certificate activation. '+(z.ownership_verification?'Provider TXT '+z.ownership_verification.name+' = '+z.ownership_verification.value+'. ':'')+(z.ssl?.validation_records||[]).map(x=>'TLS TXT '+x.txt_name+' = '+x.txt_value).join('; ')+' CNAME target: '+env.SAAS_CNAME});
 }catch(e){return fail(e);}}
export async function customTarget(host:string,env:PlatformEnv&DomainEnv){if(!enabled(env)||!valid(host))return null;const c=await record<Claim>(env.state,'platform/custom-owner/'+host);return c?.value.active&&c.value.host===host&&Date.now()-c.value.checked<7*86400000?c.value.project+'.nanonetes.com':null;}
