// Loopback-only editorial preview. Private assets and mutation handlers are never mounted.
import {guides,marketing} from '../workers/platform/marketing.ts';
import {knowledgePage} from '../workers/platform/knowledge.ts';
import {mcp} from '../workers/platform/agents.ts';
import type {PlatformEnv} from '../workers/platform/members.ts';
const root=new URL('../public/',import.meta.url), brand='https://nanonetes.com';
const mime:Record<string,string>={js:'text/javascript',css:'text/css',png:'image/png',json:'application/json',html:'text/html',md:'text/markdown',mjs:'text/javascript'};
const assets={async fetch(req:Request){const path=new URL(req.url).pathname.slice(1);if(!/^[\w./-]+$/.test(path)||path.includes('..'))return new Response(null,{status:404});try{const b=await Deno.readFile(new URL(path,root));return new Response(b,{headers:{'content-type':mime[path.split('.').pop()!]||'application/octet-stream'}});}catch{return new Response(null,{status:404});}}};
Deno.serve({hostname:'127.0.0.1',port:8895},async req=>{const u=new URL(req.url), path=u.pathname;
  if(u.host!=='127.0.0.1:8895'&&u.host!=='localhost:8895')return new Response(null,{status:403});
  if(path==='/platform/mcp'&&req.method==='POST'&&req.headers.get('origin')===u.origin&&!req.headers.has('authorization')){
    return mcp(new Request(brand+path,{method:'POST',headers:{'content-type':'application/json','accept':'application/json, text/event-stream'},body:req.body}),{ASSETS:assets} as PlatformEnv);
  }
  if(!['GET','HEAD'].includes(req.method))return new Response(null,{status:405});
  const branded=new Request(brand+path+u.search,{method:req.method});const guide=guides.find(g=>path==='/platform/'+g+'/');
  if(path==='/'||guide)return marketing(branded,assets,guide||'home');
  if(path==='/platform/knowledge/'||/^\/platform\/knowledge\/(entity|source)\/[\w-]+$/.test(path))return knowledgePage(new URL(branded.url),assets);
  if(/^\/assets\/brand\/(site-nav\.css|site-nav\.js)$/.test(path))return assets.fetch(branded);
  if(path==='/platform/sdk/10.12.2/LICENSE.txt'||/^\/platform\/sdk\/10\.12\.2\/firebase-(app|auth)\.js$/.test(path)||/^\/platform\/(guide\.css|explore\.css|site-nav\.css|site-nav\.js|explore\.js|surface\.js|site\.css|menu\.js|theme\.js|agent-bridge\.mjs|skills\/(webnetes|mindlink)\/SKILL\.md|plates\/(lateral|anterior|superior)\.png|plates\/surface\.bin)$/.test(path)||/^\/assets\/brand\/(auth|firebase-config)\.js$/.test(path))return assets.fetch(branded);
  if(/^\/(instruments|brain|regions|account)(\/|$)/.test(path)||/^\/platform\/(assignments|embed|privacy)\//.test(path))return Response.redirect(branded.url,302);
  return new Response('Not part of the editorial preview.',{status:404});
});
