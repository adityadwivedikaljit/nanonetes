(()=>{var l=class extends Error{};var G=e=>e.replaceAll("&#x27;","'").replaceAll("&#39;","'").replaceAll("&quot;",'"').replaceAll("&amp;","&"),H=e=>e.replaceAll("&","&amp;").replaceAll("'","&#x27;").replaceAll('"',"&quot;"),Z=e=>e.replace(/\[([^\]]+)\]\((https?:[^\s)'"<>]+)\)/g,'<a href="$2" rel="noopener">$1</a>'),Q=e=>e.replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g,"[$2]($1)");function J(e,t,n){throw new l(`component "${e}" drifted in ${t}: ${n}`)}function se(e,t,n,i){let r=e.match(new RegExp(t.source,t.flags.replace("g","")));return r||J(n,i,"region not found"),r[0]}var ve=["site","stack"],$e=/<header class="site[^"]*">[\s\S]*?<\/header>/,St=/<span class="brand-mark">([^<]*)<\/span>/,zt=/<span><strong>([\s\S]*?)<\/strong><br>/,Ct=/<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">([^<]*)<\/small>/,Tt=/<a class="brand" href="([^"]*)">/,Rt=/<nav class="site-nav" aria-label="([^"]*)">/,Et=/<a href="([^"]*)">([^<]*)<\/a>/g;function Se(e,t){return se(e,$e,"navbar",t)}function At(e,t){let n=$e.test(e)&&e.match(/^<header/)?.index===0?e:Se(e,t),i=(h,C)=>{let $=n.match(h);return(!$||$[1]===void 0)&&J("navbar",t,`field "${C}" not found`),$[1]},r=n.match(Rt);r||J("navbar",t,'field "nav" not found');let c=r.index+r[0].length,o=n.indexOf("</nav>",c);o<0&&J("navbar",t,'field "nav" not closed');let f=[...n.slice(c,o).matchAll(Et)].map(h=>({href:G(h[1]),label:G(h[2])}));return f.length||J("navbar",t,"nav has no links"),{brandHref:G(i(Tt,"brand href")),mark:G(i(St,"mark")),name:G(i(zt,"name")),craftUpper:G(i(Ct,"craft")),navLabel:G(r[1]),links:f}}function Ot(e){let t=e.links.map(n=>`<a href="${H(n.href)}">${H(n.label)}</a>`).join("");return`<header class="site">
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
</header>`}function ke(e,t="site"){return t==="site"?Ot(e):t==="stack"?Lt(e):J("navbar","(render)",`unknown variant "${t}" (known: ${ve.join(", ")})`)}var ze={kind:"navbar",variants:ve,tokens:["--soft"],extract:At,render:ke,apply(e,t,n,i="site"){let r=Se(e,n),c=ke(t,i);return r===c?e:e.replace(r,()=>c)}};var Pt=(e,t)=>`<style>[data-component="${e}"]{container-type:inline-size;display:block}</style>
<div data-component="${e}">
${t}
</div>`,ce=(e,t,n,i,r,c,o)=>({kind:e,name:t,category:n,variants:i,propSpecs:r,defaults:c,render:(f,h)=>Pt(e,o.render(f,h)),extract:(f,h)=>o.extract(f,h??"catalog")});var It=`<style>
[data-component="navbar"]{border-bottom:1px solid var(--line,rgba(0,0,0,.15));padding:14px 20px;display:flex;align-items:baseline;gap:14px}
[data-component="navbar"] .brand{text-decoration:none;font-family:var(--display,Georgia,serif);font-size:1.05rem}
[data-component="navbar"] .brand strong{font-weight:650}
[data-component="navbar"] nav{margin-inline-start:auto;display:flex;gap:10px}
[data-component="navbar"] nav a{text-decoration:none;font-family:var(--label,system-ui,sans-serif);font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;color:var(--soft,rgba(0,0,0,.6))}
[data-component="navbar"] nav a:hover{color:var(--accent,currentColor)}
</style>`,Ce=(()=>{let e=ce("navbar","Navigation","Headers",["site","stack"],[{name:"name",tier:"recommended",type:"text",label:"Business name",description:"The business name the header opens every page with."},{name:"links",tier:"recommended",type:"list",label:"Nav items",item:{name:"link",tier:"recommended",type:"text",label:"Link",description:"One menu entry \u2014 the label shown in the nav and the anchor it opens."},description:"The menu across the top, in order \u2014 each entry's label and the section it scrolls to."},{name:"craftUpper",tier:"advanced",type:"text",label:"Craft line (small caps)",description:"The small-caps craft line beside the name \u2014 the trade, in capitals."}],()=>({brandHref:"#top",mark:"YM",name:"Your Business Name",craftUpper:"YOUR CRAFT LINE",navLabel:"Site",links:[{label:"Story",href:"#story"}]}),ze),t=e.render;return e.render=(n,i)=>It+t(n,i),e})();var ae=["atelier","centered","split","editorial","ledger"],Nt={atelier:"section.hero.atelier{display:flex;flex-direction:column;gap:30px;max-width:760px}",centered:"section.hero.centered{display:flex;flex-direction:column;align-items:center;text-align:center}",split:"section.hero.split{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}",editorial:"section.hero.editorial{display:grid;gap:34px}",ledger:"section.hero.ledger{display:grid;gap:26px;border-left:3px solid var(--accent);padding-left:26px}"},jt=/<section class="hero[^"]*">[\s\S]*?<\/section>/,Dt=/<p class="kicker">([\s\S]*?)<\/p>/,Ht=/<h1>([\s\S]*?)<\/h1>/,Ft=/<p class="lede">([\s\S]*?)<\/p>/,Mt=/<div class="facts mono">\s*<span>([\s\S]*?)<\/span>/,Bt=/<a class="(btn[^"]*)" href="([^"]*)">([^<]*)<\/a>/g;function Te(e,t){return se(e,jt,"hero",t)}function Re(e,t){let n=/<section class="hero/.test(e)&&/^<section class="hero/.test(e.trim())?e:Te(e,t),i=n.match(/<section class="(hero[^"]*)"/)?.[1];i||J("hero",t,"section class not found");let r=i.split(/\s+/);(r[0]!=="hero"||r.length!==2)&&J("hero",t,`class "${i}" is not "hero <variant>"`);let c=ae.find(h=>h===r[1]);c||J("hero",t,`unknown variant "${r[1]}"`);let o=(h,C)=>{let $=n.match(h);return(!$||$[1]===void 0)&&J("hero",t,`field "${C}" not found`),$[1]},f=[...n.matchAll(Bt)].map(h=>({cls:G(h[1]),href:h[2],label:G(h[3])}));return f.length||J("hero",t,"no actions found"),{variant:c,veil:n.includes('class="hero-veil"'),kicker:G(o(Dt,"kicker")),headline:G(o(Ht,"headline")),lede:G(Q(o(Ft,"lede"))),credentials:G(o(Mt,"credentials")),actions:f}}function Ee(e){let t=e.actions.map(i=>`      <a class="${H(i.cls)}" href="${i.href}">${H(i.label)}</a>`).join(`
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
`)}function Wt(e,t){return Re(e,t).variant}function Vt(e,t,n,i){let r=i??t.variant;ae.includes(r)||J("hero",n,`unknown variant "${r}" (known: ${ae.join(", ")})`);let c=Te(e,n);if(Wt(c,n)===r)return e;let o=Ae({...t,variant:r});return c===o?e:e.replace(c,()=>o)}var Oe={kind:"hero",variants:ae,tokens:["--accent","--soft"],extract:Re,render:(e,t)=>{let n=t??e.variant;return ae.includes(n)||J("hero","(render)",`unknown variant "${t}"`),Ae({...e,variant:n})},apply:(e,t,n,i)=>Vt(e,t,n,i),renderShipped:Ee};var Ut={arch:'<svg viewBox="0 0 400 500" style="right:4%;top:12%;width:min(38%,340px);opacity:.9" aria-hidden="true"><path d="M200 40 C 90 40 40 140 40 250 L 40 460 L 360 460 L 360 250 C 360 140 310 40 200 40 Z" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".55"/><path d="M200 80 C 120 80 80 160 80 255 L 80 460" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".35"/><circle cx="200" cy="190" r="52" fill="var(--accent)" opacity=".12"/><circle cx="200" cy="190" r="26" fill="var(--accent)" opacity=".2"/></svg>',sun:'<svg viewBox="0 0 300 300" style="right:6%;top:8%;width:min(30%,260px)" aria-hidden="true"><circle cx="150" cy="150" r="70" fill="var(--accent)" opacity=".14"/><circle cx="150" cy="150" r="46" fill="var(--accent)" opacity=".2"/><line x1="150" y1="14" x2="150" y2="46" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="150" y1="254" x2="150" y2="286" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="14" y1="150" x2="46" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="254" y1="150" x2="286" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="54" y1="54" x2="77" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="223" y1="223" x2="246" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="246" y1="54" x2="223" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="77" y1="223" x2="54" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/></svg>',waves:'<svg viewBox="0 0 600 240" style="left:0;bottom:0;width:100%;opacity:.5" aria-hidden="true" preserveAspectRatio="none"><path d="M0 160 C 100 100 200 220 300 160 C 400 100 500 220 600 160 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".08"/><path d="M0 190 C 100 130 200 250 300 190 C 400 130 500 250 600 190 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".12"/><path d="M0 120 C 100 60 200 180 300 120 C 400 60 500 180 600 120" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".3"/></svg>',grid:'<svg viewBox="0 0 400 400" style="right:4%;top:10%;width:min(32%,300px);opacity:.5" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="70" y1="0" x2="70" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="140" y1="0" x2="140" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="210" y1="0" x2="210" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="280" y1="0" x2="280" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="350" y1="0" x2="350" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="70" x2="400" y2="70" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="140" x2="400" y2="140" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="210" x2="400" y2="210" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="280" x2="400" y2="280" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="350" x2="400" y2="350" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><circle cx="210" cy="210" r="90" fill="none" stroke="var(--accent)" stroke-width="1.4" opacity=".5"/><circle cx="210" cy="210" r="60" fill="var(--accent)" opacity=".08"/></svg>'},_t={atelier:"arch",centered:"sun",split:"grid",editorial:"waves",ledger:"grid"},Le=(()=>{let e=ce("hero","Hero Section","Sections",["atelier","centered","split","editorial","ledger"],[{name:"headline",tier:"recommended",type:"text",label:"Headline",description:"The page's opening line \u2014 the largest words on the site, set as the h1."},{name:"actions",tier:"recommended",type:"list",label:"Buttons",item:{name:"action",tier:"recommended",type:"text",label:"Button",description:"One call-to-action - the label on the button and where it points."},description:"The hero call-to-action buttons, in order."},{name:"lede",tier:"recommended",type:"longtext",label:"Lede",description:"The sentence under the headline \u2014 what you do, in one breath."},{name:"variant",tier:"recommended",type:"enum",label:"Chrome",options:["atelier","centered","split","editorial","ledger"],description:"Which chrome dresses the hero \u2014 the layout and ornament the headline sits in."},{name:"veil",tier:"advanced",type:"enum",label:"Veil",options:["on","off"],description:"A soft accent glow layered behind the headline \u2014 'off' keeps the background plain."}],()=>({variant:"atelier",veil:!1,kicker:"THE MAKING",headline:"Rooms that hold lives.",lede:"Measured, made, handed over.",credentials:"SINCE 2012",actions:[{cls:"btn primary",href:"#contact",label:"Begin with a plan"}]}),Oe),t=e.render;return e.render=(n,i)=>{let r=t(n,i),c=i??n.variant??"atelier",o=Ut[_t[c]??"arch"]??"";return r.replace(/(<section class="hero [^"]*">)/,`$1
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
<section class="nn-${e}" data-component="${e}">`,k=e=>"</section>";var qt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title, shown with the chapter marker."},{name:"stats",tier:"recommended",type:"enum",label:"Stat rows",options:["two","three"],description:"How many rows the strip carries \u2014 two for a quiet practice, three when the numbers earn the space."},{name:"numeralScale",tier:"advanced",type:"range",label:"Numeral size (rem)",range:[1.6,3.4],step:.1,unit:"rem",description:"How large the stat numerals render, in rem."}],Ie={kind:"proof",name:"Stats",category:"Sections",variants:["rows"],propSpecs:qt,defaults:()=>({heading:"The practice",stats:[{value:"8,145",label:"people follow the work"},{value:"73",label:"reels published"}]}),render:(e,t)=>{if(t!==void 0&&t!=="rows")throw new l(`citizen "proof": unknown variant "${t}" (known: "rows")`);let n=e,i=(n.stats??[]).map(r=>`    <p class="proof-row"><strong>${a(r.value)}</strong><span>${a(r.label)}</span></p>`).join(`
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
${k("proof")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new l(`citizen "proof" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<p class="proof-row"><strong>([^<]*)<\/strong><span>([^<]*)<\/span><\/p>/g)].map(i=>({value:m(i[1]??""),label:m(i[2]??"")}));return{heading:t,stats:n}}};var Gt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The section's title, drawn above the chapters with the marker beneath it."},{name:"chapters",tier:"recommended",type:"longtext",label:"Chapters",description:"The chapter bodies \u2014 each heading in small caps, its lines of prose beneath."},{name:"chapterMarker",tier:"advanced",type:"enum",label:"Chapter marker",options:["tick","none"],description:"The short accent tick under the title \u2014 'none' hides it for a quieter section."}],Ne={kind:"story",name:"Text Section",category:"Sections",variants:["chapters"],propSpecs:Gt,defaults:()=>({heading:"How we work",chapters:[{heading:"The making",lines:["A measured survey first.","Nothing is bought before the plan is agreed on paper."]}]}),render:(e,t)=>{if(t!==void 0&&t!=="chapters")throw new l(`citizen "story": unknown variant "${t}" (known: "chapters")`);let n=e,i=n.chapterMarker==="none"?"display:none":'content:"";height:1px;flex:0 0 44px;background:var(--accent-soft,rgba(0,0,0,.15))',r=(n.chapters??[]).map(c=>`    <h3>${a(c.heading)}</h3>
${(c.lines??[]).map(o=>`    <p>${Z(a(o))}</p>`).join(`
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
${k("story")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new l(`citizen "story" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<h3>([^<]*)<\/h3>\n((?: {4}<p>[\s\S]*?<\/p>\n?)+)/g)].map(i=>({heading:m(i[1]??""),lines:[...(i[2]??"").matchAll(/<p>([\s\S]*?)<\/p>/g)].map(r=>m(Q(r[1]??"")))}));return{heading:t,chapters:n}}};var Jt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The promise line above the ledger \u2014 what the practice takes on."},{name:"items",tier:"recommended",type:"longtext",label:"Ledger entries",description:"Each entry is a name over a line: the service in small caps, its one-sentence description below."},{name:"accentEdge",tier:"advanced",type:"enum",label:"Entry edge",options:["bottom","left"],law:"laws-over-taste",description:"Where the accent rule sits \u2014 a hairline under each entry, or a bar down the name's left edge."}],je={kind:"ledger",name:"Services List",category:"Sections",variants:["ledger"],propSpecs:Jt,defaults:()=>({heading:"What we take on",items:[{name:"Full homes",line:"Concept to handover, one accountable team."}]}),render:(e,t)=>{if(t!==void 0&&t!=="ledger")throw new l(`citizen "ledger": unknown variant "${t}" (known: "ledger")`);let n=e,i=n.accentEdge==="left"?".nn-ledger dt{border-inline-start:3px solid var(--accent,currentColor);padding-inline-start:10px}":".nn-ledger dd{border-bottom:1px solid var(--line,rgba(0,0,0,.12));padding-bottom:16px}",r=(n.items??[]).map(c=>`      <dt>${a(c.name)}</dt>
      <dd>${a(c.line)}</dd>`).join(`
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
${k("ledger")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new l(`citizen "ledger" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<dt>([^<]*)<\/dt>\n {6}<dd>([^<]*)<\/dd>/g)].map(i=>({name:m(i[1]??""),line:m(i[2]??"")}));return{heading:t,items:n}}};var de=["grid","masonry","carousel"],Yt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The gallery's title, set above the reel grid."},{name:"reels",tier:"recommended",type:"longtext",label:"Reel paths",description:"Reel paths from your media folder, one per line \u2014 each video shows 4:5 inside the grid."},{name:"quotes",tier:"recommended",type:"longtext",label:"Quotes",description:"Captions worth keeping \u2014 each shows its text, the like count, and the month posted."},{name:"columns",tier:"advanced",type:"number",label:"Grid columns",range:[1,3],description:"How many reels share a row \u2014 one stacked column up to three abreast; in the carousel, how many show per view."},{name:"autoplay",tier:"advanced",type:"enum",label:"Autoplay",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 the strip drifts a reel at a time until the visitor hovers or focuses it."},{name:"arrows",tier:"advanced",type:"enum",label:"Arrows",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 prev and next arrows ride the strip; without script it still scrolls by wheel or touch."}],De="  & video { width: 100%; aspect-ratio: 4/5; object-fit: cover; display: block; border-radius: 4px; border: 1px solid var(--line, rgba(0,0,0,.12)); background: var(--card, transparent); }",He="  & .reel-quote { margin: 22px 0 0; & blockquote { margin: 0 0 6px; font-style: italic; } & figcaption { font-family: var(--label, system-ui, sans-serif); font-size: 11.5px; letter-spacing: .12em; color: var(--soft, rgba(0,0,0,.55)); } }",Fe={kind:"feed",name:"Gallery",category:"Media",variants:[...de],propSpecs:Yt,defaults:()=>({heading:"From the feed",reels:[],quotes:[{text:"A caption worth reading, from the real feed.",likes:12,when:"Jul 2026"}],autoplay:"off",arrows:"off"}),render:(e,t)=>{let n=t??"grid";if(!de.includes(n))throw new l(`citizen "feed": unknown layout "${t}" (known: ${de.join(", ")})`);let i=e,r=Math.min(Math.max(i.columns??2,1),3),c=F=>String(F??"off")==="on",o=c(i.autoplay),f=c(i.arrows),h=(i.reels??[]).map((F,V)=>`        <figure class="reel">
          <video controls muted playsinline preload="metadata" aria-label="${a(i.reelLabels?.[V]||`Reel ${V+1}`)}">
            <source src="${a(F)}" type="video/mp4">
          </video>
        </figure>`).join(`
`),C=(i.quotes??[]).map(F=>`      <figure class="reel-quote">
        <blockquote><p>${a(F.text)}</p></blockquote>
        <figcaption>&#9825; ${Pe(F.likes)} &middot; ${a(F.when)}</figcaption>
      </figure>`).join(`
`),$="",S="";if(n==="grid")$=`  & .reel-grid {
    --nn-feed-cols: ${r};
    display: grid;
    gap: 18px;
    grid-template-columns: repeat(var(--nn-feed-cols), 1fr);
    @container (max-width: 559px) { & { grid-template-columns: 1fr; } }
    @media (max-width: ${K.xs}px) { & { gap: 12px; } }
  }
  & .reel { margin: 0; }`,S=`  <h2 class="band-title">${a(i.heading)}</h2>
  <div class="reel-grid">
${h}
  </div>
${C}`;else if(n==="masonry")$=`  & .reel-grid {
    --nn-feed-cols: ${r};
    column-count: var(--nn-feed-cols);
    column-gap: 18px;
    @container (max-width: 559px) { & { column-count: 1; } }
  }
  & .reel { margin: 0 0 18px; break-inside: avoid; }`,S=`  <h2 class="band-title">${a(i.heading)}</h2>
  <div class="reel-grid">
${h}
  </div>
${C}`;else{$=`  & .car { position: relative; }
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
`:""}  & .reel { margin: 0; }`;let V=f?`  <button class="car-arrow car-prev" type="button" aria-label="Previous reels">\u2039</button>
  <button class="car-arrow car-next" type="button" aria-label="Next reels">\u203A</button>
`:"",N="";if(f||o){let L=[];f&&L.push('document.addEventListener("click",function(e){var b=e.target.closest?e.target.closest(".nn-feed .car-arrow"):null;if(!b)return;var st=b.closest(".nn-feed").querySelector(".car-strip");var t=st?st.querySelector(".reel"):null;if(t)st.scrollBy({left:(b.classList.contains("car-prev")?-1:1)*(t.getBoundingClientRect().width+18),behavior:"smooth"});});'),o&&L.push('setInterval(function(){if(s.matches(":hover")||s.matches(":focus-within"))return;var t=s.querySelector(".reel");if(!t)return;var m=s.scrollWidth-s.clientWidth;if(m<=0)return;var n=s.scrollLeft+t.getBoundingClientRect().width+18;s.scrollTo({left:n>m?0:n,behavior:"smooth"});},4000);'),N=`  <script>(function(){var f=document.currentScript.closest(".nn-feed");var s=f?f.querySelector(".car-strip"):null;if(!s)return;${L.join("")}})();<\/script>
`}return S=`  <h2 class="band-title">${a(i.heading)}</h2>
  <div class="car${o?" car-play":""}">
  <div class="car-strip">
${h}
  </div>
${V}</div>
${C}`,D("feed",`.nn-feed {
${$}
${De}
${He}
}`)+`
${S}
${N}${k("feed")}`}return D("feed",`.nn-feed {
${$}
${De}
${He}
}`)+`
${S}
${k("feed")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new l(`citizen "feed" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<source src="([^"]+)" type="video\/mp4">/g)].map(h=>h[1]??""),i=[...e.matchAll(/<video [^>]*aria-label="([^"]*)">/g)].map(h=>m(h[1]??"")),r=[...e.matchAll(/<blockquote><p>([\s\S]*?)<\/p><\/blockquote>\s*<figcaption>&#9825; ([\d,]+) &middot; ([^<&]+)<\/figcaption>/g)].map(h=>({text:m((h[1]??"").replace(/<br\s*\/?>/g,`
`)),likes:Number((h[2]??"0").replace(/,/g,"")),when:(h[3]??"").trim()})),c=Number(e.match(/--nn-feed-cols:\s*(\d+)/)?.[1]??2),o=e.includes("car-play")?"on":"off",f=e.includes("car-arrow")?"on":"off";return{heading:t,reels:n,reelLabels:i,quotes:r,columns:c,autoplay:o,arrows:f}}};var Kt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the booking form."},{name:"note",tier:"recommended",type:"longtext",label:"Intro note",description:"The one-line promise under the title \u2014 what writing in earns the visitor."},{name:"cta",tier:"recommended",type:"text",label:"Button text",description:"The submit button's text \u2014 the words the visitor presses to send the form."},{name:"whatsapp",tier:"recommended",type:"text",label:"WhatsApp digits",description:"The number the WhatsApp link dials \u2014 digits only."},{name:"fieldStyle",tier:"advanced",type:"enum",label:"Field style",options:["boxed","underline"],law:"laws-over-taste",description:"How the fields draw \u2014 a boxed outline the eye can rest on (the default), or the quiet underline for bands that want to disappear."}],Me={kind:"contact",name:"Contact Form",category:"Forms",variants:["form"],propSpecs:Kt,defaults:()=>({heading:"Say hello",note:"Write two lines \u2014 the reply comes the same day.",cta:"Say hello",whatsapp:"919876543210"}),render:(e,t)=>{if(t!==void 0&&t!=="form")throw new l(`citizen "contact": unknown variant "${t}" (known: "form")`);let n=e;return D("contact",`.nn-contact {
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
${k("contact")}`},extract:e=>{if(!e.includes('class="book-form"'))throw new l(`citizen "contact" extract: the class="book-form" anchor is missing \u2014 this markup is not this citizen's render`);return{heading:m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),note:m(Q(e.match(/<\/h2>\s*<p>([\s\S]*?)<\/p>/)?.[1]??"")),cta:m(e.match(/<button class="form-submit"[^>]*>([^<]+)<\/button>/)?.[1]??""),whatsapp:e.match(/https:\/\/wa\.me\/(\d+)/)?.[1]??"",fieldStyle:e.match(/class="form-field is-(\w+)"/)?.[1]==="underline"?"underline":void 0}}};var Xt=[{name:"mark",tier:"recommended",type:"text",label:"Footer mark",description:"The closing line of every page \u2014 the studio's name and city, in soft ink."},{name:"phone",tier:"recommended",type:"text",label:"Phone",description:"The number shown at the close, linked to WhatsApp with the same digits."},{name:"igHandle",tier:"advanced",type:"text",label:"Instagram handle",description:"The Instagram profile linked after the phone \u2014 the handle without the @."}],Be={kind:"footer",name:"Footer",category:"Footer",variants:["closing"],propSpecs:Xt,defaults:()=>({mark:"The Studio \xB7 The City",phone:"+91 98765 43210",igHandle:"thestudio"}),render:(e,t)=>{if(t!==void 0&&t!=="closing")throw new l(`citizen "footer": unknown variant "${t}" (known: "closing")`);let n=e,i=n.phone.replace(/\D/g,""),r=n.igHandle?` &middot; <a class="foot-ig" href="https://www.instagram.com/${a(n.igHandle)}/">@${a(n.igHandle)}</a>`:"";return`<style>
.nn-footer{container-type:inline-size;display:block;border-top:1px solid var(--line,rgba(0,0,0,.15));padding:34px 20px 52px;color:var(--soft,rgba(0,0,0,.55));font-size:13.5px}
.nn-footer p{margin:0 0 8px}
.nn-footer a{color:inherit}
</style>
<footer class="nn-footer" data-component="footer">
  <p class="foot-mark">${a(n.mark)}</p>
  <p class="foot-links">WhatsApp <a class="foot-tel" href="https://wa.me/${i}">${a(n.phone)}</a>${r}</p>
</footer>`},extract:e=>{if(!e.includes('class="foot-mark"'))throw new l(`citizen "footer" extract: the class="foot-mark" anchor is missing \u2014 this markup is not this citizen's render`);return{mark:m(e.match(/class="foot-mark">([^<]*)<\/p>/)?.[1]??""),phone:m(e.match(/class="foot-tel"[^>]*>([^<]+)<\/a>/)?.[1]??""),igHandle:e.match(/class="foot-ig" href="https:\/\/www\.instagram\.com\/([^"/]+)\/">/)?.[1]??""}}};var pe=["free","arch","circle"],Zt=[{name:"src",tier:"recommended",type:"media",label:"Picture",accept:["image/jpeg","image/png","image/webp","image/gif"],description:"The picture: upload from your device (embedded, works everywhere), a site path (assets/studio/\u2026 or instagram/\u2026), or a data URL. No https:// links \u2014 the offline law keeps the page alive on a plane."},{name:"alt",tier:"recommended",type:"text",label:"Alt text",required:!0,description:"What the picture shows, in words \u2014 the honesty law. An unnamed picture does not enter the page; say what a visitor would see."},{name:"shape",tier:"recommended",type:"enum",label:"Shape",options:[...pe],description:"The frame the picture wears \u2014 free stands square, arch carries the house's rounded vault, circle rounds it to a coin."},{name:"focal",tier:"advanced",type:"text",label:"Focal point",description:"Where the picture's centre sits when the shape must crop it \u2014 'X% Y%'; '50% 30%' keeps a face high inside the arch."}],We={kind:"image",name:"Image",category:"Media",variants:["frame"],propSpecs:Zt,defaults:()=>({src:"",alt:"The picture's name, in one honest line.",shape:"arch",focal:""}),render:(e,t)=>{if(t!==void 0&&t!=="frame")throw new l(`citizen "image": unknown variant "${t}" (known: "frame")`);let n=e,i=pe.includes(n.shape)?n.shape:void 0;if(!i)throw new l(`citizen "image": unknown shape "${String(n.shape)}" (known: ${pe.join(", ")})`);let r=String(n.alt??""),c=String(n.focal??"").trim(),o=c?` style="object-position: ${a(c)}"`:"",f=String(n.src??"").trim()===""?`  <figure class="pic shape-${i} pic-empty" role="img" aria-label="${a(r)}"></figure>`:`  <figure class="pic shape-${i}">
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
${f}
${k("image")}`},extract:(e,t)=>{let n=t??"catalog";if(!e.includes('data-component="image"'))throw new l(`citizen "image" extract [${n}]: the data-component="image" anchor is missing \u2014 this markup is not this citizen's render`);let i=e.match(/<figure[^>]*class="pic shape-(free|arch|circle)/)?.[1];if(!i)throw new l(`citizen "image" extract [${n}]: no shape class found \u2014 this markup is not this citizen's render`);let r=e.match(/<img ([^>]*)>/)?.[1]??"",c=(C,$)=>C.match(new RegExp(`${$}="([^"]*)"`))?.[1],o=c(r,"alt")??e.match(/aria-label="([^"]*)"/)?.[1]??"",f=c(r,"src")??"",h=(e.match(/object-position:\s*([^"]+)/)?.[1]??"").trim();return{src:m(f),alt:m(o),shape:i,focal:m(h)}}};var ue=["p","h2","h3","h4"],Qt=[{name:"text",tier:"recommended",type:"longtext",label:"Text",description:"The paragraph itself \u2014 [label](https://url) makes a link, the DESIGN group sets its type."},{name:"tag",tier:"advanced",type:"enum",label:"Tag",options:[...ue],description:"Which element carries it \u2014 p for prose, h2/h3/h4 for a heading (the page's one h1 stays the hero's)."}],Ve={kind:"text",name:"Text",category:"Basics",variants:["block"],propSpecs:Qt,defaults:()=>({text:"Write here \u2014 one honest paragraph.",tag:"p"}),render:(e,t)=>{if(t!==void 0&&t!=="block")throw new l(`citizen "text": unknown variant "${t}" (known: "block")`);let n=e,i=ue.includes(n.tag)?n.tag:"p";return D("text",`& .nn-text-body { margin: 0; }
`)+`
  <div class="nn-text"><${i} class="nn-text-body">${Z(a(n.text))}</${i}></div>
${k("text")}`},extract:e=>{let t=e.match(/<div[^>]*class="[^"]*nn-text[^"]*"[^>]*><(p|h2|h3|h4)[^>]*>([\s\S]*?)<\/\1><\/div>/);if(!t)throw new l(`citizen "text" extract: the class="nn-text" anchor is missing \u2014 this markup is not this citizen's render`);return{text:m(Q(t[2]??"")),tag:ue.includes(t[1]??"")?t[1]:"p"}}},en=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The words on the button."},{name:"href",tier:"recommended",type:"text",label:"Points to",description:"Where it opens \u2014 an anchor (#section) or a path (/page)."}],Ue={kind:"button",name:"Button",category:"Basics",variants:["cta"],propSpecs:en,defaults:()=>({label:"Say hello",href:"#contact"}),render:(e,t)=>{if(t!==void 0&&t!=="cta")throw new l(`citizen "button": unknown variant "${t}" (known: "cta")`);let n=e;return D("button",`& .btn { display: inline-block; margin: 0; }
`)+`
  <div class="nn-button"><a class="btn" href="${a(n.href)}">${a(n.label)}</a></div>
${k("button")}`},extract:e=>{let t=e.match(/<div[^>]*class="[^"]*nn-button[^"]*"[^>]*>\s*<a[^>]*class="[^"]*\bbtn\b[^"]*"\s+href="([^"]*)">([^<]*)<\/a>\s*<\/div>/);if(!t)throw new l(`citizen "button" extract: the class="nn-button" anchor is missing \u2014 this markup is not this citizen's render`);return{href:m(t[1]??""),label:m(t[2]??"")}}},_e={kind:"box",name:"Box",category:"Basics",variants:["area"],propSpecs:[],defaults:()=>({}),render:(e,t)=>{if(t!==void 0&&t!=="area")throw new l(`citizen "box": unknown variant "${t}" (known: "area")`);return D("box",`& { min-height: 120px; }
`)+k("box")},extract:e=>{if(!/<section[^>]*class="[^"]*\bnn-box\b/.test(e))throw new l(`citizen "box" extract: the class="nn-box" anchor is missing \u2014 this markup is not this citizen's render`);return{}}};var ee=e=>[{name:"label",tier:"recommended",type:"text",label:"Label",description:`The ${e}'s label, above the field.`},{name:"placeholder",tier:"recommended",type:"text",label:"Placeholder",description:"The hint inside the empty field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],B=(e,t)=>D("ui-"+e,t),W=`& .ui-label { display: block; font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); margin-bottom: 8px; }
  & .ui-field { width: 100%; box-sizing: border-box; font: inherit; color: inherit; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; padding: 10px 12px; }
  & .ui-field:focus { outline: none; border-color: var(--accent, currentColor); box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent, currentColor) 18%, transparent); }
  & .ui-help { font-size: .8rem; color: var(--soft, rgba(0,0,0,.5)); margin-top: 6px; }
  & .ui-row { display: flex; align-items: center; gap: 10px; }
  & .ui-row .ui-label { margin: 0; text-transform: none; font-size: .95rem; letter-spacing: 0; }
  & .ui-row .ui-field { width: auto; } /* a checkbox must not stretch across the row */`,tn=[...ee("input"),{name:"required",tier:"advanced",type:"enum",label:"Required",options:["off","on"],description:"Marks the field required \u2014 the browser enforces it when a Submit pairs."}],U=(e,t)=>{let n=e.indexOf('class="nn-'+t+'"'),i=e.indexOf("<div",n),r=0,c=i;for(;c<e.length;){let o=e.indexOf("<div",c),f=e.indexOf("</div>",c);if(f===-1)break;if(o!==-1&&o<f){r++,c=o+4;continue}if(r--,c=f+6,r===0)return e.slice(i,f+6)}return e.slice(i)},X=e=>m((e.match(/<label[^>]*>([\s\S]*?)<\/label>/)??["",""])[1]??""),Y=e=>m((e.match(/<div class="ui-help">([\s\S]*?)<\/div>/)??["",""])[1]??""),qe={kind:"ui-input",name:"Text Input",category:"UI Components",variants:["field"],propSpecs:tn,defaults:()=>({label:"Your name",placeholder:"Type here\u2026",help:"",required:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new l(`citizen "ui-input": unknown variant "${t}" (known: "field")`);let n=e;return B("input",W)+`
  <div class="nn-ui-input">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="text" placeholder="${a(n.placeholder)}"${n.required==="on"?" required":""}>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${k("ui-input")}`},extract:e=>{let t=U(e,"ui-input");if(!t)throw new l(`citizen "ui-input" extract: the class="nn-ui-input" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),placeholder:m((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),required:/\srequired[\s>]/.test(t)?"on":"off",help:Y(t)}}},nn=[...ee("dropdown"),{name:"options",tier:"recommended",type:"list",label:"Options",item:{name:"option",tier:"recommended",type:"text",label:"Option",description:"One choice in the dropdown."},description:"The choices, in order."}],Ge={kind:"ui-dropdown",name:"Dropdown",category:"UI Components",variants:["select"],propSpecs:nn,defaults:()=>({label:"What do you need",placeholder:"Choose one\u2026",help:"",options:["Option one","Option two","Option three"]}),render:(e,t)=>{if(t!==void 0&&t!=="select")throw new l(`citizen "ui-dropdown": unknown variant "${t}" (known: "select")`);let n=e,i=(n.options??[]).map(r=>`      <option>${a(r)}</option>`).join(`
`);return B("dropdown",W)+`
  <div class="nn-ui-dropdown">
    <label class="ui-label">${a(n.label)}</label>
    <select class="ui-field">
      <option disabled selected>${a(n.placeholder)}</option>
${i}
    </select>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${k("ui-dropdown")}`},extract:e=>{let t=U(e,"ui-dropdown");if(!t)throw new l(`citizen "ui-dropdown" extract: the class="nn-ui-dropdown" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<option>([\s\S]*?)<\/option>/g)].map(i=>m(i[1]??""));return{label:X(t),placeholder:m((t.match(/<option disabled selected>([\s\S]*?)<\/option>/)??["",""])[1]??""),options:n,help:Y(t)}}},rn=[...ee("slider"),{name:"min",tier:"recommended",type:"number",label:"Min",range:[0,1e3]},{name:"max",tier:"recommended",type:"number",label:"Max",range:[1,1e3]},{name:"value",tier:"recommended",type:"number",label:"Start at",range:[0,1e3]}],Je={kind:"ui-slider",name:"Slider",category:"UI Components",variants:["range"],propSpecs:rn,defaults:()=>({label:"Budget",placeholder:"",help:"",min:0,max:100,value:40}),render:(e,t)=>{if(t!==void 0&&t!=="range")throw new l(`citizen "ui-slider": unknown variant "${t}" (known: "range")`);let n=e;return B("slider",W)+`
  <div class="nn-ui-slider">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="range" min="${n.min??0}" max="${n.max??100}" value="${n.value??0}">
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${k("ui-slider")}`},extract:e=>{let t=U(e,"ui-slider");if(!t)throw new l(`citizen "ui-slider" extract: the class="nn-ui-slider" anchor is missing \u2014 this markup is not this citizen's render`);let n=i=>Number((t.match(new RegExp(i+'="([\\d.-]+)"'))??["","0"])[1]??0);return{label:X(t),min:n("min"),max:n("max"),value:n("value"),help:Y(t)}}},on=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The toggle's label, beside the switch."},{name:"on",tier:"recommended",type:"enum",label:"Starts",options:["off","on"],description:"Whether the switch starts on."}],Ye={kind:"ui-toggle",name:"Toggle",category:"UI Components",variants:["switch"],propSpecs:on,defaults:()=>({label:"Email me updates",on:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="switch")throw new l(`citizen "ui-toggle": unknown variant "${t}" (known: "switch")`);let n=e,i=n.on==="on";return B("toggle",W+`& .ui-switch { appearance: none; width: 44px; height: 24px; border-radius: 999px; background: var(--line, rgba(0,0,0,.2)); position: relative; cursor: pointer; transition: background .2s; }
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
${k("ui-toggle")}`},extract:e=>{let t=U(e,"ui-toggle");if(!t)throw new l(`citizen "ui-toggle" extract: the class="nn-ui-toggle" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),on:/\schecked[\s>]/.test(t)?"on":"off"}}},an=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The checkbox's label, beside it."},{name:"checked",tier:"advanced",type:"enum",label:"Starts",options:["off","on"],description:"Whether it starts checked."}],Ke={kind:"ui-check",name:"Checkbox",category:"UI Components",variants:["check"],propSpecs:an,defaults:()=>({label:"I agree to the terms",checked:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="check")throw new l(`citizen "ui-check": unknown variant "${t}" (known: "check")`);let n=e;return B("check",W)+`
  <div class="nn-ui-check">
    <div class="ui-row">
      <input class="ui-field" type="checkbox"${n.checked==="on"?" checked":""}>
      <label class="ui-label">${a(n.label)}</label>
    </div>
  </div>
${k("ui-check")}`},extract:e=>{let t=U(e,"ui-check");if(!t)throw new l(`citizen "ui-check" extract: the class="nn-ui-check" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),checked:/\schecked[\s>]/.test(t)?"on":"off"}}},sn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The rating's label, above the stars."},{name:"max",tier:"recommended",type:"number",label:"Stars",range:[3,10],description:"How many stars the rating shows."},{name:"value",tier:"advanced",type:"number",label:"Filled",range:[0,10],description:"How many start filled."}],Xe={kind:"ui-rating",name:"Rating",category:"UI Components",variants:["stars"],propSpecs:sn,defaults:()=>({label:"Rate the work",max:5,value:0}),render:(e,t)=>{if(t!==void 0&&t!=="stars")throw new l(`citizen "ui-rating": unknown variant "${t}" (known: "stars")`);let n=e,i=Math.max(3,Math.min(10,n.max??5)),r=Math.max(0,Math.min(i,n.value??0)),c="";for(let o=1;o<=i;o++)c+=`<span class="ui-star${o<=r?" filled":""}">\u2605</span>`;return B("rating",W+`& .ui-stars { font-size: 22px; letter-spacing: 4px; color: var(--line, rgba(0,0,0,.2)); }
  & .ui-star.filled { color: var(--accent, currentColor); }
