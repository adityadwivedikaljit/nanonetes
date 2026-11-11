(()=>{var p=class extends Error{};var J=e=>e.replaceAll("&#x27;","'").replaceAll("&#39;","'").replaceAll("&quot;",'"').replaceAll("&amp;","&"),H=e=>e.replaceAll("&","&amp;").replaceAll("'","&#x27;").replaceAll('"',"&quot;"),Z=e=>e.replace(/\[([^\]]+)\]\((https?:[^\s)'"<>]+)\)/g,'<a href="$2" rel="noopener">$1</a>'),ee=e=>e.replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g,"[$2]($1)");function Y(e,t,n){throw new p(`component "${e}" drifted in ${t}: ${n}`)}function ue(e,t,n,i){let r=e.match(new RegExp(t.source,t.flags.replace("g","")));return r||Y(n,i,"region not found"),r[0]}var Ce=["site","stack"],Ee=/<header class="site[^"]*">[\s\S]*?<\/header>/,It=/<span class="brand-mark">([^<]*)<\/span>/,Ot=/<span><strong>([\s\S]*?)<\/strong><br>/,Lt=/<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">([^<]*)<\/small>/,Pt=/<a class="brand" href="([^"]*)">/,Nt=/<nav class="site-nav" aria-label="([^"]*)">/,jt=/<a href="([^"]*)">([^<]*)<\/a>/g;function Re(e,t){return ue(e,Ee,"navbar",t)}function Dt(e,t){let n=Ee.test(e)&&e.match(/^<header/)?.index===0?e:Re(e,t),i=(g,T)=>{let C=n.match(g);return(!C||C[1]===void 0)&&Y("navbar",t,`field "${T}" not found`),C[1]},r=n.match(Nt);r||Y("navbar",t,'field "nav" not found');let c=r.index+r[0].length,a=n.indexOf("</nav>",c);a<0&&Y("navbar",t,'field "nav" not closed');let f=[...n.slice(c,a).matchAll(jt)].map(g=>({href:J(g[1]),label:J(g[2])}));return f.length||Y("navbar",t,"nav has no links"),{brandHref:J(i(Pt,"brand href")),mark:J(i(It,"mark")),name:J(i(Ot,"name")),craftUpper:J(i(Lt,"craft")),navLabel:J(r[1]),links:f}}function Ht(e){let t=e.links.map(n=>`<a href="${H(n.href)}">${H(n.label)}</a>`).join("");return`<header class="site">
  <a class="brand" href="${H(e.brandHref)}"><span class="brand-mark">${H(e.mark)}</span>
    <span><strong>${H(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${H(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${H(e.navLabel)}">
    ${t}
  </nav>
</header>`}function Ft(e){let t=e.links.map(i=>`<a href="${H(i.href)}">${H(i.label)}</a>`).join("");return`<header class="site stack">
  <style>header.site.stack{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}header.site.stack .site-nav{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}</style>
  <a class="brand" href="${H(e.brandHref)}"><span class="brand-mark">${H(e.mark)}</span>
    <span><strong>${H(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${H(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${H(e.navLabel)}">
    ${t}
  </nav>
</header>`}function Te(e,t="site"){return t==="site"?Ht(e):t==="stack"?Ft(e):Y("navbar","(render)",`unknown variant "${t}" (known: ${Ce.join(", ")})`)}var Ae={kind:"navbar",variants:Ce,tokens:["--soft"],extract:Dt,render:Te,apply(e,t,n,i="site"){let r=Re(e,n),c=Te(t,i);return r===c?e:e.replace(r,()=>c)}};var Bt=(e,t)=>`<style>[data-component="${e}"]{container-type:inline-size;display:block}</style>
<div data-component="${e}">
${t}
</div>`,he=(e,t,n,i,r,c,a)=>({kind:e,name:t,category:n,variants:i,propSpecs:r,defaults:c,render:(f,g)=>Bt(e,a.render(f,g)),extract:(f,g)=>a.extract(f,g??"catalog")});var Wt=`<style>
[data-component="navbar"]{border-bottom:1px solid var(--line,rgba(0,0,0,.15));padding:14px 20px;display:flex;align-items:baseline;gap:14px}
[data-component="navbar"] .brand{text-decoration:none;font-family:var(--display,Georgia,serif);font-size:1.05rem}
[data-component="navbar"] .brand strong{font-weight:650}
[data-component="navbar"] nav{margin-inline-start:auto;display:flex;gap:10px}
[data-component="navbar"] nav a{text-decoration:none;font-family:var(--label,system-ui,sans-serif);font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;color:var(--soft,rgba(0,0,0,.6))}
[data-component="navbar"] nav a:hover{color:var(--accent,currentColor)}
</style>`,Ie=(()=>{let e=he("navbar","Navigation","Headers",["site","stack"],[{name:"name",tier:"recommended",type:"text",label:"Business name",description:"The business name the header opens every page with."},{name:"links",tier:"recommended",type:"list",label:"Nav items",item:{name:"link",tier:"recommended",type:"text",label:"Link",description:"One menu entry \u2014 the label shown in the nav and the anchor it opens."},description:"The menu across the top, in order \u2014 each entry's label and the section it scrolls to."},{name:"craftUpper",tier:"advanced",type:"text",label:"Craft line (small caps)",description:"The small-caps craft line beside the name \u2014 the trade, in capitals."}],()=>({brandHref:"#top",mark:"YM",name:"Your Business Name",craftUpper:"YOUR CRAFT LINE",navLabel:"Site",links:[{label:"Story",href:"#story"}]}),Ae),t=e.render;return e.render=(n,i)=>Wt+t(n,i),e})();var ce=["atelier","centered","split","editorial","ledger"],Mt={atelier:"section.hero.atelier{display:flex;flex-direction:column;gap:30px;max-width:760px}",centered:"section.hero.centered{display:flex;flex-direction:column;align-items:center;text-align:center}",split:"section.hero.split{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}",editorial:"section.hero.editorial{display:grid;gap:34px}",ledger:"section.hero.ledger{display:grid;gap:26px;border-left:3px solid var(--accent);padding-left:26px}"},qt=/<section class="hero[^"]*">[\s\S]*?<\/section>/,Vt=/<p class="kicker">([\s\S]*?)<\/p>/,_t=/<h1>([\s\S]*?)<\/h1>/,Ut=/<p class="lede">([\s\S]*?)<\/p>/,Gt=/<div class="facts mono">\s*<span>([\s\S]*?)<\/span>/,Jt=/<a class="(btn[^"]*)" href="([^"]*)">([^<]*)<\/a>/g;function Oe(e,t){return ue(e,qt,"hero",t)}function Le(e,t){let n=/<section class="hero/.test(e)&&/^<section class="hero/.test(e.trim())?e:Oe(e,t),i=n.match(/<section class="(hero[^"]*)"/)?.[1];i||Y("hero",t,"section class not found");let r=i.split(/\s+/);(r[0]!=="hero"||r.length!==2)&&Y("hero",t,`class "${i}" is not "hero <variant>"`);let c=ce.find(g=>g===r[1]);c||Y("hero",t,`unknown variant "${r[1]}"`);let a=(g,T)=>{let C=n.match(g);return(!C||C[1]===void 0)&&Y("hero",t,`field "${T}" not found`),C[1]},f=[...n.matchAll(Jt)].map(g=>({cls:J(g[1]),href:g[2],label:J(g[3])}));return f.length||Y("hero",t,"no actions found"),{variant:c,veil:n.includes('class="hero-veil"'),kicker:J(a(Vt,"kicker")),headline:J(a(_t,"headline")),lede:J(ee(a(Ut,"lede"))),credentials:J(a(Gt,"credentials")),actions:f}}function Pe(e){let t=e.actions.map(i=>`      <a class="${H(i.cls)}" href="${i.href}">${H(i.label)}</a>`).join(`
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
  </section>`}function Ne(e){let t=`<style>${Mt[e.variant]}</style>`;return Pe(e).replace(`<section class="hero ${e.variant}">
`,`<section class="hero ${e.variant}">
      ${t}
`)}function Yt(e,t){return Le(e,t).variant}function Kt(e,t,n,i){let r=i??t.variant;ce.includes(r)||Y("hero",n,`unknown variant "${r}" (known: ${ce.join(", ")})`);let c=Oe(e,n);if(Yt(c,n)===r)return e;let a=Ne({...t,variant:r});return c===a?e:e.replace(c,()=>a)}var je={kind:"hero",variants:ce,tokens:["--accent","--soft"],extract:Le,render:(e,t)=>{let n=t??e.variant;return ce.includes(n)||Y("hero","(render)",`unknown variant "${t}"`),Ne({...e,variant:n})},apply:(e,t,n,i)=>Kt(e,t,n,i),renderShipped:Pe};var Qt={arch:'<svg viewBox="0 0 400 500" style="right:4%;top:12%;width:min(38%,340px);opacity:.9" aria-hidden="true"><path d="M200 40 C 90 40 40 140 40 250 L 40 460 L 360 460 L 360 250 C 360 140 310 40 200 40 Z" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".55"/><path d="M200 80 C 120 80 80 160 80 255 L 80 460" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".35"/><circle cx="200" cy="190" r="52" fill="var(--accent)" opacity=".12"/><circle cx="200" cy="190" r="26" fill="var(--accent)" opacity=".2"/></svg>',sun:'<svg viewBox="0 0 300 300" style="right:6%;top:8%;width:min(30%,260px)" aria-hidden="true"><circle cx="150" cy="150" r="70" fill="var(--accent)" opacity=".14"/><circle cx="150" cy="150" r="46" fill="var(--accent)" opacity=".2"/><line x1="150" y1="14" x2="150" y2="46" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="150" y1="254" x2="150" y2="286" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="14" y1="150" x2="46" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="254" y1="150" x2="286" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="54" y1="54" x2="77" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="223" y1="223" x2="246" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="246" y1="54" x2="223" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="77" y1="223" x2="54" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/></svg>',waves:'<svg viewBox="0 0 600 240" style="left:0;bottom:0;width:100%;opacity:.5" aria-hidden="true" preserveAspectRatio="none"><path d="M0 160 C 100 100 200 220 300 160 C 400 100 500 220 600 160 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".08"/><path d="M0 190 C 100 130 200 250 300 190 C 400 130 500 250 600 190 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".12"/><path d="M0 120 C 100 60 200 180 300 120 C 400 60 500 180 600 120" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".3"/></svg>',grid:'<svg viewBox="0 0 400 400" style="right:4%;top:10%;width:min(32%,300px);opacity:.5" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="70" y1="0" x2="70" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="140" y1="0" x2="140" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="210" y1="0" x2="210" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="280" y1="0" x2="280" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="350" y1="0" x2="350" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="70" x2="400" y2="70" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="140" x2="400" y2="140" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="210" x2="400" y2="210" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="280" x2="400" y2="280" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="350" x2="400" y2="350" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><circle cx="210" cy="210" r="90" fill="none" stroke="var(--accent)" stroke-width="1.4" opacity=".5"/><circle cx="210" cy="210" r="60" fill="var(--accent)" opacity=".08"/></svg>'},Xt={atelier:"arch",centered:"sun",split:"grid",editorial:"waves",ledger:"grid"},De=(()=>{let e=he("hero","Hero Section","Sections",["atelier","centered","split","editorial","ledger"],[{name:"headline",tier:"recommended",type:"text",label:"Headline",description:"The page's opening line \u2014 the largest words on the site, set as the h1."},{name:"actions",tier:"recommended",type:"list",label:"Buttons",item:{name:"action",tier:"recommended",type:"text",label:"Button",description:"One call-to-action - the label on the button and where it points."},description:"The hero call-to-action buttons, in order."},{name:"lede",tier:"recommended",type:"longtext",label:"Lede",description:"The sentence under the headline \u2014 what you do, in one breath."},{name:"variant",tier:"recommended",type:"enum",label:"Chrome",options:["atelier","centered","split","editorial","ledger"],description:"Which chrome dresses the hero \u2014 the layout and ornament the headline sits in."},{name:"veil",tier:"advanced",type:"enum",label:"Veil",options:["on","off"],description:"A soft accent glow layered behind the headline \u2014 'off' keeps the background plain."}],()=>({variant:"atelier",veil:!1,kicker:"THE MAKING",headline:"Rooms that hold lives.",lede:"Measured, made, handed over.",credentials:"SINCE 2012",actions:[{cls:"btn primary",href:"#contact",label:"Begin with a plan"}]}),je),t=e.render;return e.render=(n,i)=>{let r=t(n,i),c=i??n.variant??"atelier",a=Qt[Xt[c]??"arch"]??"";return r.replace(/(<section class="hero [^"]*">)/,`$1
      <div class="hero-art">${a}</div>`)},e})();var Q={xs:480,sm:768,md:1024,lg:1280,xl:1536};var l=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),b=e=>e.split("&quot;").join('"').split("&lt;").join("<").split("&gt;").join(">").split("&amp;").join("&"),He=e=>String(e).replace(/\B(?=(\d{3})+(?!\d))/g,","),j=(e,t)=>`<style>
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
    @media (max-width: ${Q.xs}px) { & { padding-inline: 2px; } }
  }
}
@layer nn-${e} {
${t}
}
</style>
<section class="nn-${e}" data-component="${e}">`,v=e=>"</section>";var Zt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title, shown with the chapter marker."},{name:"stats",tier:"recommended",type:"enum",label:"Stat rows",options:["two","three"],description:"How many rows the strip carries \u2014 two for a quiet practice, three when the numbers earn the space."},{name:"numeralScale",tier:"advanced",type:"range",label:"Numeral size (rem)",range:[1.6,3.4],step:.1,unit:"rem",description:"How large the stat numerals render, in rem."}],Fe={kind:"proof",name:"Stats",category:"Sections",variants:["rows"],propSpecs:Zt,defaults:()=>({heading:"The practice",stats:[{value:"8,145",label:"people follow the work"},{value:"73",label:"reels published"}]}),render:(e,t)=>{if(t!==void 0&&t!=="rows")throw new p(`citizen "proof": unknown variant "${t}" (known: "rows")`);let n=e,i=(n.stats??[]).map(r=>`    <p class="proof-row"><strong>${l(r.value)}</strong><span>${l(r.label)}</span></p>`).join(`
`);return j("proof",`.nn-proof {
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
  @media (max-width: ${Q.xs}px) { & .proof-row { gap: 10px; } }
}`)+`
  <h2 class="band-title">${l(n.heading)}</h2>
${i}
${v("proof")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new p(`citizen "proof" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=b(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<p class="proof-row"><strong>([^<]*)<\/strong><span>([^<]*)<\/span><\/p>/g)].map(i=>({value:b(i[1]??""),label:b(i[2]??"")}));return{heading:t,stats:n}}};var en=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The section's title, drawn above the chapters with the marker beneath it."},{name:"chapters",tier:"recommended",type:"longtext",label:"Chapters",description:"The chapter bodies \u2014 each heading in small caps, its lines of prose beneath."},{name:"chapterMarker",tier:"advanced",type:"enum",label:"Chapter marker",options:["tick","none"],description:"The short accent tick under the title \u2014 'none' hides it for a quieter section."}],Be={kind:"story",name:"Text Section",category:"Sections",variants:["chapters"],propSpecs:en,defaults:()=>({heading:"How we work",chapters:[{heading:"The making",lines:["A measured survey first.","Nothing is bought before the plan is agreed on paper."]}]}),render:(e,t)=>{if(t!==void 0&&t!=="chapters")throw new p(`citizen "story": unknown variant "${t}" (known: "chapters")`);let n=e,i=n.chapterMarker==="none"?"display:none":'content:"";height:1px;flex:0 0 44px;background:var(--accent-soft,rgba(0,0,0,.15))',r=(n.chapters??[]).map(c=>`    <h3>${l(c.heading)}</h3>
${(c.lines??[]).map(a=>`    <p>${Z(l(a))}</p>`).join(`
`)}`).join(`
`);return j("story",`.nn-story {
  & .band-title {
    &::after { ${i} }
    /* a real :has: a chapter heading directly after the title tightens the gap */
    &:has(+ h3) { margin-block-end: 12px; }
  }
  & h3 { font-family: var(--label, system-ui, sans-serif); font-size: .78rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); margin: 26px 0 8px; }
  & h3:first-of-type { margin-top: 0; }
  & p { margin: 0 0 14px; line-height: 1.72; }
}`)+`
  <h2 class="band-title">${l(n.heading)}</h2>
${r}
${v("story")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new p(`citizen "story" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=b(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<h3>([^<]*)<\/h3>\n((?: {4}<p>[\s\S]*?<\/p>\n?)+)/g)].map(i=>({heading:b(i[1]??""),lines:[...(i[2]??"").matchAll(/<p>([\s\S]*?)<\/p>/g)].map(r=>b(ee(r[1]??"")))}));return{heading:t,chapters:n}}};var tn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The promise line above the ledger \u2014 what the practice takes on."},{name:"items",tier:"recommended",type:"longtext",label:"Ledger entries",description:"Each entry is a name over a line: the service in small caps, its one-sentence description below."},{name:"accentEdge",tier:"advanced",type:"enum",label:"Entry edge",options:["bottom","left"],law:"laws-over-taste",description:"Where the accent rule sits \u2014 a hairline under each entry, or a bar down the name's left edge."}],We={kind:"ledger",name:"Services List",category:"Sections",variants:["ledger"],propSpecs:tn,defaults:()=>({heading:"What we take on",items:[{name:"Full homes",line:"Concept to handover, one accountable team."}]}),render:(e,t)=>{if(t!==void 0&&t!=="ledger")throw new p(`citizen "ledger": unknown variant "${t}" (known: "ledger")`);let n=e,i=n.accentEdge==="left"?".nn-ledger dt{border-inline-start:3px solid var(--accent,currentColor);padding-inline-start:10px}":".nn-ledger dd{border-bottom:1px solid var(--line,rgba(0,0,0,.12));padding-bottom:16px}",r=(n.items??[]).map(c=>`      <dt>${l(c.name)}</dt>
      <dd>${l(c.line)}</dd>`).join(`
`);return j("ledger",`.nn-ledger {
  margin: 22px 0 0;
  display: grid;
  & dt { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); padding-top: 16px; transition: color .2s; }
  & dd { margin: 6px 0 0; }
  /* a real :has: hovering an entry returns its name to full ink */
  &:has(dd:hover) dt { color: var(--ink, currentColor); }
  ${i}
}`)+`
  <h2 class="band-title">${l(n.heading)}</h2>
    <dl class="ledger nn-ledger">
${r}
    </dl>
${v("ledger")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new p(`citizen "ledger" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=b(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<dt>([^<]*)<\/dt>\n {6}<dd>([^<]*)<\/dd>/g)].map(i=>({name:b(i[1]??""),line:b(i[2]??"")}));return{heading:t,items:n}}};var nn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The line above the questions \u2014 usually 'Questions', or 'Before you book'."},{name:"items",tier:"recommended",type:"longtext",label:"Questions & answers",description:"Each entry is a question over its answer; the answer stays hidden until the question is opened."}],Me={kind:"faq",name:"FAQ",category:"Sections",variants:["accordion"],propSpecs:nn,defaults:()=>({heading:"Questions",items:[{q:"What happens in the first session?",a:"We talk \u2014 you set the pace, and nothing is decided for you."},{q:"Is everything confidential?",a:"Yes. What you say stays in the room, within the limits we agree on day one."}]}),render:(e,t)=>{if(t!==void 0&&t!=="accordion")throw new p(`citizen "faq": unknown variant "${t}" (known: "accordion")`);let n=e,i=(n.items??[]).map(r=>`      <details class="faq-item">
        <summary>${l(r.q)}</summary>
        <p>${l(r.a)}</p>
      </details>`).join(`
`);return j("faq",`.nn-faq {
  margin: 22px 0 0;
  max-width: 66ch;
  & .faq-item { border-bottom: 1px solid var(--line, rgba(0,0,0,.12)); }
  & summary { cursor: pointer; list-style: none; padding: 16px 28px 16px 0; position: relative; font-family: var(--display, Georgia, serif); font-size: 1.05rem; }
  & summary::-webkit-details-marker { display: none; }
  & summary::after { content: "+"; position: absolute; right: 2px; top: 13px; color: var(--accent, currentColor); font-size: 1.2rem; line-height: 1; }
  & details[open] summary::after { content: "\\2212"; }
  & .faq-item p { margin: 0 0 18px; }
}`)+`
  <h2 class="band-title">${l(n.heading)}</h2>
    <div class="faq nn-faq">
${i}
    </div>
${v("faq")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new p(`citizen "faq" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=b(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<details class="faq-item">\s*<summary>([^<]*)<\/summary>\s*<p>([^<]*)<\/p>\s*<\/details>/g)].map(i=>({q:b(i[1]??""),a:b(i[2]??"")}));return{heading:t,items:n}}};var me=["grid","masonry","carousel"],rn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The gallery's title, set above the reel grid."},{name:"reels",tier:"recommended",type:"longtext",label:"Reel paths",description:"Reel paths from your media folder, one per line \u2014 each video shows 4:5 inside the grid."},{name:"quotes",tier:"recommended",type:"longtext",label:"Quotes",description:"Captions worth keeping \u2014 each shows its text, the like count, and the month posted."},{name:"columns",tier:"advanced",type:"number",label:"Grid columns",range:[1,3],description:"How many reels share a row \u2014 one stacked column up to three abreast; in the carousel, how many show per view."},{name:"autoplay",tier:"advanced",type:"enum",label:"Autoplay",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 the strip drifts a reel at a time until the visitor hovers or focuses it."},{name:"arrows",tier:"advanced",type:"enum",label:"Arrows",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 prev and next arrows ride the strip; without script it still scrolls by wheel or touch."}],qe="  & video { width: 100%; aspect-ratio: 4/5; object-fit: cover; display: block; border-radius: 4px; border: 1px solid var(--line, rgba(0,0,0,.12)); background: var(--card, transparent); }",Ve="  & .reel-quote { margin: 22px 0 0; & blockquote { margin: 0 0 6px; font-style: italic; } & figcaption { font-family: var(--label, system-ui, sans-serif); font-size: 11.5px; letter-spacing: .12em; color: var(--soft, rgba(0,0,0,.55)); } }",_e={kind:"feed",name:"Gallery",category:"Media",variants:[...me],propSpecs:rn,defaults:()=>({heading:"From the feed",reels:[],quotes:[{text:"A caption worth reading, from the real feed.",likes:12,when:"Jul 2026"}],autoplay:"off",arrows:"off"}),render:(e,t)=>{let n=t??"grid";if(!me.includes(n))throw new p(`citizen "feed": unknown layout "${t}" (known: ${me.join(", ")})`);let i=e,r=Math.min(Math.max(i.columns??2,1),3),c=F=>String(F??"off")==="on",a=c(i.autoplay),f=c(i.arrows),g=(i.reels??[]).map((F,I)=>`        <figure class="reel">
          <video controls muted playsinline preload="metadata" aria-label="${l(i.reelLabels?.[I]||`Reel ${I+1}`)}">
            <source src="${l(F)}" type="video/mp4">
          </video>
        </figure>`).join(`
`),T=(i.quotes??[]).map(F=>`      <figure class="reel-quote">
        <blockquote><p>${l(F.text)}</p></blockquote>
        <figcaption>&#9825; ${He(F.likes)} &middot; ${l(F.when)}</figcaption>
      </figure>`).join(`
`),C=g?`  <div class="reel-grid">
${g}
  </div>
`:"",z="",_="";if(n==="grid")z=`  & .reel-grid {
    --nn-feed-cols: ${r};
    display: grid;
    gap: 18px;
    grid-template-columns: repeat(var(--nn-feed-cols), 1fr);
    @container (max-width: 559px) { & { grid-template-columns: 1fr; } }
    @media (max-width: ${Q.xs}px) { & { gap: 12px; } }
  }
  & .reel { margin: 0; }`,_=`  <h2 class="band-title">${l(i.heading)}</h2>
${C}${T}`;else if(n==="masonry")z=`  & .reel-grid {
    --nn-feed-cols: ${r};
    column-count: var(--nn-feed-cols);
    column-gap: 18px;
    @container (max-width: 559px) { & { column-count: 1; } }
  }
  & .reel { margin: 0 0 18px; break-inside: avoid; }`,_=`  <h2 class="band-title">${l(i.heading)}</h2>
${C}${T}`;else{z=`  & .car { position: relative; }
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
${f?`  & .car-arrow {
    position: absolute; top: 50%; transform: translateY(-50%); z-index: 2;
    width: 34px; height: 34px; border-radius: 50%; cursor: pointer;
    background: var(--card, #fff); border: 1px solid var(--line, rgba(0,0,0,.12));
    color: var(--ink, inherit); font-size: 18px; line-height: 1;
    display: flex; align-items: center; justify-content: center;
  }
  & .car-prev { left: -12px; }
  & .car-next { right: -12px; }
`:""}  & .reel { margin: 0; }`;let I=f&&g?`  <button class="car-arrow car-prev" type="button" aria-label="Previous reels">\u2039</button>
  <button class="car-arrow car-next" type="button" aria-label="Next reels">\u203A</button>
`:"",L="";if(g&&(f||a)){let W=[];f&&W.push('document.addEventListener("click",function(e){var b=e.target.closest?e.target.closest(".nn-feed .car-arrow"):null;if(!b)return;var st=b.closest(".nn-feed").querySelector(".car-strip");var t=st?st.querySelector(".reel"):null;if(t)st.scrollBy({left:(b.classList.contains("car-prev")?-1:1)*(t.getBoundingClientRect().width+18),behavior:"smooth"});});'),a&&W.push('setInterval(function(){if(s.matches(":hover")||s.matches(":focus-within"))return;var t=s.querySelector(".reel");if(!t)return;var m=s.scrollWidth-s.clientWidth;if(m<=0)return;var n=s.scrollLeft+t.getBoundingClientRect().width+18;s.scrollTo({left:n>m?0:n,behavior:"smooth"});},4000);'),L=`  <script>(function(){var f=document.currentScript.closest(".nn-feed");var s=f?f.querySelector(".car-strip"):null;if(!s)return;${W.join("")}})();<\/script>
`}let y=g?`  <div class="car${a?" car-play":""}">
  <div class="car-strip">
${g}
  </div>
${I}</div>
`:"";return _=`  <h2 class="band-title">${l(i.heading)}</h2>
${y}${T}`,j("feed",`.nn-feed {
${z}
${qe}
${Ve}
}`)+`
${_}
${L}${v("feed")}`}return j("feed",`.nn-feed {
${z}
${qe}
${Ve}
}`)+`
${_}
${v("feed")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new p(`citizen "feed" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=b(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<source src="([^"]+)" type="video\/mp4">/g)].map(g=>g[1]??""),i=[...e.matchAll(/<video [^>]*aria-label="([^"]*)">/g)].map(g=>b(g[1]??"")),r=[...e.matchAll(/<blockquote><p>([\s\S]*?)<\/p><\/blockquote>\s*<figcaption>&#9825; ([\d,]+) &middot; ([^<&]+)<\/figcaption>/g)].map(g=>({text:b((g[1]??"").replace(/<br\s*\/?>/g,`
`)),likes:Number((g[2]??"0").replace(/,/g,"")),when:(g[3]??"").trim()})),c=Number(e.match(/--nn-feed-cols:\s*(\d+)/)?.[1]??2),a=e.includes("car-play")?"on":"off",f=e.includes("car-arrow")?"on":"off";return{heading:t,reels:n,reelLabels:i,quotes:r,columns:c,autoplay:a,arrows:f}}};var an=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the booking form."},{name:"note",tier:"recommended",type:"longtext",label:"Intro note",description:"The one-line promise under the title \u2014 what writing in earns the visitor."},{name:"cta",tier:"recommended",type:"text",label:"Button text",description:"The submit button's text \u2014 the words the visitor presses to send the form."},{name:"whatsapp",tier:"recommended",type:"text",label:"WhatsApp digits",description:"The number the WhatsApp link dials \u2014 digits only."},{name:"fieldStyle",tier:"advanced",type:"enum",label:"Field style",options:["boxed","underline"],law:"laws-over-taste",description:"How the fields draw \u2014 a boxed outline the eye can rest on (the default), or the quiet underline for bands that want to disappear."}],Ue={kind:"contact",name:"Contact Form",category:"Forms",variants:["form"],propSpecs:an,defaults:()=>({heading:"Say hello",note:"Write two lines \u2014 the reply comes the same day.",cta:"Say hello",whatsapp:"919876543210"}),render:(e,t)=>{if(t!==void 0&&t!=="form")throw new p(`citizen "contact": unknown variant "${t}" (known: "form")`);let n=e;return j("contact",`.nn-contact {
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
  <h2 class="band-title">${l(n.heading)}</h2>
    <p>${Z(l(n.note))}</p>
    <form class="book-form" novalidate>
      <label class="form-label" for="nn-contact-name">Your name</label>
      <input class="form-field ${n.fieldStyle==="underline"?"is-underline":"is-boxed"}" id="nn-contact-name" name="name" type="text" aria-describedby="nn-contact-error" required>
      <label class="form-label" for="nn-contact-need">What do you need</label>
      <input class="form-field ${n.fieldStyle==="underline"?"is-underline":"is-boxed"}" id="nn-contact-need" name="need" type="text" aria-describedby="nn-contact-error" required>
      <output class="form-error" id="nn-contact-error" role="alert"></output>
      <button class="form-submit" type="submit">${l(n.cta)}</button>
    </form>
    <p class="book-alt">Prefer to write directly? <a href="https://wa.me/${l(n.whatsapp)}">WhatsApp us</a>.</p>
${v("contact")}`},extract:e=>{if(!e.includes('class="book-form"'))throw new p(`citizen "contact" extract: the class="book-form" anchor is missing \u2014 this markup is not this citizen's render`);return{heading:b(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),note:b(ee(e.match(/<\/h2>\s*<p>([\s\S]*?)<\/p>/)?.[1]??"")),cta:b(e.match(/<button class="form-submit"[^>]*>([^<]+)<\/button>/)?.[1]??""),whatsapp:e.match(/https:\/\/wa\.me\/(\d+)/)?.[1]??"",fieldStyle:e.match(/class="form-field is-(\w+)"/)?.[1]==="underline"?"underline":void 0}}};var on=[{name:"mark",tier:"recommended",type:"text",label:"Footer mark",description:"The closing line of every page \u2014 the studio's name and city, in soft ink."},{name:"phone",tier:"recommended",type:"text",label:"Phone",description:"The number shown at the close, linked to WhatsApp with the same digits."},{name:"igHandle",tier:"advanced",type:"text",label:"Instagram handle",description:"The Instagram profile linked after the phone \u2014 the handle without the @."}],Ge={kind:"footer",name:"Footer",category:"Footer",variants:["closing"],propSpecs:on,defaults:()=>({mark:"The Studio \xB7 The City",phone:"+91 98765 43210",igHandle:"thestudio"}),render:(e,t)=>{if(t!==void 0&&t!=="closing")throw new p(`citizen "footer": unknown variant "${t}" (known: "closing")`);let n=e,i=n.phone.replace(/\D/g,""),r=n.igHandle?` &middot; <a class="foot-ig" href="https://www.instagram.com/${l(n.igHandle)}/">@${l(n.igHandle)}</a>`:"";return`<style>
.nn-footer{container-type:inline-size;display:block;border-top:1px solid var(--line,rgba(0,0,0,.15));padding:34px 20px 52px;color:var(--soft,rgba(0,0,0,.55));font-size:13.5px}
.nn-footer p{margin:0 0 8px}
.nn-footer a{color:inherit}
</style>
<footer class="nn-footer" data-component="footer">
  <p class="foot-mark">${l(n.mark)}</p>
  <p class="foot-links">WhatsApp <a class="foot-tel" href="https://wa.me/${i}">${l(n.phone)}</a>${r}</p>
</footer>`},extract:e=>{if(!e.includes('class="foot-mark"'))throw new p(`citizen "footer" extract: the class="foot-mark" anchor is missing \u2014 this markup is not this citizen's render`);return{mark:b(e.match(/class="foot-mark">([^<]*)<\/p>/)?.[1]??""),phone:b(e.match(/class="foot-tel"[^>]*>([^<]+)<\/a>/)?.[1]??""),igHandle:e.match(/class="foot-ig" href="https:\/\/www\.instagram\.com\/([^"/]+)\/">/)?.[1]??""}}};var ge=["free","arch","circle"],sn=[{name:"src",tier:"recommended",type:"media",label:"Picture",accept:["image/jpeg","image/png","image/webp","image/gif"],description:"The picture: upload from your device (embedded, works everywhere), a site path (assets/studio/\u2026 or instagram/\u2026), or a data URL. No https:// links \u2014 the offline law keeps the page alive on a plane."},{name:"alt",tier:"recommended",type:"text",label:"Alt text",required:!0,description:"What the picture shows, in words \u2014 the honesty law. An unnamed picture does not enter the page; say what a visitor would see."},{name:"shape",tier:"recommended",type:"enum",label:"Shape",options:[...ge],description:"The frame the picture wears \u2014 free stands square, arch carries the house's rounded vault, circle rounds it to a coin."},{name:"focal",tier:"advanced",type:"text",label:"Focal point",description:"Where the picture's centre sits when the shape must crop it \u2014 'X% Y%'; '50% 30%' keeps a face high inside the arch."}],Je={kind:"image",name:"Image",category:"Media",variants:["frame"],propSpecs:sn,defaults:()=>({src:"",alt:"The picture's name, in one honest line.",shape:"arch",focal:""}),render:(e,t)=>{if(t!==void 0&&t!=="frame")throw new p(`citizen "image": unknown variant "${t}" (known: "frame")`);let n=e,i=ge.includes(n.shape)?n.shape:void 0;if(!i)throw new p(`citizen "image": unknown shape "${String(n.shape)}" (known: ${ge.join(", ")})`);let r=String(n.alt??""),c=String(n.focal??"").trim(),a=c?` style="object-position: ${l(c)}"`:"",f=String(n.src??"").trim()===""?`  <figure class="pic shape-${i} pic-empty" role="img" aria-label="${l(r)}"></figure>`:`  <figure class="pic shape-${i}">
    <img src="${l(n.src)}" alt="${l(r)}" loading="lazy"${a}>
  </figure>`;return j("image",`.nn-image {
  & .pic { margin: 0; }
  & .pic img, & .pic.pic-empty { width: 100%; display: block; object-fit: cover; }
  & .shape-free img, & .shape-free.pic-empty { aspect-ratio: 4/3; border-radius: 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-arch img, & .shape-arch.pic-empty { aspect-ratio: 3/4; border-radius: 999px 999px 6px 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-circle img, & .shape-circle.pic-empty { aspect-ratio: 1/1; border-radius: 50%; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .pic-empty {
    background: repeating-linear-gradient(45deg, transparent 0 9px, var(--accent-soft, rgba(0,0,0,.05)) 9px 18px);
  }
  @media (max-width: ${Q.xs}px) { & .pic { margin-inline: 2px; } }
}`)+`
${f}
${v("image")}`},extract:(e,t)=>{let n=t??"catalog";if(!e.includes('data-component="image"'))throw new p(`citizen "image" extract [${n}]: the data-component="image" anchor is missing \u2014 this markup is not this citizen's render`);let i=e.match(/<figure[^>]*class="pic shape-(free|arch|circle)/)?.[1];if(!i)throw new p(`citizen "image" extract [${n}]: no shape class found \u2014 this markup is not this citizen's render`);let r=e.match(/<img ([^>]*)>/)?.[1]??"",c=(T,C)=>T.match(new RegExp(`${C}="([^"]*)"`))?.[1],a=c(r,"alt")??e.match(/aria-label="([^"]*)"/)?.[1]??"",f=c(r,"src")??"",g=(e.match(/object-position:\s*([^"]+)/)?.[1]??"").trim();return{src:b(f),alt:b(a),shape:i,focal:b(g)}}};var be=["p","h2","h3","h4"],ln=[{name:"text",tier:"recommended",type:"longtext",label:"Text",description:"The paragraph itself \u2014 [label](https://url) makes a link, the DESIGN group sets its type."},{name:"tag",tier:"advanced",type:"enum",label:"Tag",options:[...be],description:"Which element carries it \u2014 p for prose, h2/h3/h4 for a heading (the page's one h1 stays the hero's)."}],Ye={kind:"text",name:"Text",category:"Basics",variants:["block"],propSpecs:ln,defaults:()=>({text:"Write here \u2014 one honest paragraph.",tag:"p"}),render:(e,t)=>{if(t!==void 0&&t!=="block")throw new p(`citizen "text": unknown variant "${t}" (known: "block")`);let n=e,i=be.includes(n.tag)?n.tag:"p";return j("text",`& .nn-text-body { margin: 0; }
`)+`
  <div class="nn-text"><${i} class="nn-text-body">${Z(l(n.text))}</${i}></div>
${v("text")}`},extract:e=>{let t=e.match(/<div[^>]*class="[^"]*nn-text[^"]*"[^>]*><(p|h2|h3|h4)[^>]*>([\s\S]*?)<\/\1><\/div>/);if(!t)throw new p(`citizen "text" extract: the class="nn-text" anchor is missing \u2014 this markup is not this citizen's render`);return{text:b(ee(t[2]??"")),tag:be.includes(t[1]??"")?t[1]:"p"}}},cn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The words on the button."},{name:"href",tier:"recommended",type:"text",label:"Points to",description:"Where it opens \u2014 an anchor (#section) or a path (/page)."}],Ke={kind:"button",name:"Button",category:"Basics",variants:["cta"],propSpecs:cn,defaults:()=>({label:"Say hello",href:"#contact"}),render:(e,t)=>{if(t!==void 0&&t!=="cta")throw new p(`citizen "button": unknown variant "${t}" (known: "cta")`);let n=e;return j("button",`& .btn { display: inline-block; margin: 0; }
`)+`
  <div class="nn-button"><a class="btn" href="${l(n.href)}">${l(n.label)}</a></div>
${v("button")}`},extract:e=>{let t=e.match(/<div[^>]*class="[^"]*nn-button[^"]*"[^>]*>\s*<a[^>]*class="[^"]*\bbtn\b[^"]*"\s+href="([^"]*)">([^<]*)<\/a>\s*<\/div>/);if(!t)throw new p(`citizen "button" extract: the class="nn-button" anchor is missing \u2014 this markup is not this citizen's render`);return{href:b(t[1]??""),label:b(t[2]??"")}}},Qe={kind:"box",name:"Box",category:"Basics",variants:["area"],propSpecs:[],defaults:()=>({}),render:(e,t)=>{if(t!==void 0&&t!=="area")throw new p(`citizen "box": unknown variant "${t}" (known: "area")`);return j("box",`& { min-height: 120px; }
`)+v("box")},extract:e=>{if(!/<section[^>]*class="[^"]*\bnn-box\b/.test(e))throw new p(`citizen "box" extract: the class="nn-box" anchor is missing \u2014 this markup is not this citizen's render`);return{}}};var te=e=>[{name:"label",tier:"recommended",type:"text",label:"Label",description:`The ${e}'s label, above the field.`},{name:"placeholder",tier:"recommended",type:"text",label:"Placeholder",description:"The hint inside the empty field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],q=(e,t)=>j("ui-"+e,t),V=`& .ui-label { display: block; font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); margin-bottom: 8px; }
  & .ui-field { width: 100%; box-sizing: border-box; font: inherit; color: inherit; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; padding: 10px 12px; }
  & .ui-field:focus { outline: none; border-color: var(--accent, currentColor); box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent, currentColor) 18%, transparent); }
  & .ui-help { font-size: .8rem; color: var(--soft, rgba(0,0,0,.5)); margin-top: 6px; }
  & .ui-row { display: flex; align-items: center; gap: 10px; }
  & .ui-row .ui-label { margin: 0; text-transform: none; font-size: .95rem; letter-spacing: 0; }
  & .ui-row .ui-field { width: auto; } /* a checkbox must not stretch across the row */`,dn=[...te("input"),{name:"required",tier:"advanced",type:"enum",label:"Required",options:["off","on"],description:"Marks the field required \u2014 the browser enforces it when a Submit pairs."}],U=(e,t)=>{let n=e.indexOf('class="nn-'+t+'"');if(n===-1)return"";let i=e.indexOf("<div",n),r=0,c=i;for(;c<e.length;){let a=e.indexOf("<div",c),f=e.indexOf("</div>",c);if(f===-1)break;if(a!==-1&&a<f){r++,c=a+4;continue}if(r--,c=f+6,r===0)return e.slice(i,f+6)}return e.slice(i)},X=e=>b((e.match(/<label[^>]*>([\s\S]*?)<\/label>/)??["",""])[1]??""),K=e=>b((e.match(/<div class="ui-help">([\s\S]*?)<\/div>/)??["",""])[1]??""),Xe={kind:"ui-input",name:"Text Input",category:"UI Components",variants:["field"],propSpecs:dn,defaults:()=>({label:"Your name",placeholder:"Type here\u2026",help:"",required:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new p(`citizen "ui-input": unknown variant "${t}" (known: "field")`);let n=e;return q("input",V)+`
  <div class="nn-ui-input">
    <label class="ui-label">${l(n.label)}</label>
    <input class="ui-field" type="text" placeholder="${l(n.placeholder)}"${n.required==="on"?" required":""}>
    ${n.help?`<div class="ui-help">${l(n.help)}</div>`:""}
  </div>
${v("ui-input")}`},extract:e=>{let t=U(e,"ui-input");if(!t)throw new p(`citizen "ui-input" extract: the class="nn-ui-input" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),placeholder:b((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),required:/\srequired[\s>]/.test(t)?"on":"off",help:K(t)}}},pn=[...te("dropdown"),{name:"options",tier:"recommended",type:"list",label:"Options",item:{name:"option",tier:"recommended",type:"text",label:"Option",description:"One choice in the dropdown."},description:"The choices, in order."}],Ze={kind:"ui-dropdown",name:"Dropdown",category:"UI Components",variants:["select"],propSpecs:pn,defaults:()=>({label:"What do you need",placeholder:"Choose one\u2026",help:"",options:["Option one","Option two","Option three"]}),render:(e,t)=>{if(t!==void 0&&t!=="select")throw new p(`citizen "ui-dropdown": unknown variant "${t}" (known: "select")`);let n=e,i=(n.options??[]).map(r=>`      <option>${l(r)}</option>`).join(`
`);return q("dropdown",V)+`
  <div class="nn-ui-dropdown">
    <label class="ui-label">${l(n.label)}</label>
    <select class="ui-field">
      <option disabled selected>${l(n.placeholder)}</option>
${i}
    </select>
    ${n.help?`<div class="ui-help">${l(n.help)}</div>`:""}
  </div>
${v("ui-dropdown")}`},extract:e=>{let t=U(e,"ui-dropdown");if(!t)throw new p(`citizen "ui-dropdown" extract: the class="nn-ui-dropdown" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<option>([\s\S]*?)<\/option>/g)].map(i=>b(i[1]??""));return{label:X(t),placeholder:b((t.match(/<option disabled selected>([\s\S]*?)<\/option>/)??["",""])[1]??""),options:n,help:K(t)}}},un=[...te("slider"),{name:"min",tier:"recommended",type:"number",label:"Min",range:[0,1e3],description:"The lowest value the slider reaches."},{name:"max",tier:"recommended",type:"number",label:"Max",range:[1,1e3],description:"The highest value the slider reaches."},{name:"value",tier:"recommended",type:"number",label:"Start at",range:[0,1e3],description:"The value the handle starts at."}],et={kind:"ui-slider",name:"Slider",category:"UI Components",variants:["range"],propSpecs:un,defaults:()=>({label:"Budget",placeholder:"",help:"",min:0,max:100,value:40}),render:(e,t)=>{if(t!==void 0&&t!=="range")throw new p(`citizen "ui-slider": unknown variant "${t}" (known: "range")`);let n=e;return q("slider",V)+`
  <div class="nn-ui-slider">
    <label class="ui-label">${l(n.label)}</label>
    <input class="ui-field" type="range" min="${n.min??0}" max="${n.max??100}" value="${n.value??0}">
    ${n.help?`<div class="ui-help">${l(n.help)}</div>`:""}
  </div>
${v("ui-slider")}`},extract:e=>{let t=U(e,"ui-slider");if(!t)throw new p(`citizen "ui-slider" extract: the class="nn-ui-slider" anchor is missing \u2014 this markup is not this citizen's render`);let n=i=>Number((t.match(new RegExp(i+'="([\\d.-]+)"'))??["","0"])[1]??0);return{label:X(t),min:n("min"),max:n("max"),value:n("value"),help:K(t)}}},hn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The toggle's label, beside the switch."},{name:"on",tier:"recommended",type:"enum",label:"Starts",options:["off","on"],description:"Whether the switch starts on."}],tt={kind:"ui-toggle",name:"Toggle",category:"UI Components",variants:["switch"],propSpecs:hn,defaults:()=>({label:"Email me updates",on:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="switch")throw new p(`citizen "ui-toggle": unknown variant "${t}" (known: "switch")`);let n=e,i=n.on==="on";return q("toggle",V+`& .ui-switch { appearance: none; width: 44px; height: 24px; border-radius: 999px; background: var(--line, rgba(0,0,0,.2)); position: relative; cursor: pointer; transition: background .2s; }
  & .ui-switch:checked { background: var(--accent, currentColor); }
  & .ui-switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: left .2s; }
  & .ui-switch:checked::after { left: 23px; }
`)+`
  <div class="nn-ui-toggle">
    <div class="ui-row">
      <input class="ui-switch" type="checkbox"${i?" checked":""}>
      <label class="ui-label">${l(n.label)}</label>
    </div>
  </div>
${v("ui-toggle")}`},extract:e=>{let t=U(e,"ui-toggle");if(!t)throw new p(`citizen "ui-toggle" extract: the class="nn-ui-toggle" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),on:/\schecked[\s>]/.test(t)?"on":"off"}}},fn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The checkbox's label, beside it."},{name:"checked",tier:"advanced",type:"enum",label:"Starts",options:["off","on"],description:"Whether it starts checked."}],nt={kind:"ui-check",name:"Checkbox",category:"UI Components",variants:["check"],propSpecs:fn,defaults:()=>({label:"I agree to the terms",checked:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="check")throw new p(`citizen "ui-check": unknown variant "${t}" (known: "check")`);let n=e;return q("check",V)+`
  <div class="nn-ui-check">
    <div class="ui-row">
      <input class="ui-field" type="checkbox"${n.checked==="on"?" checked":""}>
      <label class="ui-label">${l(n.label)}</label>
    </div>
  </div>
${v("ui-check")}`},extract:e=>{let t=U(e,"ui-check");if(!t)throw new p(`citizen "ui-check" extract: the class="nn-ui-check" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),checked:/\schecked[\s>]/.test(t)?"on":"off"}}},mn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The rating's label, above the stars."},{name:"max",tier:"recommended",type:"number",label:"Stars",range:[3,10],description:"How many stars the rating shows."},{name:"value",tier:"advanced",type:"number",label:"Filled",range:[0,10],description:"How many start filled."}],rt={kind:"ui-rating",name:"Rating",category:"UI Components",variants:["stars"],propSpecs:mn,defaults:()=>({label:"Rate the work",max:5,value:0}),render:(e,t)=>{if(t!==void 0&&t!=="stars")throw new p(`citizen "ui-rating": unknown variant "${t}" (known: "stars")`);let n=e,i=Math.max(3,Math.min(10,n.max??5)),r=Math.max(0,Math.min(i,n.value??0)),c="";for(let a=1;a<=i;a++)c+=`<span class="ui-star${a<=r?" filled":""}">\u2605</span>`;return q("rating",V+`& .ui-stars { font-size: 22px; letter-spacing: 4px; color: var(--line, rgba(0,0,0,.2)); }
  & .ui-star.filled { color: var(--accent, currentColor); }
`)+`
  <div class="nn-ui-rating">
    <label class="ui-label">${l(n.label)}</label>
    <div class="ui-stars">${c}</div>
  </div>
${v("ui-rating")}`},extract:e=>{if(e.indexOf('class="nn-ui-rating"')===-1)throw new p(`citizen "ui-rating" extract: the class="nn-ui-rating" anchor is missing \u2014 this markup is not this citizen's render`);let t=e.indexOf("<label",e.indexOf('class="nn-ui-rating"')),n=b((e.slice(t,e.indexOf("</label>",t)).match(/>([\s\S]*)$/)??["",""])[1]??""),i=e.indexOf('class="ui-stars"',t),r=e.slice(e.indexOf(">",i)+1,e.indexOf("</div>",i));if(!r)throw new p(`citizen "ui-rating" extract: the class="nn-ui-rating" anchor is missing \u2014 this markup is not this citizen's render`);let c=(r.match(/ui-star/g)??[]).length,a=(r.match(/ui-star filled/g)??[]).length;return{label:n,max:c,value:a}}},gn=[...te("text area"),{name:"rows",tier:"advanced",type:"number",label:"Rows",range:[2,20],description:"How tall the field starts."}],it={kind:"ui-textarea",name:"Text Area",category:"UI Components",variants:["long"],propSpecs:gn,defaults:()=>({label:"Tell us more",placeholder:"A few lines\u2026",help:"",rows:5}),render:(e,t)=>{if(t!==void 0&&t!=="long")throw new p(`citizen "ui-textarea": unknown variant "${t}" (known: "long")`);let n=e,i=Math.max(2,Math.min(20,n.rows??5));return q("textarea",V)+`
  <div class="nn-ui-textarea">
    <label class="ui-label">${l(n.label)}</label>
    <textarea class="ui-field" rows="${i}" placeholder="${l(n.placeholder)}"></textarea>
    ${n.help?`<div class="ui-help">${l(n.help)}</div>`:""}
  </div>
${v("ui-textarea")}`},extract:e=>{let t=U(e,"ui-textarea");if(!t)throw new p(`citizen "ui-textarea" extract: the class="nn-ui-textarea" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),placeholder:b((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),rows:Number((t.match(/rows="(\d+)"/)??["","5"])[1]??5),help:K(t)}}},bn=[...te("number input"),{name:"min",tier:"recommended",type:"number",label:"Min",range:[-1e4,1e4],description:"The lowest value accepted."},{name:"max",tier:"recommended",type:"number",label:"Max",range:[-1e4,1e4],description:"The highest value accepted."},{name:"step",tier:"advanced",type:"number",label:"Step",range:[1,1e3],description:"How much one arrow-click moves."}],at={kind:"ui-number",name:"Number Input",category:"UI Components",variants:["field"],propSpecs:bn,defaults:()=>({label:"Guests",placeholder:"How many?",help:"",min:1,max:20,step:1}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new p(`citizen "ui-number": unknown variant "${t}" (known: "field")`);let n=e;return q("number",V)+`
  <div class="nn-ui-number">
    <label class="ui-label">${l(n.label)}</label>
    <input class="ui-field" type="number" min="${n.min??0}" max="${n.max??100}" step="${n.step??1}" placeholder="${l(n.placeholder)}">
    ${n.help?`<div class="ui-help">${l(n.help)}</div>`:""}
  </div>
${v("ui-number")}`},extract:e=>{let t=U(e,"ui-number");if(!t)throw new p(`citizen "ui-number" extract: the class="nn-ui-number" anchor is missing \u2014 this markup is not this citizen's render`);let n=(i,r)=>Number((t.match(new RegExp("\\s"+i+'="(-?[\\d.]+)"'))??["",String(r)])[1]??r);return{label:X(t),placeholder:b((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),min:n("min",0),max:n("max",100),step:n("step",1),help:K(t)}}},yn=[...te("radio group"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the group."},description:"The choices, in order \u2014 one carries the check."},{name:"picked",tier:"advanced",type:"number",label:"Checked choice",range:[1,30],description:"Which choice starts checked (1-based)."}],ot={kind:"ui-radio",name:"Radio Group",category:"UI Components",variants:["one"],propSpecs:yn,defaults:()=>({label:"The occasion",placeholder:"",help:"",options:["Bridal","Party","Everyday"],picked:1}),render:(e,t)=>{if(t!==void 0&&t!=="one")throw new p(`citizen "ui-radio": unknown variant "${t}" (known: "one")`);let n=e,i=Math.max(1,Math.min((n.options??[]).length,n.picked??1)),r=(n.options??[]).map((c,a)=>`    <div class="ui-row">
      <input class="ui-field" type="radio"${a+1===i?" checked":""}>
      <label class="ui-label">${l(c)}</label>
    </div>`).join(`
`);return q("radio",V)+`
  <div class="nn-ui-radio">
    <label class="ui-label">${l(n.label)}</label>
${r}
    ${n.help?`<div class="ui-help">${l(n.help)}</div>`:""}
  </div>
${v("ui-radio")}`},extract:e=>{let t=U(e,"ui-radio");if(!t)throw new p(`citizen "ui-radio" extract: the class="nn-ui-radio" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(r=>b(r[1]??"")),i=[...t.matchAll(/<input class="ui-field" type="radio"(\s+checked)?>/g)].findIndex(r=>r[1])+1||1;return{label:n[0]??"",options:n.slice(1),picked:i,help:K(t)}}},xn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The date's label, above the field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],st={kind:"ui-date",name:"Date",category:"UI Components",variants:["day"],propSpecs:xn,defaults:()=>({label:"The date",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="day")throw new p(`citizen "ui-date": unknown variant "${t}" (known: "day")`);let n=e;return q("date",V)+`
  <div class="nn-ui-date">
    <label class="ui-label">${l(n.label)}</label>
    <input class="ui-field" type="date">
    ${n.help?`<div class="ui-help">${l(n.help)}</div>`:""}
  </div>
${v("ui-date")}`},extract:e=>{let t=U(e,"ui-date");if(!t)throw new p(`citizen "ui-date" extract: the class="nn-ui-date" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="date"/.test(t))throw new p('citizen "ui-date" extract: the date field is missing from the anchor slice');return{label:X(t),help:K(t)}}},wn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The upload's label, above the picker."},{name:"accept",tier:"advanced",type:"text",label:"Accept",description:"The file types the picker allows \u2014 e.g. .pdf,.jpg"},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the picker."}],lt={kind:"ui-file",name:"File Upload",category:"UI Components",variants:["pick"],propSpecs:wn,defaults:()=>({label:"Send a reference",accept:"",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="pick")throw new p(`citizen "ui-file": unknown variant "${t}" (known: "pick")`);let n=e,i=(n.accept??"").trim();return q("file",V+`& .ui-filefield { padding: 8px 10px; }
`)+`
  <div class="nn-ui-file">
    <label class="ui-label">${l(n.label)}</label>
    <input class="ui-field ui-filefield" type="file"${i?` accept="${l(i)}"`:""}>
    ${n.help?`<div class="ui-help">${l(n.help)}</div>`:""}
  </div>
${v("ui-file")}`},extract:e=>{let t=U(e,"ui-file");if(!t)throw new p(`citizen "ui-file" extract: the class="nn-ui-file" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),accept:b((t.match(/accept="([^"]*)"/)??["",""])[1]??""),help:K(t)}}},kn=[...te("search field")],ct={kind:"ui-search",name:"Search",category:"UI Components",variants:["field"],propSpecs:kn,defaults:()=>({label:"Search the site",placeholder:"What are you looking for\u2026",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new p(`citizen "ui-search": unknown variant "${t}" (known: "field")`);let n=e;return q("search",V)+`
  <div class="nn-ui-search">
    <label class="ui-label">${l(n.label)}</label>
    <input class="ui-field" type="search" placeholder="${l(n.placeholder)}">
    ${n.help?`<div class="ui-help">${l(n.help)}</div>`:""}
  </div>
${v("ui-search")}`},extract:e=>{let t=U(e,"ui-search");if(!t)throw new p(`citizen "ui-search" extract: the class="nn-ui-search" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="search"/.test(t))throw new p('citizen "ui-search" extract: the search field is missing from the anchor slice');return{label:X(t),placeholder:b((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),help:K(t)}}},$n=[...te("checkbox group"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the group."},description:"The choices, in order \u2014 any number carry checks."},{name:"checked",tier:"advanced",type:"text",label:"Checked choices",description:'Which choices start checked, comma-separated positions \u2014 e.g. "1,3" (1-based).'}],dt={kind:"ui-checks",name:"Checkbox Group",category:"UI Components",variants:["many"],propSpecs:$n,defaults:()=>({label:"The services",placeholder:"",help:"",options:["Bridal","Party","Everyday"],checked:"1"}),render:(e,t)=>{if(t!==void 0&&t!=="many")throw new p(`citizen "ui-checks": unknown variant "${t}" (known: "many")`);let n=e,i=new Set((n.checked??"").split(",").map(c=>parseInt(c.trim(),10)).filter(c=>Number.isFinite(c)&&c>=1)),r=(n.options??[]).map((c,a)=>`    <div class="ui-row">
      <input class="ui-field" type="checkbox"${i.has(a+1)?" checked":""}>
      <label class="ui-label">${l(c)}</label>
    </div>`).join(`
`);return q("checks",V)+`
  <div class="nn-ui-checks">
    <label class="ui-label">${l(n.label)}</label>
${r}
    ${n.help?`<div class="ui-help">${l(n.help)}</div>`:""}
  </div>
${v("ui-checks")}`},extract:e=>{let t=U(e,"ui-checks");if(!t)throw new p(`citizen "ui-checks" extract: the class="nn-ui-checks" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(r=>b(r[1]??"")),i=[...t.matchAll(/<input class="ui-field" type="checkbox"(\s+checked)?>/g)].map((r,c)=>r[1]?c+1:0).filter(Boolean);return{label:n[0]??"",options:n.slice(1),checked:i.join(","),help:K(t)}}},vn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The time's label, above the field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],pt={kind:"ui-time",name:"Time",category:"UI Components",variants:["hour"],propSpecs:vn,defaults:()=>({label:"The time",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="hour")throw new p(`citizen "ui-time": unknown variant "${t}" (known: "hour")`);let n=e;return q("time",V)+`
  <div class="nn-ui-time">
    <label class="ui-label">${l(n.label)}</label>
    <input class="ui-field" type="time">
    ${n.help?`<div class="ui-help">${l(n.help)}</div>`:""}
  </div>
${v("ui-time")}`},extract:e=>{let t=U(e,"ui-time");if(!t)throw new p(`citizen "ui-time" extract: the class="nn-ui-time" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="time"/.test(t))throw new p('citizen "ui-time" extract: the time field is missing from the anchor slice');return{label:X(t),help:K(t)}}},Sn=[...te("multi-select"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the list."},description:"The choices, in order \u2014 the visitor picks any number."},{name:"size",tier:"advanced",type:"number",label:"Rows shown",range:[2,12],description:"How many choices the list shows at once."}],ut={kind:"ui-multi",name:"Multi-Select",category:"UI Components",variants:["list"],propSpecs:Sn,defaults:()=>({label:"The days",placeholder:"",help:"",options:["Monday","Wednesday","Friday"],size:3}),render:(e,t)=>{if(t!==void 0&&t!=="list")throw new p(`citizen "ui-multi": unknown variant "${t}" (known: "list")`);let n=e,i=Math.max(2,Math.min(12,n.size??3)),r=(n.options??[]).map(c=>`      <option>${l(c)}</option>`).join(`
`);return q("multi",V+`& select.ui-field[multiple] { padding: 6px; }
`)+`
  <div class="nn-ui-multi">
    <label class="ui-label">${l(n.label)}</label>
    <select class="ui-field" multiple size="${i}">
${r}
    </select>
    ${n.help?`<div class="ui-help">${l(n.help)}</div>`:""}
  </div>
${v("ui-multi")}`},extract:e=>{let t=U(e,"ui-multi");if(!t)throw new p(`citizen "ui-multi" extract: the class="nn-ui-multi" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),options:[...t.matchAll(/<option>([\s\S]*?)<\/option>/g)].map(n=>b(n[1]??"")),size:Number((t.match(/size="(\d+)"/)??["","3"])[1]??3),help:K(t)}}},zn=[...te("tags field"),{name:"tags",tier:"recommended",type:"list",label:"Tags",item:{name:"tag",tier:"recommended",type:"text",label:"Tag",description:"One tag chip."},description:"The chips, in order."}],ht={kind:"ui-tags",name:"Tags",category:"UI Components",variants:["chips"],propSpecs:zn,defaults:()=>({label:"The interests",placeholder:"",help:"",tags:["Henna","Bridal","Minimal"]}),render:(e,t)=>{if(t!==void 0&&t!=="chips")throw new p(`citizen "ui-tags": unknown variant "${t}" (known: "chips")`);let n=e,i=(n.tags??[]).map(r=>`<span class="ui-tag">${l(r)}</span>`).join("");return q("tags",V+`& .ui-tags { display: flex; flex-wrap: wrap; gap: 8px; }
  & .ui-tag { font-family: var(--label, system-ui, sans-serif); font-size: .8rem; padding: 4px 12px; border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 999px; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); }
`)+`
  <div class="nn-ui-tags">
    <label class="ui-label">${l(n.label)}</label>
    <div class="ui-tags">${i}</div>
    ${n.help?`<div class="ui-help">${l(n.help)}</div>`:""}
  </div>
${v("ui-tags")}`},extract:e=>{let t=U(e,"ui-tags");if(!t)throw new p(`citizen "ui-tags" extract: the class="nn-ui-tags" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),tags:[...t.matchAll(/<span class="ui-tag">([^<]*)<\/span>/g)].map(n=>b(n[1]??"")),help:K(t)}}},Tn=[{name:"label",tier:"recommended",type:"text",label:"Line",description:"The line beside the bot-check box."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the box."}],ft={kind:"ui-captcha",name:"Captcha",category:"UI Components",variants:["bot"],propSpecs:Tn,defaults:()=>({label:"I'm not a robot",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="bot")throw new p(`citizen "ui-captcha": unknown variant "${t}" (known: "bot")`);let n=e;return q("captcha",V+`& .ui-captcha { display: inline-flex; flex-direction: column; gap: 8px; border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; background: color-mix(in srgb, var(--paper, #fff) 75%, transparent); padding: 14px 16px; max-width: 320px; }
`)+`
  <div class="nn-ui-captcha">
    <div class="ui-captcha">
      <div class="ui-row">
        <input class="ui-field" type="checkbox">
        <label class="ui-label">${l(n.label)}</label>
      </div>
    </div>
    ${n.help?`<div class="ui-help">${l(n.help)}</div>`:""}
  </div>
${v("ui-captcha")}`},extract:e=>{let t=U(e,"ui-captcha");if(!t)throw new p(`citizen "ui-captcha" extract: the class="nn-ui-captcha" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="checkbox"/.test(t))throw new p('citizen "ui-captcha" extract: the bot-check box is missing from the anchor slice');return{label:[...t.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(i=>b(i[1]??""))[0]??"",help:K(t)}}},Cn=[...te("autocomplete"),{name:"suggestions",tier:"recommended",type:"list",label:"Suggestions",item:{name:"suggestion",tier:"recommended",type:"text",label:"Suggestion",description:"One suggestion as the visitor types."},description:"The suggestions the field offers."}],mt={kind:"ui-complete",name:"Autocomplete",category:"UI Components",variants:["suggest"],propSpecs:Cn,defaults:()=>({label:"The city",placeholder:"Start typing\u2026",help:"",suggestions:["Mumbai","Delhi","Bengaluru"]}),render:(e,t)=>{if(t!==void 0&&t!=="suggest")throw new p(`citizen "ui-complete": unknown variant "${t}" (known: "suggest")`);let n=e,i=(n.suggestions??[]).map(r=>`      <option value="${l(r)}"></option>`).join(`
`);return q("complete",V)+`
  <div class="nn-ui-complete">
    <label class="ui-label">${l(n.label)}</label>
    <input class="ui-field" type="text" list="nn-dl-ui-complete" placeholder="${l(n.placeholder)}">
    <datalist id="nn-dl-ui-complete">
${i}
    </datalist>
    ${n.help?`<div class="ui-help">${l(n.help)}</div>`:""}
  </div>
${v("ui-complete")}`},extract:e=>{let t=U(e,"ui-complete");if(!t)throw new p(`citizen "ui-complete" extract: the class="nn-ui-complete" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),placeholder:b((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),suggestions:[...t.matchAll(/<option value="([^"]*)"><\/option>/g)].map(n=>b(n[1]??"")),help:K(t)}}};var En=[{name:"stats",tier:"recommended",type:"list",label:"Cards (unbound)",item:{name:"item",tier:"recommended",type:"text",label:"Card",description:"One card's raw data \u2014 the keys the card renders."},description:"The cards when the repeater is NOT bound to a collection."},{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the cards."},{name:"titleField",tier:"recommended",type:"text",label:"Title field",description:"The collection's field the card titles come from."},{name:"textField",tier:"recommended",type:"text",label:"Text field",description:"The collection's field the card texts come from."},{name:"columns",tier:"advanced",type:"enum",label:"Columns",options:["two","three","four"],description:"How many cards a row carries."}],gt={kind:"repeater",name:"Repeater",category:"CMS",variants:["cards"],propSpecs:En,defaults:()=>({heading:"What we offer",titleField:"title",textField:"text",columns:"three"}),render:(e,t)=>{if(t!==void 0&&t!=="cards")throw new p(`citizen "repeater": unknown variant "${t}" (known: "cards")`);let n=e,i=n.columns==="two"?2:n.columns==="four"?4:3,c=(n.stats??[]).map(a=>{let f=a[n.titleField??"title"]??"",g=a[n.textField??"text"]??"";return`      <div class="rp-card">
        <div class="rp-title">${l(f)}</div>
        <div class="rp-text">${Z(l(g))}</div>
      </div>`}).join(`
`);return j("repeater",`& .rp-grid { display: grid; grid-template-columns: repeat(${i}, 1fr); gap: 20px; max-width: 960px; margin-top: 24px; }
  & .rp-card { background: color-mix(in srgb, var(--paper, #fff) 55%, transparent); border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 10px; padding: 18px 20px; }
  & .rp-title { font-family: var(--display, Georgia, serif); font-size: 1.05rem; margin-bottom: 8px; }
  & .rp-text { font-size: .95rem; color: var(--soft, rgba(0,0,0,.6)); line-height: 1.6; }
  @media (max-width: 768px) { & .rp-grid { grid-template-columns: 1fr; } }
`)+`
  <h2 class="band-title">${l(n.heading)}</h2>
    <div class="rp-grid">
${c}
    </div>
${v("repeater")}`},extract:e=>{if(!e.includes('class="nn-repeater"')&&!e.includes("rp-grid"))throw new p(`citizen "repeater" extract: the class="nn-repeater" anchor is missing \u2014 this markup is not this citizen's render`);let t=b((e.match(/<h2 class="band-title">([^<]*)<\/h2>/)??["",""])[1]??""),n=(e.match(/repeat\((\d)/)??[])[1],i=[...e.matchAll(/<div class="rp-card">\s*<div class="rp-title">([^<]*)<\/div>\s*<div class="rp-text">([\s\S]*?)<\/div>\s*<\/div>/g)].map(r=>({title:b(r[1]??""),text:ee(b((r[2]??"").trim()))}));return{heading:t,columns:n==="2"?"two":n==="4"?"four":"three",...i.length?{stats:i,titleField:"title",textField:"text"}:{}}}};var Rn=/^(auto|\d+(\.\d+)?fr|\d+px|minmax\(\d+px,\s*auto\))$/i,bt=e=>{let t=[],n=0,i="";for(let r of e)r==="("?n++:r===")"&&n--,r===","&&n===0?(t.push(i),i=""):i+=r;return t.push(i),t.map(r=>r.trim()).filter(Boolean)},yt=(e,t)=>{let n=bt(e??"");return(n.length?n:bt(t)).map(r=>Rn.test(r)?r.toLowerCase().replace(/\s*,\s*/g,","):"1fr")},An=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the grid."},{name:"cols",tier:"recommended",type:"text",label:"Column tracks",description:"The fr template, comma-separated \u2014 e.g. 1fr,9fr. The canvas ruler reads these off the selected section."},{name:"rows",tier:"recommended",type:"text",label:"Row tracks",description:"The row template, comma-separated \u2014 e.g. minmax(240px,Auto),minmax(180px,Auto). The left ladder reads these."},{name:"cells",tier:"recommended",type:"list",label:"Cells",item:{name:"cell",tier:"recommended",type:"text",label:"Cell",description:"One cell \u2014 Title | The cell's text."},description:"The cells flow into the tracks in order."},{name:"gap",tier:"advanced",type:"text",label:"Gap",description:"The gutter between tracks, px \u2014 e.g. 24px."}],xt={kind:"grid",name:"Grid",category:"Sections",variants:["tracks"],propSpecs:An,defaults:()=>({heading:"Built on the grid",cols:"1fr,1fr",rows:"minmax(220px,Auto)",gap:"24px",cells:[{cell:"Measured first | Every track is named before a single pixel is placed."},{cell:"Honest reflow | The same tracks collapse to one column on a phone."}]}),render:(e,t)=>{if(t!==void 0&&t!=="tracks")throw new p(`citizen "grid": unknown variant "${t}" (known: "tracks")`);let n=e,i=yt(n.cols,"1fr,1fr"),r=yt(n.rows,"minmax(220px,auto)"),c=/^\d+px$/.test((n.gap??"").trim())?(n.gap??"").trim():"24px",a=(n.cells??[]).map(f=>{let g=f?.cell??"",T=g.indexOf("|"),C=(T>=0?g.slice(0,T):g).trim(),z=T>=0?g.slice(T+1).trim():"";return`      <div class="nn-cell">
        <div class="nn-cell-title">${l(C)}</div>
        <div class="nn-cell-text">${Z(l(z))}</div>
      </div>`}).join(`
`);return j("grid",`& .nn-grid-canvas { display: grid; grid-template-columns: ${i.join(" ")}; grid-template-rows: ${r.join(" ")}; gap: ${c}; max-width: 1080px; margin-top: 24px; }
  & .nn-cell { background: color-mix(in srgb, var(--paper, #fff) 55%, transparent); border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 10px; padding: 18px 20px; }
  & .nn-cell-title { font-family: var(--display, Georgia, serif); font-size: 1.05rem; margin-bottom: 8px; }
  & .nn-cell-text { font-size: .95rem; color: var(--soft, rgba(0,0,0,.6)); line-height: 1.6; }
  @media (max-width: 768px) { & .nn-grid-canvas { grid-template-columns: 1fr; grid-template-rows: auto; } }
`)+`
  <h2 class="band-title">${l(n.heading??"")}</h2>
    <div class="nn-grid-canvas">
${a}
    </div>
${v("grid")}`},extract:e=>{if(!e.includes("nn-grid-canvas"))throw new p(`citizen "grid" extract: the class="nn-grid-canvas" anchor is missing \u2014 this markup is not this citizen's render`);let t=b((e.match(/<h2 class="band-title">([^<]*)<\/h2>/)??["",""])[1]??""),n=f=>{let g=[],T=0,C="";for(let z of f)z==="("?T++:z===")"&&T--,z===" "&&T===0?(g.push(C),C=""):C+=z;return g.push(C),g.map(z=>z.trim()).filter(Boolean)},i=n((e.match(/grid-template-columns:\s*([^;]+);/)??["",""])[1]?.trim()??""),r=n((e.match(/grid-template-rows:\s*([^;]+);/)??["",""])[1]?.trim()??""),c=(e.match(/\.nn-grid-canvas \{[^}]*?gap:\s*(\d+px)/)??[])[1]??"24px",a=[...e.matchAll(/<div class="nn-cell">\s*<div class="nn-cell-title">([^<]*)<\/div>\s*<div class="nn-cell-text">([\s\S]*?)<\/div>\s*<\/div>/g)].map(f=>({cell:[b(f[1]??""),ee(b((f[2]??"").trim()))].filter(Boolean).join(" | ")}));return{heading:t,cols:i.join(","),rows:r.join(","),gap:c,cells:a}}};var wt=new Map([Ie,De,Fe,Be,We,Me,_e,Ue,Ge,Je,Ye,Ke,Qe,Xe,Ze,et,tt,nt,rt,it,at,ot,st,lt,ct,dt,pt,ut,ht,ft,mt,gt,xt].map(e=>[e.kind,e]));function kt(e){let t=wt.get(e);if(!t)throw new Error(`catalog: no citizen named "${e}" \u2014 the known kinds are: ${In().join(", ")}`);return t}function In(){return[...wt.keys()]}var se={beauty:{label:"Beauty & Bridal",light:{paper:"#faf6f1",ink:"#2b2420",soft:"#6f6259",accent:"#9c5a4c","accent-soft":"rgba(156,90,76,.14)",line:"rgba(43,36,32,.16)",card:"#fffdf9"},dark:{paper:"#191412",ink:"#ede4da",soft:"#a89a8e",accent:"#d29486","accent-soft":"rgba(210,148,134,.13)",line:"rgba(237,228,218,.18)",card:"#221b18"}},interiors:{label:"Interiors & Spaces",light:{paper:"#f4f1ea",ink:"#3b3126",soft:"#857b6e",accent:"#a98d5f","accent-soft":"rgba(169,141,95,.15)",line:"rgba(59,49,38,.18)",card:"#fffdf6"},dark:{paper:"#1c1915",ink:"#e4dcc8",soft:"#a39a8a",accent:"#c9ae7c","accent-soft":"rgba(201,174,124,.14)",line:"rgba(228,220,200,.2)",card:"#262119"}},wellness:{label:"Nutrition & Mind",light:{paper:"#f5f7f2",ink:"#26332b",soft:"#66756c",accent:"#4f7a5e","accent-soft":"rgba(79,122,94,.14)",line:"rgba(38,51,43,.17)",card:"#fdfefb"},dark:{paper:"#151b17",ink:"#e2e8df",soft:"#93a298",accent:"#8fb99e","accent-soft":"rgba(143,185,158,.13)",line:"rgba(226,232,223,.19)",card:"#1c2420"}},coaching:{label:"Coaching & Movement",light:{paper:"#faf7f0",ink:"#23211c",soft:"#6e6a60",accent:"#a07d22","accent-soft":"rgba(160,125,34,.15)",line:"rgba(35,33,28,.16)",card:"#fffdf7"},dark:{paper:"#181613",ink:"#ece7da",soft:"#a29b8c",accent:"#d3ac4e","accent-soft":"rgba(211,172,78,.14)",line:"rgba(236,231,218,.19)",card:"#201d18"}},bakes:{label:"Bakes & Cakes",light:{paper:"#fbf6ec",ink:"#35281e",soft:"#77664f",accent:"#b4763b","accent-soft":"rgba(180,118,59,.15)",line:"rgba(53,40,30,.17)",card:"#fffdf6"},dark:{paper:"#1a1410",ink:"#f0e6d6",soft:"#a8977f",accent:"#d19a5e","accent-soft":"rgba(209,154,94,.14)",line:"rgba(240,230,214,.19)",card:"#241b14"}},estates:{label:"Real Estate",light:{paper:"#f7f6f3",ink:"#262b31",soft:"#68707a",accent:"#8c7a54","accent-soft":"rgba(140,122,84,.15)",line:"rgba(38,43,49,.16)",card:"#fefdfb"},dark:{paper:"#16191c",ink:"#e5e7e4",soft:"#98a1a8",accent:"#c0aa78","accent-soft":"rgba(192,170,120,.14)",line:"rgba(229,231,228,.19)",card:"#1d2125"}},atelier:{label:"Fashion & Atelier",light:{paper:"#fbfaf8",ink:"#1e1c1a",soft:"#6c6862",accent:"#7a3b3b","accent-soft":"rgba(122,59,59,.13)",line:"rgba(30,28,26,.15)",card:"#ffffff"},dark:{paper:"#171514",ink:"#ece8e2",soft:"#a29c93",accent:"#c07a6f","accent-soft":"rgba(192,122,111,.13)",line:"rgba(236,232,226,.18)",card:"#201d1b"}},education:{label:"Tutors & Learning",light:{paper:"#f8f7f2",ink:"#2a2d33",soft:"#6a6f78",accent:"#46617a","accent-soft":"rgba(70,97,122,.14)",line:"rgba(42,45,51,.16)",card:"#fefdfb"},dark:{paper:"#16181b",ink:"#e4e6ea",soft:"#99a0ab",accent:"#8ba6c0","accent-soft":"rgba(139,166,192,.14)",line:"rgba(228,230,234,.19)",card:"#1d2024"}},pets:{label:"Pets & Care",light:{paper:"#f7f5ef",ink:"#2e2a22",soft:"#6f6a5c",accent:"#5a6b3f","accent-soft":"rgba(90,107,63,.14)",line:"rgba(46,42,34,.16)",card:"#fefcf7"},dark:{paper:"#171612",ink:"#eae6da",soft:"#a19a88",accent:"#a9ba80","accent-soft":"rgba(169,186,128,.13)",line:"rgba(234,230,218,.18)",card:"#201e18"}}};var B=e=>e===void 0?"0":typeof e=="number"?`${e}px`:e,fe=["header","sidebar-left","main","sidebar-right","footer"],xe=e=>e.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),$t=se,ye=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),vt={single:"minmax(0, 1fr)","with-left-sidebar":"minmax(0, 280px) minmax(0, 1fr)","with-right-sidebar":"minmax(0, 1fr) minmax(0, 280px)","both-sidebars":"minmax(0, 240px) minmax(0, 1fr) minmax(0, 240px)"};function St(e){return e==="header"?"header":e==="main"?"main":e==="sidebar-left"||e==="sidebar-right"?"aside":"div"}function On(e,t,n){let i=new Map;return(e??[]).map(r=>{if(r.hidden)return null;let c=t(r.kind),a=r.variant??c.variants[0]??"",f=(i.get(r.kind)??0)+1;i.set(r.kind,f);let g=r.label===void 0?"":` label="${encodeURIComponent(r.label)}"`,T=r.size?.w===void 0?"":` w="${r.size.w}"`,C=r.size?.h===void 0?"":` h="${r.size.h}"`,z=r.style===void 0?"":` style="${encodeURIComponent(JSON.stringify(r.style))}"`,_=r.pos===void 0?"":` pos="${encodeURIComponent(JSON.stringify(r.pos))}"`,F=r.grid===void 0?"":` grid="${encodeURIComponent(JSON.stringify(r.grid))}"`,I=r.bp===void 0?"":` bp="${encodeURIComponent(JSON.stringify(r.bp))}"`,L=r.bind===void 0||Object.keys(r.bind).length===0?"":` bind="${encodeURIComponent(JSON.stringify(r.bind))}"`,y=[];if(r.size?.w!==void 0&&y.push(`width:${r.size.w}px`,"margin-inline:auto"),r.size?.h!==void 0&&y.push(`height:${r.size.h}px`),r.pos?y.push(r.style?.absolutized?"position:absolute":"position:relative",`left:${r.pos.x}px`,`top:${r.pos.y}px`):r.style?.absolutized&&y.push("position:absolute","left:0px","top:0px"),r.grid&&((r.grid.c!==void 0||r.grid.span!==void 0)&&y.push(`grid-column:${r.grid.c??"auto"} / span ${r.grid.span??12}`),(r.grid.r!==void 0||r.grid.rspan!==void 0)&&y.push(`grid-row:${r.grid.r??"auto"} / span ${r.grid.rspan??1}`)),r.style?.align&&y.push(`text-align:${r.style.align}`),r.style?.valign&&y.push(`align-self:${r.style.valign}`),r.style?.width!==void 0?y.push(`max-width:${r.style.width}px`,"margin-inline:auto"):r.style?.stretch&&y.push("max-width:100%","margin-inline:auto"),r.style?.padSides){let o=r.style.padSides;y.push(`padding:${B(o.t)} ${B(o.r)} ${B(o.b)} ${B(o.l)}`)}else r.style?.pad!==void 0&&y.push(`padding:${B(r.style.pad)}`);if(r.style?.dock==="left"&&(r.style.width!==void 0||r.style.stretch)?y.push("margin-left:0","margin-right:auto"):r.style?.dock==="right"&&(r.style.width!==void 0||r.style.stretch)?y.push("margin-left:auto","margin-right:0"):r.style?.dock==="center"&&(r.style.width!==void 0||r.style.stretch)&&y.push("margin-inline:auto"),r.style?.fontSize!==void 0&&y.push(`font-size:${r.style.fontSize}px`),r.style?.fontWeight!==void 0&&y.push(`font-weight:${r.style.fontWeight}`),r.style?.textColor&&y.push(`color:${r.style.textColor}`),r.style?.bg&&y.push(`background:${r.style.bg}`),r.style?.fontFamily&&y.push(`font-family:${r.style.fontFamily}`),r.style?.opacity!==void 0&&y.push(`opacity:${r.style.opacity/100}`),r.style?.z!==void 0&&y.push(`z-index:${r.style.z}`),r.style?.lineHeight!==void 0&&y.push(`line-height:${r.style.lineHeight}`),r.style?.letterSpacing!==void 0&&y.push(`letter-spacing:${r.style.letterSpacing}px`),r.style?.textTransform&&y.push(`text-transform:${r.style.textTransform}`),r.style?.radiusCorners){let o=r.style.radiusCorners;y.push(`border-radius:${o.tl??0}px ${o.tr??0}px ${o.br??0}px ${o.bl??0}px`)}else r.style?.radius!==void 0&&y.push(`border-radius:${r.style.radius}px`);if(r.style?.borderSides){let o=r.style.borderSides;y.push(`border-width:${o.t??0}px ${o.r??0}px ${o.b??0}px ${o.l??0}px`),y.push(`border-style:${r.style.borderStyle??"solid"}`),y.push(`border-color:${r.style.borderColor??"currentColor"}`)}else r.style?.borderWidth&&y.push(`border:${r.style.borderWidth}px solid ${r.style.borderColor??"currentColor"}`);if(r.style?.shadow){let o=r.style.shadow;y.push(`box-shadow:${o.x??0}px ${o.y??2}px ${o.blur??8}px ${o.spread??0}px ${o.color??"rgba(0,0,0,.16)"}`)}else r.style?.shadowBlur&&y.push(`box-shadow:0 2px ${r.style.shadowBlur}px rgba(0,0,0,.16)`);if(r.style?.marginSides){let o=r.style.marginSides;y.push(`margin:${B(o.t)} ${B(o.r)} ${B(o.b)} ${B(o.l)}`)}else r.style?.margin!==void 0&&y.push(`margin-bottom:${B(r.style.margin)}`);let W=y.length?` style="${y.join(";")}"`:"",E=r.style?.fx?.entrance?` nn-fx-${r.style.fx.entrance}`:"",G=r.style?.fx?.reveal?" data-nn-reveal":"",A=c,h={...typeof A.defaults=="function"?A.defaults():A.defaults??{},...r.props??{}};if(r.bind&&n){let o={...r.props};for(let[$,d]of Object.entries(r.bind)){let R=n.find(S=>S.name===d);R&&(o[$]=R.records.map(S=>{let M={};for(let[ie,pe]of Object.entries(S))M[ie]=String(pe??"");return M}))}h=o}let x=c.render(h,a),u=r.style?.ts?xe(String(r.style.ts)):null,s=W||u||E||G?x.replace(/(<(?:section|div|header|footer|nav|article|main|figure|aside|blockquote|p|h[1-6]|dl|ul|ol)\b)([^>]*)/,(o,$,d)=>{let R=d;if(u){let S=R.match(/\s*class="([^"]*)"/);S?R=R.replace(S[0],` class="${S[1]} nn-ts-${u}"`):R=` class="nn-ts-${u}"`+R}if(E){let S=R.match(/\s*class="([^"]*)"/);S?R=R.replace(S[0],` class="${S[1]}${E}"`):R=` class="${E.trim()}"`+R}return $+(W??"")+R+G}):x,w=[],k=o=>{let $=[];if(!o)return $;if(o.align&&$.push(`text-align:${o.align}`),o.valign&&$.push(`align-self:${o.valign}`),o.width!==void 0&&$.push(`max-width:${o.width}px`,"margin-inline:auto"),o.padSides){let d=o.padSides;$.push(`padding:${B(d.t)} ${B(d.r)} ${B(d.b)} ${B(d.l)}`)}else o.pad!==void 0&&$.push(`padding:${B(o.pad)}`);if(o.fontSize!==void 0&&$.push(`font-size:${o.fontSize}px`),o.fontWeight!==void 0&&$.push(`font-weight:${o.fontWeight}`),o.textColor&&$.push(`color:${o.textColor}`),o.bg&&$.push(`background:${o.bg}`),o.fontFamily&&$.push(`font-family:${o.fontFamily}`),o.borderSides){let d=o.borderSides;$.push(`border-width:${d.t??0}px ${d.r??0}px ${d.b??0}px ${d.l??0}px`),$.push(`border-style:${o.borderStyle??"solid"}`),$.push(`border-color:${o.borderColor??"currentColor"}`)}else o.borderWidth&&$.push(`border:${o.borderWidth}px solid ${o.borderColor??"currentColor"}`);if(o.radiusCorners){let d=o.radiusCorners;$.push(`border-radius:${d.tl??0}px ${d.tr??0}px ${d.br??0}px ${d.bl??0}px`)}else o.radius!==void 0&&$.push(`border-radius:${o.radius}px`);if(o.shadow){let d=o.shadow;$.push(`box-shadow:${d.x??0}px ${d.y??2}px ${d.blur??8}px ${d.spread??0}px ${d.color??"rgba(0,0,0,.16)"}`)}else o.shadowBlur&&$.push(`box-shadow:0 2px ${o.shadowBlur}px rgba(0,0,0,.16)`);if(o.lineHeight!==void 0&&$.push(`line-height:${o.lineHeight}`),o.letterSpacing!==void 0&&$.push(`letter-spacing:${o.letterSpacing}px`),o.textTransform&&$.push(`text-transform:${o.textTransform}`),o.opacity!==void 0&&$.push(`opacity:${o.opacity/100}`),o.z!==void 0&&$.push(`z-index:${o.z}`),o.marginSides){let d=o.marginSides;$.push(`margin:${B(d.t)} ${B(d.r)} ${B(d.b)} ${B(d.l)}`)}else o.margin!==void 0&&$.push(`margin-bottom:${B(o.margin)}`);return o.size?.w!==void 0&&$.push(`width:${o.size.w}px`,"margin-inline:auto"),o.size?.h!==void 0&&$.push(`height:${o.size.h}px`),o.pos&&$.push("position:relative",`left:${o.pos.x??0}px`,`top:${o.pos.y??0}px`),o.grid&&((o.grid.c!==void 0||o.grid.span!==void 0)&&$.push(`grid-column:${o.grid.c??"auto"} / span ${o.grid.span??12}`),(o.grid.r!==void 0||o.grid.rspan!==void 0)&&$.push(`grid-row:${o.grid.r??"auto"} / span ${o.grid.rspan??1}`)),$},m=(o,$)=>{let d=k(o);return d.length?`@media (max-width:${$}px){#${r.kind}-${f}{${d.join(";")}}}`:""};r.bp?.tablet&&w.push(m(r.bp.tablet,768)),r.bp?.mobile&&w.push(m(r.bp.mobile,390));let P=w.length?`<style>${w.join("")}</style>`:"";return`<!--nn-section:${r.kind}:${a}:id="${r.kind}-${f}"${g}${T}${C}${z}${_}${F}${I}${L}-->
${P}${s}
<!--/nn-section-->`}).filter(r=>r!==null).join(`
`)}function zt(e,t){let n=e.theme??"beauty",i=$t[n]??$t.beauty,r=u=>Object.entries(u).map(([s,w])=>`--${s}:${w}`).join(";"),c=e.palette?Object.entries(e.palette).filter(([u,s])=>u in i.light&&s!==i.light[u]).map(([u,s])=>`--${u}:${s}`):[],a=e.design,f=a?.swatches?.length?a.swatches.map(u=>`--sw-${xe(u.name)}:${u.color}`).join(";"):"",g=Object.values(e.slots).flat(),T=new Set(g.map(u=>u.style?.fx?.entrance).filter(u=>!!u)),C=g.some(u=>u.style?.fx?.reveal),z={rise:"@keyframes nn-rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}",fade:"@keyframes nn-fade{from{opacity:0}to{opacity:1}}",zoom:"@keyframes nn-zoom{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}"},_=[...T].map(u=>`[class*=nn-fx-${u}]{animation:nn-${u} .7s ease-out both}`).join(""),F=T.size||C?`<style data-nn-fx>@media (prefers-reduced-motion: no-preference){${[...T].map(u=>z[u]??"").join("")}${_}}${C?"[data-nn-reveal]{will-change:opacity,transform}":""}</style>`:"",I=C?'<script data-nn-fx>(function(){var els=[].slice.call(document.querySelectorAll("[data-nn-reveal]"));if(!els.length)return;if(!("IntersectionObserver" in window))return;var hidden="nn-reveal-hidden";var css=document.createElement("style");css.textContent="."+hidden+"{opacity:0;transform:translateY(24px)}."+hidden+"[class*=nn-fx-]{animation:none}";document.head.appendChild(css);els.forEach(function(el){el.classList.add(hidden)});var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.remove(hidden);io.unobserve(en.target)}})},{threshold:.18});els.forEach(function(el){io.observe(el)})})();<\/script>':"",L=a?.textStyles?.length?"<style data-nn-ts>"+a.textStyles.map(u=>{let s=[];return u.fontFamily&&s.push(`font-family:${u.fontFamily}`),u.fontSize!==void 0&&s.push(`font-size:${u.fontSize}px`),u.fontWeight!==void 0&&s.push(`font-weight:${u.fontWeight}`),u.textColor&&s.push(`color:${u.textColor}`),u.lineHeight!==void 0&&s.push(`line-height:${u.lineHeight}`),s.length?`.nn-ts-${xe(u.name)}{${s.join(";")}}`:""}).filter(Boolean).join("")+"</style>":"",y=Object.entries(Q).map(([u,s],w)=>`@media (max-width:${s}px){.nn-page{--nn-pad:${18-w*2}px}}`).join(`
`),W=vt[e.layout]??vt.single,E=u=>{let s=On(e.slots[u],t,e.collections);return s?`<!--nn-slot:${u}-->
<${St(u)} class="nn-slot" data-slot="${u}">
${s}
</${St(u)}>
<!--/nn-slot:${u}-->`:""},G=u=>(e.slots[u]?.length??0)>0,A=E("header"),N=[];G("sidebar-left")&&N.push(E("sidebar-left")),N.push(E("main")),G("sidebar-right")&&N.push(E("sidebar-right"));let h=e.layout==="single"?N.join(`
`):`<div class="nn-shell">
${N.join(`
`)}
</div>`,x=E("footer");return`<!DOCTYPE html>
<html lang="en" data-theme-domain="${ye(n)}" data-layout="${e.layout}"${a&&(a.textStyles?.length||a.swatches?.length)?` data-design="${encodeURIComponent(JSON.stringify(a))}"`:""}${e.collections?.length?` data-collections="${encodeURIComponent(JSON.stringify(e.collections))}"`:""}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${ye(e.title)}</title>
${e.custom?.head?`<!--nn-head-->
${e.custom.head}
<!--/nn-head-->`:""}
${e.description?`<meta name="description" content="${ye(e.description)}">
`:""}<meta name="theme-color" content="${i.light.paper}">
<style>
@layer nn-page {
  :root {
    color-scheme: light;
    ${r(i.light)}${c.length?";"+c.join(";"):""}${f?";"+f:""}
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
  .nn-shell { display: grid; grid-template-columns: ${W}; gap: 28px; align-items: start; }
  .nn-slot { min-width: 0; position: relative; display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); } /* ISSUE-38: the containing block for the absolutized. B-2: the slot IS the 12-track canvas. */
  .nn-slot > * { grid-column: 1 / -1; min-width: 0; } /* B-2: a section spans all 12 tracks unless it carries a grid placement (an inline grid-column beats this rule) */
  @media (max-width: ${Q.sm}px) {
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
    @media (max-width: ${Q.xs}px) { section.hero { grid-template-columns: 1fr; } }
  }
  ${y}
  ${F}
}
</style>
</head>
<body>
<div class="nn-page">
${A}
${h}
${x}
</div>
${L}${I}${e.custom?.body?`
<!--nn-body-->
${e.custom.body}
<!--/nn-body-->`:""}
</body>
</html>
`}var re=class extends Error{constructor(t){super(t),this.name="ParseError"}};function Ln(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function D(e,t){if(!Ln(e))throw new re(`${t}: expected an object, got ${we(e)}`);return e}function we(e){return e===null?"null":Array.isArray(e)?"an array":typeof e}function O(e,t,n={}){if(typeof e!="string")throw new re(`${t}: expected a string, got ${we(e)}`);if(n.max!==void 0&&e.length>n.max)throw new re(`${t}: longer than ${n.max} characters`);if(n.pattern!==void 0&&!n.pattern.test(e))throw new re(`${t}: malformed`);return e}function oe(e,t){if(!Array.isArray(e))throw new re(`${t}: expected an array, got ${we(e)}`);return e}function ke(e,t,n={}){return O(e[t],t,n)}function $e(e,t,n={}){return e[t]===void 0?void 0:O(e[t],t,n)}var Tt=["single","with-left-sidebar","with-right-sidebar","both-sidebars"],de=(e,t,n)=>{if(typeof e=="number"){if(!Number.isFinite(e)||e<0||e>n)throw new TypeError(`${t}: expected 0-${n}`);return e}let i=O(e,t,{max:24});if(!/^-?\d*\.?\d+(px|%|rem|em|vw|vh)$/.test(i))throw new TypeError(`${t}: expected a number or a CSS length (px/%/rem/em/vw/vh)`);return i},ae=(e,t,n,i=["t","r","b","l"])=>{let r=D(e,t),c={};for(let a of i)r[a]!==void 0&&(c[a]=de(r[a],`${t}.${a}`,n));return c},Pn=/^(#[0-9a-fA-F]{3,8}|var\(--[a-z0-9-]+\)|[a-z][a-z0-9 ,().%\/#-]*)$/i,ve=(e,t)=>{let n=O(e,t,{max:200});if(!Pn.test(n))throw new TypeError(`${t}: expected a color, a var, or a gradient`);return n},le=(e,t,n)=>{let i=O(e,t,{max:12});if(!n.includes(i))throw new TypeError(`${t}: expected ${n.join("|")}`);return i},Ct=(e,t)=>{let n=D(e,t),i={},r=(c,a,f)=>{let g=n[c];if(g!==void 0){if(typeof g!="number"||!Number.isFinite(g)||g<a||g>f)throw new TypeError(`${t}.${c}: expected ${a}-${f}`);i[c]=g}};return r("x",-200,200),r("y",-200,200),r("blur",0,300),r("spread",-100,200),n.color!==void 0&&(i.color=ve(n.color,`${t}.color`)),i};function Nn(e){let t=D(e,"slots");for(let i of Object.keys(t))if(!fe.some(r=>r===i))throw new TypeError(`slots.${i}: unknown slot id (expected one of ${fe.join(" | ")})`);let n={};for(let i of fe){let r=t[i];r!==void 0&&(n[i]=oe(r,`slots.${i}`).map((c,a)=>{let f=D(c,`slots.${i}[${a}]`),g=O(f.kind,`slots.${i}[${a}].kind`,{max:60}),T=f.variant===void 0?void 0:O(f.variant,`slots.${i}[${a}].variant`,{max:40}),C=D(f.props,`slots.${i}[${a}].props`),z={kind:g,props:C};T!==void 0&&(z.variant=T);let _=f.id===void 0?void 0:O(f.id,`slots.${i}[${a}].id`,{max:60});_!==void 0&&(z.id=_);let F=f.label===void 0?void 0:O(f.label,`slots.${i}[${a}].label`,{max:200});F!==void 0&&(z.label=F);let I=f.hidden;if(I!==void 0){if(I!==!0)throw new TypeError(`slots.${i}[${a}].hidden: expected true when present`);z.hidden=!0}let L=f.locked;if(L!==void 0){if(L!==!0)throw new TypeError(`slots.${i}[${a}].locked: expected true when present`);z.locked=!0}let y=f.size;if(y!==void 0){let h=D(y,`slots.${i}[${a}].size`),x={};for(let u of["w","h"]){let s=h[u];if(s!==void 0){if(typeof s!="number"||!Number.isFinite(s)||s<120||s>5e3)throw new TypeError(`slots.${i}[${a}].size.${u}: expected 120-5000`);x[u]=s}}Object.keys(x).length&&(z.size=x)}let W=f.pos;if(W!==void 0){let h=D(W,`slots.${i}[${a}].pos`),x=h.x,u=h.y,s=w=>typeof w=="number"&&Number.isFinite(w)&&Math.abs(w)<=4e3;if(!s(x)||!s(u))throw new TypeError(`slots.${i}[${a}].pos: expected x/y within \xB14000`);z.pos={x,y:u}}let E=f.grid;if(E!==void 0){let h=D(E,`slots.${i}[${a}].grid`),x={},u=(s,w,k,m)=>{if(s!==void 0){if(typeof s!="number"||!Number.isInteger(s)||s<w||s>k)throw new TypeError(`slots.${i}[${a}].grid.${m}: expected ${w}-${k}`);x[m]=s}};u(h.c,1,12,"c"),u(h.span,1,12,"span"),u(h.r,1,200,"r"),u(h.rspan,1,200,"rspan"),Object.keys(x).length&&(z.grid=x)}let G=f.style;if(G!==void 0){let h=D(G,`slots.${i}[${a}].style`),x={},u=["left","center","right"];if(h.align!==void 0){let m=O(h.align,`slots.${i}[${a}].style.align`,{max:6});if(!u.includes(m))throw new TypeError(`slots.${i}[${a}].style.align: expected left|center|right`);x.align=m}if(h.ts!==void 0&&(x.ts=O(h.ts,`slots.${i}[${a}].style.ts`,{max:60})),h.dock!==void 0){let m=O(h.dock,`slots.${i}[${a}].style.dock`,{max:6});if(!["left","center","right"].includes(m))throw new TypeError(`slots.${i}[${a}].style.dock: expected left|center|right`);x.dock=m}if(h.stretch!==void 0){if(h.stretch!==!0)throw new TypeError(`slots.${i}[${a}].style.stretch: expected true when present`);x.stretch=!0}if(h.absolutized!==void 0){if(h.absolutized!==!0)throw new TypeError(`slots.${i}[${a}].style.absolutized: expected true when present`);x.absolutized=!0}if(h.fx!==void 0){let m=D(h.fx,`slots.${i}[${a}].style.fx`),P={};if(m.entrance!==void 0){let o=O(m.entrance,`slots.${i}[${a}].style.fx.entrance`,{max:6});if(!["rise","fade","zoom"].includes(o))throw new TypeError(`slots.${i}[${a}].style.fx.entrance: expected rise|fade|zoom`);P.entrance=o}if(m.reveal!==void 0){if(m.reveal!==!0)throw new TypeError(`slots.${i}[${a}].style.fx.reveal: expected true when present`);P.reveal=!0}Object.keys(P).length&&(x.fx=P)}if(h.padSides!==void 0){let m=ae(h.padSides,`slots.${i}[${a}].style.padSides`,400);Object.keys(m).length&&(x.padSides=m)}for(let[m,P]of[["width",2e3],["fontSize",200],["fontWeight",900]]){let o=h[m];if(o!==void 0){if(typeof o!="number"||!Number.isFinite(o)||o<=0||o>P)throw new TypeError(`slots.${i}[${a}].style.${m}: expected a sane positive number`);x[m]=o}}h.pad!==void 0&&(x.pad=de(h.pad,`slots.${i}[${a}].style.pad`,400)),h.valign!==void 0&&(x.valign=le(h.valign,`slots.${i}[${a}].style.valign`,["top","center","bottom"]));for(let m of["textColor","bg","borderColor"]){let P=h[m];P!==void 0&&(x[m]=ve(P,`slots.${i}[${a}].style.${m}`))}let s=h.z;if(s!==void 0){if(typeof s!="number"||!Number.isInteger(s)||s<0||s>999)throw new TypeError(`slots.${i}[${a}].style.z: expected an integer 0-999`);x.z=s}if(h.margin!==void 0&&(x.margin=de(h.margin,`slots.${i}[${a}].style.margin`,400)),h.marginSides!==void 0){let m=ae(h.marginSides,`slots.${i}[${a}].style.marginSides`,400);Object.keys(m).length&&(x.marginSides=m)}for(let[m,P]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let o=h[m];if(o!==void 0){if(typeof o!="number"||!Number.isFinite(o)||o<0||o>P)throw new TypeError(`slots.${i}[${a}].style.${m}: expected a sane number`);x[m]=o}}if(h.borderSides!==void 0){let m=ae(h.borderSides,`slots.${i}[${a}].style.borderSides`,40);Object.keys(m).length&&(x.borderSides=m)}if(h.borderStyle!==void 0&&(x.borderStyle=le(h.borderStyle,`slots.${i}[${a}].style.borderStyle`,["solid","dashed","dotted","none"])),h.radiusCorners!==void 0){let m=ae(h.radiusCorners,`slots.${i}[${a}].style.radiusCorners`,200,["tl","tr","br","bl"]);Object.keys(m).length&&(x.radiusCorners=m)}if(h.shadow!==void 0){let m=Ct(h.shadow,`slots.${i}[${a}].style.shadow`);Object.keys(m).length&&(x.shadow=m)}if(h.lineHeight!==void 0){let m=h.lineHeight;if(typeof m!="number"||!Number.isFinite(m)||m<=0||m>4)throw new TypeError(`slots.${i}[${a}].style.lineHeight: expected 0-4`);x.lineHeight=m}if(h.letterSpacing!==void 0){let m=h.letterSpacing;if(typeof m!="number"||!Number.isFinite(m)||m<-20||m>60)throw new TypeError(`slots.${i}[${a}].style.letterSpacing: expected -20 to 60`);x.letterSpacing=m}h.textTransform!==void 0&&(x.textTransform=le(h.textTransform,`slots.${i}[${a}].style.textTransform`,["none","uppercase","lowercase","capitalize"]));let w=h.opacity;if(w!==void 0){if(typeof w!="number"||!Number.isFinite(w)||w<0||w>100)throw new TypeError(`slots.${i}[${a}].style.opacity: expected 0-100`);x.opacity=w}let k=h.fontFamily;if(k!==void 0){let m=O(k,`slots.${i}[${a}].style.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(m))throw new TypeError(`slots.${i}[${a}].style.fontFamily: expected a font family list`);x.fontFamily=m}Object.keys(x).length&&(z.style=x)}let A=f.bp;if(A!==void 0){let h=D(A,`slots.${i}[${a}].bp`),x={},u=(s,w)=>{let k={},m=["left","center","right"];if(s.align!==void 0){let d=O(s.align,`${w}.align`,{max:6});if(!m.includes(d))throw new TypeError(`${w}.align: expected left|center|right`);k.align=d}for(let[d,R]of[["width",2e3],["fontSize",200],["fontWeight",900]]){let S=s[d];if(S!==void 0){if(typeof S!="number"||!Number.isFinite(S)||S<=0||S>R)throw new TypeError(`${w}.${d}: expected a sane positive number`);k[d]=S}}if(s.pad!==void 0&&(k.pad=de(s.pad,`${w}.pad`,400)),s.padSides!==void 0){let d=ae(s.padSides,`${w}.padSides`,400);Object.keys(d).length&&(k.padSides=d)}s.valign!==void 0&&(k.valign=le(s.valign,`${w}.valign`,["top","center","bottom"]));for(let d of["textColor","bg","borderColor"]){let R=s[d];R!==void 0&&(k[d]=ve(R,`${w}.${d}`))}let P=s.z;if(P!==void 0){if(typeof P!="number"||!Number.isInteger(P)||P<0||P>999)throw new TypeError(`${w}.z: expected an integer 0-999`);k.z=P}if(s.margin!==void 0&&(k.margin=de(s.margin,`${w}.margin`,400)),s.marginSides!==void 0){let d=ae(s.marginSides,`${w}.marginSides`,400);Object.keys(d).length&&(k.marginSides=d)}for(let[d,R]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let S=s[d];if(S!==void 0){if(typeof S!="number"||!Number.isFinite(S)||S<0||S>R)throw new TypeError(`${w}.${d}: expected a sane number`);k[d]=S}}if(s.borderSides!==void 0){let d=ae(s.borderSides,`${w}.borderSides`,40);Object.keys(d).length&&(k.borderSides=d)}if(s.borderStyle!==void 0&&(k.borderStyle=le(s.borderStyle,`${w}.borderStyle`,["solid","dashed","dotted","none"])),s.radiusCorners!==void 0){let d=ae(s.radiusCorners,`${w}.radiusCorners`,200,["tl","tr","br","bl"]);Object.keys(d).length&&(k.radiusCorners=d)}if(s.shadow!==void 0){let d=Ct(s.shadow,`${w}.shadow`);Object.keys(d).length&&(k.shadow=d)}if(s.lineHeight!==void 0){let d=s.lineHeight;if(typeof d!="number"||!Number.isFinite(d)||d<=0||d>4)throw new TypeError(`${w}.lineHeight: expected 0-4`);k.lineHeight=d}if(s.letterSpacing!==void 0){let d=s.letterSpacing;if(typeof d!="number"||!Number.isFinite(d)||d<-20||d>60)throw new TypeError(`${w}.letterSpacing: expected -20 to 60`);k.letterSpacing=d}s.textTransform!==void 0&&(k.textTransform=le(s.textTransform,`${w}.textTransform`,["none","uppercase","lowercase","capitalize"]));let o=s.opacity;if(o!==void 0){if(typeof o!="number"||!Number.isFinite(o)||o<0||o>100)throw new TypeError(`${w}.opacity: expected 0-100`);k.opacity=o}let $=s.fontFamily;if($!==void 0){let d=O($,`${w}.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(d))throw new TypeError(`${w}.fontFamily: expected a font family list`);k.fontFamily=d}return Object.keys(k).length?k:{}};for(let s of["tablet","mobile"]){let w=h[s];if(w===void 0)continue;let k=D(w,`slots.${i}[${a}].bp.${s}`),m=u(k,`slots.${i}[${a}].bp.${s}`),P=k.size;if(P!==void 0){let d=D(P,`slots.${i}[${a}].bp.${s}.size`),R={};for(let S of["w","h"]){let M=d[S];if(M!==void 0){if(typeof M!="number"||!Number.isFinite(M)||M<120||M>5e3)throw new TypeError(`slots.${i}[${a}].bp.${s}.size.${S}: expected 120-5000`);R[S]=M}}Object.keys(R).length&&(m.size=R)}let o=k.pos;if(o!==void 0){let d=D(o,`slots.${i}[${a}].bp.${s}.pos`),R=d.x,S=d.y,M=ie=>typeof ie=="number"&&Number.isFinite(ie)&&Math.abs(ie)<=4e3;if(!M(R)||!M(S))throw new TypeError(`slots.${i}[${a}].bp.${s}.pos: expected x/y within \xB14000`);m.pos={x:R,y:S}}let $=k.grid;if($!==void 0){let d=D($,`slots.${i}[${a}].bp.${s}.grid`),R={},S=(M,ie,pe,ze)=>{if(M!==void 0){if(typeof M!="number"||!Number.isInteger(M)||M<ie||M>pe)throw new TypeError(`slots.${i}[${a}].bp.${s}.grid.${ze}: expected ${ie}-${pe}`);R[ze]=M}};S(d.c,1,12,"c"),S(d.span,1,12,"span"),S(d.r,1,200,"r"),S(d.rspan,1,200,"rspan"),Object.keys(R).length&&(m.grid=R)}Object.keys(m).length&&(x[s]=m)}Object.keys(x).length&&(z.bp=x)}let N=f.bind;if(N!==void 0){let h=D(N,`slots.${i}[${a}].bind`),x={};for(let[u,s]of Object.entries(h))x[O(u,`slots.${i}[${a}].bind key`,{max:60})]=O(s,`slots.${i}[${a}].bind.${u}`,{max:60});Object.keys(x).length&&(z.bind=x)}return z}))}return n}function Et(e){try{let t=D(e,"page"),n=ke(t,"title",{max:200}),i=$e(t,"theme",{max:40});if(i!==void 0&&!Object.keys(se).includes(i))throw new TypeError(`theme: "${i}" is not a known world`);let r=ke(t,"layout",{max:20}),c=Tt.find(I=>I===r);if(!c)throw new TypeError(`layout: "${r}" is not a known layout (expected one of ${Tt.join(" | ")})`);let a=$e(t,"description",{max:400}),f;if(t.palette!==void 0&&t.palette!==null){let I=D(t.palette,"palette");f={};for(let[L,y]of Object.entries(I)){if(typeof y!="string")throw new TypeError(`palette.${L}: expected a string, got ${typeof y}`);f[L]=y}}let g,T=t.collections;if(T!=null){let I=oe(T,"collections"),L=new Set,y=I.map((W,E)=>{let G=D(W,`collections[${E}]`),A=O(G.name,`collections[${E}].name`,{max:60}),N=A.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(!N)throw new TypeError(`collections[${E}].name: expected a name with letters or digits`);if(L.has(N))throw new TypeError(`collections[${E}].name: "${A}" collides with another collection`);L.add(N);let h=oe(G.fields??[],`collections[${E}].fields`).map((u,s)=>O(u,`collections[${E}].fields[${s}]`,{max:30}));if(h.length===0||h.length>12)throw new TypeError(`collections[${E}].fields: expected 1-12 fields`);let x=oe(G.records??[],`collections[${E}].records`).slice(0,200).map((u,s)=>{let w=D(u,`collections[${E}].records[${s}]`),k={};for(let m of h){let P=w[m];k[m]=P===void 0?"":O(P,`collections[${E}].records[${s}].${m}`,{max:2e3})}return k});return{name:A,fields:h,records:x}});y.length&&(g=y)}let C,z=t.custom;if(z!=null){let I=D(z,"custom"),L={};for(let y of["head","body"]){let W=I[y];if(W!==void 0){let E=O(W,`custom.${y}`,{max:65536});E.trim()&&(L[y]=E)}}Object.keys(L).length&&(C=L)}let _,F=t.design;if(F!=null){let I=D(F,"design"),L={},y=new Set,W=E=>E.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(I.textStyles!==void 0){let E=oe(I.textStyles,"design.textStyles");L.textStyles=E.map((G,A)=>{let N=D(G,`design.textStyles[${A}]`),h=O(N.name,`design.textStyles[${A}].name`,{max:60}),x=W(h);if(!x)throw new TypeError(`design.textStyles[${A}].name: expected a name with letters or digits`);if(y.has("ts:"+x))throw new TypeError(`design.textStyles[${A}].name: "${h}" collides with another token`);y.add("ts:"+x);let u={name:h};if(N.fontFamily!==void 0){let s=O(N.fontFamily,`design.textStyles[${A}].fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(s))throw new TypeError(`design.textStyles[${A}].fontFamily: expected a font family list`);u.fontFamily=s}for(let[s,w]of[["fontSize",200],["fontWeight",900]]){let k=N[s];if(k!==void 0){if(typeof k!="number"||!Number.isFinite(k)||k<=0||k>w)throw new TypeError(`design.textStyles[${A}].${s}: expected a sane positive number`);u[s]=k}}if(N.lineHeight!==void 0){let s=N.lineHeight;if(typeof s!="number"||!Number.isFinite(s)||s<.5||s>4)throw new TypeError(`design.textStyles[${A}].lineHeight: expected 0.5-4`);u.lineHeight=s}if(N.textColor!==void 0){let s=O(N.textColor,`design.textStyles[${A}].textColor`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$|^var\(--[a-z0-9-]+\)$/.test(s))throw new TypeError(`design.textStyles[${A}].textColor: expected a color, a role var, or a swatch var`);u.textColor=s}return u})}if(I.swatches!==void 0){let E=oe(I.swatches,"design.swatches");L.swatches=E.map((G,A)=>{let N=D(G,`design.swatches[${A}]`),h=O(N.name,`design.swatches[${A}].name`,{max:60}),x=W(h);if(!x)throw new TypeError(`design.swatches[${A}].name: expected a name with letters or digits`);if(y.has("sw:"+x))throw new TypeError(`design.swatches[${A}].name: "${h}" collides with another token`);y.add("sw:"+x);let u=O(N.color,`design.swatches[${A}].color`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(u))throw new TypeError(`design.swatches[${A}].color: expected a literal color`);return{name:h,color:u}})}Object.keys(L).length&&(_=L)}return{title:n,theme:i,layout:c,slots:Nn(t.slots),...a!==void 0?{description:a}:{},...f!==void 0?{palette:f}:{},..._!==void 0?{design:_}:{},...C!==void 0?{custom:C}:{},...g!==void 0?{collections:g}:{}}}catch(t){throw t instanceof re?new TypeError(t.message):t}}var ne=(e,t)=>({law:e,message:t});function jn(e){let t=[],n=e.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]??"";if(!n)return t;let i=n.match(/<header[\s>]/i);if(!i)return t;let r=n.slice(0,i.index??0);r=r.replace(/<style[^>]*>[\s\S]*?<\/style>/gi,"").replace(/<!--[\s\S]*?-->/g,""),r=r.replace(/<a class="skip-link"[\s\S]*?<\/a>/i,"");let c=r.replace(/<[^>]+>/g,"").trim();c.length>0&&t.push(ne("header",`visible content precedes the header in the body: ${c.slice(0,60)}`));let a=n.slice(i.index??0).match(/<header[^>]*>/i)?.[0]??"";return/\sstyle="[^"]*(max-)?width\s*:/i.test(a)&&t.push(ne("header","the header carries an inline width constraint \u2014 its width is grammar, not style")),t}function Dn(e){let t=[],n=e.replace(/<script[\s\S]*?<\/script>/gi,"");return/<h1[\s>]/i.test(n)||t.push(ne("document-king","no h1 in the static markup \u2014 the name of the page is injected by script")),/<a\s[^>]*href="#[^"]+"/i.test(n)||t.push(ne("document-king","no in-page link in the static markup \u2014 navigation depends on script")),(n.match(/<p[\s>]/gi)??[]).length===0&&t.push(ne("document-king","no prose in the static markup \u2014 the meaning is borrowed from script")),t}function Hn(e){let t=(e.match(/<h1[\s>]/gi)??[]).length;return t===1?[]:[ne("single-h1",`a page announces itself once; found ${t}`)]}function Fn(e,t){let n=[],r=(t??[...e.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(a=>a[1]??"").join(`
`)).replace(/@layer\s+[a-z0-9-]+\s*\{/gi,""),c=[...e.matchAll(/data-component="([a-z0-9-]+)"/gi)].map(a=>a[1]??"");for(let a of new Set(c)){let f=new RegExp(`<[^>]*data-component="${a}"[^>]*>`,"i"),g=e.match(f)?.[0]??"",T=g.match(/\bid="([^"]+)"/i)?.[1]??"",C=(g.match(/\bclass="([^"]+)"/i)?.[1]??"").split(/\s+/).filter(Boolean);if(!/container-type\s*:\s*inline-size/.test(r)){n.push(ne("container",`component "${a}" has no container-type: inline-size anywhere in the stylesheet`));continue}[...r.matchAll(/([^{}]+)\{[^}]*container-type[^}]*\}/g)].some(F=>{let I=F[1]??"";return I.includes(`data-component="${a}"`)||T&&I.includes(`#${T}`)||C.some(L=>I.includes(`.${L}`))})||n.push(ne("container",`component "${a}" is not covered by a container-type rule`))}return n}var Bn=["https://wa.me/","https://www.instagram.com/","https://instagram.com/"];function Wn(e){let t=[];for(let n of e.matchAll(/\b(?:src|href)="(https?:\/\/[^"]+)"/gi)){let i=n[1]??"",r=Math.max(e.lastIndexOf("<a ",n.index??0),e.lastIndexOf("<a	",n.index??0)),c=e.indexOf(">",n.index??0);r!==-1&&c!==-1&&e.slice(r,c).startsWith("<a ")||Bn.some(f=>i.startsWith(f))||t.push(ne("offline",`external subresource: ${i.slice(0,80)}`))}return t}function Mn(e,t,n){try{let i=t(e);return n(e,i)===e?[]:[ne("byte","apply(extract(html)) drifted from html \u2014 the incision is not surgical")]}catch(i){return[ne("byte",`the round trip threw: ${String(i).slice(0,90)}`)]}}var Se={header:{statute:{id:"header",name:"The Header Stands Full Width",statement:"The header, if present, stands at the top of the body and takes the full width of the screen; its height is free, its width is grammar.",severity:"reject"},validate:e=>jn(e),checks:2},"document-king":{statute:{id:"document-king",name:"The Document Stays King",statement:"No script is ever required for a page to render its meaning; the static markup carries the name, the voice, the way in.",severity:"reject"},validate:e=>Dn(e),checks:3},byte:{statute:{id:"byte",name:"The Byte Law",statement:"An edit that changes nothing writes nothing, and every edit proves its own incision: apply(extract(html)) is html, byte for byte.",severity:"reject"},validate:(e,t)=>Mn(e,t.byte.extract,t.byte.apply),checks:1,when:e=>!!e.byte},"single-h1":{statute:{id:"single-h1",name:"One Announcement",statement:"A page announces itself exactly once \u2014 one h1, no more, no fewer.",severity:"reject"},validate:e=>Hn(e),checks:1},container:{statute:{id:"container",name:"Every Component Is a Container",statement:"Every declared component declares container-type: inline-size \u2014 the pot before the weather.",severity:"reject"},validate:(e,t)=>Fn(e,t.css),checks:1},offline:{statute:{id:"offline",name:"The Offline Law",statement:"No external subresources; a page's meaning survives an airplane. WhatsApp and Instagram profile links are channels, not subresources.",severity:"reject"},validate:e=>Wn(e),checks:2},"laws-over-taste":{statute:{id:"laws-over-taste",name:"Laws Override Taste",statement:"The laws reject; taste merely colors. Everything not forbidden is allowed, and the forbidden is small, argued, and tested.",severity:"reject"},validate:()=>[],checks:0}},qn=Object.values(Se).map(e=>e.statute),Ri=Object.values(Se).map(e=>({id:e.statute.id,name:e.statute.name,statement:e.statute.statement}));function Rt(e,t={}){let n=[],i=0;for(let r of qn){let c=Se[r.id];c.when&&!c.when(t)||(i+=c.checks,n.push(...c.validate(e,t)))}return{ok:n.length===0,violations:n,checks:i}}function At(e){let t;try{t=Et(e)}catch(r){if(r instanceof TypeError)return{ok:!1,error:r.message};throw r}let n=zt(t,kt),i=Rt(n);return{ok:i.ok,html:n,violations:i.violations,checks:i.checks}}var _i=Object.fromEntries(Object.entries(se).map(([e,t])=>[e,t.label]));window.StudioEngine={composeHandler:At};})();
