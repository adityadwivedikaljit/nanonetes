(()=>{var d=class extends Error{};var G=e=>e.replaceAll("&#x27;","'").replaceAll("&#39;","'").replaceAll("&quot;",'"').replaceAll("&amp;","&"),H=e=>e.replaceAll("&","&amp;").replaceAll("'","&#x27;").replaceAll('"',"&quot;"),Z=e=>e.replace(/\[([^\]]+)\]\((https?:[^\s)'"<>]+)\)/g,'<a href="$2" rel="noopener">$1</a>'),Q=e=>e.replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g,"[$2]($1)");function J(e,t,n){throw new d(`component "${e}" drifted in ${t}: ${n}`)}function ce(e,t,n,i){let r=e.match(new RegExp(t.source,t.flags.replace("g","")));return r||J(n,i,"region not found"),r[0]}var ve=["site","stack"],$e=/<header class="site[^"]*">[\s\S]*?<\/header>/,St=/<span class="brand-mark">([^<]*)<\/span>/,zt=/<span><strong>([\s\S]*?)<\/strong><br>/,Ct=/<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">([^<]*)<\/small>/,Tt=/<a class="brand" href="([^"]*)">/,Rt=/<nav class="site-nav" aria-label="([^"]*)">/,Et=/<a href="([^"]*)">([^<]*)<\/a>/g;function Se(e,t){return ce(e,$e,"navbar",t)}function At(e,t){let n=$e.test(e)&&e.match(/^<header/)?.index===0?e:Se(e,t),i=(h,C)=>{let T=n.match(h);return(!T||T[1]===void 0)&&J("navbar",t,`field "${C}" not found`),T[1]},r=n.match(Rt);r||J("navbar",t,'field "nav" not found');let s=r.index+r[0].length,o=n.indexOf("</nav>",s);o<0&&J("navbar",t,'field "nav" not closed');let u=[...n.slice(s,o).matchAll(Et)].map(h=>({href:G(h[1]),label:G(h[2])}));return u.length||J("navbar",t,"nav has no links"),{brandHref:G(i(Tt,"brand href")),mark:G(i(St,"mark")),name:G(i(zt,"name")),craftUpper:G(i(Ct,"craft")),navLabel:G(r[1]),links:u}}function Ot(e){let t=e.links.map(n=>`<a href="${H(n.href)}">${H(n.label)}</a>`).join("");return`<header class="site">
  <a class="brand" href="${H(e.brandHref)}"><span class="brand-mark">${H(e.mark)}</span>
    <span><strong>${H(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${H(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${H(e.navLabel)}">
    ${t}
  </nav>
</header>`}function Lt(e){let t=e.links.map(i=>`<a href="${H(i.href)}">${H(i.label)}</a>`).join("");return`<header class="site stack">
  <style>header.site.stack{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}header.site.stack .site-nav{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}</style>
  <a class="brand" href="${H(e.brandHref)}"><span class="brand-mark">${H(e.mark)}</span>
    <span><strong>${H(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${H(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${H(e.navLabel)}">
    ${t}
  </nav>
</header>`}function ke(e,t="site"){return t==="site"?Ot(e):t==="stack"?Lt(e):J("navbar","(render)",`unknown variant "${t}" (known: ${ve.join(", ")})`)}var ze={kind:"navbar",variants:ve,tokens:["--soft"],extract:At,render:ke,apply(e,t,n,i="site"){let r=Se(e,n),s=ke(t,i);return r===s?e:e.replace(r,()=>s)}};var Pt=(e,t)=>`<style>[data-component="${e}"]{container-type:inline-size;display:block}</style>
<div data-component="${e}">
${t}
</div>`,le=(e,t,n,i,r,s,o)=>({kind:e,name:t,category:n,variants:i,propSpecs:r,defaults:s,render:(u,h)=>Pt(e,o.render(u,h)),extract:(u,h)=>o.extract(u,h??"catalog")});var It=`<style>
[data-component="navbar"]{border-bottom:1px solid var(--line,rgba(0,0,0,.15));padding:14px 20px;display:flex;align-items:baseline;gap:14px}
[data-component="navbar"] .brand{text-decoration:none;font-family:var(--display,Georgia,serif);font-size:1.05rem}
[data-component="navbar"] .brand strong{font-weight:650}
[data-component="navbar"] nav{margin-inline-start:auto;display:flex;gap:10px}
[data-component="navbar"] nav a{text-decoration:none;font-family:var(--label,system-ui,sans-serif);font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;color:var(--soft,rgba(0,0,0,.6))}
[data-component="navbar"] nav a:hover{color:var(--accent,currentColor)}
</style>`,Ce=(()=>{let e=le("navbar","Navigation","Headers",["site","stack"],[{name:"name",tier:"recommended",type:"text",label:"Business name",description:"The business name the header opens every page with."},{name:"links",tier:"recommended",type:"list",label:"Nav items",item:{name:"link",tier:"recommended",type:"text",label:"Link",description:"One menu entry \u2014 the label shown in the nav and the anchor it opens."},description:"The menu across the top, in order \u2014 each entry's label and the section it scrolls to."},{name:"craftUpper",tier:"advanced",type:"text",label:"Craft line (small caps)",description:"The small-caps craft line beside the name \u2014 the trade, in capitals."}],()=>({brandHref:"#top",mark:"YM",name:"Your Business Name",craftUpper:"YOUR CRAFT LINE",navLabel:"Site",links:[{label:"Story",href:"#story"}]}),ze),t=e.render;return e.render=(n,i)=>It+t(n,i),e})();var ae=["atelier","centered","split","editorial","ledger"],Nt={atelier:"section.hero.atelier{display:flex;flex-direction:column;gap:30px;max-width:760px}",centered:"section.hero.centered{display:flex;flex-direction:column;align-items:center;text-align:center}",split:"section.hero.split{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}",editorial:"section.hero.editorial{display:grid;gap:34px}",ledger:"section.hero.ledger{display:grid;gap:26px;border-left:3px solid var(--accent);padding-left:26px}"},jt=/<section class="hero[^"]*">[\s\S]*?<\/section>/,Dt=/<p class="kicker">([\s\S]*?)<\/p>/,Ht=/<h1>([\s\S]*?)<\/h1>/,Ft=/<p class="lede">([\s\S]*?)<\/p>/,Bt=/<div class="facts mono">\s*<span>([\s\S]*?)<\/span>/,Mt=/<a class="(btn[^"]*)" href="([^"]*)">([^<]*)<\/a>/g;function Te(e,t){return ce(e,jt,"hero",t)}function Re(e,t){let n=/<section class="hero/.test(e)&&/^<section class="hero/.test(e.trim())?e:Te(e,t),i=n.match(/<section class="(hero[^"]*)"/)?.[1];i||J("hero",t,"section class not found");let r=i.split(/\s+/);(r[0]!=="hero"||r.length!==2)&&J("hero",t,`class "${i}" is not "hero <variant>"`);let s=ae.find(h=>h===r[1]);s||J("hero",t,`unknown variant "${r[1]}"`);let o=(h,C)=>{let T=n.match(h);return(!T||T[1]===void 0)&&J("hero",t,`field "${C}" not found`),T[1]},u=[...n.matchAll(Mt)].map(h=>({cls:G(h[1]),href:h[2],label:G(h[3])}));return u.length||J("hero",t,"no actions found"),{variant:s,veil:n.includes('class="hero-veil"'),kicker:G(o(Dt,"kicker")),headline:G(o(Ht,"headline")),lede:G(Q(o(Ft,"lede"))),credentials:G(o(Bt,"credentials")),actions:u}}function Ee(e){let t=e.actions.map(i=>`      <a class="${H(i.cls)}" href="${i.href}">${H(i.label)}</a>`).join(`
`),n=e.veil?`      <div class="hero-veil" aria-hidden="true"></div>
`:"";return`<section class="hero ${e.variant}">
`+n+`    <p class="kicker">${H(e.kicker)}</p>
    <h1>${H(e.headline)}</h1>
    <p class="lede">${Z(H(e.lede))}</p>
    <div class="facts mono">
      <span>${H(e.credentials)}</span>
    </div>
    <div class="actions">
${t}
    </div>
  </section>`}function Ae(e){let t=`<style>${Nt[e.variant]}</style>`;return Ee(e).replace(`<section class="hero ${e.variant}">
`,`<section class="hero ${e.variant}">
      ${t}
`)}function Wt(e,t){return Re(e,t).variant}function Vt(e,t,n,i){let r=i??t.variant;ae.includes(r)||J("hero",n,`unknown variant "${r}" (known: ${ae.join(", ")})`);let s=Te(e,n);if(Wt(s,n)===r)return e;let o=Ae({...t,variant:r});return s===o?e:e.replace(s,()=>o)}var Oe={kind:"hero",variants:ae,tokens:["--accent","--soft"],extract:Re,render:(e,t)=>{let n=t??e.variant;return ae.includes(n)||J("hero","(render)",`unknown variant "${t}"`),Ae({...e,variant:n})},apply:(e,t,n,i)=>Vt(e,t,n,i),renderShipped:Ee};var _t={arch:'<svg viewBox="0 0 400 500" style="right:4%;top:12%;width:min(38%,340px);opacity:.9" aria-hidden="true"><path d="M200 40 C 90 40 40 140 40 250 L 40 460 L 360 460 L 360 250 C 360 140 310 40 200 40 Z" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".55"/><path d="M200 80 C 120 80 80 160 80 255 L 80 460" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".35"/><circle cx="200" cy="190" r="52" fill="var(--accent)" opacity=".12"/><circle cx="200" cy="190" r="26" fill="var(--accent)" opacity=".2"/></svg>',sun:'<svg viewBox="0 0 300 300" style="right:6%;top:8%;width:min(30%,260px)" aria-hidden="true"><circle cx="150" cy="150" r="70" fill="var(--accent)" opacity=".14"/><circle cx="150" cy="150" r="46" fill="var(--accent)" opacity=".2"/><line x1="150" y1="14" x2="150" y2="46" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="150" y1="254" x2="150" y2="286" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="14" y1="150" x2="46" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="254" y1="150" x2="286" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="54" y1="54" x2="77" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="223" y1="223" x2="246" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="246" y1="54" x2="223" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="77" y1="223" x2="54" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/></svg>',waves:'<svg viewBox="0 0 600 240" style="left:0;bottom:0;width:100%;opacity:.5" aria-hidden="true" preserveAspectRatio="none"><path d="M0 160 C 100 100 200 220 300 160 C 400 100 500 220 600 160 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".08"/><path d="M0 190 C 100 130 200 250 300 190 C 400 130 500 250 600 190 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".12"/><path d="M0 120 C 100 60 200 180 300 120 C 400 60 500 180 600 120" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".3"/></svg>',grid:'<svg viewBox="0 0 400 400" style="right:4%;top:10%;width:min(32%,300px);opacity:.5" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="70" y1="0" x2="70" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="140" y1="0" x2="140" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="210" y1="0" x2="210" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="280" y1="0" x2="280" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="350" y1="0" x2="350" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="70" x2="400" y2="70" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="140" x2="400" y2="140" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="210" x2="400" y2="210" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="280" x2="400" y2="280" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="350" x2="400" y2="350" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><circle cx="210" cy="210" r="90" fill="none" stroke="var(--accent)" stroke-width="1.4" opacity=".5"/><circle cx="210" cy="210" r="60" fill="var(--accent)" opacity=".08"/></svg>'},Ut={atelier:"arch",centered:"sun",split:"grid",editorial:"waves",ledger:"grid"},Le=(()=>{let e=le("hero","Hero Section","Sections",["atelier","centered","split","editorial","ledger"],[{name:"headline",tier:"recommended",type:"text",label:"Headline",description:"The page's opening line \u2014 the largest words on the site, set as the h1."},{name:"actions",tier:"recommended",type:"list",label:"Buttons",item:{name:"action",tier:"recommended",type:"text",label:"Button",description:"One call-to-action - the label on the button and where it points."},description:"The hero call-to-action buttons, in order."},{name:"lede",tier:"recommended",type:"longtext",label:"Lede",description:"The sentence under the headline \u2014 what you do, in one breath."},{name:"variant",tier:"recommended",type:"enum",label:"Chrome",options:["atelier","centered","split","editorial","ledger"],description:"Which chrome dresses the hero \u2014 the layout and ornament the headline sits in."},{name:"veil",tier:"advanced",type:"enum",label:"Veil",options:["on","off"],description:"A soft accent glow layered behind the headline \u2014 'off' keeps the background plain."}],()=>({variant:"atelier",veil:!1,kicker:"THE MAKING",headline:"Rooms that hold lives.",lede:"Measured, made, handed over.",credentials:"SINCE 2012",actions:[{cls:"btn primary",href:"#contact",label:"Begin with a plan"}]}),Oe),t=e.render;return e.render=(n,i)=>{let r=t(n,i),s=i??n.variant??"atelier",o=_t[Ut[s]??"arch"]??"";return r.replace(/(<section class="hero [^"]*">)/,`$1
      <div class="hero-art">${o}</div>`)},e})();var K={xs:480,sm:768,md:1024,lg:1280,xl:1536};var a=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),m=e=>e.split("&quot;").join('"').split("&lt;").join("<").split("&gt;").join(">").split("&amp;").join("&"),Pe=e=>String(e).replace(/\B(?=(\d{3})+(?!\d))/g,","),D=(e,t)=>`<style>
@layer nn-${e} {
  .nn-${e} {
    container-type: inline-size;
    display: block;
    font-family: var(--body, Georgia, serif);
    color: var(--ink, inherit);
    & .band-title {
      display: flex;
      align-items: center;
      gap: 14px;
      margin: 0 0 20px;
      font-family: var(--display, Georgia, serif);
      font-weight: 400;
      font-size: clamp(1.7rem, 4vw, 2.3rem);
      line-height: 1.12;
      &::before { content: ""; width: 9px; height: 9px; transform: rotate(45deg); background: var(--accent, currentColor); opacity: .55; flex: 0 0 auto; border-radius: 1px; }
      &::after { content: ""; height: 1px; flex: 0 0 44px; background: var(--accent-soft, rgba(0,0,0,.15)); }
    }
    & { background: linear-gradient(180deg, transparent 0%, var(--accent-soft, transparent) 340%, transparent 100%); }
    @media (max-width: ${K.xs}px) { & { padding-inline: 2px; } }
  }
}
@layer nn-${e} {
${t}
}
</style>
<section class="nn-${e}" data-component="${e}">`,v=e=>"</section>";var qt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title, shown with the chapter marker."},{name:"stats",tier:"recommended",type:"enum",label:"Stat rows",options:["two","three"],description:"How many rows the strip carries \u2014 two for a quiet practice, three when the numbers earn the space."},{name:"numeralScale",tier:"advanced",type:"range",label:"Numeral size (rem)",range:[1.6,3.4],step:.1,unit:"rem",description:"How large the stat numerals render, in rem."}],Ie={kind:"proof",name:"Stats",category:"Sections",variants:["rows"],propSpecs:qt,defaults:()=>({heading:"The practice",stats:[{value:"8,145",label:"people follow the work"},{value:"73",label:"reels published"}]}),render:(e,t)=>{if(t!==void 0&&t!=="rows")throw new d(`citizen "proof": unknown variant "${t}" (known: "rows")`);let n=e,i=(n.stats??[]).map(r=>`    <p class="proof-row"><strong>${a(r.value)}</strong><span>${a(r.label)}</span></p>`).join(`
`);return D("proof",`.nn-proof {
  & .proof-row {
    display: flex;
    align-items: baseline;
    gap: 16px;
    padding: 14px 0;
    border-bottom: 1px solid var(--line, rgba(0,0,0,.12));
    margin: 0;
    & strong { font-weight: 400; font-size: ${n.numeralScale??2.6}rem; line-height: 1; min-width: 3.2ch; }
    & span { font-family: var(--label, system-ui, sans-serif); font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); }
  }
  /* a real :has: hover any row and the chapter marker takes the accent */
  &:has(.proof-row:hover) .band-title::after { background: var(--accent, currentColor); flex-basis: 72px; }
  @media (max-width: ${K.xs}px) { & .proof-row { gap: 10px; } }
}`)+`
  <h2 class="band-title">${a(n.heading)}</h2>
${i}
${v("proof")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new d(`citizen "proof" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<p class="proof-row"><strong>([^<]*)<\/strong><span>([^<]*)<\/span><\/p>/g)].map(i=>({value:m(i[1]??""),label:m(i[2]??"")}));return{heading:t,stats:n}}};var Gt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The section's title, drawn above the chapters with the marker beneath it."},{name:"chapters",tier:"recommended",type:"longtext",label:"Chapters",description:"The chapter bodies \u2014 each heading in small caps, its lines of prose beneath."},{name:"chapterMarker",tier:"advanced",type:"enum",label:"Chapter marker",options:["tick","none"],description:"The short accent tick under the title \u2014 'none' hides it for a quieter section."}],Ne={kind:"story",name:"Text Section",category:"Sections",variants:["chapters"],propSpecs:Gt,defaults:()=>({heading:"How we work",chapters:[{heading:"The making",lines:["A measured survey first.","Nothing is bought before the plan is agreed on paper."]}]}),render:(e,t)=>{if(t!==void 0&&t!=="chapters")throw new d(`citizen "story": unknown variant "${t}" (known: "chapters")`);let n=e,i=n.chapterMarker==="none"?"display:none":'content:"";height:1px;flex:0 0 44px;background:var(--accent-soft,rgba(0,0,0,.15))',r=(n.chapters??[]).map(s=>`    <h3>${a(s.heading)}</h3>
${(s.lines??[]).map(o=>`    <p>${Z(a(o))}</p>`).join(`
`)}`).join(`
`);return D("story",`.nn-story {
  & .band-title {
    &::after { ${i} }
    /* a real :has: a chapter heading directly after the title tightens the gap */
    &:has(+ h3) { margin-block-end: 12px; }
  }
  & h3 { font-family: var(--label, system-ui, sans-serif); font-size: .78rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); margin: 26px 0 8px; }
  & h3:first-of-type { margin-top: 0; }
  & p { margin: 0 0 14px; line-height: 1.72; }
}`)+`
  <h2 class="band-title">${a(n.heading)}</h2>
${r}
${v("story")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new d(`citizen "story" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<h3>([^<]*)<\/h3>\n((?: {4}<p>[\s\S]*?<\/p>\n?)+)/g)].map(i=>({heading:m(i[1]??""),lines:[...(i[2]??"").matchAll(/<p>([\s\S]*?)<\/p>/g)].map(r=>m(Q(r[1]??"")))}));return{heading:t,chapters:n}}};var Jt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The promise line above the ledger \u2014 what the practice takes on."},{name:"items",tier:"recommended",type:"longtext",label:"Ledger entries",description:"Each entry is a name over a line: the service in small caps, its one-sentence description below."},{name:"accentEdge",tier:"advanced",type:"enum",label:"Entry edge",options:["bottom","left"],law:"laws-over-taste",description:"Where the accent rule sits \u2014 a hairline under each entry, or a bar down the name's left edge."}],je={kind:"ledger",name:"Services List",category:"Sections",variants:["ledger"],propSpecs:Jt,defaults:()=>({heading:"What we take on",items:[{name:"Full homes",line:"Concept to handover, one accountable team."}]}),render:(e,t)=>{if(t!==void 0&&t!=="ledger")throw new d(`citizen "ledger": unknown variant "${t}" (known: "ledger")`);let n=e,i=n.accentEdge==="left"?".nn-ledger dt{border-inline-start:3px solid var(--accent,currentColor);padding-inline-start:10px}":".nn-ledger dd{border-bottom:1px solid var(--line,rgba(0,0,0,.12));padding-bottom:16px}",r=(n.items??[]).map(s=>`      <dt>${a(s.name)}</dt>
      <dd>${a(s.line)}</dd>`).join(`
`);return D("ledger",`.nn-ledger {
  margin: 22px 0 0;
  display: grid;
  & dt { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); padding-top: 16px; transition: color .2s; }
  & dd { margin: 6px 0 0; }
  /* a real :has: hovering an entry returns its name to full ink */
  &:has(dd:hover) dt { color: var(--ink, currentColor); }
  ${i}
}`)+`
  <h2 class="band-title">${a(n.heading)}</h2>
    <dl class="ledger nn-ledger">
${r}
    </dl>
${v("ledger")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new d(`citizen "ledger" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<dt>([^<]*)<\/dt>\n {6}<dd>([^<]*)<\/dd>/g)].map(i=>({name:m(i[1]??""),line:m(i[2]??"")}));return{heading:t,items:n}}};var pe=["grid","masonry","carousel"],Yt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The gallery's title, set above the reel grid."},{name:"reels",tier:"recommended",type:"longtext",label:"Reel paths",description:"Reel paths from your media folder, one per line \u2014 each video shows 4:5 inside the grid."},{name:"quotes",tier:"recommended",type:"longtext",label:"Quotes",description:"Captions worth keeping \u2014 each shows its text, the like count, and the month posted."},{name:"columns",tier:"advanced",type:"number",label:"Grid columns",range:[1,3],description:"How many reels share a row \u2014 one stacked column up to three abreast; in the carousel, how many show per view."},{name:"autoplay",tier:"advanced",type:"enum",label:"Autoplay",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 the strip drifts a reel at a time until the visitor hovers or focuses it."},{name:"arrows",tier:"advanced",type:"enum",label:"Arrows",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 prev and next arrows ride the strip; without script it still scrolls by wheel or touch."}],De="  & video { width: 100%; aspect-ratio: 4/5; object-fit: cover; display: block; border-radius: 4px; border: 1px solid var(--line, rgba(0,0,0,.12)); background: var(--card, transparent); }",He="  & .reel-quote { margin: 22px 0 0; & blockquote { margin: 0 0 6px; font-style: italic; } & figcaption { font-family: var(--label, system-ui, sans-serif); font-size: 11.5px; letter-spacing: .12em; color: var(--soft, rgba(0,0,0,.55)); } }",Fe={kind:"feed",name:"Gallery",category:"Media",variants:[...pe],propSpecs:Yt,defaults:()=>({heading:"From the feed",reels:[],quotes:[{text:"A caption worth reading, from the real feed.",likes:12,when:"Jul 2026"}],autoplay:"off",arrows:"off"}),render:(e,t)=>{let n=t??"grid";if(!pe.includes(n))throw new d(`citizen "feed": unknown layout "${t}" (known: ${pe.join(", ")})`);let i=e,r=Math.min(Math.max(i.columns??2,1),3),s=F=>String(F??"off")==="on",o=s(i.autoplay),u=s(i.arrows),h=(i.reels??[]).map((F,O)=>`        <figure class="reel">
          <video controls muted playsinline preload="metadata" aria-label="${a(i.reelLabels?.[O]||`Reel ${O+1}`)}">
            <source src="${a(F)}" type="video/mp4">
          </video>
        </figure>`).join(`
`),C=(i.quotes??[]).map(F=>`      <figure class="reel-quote">
        <blockquote><p>${a(F.text)}</p></blockquote>
        <figcaption>&#9825; ${Pe(F.likes)} &middot; ${a(F.when)}</figcaption>
      </figure>`).join(`
`),T=h?`  <div class="reel-grid">
${h}
  </div>
`:"",S="",_="";if(n==="grid")S=`  & .reel-grid {
    --nn-feed-cols: ${r};
    display: grid;
    gap: 18px;
    grid-template-columns: repeat(var(--nn-feed-cols), 1fr);
    @container (max-width: 559px) { & { grid-template-columns: 1fr; } }
    @media (max-width: ${K.xs}px) { & { gap: 12px; } }
  }
  & .reel { margin: 0; }`,_=`  <h2 class="band-title">${a(i.heading)}</h2>
${T}${C}`;else if(n==="masonry")S=`  & .reel-grid {
    --nn-feed-cols: ${r};
    column-count: var(--nn-feed-cols);
    column-gap: 18px;
    @container (max-width: 559px) { & { column-count: 1; } }
  }
  & .reel { margin: 0 0 18px; break-inside: avoid; }`,_=`  <h2 class="band-title">${a(i.heading)}</h2>
${T}${C}`;else{S=`  & .car { position: relative; }
  & .car-strip {
    --nn-feed-cols: ${r};
    display: flex;
    gap: 18px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-behavior: smooth;
    padding-bottom: 4px;
    @container (max-width: 559px) { & .reel { flex-basis: 86%; } }
  }
  & .car-strip .reel { flex: 0 0 calc((100% - (var(--nn-feed-cols) - 1) * 18px) / var(--nn-feed-cols)); scroll-snap-align: start; margin: 0; }
${u?`  & .car-arrow {
    position: absolute; top: 50%; transform: translateY(-50%); z-index: 2;
    width: 34px; height: 34px; border-radius: 50%; cursor: pointer;
    background: var(--card, #fff); border: 1px solid var(--line, rgba(0,0,0,.12));
    color: var(--ink, inherit); font-size: 18px; line-height: 1;
    display: flex; align-items: center; justify-content: center;
  }
  & .car-prev { left: -12px; }
  & .car-next { right: -12px; }
`:""}  & .reel { margin: 0; }`;let O=u&&h?`  <button class="car-arrow car-prev" type="button" aria-label="Previous reels">\u2039</button>
  <button class="car-arrow car-next" type="button" aria-label="Next reels">\u203A</button>
`:"",P="";if(h&&(u||o)){let M=[];u&&M.push('document.addEventListener("click",function(e){var b=e.target.closest?e.target.closest(".nn-feed .car-arrow"):null;if(!b)return;var st=b.closest(".nn-feed").querySelector(".car-strip");var t=st?st.querySelector(".reel"):null;if(t)st.scrollBy({left:(b.classList.contains("car-prev")?-1:1)*(t.getBoundingClientRect().width+18),behavior:"smooth"});});'),o&&M.push('setInterval(function(){if(s.matches(":hover")||s.matches(":focus-within"))return;var t=s.querySelector(".reel");if(!t)return;var m=s.scrollWidth-s.clientWidth;if(m<=0)return;var n=s.scrollLeft+t.getBoundingClientRect().width+18;s.scrollTo({left:n>m?0:n,behavior:"smooth"});},4000);'),P=`  <script>(function(){var f=document.currentScript.closest(".nn-feed");var s=f?f.querySelector(".car-strip"):null;if(!s)return;${M.join("")}})();<\/script>
`}let b=h?`  <div class="car${o?" car-play":""}">
  <div class="car-strip">
${h}
  </div>
${O}</div>
`:"";return _=`  <h2 class="band-title">${a(i.heading)}</h2>
${b}${C}`,D("feed",`.nn-feed {
${S}
${De}
${He}
}`)+`
${_}
${P}${v("feed")}`}return D("feed",`.nn-feed {
${S}
${De}
${He}
}`)+`
${_}
${v("feed")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new d(`citizen "feed" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<source src="([^"]+)" type="video\/mp4">/g)].map(h=>h[1]??""),i=[...e.matchAll(/<video [^>]*aria-label="([^"]*)">/g)].map(h=>m(h[1]??"")),r=[...e.matchAll(/<blockquote><p>([\s\S]*?)<\/p><\/blockquote>\s*<figcaption>&#9825; ([\d,]+) &middot; ([^<&]+)<\/figcaption>/g)].map(h=>({text:m((h[1]??"").replace(/<br\s*\/?>/g,`
`)),likes:Number((h[2]??"0").replace(/,/g,"")),when:(h[3]??"").trim()})),s=Number(e.match(/--nn-feed-cols:\s*(\d+)/)?.[1]??2),o=e.includes("car-play")?"on":"off",u=e.includes("car-arrow")?"on":"off";return{heading:t,reels:n,reelLabels:i,quotes:r,columns:s,autoplay:o,arrows:u}}};var Kt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the booking form."},{name:"note",tier:"recommended",type:"longtext",label:"Intro note",description:"The one-line promise under the title \u2014 what writing in earns the visitor."},{name:"cta",tier:"recommended",type:"text",label:"Button text",description:"The submit button's text \u2014 the words the visitor presses to send the form."},{name:"whatsapp",tier:"recommended",type:"text",label:"WhatsApp digits",description:"The number the WhatsApp link dials \u2014 digits only."},{name:"fieldStyle",tier:"advanced",type:"enum",label:"Field style",options:["boxed","underline"],law:"laws-over-taste",description:"How the fields draw \u2014 a boxed outline the eye can rest on (the default), or the quiet underline for bands that want to disappear."}],Be={kind:"contact",name:"Contact Form",category:"Forms",variants:["form"],propSpecs:Kt,defaults:()=>({heading:"Say hello",note:"Write two lines \u2014 the reply comes the same day.",cta:"Say hello",whatsapp:"919876543210"}),render:(e,t)=>{if(t!==void 0&&t!=="form")throw new d(`citizen "contact": unknown variant "${t}" (known: "form")`);let n=e;return D("contact",`.nn-contact {
  & .book-form {
    display: grid;
    gap: 16px;
    max-width: 520px;
    margin-top: 24px;
    & .form-label { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .18em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); transition: color .2s; }
    & .form-field { width: 100%; margin-top: 6px; font: inherit; color: inherit; background: transparent; transition: border-color .25s; }
    /* both variants live in the sheet, the ELEMENT carries the choice \u2014 a
       per-instance style must never fight another instance's block */
    & .form-field.is-boxed { border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; padding: 10px 12px; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); }
    & .form-field.is-underline { border: none; border-bottom: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 0; padding: 10px 2px; }
    & .form-field:focus { outline: none; border-color: var(--accent, currentColor); box-shadow: 0 1px 0 var(--accent, currentColor); }
    /* a real :has: the label above the focused field takes the accent */
    & .form-label:has(+ .form-field:focus) { color: var(--accent, currentColor); }
    & .form-submit { justify-self: start; margin-top: 4px; padding: 12px 28px; font: inherit; font-size: 15px; color: var(--paper, #fff); background: var(--accent, #333); border: 1px solid var(--accent, currentColor); border-radius: 100px; cursor: pointer; }
  }
  & .book-alt { color: var(--soft, rgba(0,0,0,.55)); font-size: .95rem; }
}`)+`
  <h2 class="band-title">${a(n.heading)}</h2>
    <p>${Z(a(n.note))}</p>
    <form class="book-form" novalidate>
      <label class="form-label" for="nn-contact-name">Your name</label>
      <input class="form-field ${n.fieldStyle==="underline"?"is-underline":"is-boxed"}" id="nn-contact-name" name="name" type="text" aria-describedby="nn-contact-error" required>
      <label class="form-label" for="nn-contact-need">What do you need</label>
      <input class="form-field ${n.fieldStyle==="underline"?"is-underline":"is-boxed"}" id="nn-contact-need" name="need" type="text" aria-describedby="nn-contact-error" required>
      <output class="form-error" id="nn-contact-error" role="alert"></output>
      <button class="form-submit" type="submit">${a(n.cta)}</button>
    </form>
    <p class="book-alt">Prefer to write directly? <a href="https://wa.me/${a(n.whatsapp)}">WhatsApp us</a>.</p>
${v("contact")}`},extract:e=>{if(!e.includes('class="book-form"'))throw new d(`citizen "contact" extract: the class="book-form" anchor is missing \u2014 this markup is not this citizen's render`);return{heading:m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),note:m(Q(e.match(/<\/h2>\s*<p>([\s\S]*?)<\/p>/)?.[1]??"")),cta:m(e.match(/<button class="form-submit"[^>]*>([^<]+)<\/button>/)?.[1]??""),whatsapp:e.match(/https:\/\/wa\.me\/(\d+)/)?.[1]??"",fieldStyle:e.match(/class="form-field is-(\w+)"/)?.[1]==="underline"?"underline":void 0}}};var Xt=[{name:"mark",tier:"recommended",type:"text",label:"Footer mark",description:"The closing line of every page \u2014 the studio's name and city, in soft ink."},{name:"phone",tier:"recommended",type:"text",label:"Phone",description:"The number shown at the close, linked to WhatsApp with the same digits."},{name:"igHandle",tier:"advanced",type:"text",label:"Instagram handle",description:"The Instagram profile linked after the phone \u2014 the handle without the @."}],Me={kind:"footer",name:"Footer",category:"Footer",variants:["closing"],propSpecs:Xt,defaults:()=>({mark:"The Studio \xB7 The City",phone:"+91 98765 43210",igHandle:"thestudio"}),render:(e,t)=>{if(t!==void 0&&t!=="closing")throw new d(`citizen "footer": unknown variant "${t}" (known: "closing")`);let n=e,i=n.phone.replace(/\D/g,""),r=n.igHandle?` &middot; <a class="foot-ig" href="https://www.instagram.com/${a(n.igHandle)}/">@${a(n.igHandle)}</a>`:"";return`<style>
.nn-footer{container-type:inline-size;display:block;border-top:1px solid var(--line,rgba(0,0,0,.15));padding:34px 20px 52px;color:var(--soft,rgba(0,0,0,.55));font-size:13.5px}
.nn-footer p{margin:0 0 8px}
.nn-footer a{color:inherit}
</style>
<footer class="nn-footer" data-component="footer">
  <p class="foot-mark">${a(n.mark)}</p>
  <p class="foot-links">WhatsApp <a class="foot-tel" href="https://wa.me/${i}">${a(n.phone)}</a>${r}</p>
</footer>`},extract:e=>{if(!e.includes('class="foot-mark"'))throw new d(`citizen "footer" extract: the class="foot-mark" anchor is missing \u2014 this markup is not this citizen's render`);return{mark:m(e.match(/class="foot-mark">([^<]*)<\/p>/)?.[1]??""),phone:m(e.match(/class="foot-tel"[^>]*>([^<]+)<\/a>/)?.[1]??""),igHandle:e.match(/class="foot-ig" href="https:\/\/www\.instagram\.com\/([^"/]+)\/">/)?.[1]??""}}};var ue=["free","arch","circle"],Zt=[{name:"src",tier:"recommended",type:"media",label:"Picture",accept:["image/jpeg","image/png","image/webp","image/gif"],description:"The picture: upload from your device (embedded, works everywhere), a site path (assets/studio/\u2026 or instagram/\u2026), or a data URL. No https:// links \u2014 the offline law keeps the page alive on a plane."},{name:"alt",tier:"recommended",type:"text",label:"Alt text",required:!0,description:"What the picture shows, in words \u2014 the honesty law. An unnamed picture does not enter the page; say what a visitor would see."},{name:"shape",tier:"recommended",type:"enum",label:"Shape",options:[...ue],description:"The frame the picture wears \u2014 free stands square, arch carries the house's rounded vault, circle rounds it to a coin."},{name:"focal",tier:"advanced",type:"text",label:"Focal point",description:"Where the picture's centre sits when the shape must crop it \u2014 'X% Y%'; '50% 30%' keeps a face high inside the arch."}],We={kind:"image",name:"Image",category:"Media",variants:["frame"],propSpecs:Zt,defaults:()=>({src:"",alt:"The picture's name, in one honest line.",shape:"arch",focal:""}),render:(e,t)=>{if(t!==void 0&&t!=="frame")throw new d(`citizen "image": unknown variant "${t}" (known: "frame")`);let n=e,i=ue.includes(n.shape)?n.shape:void 0;if(!i)throw new d(`citizen "image": unknown shape "${String(n.shape)}" (known: ${ue.join(", ")})`);let r=String(n.alt??""),s=String(n.focal??"").trim(),o=s?` style="object-position: ${a(s)}"`:"",u=String(n.src??"").trim()===""?`  <figure class="pic shape-${i} pic-empty" role="img" aria-label="${a(r)}"></figure>`:`  <figure class="pic shape-${i}">
    <img src="${a(n.src)}" alt="${a(r)}" loading="lazy"${o}>
  </figure>`;return D("image",`.nn-image {
  & .pic { margin: 0; }
  & .pic img, & .pic.pic-empty { width: 100%; display: block; object-fit: cover; }
  & .shape-free img, & .shape-free.pic-empty { aspect-ratio: 4/3; border-radius: 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-arch img, & .shape-arch.pic-empty { aspect-ratio: 3/4; border-radius: 999px 999px 6px 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-circle img, & .shape-circle.pic-empty { aspect-ratio: 1/1; border-radius: 50%; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .pic-empty {
    background: repeating-linear-gradient(45deg, transparent 0 9px, var(--accent-soft, rgba(0,0,0,.05)) 9px 18px);
  }
  @media (max-width: ${K.xs}px) { & .pic { margin-inline: 2px; } }
}`)+`
${u}
${v("image")}`},extract:(e,t)=>{let n=t??"catalog";if(!e.includes('data-component="image"'))throw new d(`citizen "image" extract [${n}]: the data-component="image" anchor is missing \u2014 this markup is not this citizen's render`);let i=e.match(/<figure[^>]*class="pic shape-(free|arch|circle)/)?.[1];if(!i)throw new d(`citizen "image" extract [${n}]: no shape class found \u2014 this markup is not this citizen's render`);let r=e.match(/<img ([^>]*)>/)?.[1]??"",s=(C,T)=>C.match(new RegExp(`${T}="([^"]*)"`))?.[1],o=s(r,"alt")??e.match(/aria-label="([^"]*)"/)?.[1]??"",u=s(r,"src")??"",h=(e.match(/object-position:\s*([^"]+)/)?.[1]??"").trim();return{src:m(u),alt:m(o),shape:i,focal:m(h)}}};var fe=["p","h2","h3","h4"],Qt=[{name:"text",tier:"recommended",type:"longtext",label:"Text",description:"The paragraph itself \u2014 [label](https://url) makes a link, the DESIGN group sets its type."},{name:"tag",tier:"advanced",type:"enum",label:"Tag",options:[...fe],description:"Which element carries it \u2014 p for prose, h2/h3/h4 for a heading (the page's one h1 stays the hero's)."}],Ve={kind:"text",name:"Text",category:"Basics",variants:["block"],propSpecs:Qt,defaults:()=>({text:"Write here \u2014 one honest paragraph.",tag:"p"}),render:(e,t)=>{if(t!==void 0&&t!=="block")throw new d(`citizen "text": unknown variant "${t}" (known: "block")`);let n=e,i=fe.includes(n.tag)?n.tag:"p";return D("text",`& .nn-text-body { margin: 0; }
`)+`
  <div class="nn-text"><${i} class="nn-text-body">${Z(a(n.text))}</${i}></div>
${v("text")}`},extract:e=>{let t=e.match(/<div[^>]*class="[^"]*nn-text[^"]*"[^>]*><(p|h2|h3|h4)[^>]*>([\s\S]*?)<\/\1><\/div>/);if(!t)throw new d(`citizen "text" extract: the class="nn-text" anchor is missing \u2014 this markup is not this citizen's render`);return{text:m(Q(t[2]??"")),tag:fe.includes(t[1]??"")?t[1]:"p"}}},en=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The words on the button."},{name:"href",tier:"recommended",type:"text",label:"Points to",description:"Where it opens \u2014 an anchor (#section) or a path (/page)."}],_e={kind:"button",name:"Button",category:"Basics",variants:["cta"],propSpecs:en,defaults:()=>({label:"Say hello",href:"#contact"}),render:(e,t)=>{if(t!==void 0&&t!=="cta")throw new d(`citizen "button": unknown variant "${t}" (known: "cta")`);let n=e;return D("button",`& .btn { display: inline-block; margin: 0; }
`)+`
  <div class="nn-button"><a class="btn" href="${a(n.href)}">${a(n.label)}</a></div>
${v("button")}`},extract:e=>{let t=e.match(/<div[^>]*class="[^"]*nn-button[^"]*"[^>]*>\s*<a[^>]*class="[^"]*\bbtn\b[^"]*"\s+href="([^"]*)">([^<]*)<\/a>\s*<\/div>/);if(!t)throw new d(`citizen "button" extract: the class="nn-button" anchor is missing \u2014 this markup is not this citizen's render`);return{href:m(t[1]??""),label:m(t[2]??"")}}},Ue={kind:"box",name:"Box",category:"Basics",variants:["area"],propSpecs:[],defaults:()=>({}),render:(e,t)=>{if(t!==void 0&&t!=="area")throw new d(`citizen "box": unknown variant "${t}" (known: "area")`);return D("box",`& { min-height: 120px; }
`)+v("box")},extract:e=>{if(!/<section[^>]*class="[^"]*\bnn-box\b/.test(e))throw new d(`citizen "box" extract: the class="nn-box" anchor is missing \u2014 this markup is not this citizen's render`);return{}}};var ee=e=>[{name:"label",tier:"recommended",type:"text",label:"Label",description:`The ${e}'s label, above the field.`},{name:"placeholder",tier:"recommended",type:"text",label:"Placeholder",description:"The hint inside the empty field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],W=(e,t)=>D("ui-"+e,t),V=`& .ui-label { display: block; font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); margin-bottom: 8px; }
  & .ui-field { width: 100%; box-sizing: border-box; font: inherit; color: inherit; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; padding: 10px 12px; }
  & .ui-field:focus { outline: none; border-color: var(--accent, currentColor); box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent, currentColor) 18%, transparent); }
  & .ui-help { font-size: .8rem; color: var(--soft, rgba(0,0,0,.5)); margin-top: 6px; }
  & .ui-row { display: flex; align-items: center; gap: 10px; }
  & .ui-row .ui-label { margin: 0; text-transform: none; font-size: .95rem; letter-spacing: 0; }
  & .ui-row .ui-field { width: auto; } /* a checkbox must not stretch across the row */`,tn=[...ee("input"),{name:"required",tier:"advanced",type:"enum",label:"Required",options:["off","on"],description:"Marks the field required \u2014 the browser enforces it when a Submit pairs."}],U=(e,t)=>{let n=e.indexOf('class="nn-'+t+'"');if(n===-1)return"";let i=e.indexOf("<div",n),r=0,s=i;for(;s<e.length;){let o=e.indexOf("<div",s),u=e.indexOf("</div>",s);if(u===-1)break;if(o!==-1&&o<u){r++,s=o+4;continue}if(r--,s=u+6,r===0)return e.slice(i,u+6)}return e.slice(i)},X=e=>m((e.match(/<label[^>]*>([\s\S]*?)<\/label>/)??["",""])[1]??""),Y=e=>m((e.match(/<div class="ui-help">([\s\S]*?)<\/div>/)??["",""])[1]??""),qe={kind:"ui-input",name:"Text Input",category:"UI Components",variants:["field"],propSpecs:tn,defaults:()=>({label:"Your name",placeholder:"Type here\u2026",help:"",required:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new d(`citizen "ui-input": unknown variant "${t}" (known: "field")`);let n=e;return W("input",V)+`
  <div class="nn-ui-input">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="text" placeholder="${a(n.placeholder)}"${n.required==="on"?" required":""}>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-input")}`},extract:e=>{let t=U(e,"ui-input");if(!t)throw new d(`citizen "ui-input" extract: the class="nn-ui-input" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),placeholder:m((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),required:/\srequired[\s>]/.test(t)?"on":"off",help:Y(t)}}},nn=[...ee("dropdown"),{name:"options",tier:"recommended",type:"list",label:"Options",item:{name:"option",tier:"recommended",type:"text",label:"Option",description:"One choice in the dropdown."},description:"The choices, in order."}],Ge={kind:"ui-dropdown",name:"Dropdown",category:"UI Components",variants:["select"],propSpecs:nn,defaults:()=>({label:"What do you need",placeholder:"Choose one\u2026",help:"",options:["Option one","Option two","Option three"]}),render:(e,t)=>{if(t!==void 0&&t!=="select")throw new d(`citizen "ui-dropdown": unknown variant "${t}" (known: "select")`);let n=e,i=(n.options??[]).map(r=>`      <option>${a(r)}</option>`).join(`
`);return W("dropdown",V)+`
  <div class="nn-ui-dropdown">
    <label class="ui-label">${a(n.label)}</label>
    <select class="ui-field">
      <option disabled selected>${a(n.placeholder)}</option>
${i}
    </select>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-dropdown")}`},extract:e=>{let t=U(e,"ui-dropdown");if(!t)throw new d(`citizen "ui-dropdown" extract: the class="nn-ui-dropdown" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<option>([\s\S]*?)<\/option>/g)].map(i=>m(i[1]??""));return{label:X(t),placeholder:m((t.match(/<option disabled selected>([\s\S]*?)<\/option>/)??["",""])[1]??""),options:n,help:Y(t)}}},rn=[...ee("slider"),{name:"min",tier:"recommended",type:"number",label:"Min",range:[0,1e3],description:"The lowest value the slider reaches."},{name:"max",tier:"recommended",type:"number",label:"Max",range:[1,1e3],description:"The highest value the slider reaches."},{name:"value",tier:"recommended",type:"number",label:"Start at",range:[0,1e3],description:"The value the handle starts at."}],Je={kind:"ui-slider",name:"Slider",category:"UI Components",variants:["range"],propSpecs:rn,defaults:()=>({label:"Budget",placeholder:"",help:"",min:0,max:100,value:40}),render:(e,t)=>{if(t!==void 0&&t!=="range")throw new d(`citizen "ui-slider": unknown variant "${t}" (known: "range")`);let n=e;return W("slider",V)+`
  <div class="nn-ui-slider">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="range" min="${n.min??0}" max="${n.max??100}" value="${n.value??0}">
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-slider")}`},extract:e=>{let t=U(e,"ui-slider");if(!t)throw new d(`citizen "ui-slider" extract: the class="nn-ui-slider" anchor is missing \u2014 this markup is not this citizen's render`);let n=i=>Number((t.match(new RegExp(i+'="([\\d.-]+)"'))??["","0"])[1]??0);return{label:X(t),min:n("min"),max:n("max"),value:n("value"),help:Y(t)}}},on=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The toggle's label, beside the switch."},{name:"on",tier:"recommended",type:"enum",label:"Starts",options:["off","on"],description:"Whether the switch starts on."}],Ye={kind:"ui-toggle",name:"Toggle",category:"UI Components",variants:["switch"],propSpecs:on,defaults:()=>({label:"Email me updates",on:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="switch")throw new d(`citizen "ui-toggle": unknown variant "${t}" (known: "switch")`);let n=e,i=n.on==="on";return W("toggle",V+`& .ui-switch { appearance: none; width: 44px; height: 24px; border-radius: 999px; background: var(--line, rgba(0,0,0,.2)); position: relative; cursor: pointer; transition: background .2s; }
  & .ui-switch:checked { background: var(--accent, currentColor); }
  & .ui-switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: left .2s; }
  & .ui-switch:checked::after { left: 23px; }
`)+`
  <div class="nn-ui-toggle">
    <div class="ui-row">
      <input class="ui-switch" type="checkbox"${i?" checked":""}>
      <label class="ui-label">${a(n.label)}</label>
    </div>
  </div>
${v("ui-toggle")}`},extract:e=>{let t=U(e,"ui-toggle");if(!t)throw new d(`citizen "ui-toggle" extract: the class="nn-ui-toggle" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),on:/\schecked[\s>]/.test(t)?"on":"off"}}},an=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The checkbox's label, beside it."},{name:"checked",tier:"advanced",type:"enum",label:"Starts",options:["off","on"],description:"Whether it starts checked."}],Ke={kind:"ui-check",name:"Checkbox",category:"UI Components",variants:["check"],propSpecs:an,defaults:()=>({label:"I agree to the terms",checked:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="check")throw new d(`citizen "ui-check": unknown variant "${t}" (known: "check")`);let n=e;return W("check",V)+`
  <div class="nn-ui-check">
    <div class="ui-row">
      <input class="ui-field" type="checkbox"${n.checked==="on"?" checked":""}>
      <label class="ui-label">${a(n.label)}</label>
    </div>
  </div>
${v("ui-check")}`},extract:e=>{let t=U(e,"ui-check");if(!t)throw new d(`citizen "ui-check" extract: the class="nn-ui-check" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),checked:/\schecked[\s>]/.test(t)?"on":"off"}}},sn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The rating's label, above the stars."},{name:"max",tier:"recommended",type:"number",label:"Stars",range:[3,10],description:"How many stars the rating shows."},{name:"value",tier:"advanced",type:"number",label:"Filled",range:[0,10],description:"How many start filled."}],Xe={kind:"ui-rating",name:"Rating",category:"UI Components",variants:["stars"],propSpecs:sn,defaults:()=>({label:"Rate the work",max:5,value:0}),render:(e,t)=>{if(t!==void 0&&t!=="stars")throw new d(`citizen "ui-rating": unknown variant "${t}" (known: "stars")`);let n=e,i=Math.max(3,Math.min(10,n.max??5)),r=Math.max(0,Math.min(i,n.value??0)),s="";for(let o=1;o<=i;o++)s+=`<span class="ui-star${o<=r?" filled":""}">\u2605</span>`;return W("rating",V+`& .ui-stars { font-size: 22px; letter-spacing: 4px; color: var(--line, rgba(0,0,0,.2)); }
  & .ui-star.filled { color: var(--accent, currentColor); }
`)+`
  <div class="nn-ui-rating">
    <label class="ui-label">${a(n.label)}</label>
    <div class="ui-stars">${s}</div>
  </div>
${v("ui-rating")}`},extract:e=>{if(e.indexOf('class="nn-ui-rating"')===-1)throw new d(`citizen "ui-rating" extract: the class="nn-ui-rating" anchor is missing \u2014 this markup is not this citizen's render`);let t=e.indexOf("<label",e.indexOf('class="nn-ui-rating"')),n=m((e.slice(t,e.indexOf("</label>",t)).match(/>([\s\S]*)$/)??["",""])[1]??""),i=e.indexOf('class="ui-stars"',t),r=e.slice(e.indexOf(">",i)+1,e.indexOf("</div>",i));if(!r)throw new d(`citizen "ui-rating" extract: the class="nn-ui-rating" anchor is missing \u2014 this markup is not this citizen's render`);let s=(r.match(/ui-star/g)??[]).length,o=(r.match(/ui-star filled/g)??[]).length;return{label:n,max:s,value:o}}},cn=[...ee("text area"),{name:"rows",tier:"advanced",type:"number",label:"Rows",range:[2,20],description:"How tall the field starts."}],Ze={kind:"ui-textarea",name:"Text Area",category:"UI Components",variants:["long"],propSpecs:cn,defaults:()=>({label:"Tell us more",placeholder:"A few lines\u2026",help:"",rows:5}),render:(e,t)=>{if(t!==void 0&&t!=="long")throw new d(`citizen "ui-textarea": unknown variant "${t}" (known: "long")`);let n=e,i=Math.max(2,Math.min(20,n.rows??5));return W("textarea",V)+`
  <div class="nn-ui-textarea">
    <label class="ui-label">${a(n.label)}</label>
    <textarea class="ui-field" rows="${i}" placeholder="${a(n.placeholder)}"></textarea>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-textarea")}`},extract:e=>{let t=U(e,"ui-textarea");if(!t)throw new d(`citizen "ui-textarea" extract: the class="nn-ui-textarea" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),placeholder:m((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),rows:Number((t.match(/rows="(\d+)"/)??["","5"])[1]??5),help:Y(t)}}},ln=[...ee("number input"),{name:"min",tier:"recommended",type:"number",label:"Min",range:[-1e4,1e4],description:"The lowest value accepted."},{name:"max",tier:"recommended",type:"number",label:"Max",range:[-1e4,1e4],description:"The highest value accepted."},{name:"step",tier:"advanced",type:"number",label:"Step",range:[1,1e3],description:"How much one arrow-click moves."}],Qe={kind:"ui-number",name:"Number Input",category:"UI Components",variants:["field"],propSpecs:ln,defaults:()=>({label:"Guests",placeholder:"How many?",help:"",min:1,max:20,step:1}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new d(`citizen "ui-number": unknown variant "${t}" (known: "field")`);let n=e;return W("number",V)+`
  <div class="nn-ui-number">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="number" min="${n.min??0}" max="${n.max??100}" step="${n.step??1}" placeholder="${a(n.placeholder)}">
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-number")}`},extract:e=>{let t=U(e,"ui-number");if(!t)throw new d(`citizen "ui-number" extract: the class="nn-ui-number" anchor is missing \u2014 this markup is not this citizen's render`);let n=(i,r)=>Number((t.match(new RegExp("\\s"+i+'="(-?[\\d.]+)"'))??["",String(r)])[1]??r);return{label:X(t),placeholder:m((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),min:n("min",0),max:n("max",100),step:n("step",1),help:Y(t)}}},dn=[...ee("radio group"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the group."},description:"The choices, in order \u2014 one carries the check."},{name:"picked",tier:"advanced",type:"number",label:"Checked choice",range:[1,30],description:"Which choice starts checked (1-based)."}],et={kind:"ui-radio",name:"Radio Group",category:"UI Components",variants:["one"],propSpecs:dn,defaults:()=>({label:"The occasion",placeholder:"",help:"",options:["Bridal","Party","Everyday"],picked:1}),render:(e,t)=>{if(t!==void 0&&t!=="one")throw new d(`citizen "ui-radio": unknown variant "${t}" (known: "one")`);let n=e,i=Math.max(1,Math.min((n.options??[]).length,n.picked??1)),r=(n.options??[]).map((s,o)=>`    <div class="ui-row">
      <input class="ui-field" type="radio"${o+1===i?" checked":""}>
      <label class="ui-label">${a(s)}</label>
    </div>`).join(`
`);return W("radio",V)+`
  <div class="nn-ui-radio">
    <label class="ui-label">${a(n.label)}</label>
${r}
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-radio")}`},extract:e=>{let t=U(e,"ui-radio");if(!t)throw new d(`citizen "ui-radio" extract: the class="nn-ui-radio" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(r=>m(r[1]??"")),i=[...t.matchAll(/<input class="ui-field" type="radio"(\s+checked)?>/g)].findIndex(r=>r[1])+1||1;return{label:n[0]??"",options:n.slice(1),picked:i,help:Y(t)}}},pn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The date's label, above the field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],tt={kind:"ui-date",name:"Date",category:"UI Components",variants:["day"],propSpecs:pn,defaults:()=>({label:"The date",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="day")throw new d(`citizen "ui-date": unknown variant "${t}" (known: "day")`);let n=e;return W("date",V)+`
  <div class="nn-ui-date">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="date">
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-date")}`},extract:e=>{let t=U(e,"ui-date");if(!t)throw new d(`citizen "ui-date" extract: the class="nn-ui-date" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="date"/.test(t))throw new d('citizen "ui-date" extract: the date field is missing from the anchor slice');return{label:X(t),help:Y(t)}}},un=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The upload's label, above the picker."},{name:"accept",tier:"advanced",type:"text",label:"Accept",description:"The file types the picker allows \u2014 e.g. .pdf,.jpg"},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the picker."}],nt={kind:"ui-file",name:"File Upload",category:"UI Components",variants:["pick"],propSpecs:un,defaults:()=>({label:"Send a reference",accept:"",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="pick")throw new d(`citizen "ui-file": unknown variant "${t}" (known: "pick")`);let n=e,i=(n.accept??"").trim();return W("file",V+`& .ui-filefield { padding: 8px 10px; }
`)+`
  <div class="nn-ui-file">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field ui-filefield" type="file"${i?` accept="${a(i)}"`:""}>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-file")}`},extract:e=>{let t=U(e,"ui-file");if(!t)throw new d(`citizen "ui-file" extract: the class="nn-ui-file" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),accept:m((t.match(/accept="([^"]*)"/)??["",""])[1]??""),help:Y(t)}}},fn=[...ee("search field")],rt={kind:"ui-search",name:"Search",category:"UI Components",variants:["field"],propSpecs:fn,defaults:()=>({label:"Search the site",placeholder:"What are you looking for\u2026",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new d(`citizen "ui-search": unknown variant "${t}" (known: "field")`);let n=e;return W("search",V)+`
  <div class="nn-ui-search">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="search" placeholder="${a(n.placeholder)}">
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-search")}`},extract:e=>{let t=U(e,"ui-search");if(!t)throw new d(`citizen "ui-search" extract: the class="nn-ui-search" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="search"/.test(t))throw new d('citizen "ui-search" extract: the search field is missing from the anchor slice');return{label:X(t),placeholder:m((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),help:Y(t)}}},hn=[...ee("checkbox group"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the group."},description:"The choices, in order \u2014 any number carry checks."},{name:"checked",tier:"advanced",type:"text",label:"Checked choices",description:'Which choices start checked, comma-separated positions \u2014 e.g. "1,3" (1-based).'}],it={kind:"ui-checks",name:"Checkbox Group",category:"UI Components",variants:["many"],propSpecs:hn,defaults:()=>({label:"The services",placeholder:"",help:"",options:["Bridal","Party","Everyday"],checked:"1"}),render:(e,t)=>{if(t!==void 0&&t!=="many")throw new d(`citizen "ui-checks": unknown variant "${t}" (known: "many")`);let n=e,i=new Set((n.checked??"").split(",").map(s=>parseInt(s.trim(),10)).filter(s=>Number.isFinite(s)&&s>=1)),r=(n.options??[]).map((s,o)=>`    <div class="ui-row">
      <input class="ui-field" type="checkbox"${i.has(o+1)?" checked":""}>
      <label class="ui-label">${a(s)}</label>
    </div>`).join(`
`);return W("checks",V)+`
  <div class="nn-ui-checks">
    <label class="ui-label">${a(n.label)}</label>
${r}
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-checks")}`},extract:e=>{let t=U(e,"ui-checks");if(!t)throw new d(`citizen "ui-checks" extract: the class="nn-ui-checks" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(r=>m(r[1]??"")),i=[...t.matchAll(/<input class="ui-field" type="checkbox"(\s+checked)?>/g)].map((r,s)=>r[1]?s+1:0).filter(Boolean);return{label:n[0]??"",options:n.slice(1),checked:i.join(","),help:Y(t)}}},mn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The time's label, above the field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],ot={kind:"ui-time",name:"Time",category:"UI Components",variants:["hour"],propSpecs:mn,defaults:()=>({label:"The time",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="hour")throw new d(`citizen "ui-time": unknown variant "${t}" (known: "hour")`);let n=e;return W("time",V)+`
  <div class="nn-ui-time">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="time">
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-time")}`},extract:e=>{let t=U(e,"ui-time");if(!t)throw new d(`citizen "ui-time" extract: the class="nn-ui-time" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="time"/.test(t))throw new d('citizen "ui-time" extract: the time field is missing from the anchor slice');return{label:X(t),help:Y(t)}}},gn=[...ee("multi-select"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the list."},description:"The choices, in order \u2014 the visitor picks any number."},{name:"size",tier:"advanced",type:"number",label:"Rows shown",range:[2,12],description:"How many choices the list shows at once."}],at={kind:"ui-multi",name:"Multi-Select",category:"UI Components",variants:["list"],propSpecs:gn,defaults:()=>({label:"The days",placeholder:"",help:"",options:["Monday","Wednesday","Friday"],size:3}),render:(e,t)=>{if(t!==void 0&&t!=="list")throw new d(`citizen "ui-multi": unknown variant "${t}" (known: "list")`);let n=e,i=Math.max(2,Math.min(12,n.size??3)),r=(n.options??[]).map(s=>`      <option>${a(s)}</option>`).join(`
`);return W("multi",V+`& select.ui-field[multiple] { padding: 6px; }
`)+`
  <div class="nn-ui-multi">
    <label class="ui-label">${a(n.label)}</label>
    <select class="ui-field" multiple size="${i}">
${r}
    </select>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-multi")}`},extract:e=>{let t=U(e,"ui-multi");if(!t)throw new d(`citizen "ui-multi" extract: the class="nn-ui-multi" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),options:[...t.matchAll(/<option>([\s\S]*?)<\/option>/g)].map(n=>m(n[1]??"")),size:Number((t.match(/size="(\d+)"/)??["","3"])[1]??3),help:Y(t)}}},bn=[...ee("tags field"),{name:"tags",tier:"recommended",type:"list",label:"Tags",item:{name:"tag",tier:"recommended",type:"text",label:"Tag",description:"One tag chip."},description:"The chips, in order."}],st={kind:"ui-tags",name:"Tags",category:"UI Components",variants:["chips"],propSpecs:bn,defaults:()=>({label:"The interests",placeholder:"",help:"",tags:["Henna","Bridal","Minimal"]}),render:(e,t)=>{if(t!==void 0&&t!=="chips")throw new d(`citizen "ui-tags": unknown variant "${t}" (known: "chips")`);let n=e,i=(n.tags??[]).map(r=>`<span class="ui-tag">${a(r)}</span>`).join("");return W("tags",V+`& .ui-tags { display: flex; flex-wrap: wrap; gap: 8px; }
  & .ui-tag { font-family: var(--label, system-ui, sans-serif); font-size: .8rem; padding: 4px 12px; border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 999px; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); }
`)+`
  <div class="nn-ui-tags">
    <label class="ui-label">${a(n.label)}</label>
    <div class="ui-tags">${i}</div>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-tags")}`},extract:e=>{let t=U(e,"ui-tags");if(!t)throw new d(`citizen "ui-tags" extract: the class="nn-ui-tags" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),tags:[...t.matchAll(/<span class="ui-tag">([^<]*)<\/span>/g)].map(n=>m(n[1]??"")),help:Y(t)}}},yn=[{name:"label",tier:"recommended",type:"text",label:"Line",description:"The line beside the bot-check box."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the box."}],ct={kind:"ui-captcha",name:"Captcha",category:"UI Components",variants:["bot"],propSpecs:yn,defaults:()=>({label:"I'm not a robot",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="bot")throw new d(`citizen "ui-captcha": unknown variant "${t}" (known: "bot")`);let n=e;return W("captcha",V+`& .ui-captcha { display: inline-flex; flex-direction: column; gap: 8px; border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; background: color-mix(in srgb, var(--paper, #fff) 75%, transparent); padding: 14px 16px; max-width: 320px; }
`)+`
  <div class="nn-ui-captcha">
    <div class="ui-captcha">
      <div class="ui-row">
        <input class="ui-field" type="checkbox">
        <label class="ui-label">${a(n.label)}</label>
      </div>
    </div>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-captcha")}`},extract:e=>{let t=U(e,"ui-captcha");if(!t)throw new d(`citizen "ui-captcha" extract: the class="nn-ui-captcha" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="checkbox"/.test(t))throw new d('citizen "ui-captcha" extract: the bot-check box is missing from the anchor slice');return{label:[...t.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(i=>m(i[1]??""))[0]??"",help:Y(t)}}},xn=[...ee("autocomplete"),{name:"suggestions",tier:"recommended",type:"list",label:"Suggestions",item:{name:"suggestion",tier:"recommended",type:"text",label:"Suggestion",description:"One suggestion as the visitor types."},description:"The suggestions the field offers."}],lt={kind:"ui-complete",name:"Autocomplete",category:"UI Components",variants:["suggest"],propSpecs:xn,defaults:()=>({label:"The city",placeholder:"Start typing\u2026",help:"",suggestions:["Mumbai","Delhi","Bengaluru"]}),render:(e,t)=>{if(t!==void 0&&t!=="suggest")throw new d(`citizen "ui-complete": unknown variant "${t}" (known: "suggest")`);let n=e,i=(n.suggestions??[]).map(r=>`      <option value="${a(r)}"></option>`).join(`
`);return W("complete",V)+`
  <div class="nn-ui-complete">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="text" list="nn-dl-ui-complete" placeholder="${a(n.placeholder)}">
    <datalist id="nn-dl-ui-complete">
${i}
    </datalist>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${v("ui-complete")}`},extract:e=>{let t=U(e,"ui-complete");if(!t)throw new d(`citizen "ui-complete" extract: the class="nn-ui-complete" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),placeholder:m((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),suggestions:[...t.matchAll(/<option value="([^"]*)"><\/option>/g)].map(n=>m(n[1]??"")),help:Y(t)}}};var wn=[{name:"stats",tier:"recommended",type:"list",label:"Cards (unbound)",item:{name:"item",tier:"recommended",type:"text",label:"Card",description:"One card's raw data \u2014 the keys the card renders."},description:"The cards when the repeater is NOT bound to a collection."},{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the cards."},{name:"titleField",tier:"recommended",type:"text",label:"Title field",description:"The collection's field the card titles come from."},{name:"textField",tier:"recommended",type:"text",label:"Text field",description:"The collection's field the card texts come from."},{name:"columns",tier:"advanced",type:"enum",label:"Columns",options:["two","three","four"],description:"How many cards a row carries."}],dt={kind:"repeater",name:"Repeater",category:"CMS",variants:["cards"],propSpecs:wn,defaults:()=>({heading:"What we offer",titleField:"title",textField:"text",columns:"three"}),render:(e,t)=>{if(t!==void 0&&t!=="cards")throw new d(`citizen "repeater": unknown variant "${t}" (known: "cards")`);let n=e,i=n.columns==="two"?2:n.columns==="four"?4:3,s=(n.stats??[]).map(o=>{let u=o[n.titleField??"title"]??"",h=o[n.textField??"text"]??"";return`      <div class="rp-card">
        <div class="rp-title">${a(u)}</div>
        <div class="rp-text">${Z(a(h))}</div>
      </div>`}).join(`
`);return D("repeater",`& .rp-grid { display: grid; grid-template-columns: repeat(${i}, 1fr); gap: 20px; max-width: 960px; margin-top: 24px; }
  & .rp-card { background: color-mix(in srgb, var(--paper, #fff) 55%, transparent); border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 10px; padding: 18px 20px; }
  & .rp-title { font-family: var(--display, Georgia, serif); font-size: 1.05rem; margin-bottom: 8px; }
  & .rp-text { font-size: .95rem; color: var(--soft, rgba(0,0,0,.6)); line-height: 1.6; }
  @media (max-width: 768px) { & .rp-grid { grid-template-columns: 1fr; } }
`)+`
  <h2 class="band-title">${a(n.heading)}</h2>
    <div class="rp-grid">
${s}
    </div>
${v("repeater")}`},extract:e=>{if(!e.includes('class="nn-repeater"')&&!e.includes("rp-grid"))throw new d(`citizen "repeater" extract: the class="nn-repeater" anchor is missing \u2014 this markup is not this citizen's render`);let t=m((e.match(/<h2 class="band-title">([^<]*)<\/h2>/)??["",""])[1]??""),n=(e.match(/repeat\((\d)/)??[])[1],i=[...e.matchAll(/<div class="rp-card">\s*<div class="rp-title">([^<]*)<\/div>\s*<div class="rp-text">([\s\S]*?)<\/div>\s*<\/div>/g)].map(r=>({title:m(r[1]??""),text:Q(m((r[2]??"").trim()))}));return{heading:t,columns:n==="2"?"two":n==="4"?"four":"three",...i.length?{stats:i,titleField:"title",textField:"text"}:{}}}};var kn=/^(auto|\d+(\.\d+)?fr|\d+px|minmax\(\d+px,\s*auto\))$/i,pt=e=>{let t=[],n=0,i="";for(let r of e)r==="("?n++:r===")"&&n--,r===","&&n===0?(t.push(i),i=""):i+=r;return t.push(i),t.map(r=>r.trim()).filter(Boolean)},ut=(e,t)=>{let n=pt(e??"");return(n.length?n:pt(t)).map(r=>kn.test(r)?r.toLowerCase().replace(/\s*,\s*/g,","):"1fr")},vn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the grid."},{name:"cols",tier:"recommended",type:"text",label:"Column tracks",description:"The fr template, comma-separated \u2014 e.g. 1fr,9fr. The canvas ruler reads these off the selected section."},{name:"rows",tier:"recommended",type:"text",label:"Row tracks",description:"The row template, comma-separated \u2014 e.g. minmax(240px,Auto),minmax(180px,Auto). The left ladder reads these."},{name:"cells",tier:"recommended",type:"list",label:"Cells",item:{name:"cell",tier:"recommended",type:"text",label:"Cell",description:"One cell \u2014 Title | The cell's text."},description:"The cells flow into the tracks in order."},{name:"gap",tier:"advanced",type:"text",label:"Gap",description:"The gutter between tracks, px \u2014 e.g. 24px."}],ft={kind:"grid",name:"Grid",category:"Sections",variants:["tracks"],propSpecs:vn,defaults:()=>({heading:"Built on the grid",cols:"1fr,1fr",rows:"minmax(220px,Auto)",gap:"24px",cells:[{cell:"Measured first | Every track is named before a single pixel is placed."},{cell:"Honest reflow | The same tracks collapse to one column on a phone."}]}),render:(e,t)=>{if(t!==void 0&&t!=="tracks")throw new d(`citizen "grid": unknown variant "${t}" (known: "tracks")`);let n=e,i=ut(n.cols,"1fr,1fr"),r=ut(n.rows,"minmax(220px,auto)"),s=/^\d+px$/.test((n.gap??"").trim())?(n.gap??"").trim():"24px",o=(n.cells??[]).map(u=>{let h=u?.cell??"",C=h.indexOf("|"),T=(C>=0?h.slice(0,C):h).trim(),S=C>=0?h.slice(C+1).trim():"";return`      <div class="nn-cell">
        <div class="nn-cell-title">${a(T)}</div>
        <div class="nn-cell-text">${Z(a(S))}</div>
      </div>`}).join(`
`);return D("grid",`& .nn-grid-canvas { display: grid; grid-template-columns: ${i.join(" ")}; grid-template-rows: ${r.join(" ")}; gap: ${s}; max-width: 1080px; margin-top: 24px; }
  & .nn-cell { background: color-mix(in srgb, var(--paper, #fff) 55%, transparent); border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 10px; padding: 18px 20px; }
  & .nn-cell-title { font-family: var(--display, Georgia, serif); font-size: 1.05rem; margin-bottom: 8px; }
  & .nn-cell-text { font-size: .95rem; color: var(--soft, rgba(0,0,0,.6)); line-height: 1.6; }
  @media (max-width: 768px) { & .nn-grid-canvas { grid-template-columns: 1fr; grid-template-rows: auto; } }
`)+`
  <h2 class="band-title">${a(n.heading??"")}</h2>
    <div class="nn-grid-canvas">
${o}
    </div>
${v("grid")}`},extract:e=>{if(!e.includes("nn-grid-canvas"))throw new d(`citizen "grid" extract: the class="nn-grid-canvas" anchor is missing \u2014 this markup is not this citizen's render`);let t=m((e.match(/<h2 class="band-title">([^<]*)<\/h2>/)??["",""])[1]??""),n=u=>{let h=[],C=0,T="";for(let S of u)S==="("?C++:S===")"&&C--,S===" "&&C===0?(h.push(T),T=""):T+=S;return h.push(T),h.map(S=>S.trim()).filter(Boolean)},i=n((e.match(/grid-template-columns:\s*([^;]+);/)??["",""])[1]?.trim()??""),r=n((e.match(/grid-template-rows:\s*([^;]+);/)??["",""])[1]?.trim()??""),s=(e.match(/\.nn-grid-canvas \{[^}]*?gap:\s*(\d+px)/)??[])[1]??"24px",o=[...e.matchAll(/<div class="nn-cell">\s*<div class="nn-cell-title">([^<]*)<\/div>\s*<div class="nn-cell-text">([\s\S]*?)<\/div>\s*<\/div>/g)].map(u=>({cell:[m(u[1]??""),Q(m((u[2]??"").trim()))].filter(Boolean).join(" | ")}));return{heading:t,cols:i.join(","),rows:r.join(","),gap:s,cells:o}}};var ht=new Map([Ce,Le,Ie,Ne,je,Fe,Be,Me,We,Ve,_e,Ue,qe,Ge,Je,Ye,Ke,Xe,Ze,Qe,et,tt,nt,rt,it,ot,at,st,ct,lt,dt,ft].map(e=>[e.kind,e]));function mt(e){let t=ht.get(e);if(!t)throw new Error(`catalog: no citizen named "${e}" \u2014 the known kinds are: ${$n().join(", ")}`);return t}function $n(){return[...ht.keys()]}var oe={beauty:{label:"Beauty & Bridal",light:{paper:"#faf6f1",ink:"#2b2420",soft:"#6f6259",accent:"#9c5a4c","accent-soft":"rgba(156,90,76,.14)",line:"rgba(43,36,32,.16)",card:"#fffdf9"},dark:{paper:"#191412",ink:"#ede4da",soft:"#a89a8e",accent:"#d29486","accent-soft":"rgba(210,148,134,.13)",line:"rgba(237,228,218,.18)",card:"#221b18"}},interiors:{label:"Interiors & Spaces",light:{paper:"#f4f1ea",ink:"#3b3126",soft:"#857b6e",accent:"#a98d5f","accent-soft":"rgba(169,141,95,.15)",line:"rgba(59,49,38,.18)",card:"#fffdf6"},dark:{paper:"#1c1915",ink:"#e4dcc8",soft:"#a39a8a",accent:"#c9ae7c","accent-soft":"rgba(201,174,124,.14)",line:"rgba(228,220,200,.2)",card:"#262119"}},wellness:{label:"Nutrition & Mind",light:{paper:"#f5f7f2",ink:"#26332b",soft:"#66756c",accent:"#4f7a5e","accent-soft":"rgba(79,122,94,.14)",line:"rgba(38,51,43,.17)",card:"#fdfefb"},dark:{paper:"#151b17",ink:"#e2e8df",soft:"#93a298",accent:"#8fb99e","accent-soft":"rgba(143,185,158,.13)",line:"rgba(226,232,223,.19)",card:"#1c2420"}},coaching:{label:"Coaching & Movement",light:{paper:"#faf7f0",ink:"#23211c",soft:"#6e6a60",accent:"#a07d22","accent-soft":"rgba(160,125,34,.15)",line:"rgba(35,33,28,.16)",card:"#fffdf7"},dark:{paper:"#181613",ink:"#ece7da",soft:"#a29b8c",accent:"#d3ac4e","accent-soft":"rgba(211,172,78,.14)",line:"rgba(236,231,218,.19)",card:"#201d18"}},bakes:{label:"Bakes & Cakes",light:{paper:"#fbf6ec",ink:"#35281e",soft:"#77664f",accent:"#b4763b","accent-soft":"rgba(180,118,59,.15)",line:"rgba(53,40,30,.17)",card:"#fffdf6"},dark:{paper:"#1a1410",ink:"#f0e6d6",soft:"#a8977f",accent:"#d19a5e","accent-soft":"rgba(209,154,94,.14)",line:"rgba(240,230,214,.19)",card:"#241b14"}},estates:{label:"Real Estate",light:{paper:"#f7f6f3",ink:"#262b31",soft:"#68707a",accent:"#8c7a54","accent-soft":"rgba(140,122,84,.15)",line:"rgba(38,43,49,.16)",card:"#fefdfb"},dark:{paper:"#16191c",ink:"#e5e7e4",soft:"#98a1a8",accent:"#c0aa78","accent-soft":"rgba(192,170,120,.14)",line:"rgba(229,231,228,.19)",card:"#1d2125"}},atelier:{label:"Fashion & Atelier",light:{paper:"#fbfaf8",ink:"#1e1c1a",soft:"#6c6862",accent:"#7a3b3b","accent-soft":"rgba(122,59,59,.13)",line:"rgba(30,28,26,.15)",card:"#ffffff"},dark:{paper:"#171514",ink:"#ece8e2",soft:"#a29c93",accent:"#c07a6f","accent-soft":"rgba(192,122,111,.13)",line:"rgba(236,232,226,.18)",card:"#201d1b"}},education:{label:"Tutors & Learning",light:{paper:"#f8f7f2",ink:"#2a2d33",soft:"#6a6f78",accent:"#46617a","accent-soft":"rgba(70,97,122,.14)",line:"rgba(42,45,51,.16)",card:"#fefdfb"},dark:{paper:"#16181b",ink:"#e4e6ea",soft:"#99a0ab",accent:"#8ba6c0","accent-soft":"rgba(139,166,192,.14)",line:"rgba(228,230,234,.19)",card:"#1d2024"}},pets:{label:"Pets & Care",light:{paper:"#f7f5ef",ink:"#2e2a22",soft:"#6f6a5c",accent:"#5a6b3f","accent-soft":"rgba(90,107,63,.14)",line:"rgba(46,42,34,.16)",card:"#fefcf7"},dark:{paper:"#171612",ink:"#eae6da",soft:"#a19a88",accent:"#a9ba80","accent-soft":"rgba(169,186,128,.13)",line:"rgba(234,230,218,.18)",card:"#201e18"}}};var de=["header","sidebar-left","main","sidebar-right","footer"],me=e=>e.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),gt=oe,he=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),bt={single:"minmax(0, 1fr)","with-left-sidebar":"minmax(0, 280px) minmax(0, 1fr)","with-right-sidebar":"minmax(0, 1fr) minmax(0, 280px)","both-sidebars":"minmax(0, 240px) minmax(0, 1fr) minmax(0, 240px)"};function yt(e){return e==="header"?"header":e==="main"?"main":e==="sidebar-left"||e==="sidebar-right"?"aside":"div"}function Sn(e,t,n){let i=new Map;return(e??[]).map(r=>{if(r.hidden)return null;let s=t(r.kind),o=r.variant??s.variants[0]??"",u=(i.get(r.kind)??0)+1;i.set(r.kind,u);let h=r.label===void 0?"":` label="${encodeURIComponent(r.label)}"`,C=r.size?.w===void 0?"":` w="${r.size.w}"`,T=r.size?.h===void 0?"":` h="${r.size.h}"`,S=r.style===void 0?"":` style="${encodeURIComponent(JSON.stringify(r.style))}"`,_=r.pos===void 0?"":` pos="${encodeURIComponent(JSON.stringify(r.pos))}"`,F=r.grid===void 0?"":` grid="${encodeURIComponent(JSON.stringify(r.grid))}"`,O=r.bp===void 0?"":` bp="${encodeURIComponent(JSON.stringify(r.bp))}"`,P=r.bind===void 0||Object.keys(r.bind).length===0?"":` bind="${encodeURIComponent(JSON.stringify(r.bind))}"`,b=[];if(r.size?.w!==void 0&&b.push(`width:${r.size.w}px`,"margin-inline:auto"),r.size?.h!==void 0&&b.push(`height:${r.size.h}px`),r.pos?b.push(r.style?.absolutized?"position:absolute":"position:relative",`left:${r.pos.x}px`,`top:${r.pos.y}px`):r.style?.absolutized&&b.push("position:absolute","left:0px","top:0px"),r.grid&&((r.grid.c!==void 0||r.grid.span!==void 0)&&b.push(`grid-column:${r.grid.c??"auto"} / span ${r.grid.span??12}`),(r.grid.r!==void 0||r.grid.rspan!==void 0)&&b.push(`grid-row:${r.grid.r??"auto"} / span ${r.grid.rspan??1}`)),r.style?.align&&b.push(`text-align:${r.style.align}`),r.style?.width!==void 0?b.push(`max-width:${r.style.width}px`,"margin-inline:auto"):r.style?.stretch&&b.push("max-width:100%","margin-inline:auto"),r.style?.padSides){let l=r.style.padSides;b.push(`padding:${l.t??0}px ${l.r??0}px ${l.b??0}px ${l.l??0}px`)}else r.style?.pad!==void 0&&b.push(`padding:${r.style.pad}px`);r.style?.dock==="left"&&(r.style.width!==void 0||r.style.stretch)?b.push("margin-left:0","margin-right:auto"):r.style?.dock==="right"&&(r.style.width!==void 0||r.style.stretch)?b.push("margin-left:auto","margin-right:0"):r.style?.dock==="center"&&(r.style.width!==void 0||r.style.stretch)&&b.push("margin-inline:auto"),r.style?.fontSize!==void 0&&b.push(`font-size:${r.style.fontSize}px`),r.style?.fontWeight!==void 0&&b.push(`font-weight:${r.style.fontWeight}`),r.style?.textColor&&b.push(`color:${r.style.textColor}`),r.style?.bg&&b.push(`background:${r.style.bg}`),r.style?.fontFamily&&b.push(`font-family:${r.style.fontFamily}`),r.style?.borderWidth&&b.push(`border:${r.style.borderWidth}px solid ${r.style.borderColor??"currentColor"}`),r.style?.radius!==void 0&&b.push(`border-radius:${r.style.radius}px`),r.style?.shadowBlur&&b.push(`box-shadow:0 2px ${r.style.shadowBlur}px rgba(0,0,0,.16)`),r.style?.opacity!==void 0&&b.push(`opacity:${r.style.opacity/100}`),r.style?.z!==void 0&&b.push(`z-index:${r.style.z}`),r.style?.margin!==void 0&&b.push(`margin-bottom:${r.style.margin}px`);let M=b.length?` style="${b.join(";")}"`:"",R=r.style?.fx?.entrance?` nn-fx-${r.style.fx.entrance}`:"",q=r.style?.fx?.reveal?" data-nn-reveal":"",E=s,g={...typeof E.defaults=="function"?E.defaults():E.defaults??{},...r.props??{}};if(r.bind&&n){let l={...r.props};for(let[f,I]of Object.entries(r.bind)){let x=n.find(A=>A.name===I);x&&(l[f]=x.records.map(A=>{let z={};for(let[re,se]of Object.entries(A))z[re]=String(se??"");return z}))}g=l}let y=s.render(g,o),p=r.style?.ts?me(String(r.style.ts)):null,c=M||p||R||q?y.replace(/(<(?:section|div|header|footer|nav|article|main|figure|aside|blockquote|p|h[1-6]|dl|ul|ol)\b)([^>]*)/,(l,f,I)=>{let x=I;if(p){let A=x.match(/\s*class="([^"]*)"/);A?x=x.replace(A[0],` class="${A[1]} nn-ts-${p}"`):x=` class="nn-ts-${p}"`+x}if(R){let A=x.match(/\s*class="([^"]*)"/);A?x=x.replace(A[0],` class="${A[1]}${R}"`):x=` class="${R.trim()}"`+x}return f+(M??"")+x+q}):y,k=[],$=l=>{let f=[];return l&&(l.align&&f.push(`text-align:${l.align}`),l.width!==void 0&&f.push(`max-width:${l.width}px`,"margin-inline:auto"),l.pad!==void 0&&f.push(`padding:${l.pad}px`),l.fontSize!==void 0&&f.push(`font-size:${l.fontSize}px`),l.fontWeight!==void 0&&f.push(`font-weight:${l.fontWeight}`),l.textColor&&f.push(`color:${l.textColor}`),l.bg&&f.push(`background:${l.bg}`),l.fontFamily&&f.push(`font-family:${l.fontFamily}`),l.borderWidth&&f.push(`border:${l.borderWidth}px solid ${l.borderColor??"currentColor"}`),l.radius!==void 0&&f.push(`border-radius:${l.radius}px`),l.shadowBlur&&f.push(`box-shadow:0 2px ${l.shadowBlur}px rgba(0,0,0,.16)`),l.opacity!==void 0&&f.push(`opacity:${l.opacity/100}`),l.z!==void 0&&f.push(`z-index:${l.z}`),l.margin!==void 0&&f.push(`margin-bottom:${l.margin}px`),l.size?.w!==void 0&&f.push(`width:${l.size.w}px`,"margin-inline:auto"),l.size?.h!==void 0&&f.push(`height:${l.size.h}px`),l.pos&&f.push("position:relative",`left:${l.pos.x??0}px`,`top:${l.pos.y??0}px`),l.grid&&((l.grid.c!==void 0||l.grid.span!==void 0)&&f.push(`grid-column:${l.grid.c??"auto"} / span ${l.grid.span??12}`),(l.grid.r!==void 0||l.grid.rspan!==void 0)&&f.push(`grid-row:${l.grid.r??"auto"} / span ${l.grid.rspan??1}`))),f},B=(l,f)=>{let I=$(l);return I.length?`@media (max-width:${f}px){#${r.kind}-${u}{${I.join(";")}}}`:""};r.bp?.tablet&&k.push(B(r.bp.tablet,768)),r.bp?.mobile&&k.push(B(r.bp.mobile,390));let w=k.length?`<style>${k.join("")}</style>`:"";return`<!--nn-section:${r.kind}:${o}:id="${r.kind}-${u}"${h}${C}${T}${S}${_}${F}${O}${P}-->
${w}${c}
<!--/nn-section-->`}).filter(r=>r!==null).join(`
`)}function xt(e,t){let n=e.theme??"beauty",i=gt[n]??gt.beauty,r=p=>Object.entries(p).map(([c,k])=>`--${c}:${k}`).join(";"),s=e.palette?Object.entries(e.palette).filter(([p,c])=>p in i.light&&c!==i.light[p]).map(([p,c])=>`--${p}:${c}`):[],o=e.design,u=o?.swatches?.length?o.swatches.map(p=>`--sw-${me(p.name)}:${p.color}`).join(";"):"",h=Object.values(e.slots).flat(),C=new Set(h.map(p=>p.style?.fx?.entrance).filter(p=>!!p)),T=h.some(p=>p.style?.fx?.reveal),S={rise:"@keyframes nn-rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}",fade:"@keyframes nn-fade{from{opacity:0}to{opacity:1}}",zoom:"@keyframes nn-zoom{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}"},_=[...C].map(p=>`[class*=nn-fx-${p}]{animation:nn-${p} .7s ease-out both}`).join(""),F=C.size||T?`<style data-nn-fx>@media (prefers-reduced-motion: no-preference){${[...C].map(p=>S[p]??"").join("")}${_}}${T?"[data-nn-reveal]{will-change:opacity,transform}":""}</style>`:"",O=T?'<script data-nn-fx>(function(){var els=[].slice.call(document.querySelectorAll("[data-nn-reveal]"));if(!els.length)return;if(!("IntersectionObserver" in window))return;var hidden="nn-reveal-hidden";var css=document.createElement("style");css.textContent="."+hidden+"{opacity:0;transform:translateY(24px)}."+hidden+"[class*=nn-fx-]{animation:none}";document.head.appendChild(css);els.forEach(function(el){el.classList.add(hidden)});var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.remove(hidden);io.unobserve(en.target)}})},{threshold:.18});els.forEach(function(el){io.observe(el)})})();<\/script>':"",P=o?.textStyles?.length?"<style data-nn-ts>"+o.textStyles.map(p=>{let c=[];return p.fontFamily&&c.push(`font-family:${p.fontFamily}`),p.fontSize!==void 0&&c.push(`font-size:${p.fontSize}px`),p.fontWeight!==void 0&&c.push(`font-weight:${p.fontWeight}`),p.textColor&&c.push(`color:${p.textColor}`),p.lineHeight!==void 0&&c.push(`line-height:${p.lineHeight}`),c.length?`.nn-ts-${me(p.name)}{${c.join(";")}}`:""}).filter(Boolean).join("")+"</style>":"",b=Object.entries(K).map(([p,c],k)=>`@media (max-width:${c}px){.nn-page{--nn-pad:${18-k*2}px}}`).join(`
`),M=bt[e.layout]??bt.single,R=p=>{let c=Sn(e.slots[p],t,e.collections);return c?`<!--nn-slot:${p}-->
<${yt(p)} class="nn-slot" data-slot="${p}">
${c}
</${yt(p)}>
<!--/nn-slot:${p}-->`:""},q=p=>(e.slots[p]?.length??0)>0,E=R("header"),N=[];q("sidebar-left")&&N.push(R("sidebar-left")),N.push(R("main")),q("sidebar-right")&&N.push(R("sidebar-right"));let g=e.layout==="single"?N.join(`
`):`<div class="nn-shell">
${N.join(`
`)}
</div>`,y=R("footer");return`<!DOCTYPE html>
<html lang="en" data-theme-domain="${he(n)}" data-layout="${e.layout}"${o&&(o.textStyles?.length||o.swatches?.length)?` data-design="${encodeURIComponent(JSON.stringify(o))}"`:""}${e.collections?.length?` data-collections="${encodeURIComponent(JSON.stringify(e.collections))}"`:""}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${he(e.title)}</title>
${e.custom?.head?`<!--nn-head-->
${e.custom.head}
<!--/nn-head-->`:""}
${e.description?`<meta name="description" content="${he(e.description)}">
`:""}<meta name="theme-color" content="${i.light.paper}">
<style>
@layer nn-page {
  :root {
    color-scheme: light;
    ${r(i.light)}${s.length?";"+s.join(";"):""}${u?";"+u:""}
    --body: Georgia, "Iowan Old Style", serif;
    --display: Georgia, "Iowan Old Style", serif;
    --label: system-ui, "Segoe UI", sans-serif;
  }
  [data-theme="dark"] {
    color-scheme: dark;
    ${r(i.dark)}
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) { color-scheme: dark; ${r(i.dark)} }
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: var(--paper);
    color: var(--ink);
    font: 17.5px/1.72 var(--body);
    -webkit-font-smoothing: antialiased;
  }
  .nn-page { --nn-pad: 20px; max-width: 1160px; margin: 0 auto; padding: 0 var(--nn-pad); }
  .nn-shell { display: grid; grid-template-columns: ${M}; gap: 28px; align-items: start; }
  .nn-slot { min-width: 0; position: relative; display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); } /* ISSUE-38: the containing block for the absolutized. B-2: the slot IS the 12-track canvas. */
  .nn-slot > * { grid-column: 1 / -1; min-width: 0; } /* B-2: a section spans all 12 tracks unless it carries a grid placement (an inline grid-column beats this rule) */
  @media (max-width: ${K.sm}px) {
    .nn-shell { grid-template-columns: minmax(0, 1fr); }
  }
  /* the host chrome: the FULL premium dressing the family grammar assumes */
  @layer nn-chrome {
    body { font-family: var(--body, Georgia, serif); font-size: 17.5px; line-height: 1.72; -webkit-font-smoothing: antialiased; }
    header.site {
      display: flex; align-items: baseline; gap: 14px; width: 100%;
      padding: 18px 0 14px; border-bottom: 1px solid var(--line);
    }
    header.site .brand { text-decoration: none; font-family: var(--display, Georgia, serif); font-size: 1.05rem; }
    header.site .brand strong { font-weight: 650; color: var(--ink); }
    header.site .small.mono {
      font-family: var(--label, system-ui, sans-serif); font-size: 11px;
      color: var(--soft); letter-spacing: .1em;
    }
    header.site .site-nav { margin-inline-start: auto; display: flex; gap: 4px; }
    header.site .site-nav a {
      text-decoration: none; font-family: var(--label, system-ui, sans-serif);
      font-size: .72rem; letter-spacing: .09em; text-transform: uppercase;
      color: var(--soft); padding: 6px 9px; transition: color .2s;
    }
    header.site .site-nav a:hover { color: var(--accent); }
    section.hero {
      display: grid; grid-template-columns: 1.06fr .94fr; gap: clamp(32px, 5.5vw, 64px);
      align-items: center; padding: clamp(56px, 10vh, 104px) 0 clamp(44px, 7vh, 72px);
      background:
        radial-gradient(ellipse 80% 60% at 85% 10%, var(--accent-soft, rgba(0,0,0,.05)) 0%, transparent 60%),
        radial-gradient(ellipse 60% 50% at 10% 90%, var(--accent-soft, rgba(0,0,0,.04)) 0%, transparent 55%);
    }
    section.hero > :first-child { grid-column: 1; }
    section.hero .kicker {
      font-family: var(--label, system-ui, sans-serif); font-size: .72rem;
      letter-spacing: .28em; text-transform: uppercase; color: var(--accent);
      margin: 0 0 16px;
    }
    section.hero h1 {
      font-family: var(--display, Georgia, serif); font-weight: 400;
      font-size: clamp(2.3rem, 5.6vw, 3.5rem); line-height: 1.12;
      letter-spacing: -.01em; margin: 0 0 14px; color: var(--ink);
    }
    section.hero .lede {
      font-family: var(--display, Georgia, serif); font-style: italic;
      font-size: clamp(1.12rem, 2vw, 1.35rem); margin: 0 0 10px; color: var(--ink);
    }
    section.hero .facts.mono {
      font-family: var(--label, system-ui, sans-serif); font-size: .72rem;
      letter-spacing: .16em; text-transform: uppercase; color: var(--soft); margin: 0;
    }
    section.hero .hero-art { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
    section.hero .hero-art svg { position: absolute; }
    section.hero .hero-text { position: relative; z-index: 1; }
    section.hero { position: relative; overflow: hidden; }
    section.hero .actions { display: flex; gap: 12px; margin-top: 22px; }
    section.hero .actions a {
      display: inline-block; padding: 12px 28px; border-radius: 100px;
      background: var(--accent); color: var(--paper); border: 1px solid var(--accent);
      font-family: var(--label, system-ui, sans-serif); font-size: .85rem;
      text-decoration: none; transition: transform .25s, box-shadow .25s;
    }
    section.hero .actions a:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 30px -10px var(--accent);
    }
    @media (max-width: ${K.xs}px) { section.hero { grid-template-columns: 1fr; } }
  }
  ${b}
  ${F}
}
</style>
</head>
<body>
<div class="nn-page">
${E}
${g}
${y}
</div>
${P}${O}${e.custom?.body?`
<!--nn-body-->
${e.custom.body}
<!--/nn-body-->`:""}
</body>
</html>
`}var ne=class extends Error{constructor(t){super(t),this.name="ParseError"}};function zn(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function j(e,t){if(!zn(e))throw new ne(`${t}: expected an object, got ${ge(e)}`);return e}function ge(e){return e===null?"null":Array.isArray(e)?"an array":typeof e}function L(e,t,n={}){if(typeof e!="string")throw new ne(`${t}: expected a string, got ${ge(e)}`);if(n.max!==void 0&&e.length>n.max)throw new ne(`${t}: longer than ${n.max} characters`);if(n.pattern!==void 0&&!n.pattern.test(e))throw new ne(`${t}: malformed`);return e}function ie(e,t){if(!Array.isArray(e))throw new ne(`${t}: expected an array, got ${ge(e)}`);return e}function be(e,t,n={}){return L(e[t],t,n)}function ye(e,t,n={}){return e[t]===void 0?void 0:L(e[t],t,n)}var wt=["single","with-left-sidebar","with-right-sidebar","both-sidebars"];function Cn(e){let t=j(e,"slots");for(let i of Object.keys(t))if(!de.some(r=>r===i))throw new TypeError(`slots.${i}: unknown slot id (expected one of ${de.join(" | ")})`);let n={};for(let i of de){let r=t[i];r!==void 0&&(n[i]=ie(r,`slots.${i}`).map((s,o)=>{let u=j(s,`slots.${i}[${o}]`),h=L(u.kind,`slots.${i}[${o}].kind`,{max:60}),C=u.variant===void 0?void 0:L(u.variant,`slots.${i}[${o}].variant`,{max:40}),T=j(u.props,`slots.${i}[${o}].props`),S={kind:h,props:T};C!==void 0&&(S.variant=C);let _=u.id===void 0?void 0:L(u.id,`slots.${i}[${o}].id`,{max:60});_!==void 0&&(S.id=_);let F=u.label===void 0?void 0:L(u.label,`slots.${i}[${o}].label`,{max:200});F!==void 0&&(S.label=F);let O=u.hidden;if(O!==void 0){if(O!==!0)throw new TypeError(`slots.${i}[${o}].hidden: expected true when present`);S.hidden=!0}let P=u.locked;if(P!==void 0){if(P!==!0)throw new TypeError(`slots.${i}[${o}].locked: expected true when present`);S.locked=!0}let b=u.size;if(b!==void 0){let g=j(b,`slots.${i}[${o}].size`),y={};for(let p of["w","h"]){let c=g[p];if(c!==void 0){if(typeof c!="number"||!Number.isFinite(c)||c<120||c>5e3)throw new TypeError(`slots.${i}[${o}].size.${p}: expected 120-5000`);y[p]=c}}Object.keys(y).length&&(S.size=y)}let M=u.pos;if(M!==void 0){let g=j(M,`slots.${i}[${o}].pos`),y=g.x,p=g.y,c=k=>typeof k=="number"&&Number.isFinite(k)&&Math.abs(k)<=4e3;if(!c(y)||!c(p))throw new TypeError(`slots.${i}[${o}].pos: expected x/y within \xB14000`);S.pos={x:y,y:p}}let R=u.grid;if(R!==void 0){let g=j(R,`slots.${i}[${o}].grid`),y={},p=(c,k,$,B)=>{if(c!==void 0){if(typeof c!="number"||!Number.isInteger(c)||c<k||c>$)throw new TypeError(`slots.${i}[${o}].grid.${B}: expected ${k}-${$}`);y[B]=c}};p(g.c,1,12,"c"),p(g.span,1,12,"span"),p(g.r,1,200,"r"),p(g.rspan,1,200,"rspan"),Object.keys(y).length&&(S.grid=y)}let q=u.style;if(q!==void 0){let g=j(q,`slots.${i}[${o}].style`),y={},p=["left","center","right"];if(g.align!==void 0){let w=L(g.align,`slots.${i}[${o}].style.align`,{max:6});if(!p.includes(w))throw new TypeError(`slots.${i}[${o}].style.align: expected left|center|right`);y.align=w}if(g.ts!==void 0&&(y.ts=L(g.ts,`slots.${i}[${o}].style.ts`,{max:60})),g.dock!==void 0){let w=L(g.dock,`slots.${i}[${o}].style.dock`,{max:6});if(!["left","center","right"].includes(w))throw new TypeError(`slots.${i}[${o}].style.dock: expected left|center|right`);y.dock=w}if(g.stretch!==void 0){if(g.stretch!==!0)throw new TypeError(`slots.${i}[${o}].style.stretch: expected true when present`);y.stretch=!0}if(g.absolutized!==void 0){if(g.absolutized!==!0)throw new TypeError(`slots.${i}[${o}].style.absolutized: expected true when present`);y.absolutized=!0}if(g.fx!==void 0){let w=j(g.fx,`slots.${i}[${o}].style.fx`),l={};if(w.entrance!==void 0){let f=L(w.entrance,`slots.${i}[${o}].style.fx.entrance`,{max:6});if(!["rise","fade","zoom"].includes(f))throw new TypeError(`slots.${i}[${o}].style.fx.entrance: expected rise|fade|zoom`);l.entrance=f}if(w.reveal!==void 0){if(w.reveal!==!0)throw new TypeError(`slots.${i}[${o}].style.fx.reveal: expected true when present`);l.reveal=!0}Object.keys(l).length&&(y.fx=l)}if(g.padSides!==void 0){let w=j(g.padSides,`slots.${i}[${o}].style.padSides`),l={};for(let f of["t","r","b","l"]){let I=w[f];if(I!==void 0){if(typeof I!="number"||!Number.isFinite(I)||I<0||I>400)throw new TypeError(`slots.${i}[${o}].style.padSides.${f}: expected 0-400`);l[f]=I}}Object.keys(l).length&&(y.padSides=l)}for(let[w,l]of[["width",2e3],["pad",400],["fontSize",200],["fontWeight",900]]){let f=g[w];if(f!==void 0){if(typeof f!="number"||!Number.isFinite(f)||f<=0||f>l)throw new TypeError(`slots.${i}[${o}].style.${w}: expected a sane positive number`);y[w]=f}}for(let w of["textColor","bg","borderColor"]){let l=g[w];if(l!==void 0){let f=L(l,`slots.${i}[${o}].style.${w}`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$|^var\(--[a-z0-9-]+\)$/.test(f))throw new TypeError(`slots.${i}[${o}].style.${w}: expected a color, a role var, or a swatch var`);y[w]=f}}let c=g.z;if(c!==void 0){if(typeof c!="number"||!Number.isInteger(c)||c<0||c>999)throw new TypeError(`slots.${i}[${o}].style.z: expected an integer 0-999`);y.z=c}let k=g.margin;if(k!==void 0){if(typeof k!="number"||!Number.isFinite(k)||k<0||k>400)throw new TypeError(`slots.${i}[${o}].style.margin: expected 0-400`);y.margin=k}for(let[w,l]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let f=g[w];if(f!==void 0){if(typeof f!="number"||!Number.isFinite(f)||f<0||f>l)throw new TypeError(`slots.${i}[${o}].style.${w}: expected a sane number`);y[w]=f}}let $=g.opacity;if($!==void 0){if(typeof $!="number"||!Number.isFinite($)||$<0||$>100)throw new TypeError(`slots.${i}[${o}].style.opacity: expected 0-100`);y.opacity=$}let B=g.fontFamily;if(B!==void 0){let w=L(B,`slots.${i}[${o}].style.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(w))throw new TypeError(`slots.${i}[${o}].style.fontFamily: expected a font family list`);y.fontFamily=w}Object.keys(y).length&&(S.style=y)}let E=u.bp;if(E!==void 0){let g=j(E,`slots.${i}[${o}].bp`),y={},p=(c,k)=>{let $={},B=["left","center","right"];if(c.align!==void 0){let x=L(c.align,`${k}.align`,{max:6});if(!B.includes(x))throw new TypeError(`${k}.align: expected left|center|right`);$.align=x}for(let[x,A]of[["width",2e3],["pad",400],["fontSize",200],["fontWeight",900]]){let z=c[x];if(z!==void 0){if(typeof z!="number"||!Number.isFinite(z)||z<=0||z>A)throw new TypeError(`${k}.${x}: expected a sane positive number`);$[x]=z}}for(let x of["textColor","bg","borderColor"]){let A=c[x];if(A!==void 0){let z=L(A,`${k}.${x}`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(z))throw new TypeError(`${k}.${x}: expected a color`);$[x]=z}}let w=c.z;if(w!==void 0){if(typeof w!="number"||!Number.isInteger(w)||w<0||w>999)throw new TypeError(`${k}.z: expected an integer 0-999`);$.z=w}let l=c.margin;if(l!==void 0){if(typeof l!="number"||!Number.isFinite(l)||l<0||l>400)throw new TypeError(`${k}.margin: expected 0-400`);$.margin=l}for(let[x,A]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let z=c[x];if(z!==void 0){if(typeof z!="number"||!Number.isFinite(z)||z<0||z>A)throw new TypeError(`${k}.${x}: expected a sane number`);$[x]=z}}let f=c.opacity;if(f!==void 0){if(typeof f!="number"||!Number.isFinite(f)||f<0||f>100)throw new TypeError(`${k}.opacity: expected 0-100`);$.opacity=f}let I=c.fontFamily;if(I!==void 0){let x=L(I,`${k}.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(x))throw new TypeError(`${k}.fontFamily: expected a font family list`);$.fontFamily=x}return Object.keys($).length?$:{}};for(let c of["tablet","mobile"]){let k=g[c];if(k===void 0)continue;let $=j(k,`slots.${i}[${o}].bp.${c}`),B=p($,`slots.${i}[${o}].bp.${c}`),w=$.size;if(w!==void 0){let I=j(w,`slots.${i}[${o}].bp.${c}.size`),x={};for(let A of["w","h"]){let z=I[A];if(z!==void 0){if(typeof z!="number"||!Number.isFinite(z)||z<120||z>5e3)throw new TypeError(`slots.${i}[${o}].bp.${c}.size.${A}: expected 120-5000`);x[A]=z}}Object.keys(x).length&&(B.size=x)}let l=$.pos;if(l!==void 0){let I=j(l,`slots.${i}[${o}].bp.${c}.pos`),x=I.x,A=I.y,z=re=>typeof re=="number"&&Number.isFinite(re)&&Math.abs(re)<=4e3;if(!z(x)||!z(A))throw new TypeError(`slots.${i}[${o}].bp.${c}.pos: expected x/y within \xB14000`);B.pos={x,y:A}}let f=$.grid;if(f!==void 0){let I=j(f,`slots.${i}[${o}].bp.${c}.grid`),x={},A=(z,re,se,we)=>{if(z!==void 0){if(typeof z!="number"||!Number.isInteger(z)||z<re||z>se)throw new TypeError(`slots.${i}[${o}].bp.${c}.grid.${we}: expected ${re}-${se}`);x[we]=z}};A(I.c,1,12,"c"),A(I.span,1,12,"span"),A(I.r,1,200,"r"),A(I.rspan,1,200,"rspan"),Object.keys(x).length&&(B.grid=x)}Object.keys(B).length&&(y[c]=B)}Object.keys(y).length&&(S.bp=y)}let N=u.bind;if(N!==void 0){let g=j(N,`slots.${i}[${o}].bind`),y={};for(let[p,c]of Object.entries(g))y[L(p,`slots.${i}[${o}].bind key`,{max:60})]=L(c,`slots.${i}[${o}].bind.${p}`,{max:60});Object.keys(y).length&&(S.bind=y)}return S}))}return n}function kt(e){try{let t=j(e,"page"),n=be(t,"title",{max:200}),i=ye(t,"theme",{max:40});if(i!==void 0&&!Object.keys(oe).includes(i))throw new TypeError(`theme: "${i}" is not a known world`);let r=be(t,"layout",{max:20}),s=wt.find(O=>O===r);if(!s)throw new TypeError(`layout: "${r}" is not a known layout (expected one of ${wt.join(" | ")})`);let o=ye(t,"description",{max:400}),u;if(t.palette!==void 0&&t.palette!==null){let O=j(t.palette,"palette");u={};for(let[P,b]of Object.entries(O)){if(typeof b!="string")throw new TypeError(`palette.${P}: expected a string, got ${typeof b}`);u[P]=b}}let h,C=t.collections;if(C!=null){let O=ie(C,"collections"),P=new Set,b=O.map((M,R)=>{let q=j(M,`collections[${R}]`),E=L(q.name,`collections[${R}].name`,{max:60}),N=E.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(!N)throw new TypeError(`collections[${R}].name: expected a name with letters or digits`);if(P.has(N))throw new TypeError(`collections[${R}].name: "${E}" collides with another collection`);P.add(N);let g=ie(q.fields??[],`collections[${R}].fields`).map((p,c)=>L(p,`collections[${R}].fields[${c}]`,{max:30}));if(g.length===0||g.length>12)throw new TypeError(`collections[${R}].fields: expected 1-12 fields`);let y=ie(q.records??[],`collections[${R}].records`).slice(0,200).map((p,c)=>{let k=j(p,`collections[${R}].records[${c}]`),$={};for(let B of g){let w=k[B];$[B]=w===void 0?"":L(w,`collections[${R}].records[${c}].${B}`,{max:2e3})}return $});return{name:E,fields:g,records:y}});b.length&&(h=b)}let T,S=t.custom;if(S!=null){let O=j(S,"custom"),P={};for(let b of["head","body"]){let M=O[b];if(M!==void 0){let R=L(M,`custom.${b}`,{max:65536});R.trim()&&(P[b]=R)}}Object.keys(P).length&&(T=P)}let _,F=t.design;if(F!=null){let O=j(F,"design"),P={},b=new Set,M=R=>R.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(O.textStyles!==void 0){let R=ie(O.textStyles,"design.textStyles");P.textStyles=R.map((q,E)=>{let N=j(q,`design.textStyles[${E}]`),g=L(N.name,`design.textStyles[${E}].name`,{max:60}),y=M(g);if(!y)throw new TypeError(`design.textStyles[${E}].name: expected a name with letters or digits`);if(b.has("ts:"+y))throw new TypeError(`design.textStyles[${E}].name: "${g}" collides with another token`);b.add("ts:"+y);let p={name:g};if(N.fontFamily!==void 0){let c=L(N.fontFamily,`design.textStyles[${E}].fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(c))throw new TypeError(`design.textStyles[${E}].fontFamily: expected a font family list`);p.fontFamily=c}for(let[c,k]of[["fontSize",200],["fontWeight",900]]){let $=N[c];if($!==void 0){if(typeof $!="number"||!Number.isFinite($)||$<=0||$>k)throw new TypeError(`design.textStyles[${E}].${c}: expected a sane positive number`);p[c]=$}}if(N.lineHeight!==void 0){let c=N.lineHeight;if(typeof c!="number"||!Number.isFinite(c)||c<.5||c>4)throw new TypeError(`design.textStyles[${E}].lineHeight: expected 0.5-4`);p.lineHeight=c}if(N.textColor!==void 0){let c=L(N.textColor,`design.textStyles[${E}].textColor`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$|^var\(--[a-z0-9-]+\)$/.test(c))throw new TypeError(`design.textStyles[${E}].textColor: expected a color, a role var, or a swatch var`);p.textColor=c}return p})}if(O.swatches!==void 0){let R=ie(O.swatches,"design.swatches");P.swatches=R.map((q,E)=>{let N=j(q,`design.swatches[${E}]`),g=L(N.name,`design.swatches[${E}].name`,{max:60}),y=M(g);if(!y)throw new TypeError(`design.swatches[${E}].name: expected a name with letters or digits`);if(b.has("sw:"+y))throw new TypeError(`design.swatches[${E}].name: "${g}" collides with another token`);b.add("sw:"+y);let p=L(N.color,`design.swatches[${E}].color`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(p))throw new TypeError(`design.swatches[${E}].color: expected a literal color`);return{name:g,color:p}})}Object.keys(P).length&&(_=P)}return{title:n,theme:i,layout:s,slots:Cn(t.slots),...o!==void 0?{description:o}:{},...u!==void 0?{palette:u}:{},..._!==void 0?{design:_}:{},...T!==void 0?{custom:T}:{},...h!==void 0?{collections:h}:{}}}catch(t){throw t instanceof ne?new TypeError(t.message):t}}var te=(e,t)=>({law:e,message:t});function Tn(e){let t=[],n=e.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]??"";if(!n)return t;let i=n.match(/<header[\s>]/i);if(!i)return t;let r=n.slice(0,i.index??0);r=r.replace(/<style[^>]*>[\s\S]*?<\/style>/gi,"").replace(/<!--[\s\S]*?-->/g,""),r=r.replace(/<a class="skip-link"[\s\S]*?<\/a>/i,"");let s=r.replace(/<[^>]+>/g,"").trim();s.length>0&&t.push(te("header",`visible content precedes the header in the body: ${s.slice(0,60)}`));let o=n.slice(i.index??0).match(/<header[^>]*>/i)?.[0]??"";return/\sstyle="[^"]*(max-)?width\s*:/i.test(o)&&t.push(te("header","the header carries an inline width constraint \u2014 its width is grammar, not style")),t}function Rn(e){let t=[],n=e.replace(/<script[\s\S]*?<\/script>/gi,"");return/<h1[\s>]/i.test(n)||t.push(te("document-king","no h1 in the static markup \u2014 the name of the page is injected by script")),/<a\s[^>]*href="#[^"]+"/i.test(n)||t.push(te("document-king","no in-page link in the static markup \u2014 navigation depends on script")),(n.match(/<p[\s>]/gi)??[]).length===0&&t.push(te("document-king","no prose in the static markup \u2014 the meaning is borrowed from script")),t}function En(e){let t=(e.match(/<h1[\s>]/gi)??[]).length;return t===1?[]:[te("single-h1",`a page announces itself once; found ${t}`)]}function An(e,t){let n=[],r=(t??[...e.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(o=>o[1]??"").join(`
`)).replace(/@layer\s+[a-z0-9-]+\s*\{/gi,""),s=[...e.matchAll(/data-component="([a-z0-9-]+)"/gi)].map(o=>o[1]??"");for(let o of new Set(s)){let u=new RegExp(`<[^>]*data-component="${o}"[^>]*>`,"i"),h=e.match(u)?.[0]??"",C=h.match(/\bid="([^"]+)"/i)?.[1]??"",T=(h.match(/\bclass="([^"]+)"/i)?.[1]??"").split(/\s+/).filter(Boolean);if(!/container-type\s*:\s*inline-size/.test(r)){n.push(te("container",`component "${o}" has no container-type: inline-size anywhere in the stylesheet`));continue}[...r.matchAll(/([^{}]+)\{[^}]*container-type[^}]*\}/g)].some(F=>{let O=F[1]??"";return O.includes(`data-component="${o}"`)||C&&O.includes(`#${C}`)||T.some(P=>O.includes(`.${P}`))})||n.push(te("container",`component "${o}" is not covered by a container-type rule`))}return n}var On=["https://wa.me/","https://www.instagram.com/","https://instagram.com/"];function Ln(e){let t=[];for(let n of e.matchAll(/\b(?:src|href)="(https?:\/\/[^"]+)"/gi)){let i=n[1]??"",r=Math.max(e.lastIndexOf("<a ",n.index??0),e.lastIndexOf("<a	",n.index??0)),s=e.indexOf(">",n.index??0);r!==-1&&s!==-1&&e.slice(r,s).startsWith("<a ")||On.some(u=>i.startsWith(u))||t.push(te("offline",`external subresource: ${i.slice(0,80)}`))}return t}function Pn(e,t,n){try{let i=t(e);return n(e,i)===e?[]:[te("byte","apply(extract(html)) drifted from html \u2014 the incision is not surgical")]}catch(i){return[te("byte",`the round trip threw: ${String(i).slice(0,90)}`)]}}var xe={header:{statute:{id:"header",name:"The Header Stands Full Width",statement:"The header, if present, stands at the top of the body and takes the full width of the screen; its height is free, its width is grammar.",severity:"reject"},validate:e=>Tn(e),checks:2},"document-king":{statute:{id:"document-king",name:"The Document Stays King",statement:"No script is ever required for a page to render its meaning; the static markup carries the name, the voice, the way in.",severity:"reject"},validate:e=>Rn(e),checks:3},byte:{statute:{id:"byte",name:"The Byte Law",statement:"An edit that changes nothing writes nothing, and every edit proves its own incision: apply(extract(html)) is html, byte for byte.",severity:"reject"},validate:(e,t)=>Pn(e,t.byte.extract,t.byte.apply),checks:1,when:e=>!!e.byte},"single-h1":{statute:{id:"single-h1",name:"One Announcement",statement:"A page announces itself exactly once \u2014 one h1, no more, no fewer.",severity:"reject"},validate:e=>En(e),checks:1},container:{statute:{id:"container",name:"Every Component Is a Container",statement:"Every declared component declares container-type: inline-size \u2014 the pot before the weather.",severity:"reject"},validate:(e,t)=>An(e,t.css),checks:1},offline:{statute:{id:"offline",name:"The Offline Law",statement:"No external subresources; a page's meaning survives an airplane. WhatsApp and Instagram profile links are channels, not subresources.",severity:"reject"},validate:e=>Ln(e),checks:2},"laws-over-taste":{statute:{id:"laws-over-taste",name:"Laws Override Taste",statement:"The laws reject; taste merely colors. Everything not forbidden is allowed, and the forbidden is small, argued, and tested.",severity:"reject"},validate:()=>[],checks:0}},In=Object.values(xe).map(e=>e.statute),gi=Object.values(xe).map(e=>({id:e.statute.id,name:e.statute.name,statement:e.statute.statement}));function vt(e,t={}){let n=[],i=0;for(let r of In){let s=xe[r.id];s.when&&!s.when(t)||(i+=s.checks,n.push(...s.validate(e,t)))}return{ok:n.length===0,violations:n,checks:i}}function $t(e){let t;try{t=kt(e)}catch(r){if(r instanceof TypeError)return{ok:!1,error:r.message};throw r}let n=xt(t,mt),i=vt(n);return{ok:i.ok,html:n,violations:i.violations,checks:i.checks}}var Li=Object.fromEntries(Object.entries(oe).map(([e,t])=>[e,t.label]));window.StudioEngine={composeHandler:$t};})();
