import { guides,marketing } from '../workers/platform/marketing.ts';
import { publicPlatform } from '../workers/platform/public.ts';
import type { PlatformEnv } from '../workers/platform/members.ts';
import type { ExpiringStore } from '../workers/platform/storage.ts';
const assets={async fetch(req:Request){const p=new URL(req.url).pathname;try{return new Response(await Deno.readFile('public'+p));}catch{return new Response(null,{status:404});}}};
function check(value:unknown,msg:string):asserts value {if(!value)throw Error(msg);}
Deno.test('same-origin branding and native account behavior on all eight public guides',async()=>{
  for(const host of ['nanonetes.com','www.nanonetes.com'])for(const guide of ['home',...guides] as const){const r=await marketing(new Request('https://'+host+'/'),assets,guide),s=await r.text();check(r.status===200,'missing guide');check(s.includes('/assets/brand/auth.js')&&s.includes('id="auth-dialog"'),'missing account chrome');check(s.includes('brand=www')===(host.startsWith('www.')),'wrong Studio return origin');check((r.headers.get('content-security-policy')||'').includes("frame-ancestors 'none'"),'missing framing policy');check(!s.includes('<!--PRICES-->'),'unrendered placeholder');}
});
Deno.test('local prices: India, fallback USD and no currency lookup on the homepage',async()=>{
  for(const [country,currency] of [['IN','INR'],['ZZ','USD']]){const req=Object.assign(new Request('https://www.nanonetes.com/platform/pricing/'),{cf:{country}});const s=await(await marketing(req,assets,'pricing')).text();check(s.includes('data-currency="'+currency+'"'),'wrong currency');check((s.match(/<button disabled>Subscribe/g)||[]).length===4,'paid checkout enabled');check(s.includes('No charge or checkout'),'missing illustration disclosure');}
  const r=await marketing(new Request('https://nanonetes.com/'),{fetch(req){check(!req.url.includes('/data/'),'homepage queried price book');return assets.fetch(req);}},'home');check(r.ok,'home unavailable');
});
Deno.test('overview routes, trailing-slash redirects, HEAD and allowlist',async()=>{
  const env={ASSETS:assets} as PlatformEnv,ttl={} as ExpiringStore,base='https://www.nanonetes.com';
  for(const g of guides){const path='/platform/'+g;const canonical=await publicPlatform(new Request(base+path+'?ref=guide'),env,ttl);check(canonical?.status===308&&canonical.headers.get('location')===base+path+'/?ref=guide','not canonical');const head=await publicPlatform(new Request(base+path+'/',{method:'HEAD'}),env,ttl);check(head?.status===200&&!(await head.text()),'HEAD returned a body');}
  for(const p of ['/platform/data/currency.json','/platform/guides/pricing.html','/platform/plates/unknown.png'])check((await publicPlatform(new Request(base+p),env,ttl))?.status===404,'unlisted asset exposed');
  check((await publicPlatform(new Request(base+'/platform/home.html'),env,ttl))?.headers.get('location')===base+'/','old landing URL broken');
});
