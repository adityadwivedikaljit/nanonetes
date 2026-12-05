import { data, esc, type PublicAssets } from './knowledge.ts';
import { withAdminNav, withAuthSlot } from './admin-nav.ts';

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
// The faces are served from this origin (/assets/fonts); the zone's own Web
// Analytics beacon is admitted like on every other page of the domain, so the
// guide pages stop reporting a refused request in the console.
const csp=["default-src 'none'","script-src 'self' 'sha256-86FdJuDrlxbTLH+fWdiK6B/jL5t7kCH//2PEk29k1UQ=' https://apis.google.com https://static.cloudflareinsights.com", "connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://nanonetes.firebaseapp.com https://auth.nanonetes.com https://cloudflareinsights.com", "frame-src https://nanonetes.firebaseapp.com https://accounts.google.com", "style-src 'self'", "font-src 'self'", "img-src 'self' data:", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'"].join('; ');
/**
 * `admin` is the one thing that may differ between two visitors' responses, and
 * it is decided by the caller (publicPlatform → proveAdmin) from the company
 * session, never by a header the client controls. Omitting it means "not
 * proved": the page is then returned exactly as authored, marker and all.
 */
export async function marketing(req:Request,assets:PublicAssets,guide:Guide,admin=false,email:string|null=null){
  const file=guide==='home'?'home.html':'guides/'+guide+'.html';
  const r=await assets.fetch(new Request('https://nanonetes.com/platform/'+file));
  if(!r.ok)return new Response('This guide is temporarily unavailable.',{status:503,headers:{'cache-control':'no-store'}});
  // Private, and revalidated every time: nothing shared stores a page that
  // varies by country. "no-store" would also bar the page from the back/forward
  // cache, which makes Back a full reload and rules out a cross-document
  // view transition.
  const headers={'content-type':'text/html; charset=utf-8','content-security-policy':csp,'cache-control':'private, no-cache','referrer-policy':'strict-origin','x-content-type-options':'nosniff','permissions-policy':'camera=(), microphone=(), geolocation=()'};
  if(req.method==='HEAD')return new Response(null,{headers});
  let html=await r.text();
  if(guide==='pricing')html=html.replace('<!--PRICES--><!--/PRICES-->',await priceList(req,assets));
  if(new URL(req.url).hostname==='www.nanonetes.com')html=html.replace(/href="https:\/\/studio\.nanonetes\.com\/member\/([^"#]*)"/g,(_,tail:string)=>`href="https://studio.nanonetes.com/member/${tail}${tail?'&amp;':'?'}brand=www"`);
  return new Response(withAdminNav(withAuthSlot(html,email),admin),{headers});
}