`)+`
  <div class="nn-ui-rating">
    <label class="ui-label">${a(n.label)}</label>
    <div class="ui-stars">${c}</div>
  </div>
${k("ui-rating")}`},extract:e=>{let t=e.indexOf("<label",e.indexOf('class="nn-ui-rating"')),n=m((e.slice(t,e.indexOf("</label>",t)).match(/>([\s\S]*)$/)??["",""])[1]??""),i=e.indexOf('class="ui-stars"',t),r=e.slice(e.indexOf(">",i)+1,e.indexOf("</div>",i));if(!r)throw new l(`citizen "ui-rating" extract: the class="nn-ui-rating" anchor is missing \u2014 this markup is not this citizen's render`);let c=(r.match(/ui-star/g)??[]).length,o=(r.match(/ui-star filled/g)??[]).length;return{label:n,max:c,value:o}}},cn=[...ee("text area"),{name:"rows",tier:"advanced",type:"number",label:"Rows",range:[2,20],description:"How tall the field starts."}],Ze={kind:"ui-textarea",name:"Text Area",category:"UI Components",variants:["long"],propSpecs:cn,defaults:()=>({label:"Tell us more",placeholder:"A few lines\u2026",help:"",rows:5}),render:(e,t)=>{if(t!==void 0&&t!=="long")throw new l(`citizen "ui-textarea": unknown variant "${t}" (known: "long")`);let n=e,i=Math.max(2,Math.min(20,n.rows??5));return B("textarea",W)+`
  <div class="nn-ui-textarea">
    <label class="ui-label">${a(n.label)}</label>
    <textarea class="ui-field" rows="${i}" placeholder="${a(n.placeholder)}"></textarea>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${k("ui-textarea")}`},extract:e=>{let t=U(e,"ui-textarea");if(!t)throw new l(`citizen "ui-textarea" extract: the class="nn-ui-textarea" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),placeholder:m((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),rows:Number((t.match(/rows="(\d+)"/)??["","5"])[1]??5),help:Y(t)}}},ln=[...ee("number input"),{name:"min",tier:"recommended",type:"number",label:"Min",range:[-1e4,1e4]},{name:"max",tier:"recommended",type:"number",label:"Max",range:[-1e4,1e4]},{name:"step",tier:"advanced",type:"number",label:"Step",range:[1,1e3],description:"How much one arrow-click moves."}],Qe={kind:"ui-number",name:"Number Input",category:"UI Components",variants:["field"],propSpecs:ln,defaults:()=>({label:"Guests",placeholder:"How many?",help:"",min:1,max:20,step:1}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new l(`citizen "ui-number": unknown variant "${t}" (known: "field")`);let n=e;return B("number",W)+`
  <div class="nn-ui-number">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="number" min="${n.min??0}" max="${n.max??100}" step="${n.step??1}" placeholder="${a(n.placeholder)}">
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${k("ui-number")}`},extract:e=>{let t=U(e,"ui-number");if(!t)throw new l(`citizen "ui-number" extract: the class="nn-ui-number" anchor is missing \u2014 this markup is not this citizen's render`);let n=(i,r)=>Number((t.match(new RegExp("\\s"+i+'="(-?[\\d.]+)"'))??["",String(r)])[1]??r);return{label:X(t),placeholder:m((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),min:n("min",0),max:n("max",100),step:n("step",1),help:Y(t)}}},dn=[...ee("radio group"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the group."},description:"The choices, in order \u2014 one carries the check."},{name:"picked",tier:"advanced",type:"number",label:"Checked choice",range:[1,30],description:"Which choice starts checked (1-based)."}],et={kind:"ui-radio",name:"Radio Group",category:"UI Components",variants:["one"],propSpecs:dn,defaults:()=>({label:"The occasion",placeholder:"",help:"",options:["Bridal","Party","Everyday"],picked:1}),render:(e,t)=>{if(t!==void 0&&t!=="one")throw new l(`citizen "ui-radio": unknown variant "${t}" (known: "one")`);let n=e,i=Math.max(1,Math.min((n.options??[]).length,n.picked??1)),r=(n.options??[]).map((c,o)=>`    <div class="ui-row">
      <input class="ui-field" type="radio"${o+1===i?" checked":""}>
      <label class="ui-label">${a(c)}</label>
    </div>`).join(`
`);return B("radio",W)+`
  <div class="nn-ui-radio">
    <label class="ui-label">${a(n.label)}</label>
${r}
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${k("ui-radio")}`},extract:e=>{let t=U(e,"ui-radio");if(!t)throw new l(`citizen "ui-radio" extract: the class="nn-ui-radio" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(r=>m(r[1]??"")),i=[...t.matchAll(/<input class="ui-field" type="radio"(\s+checked)?>/g)].findIndex(r=>r[1])+1||1;return{label:n[0]??"",options:n.slice(1),picked:i,help:Y(t)}}},pn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The date's label, above the field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],tt={kind:"ui-date",name:"Date",category:"UI Components",variants:["day"],propSpecs:pn,defaults:()=>({label:"The date",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="day")throw new l(`citizen "ui-date": unknown variant "${t}" (known: "day")`);let n=e;return B("date",W)+`
  <div class="nn-ui-date">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="date">
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${k("ui-date")}`},extract:e=>{let t=U(e,"ui-date");if(!t)throw new l(`citizen "ui-date" extract: the class="nn-ui-date" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="date"/.test(t))throw new l('citizen "ui-date" extract: the date field is missing from the anchor slice');return{label:X(t),help:Y(t)}}},un=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The upload's label, above the picker."},{name:"accept",tier:"advanced",type:"text",label:"Accept",description:"The file types the picker allows \u2014 e.g. .pdf,.jpg"},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the picker."}],nt={kind:"ui-file",name:"File Upload",category:"UI Components",variants:["pick"],propSpecs:un,defaults:()=>({label:"Send a reference",accept:"",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="pick")throw new l(`citizen "ui-file": unknown variant "${t}" (known: "pick")`);let n=e,i=(n.accept??"").trim();return B("file",W+`& .ui-filefield { padding: 8px 10px; }
`)+`
  <div class="nn-ui-file">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field ui-filefield" type="file"${i?` accept="${a(i)}"`:""}>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${k("ui-file")}`},extract:e=>{let t=U(e,"ui-file");if(!t)throw new l(`citizen "ui-file" extract: the class="nn-ui-file" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),accept:m((t.match(/accept="([^"]*)"/)??["",""])[1]??""),help:Y(t)}}},fn=[...ee("search field")],rt={kind:"ui-search",name:"Search",category:"UI Components",variants:["field"],propSpecs:fn,defaults:()=>({label:"Search the site",placeholder:"What are you looking for\u2026",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new l(`citizen "ui-search": unknown variant "${t}" (known: "field")`);let n=e;return B("search",W)+`
  <div class="nn-ui-search">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="search" placeholder="${a(n.placeholder)}">
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${k("ui-search")}`},extract:e=>{let t=U(e,"ui-search");if(!t)throw new l(`citizen "ui-search" extract: the class="nn-ui-search" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="search"/.test(t))throw new l('citizen "ui-search" extract: the search field is missing from the anchor slice');return{label:X(t),placeholder:m((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),help:Y(t)}}},mn=[...ee("checkbox group"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the group."},description:"The choices, in order \u2014 any number carry checks."},{name:"checked",tier:"advanced",type:"text",label:"Checked choices",description:'Which choices start checked, comma-separated positions \u2014 e.g. "1,3" (1-based).'}],it={kind:"ui-checks",name:"Checkbox Group",category:"UI Components",variants:["many"],propSpecs:mn,defaults:()=>({label:"The services",placeholder:"",help:"",options:["Bridal","Party","Everyday"],checked:"1"}),render:(e,t)=>{if(t!==void 0&&t!=="many")throw new l(`citizen "ui-checks": unknown variant "${t}" (known: "many")`);let n=e,i=new Set((n.checked??"").split(",").map(c=>parseInt(c.trim(),10)).filter(c=>Number.isFinite(c)&&c>=1)),r=(n.options??[]).map((c,o)=>`    <div class="ui-row">
      <input class="ui-field" type="checkbox"${i.has(o+1)?" checked":""}>
      <label class="ui-label">${a(c)}</label>
    </div>`).join(`
`);return B("checks",W)+`
  <div class="nn-ui-checks">
    <label class="ui-label">${a(n.label)}</label>
${r}
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${k("ui-checks")}`},extract:e=>{let t=U(e,"ui-checks");if(!t)throw new l(`citizen "ui-checks" extract: the class="nn-ui-checks" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(r=>m(r[1]??"")),i=[...t.matchAll(/<input class="ui-field" type="checkbox"(\s+checked)?>/g)].map((r,c)=>r[1]?c+1:0).filter(Boolean);return{label:n[0]??"",options:n.slice(1),checked:i.join(","),help:Y(t)}}},hn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The time's label, above the field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],ot={kind:"ui-time",name:"Time",category:"UI Components",variants:["hour"],propSpecs:hn,defaults:()=>({label:"The time",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="hour")throw new l(`citizen "ui-time": unknown variant "${t}" (known: "hour")`);let n=e;return B("time",W)+`
  <div class="nn-ui-time">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="time">
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${k("ui-time")}`},extract:e=>{let t=U(e,"ui-time");if(!t)throw new l(`citizen "ui-time" extract: the class="nn-ui-time" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="time"/.test(t))throw new l('citizen "ui-time" extract: the time field is missing from the anchor slice');return{label:X(t),help:Y(t)}}},gn=[...ee("multi-select"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the list."},description:"The choices, in order \u2014 the visitor picks any number."},{name:"size",tier:"advanced",type:"number",label:"Rows shown",range:[2,12],description:"How many choices the list shows at once."}],at={kind:"ui-multi",name:"Multi-Select",category:"UI Components",variants:["list"],propSpecs:gn,defaults:()=>({label:"The days",placeholder:"",help:"",options:["Monday","Wednesday","Friday"],size:3}),render:(e,t)=>{if(t!==void 0&&t!=="list")throw new l(`citizen "ui-multi": unknown variant "${t}" (known: "list")`);let n=e,i=Math.max(2,Math.min(12,n.size??3)),r=(n.options??[]).map(c=>`      <option>${a(c)}</option>`).join(`
`);return B("multi",W+`& select.ui-field[multiple] { padding: 6px; }
`)+`
  <div class="nn-ui-multi">
    <label class="ui-label">${a(n.label)}</label>
    <select class="ui-field" multiple size="${i}">
${r}
    </select>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${k("ui-multi")}`},extract:e=>{let t=U(e,"ui-multi");if(!t)throw new l(`citizen "ui-multi" extract: the class="nn-ui-multi" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),options:[...t.matchAll(/<option>([\s\S]*?)<\/option>/g)].map(n=>m(n[1]??"")),size:Number((t.match(/size="(\d+)"/)??["","3"])[1]??3),help:Y(t)}}},bn=[...ee("tags field"),{name:"tags",tier:"recommended",type:"list",label:"Tags",item:{name:"tag",tier:"recommended",type:"text",label:"Tag",description:"One tag chip."},description:"The chips, in order."}],st={kind:"ui-tags",name:"Tags",category:"UI Components",variants:["chips"],propSpecs:bn,defaults:()=>({label:"The interests",placeholder:"",help:"",tags:["Henna","Bridal","Minimal"]}),render:(e,t)=>{if(t!==void 0&&t!=="chips")throw new l(`citizen "ui-tags": unknown variant "${t}" (known: "chips")`);let n=e,i=(n.tags??[]).map(r=>`<span class="ui-tag">${a(r)}</span>`).join("");return B("tags",W+`& .ui-tags { display: flex; flex-wrap: wrap; gap: 8px; }
  & .ui-tag { font-family: var(--label, system-ui, sans-serif); font-size: .8rem; padding: 4px 12px; border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 999px; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); }
`)+`
  <div class="nn-ui-tags">
    <label class="ui-label">${a(n.label)}</label>
    <div class="ui-tags">${i}</div>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${k("ui-tags")}`},extract:e=>{let t=U(e,"ui-tags");if(!t)throw new l(`citizen "ui-tags" extract: the class="nn-ui-tags" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),tags:[...t.matchAll(/<span class="ui-tag">([^<]*)<\/span>/g)].map(n=>m(n[1]??"")),help:Y(t)}}},yn=[{name:"label",tier:"recommended",type:"text",label:"Line",description:"The line beside the bot-check box."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the box."}],ct={kind:"ui-captcha",name:"Captcha",category:"UI Components",variants:["bot"],propSpecs:yn,defaults:()=>({label:"I'm not a robot",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="bot")throw new l(`citizen "ui-captcha": unknown variant "${t}" (known: "bot")`);let n=e;return B("captcha",W+`& .ui-captcha { display: inline-flex; flex-direction: column; gap: 8px; border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; background: color-mix(in srgb, var(--paper, #fff) 75%, transparent); padding: 14px 16px; max-width: 320px; }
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
${k("ui-captcha")}`},extract:e=>{let t=U(e,"ui-captcha");if(!t)throw new l(`citizen "ui-captcha" extract: the class="nn-ui-captcha" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="checkbox"/.test(t))throw new l('citizen "ui-captcha" extract: the bot-check box is missing from the anchor slice');return{label:[...t.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(i=>m(i[1]??""))[0]??"",help:Y(t)}}},xn=[...ee("autocomplete"),{name:"suggestions",tier:"recommended",type:"list",label:"Suggestions",item:{name:"suggestion",tier:"recommended",type:"text",label:"Suggestion",description:"One suggestion as the visitor types."},description:"The suggestions the field offers."}],lt={kind:"ui-complete",name:"Autocomplete",category:"UI Components",variants:["suggest"],propSpecs:xn,defaults:()=>({label:"The city",placeholder:"Start typing\u2026",help:"",suggestions:["Mumbai","Delhi","Bengaluru"]}),render:(e,t)=>{if(t!==void 0&&t!=="suggest")throw new l(`citizen "ui-complete": unknown variant "${t}" (known: "suggest")`);let n=e,i=(n.suggestions??[]).map(r=>`      <option value="${a(r)}"></option>`).join(`
`);return B("complete",W)+`
  <div class="nn-ui-complete">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="text" list="nn-dl-ui-complete" placeholder="${a(n.placeholder)}">
    <datalist id="nn-dl-ui-complete">
${i}
    </datalist>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${k("ui-complete")}`},extract:e=>{let t=U(e,"ui-complete");if(!t)throw new l(`citizen "ui-complete" extract: the class="nn-ui-complete" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),placeholder:m((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),suggestions:[...t.matchAll(/<option value="([^"]*)"><\/option>/g)].map(n=>m(n[1]??"")),help:Y(t)}}};var wn=[{name:"stats",tier:"recommended",type:"list",label:"Cards (unbound)",item:{name:"item",tier:"recommended",type:"text",label:"Card",description:"One card's raw data \u2014 the keys the card renders."},description:"The cards when the repeater is NOT bound to a collection."},{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the cards."},{name:"titleField",tier:"recommended",type:"text",label:"Title field",description:"The collection's field the card titles come from."},{name:"textField",tier:"recommended",type:"text",label:"Text field",description:"The collection's field the card texts come from."},{name:"columns",tier:"advanced",type:"enum",label:"Columns",options:["two","three","four"],description:"How many cards a row carries."}],dt={kind:"repeater",name:"Repeater",category:"CMS",variants:["cards"],propSpecs:wn,defaults:()=>({heading:"What we offer",titleField:"title",textField:"text",columns:"three"}),render:(e,t)=>{if(t!==void 0&&t!=="cards")throw new l(`citizen "repeater": unknown variant "${t}" (known: "cards")`);let n=e,i=n.columns==="two"?2:n.columns==="four"?4:3,c=(n.stats??[]).map(o=>{let f=o[n.titleField??"title"]??"",h=o[n.textField??"text"]??"";return`      <div class="rp-card">
        <div class="rp-title">${a(f)}</div>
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
${c}
    </div>
${k("repeater")}`},extract:e=>{if(!e.includes('class="nn-repeater"')&&!e.includes("rp-grid"))throw new l(`citizen "repeater" extract: the class="nn-repeater" anchor is missing \u2014 this markup is not this citizen's render`);let t=m((e.match(/<h2 class="band-title">([^<]*)<\/h2>/)??["",""])[1]??""),n=(e.match(/repeat\((\d)/)??[])[1],i=[...e.matchAll(/<div class="rp-card">\s*<div class="rp-title">([^<]*)<\/div>\s*<div class="rp-text">([\s\S]*?)<\/div>\s*<\/div>/g)].map(r=>({title:m(r[1]??""),text:Q(m((r[2]??"").trim()))}));return{heading:t,columns:n==="2"?"two":n==="4"?"four":"three",...i.length?{stats:i,titleField:"title",textField:"text"}:{}}}};var kn=/^(auto|\d+(\.\d+)?fr|\d+px|minmax\(\d+px,\s*auto\))$/i,pt=e=>{let t=[],n=0,i="";for(let r of e)r==="("?n++:r===")"&&n--,r===","&&n===0?(t.push(i),i=""):i+=r;return t.push(i),t.map(r=>r.trim()).filter(Boolean)},ut=(e,t)=>{let n=pt(e??"");return(n.length?n:pt(t)).map(r=>kn.test(r)?r.toLowerCase().replace(/\s*,\s*/g,","):"1fr")},vn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the grid."},{name:"cols",tier:"recommended",type:"text",label:"Column tracks",description:"The fr template, comma-separated \u2014 e.g. 1fr,9fr. The canvas ruler reads these off the selected section."},{name:"rows",tier:"recommended",type:"text",label:"Row tracks",description:"The row template, comma-separated \u2014 e.g. minmax(240px,Auto),minmax(180px,Auto). The left ladder reads these."},{name:"cells",tier:"recommended",type:"list",label:"Cells",item:{name:"cell",tier:"recommended",type:"text",label:"Cell",description:"One cell \u2014 Title | The cell's text."},description:"The cells flow into the tracks in order."},{name:"gap",tier:"advanced",type:"text",label:"Gap",description:"The gutter between tracks, px \u2014 e.g. 24px."}],ft={kind:"grid",name:"Grid",category:"Sections",variants:["tracks"],propSpecs:vn,defaults:()=>({heading:"Built on the grid",cols:"1fr,1fr",rows:"minmax(220px,Auto)",gap:"24px",cells:[{cell:"Measured first | Every track is named before a single pixel is placed."},{cell:"Honest reflow | The same tracks collapse to one column on a phone."}]}),render:(e,t)=>{if(t!==void 0&&t!=="tracks")throw new l(`citizen "grid": unknown variant "${t}" (known: "tracks")`);let n=e,i=ut(n.cols,"1fr,1fr"),r=ut(n.rows,"minmax(220px,auto)"),c=/^\d+px$/.test((n.gap??"").trim())?(n.gap??"").trim():"24px",o=(n.cells??[]).map(f=>{let h=f?.cell??"",C=h.indexOf("|"),$=(C>=0?h.slice(0,C):h).trim(),S=C>=0?h.slice(C+1).trim():"";return`      <div class="nn-cell">
        <div class="nn-cell-title">${a($)}</div>
        <div class="nn-cell-text">${Z(a(S))}</div>
      </div>`}).join(`
`);return D("grid",`& .nn-grid-canvas { display: grid; grid-template-columns: ${i.join(" ")}; grid-template-rows: ${r.join(" ")}; gap: ${c}; max-width: 1080px; margin-top: 24px; }
  & .nn-cell { background: color-mix(in srgb, var(--paper, #fff) 55%, transparent); border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 10px; padding: 18px 20px; }
  & .nn-cell-title { font-family: var(--display, Georgia, serif); font-size: 1.05rem; margin-bottom: 8px; }
  & .nn-cell-text { font-size: .95rem; color: var(--soft, rgba(0,0,0,.6)); line-height: 1.6; }
  @media (max-width: 768px) { & .nn-grid-canvas { grid-template-columns: 1fr; grid-template-rows: auto; } }
`)+`
  <h2 class="band-title">${a(n.heading??"")}</h2>
    <div class="nn-grid-canvas">
${o}
    </div>
${k("grid")}`},extract:e=>{if(!e.includes("nn-grid-canvas"))throw new l(`citizen "grid" extract: the class="nn-grid-canvas" anchor is missing \u2014 this markup is not this citizen's render`);let t=m((e.match(/<h2 class="band-title">([^<]*)<\/h2>/)??["",""])[1]??""),n=f=>{let h=[],C=0,$="";for(let S of f)S==="("?C++:S===")"&&C--,S===" "&&C===0?(h.push($),$=""):$+=S;return h.push($),h.map(S=>S.trim()).filter(Boolean)},i=n((e.match(/grid-template-columns:\s*([^;]+);/)??["",""])[1]?.trim()??""),r=n((e.match(/grid-template-rows:\s*([^;]+);/)??["",""])[1]?.trim()??""),c=(e.match(/\.nn-grid-canvas \{[^}]*?gap:\s*(\d+px)/)??[])[1]??"24px",o=[...e.matchAll(/<div class="nn-cell">\s*<div class="nn-cell-title">([^<]*)<\/div>\s*<div class="nn-cell-text">([\s\S]*?)<\/div>\s*<\/div>/g)].map(f=>({cell:[m(f[1]??""),Q(m((f[2]??"").trim()))].filter(Boolean).join(" | ")}));return{heading:t,cols:i.join(","),rows:r.join(","),gap:c,cells:o}}};var mt=new Map([Ce,Le,Ie,Ne,je,Fe,Me,Be,We,Ve,Ue,_e,qe,Ge,Je,Ye,Ke,Xe,Ze,Qe,et,tt,nt,rt,it,ot,at,st,ct,lt,dt,ft].map(e=>[e.kind,e]));function ht(e){let t=mt.get(e);if(!t)throw new Error(`catalog: no citizen named "${e}" \u2014 the known kinds are: ${$n().join(", ")}`);return t}function $n(){return[...mt.keys()]}var oe={beauty:{label:"Beauty & Bridal",light:{paper:"#faf6f1",ink:"#2b2420",soft:"#6f6259",accent:"#9c5a4c","accent-soft":"rgba(156,90,76,.14)",line:"rgba(43,36,32,.16)",card:"#fffdf9"},dark:{paper:"#191412",ink:"#ede4da",soft:"#a89a8e",accent:"#d29486","accent-soft":"rgba(210,148,134,.13)",line:"rgba(237,228,218,.18)",card:"#221b18"}},interiors:{label:"Interiors & Spaces",light:{paper:"#f4f1ea",ink:"#3b3126",soft:"#857b6e",accent:"#a98d5f","accent-soft":"rgba(169,141,95,.15)",line:"rgba(59,49,38,.18)",card:"#fffdf6"},dark:{paper:"#1c1915",ink:"#e4dcc8",soft:"#a39a8a",accent:"#c9ae7c","accent-soft":"rgba(201,174,124,.14)",line:"rgba(228,220,200,.2)",card:"#262119"}},wellness:{label:"Nutrition & Mind",light:{paper:"#f5f7f2",ink:"#26332b",soft:"#66756c",accent:"#4f7a5e","accent-soft":"rgba(79,122,94,.14)",line:"rgba(38,51,43,.17)",card:"#fdfefb"},dark:{paper:"#151b17",ink:"#e2e8df",soft:"#93a298",accent:"#8fb99e","accent-soft":"rgba(143,185,158,.13)",line:"rgba(226,232,223,.19)",card:"#1c2420"}},coaching:{label:"Coaching & Movement",light:{paper:"#faf7f0",ink:"#23211c",soft:"#6e6a60",accent:"#a07d22","accent-soft":"rgba(160,125,34,.15)",line:"rgba(35,33,28,.16)",card:"#fffdf7"},dark:{paper:"#181613",ink:"#ece7da",soft:"#a29b8c",accent:"#d3ac4e","accent-soft":"rgba(211,172,78,.14)",line:"rgba(236,231,218,.19)",card:"#201d18"}},bakes:{label:"Bakes & Cakes",light:{paper:"#fbf6ec",ink:"#35281e",soft:"#77664f",accent:"#b4763b","accent-soft":"rgba(180,118,59,.15)",line:"rgba(53,40,30,.17)",card:"#fffdf6"},dark:{paper:"#1a1410",ink:"#f0e6d6",soft:"#a8977f",accent:"#d19a5e","accent-soft":"rgba(209,154,94,.14)",line:"rgba(240,230,214,.19)",card:"#241b14"}},estates:{label:"Real Estate",light:{paper:"#f7f6f3",ink:"#262b31",soft:"#68707a",accent:"#8c7a54","accent-soft":"rgba(140,122,84,.15)",line:"rgba(38,43,49,.16)",card:"#fefdfb"},dark:{paper:"#16191c",ink:"#e5e7e4",soft:"#98a1a8",accent:"#c0aa78","accent-soft":"rgba(192,170,120,.14)",line:"rgba(229,231,228,.19)",card:"#1d2125"}},atelier:{label:"Fashion & Atelier",light:{paper:"#fbfaf8",ink:"#1e1c1a",soft:"#6c6862",accent:"#7a3b3b","accent-soft":"rgba(122,59,59,.13)",line:"rgba(30,28,26,.15)",card:"#ffffff"},dark:{paper:"#171514",ink:"#ece8e2",soft:"#a29c93",accent:"#c07a6f","accent-soft":"rgba(192,122,111,.13)",line:"rgba(236,232,226,.18)",card:"#201d1b"}},education:{label:"Tutors & Learning",light:{paper:"#f8f7f2",ink:"#2a2d33",soft:"#6a6f78",accent:"#46617a","accent-soft":"rgba(70,97,122,.14)",line:"rgba(42,45,51,.16)",card:"#fefdfb"},dark:{paper:"#16181b",ink:"#e4e6ea",soft:"#99a0ab",accent:"#8ba6c0","accent-soft":"rgba(139,166,192,.14)",line:"rgba(228,230,234,.19)",card:"#1d2024"}},pets:{label:"Pets & Care",light:{paper:"#f7f5ef",ink:"#2e2a22",soft:"#6f6a5c",accent:"#5a6b3f","accent-soft":"rgba(90,107,63,.14)",line:"rgba(46,42,34,.16)",card:"#fefcf7"},dark:{paper:"#171612",ink:"#eae6da",soft:"#a19a88",accent:"#a9ba80","accent-soft":"rgba(169,186,128,.13)",line:"rgba(234,230,218,.18)",card:"#201e18"}}};var le=["header","sidebar-left","main","sidebar-right","footer"],me=e=>e.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),gt=oe,fe=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),bt={single:"minmax(0, 1fr)","with-left-sidebar":"minmax(0, 280px) minmax(0, 1fr)","with-right-sidebar":"minmax(0, 1fr) minmax(0, 280px)","both-sidebars":"minmax(0, 240px) minmax(0, 1fr) minmax(0, 240px)"};function yt(e){return e==="header"?"header":e==="main"?"main":e==="sidebar-left"||e==="sidebar-right"?"aside":"div"}function Sn(e,t,n){let i=new Map;return(e??[]).map(r=>{if(r.hidden)return null;let c=t(r.kind),o=r.variant??c.variants[0]??"",f=(i.get(r.kind)??0)+1;i.set(r.kind,f);let h=r.label===void 0?"":` label="${encodeURIComponent(r.label)}"`,C=r.size?.w===void 0?"":` w="${r.size.w}"`,$=r.size?.h===void 0?"":` h="${r.size.h}"`,S=r.style===void 0?"":` style="${encodeURIComponent(JSON.stringify(r.style))}"`,F=r.pos===void 0?"":` pos="${encodeURIComponent(JSON.stringify(r.pos))}"`,V=r.grid===void 0?"":` grid="${encodeURIComponent(JSON.stringify(r.grid))}"`,N=r.bp===void 0?"":` bp="${encodeURIComponent(JSON.stringify(r.bp))}"`,L=r.bind===void 0||Object.keys(r.bind).length===0?"":` bind="${encodeURIComponent(JSON.stringify(r.bind))}"`,y=[];if(r.size?.w!==void 0&&y.push(`width:${r.size.w}px`,"margin-inline:auto"),r.size?.h!==void 0&&y.push(`height:${r.size.h}px`),r.pos?y.push(r.style?.absolutized?"position:absolute":"position:relative",`left:${r.pos.x}px`,`top:${r.pos.y}px`):r.style?.absolutized&&y.push("position:absolute","left:0px","top:0px"),r.grid&&((r.grid.c!==void 0||r.grid.span!==void 0)&&y.push(`grid-column:${r.grid.c??"auto"} / span ${r.grid.span??12}`),(r.grid.r!==void 0||r.grid.rspan!==void 0)&&y.push(`grid-row:${r.grid.r??"auto"} / span ${r.grid.rspan??1}`)),r.style?.align&&y.push(`text-align:${r.style.align}`),r.style?.width!==void 0?y.push(`max-width:${r.style.width}px`,"margin-inline:auto"):r.style?.stretch&&y.push("max-width:100%","margin-inline:auto"),r.style?.padSides){let p=r.style.padSides;y.push(`padding:${p.t??0}px ${p.r??0}px ${p.b??0}px ${p.l??0}px`)}else r.style?.pad!==void 0&&y.push(`padding:${r.style.pad}px`);r.style?.dock==="left"&&(r.style.width!==void 0||r.style.stretch)?y.push("margin-left:0","margin-right:auto"):r.style?.dock==="right"&&(r.style.width!==void 0||r.style.stretch)?y.push("margin-left:auto","margin-right:0"):r.style?.dock==="center"&&(r.style.width!==void 0||r.style.stretch)&&y.push("margin-inline:auto"),r.style?.fontSize!==void 0&&y.push(`font-size:${r.style.fontSize}px`),r.style?.fontWeight!==void 0&&y.push(`font-weight:${r.style.fontWeight}`),r.style?.textColor&&y.push(`color:${r.style.textColor}`),r.style?.bg&&y.push(`background:${r.style.bg}`),r.style?.fontFamily&&y.push(`font-family:${r.style.fontFamily}`),r.style?.borderWidth&&y.push(`border:${r.style.borderWidth}px solid ${r.style.borderColor??"currentColor"}`),r.style?.radius!==void 0&&y.push(`border-radius:${r.style.radius}px`),r.style?.shadowBlur&&y.push(`box-shadow:0 2px ${r.style.shadowBlur}px rgba(0,0,0,.16)`),r.style?.opacity!==void 0&&y.push(`opacity:${r.style.opacity/100}`),r.style?.z!==void 0&&y.push(`z-index:${r.style.z}`),r.style?.margin!==void 0&&y.push(`margin-bottom:${r.style.margin}px`);let q=y.length?` style="${y.join(";")}"`:"",T=r.style?.fx?.entrance?` nn-fx-${r.style.fx.entrance}`:"",_=r.style?.fx?.reveal?" data-nn-reveal":"",O=r.props;if(r.bind&&n){let p={...r.props};for(let[u,R]of Object.entries(r.bind)){let x=n.find(A=>A.name===R);x&&(p[u]=x.records.map(A=>{let E={};for(let[M,z]of Object.entries(A))E[M]=String(z??"");return E}))}O=p}let P=c.render(O,o),g=r.style?.ts?me(String(r.style.ts)):null,b=q||g||T||_?P.replace(/(<(?:section|div|header|footer|nav|article|main|figure|aside|blockquote|p|h[1-6]|dl|ul|ol)\b)([^>]*)/,(p,u,R)=>{let x=R;if(g){let A=x.match(/\s*class="([^"]*)"/);A?x=x.replace(A[0],` class="${A[1]} nn-ts-${g}"`):x=` class="nn-ts-${g}"`+x}if(T){let A=x.match(/\s*class="([^"]*)"/);A?x=x.replace(A[0],` class="${A[1]}${T}"`):x=` class="${T.trim()}"`+x}return u+(q??"")+x+_}):P,d=[],s=p=>{let u=[];return p&&(p.align&&u.push(`text-align:${p.align}`),p.width!==void 0&&u.push(`max-width:${p.width}px`,"margin-inline:auto"),p.pad!==void 0&&u.push(`padding:${p.pad}px`),p.fontSize!==void 0&&u.push(`font-size:${p.fontSize}px`),p.fontWeight!==void 0&&u.push(`font-weight:${p.fontWeight}`),p.textColor&&u.push(`color:${p.textColor}`),p.bg&&u.push(`background:${p.bg}`),p.fontFamily&&u.push(`font-family:${p.fontFamily}`),p.borderWidth&&u.push(`border:${p.borderWidth}px solid ${p.borderColor??"currentColor"}`),p.radius!==void 0&&u.push(`border-radius:${p.radius}px`),p.shadowBlur&&u.push(`box-shadow:0 2px ${p.shadowBlur}px rgba(0,0,0,.16)`),p.opacity!==void 0&&u.push(`opacity:${p.opacity/100}`),p.z!==void 0&&u.push(`z-index:${p.z}`),p.margin!==void 0&&u.push(`margin-bottom:${p.margin}px`),p.size?.w!==void 0&&u.push(`width:${p.size.w}px`,"margin-inline:auto"),p.size?.h!==void 0&&u.push(`height:${p.size.h}px`),p.pos&&u.push("position:relative",`left:${p.pos.x??0}px`,`top:${p.pos.y??0}px`),p.grid&&((p.grid.c!==void 0||p.grid.span!==void 0)&&u.push(`grid-column:${p.grid.c??"auto"} / span ${p.grid.span??12}`),(p.grid.r!==void 0||p.grid.rspan!==void 0)&&u.push(`grid-row:${p.grid.r??"auto"} / span ${p.grid.rspan??1}`))),u},w=(p,u)=>{let R=s(p);return R.length?`@media (max-width:${u}px){#${r.kind}-${f}{${R.join(";")}}}`:""};r.bp?.tablet&&d.push(w(r.bp.tablet,768)),r.bp?.mobile&&d.push(w(r.bp.mobile,390));let v=d.length?`<style>${d.join("")}</style>`:"";return`<!--nn-section:${r.kind}:${o}:id="${r.kind}-${f}"${h}${C}${$}${S}${F}${V}${N}${L}-->
${v}${b}
<!--/nn-section-->`}).filter(r=>r!==null).join(`
`)}function xt(e,t){let n=e.theme??"beauty",i=gt[n]??gt.beauty,r=d=>Object.entries(d).map(([s,w])=>`--${s}:${w}`).join(";"),c=e.palette?Object.entries(e.palette).filter(([d,s])=>d in i.light&&s!==i.light[d]).map(([d,s])=>`--${d}:${s}`):[],o=e.design,f=o?.swatches?.length?o.swatches.map(d=>`--sw-${me(d.name)}:${d.color}`).join(";"):"",h=Object.values(e.slots).flat(),C=new Set(h.map(d=>d.style?.fx?.entrance).filter(d=>!!d)),$=h.some(d=>d.style?.fx?.reveal),S={rise:"@keyframes nn-rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}",fade:"@keyframes nn-fade{from{opacity:0}to{opacity:1}}",zoom:"@keyframes nn-zoom{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}"},F=[...C].map(d=>`[class*=nn-fx-${d}]{animation:nn-${d} .7s ease-out both}`).join(""),V=C.size||$?`<style data-nn-fx>@media (prefers-reduced-motion: no-preference){${[...C].map(d=>S[d]??"").join("")}${F}}${$?"[data-nn-reveal]{will-change:opacity,transform}":""}</style>`:"",N=$?'<script data-nn-fx>(function(){var els=[].slice.call(document.querySelectorAll("[data-nn-reveal]"));if(!els.length)return;if(!("IntersectionObserver" in window))return;var hidden="nn-reveal-hidden";var css=document.createElement("style");css.textContent="."+hidden+"{opacity:0;transform:translateY(24px)}."+hidden+"[class*=nn-fx-]{animation:none}";document.head.appendChild(css);els.forEach(function(el){el.classList.add(hidden)});var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.remove(hidden);io.unobserve(en.target)}})},{threshold:.18});els.forEach(function(el){io.observe(el)})})();<\/script>':"",L=o?.textStyles?.length?"<style data-nn-ts>"+o.textStyles.map(d=>{let s=[];return d.fontFamily&&s.push(`font-family:${d.fontFamily}`),d.fontSize!==void 0&&s.push(`font-size:${d.fontSize}px`),d.fontWeight!==void 0&&s.push(`font-weight:${d.fontWeight}`),d.textColor&&s.push(`color:${d.textColor}`),d.lineHeight!==void 0&&s.push(`line-height:${d.lineHeight}`),s.length?`.nn-ts-${me(d.name)}{${s.join(";")}}`:""}).filter(Boolean).join("")+"</style>":"",y=Object.entries(K).map(([d,s],w)=>`@media (max-width:${s}px){.nn-page{--nn-pad:${18-w*2}px}}`).join(`
`),q=bt[e.layout]??bt.single,T=d=>{let s=Sn(e.slots[d],t,e.collections);return s?`<!--nn-slot:${d}-->
<${yt(d)} class="nn-slot" data-slot="${d}">
${s}
</${yt(d)}>
<!--/nn-slot:${d}-->`:""},_=d=>(e.slots[d]?.length??0)>0,O=T("header"),P=[];_("sidebar-left")&&P.push(T("sidebar-left")),P.push(T("main")),_("sidebar-right")&&P.push(T("sidebar-right"));let g=e.layout==="single"?P.join(`
`):`<div class="nn-shell">
${P.join(`
`)}
</div>`,b=T("footer");return`<!DOCTYPE html>
<html lang="en" data-theme-domain="${fe(n)}" data-layout="${e.layout}"${o&&(o.textStyles?.length||o.swatches?.length)?` data-design="${encodeURIComponent(JSON.stringify(o))}"`:""}${e.collections?.length?` data-collections="${encodeURIComponent(JSON.stringify(e.collections))}"`:""}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${fe(e.title)}</title>
${e.custom?.head?`<!--nn-head-->
${e.custom.head}
<!--/nn-head-->`:""}
${e.description?`<meta name="description" content="${fe(e.description)}">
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
  .nn-shell { display: grid; grid-template-columns: ${q}; gap: 28px; align-items: start; }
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
  ${y}
  ${V}
}
</style>
</head>
<body>
<div class="nn-page">
${O}
${g}
${b}
</div>
${L}${N}${e.custom?.body?`
<!--nn-body-->
${e.custom.body}
<!--/nn-body-->`:""}
</body>
</html>
`}var ne=class extends Error{constructor(t){super(t),this.name="ParseError"}};function zn(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function j(e,t){if(!zn(e))throw new ne(`${t}: expected an object, got ${he(e)}`);return e}function he(e){return e===null?"null":Array.isArray(e)?"an array":typeof e}function I(e,t,n={}){if(typeof e!="string")throw new ne(`${t}: expected a string, got ${he(e)}`);if(n.max!==void 0&&e.length>n.max)throw new ne(`${t}: longer than ${n.max} characters`);if(n.pattern!==void 0&&!n.pattern.test(e))throw new ne(`${t}: malformed`);return e}function re(e,t){if(!Array.isArray(e))throw new ne(`${t}: expected an array, got ${he(e)}`);return e}function ge(e,t,n={}){return I(e[t],t,n)}function be(e,t,n={}){return e[t]===void 0?void 0:I(e[t],t,n)}var wt=["single","with-left-sidebar","with-right-sidebar","both-sidebars"];function Cn(e){let t=j(e,"slots");for(let i of Object.keys(t))if(!le.some(r=>r===i))throw new TypeError(`slots.${i}: unknown slot id (expected one of ${le.join(" | ")})`);let n={};for(let i of le){let r=t[i];r!==void 0&&(n[i]=re(r,`slots.${i}`).map((c,o)=>{let f=j(c,`slots.${i}[${o}]`),h=I(f.kind,`slots.${i}[${o}].kind`,{max:60}),C=f.variant===void 0?void 0:I(f.variant,`slots.${i}[${o}].variant`,{max:40}),$=j(f.props,`slots.${i}[${o}].props`),S={kind:h,props:$};C!==void 0&&(S.variant=C);let F=f.id===void 0?void 0:I(f.id,`slots.${i}[${o}].id`,{max:60});F!==void 0&&(S.id=F);let V=f.label===void 0?void 0:I(f.label,`slots.${i}[${o}].label`,{max:200});V!==void 0&&(S.label=V);let N=f.hidden;if(N!==void 0){if(N!==!0)throw new TypeError(`slots.${i}[${o}].hidden: expected true when present`);S.hidden=!0}let L=f.locked;if(L!==void 0){if(L!==!0)throw new TypeError(`slots.${i}[${o}].locked: expected true when present`);S.locked=!0}let y=f.size;if(y!==void 0){let g=j(y,`slots.${i}[${o}].size`),b={};for(let d of["w","h"]){let s=g[d];if(s!==void 0){if(typeof s!="number"||!Number.isFinite(s)||s<120||s>5e3)throw new TypeError(`slots.${i}[${o}].size.${d}: expected 120-5000`);b[d]=s}}Object.keys(b).length&&(S.size=b)}let q=f.pos;if(q!==void 0){let g=j(q,`slots.${i}[${o}].pos`),b=g.x,d=g.y,s=w=>typeof w=="number"&&Number.isFinite(w)&&Math.abs(w)<=4e3;if(!s(b)||!s(d))throw new TypeError(`slots.${i}[${o}].pos: expected x/y within \xB14000`);S.pos={x:b,y:d}}let T=f.grid;if(T!==void 0){let g=j(T,`slots.${i}[${o}].grid`),b={},d=(s,w,v,p)=>{if(s!==void 0){if(typeof s!="number"||!Number.isInteger(s)||s<w||s>v)throw new TypeError(`slots.${i}[${o}].grid.${p}: expected ${w}-${v}`);b[p]=s}};d(g.c,1,12,"c"),d(g.span,1,12,"span"),d(g.r,1,200,"r"),d(g.rspan,1,200,"rspan"),Object.keys(b).length&&(S.grid=b)}let _=f.style;if(_!==void 0){let g=j(_,`slots.${i}[${o}].style`),b={},d=["left","center","right"];if(g.align!==void 0){let u=I(g.align,`slots.${i}[${o}].style.align`,{max:6});if(!d.includes(u))throw new TypeError(`slots.${i}[${o}].style.align: expected left|center|right`);b.align=u}if(g.ts!==void 0&&(b.ts=I(g.ts,`slots.${i}[${o}].style.ts`,{max:60})),g.dock!==void 0){let u=I(g.dock,`slots.${i}[${o}].style.dock`,{max:6});if(!["left","center","right"].includes(u))throw new TypeError(`slots.${i}[${o}].style.dock: expected left|center|right`);b.dock=u}if(g.stretch!==void 0){if(g.stretch!==!0)throw new TypeError(`slots.${i}[${o}].style.stretch: expected true when present`);b.stretch=!0}if(g.absolutized!==void 0){if(g.absolutized!==!0)throw new TypeError(`slots.${i}[${o}].style.absolutized: expected true when present`);b.absolutized=!0}if(g.fx!==void 0){let u=j(g.fx,`slots.${i}[${o}].style.fx`),R={};if(u.entrance!==void 0){let x=I(u.entrance,`slots.${i}[${o}].style.fx.entrance`,{max:6});if(!["rise","fade","zoom"].includes(x))throw new TypeError(`slots.${i}[${o}].style.fx.entrance: expected rise|fade|zoom`);R.entrance=x}if(u.reveal!==void 0){if(u.reveal!==!0)throw new TypeError(`slots.${i}[${o}].style.fx.reveal: expected true when present`);R.reveal=!0}Object.keys(R).length&&(b.fx=R)}if(g.padSides!==void 0){let u=j(g.padSides,`slots.${i}[${o}].style.padSides`),R={};for(let x of["t","r","b","l"]){let A=u[x];if(A!==void 0){if(typeof A!="number"||!Number.isFinite(A)||A<0||A>400)throw new TypeError(`slots.${i}[${o}].style.padSides.${x}: expected 0-400`);R[x]=A}}Object.keys(R).length&&(b.padSides=R)}for(let[u,R]of[["width",2e3],["pad",400],["fontSize",200],["fontWeight",900]]){let x=g[u];if(x!==void 0){if(typeof x!="number"||!Number.isFinite(x)||x<=0||x>R)throw new TypeError(`slots.${i}[${o}].style.${u}: expected a sane positive number`);b[u]=x}}for(let u of["textColor","bg","borderColor"]){let R=g[u];if(R!==void 0){let x=I(R,`slots.${i}[${o}].style.${u}`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$|^var\(--[a-z0-9-]+\)$/.test(x))throw new TypeError(`slots.${i}[${o}].style.${u}: expected a color, a role var, or a swatch var`);b[u]=x}}let s=g.z;if(s!==void 0){if(typeof s!="number"||!Number.isInteger(s)||s<0||s>999)throw new TypeError(`slots.${i}[${o}].style.z: expected an integer 0-999`);b.z=s}let w=g.margin;if(w!==void 0){if(typeof w!="number"||!Number.isFinite(w)||w<0||w>400)throw new TypeError(`slots.${i}[${o}].style.margin: expected 0-400`);b.margin=w}for(let[u,R]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let x=g[u];if(x!==void 0){if(typeof x!="number"||!Number.isFinite(x)||x<0||x>R)throw new TypeError(`slots.${i}[${o}].style.${u}: expected a sane number`);b[u]=x}}let v=g.opacity;if(v!==void 0){if(typeof v!="number"||!Number.isFinite(v)||v<0||v>100)throw new TypeError(`slots.${i}[${o}].style.opacity: expected 0-100`);b.opacity=v}let p=g.fontFamily;if(p!==void 0){let u=I(p,`slots.${i}[${o}].style.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(u))throw new TypeError(`slots.${i}[${o}].style.fontFamily: expected a font family list`);b.fontFamily=u}Object.keys(b).length&&(S.style=b)}let O=f.bp;if(O!==void 0){let g=j(O,`slots.${i}[${o}].bp`),b={},d=(s,w)=>{let v={},p=["left","center","right"];if(s.align!==void 0){let E=I(s.align,`${w}.align`,{max:6});if(!p.includes(E))throw new TypeError(`${w}.align: expected left|center|right`);v.align=E}for(let[E,M]of[["width",2e3],["pad",400],["fontSize",200],["fontWeight",900]]){let z=s[E];if(z!==void 0){if(typeof z!="number"||!Number.isFinite(z)||z<=0||z>M)throw new TypeError(`${w}.${E}: expected a sane positive number`);v[E]=z}}for(let E of["textColor","bg","borderColor"]){let M=s[E];if(M!==void 0){let z=I(M,`${w}.${E}`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(z))throw new TypeError(`${w}.${E}: expected a color`);v[E]=z}}let u=s.z;if(u!==void 0){if(typeof u!="number"||!Number.isInteger(u)||u<0||u>999)throw new TypeError(`${w}.z: expected an integer 0-999`);v.z=u}let R=s.margin;if(R!==void 0){if(typeof R!="number"||!Number.isFinite(R)||R<0||R>400)throw new TypeError(`${w}.margin: expected 0-400`);v.margin=R}for(let[E,M]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let z=s[E];if(z!==void 0){if(typeof z!="number"||!Number.isFinite(z)||z<0||z>M)throw new TypeError(`${w}.${E}: expected a sane number`);v[E]=z}}let x=s.opacity;if(x!==void 0){if(typeof x!="number"||!Number.isFinite(x)||x<0||x>100)throw new TypeError(`${w}.opacity: expected 0-100`);v.opacity=x}let A=s.fontFamily;if(A!==void 0){let E=I(A,`${w}.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(E))throw new TypeError(`${w}.fontFamily: expected a font family list`);v.fontFamily=E}return Object.keys(v).length?v:{}};for(let s of["tablet","mobile"]){let w=g[s];if(w===void 0)continue;let v=j(w,`slots.${i}[${o}].bp.${s}`),p=d(v,`slots.${i}[${o}].bp.${s}`),u=v.size;if(u!==void 0){let A=j(u,`slots.${i}[${o}].bp.${s}.size`),E={};for(let M of["w","h"]){let z=A[M];if(z!==void 0){if(typeof z!="number"||!Number.isFinite(z)||z<120||z>5e3)throw new TypeError(`slots.${i}[${o}].bp.${s}.size.${M}: expected 120-5000`);E[M]=z}}Object.keys(E).length&&(p.size=E)}let R=v.pos;if(R!==void 0){let A=j(R,`slots.${i}[${o}].bp.${s}.pos`),E=A.x,M=A.y,z=ie=>typeof ie=="number"&&Number.isFinite(ie)&&Math.abs(ie)<=4e3;if(!z(E)||!z(M))throw new TypeError(`slots.${i}[${o}].bp.${s}.pos: expected x/y within \xB14000`);p.pos={x:E,y:M}}let x=v.grid;if(x!==void 0){let A=j(x,`slots.${i}[${o}].bp.${s}.grid`),E={},M=(z,ie,xe,we)=>{if(z!==void 0){if(typeof z!="number"||!Number.isInteger(z)||z<ie||z>xe)throw new TypeError(`slots.${i}[${o}].bp.${s}.grid.${we}: expected ${ie}-${xe}`);E[we]=z}};M(A.c,1,12,"c"),M(A.span,1,12,"span"),M(A.r,1,200,"r"),M(A.rspan,1,200,"rspan"),Object.keys(E).length&&(p.grid=E)}Object.keys(p).length&&(b[s]=p)}Object.keys(b).length&&(S.bp=b)}let P=f.bind;if(P!==void 0){let g=j(P,`slots.${i}[${o}].bind`),b={};for(let[d,s]of Object.entries(g))b[I(d,`slots.${i}[${o}].bind key`,{max:60})]=I(s,`slots.${i}[${o}].bind.${d}`,{max:60});Object.keys(b).length&&(S.bind=b)}return S}))}return n}function kt(e){try{let t=j(e,"page"),n=ge(t,"title",{max:200}),i=be(t,"theme",{max:40});if(i!==void 0&&!Object.keys(oe).includes(i))throw new TypeError(`theme: "${i}" is not a known world`);let r=ge(t,"layout",{max:20}),c=wt.find(N=>N===r);if(!c)throw new TypeError(`layout: "${r}" is not a known layout (expected one of ${wt.join(" | ")})`);let o=be(t,"description",{max:400}),f;if(t.palette!==void 0&&t.palette!==null){let N=j(t.palette,"palette");f={};for(let[L,y]of Object.entries(N)){if(typeof y!="string")throw new TypeError(`palette.${L}: expected a string, got ${typeof y}`);f[L]=y}}let h,C=t.collections;if(C!=null){let N=re(C,"collections"),L=new Set,y=N.map((q,T)=>{let _=j(q,`collections[${T}]`),O=I(_.name,`collections[${T}].name`,{max:60}),P=O.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(!P)throw new TypeError(`collections[${T}].name: expected a name with letters or digits`);if(L.has(P))throw new TypeError(`collections[${T}].name: "${O}" collides with another collection`);L.add(P);let g=re(_.fields??[],`collections[${T}].fields`).map((d,s)=>I(d,`collections[${T}].fields[${s}]`,{max:30}));if(g.length===0||g.length>12)throw new TypeError(`collections[${T}].fields: expected 1-12 fields`);let b=re(_.records??[],`collections[${T}].records`).slice(0,200).map((d,s)=>{let w=j(d,`collections[${T}].records[${s}]`),v={};for(let p of g){let u=w[p];v[p]=u===void 0?"":I(u,`collections[${T}].records[${s}].${p}`,{max:2e3})}return v});return{name:O,fields:g,records:b}});y.length&&(h=y)}let $,S=t.custom;if(S!=null){let N=j(S,"custom"),L={};for(let y of["head","body"]){let q=N[y];if(q!==void 0){let T=I(q,`custom.${y}`,{max:65536});T.trim()&&(L[y]=T)}}Object.keys(L).length&&($=L)}let F,V=t.design;if(V!=null){let N=j(V,"design"),L={},y=new Set,q=T=>T.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(N.textStyles!==void 0){let T=re(N.textStyles,"design.textStyles");L.textStyles=T.map((_,O)=>{let P=j(_,`design.textStyles[${O}]`),g=I(P.name,`design.textStyles[${O}].name`,{max:60}),b=q(g);if(!b)throw new TypeError(`design.textStyles[${O}].name: expected a name with letters or digits`);if(y.has("ts:"+b))throw new TypeError(`design.textStyles[${O}].name: "${g}" collides with another token`);y.add("ts:"+b);let d={name:g};if(P.fontFamily!==void 0){let s=I(P.fontFamily,`design.textStyles[${O}].fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(s))throw new TypeError(`design.textStyles[${O}].fontFamily: expected a font family list`);d.fontFamily=s}for(let[s,w]of[["fontSize",200],["fontWeight",900]]){let v=P[s];if(v!==void 0){if(typeof v!="number"||!Number.isFinite(v)||v<=0||v>w)throw new TypeError(`design.textStyles[${O}].${s}: expected a sane positive number`);d[s]=v}}if(P.lineHeight!==void 0){let s=P.lineHeight;if(typeof s!="number"||!Number.isFinite(s)||s<.5||s>4)throw new TypeError(`design.textStyles[${O}].lineHeight: expected 0.5-4`);d.lineHeight=s}if(P.textColor!==void 0){let s=I(P.textColor,`design.textStyles[${O}].textColor`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$|^var\(--[a-z0-9-]+\)$/.test(s))throw new TypeError(`design.textStyles[${O}].textColor: expected a color, a role var, or a swatch var`);d.textColor=s}return d})}if(N.swatches!==void 0){let T=re(N.swatches,"design.swatches");L.swatches=T.map((_,O)=>{let P=j(_,`design.swatches[${O}]`),g=I(P.name,`design.swatches[${O}].name`,{max:60}),b=q(g);if(!b)throw new TypeError(`design.swatches[${O}].name: expected a name with letters or digits`);if(y.has("sw:"+b))throw new TypeError(`design.swatches[${O}].name: "${g}" collides with another token`);y.add("sw:"+b);let d=I(P.color,`design.swatches[${O}].color`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(d))throw new TypeError(`design.swatches[${O}].color: expected a literal color`);return{name:g,color:d}})}Object.keys(L).length&&(F=L)}return{title:n,theme:i,layout:c,slots:Cn(t.slots),...o!==void 0?{description:o}:{},...f!==void 0?{palette:f}:{},...F!==void 0?{design:F}:{},...$!==void 0?{custom:$}:{},...h!==void 0?{collections:h}:{}}}catch(t){throw t instanceof ne?new TypeError(t.message):t}}var te=(e,t)=>({law:e,message:t});function Tn(e){let t=[],n=e.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]??"";if(!n)return t;let i=n.match(/<header[\s>]/i);if(!i)return t;let r=n.slice(0,i.index??0);r=r.replace(/<style[^>]*>[\s\S]*?<\/style>/gi,"").replace(/<!--[\s\S]*?-->/g,""),r=r.replace(/<a class="skip-link"[\s\S]*?<\/a>/i,"");let c=r.replace(/<[^>]+>/g,"").trim();c.length>0&&t.push(te("header",`visible content precedes the header in the body: ${c.slice(0,60)}`));let o=n.slice(i.index??0).match(/<header[^>]*>/i)?.[0]??"";return/\sstyle="[^"]*(max-)?width\s*:/i.test(o)&&t.push(te("header","the header carries an inline width constraint \u2014 its width is grammar, not style")),t}function Rn(e){let t=[],n=e.replace(/<script[\s\S]*?<\/script>/gi,"");return/<h1[\s>]/i.test(n)||t.push(te("document-king","no h1 in the static markup \u2014 the name of the page is injected by script")),/<a\s[^>]*href="#[^"]+"/i.test(n)||t.push(te("document-king","no in-page link in the static markup \u2014 navigation depends on script")),(n.match(/<p[\s>]/gi)??[]).length===0&&t.push(te("document-king","no prose in the static markup \u2014 the meaning is borrowed from script")),t}function En(e){let t=(e.match(/<h1[\s>]/gi)??[]).length;return t===1?[]:[te("single-h1",`a page announces itself once; found ${t}`)]}function An(e,t){let n=[],r=(t??[...e.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(o=>o[1]??"").join(`
`)).replace(/@layer\s+[a-z0-9-]+\s*\{/gi,""),c=[...e.matchAll(/data-component="([a-z0-9-]+)"/gi)].map(o=>o[1]??"");for(let o of new Set(c)){let f=new RegExp(`<[^>]*data-component="${o}"[^>]*>`,"i"),h=e.match(f)?.[0]??"",C=h.match(/\bid="([^"]+)"/i)?.[1]??"",$=(h.match(/\bclass="([^"]+)"/i)?.[1]??"").split(/\s+/).filter(Boolean);if(!/container-type\s*:\s*inline-size/.test(r)){n.push(te("container",`component "${o}" has no container-type: inline-size anywhere in the stylesheet`));continue}[...r.matchAll(/([^{}]+)\{[^}]*container-type[^}]*\}/g)].some(V=>{let N=V[1]??"";return N.includes(`data-component="${o}"`)||C&&N.includes(`#${C}`)||$.some(L=>N.includes(`.${L}`))})||n.push(te("container",`component "${o}" is not covered by a container-type rule`))}return n}var On=["https://wa.me/","https://www.instagram.com/","https://instagram.com/"];function Ln(e){let t=[];for(let n of e.matchAll(/\b(?:src|href)="(https?:\/\/[^"]+)"/gi)){let i=n[1]??"",r=Math.max(e.lastIndexOf("<a ",n.index??0),e.lastIndexOf("<a	",n.index??0)),c=e.indexOf(">",n.index??0);r!==-1&&c!==-1&&e.slice(r,c).startsWith("<a ")||On.some(f=>i.startsWith(f))||t.push(te("offline",`external subresource: ${i.slice(0,80)}`))}return t}function Pn(e,t,n){try{let i=t(e);return n(e,i)===e?[]:[te("byte","apply(extract(html)) drifted from html \u2014 the incision is not surgical")]}catch(i){return[te("byte",`the round trip threw: ${String(i).slice(0,90)}`)]}}var ye={header:{statute:{id:"header",name:"The Header Stands Full Width",statement:"The header, if present, stands at the top of the body and takes the full width of the screen; its height is free, its width is grammar.",severity:"reject"},validate:e=>Tn(e),checks:2},"document-king":{statute:{id:"document-king",name:"The Document Stays King",statement:"No script is ever required for a page to render its meaning; the static markup carries the name, the voice, the way in.",severity:"reject"},validate:e=>Rn(e),checks:3},byte:{statute:{id:"byte",name:"The Byte Law",statement:"An edit that changes nothing writes nothing, and every edit proves its own incision: apply(extract(html)) is html, byte for byte.",severity:"reject"},validate:(e,t)=>Pn(e,t.byte.extract,t.byte.apply),checks:1,when:e=>!!e.byte},"single-h1":{statute:{id:"single-h1",name:"One Announcement",statement:"A page announces itself exactly once \u2014 one h1, no more, no fewer.",severity:"reject"},validate:e=>En(e),checks:1},container:{statute:{id:"container",name:"Every Component Is a Container",statement:"Every declared component declares container-type: inline-size \u2014 the pot before the weather.",severity:"reject"},validate:(e,t)=>An(e,t.css),checks:1},offline:{statute:{id:"offline",name:"The Offline Law",statement:"No external subresources; a page's meaning survives an airplane. WhatsApp and Instagram profile links are channels, not subresources.",severity:"reject"},validate:e=>Ln(e),checks:2},"laws-over-taste":{statute:{id:"laws-over-taste",name:"Laws Override Taste",statement:"The laws reject; taste merely colors. Everything not forbidden is allowed, and the forbidden is small, argued, and tested.",severity:"reject"},validate:()=>[],checks:0}},In=Object.values(ye).map(e=>e.statute),gi=Object.values(ye).map(e=>({id:e.statute.id,name:e.statute.name,statement:e.statute.statement}));function vt(e,t={}){let n=[],i=0;for(let r of In){let c=ye[r.id];c.when&&!c.when(t)||(i+=c.checks,n.push(...c.validate(e,t)))}return{ok:n.length===0,violations:n,checks:i}}function $t(e){let t;try{t=kt(e)}catch(r){if(r instanceof TypeError)return{ok:!1,error:r.message};throw r}let n=xt(t,ht),i=vt(n);return{ok:i.ok,html:n,violations:i.violations,checks:i.checks}}var Li=Object.fromEntries(Object.entries(oe).map(([e,t])=>[e,t.label]));window.StudioEngine={composeHandler:$t};})();
