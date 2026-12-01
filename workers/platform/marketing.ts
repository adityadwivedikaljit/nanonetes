import { data, esc, type PublicAssets } from './knowledge.ts';

export const guides = ['instruments','regions','brain','mindlink','studio','agents','pricing'] as const;
export type Guide = 'home' | typeof guides[number];
const plans = [
  ['Free',0,'Public instruments, atlas and knowledge records; a personal workspace.'],
  ['Practitioner',10,'Proposed: individual practice publishing and instrument invitations.'],
  ['Practice',40,'Proposed: team site management and shared instrument collections.'],
  ['Research',100,'Proposed: cohort workspaces and reproducible research exports.'],
  ['Institution',200,'Proposed: multi-team governance and organisation-level controls.'],
] as const;
interface PriceBook { asOf:string; countries:Record<string,string>; rates:Record<string,number> }
async function priceList(req:Request,assets:PublicAssets) {
  const book=await data<PriceBook>(assets,'currency.json');
  const country=(req as Request & {cf?:{country:string}}).cf?.country || '';
  const local=book.countries[country] || 'USD', rate=book.rates[local] || 1, code=book.rates[local]?local:'USD';
  const fmt=new Intl.NumberFormat('en',{style:'currency',currency:code,maximumFractionDigits:0,minimumFractionDigits:0});
  return plans.map(([name,usd,desc])=>`<article class="plan" data-currency="${esc(code)}" data-monthly="${Math.round(usd*rate)}"><h3>${name}</h3><strong>${fmt.format(usd*rate)}${usd?' / month':''}</strong><p>${desc}${usd&&code!=='USD'?` <small>USD $${usd} base.</small>`:''}</p>${usd?`<button disabled>Subscribe to ${name}</button>`:'<a href="/account/">Open an account</a>'}</article>`).join('')+`<p class="note">${code==='USD'?'Prices shown in USD.':'Estimated '+esc(code)+' equivalents for your country from the published '+esc(book.asOf)+' rate.'} No charge or checkout. <a href="https://www.exchangerate-api.com/">Exchange rate source</a>.</p>`;
}
const csp=["default-src 'none'","script-src 'self' 'sha256-86FdJuDrlxbTLH+fWdiK6B/jL5t7kCH//2PEk29k1UQ=' https://apis.google.com", "connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://nanonetes.firebaseapp.com https://auth.nanonetes.com", "frame-src https://nanonetes.firebaseapp.com https://accounts.google.com", "style-src 'self'", "img-src 'self' data:", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'"].join('; ');
export async function marketing(req:Request,assets:PublicAssets,guide:Guide){
  const file=guide==='home'?'home.html':'guides/'+guide+'.html';
  const r=await assets.fetch(new Request('https://nanonetes.com/platform/'+file));
  if(!r.ok)return new Response('This guide is temporarily unavailable.',{status:503,headers:{'cache-control':'no-store'}});
  const headers={'content-type':'text/html; charset=utf-8','content-security-policy':csp,'cache-control':'private, no-store','referrer-policy':'strict-origin','x-content-type-options':'nosniff','permissions-policy':'camera=(), microphone=(), geolocation=()'};
  if(req.method==='HEAD')return new Response(null,{headers});
  let html=await r.text();
  if(guide==='pricing')html=html.replace('<!--PRICES--><!--/PRICES-->',await priceList(req,assets));
  if(new URL(req.url).hostname==='www.nanonetes.com')html=html.replace(/href="https:\/\/studio\.nanonetes\.com\/member\/([^"#]*)"/g,(_,tail:string)=>`href="https://studio.nanonetes.com/member/${tail}${tail?'&amp;':'?'}brand=www"`);
  return new Response(html,{headers});
}
