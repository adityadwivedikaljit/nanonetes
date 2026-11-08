(()=>{var h=class extends Error{};var B=e=>e.replaceAll("&#x27;","'").replaceAll("&#39;","'").replaceAll("&quot;",'"').replaceAll("&amp;","&"),N=e=>e.replaceAll("&","&amp;").replaceAll("'","&#x27;").replaceAll('"',"&quot;"),U=e=>e.replace(/\[([^\]]+)\]\((https?:[^\s)'"<>]+)\)/g,'<a href="$2" rel="noopener">$1</a>'),J=e=>e.replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g,"[$2]($1)");function _(e,t,n){throw new h(`component "${e}" drifted in ${t}: ${n}`)}function re(e,t,n,i){let r=e.match(new RegExp(t.source,t.flags.replace("g","")));return r||_(n,i,"region not found"),r[0]}var ye=["site","stack"],xe=/<header class="site[^"]*">[\s\S]*?<\/header>/,ot=/<span class="brand-mark">([^<]*)<\/span>/,at=/<span><strong>([\s\S]*?)<\/strong><br>/,st=/<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">([^<]*)<\/small>/,ct=/<a class="brand" href="([^"]*)">/,lt=/<nav class="site-nav" aria-label="([^"]*)">/,dt=/<a href="([^"]*)">([^<]*)<\/a>/g;function we(e,t){return re(e,xe,"navbar",t)}function pt(e,t){let n=xe.test(e)&&e.match(/^<header/)?.index===0?e:we(e,t),i=(y,L)=>{let S=n.match(y);return(!S||S[1]===void 0)&&_("navbar",t,`field "${L}" not found`),S[1]},r=n.match(lt);r||_("navbar",t,'field "nav" not found');let s=r.index+r[0].length,o=n.indexOf("</nav>",s);o<0&&_("navbar",t,'field "nav" not closed');let p=[...n.slice(s,o).matchAll(dt)].map(y=>({href:B(y[1]),label:B(y[2])}));return p.length||_("navbar",t,"nav has no links"),{brandHref:B(i(ct,"brand href")),mark:B(i(ot,"mark")),name:B(i(at,"name")),craftUpper:B(i(st,"craft")),navLabel:B(r[1]),links:p}}function ft(e){let t=e.links.map(n=>`<a href="${N(n.href)}">${N(n.label)}</a>`).join("");return`<header class="site">
  <a class="brand" href="${N(e.brandHref)}"><span class="brand-mark">${N(e.mark)}</span>
    <span><strong>${N(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${N(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${N(e.navLabel)}">
    ${t}
  </nav>
</header>`}function ut(e){let t=e.links.map(i=>`<a href="${N(i.href)}">${N(i.label)}</a>`).join("");return`<header class="site stack">
  <style>header.site.stack{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}header.site.stack .site-nav{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}</style>
  <a class="brand" href="${N(e.brandHref)}"><span class="brand-mark">${N(e.mark)}</span>
    <span><strong>${N(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${N(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${N(e.navLabel)}">
    ${t}
  </nav>
</header>`}function be(e,t="site"){return t==="site"?ft(e):t==="stack"?ut(e):_("navbar","(render)",`unknown variant "${t}" (known: ${ye.join(", ")})`)}var ve={kind:"navbar",variants:ye,tokens:["--soft"],extract:pt,render:be,apply(e,t,n,i="site"){let r=we(e,n),s=be(t,i);return r===s?e:e.replace(r,()=>s)}};var mt=(e,t)=>`<style>[data-component="${e}"]{container-type:inline-size;display:block}</style>
<div data-component="${e}">
${t}
</div>`,ie=(e,t,n,i,r,s,o)=>({kind:e,name:t,category:n,variants:i,propSpecs:r,defaults:s,render:(p,y)=>mt(e,o.render(p,y)),extract:(p,y)=>o.extract(p,y??"catalog")});var ht=`<style>
[data-component="navbar"]{border-bottom:1px solid var(--line,rgba(0,0,0,.15));padding:14px 20px;display:flex;align-items:baseline;gap:14px}
[data-component="navbar"] .brand{text-decoration:none;font-family:var(--display,Georgia,serif);font-size:1.05rem}
[data-component="navbar"] .brand strong{font-weight:650}
[data-component="navbar"] nav{margin-inline-start:auto;display:flex;gap:10px}
[data-component="navbar"] nav a{text-decoration:none;font-family:var(--label,system-ui,sans-serif);font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;color:var(--soft,rgba(0,0,0,.6))}
[data-component="navbar"] nav a:hover{color:var(--accent,currentColor)}
</style>`,ke=(()=>{let e=ie("navbar","Navigation","Headers",["site","stack"],[{name:"name",tier:"recommended",type:"text",label:"Business name",description:"The business name the header opens every page with."},{name:"links",tier:"recommended",type:"list",label:"Nav items",item:{name:"link",tier:"recommended",type:"text",label:"Link",description:"One menu entry \u2014 the label shown in the nav and the anchor it opens."},description:"The menu across the top, in order \u2014 each entry's label and the section it scrolls to."},{name:"craftUpper",tier:"advanced",type:"text",label:"Craft line (small caps)",description:"The small-caps craft line beside the name \u2014 the trade, in capitals."}],()=>({brandHref:"#top",mark:"YM",name:"Your Business Name",craftUpper:"YOUR CRAFT LINE",navLabel:"Site",links:[{label:"Story",href:"#story"}]}),ve),t=e.render;return e.render=(n,i)=>ht+t(n,i),e})();var ee=["atelier","centered","split","editorial","ledger"],gt={atelier:"section.hero.atelier{display:flex;flex-direction:column;gap:30px;max-width:760px}",centered:"section.hero.centered{display:flex;flex-direction:column;align-items:center;text-align:center}",split:"section.hero.split{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}",editorial:"section.hero.editorial{display:grid;gap:34px}",ledger:"section.hero.ledger{display:grid;gap:26px;border-left:3px solid var(--accent);padding-left:26px}"},bt=/<section class="hero[^"]*">[\s\S]*?<\/section>/,yt=/<p class="kicker">([\s\S]*?)<\/p>/,xt=/<h1>([\s\S]*?)<\/h1>/,wt=/<p class="lede">([\s\S]*?)<\/p>/,vt=/<div class="facts mono">\s*<span>([\s\S]*?)<\/span>/,kt=/<a class="(btn[^"]*)" href="([^"]*)">([^<]*)<\/a>/g;function $e(e,t){return re(e,bt,"hero",t)}function Se(e,t){let n=/<section class="hero/.test(e)&&/^<section class="hero/.test(e.trim())?e:$e(e,t),i=n.match(/<section class="(hero[^"]*)"/)?.[1];i||_("hero",t,"section class not found");let r=i.split(/\s+/);(r[0]!=="hero"||r.length!==2)&&_("hero",t,`class "${i}" is not "hero <variant>"`);let s=ee.find(y=>y===r[1]);s||_("hero",t,`unknown variant "${r[1]}"`);let o=(y,L)=>{let S=n.match(y);return(!S||S[1]===void 0)&&_("hero",t,`field "${L}" not found`),S[1]},p=[...n.matchAll(kt)].map(y=>({cls:B(y[1]),href:y[2],label:B(y[3])}));return p.length||_("hero",t,"no actions found"),{variant:s,veil:n.includes('class="hero-veil"'),kicker:B(o(yt,"kicker")),headline:B(o(xt,"headline")),lede:B(J(o(wt,"lede"))),credentials:B(o(vt,"credentials")),actions:p}}function ze(e){let t=e.actions.map(i=>`      <a class="${N(i.cls)}" href="${i.href}">${N(i.label)}</a>`).join(`
`),n=e.veil?`      <div class="hero-veil" aria-hidden="true"></div>
`:"";return`<section class="hero ${e.variant}">
`+n+`    <p class="kicker">${N(e.kicker)}</p>
    <h1>${N(e.headline)}</h1>
    <p class="lede">${U(N(e.lede))}</p>
    <div class="facts mono">
      <span>${N(e.credentials)}</span>
    </div>
    <div class="actions">
${t}
    </div>
  </section>`}function Ce(e){let t=`<style>${gt[e.variant]}</style>`;return ze(e).replace(`<section class="hero ${e.variant}">
`,`<section class="hero ${e.variant}">
      ${t}
`)}function $t(e,t){return Se(e,t).variant}function St(e,t,n,i){let r=i??t.variant;ee.includes(r)||_("hero",n,`unknown variant "${r}" (known: ${ee.join(", ")})`);let s=$e(e,n);if($t(s,n)===r)return e;let o=Ce({...t,variant:r});return s===o?e:e.replace(s,()=>o)}var Re={kind:"hero",variants:ee,tokens:["--accent","--soft"],extract:Se,render:(e,t)=>{let n=t??e.variant;return ee.includes(n)||_("hero","(render)",`unknown variant "${t}"`),Ce({...e,variant:n})},apply:(e,t,n,i)=>St(e,t,n,i),renderShipped:ze};var zt={arch:'<svg viewBox="0 0 400 500" style="right:4%;top:12%;width:min(38%,340px);opacity:.9" aria-hidden="true"><path d="M200 40 C 90 40 40 140 40 250 L 40 460 L 360 460 L 360 250 C 360 140 310 40 200 40 Z" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".55"/><path d="M200 80 C 120 80 80 160 80 255 L 80 460" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".35"/><circle cx="200" cy="190" r="52" fill="var(--accent)" opacity=".12"/><circle cx="200" cy="190" r="26" fill="var(--accent)" opacity=".2"/></svg>',sun:'<svg viewBox="0 0 300 300" style="right:6%;top:8%;width:min(30%,260px)" aria-hidden="true"><circle cx="150" cy="150" r="70" fill="var(--accent)" opacity=".14"/><circle cx="150" cy="150" r="46" fill="var(--accent)" opacity=".2"/><line x1="150" y1="14" x2="150" y2="46" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="150" y1="254" x2="150" y2="286" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="14" y1="150" x2="46" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="254" y1="150" x2="286" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="54" y1="54" x2="77" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="223" y1="223" x2="246" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="246" y1="54" x2="223" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="77" y1="223" x2="54" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/></svg>',waves:'<svg viewBox="0 0 600 240" style="left:0;bottom:0;width:100%;opacity:.5" aria-hidden="true" preserveAspectRatio="none"><path d="M0 160 C 100 100 200 220 300 160 C 400 100 500 220 600 160 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".08"/><path d="M0 190 C 100 130 200 250 300 190 C 400 130 500 250 600 190 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".12"/><path d="M0 120 C 100 60 200 180 300 120 C 400 60 500 180 600 120" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".3"/></svg>',grid:'<svg viewBox="0 0 400 400" style="right:4%;top:10%;width:min(32%,300px);opacity:.5" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="70" y1="0" x2="70" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="140" y1="0" x2="140" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="210" y1="0" x2="210" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="280" y1="0" x2="280" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="350" y1="0" x2="350" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="70" x2="400" y2="70" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="140" x2="400" y2="140" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="210" x2="400" y2="210" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="280" x2="400" y2="280" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="350" x2="400" y2="350" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><circle cx="210" cy="210" r="90" fill="none" stroke="var(--accent)" stroke-width="1.4" opacity=".5"/><circle cx="210" cy="210" r="60" fill="var(--accent)" opacity=".08"/></svg>'},Ct={atelier:"arch",centered:"sun",split:"grid",editorial:"waves",ledger:"grid"},Ee=(()=>{let e=ie("hero","Hero Section","Sections",["atelier","centered","split","editorial","ledger"],[{name:"headline",tier:"recommended",type:"text",label:"Headline",description:"The page's opening line \u2014 the largest words on the site, set as the h1."},{name:"actions",tier:"recommended",type:"list",label:"Buttons",item:{name:"action",tier:"recommended",type:"text",label:"Button",description:"One call-to-action - the label on the button and where it points."},description:"The hero call-to-action buttons, in order."},{name:"lede",tier:"recommended",type:"longtext",label:"Lede",description:"The sentence under the headline \u2014 what you do, in one breath."},{name:"variant",tier:"recommended",type:"enum",label:"Chrome",options:["atelier","centered","split","editorial","ledger"],description:"Which chrome dresses the hero \u2014 the layout and ornament the headline sits in."},{name:"veil",tier:"advanced",type:"enum",label:"Veil",options:["on","off"],description:"A soft accent glow layered behind the headline \u2014 'off' keeps the background plain."}],()=>({variant:"atelier",veil:!1,kicker:"THE MAKING",headline:"Rooms that hold lives.",lede:"Measured, made, handed over.",credentials:"SINCE 2012",actions:[{cls:"btn primary",href:"#contact",label:"Begin with a plan"}]}),Re),t=e.render;return e.render=(n,i)=>{let r=t(n,i),s=i??n.variant??"atelier",o=zt[Ct[s]??"arch"]??"";return r.replace(/(<section class="hero [^"]*">)/,`$1
      <div class="hero-art">${o}</div>`)},e})();var q={xs:480,sm:768,md:1024,lg:1280,xl:1536};var u=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),x=e=>e.split("&quot;").join('"').split("&lt;").join("<").split("&gt;").join(">").split("&amp;").join("&"),Te=e=>String(e).replace(/\B(?=(\d{3})+(?!\d))/g,","),D=(e,t)=>`<style>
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
    @media (max-width: ${q.xs}px) { & { padding-inline: 2px; } }
  }
}
@layer nn-${e} {
${t}
}
</style>
<section class="nn-${e}" data-component="${e}">`,A=e=>"</section>";var Rt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title, shown with the chapter marker."},{name:"stats",tier:"recommended",type:"enum",label:"Stat rows",options:["two","three"],description:"How many rows the strip carries \u2014 two for a quiet practice, three when the numbers earn the space."},{name:"numeralScale",tier:"advanced",type:"range",label:"Numeral size (rem)",range:[1.6,3.4],step:.1,unit:"rem",description:"How large the stat numerals render, in rem."}],Oe={kind:"proof",name:"Stats",category:"Sections",variants:["rows"],propSpecs:Rt,defaults:()=>({heading:"The practice",stats:[{value:"8,145",label:"people follow the work"},{value:"73",label:"reels published"}]}),render:(e,t)=>{if(t!==void 0&&t!=="rows")throw new h(`citizen "proof": unknown variant "${t}" (known: "rows")`);let n=e,i=(n.stats??[]).map(r=>`    <p class="proof-row"><strong>${u(r.value)}</strong><span>${u(r.label)}</span></p>`).join(`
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
  @media (max-width: ${q.xs}px) { & .proof-row { gap: 10px; } }
}`)+`
  <h2 class="band-title">${u(n.heading)}</h2>
${i}
${A("proof")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new h(`citizen "proof" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=x(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<p class="proof-row"><strong>([^<]*)<\/strong><span>([^<]*)<\/span><\/p>/g)].map(i=>({value:x(i[1]??""),label:x(i[2]??"")}));return{heading:t,stats:n}}};var Et=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The section's title, drawn above the chapters with the marker beneath it."},{name:"chapters",tier:"recommended",type:"longtext",label:"Chapters",description:"The chapter bodies \u2014 each heading in small caps, its lines of prose beneath."},{name:"chapterMarker",tier:"advanced",type:"enum",label:"Chapter marker",options:["tick","none"],description:"The short accent tick under the title \u2014 'none' hides it for a quieter section."}],Ae={kind:"story",name:"Text Section",category:"Sections",variants:["chapters"],propSpecs:Et,defaults:()=>({heading:"How we work",chapters:[{heading:"The making",lines:["A measured survey first.","Nothing is bought before the plan is agreed on paper."]}]}),render:(e,t)=>{if(t!==void 0&&t!=="chapters")throw new h(`citizen "story": unknown variant "${t}" (known: "chapters")`);let n=e,i=n.chapterMarker==="none"?"display:none":'content:"";height:1px;flex:0 0 44px;background:var(--accent-soft,rgba(0,0,0,.15))',r=(n.chapters??[]).map(s=>`    <h3>${u(s.heading)}</h3>
${(s.lines??[]).map(o=>`    <p>${U(u(o))}</p>`).join(`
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
  <h2 class="band-title">${u(n.heading)}</h2>
${r}
${A("story")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new h(`citizen "story" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=x(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<h3>([^<]*)<\/h3>\n((?: {4}<p>[\s\S]*?<\/p>\n?)+)/g)].map(i=>({heading:x(i[1]??""),lines:[...(i[2]??"").matchAll(/<p>([\s\S]*?)<\/p>/g)].map(r=>x(J(r[1]??"")))}));return{heading:t,chapters:n}}};var Tt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The promise line above the ledger \u2014 what the practice takes on."},{name:"items",tier:"recommended",type:"longtext",label:"Ledger entries",description:"Each entry is a name over a line: the service in small caps, its one-sentence description below."},{name:"accentEdge",tier:"advanced",type:"enum",label:"Entry edge",options:["bottom","left"],law:"laws-over-taste",description:"Where the accent rule sits \u2014 a hairline under each entry, or a bar down the name's left edge."}],Le={kind:"ledger",name:"Services List",category:"Sections",variants:["ledger"],propSpecs:Tt,defaults:()=>({heading:"What we take on",items:[{name:"Full homes",line:"Concept to handover, one accountable team."}]}),render:(e,t)=>{if(t!==void 0&&t!=="ledger")throw new h(`citizen "ledger": unknown variant "${t}" (known: "ledger")`);let n=e,i=n.accentEdge==="left"?".nn-ledger dt{border-inline-start:3px solid var(--accent,currentColor);padding-inline-start:10px}":".nn-ledger dd{border-bottom:1px solid var(--line,rgba(0,0,0,.12));padding-bottom:16px}",r=(n.items??[]).map(s=>`      <dt>${u(s.name)}</dt>
      <dd>${u(s.line)}</dd>`).join(`
`);return D("ledger",`.nn-ledger {
  margin: 22px 0 0;
  display: grid;
  & dt { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); padding-top: 16px; transition: color .2s; }
  & dd { margin: 6px 0 0; }
  /* a real :has: hovering an entry returns its name to full ink */
  &:has(dd:hover) dt { color: var(--ink, currentColor); }
  ${i}
}`)+`
  <h2 class="band-title">${u(n.heading)}</h2>
    <dl class="ledger nn-ledger">
${r}
    </dl>
${A("ledger")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new h(`citizen "ledger" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=x(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<dt>([^<]*)<\/dt>\n {6}<dd>([^<]*)<\/dd>/g)].map(i=>({name:x(i[1]??""),line:x(i[2]??"")}));return{heading:t,items:n}}};var ae=["grid","masonry","carousel"],Ot=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The gallery's title, set above the reel grid."},{name:"reels",tier:"recommended",type:"longtext",label:"Reel paths",description:"Reel paths from your media folder, one per line \u2014 each video shows 4:5 inside the grid."},{name:"quotes",tier:"recommended",type:"longtext",label:"Quotes",description:"Captions worth keeping \u2014 each shows its text, the like count, and the month posted."},{name:"columns",tier:"advanced",type:"number",label:"Grid columns",range:[1,3],description:"How many reels share a row \u2014 one stacked column up to three abreast; in the carousel, how many show per view."},{name:"autoplay",tier:"advanced",type:"enum",label:"Autoplay",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 the strip drifts a reel at a time until the visitor hovers or focuses it."},{name:"arrows",tier:"advanced",type:"enum",label:"Arrows",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 prev and next arrows ride the strip; without script it still scrolls by wheel or touch."}],Pe="  & video { width: 100%; aspect-ratio: 4/5; object-fit: cover; display: block; border-radius: 4px; border: 1px solid var(--line, rgba(0,0,0,.12)); background: var(--card, transparent); }",Ie="  & .reel-quote { margin: 22px 0 0; & blockquote { margin: 0 0 6px; font-style: italic; } & figcaption { font-family: var(--label, system-ui, sans-serif); font-size: 11.5px; letter-spacing: .12em; color: var(--soft, rgba(0,0,0,.55)); } }",Ne={kind:"feed",name:"Gallery",category:"Media",variants:[...ae],propSpecs:Ot,defaults:()=>({heading:"From the feed",reels:[],quotes:[{text:"A caption worth reading, from the real feed.",likes:12,when:"Jul 2026"}],autoplay:"off",arrows:"off"}),render:(e,t)=>{let n=t??"grid";if(!ae.includes(n))throw new h(`citizen "feed": unknown layout "${t}" (known: ${ae.join(", ")})`);let i=e,r=Math.min(Math.max(i.columns??2,1),3),s=F=>String(F??"off")==="on",o=s(i.autoplay),p=s(i.arrows),y=(i.reels??[]).map((F,V)=>`        <figure class="reel">
          <video controls muted playsinline preload="metadata" aria-label="${u(i.reelLabels?.[V]||`Reel ${V+1}`)}">
            <source src="${u(F)}" type="video/mp4">
          </video>
        </figure>`).join(`
`),L=(i.quotes??[]).map(F=>`      <figure class="reel-quote">
        <blockquote><p>${u(F.text)}</p></blockquote>
        <figcaption>&#9825; ${Te(F.likes)} &middot; ${u(F.when)}</figcaption>
      </figure>`).join(`
`),S="",T="";if(n==="grid")S=`  & .reel-grid {
    --nn-feed-cols: ${r};
    display: grid;
    gap: 18px;
    grid-template-columns: repeat(var(--nn-feed-cols), 1fr);
    @container (max-width: 559px) { & { grid-template-columns: 1fr; } }
    @media (max-width: ${q.xs}px) { & { gap: 12px; } }
  }
  & .reel { margin: 0; }`,T=`  <h2 class="band-title">${u(i.heading)}</h2>
  <div class="reel-grid">
${y}
  </div>
${L}`;else if(n==="masonry")S=`  & .reel-grid {
    --nn-feed-cols: ${r};
    column-count: var(--nn-feed-cols);
    column-gap: 18px;
    @container (max-width: 559px) { & { column-count: 1; } }
  }
  & .reel { margin: 0 0 18px; break-inside: avoid; }`,T=`  <h2 class="band-title">${u(i.heading)}</h2>
  <div class="reel-grid">
${y}
  </div>
${L}`;else{S=`  & .car { position: relative; }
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
${p?`  & .car-arrow {
    position: absolute; top: 50%; transform: translateY(-50%); z-index: 2;
    width: 34px; height: 34px; border-radius: 50%; cursor: pointer;
    background: var(--card, #fff); border: 1px solid var(--line, rgba(0,0,0,.12));
    color: var(--ink, inherit); font-size: 18px; line-height: 1;
    display: flex; align-items: center; justify-content: center;
  }
  & .car-prev { left: -12px; }
  & .car-next { right: -12px; }
`:""}  & .reel { margin: 0; }`;let V=p?`  <button class="car-arrow car-prev" type="button" aria-label="Previous reels">\u2039</button>
  <button class="car-arrow car-next" type="button" aria-label="Next reels">\u203A</button>
`:"",O="";if(p||o){let m=[];p&&m.push('document.addEventListener("click",function(e){var b=e.target.closest?e.target.closest(".nn-feed .car-arrow"):null;if(!b)return;var st=b.closest(".nn-feed").querySelector(".car-strip");var t=st?st.querySelector(".reel"):null;if(t)st.scrollBy({left:(b.classList.contains("car-prev")?-1:1)*(t.getBoundingClientRect().width+18),behavior:"smooth"});});'),o&&m.push('setInterval(function(){if(s.matches(":hover")||s.matches(":focus-within"))return;var t=s.querySelector(".reel");if(!t)return;var m=s.scrollWidth-s.clientWidth;if(m<=0)return;var n=s.scrollLeft+t.getBoundingClientRect().width+18;s.scrollTo({left:n>m?0:n,behavior:"smooth"});},4000);'),O=`  <script>(function(){var f=document.currentScript.closest(".nn-feed");var s=f?f.querySelector(".car-strip"):null;if(!s)return;${m.join("")}})();<\/script>
`}return T=`  <h2 class="band-title">${u(i.heading)}</h2>
  <div class="car${o?" car-play":""}">
  <div class="car-strip">
${y}
  </div>
${V}</div>
${L}`,D("feed",`.nn-feed {
${S}
${Pe}
${Ie}
}`)+`
${T}
${O}${A("feed")}`}return D("feed",`.nn-feed {
${S}
${Pe}
${Ie}
}`)+`
${T}
${A("feed")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new h(`citizen "feed" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=x(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<source src="([^"]+)" type="video\/mp4">/g)].map(y=>y[1]??""),i=[...e.matchAll(/<video [^>]*aria-label="([^"]*)">/g)].map(y=>x(y[1]??"")),r=[...e.matchAll(/<blockquote><p>([\s\S]*?)<\/p><\/blockquote>\s*<figcaption>&#9825; ([\d,]+) &middot; ([^<&]+)<\/figcaption>/g)].map(y=>({text:x((y[1]??"").replace(/<br\s*\/?>/g,`
`)),likes:Number((y[2]??"0").replace(/,/g,"")),when:(y[3]??"").trim()})),s=Number(e.match(/--nn-feed-cols:\s*(\d+)/)?.[1]??2),o=e.includes("car-play")?"on":"off",p=e.includes("car-arrow")?"on":"off";return{heading:t,reels:n,reelLabels:i,quotes:r,columns:s,autoplay:o,arrows:p}}};var At=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the booking form."},{name:"note",tier:"recommended",type:"longtext",label:"Intro note",description:"The one-line promise under the title \u2014 what writing in earns the visitor."},{name:"cta",tier:"recommended",type:"text",label:"Button text",description:"The submit button's text \u2014 the words the visitor presses to send the form."},{name:"whatsapp",tier:"recommended",type:"text",label:"WhatsApp digits",description:"The number the WhatsApp link dials \u2014 digits only."},{name:"fieldStyle",tier:"advanced",type:"enum",label:"Field style",options:["boxed","underline"],law:"laws-over-taste",description:"How the fields draw \u2014 a boxed outline the eye can rest on (the default), or the quiet underline for bands that want to disappear."}],je={kind:"contact",name:"Contact Form",category:"Forms",variants:["form"],propSpecs:At,defaults:()=>({heading:"Say hello",note:"Write two lines \u2014 the reply comes the same day.",cta:"Say hello",whatsapp:"919876543210"}),render:(e,t)=>{if(t!==void 0&&t!=="form")throw new h(`citizen "contact": unknown variant "${t}" (known: "form")`);let n=e;return D("contact",`.nn-contact {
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
  <h2 class="band-title">${u(n.heading)}</h2>
    <p>${U(u(n.note))}</p>
    <form class="book-form" novalidate>
      <label class="form-label" for="nn-contact-name">Your name</label>
      <input class="form-field ${n.fieldStyle==="underline"?"is-underline":"is-boxed"}" id="nn-contact-name" name="name" type="text" aria-describedby="nn-contact-error" required>
      <label class="form-label" for="nn-contact-need">What do you need</label>
      <input class="form-field ${n.fieldStyle==="underline"?"is-underline":"is-boxed"}" id="nn-contact-need" name="need" type="text" aria-describedby="nn-contact-error" required>
      <output class="form-error" id="nn-contact-error" role="alert"></output>
      <button class="form-submit" type="submit">${u(n.cta)}</button>
    </form>
    <p class="book-alt">Prefer to write directly? <a href="https://wa.me/${u(n.whatsapp)}">WhatsApp us</a>.</p>
${A("contact")}`},extract:e=>{if(!e.includes('class="book-form"'))throw new h(`citizen "contact" extract: the class="book-form" anchor is missing \u2014 this markup is not this citizen's render`);return{heading:x(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),note:x(J(e.match(/<\/h2>\s*<p>([\s\S]*?)<\/p>/)?.[1]??"")),cta:x(e.match(/<button class="form-submit"[^>]*>([^<]+)<\/button>/)?.[1]??""),whatsapp:e.match(/https:\/\/wa\.me\/(\d+)/)?.[1]??"",fieldStyle:e.match(/class="form-field is-(\w+)"/)?.[1]==="underline"?"underline":void 0}}};var Lt=[{name:"mark",tier:"recommended",type:"text",label:"Footer mark",description:"The closing line of every page \u2014 the studio's name and city, in soft ink."},{name:"phone",tier:"recommended",type:"text",label:"Phone",description:"The number shown at the close, linked to WhatsApp with the same digits."},{name:"igHandle",tier:"advanced",type:"text",label:"Instagram handle",description:"The Instagram profile linked after the phone \u2014 the handle without the @."}],De={kind:"footer",name:"Footer",category:"Footer",variants:["closing"],propSpecs:Lt,defaults:()=>({mark:"The Studio \xB7 The City",phone:"+91 98765 43210",igHandle:"thestudio"}),render:(e,t)=>{if(t!==void 0&&t!=="closing")throw new h(`citizen "footer": unknown variant "${t}" (known: "closing")`);let n=e,i=n.phone.replace(/\D/g,""),r=n.igHandle?` &middot; <a class="foot-ig" href="https://www.instagram.com/${u(n.igHandle)}/">@${u(n.igHandle)}</a>`:"";return`<style>
.nn-footer{container-type:inline-size;display:block;border-top:1px solid var(--line,rgba(0,0,0,.15));padding:34px 20px 52px;color:var(--soft,rgba(0,0,0,.55));font-size:13.5px}
.nn-footer p{margin:0 0 8px}
.nn-footer a{color:inherit}
</style>
<footer class="nn-footer" data-component="footer">
  <p class="foot-mark">${u(n.mark)}</p>
  <p class="foot-links">WhatsApp <a class="foot-tel" href="https://wa.me/${i}">${u(n.phone)}</a>${r}</p>
</footer>`},extract:e=>{if(!e.includes('class="foot-mark"'))throw new h(`citizen "footer" extract: the class="foot-mark" anchor is missing \u2014 this markup is not this citizen's render`);return{mark:x(e.match(/class="foot-mark">([^<]*)<\/p>/)?.[1]??""),phone:x(e.match(/class="foot-tel"[^>]*>([^<]+)<\/a>/)?.[1]??""),igHandle:e.match(/class="foot-ig" href="https:\/\/www\.instagram\.com\/([^"/]+)\/">/)?.[1]??""}}};var se=["free","arch","circle"],Pt=[{name:"src",tier:"recommended",type:"media",label:"Picture",accept:["image/jpeg","image/png","image/webp","image/gif"],description:"The picture: upload from your device (embedded, works everywhere), a site path (assets/studio/\u2026 or instagram/\u2026), or a data URL. No https:// links \u2014 the offline law keeps the page alive on a plane."},{name:"alt",tier:"recommended",type:"text",label:"Alt text",required:!0,description:"What the picture shows, in words \u2014 the honesty law. An unnamed picture does not enter the page; say what a visitor would see."},{name:"shape",tier:"recommended",type:"enum",label:"Shape",options:[...se],description:"The frame the picture wears \u2014 free stands square, arch carries the house's rounded vault, circle rounds it to a coin."},{name:"focal",tier:"advanced",type:"text",label:"Focal point",description:"Where the picture's centre sits when the shape must crop it \u2014 'X% Y%'; '50% 30%' keeps a face high inside the arch."}],Fe={kind:"image",name:"Image",category:"Media",variants:["frame"],propSpecs:Pt,defaults:()=>({src:"",alt:"The picture's name, in one honest line.",shape:"arch",focal:""}),render:(e,t)=>{if(t!==void 0&&t!=="frame")throw new h(`citizen "image": unknown variant "${t}" (known: "frame")`);let n=e,i=se.includes(n.shape)?n.shape:void 0;if(!i)throw new h(`citizen "image": unknown shape "${String(n.shape)}" (known: ${se.join(", ")})`);let r=String(n.alt??""),s=String(n.focal??"").trim(),o=s?` style="object-position: ${u(s)}"`:"",p=String(n.src??"").trim()===""?`  <figure class="pic shape-${i} pic-empty" role="img" aria-label="${u(r)}"></figure>`:`  <figure class="pic shape-${i}">
    <img src="${u(n.src)}" alt="${u(r)}" loading="lazy"${o}>
  </figure>`;return D("image",`.nn-image {
  & .pic { margin: 0; }
  & .pic img, & .pic.pic-empty { width: 100%; display: block; object-fit: cover; }
  & .shape-free img, & .shape-free.pic-empty { aspect-ratio: 4/3; border-radius: 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-arch img, & .shape-arch.pic-empty { aspect-ratio: 3/4; border-radius: 999px 999px 6px 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-circle img, & .shape-circle.pic-empty { aspect-ratio: 1/1; border-radius: 50%; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .pic-empty {
    background: repeating-linear-gradient(45deg, transparent 0 9px, var(--accent-soft, rgba(0,0,0,.05)) 9px 18px);
  }
  @media (max-width: ${q.xs}px) { & .pic { margin-inline: 2px; } }
}`)+`
${p}
${A("image")}`},extract:(e,t)=>{let n=t??"catalog";if(!e.includes('data-component="image"'))throw new h(`citizen "image" extract [${n}]: the data-component="image" anchor is missing \u2014 this markup is not this citizen's render`);let i=e.match(/<figure[^>]*class="pic shape-(free|arch|circle)/)?.[1];if(!i)throw new h(`citizen "image" extract [${n}]: no shape class found \u2014 this markup is not this citizen's render`);let r=e.match(/<img ([^>]*)>/)?.[1]??"",s=(L,S)=>L.match(new RegExp(`${S}="([^"]*)"`))?.[1],o=s(r,"alt")??e.match(/aria-label="([^"]*)"/)?.[1]??"",p=s(r,"src")??"",y=(e.match(/object-position:\s*([^"]+)/)?.[1]??"").trim();return{src:x(p),alt:x(o),shape:i,focal:x(y)}}};var ce=["p","h2","h3","h4"],It=[{name:"text",tier:"recommended",type:"longtext",label:"Text",description:"The paragraph itself \u2014 [label](https://url) makes a link, the DESIGN group sets its type."},{name:"tag",tier:"advanced",type:"enum",label:"Tag",options:[...ce],description:"Which element carries it \u2014 p for prose, h2/h3/h4 for a heading (the page's one h1 stays the hero's)."}],He={kind:"text",name:"Text",category:"Basics",variants:["block"],propSpecs:It,defaults:()=>({text:"Write here \u2014 one honest paragraph.",tag:"p"}),render:(e,t)=>{if(t!==void 0&&t!=="block")throw new h(`citizen "text": unknown variant "${t}" (known: "block")`);let n=e,i=ce.includes(n.tag)?n.tag:"p";return D("text",`& .nn-text-body { margin: 0; }
`)+`
  <div class="nn-text"><${i} class="nn-text-body">${U(u(n.text))}</${i}></div>
${A("text")}`},extract:e=>{let t=e.match(/<div[^>]*class="[^"]*nn-text[^"]*"[^>]*><(p|h2|h3|h4)[^>]*>([\s\S]*?)<\/\1><\/div>/);if(!t)throw new h(`citizen "text" extract: the class="nn-text" anchor is missing \u2014 this markup is not this citizen's render`);return{text:x(J(t[2]??"")),tag:ce.includes(t[1]??"")?t[1]:"p"}}},Nt=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The words on the button."},{name:"href",tier:"recommended",type:"text",label:"Points to",description:"Where it opens \u2014 an anchor (#section) or a path (/page)."}],Ve={kind:"button",name:"Button",category:"Basics",variants:["cta"],propSpecs:Nt,defaults:()=>({label:"Say hello",href:"#contact"}),render:(e,t)=>{if(t!==void 0&&t!=="cta")throw new h(`citizen "button": unknown variant "${t}" (known: "cta")`);let n=e;return D("button",`& .btn { display: inline-block; margin: 0; }
`)+`
  <div class="nn-button"><a class="btn" href="${u(n.href)}">${u(n.label)}</a></div>
${A("button")}`},extract:e=>{let t=e.match(/<div[^>]*class="[^"]*nn-button[^"]*"[^>]*>\s*<a[^>]*class="[^"]*\bbtn\b[^"]*"\s+href="([^"]*)">([^<]*)<\/a>\s*<\/div>/);if(!t)throw new h(`citizen "button" extract: the class="nn-button" anchor is missing \u2014 this markup is not this citizen's render`);return{href:x(t[1]??""),label:x(t[2]??"")}}},We={kind:"box",name:"Box",category:"Basics",variants:["area"],propSpecs:[],defaults:()=>({}),render:(e,t)=>{if(t!==void 0&&t!=="area")throw new h(`citizen "box": unknown variant "${t}" (known: "area")`);return D("box",`& { min-height: 120px; }
`)+A("box")},extract:e=>{if(!/<section[^>]*class="[^"]*\bnn-box\b/.test(e))throw new h(`citizen "box" extract: the class="nn-box" anchor is missing \u2014 this markup is not this citizen's render`);return{}}};var le=e=>[{name:"label",tier:"recommended",type:"text",label:"Label",description:`The ${e}'s label, above the field.`},{name:"placeholder",tier:"recommended",type:"text",label:"Placeholder",description:"The hint inside the empty field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],X=(e,t)=>D("ui-"+e,t),Z=`& .ui-label { display: block; font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); margin-bottom: 8px; }
  & .ui-field { width: 100%; box-sizing: border-box; font: inherit; color: inherit; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; padding: 10px 12px; }
  & .ui-field:focus { outline: none; border-color: var(--accent, currentColor); box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent, currentColor) 18%, transparent); }
  & .ui-help { font-size: .8rem; color: var(--soft, rgba(0,0,0,.5)); margin-top: 6px; }
  & .ui-row { display: flex; align-items: center; gap: 10px; }
  & .ui-row .ui-label { margin: 0; text-transform: none; font-size: .95rem; letter-spacing: 0; }
  & .ui-row .ui-field { width: auto; } /* a checkbox must not stretch across the row */`,jt=[...le("input"),{name:"required",tier:"advanced",type:"enum",label:"Required",options:["off","on"],description:"Marks the field required \u2014 the browser enforces it when a Submit pairs."}],te=(e,t)=>{let n=e.indexOf('class="nn-'+t+'"'),i=e.indexOf("<div",n),r=0,s=i;for(;s<e.length;){let o=e.indexOf("<div",s),p=e.indexOf("</div>",s);if(p===-1)break;if(o!==-1&&o<p){r++,s=o+4;continue}if(r--,s=p+6,r===0)return e.slice(i,p+6)}return e.slice(i)},ne=e=>x((e.match(/<label[^>]*>([\s\S]*?)<\/label>/)??["",""])[1]??""),de=e=>x((e.match(/<div class="ui-help">([\s\S]*?)<\/div>/)??["",""])[1]??""),Me={kind:"ui-input",name:"Text Input",category:"UI Components",variants:["field"],propSpecs:jt,defaults:()=>({label:"Your name",placeholder:"Type here\u2026",help:"",required:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new h(`citizen "ui-input": unknown variant "${t}" (known: "field")`);let n=e;return X("input",Z)+`
  <div class="nn-ui-input">
    <label class="ui-label">${u(n.label)}</label>
    <input class="ui-field" type="text" placeholder="${u(n.placeholder)}"${n.required==="on"?" required":""}>
    ${n.help?`<div class="ui-help">${u(n.help)}</div>`:""}
  </div>
${A("ui-input")}`},extract:e=>{let t=te(e,"ui-input");if(!t)throw new h(`citizen "ui-input" extract: the class="nn-ui-input" anchor is missing \u2014 this markup is not this citizen's render`);return{label:ne(t),placeholder:x((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),required:/\srequired[\s>]/.test(t)?"on":"off",help:de(t)}}},Dt=[...le("dropdown"),{name:"options",tier:"recommended",type:"list",label:"Options",item:{name:"option",tier:"recommended",type:"text",label:"Option",description:"One choice in the dropdown."},description:"The choices, in order."}],Be={kind:"ui-dropdown",name:"Dropdown",category:"UI Components",variants:["select"],propSpecs:Dt,defaults:()=>({label:"What do you need",placeholder:"Choose one\u2026",help:"",options:["Option one","Option two","Option three"]}),render:(e,t)=>{if(t!==void 0&&t!=="select")throw new h(`citizen "ui-dropdown": unknown variant "${t}" (known: "select")`);let n=e,i=(n.options??[]).map(r=>`      <option>${u(r)}</option>`).join(`
`);return X("dropdown",Z)+`
  <div class="nn-ui-dropdown">
    <label class="ui-label">${u(n.label)}</label>
    <select class="ui-field">
      <option disabled selected>${u(n.placeholder)}</option>
${i}
    </select>
    ${n.help?`<div class="ui-help">${u(n.help)}</div>`:""}
  </div>
${A("ui-dropdown")}`},extract:e=>{let t=te(e,"ui-dropdown");if(!t)throw new h(`citizen "ui-dropdown" extract: the class="nn-ui-dropdown" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<option>([\s\S]*?)<\/option>/g)].map(i=>x(i[1]??""));return{label:ne(t),placeholder:x((t.match(/<option disabled selected>([\s\S]*?)<\/option>/)??["",""])[1]??""),options:n,help:de(t)}}},Ft=[...le("slider"),{name:"min",tier:"recommended",type:"number",label:"Min",range:[0,1e3]},{name:"max",tier:"recommended",type:"number",label:"Max",range:[1,1e3]},{name:"value",tier:"recommended",type:"number",label:"Start at",range:[0,1e3]}],_e={kind:"ui-slider",name:"Slider",category:"UI Components",variants:["range"],propSpecs:Ft,defaults:()=>({label:"Budget",placeholder:"",help:"",min:0,max:100,value:40}),render:(e,t)=>{if(t!==void 0&&t!=="range")throw new h(`citizen "ui-slider": unknown variant "${t}" (known: "range")`);let n=e;return X("slider",Z)+`
  <div class="nn-ui-slider">
    <label class="ui-label">${u(n.label)}</label>
    <input class="ui-field" type="range" min="${n.min??0}" max="${n.max??100}" value="${n.value??0}">
    ${n.help?`<div class="ui-help">${u(n.help)}</div>`:""}
  </div>
${A("ui-slider")}`},extract:e=>{let t=te(e,"ui-slider");if(!t)throw new h(`citizen "ui-slider" extract: the class="nn-ui-slider" anchor is missing \u2014 this markup is not this citizen's render`);let n=i=>Number((t.match(new RegExp(i+'="([\\d.-]+)"'))??["","0"])[1]??0);return{label:ne(t),min:n("min"),max:n("max"),value:n("value"),help:de(t)}}},Ht=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The toggle's label, beside the switch."},{name:"on",tier:"recommended",type:"enum",label:"Starts",options:["off","on"],description:"Whether the switch starts on."}],qe={kind:"ui-toggle",name:"Toggle",category:"UI Components",variants:["switch"],propSpecs:Ht,defaults:()=>({label:"Email me updates",on:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="switch")throw new h(`citizen "ui-toggle": unknown variant "${t}" (known: "switch")`);let n=e,i=n.on==="on";return X("toggle",Z+`& .ui-switch { appearance: none; width: 44px; height: 24px; border-radius: 999px; background: var(--line, rgba(0,0,0,.2)); position: relative; cursor: pointer; transition: background .2s; }
  & .ui-switch:checked { background: var(--accent, currentColor); }
  & .ui-switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: left .2s; }
  & .ui-switch:checked::after { left: 23px; }
`)+`
  <div class="nn-ui-toggle">
    <div class="ui-row">
      <input class="ui-switch" type="checkbox"${i?" checked":""}>
      <label class="ui-label">${u(n.label)}</label>
    </div>
  </div>
${A("ui-toggle")}`},extract:e=>{let t=te(e,"ui-toggle");if(!t)throw new h(`citizen "ui-toggle" extract: the class="nn-ui-toggle" anchor is missing \u2014 this markup is not this citizen's render`);return{label:ne(t),on:/\schecked[\s>]/.test(t)?"on":"off"}}},Vt=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The checkbox's label, beside it."},{name:"checked",tier:"advanced",type:"enum",label:"Starts",options:["off","on"],description:"Whether it starts checked."}],Ue={kind:"ui-check",name:"Checkbox",category:"UI Components",variants:["check"],propSpecs:Vt,defaults:()=>({label:"I agree to the terms",checked:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="check")throw new h(`citizen "ui-check": unknown variant "${t}" (known: "check")`);let n=e;return X("check",Z)+`
  <div class="nn-ui-check">
    <div class="ui-row">
      <input class="ui-field" type="checkbox"${n.checked==="on"?" checked":""}>
      <label class="ui-label">${u(n.label)}</label>
    </div>
  </div>
${A("ui-check")}`},extract:e=>{let t=te(e,"ui-check");if(!t)throw new h(`citizen "ui-check" extract: the class="nn-ui-check" anchor is missing \u2014 this markup is not this citizen's render`);return{label:ne(t),checked:/\schecked[\s>]/.test(t)?"on":"off"}}},Wt=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The rating's label, above the stars."},{name:"max",tier:"recommended",type:"number",label:"Stars",range:[3,10],description:"How many stars the rating shows."},{name:"value",tier:"advanced",type:"number",label:"Filled",range:[0,10],description:"How many start filled."}],Ge={kind:"ui-rating",name:"Rating",category:"UI Components",variants:["stars"],propSpecs:Wt,defaults:()=>({label:"Rate the work",max:5,value:0}),render:(e,t)=>{if(t!==void 0&&t!=="stars")throw new h(`citizen "ui-rating": unknown variant "${t}" (known: "stars")`);let n=e,i=Math.max(3,Math.min(10,n.max??5)),r=Math.max(0,Math.min(i,n.value??0)),s="";for(let o=1;o<=i;o++)s+=`<span class="ui-star${o<=r?" filled":""}">\u2605</span>`;return X("rating",Z+`& .ui-stars { font-size: 22px; letter-spacing: 4px; color: var(--line, rgba(0,0,0,.2)); }
  & .ui-star.filled { color: var(--accent, currentColor); }
`)+`
  <div class="nn-ui-rating">
    <label class="ui-label">${u(n.label)}</label>
    <div class="ui-stars">${s}</div>
  </div>
${A("ui-rating")}`},extract:e=>{let t=e.indexOf("<label",e.indexOf('class="nn-ui-rating"')),n=x((e.slice(t,e.indexOf("</label>",t)).match(/>([\s\S]*)$/)??["",""])[1]??""),i=e.indexOf('class="ui-stars"',t),r=e.slice(e.indexOf(">",i)+1,e.indexOf("</div>",i));if(!r)throw new h(`citizen "ui-rating" extract: the class="nn-ui-rating" anchor is missing \u2014 this markup is not this citizen's render`);let s=(r.match(/ui-star/g)??[]).length,o=(r.match(/ui-star filled/g)??[]).length;return{label:n,max:s,value:o}}};var Mt=[{name:"stats",tier:"recommended",type:"list",label:"Cards (unbound)",item:{name:"item",tier:"recommended",type:"text",label:"Card",description:"One card's raw data \u2014 the keys the card renders."},description:"The cards when the repeater is NOT bound to a collection."},{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the cards."},{name:"titleField",tier:"recommended",type:"text",label:"Title field",description:"The collection's field the card titles come from."},{name:"textField",tier:"recommended",type:"text",label:"Text field",description:"The collection's field the card texts come from."},{name:"columns",tier:"advanced",type:"enum",label:"Columns",options:["two","three","four"],description:"How many cards a row carries."}],Je={kind:"repeater",name:"Repeater",category:"CMS",variants:["cards"],propSpecs:Mt,defaults:()=>({heading:"What we offer",titleField:"title",textField:"text",columns:"three"}),render:(e,t)=>{if(t!==void 0&&t!=="cards")throw new h(`citizen "repeater": unknown variant "${t}" (known: "cards")`);let n=e,i=n.columns==="two"?2:n.columns==="four"?4:3,s=(n.stats??[]).map(o=>{let p=o[n.titleField??"title"]??"",y=o[n.textField??"text"]??"";return`      <div class="rp-card">
        <div class="rp-title">${u(p)}</div>
        <div class="rp-text">${U(u(y))}</div>
      </div>`}).join(`
`);return D("repeater",`& .rp-grid { display: grid; grid-template-columns: repeat(${i}, 1fr); gap: 20px; max-width: 960px; margin-top: 24px; }
  & .rp-card { background: color-mix(in srgb, var(--paper, #fff) 55%, transparent); border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 10px; padding: 18px 20px; }
  & .rp-title { font-family: var(--display, Georgia, serif); font-size: 1.05rem; margin-bottom: 8px; }
  & .rp-text { font-size: .95rem; color: var(--soft, rgba(0,0,0,.6)); line-height: 1.6; }
  @media (max-width: 768px) { & .rp-grid { grid-template-columns: 1fr; } }
`)+`
  <h2 class="band-title">${u(n.heading)}</h2>
    <div class="rp-grid">
${s}
    </div>
${A("repeater")}`},extract:e=>{if(!e.includes('class="nn-repeater"')&&!e.includes("rp-grid"))throw new h(`citizen "repeater" extract: the class="nn-repeater" anchor is missing \u2014 this markup is not this citizen's render`);let t=x((e.match(/<h2 class="band-title">([^<]*)<\/h2>/)??["",""])[1]??""),n=(e.match(/repeat\((\d)/)??[])[1];return{heading:t,columns:n==="2"?"two":n==="4"?"four":"three"}}};var Ye=new Map([ke,Ee,Oe,Ae,Le,Ne,je,De,Fe,He,Ve,We,Me,Be,_e,qe,Ue,Ge,Je].map(e=>[e.kind,e]));function Ke(e){let t=Ye.get(e);if(!t)throw new Error(`catalog: no citizen named "${e}" \u2014 the known kinds are: ${Bt().join(", ")}`);return t}function Bt(){return[...Ye.keys()]}var Q={beauty:{label:"Beauty & Bridal",light:{paper:"#faf6f1",ink:"#2b2420",soft:"#6f6259",accent:"#9c5a4c","accent-soft":"rgba(156,90,76,.14)",line:"rgba(43,36,32,.16)",card:"#fffdf9"},dark:{paper:"#191412",ink:"#ede4da",soft:"#a89a8e",accent:"#d29486","accent-soft":"rgba(210,148,134,.13)",line:"rgba(237,228,218,.18)",card:"#221b18"}},interiors:{label:"Interiors & Spaces",light:{paper:"#f4f1ea",ink:"#3b3126",soft:"#857b6e",accent:"#a98d5f","accent-soft":"rgba(169,141,95,.15)",line:"rgba(59,49,38,.18)",card:"#fffdf6"},dark:{paper:"#1c1915",ink:"#e4dcc8",soft:"#a39a8a",accent:"#c9ae7c","accent-soft":"rgba(201,174,124,.14)",line:"rgba(228,220,200,.2)",card:"#262119"}},wellness:{label:"Nutrition & Mind",light:{paper:"#f5f7f2",ink:"#26332b",soft:"#66756c",accent:"#4f7a5e","accent-soft":"rgba(79,122,94,.14)",line:"rgba(38,51,43,.17)",card:"#fdfefb"},dark:{paper:"#151b17",ink:"#e2e8df",soft:"#93a298",accent:"#8fb99e","accent-soft":"rgba(143,185,158,.13)",line:"rgba(226,232,223,.19)",card:"#1c2420"}},coaching:{label:"Coaching & Movement",light:{paper:"#faf7f0",ink:"#23211c",soft:"#6e6a60",accent:"#a07d22","accent-soft":"rgba(160,125,34,.15)",line:"rgba(35,33,28,.16)",card:"#fffdf7"},dark:{paper:"#181613",ink:"#ece7da",soft:"#a29b8c",accent:"#d3ac4e","accent-soft":"rgba(211,172,78,.14)",line:"rgba(236,231,218,.19)",card:"#201d18"}},bakes:{label:"Bakes & Cakes",light:{paper:"#fbf6ec",ink:"#35281e",soft:"#77664f",accent:"#b4763b","accent-soft":"rgba(180,118,59,.15)",line:"rgba(53,40,30,.17)",card:"#fffdf6"},dark:{paper:"#1a1410",ink:"#f0e6d6",soft:"#a8977f",accent:"#d19a5e","accent-soft":"rgba(209,154,94,.14)",line:"rgba(240,230,214,.19)",card:"#241b14"}},estates:{label:"Real Estate",light:{paper:"#f7f6f3",ink:"#262b31",soft:"#68707a",accent:"#8c7a54","accent-soft":"rgba(140,122,84,.15)",line:"rgba(38,43,49,.16)",card:"#fefdfb"},dark:{paper:"#16191c",ink:"#e5e7e4",soft:"#98a1a8",accent:"#c0aa78","accent-soft":"rgba(192,170,120,.14)",line:"rgba(229,231,228,.19)",card:"#1d2125"}},atelier:{label:"Fashion & Atelier",light:{paper:"#fbfaf8",ink:"#1e1c1a",soft:"#6c6862",accent:"#7a3b3b","accent-soft":"rgba(122,59,59,.13)",line:"rgba(30,28,26,.15)",card:"#ffffff"},dark:{paper:"#171514",ink:"#ece8e2",soft:"#a29c93",accent:"#c07a6f","accent-soft":"rgba(192,122,111,.13)",line:"rgba(236,232,226,.18)",card:"#201d1b"}},education:{label:"Tutors & Learning",light:{paper:"#f8f7f2",ink:"#2a2d33",soft:"#6a6f78",accent:"#46617a","accent-soft":"rgba(70,97,122,.14)",line:"rgba(42,45,51,.16)",card:"#fefdfb"},dark:{paper:"#16181b",ink:"#e4e6ea",soft:"#99a0ab",accent:"#8ba6c0","accent-soft":"rgba(139,166,192,.14)",line:"rgba(228,230,234,.19)",card:"#1d2024"}},pets:{label:"Pets & Care",light:{paper:"#f7f5ef",ink:"#2e2a22",soft:"#6f6a5c",accent:"#5a6b3f","accent-soft":"rgba(90,107,63,.14)",line:"rgba(46,42,34,.16)",card:"#fefcf7"},dark:{paper:"#171612",ink:"#eae6da",soft:"#a19a88",accent:"#a9ba80","accent-soft":"rgba(169,186,128,.13)",line:"rgba(234,230,218,.18)",card:"#201e18"}}};var oe=["header","sidebar-left","main","sidebar-right","footer"],fe=e=>e.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),Xe=Q,pe=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),Ze={single:"minmax(0, 1fr)","with-left-sidebar":"minmax(0, 280px) minmax(0, 1fr)","with-right-sidebar":"minmax(0, 1fr) minmax(0, 280px)","both-sidebars":"minmax(0, 240px) minmax(0, 1fr) minmax(0, 240px)"};function Qe(e){return e==="header"?"header":e==="main"?"main":e==="sidebar-left"||e==="sidebar-right"?"aside":"div"}function _t(e,t,n){let i=new Map;return(e??[]).map(r=>{if(r.hidden)return null;let s=t(r.kind),o=r.variant??s.variants[0]??"",p=(i.get(r.kind)??0)+1;i.set(r.kind,p);let y=r.label===void 0?"":` label="${encodeURIComponent(r.label)}"`,L=r.size?.w===void 0?"":` w="${r.size.w}"`,S=r.size?.h===void 0?"":` h="${r.size.h}"`,T=r.style===void 0?"":` style="${encodeURIComponent(JSON.stringify(r.style))}"`,F=r.pos===void 0?"":` pos="${encodeURIComponent(JSON.stringify(r.pos))}"`,V=r.bp===void 0?"":` bp="${encodeURIComponent(JSON.stringify(r.bp))}"`,O=r.bind===void 0||Object.keys(r.bind).length===0?"":` bind="${encodeURIComponent(JSON.stringify(r.bind))}"`,m=[];if(r.size?.w!==void 0&&m.push(`width:${r.size.w}px`,"margin-inline:auto"),r.size?.h!==void 0&&m.push(`height:${r.size.h}px`),r.pos?m.push(r.style?.absolutized?"position:absolute":"position:relative",`left:${r.pos.x}px`,`top:${r.pos.y}px`):r.style?.absolutized&&m.push("position:absolute","left:0px","top:0px"),r.style?.align&&m.push(`text-align:${r.style.align}`),r.style?.width!==void 0?m.push(`max-width:${r.style.width}px`,"margin-inline:auto"):r.style?.stretch&&m.push("max-width:100%","margin-inline:auto"),r.style?.padSides){let l=r.style.padSides;m.push(`padding:${l.t??0}px ${l.r??0}px ${l.b??0}px ${l.l??0}px`)}else r.style?.pad!==void 0&&m.push(`padding:${r.style.pad}px`);r.style?.dock==="left"&&(r.style.width!==void 0||r.style.stretch)?m.push("margin-left:0","margin-right:auto"):r.style?.dock==="right"&&(r.style.width!==void 0||r.style.stretch)?m.push("margin-left:auto","margin-right:0"):r.style?.dock==="center"&&(r.style.width!==void 0||r.style.stretch)&&m.push("margin-inline:auto"),r.style?.fontSize!==void 0&&m.push(`font-size:${r.style.fontSize}px`),r.style?.fontWeight!==void 0&&m.push(`font-weight:${r.style.fontWeight}`),r.style?.textColor&&m.push(`color:${r.style.textColor}`),r.style?.bg&&m.push(`background:${r.style.bg}`),r.style?.fontFamily&&m.push(`font-family:${r.style.fontFamily}`),r.style?.borderWidth&&m.push(`border:${r.style.borderWidth}px solid ${r.style.borderColor??"currentColor"}`),r.style?.radius!==void 0&&m.push(`border-radius:${r.style.radius}px`),r.style?.shadowBlur&&m.push(`box-shadow:0 2px ${r.style.shadowBlur}px rgba(0,0,0,.16)`),r.style?.opacity!==void 0&&m.push(`opacity:${r.style.opacity/100}`),r.style?.z!==void 0&&m.push(`z-index:${r.style.z}`),r.style?.margin!==void 0&&m.push(`margin-bottom:${r.style.margin}px`);let P=m.length?` style="${m.join(";")}"`:"",W=r.style?.fx?.entrance?` nn-fx-${r.style.fx.entrance}`:"",k=r.style?.fx?.reveal?" data-nn-reveal":"",M=r.props;if(r.bind&&n){let l={...r.props};for(let[d,w]of Object.entries(r.bind)){let g=n.find(C=>C.name===w);g&&(l[d]=g.records.map(C=>{let R={};for(let[H,I]of Object.entries(C))R[H]=String(I??"");return R}))}M=l}let z=s.render(M,o),f=r.style?.ts?fe(String(r.style.ts)):null,b=P||f||W||k?z.replace(/(<(?:section|div|header|footer|nav|article|main|figure|aside|blockquote|p|h[1-6]|dl|ul|ol)\b)([^>]*)/,(l,d,w)=>{let g=w;if(f){let C=g.match(/\s*class="([^"]*)"/);C?g=g.replace(C[0],` class="${C[1]} nn-ts-${f}"`):g=` class="nn-ts-${f}"`+g}if(W){let C=g.match(/\s*class="([^"]*)"/);C?g=g.replace(C[0],` class="${C[1]}${W}"`):g=` class="${W.trim()}"`+g}return d+(P??"")+g+k}):z,$=[],a=l=>{let d=[];return l&&(l.align&&d.push(`text-align:${l.align}`),l.width!==void 0&&d.push(`max-width:${l.width}px`,"margin-inline:auto"),l.pad!==void 0&&d.push(`padding:${l.pad}px`),l.fontSize!==void 0&&d.push(`font-size:${l.fontSize}px`),l.fontWeight!==void 0&&d.push(`font-weight:${l.fontWeight}`),l.textColor&&d.push(`color:${l.textColor}`),l.bg&&d.push(`background:${l.bg}`),l.fontFamily&&d.push(`font-family:${l.fontFamily}`),l.borderWidth&&d.push(`border:${l.borderWidth}px solid ${l.borderColor??"currentColor"}`),l.radius!==void 0&&d.push(`border-radius:${l.radius}px`),l.shadowBlur&&d.push(`box-shadow:0 2px ${l.shadowBlur}px rgba(0,0,0,.16)`),l.opacity!==void 0&&d.push(`opacity:${l.opacity/100}`),l.z!==void 0&&d.push(`z-index:${l.z}`),l.margin!==void 0&&d.push(`margin-bottom:${l.margin}px`),l.size?.w!==void 0&&d.push(`width:${l.size.w}px`,"margin-inline:auto"),l.size?.h!==void 0&&d.push(`height:${l.size.h}px`),l.pos&&d.push("position:relative",`left:${l.pos.x??0}px`,`top:${l.pos.y??0}px`)),d},c=(l,d)=>{let w=a(l);return w.length?`@media (max-width:${d}px){#${r.kind}-${p}{${w.join(";")}}}`:""};r.bp?.tablet&&$.push(c(r.bp.tablet,768)),r.bp?.mobile&&$.push(c(r.bp.mobile,390));let v=$.length?`<style>${$.join("")}</style>`:"";return`<!--nn-section:${r.kind}:${o}:id="${r.kind}-${p}"${y}${L}${S}${T}${F}${V}${O}-->
${v}${b}
<!--/nn-section-->`}).filter(r=>r!==null).join(`
`)}function et(e,t){let n=e.theme??"beauty",i=Xe[n]??Xe.beauty,r=a=>Object.entries(a).map(([c,v])=>`--${c}:${v}`).join(";"),s=e.palette?Object.entries(e.palette).filter(([a,c])=>a in i.light&&c!==i.light[a]).map(([a,c])=>`--${a}:${c}`):[],o=e.design,p=o?.swatches?.length?o.swatches.map(a=>`--sw-${fe(a.name)}:${a.color}`).join(";"):"",y=Object.values(e.slots).flat(),L=new Set(y.map(a=>a.style?.fx?.entrance).filter(a=>!!a)),S=y.some(a=>a.style?.fx?.reveal),T={rise:"@keyframes nn-rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}",fade:"@keyframes nn-fade{from{opacity:0}to{opacity:1}}",zoom:"@keyframes nn-zoom{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}"},F=[...L].map(a=>`[class*=nn-fx-${a}]{animation:nn-${a} .7s ease-out both}`).join(""),V=L.size||S?`<style data-nn-fx>@media (prefers-reduced-motion: no-preference){${[...L].map(a=>T[a]??"").join("")}${F}}${S?"[data-nn-reveal]{will-change:opacity,transform}":""}</style>`:"",O=S?'<script data-nn-fx>(function(){var els=[].slice.call(document.querySelectorAll("[data-nn-reveal]"));if(!els.length)return;if(!("IntersectionObserver" in window))return;var hidden="nn-reveal-hidden";var css=document.createElement("style");css.textContent="."+hidden+"{opacity:0;transform:translateY(24px)}."+hidden+"[class*=nn-fx-]{animation:none}";document.head.appendChild(css);els.forEach(function(el){el.classList.add(hidden)});var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.remove(hidden);io.unobserve(en.target)}})},{threshold:.18});els.forEach(function(el){io.observe(el)})})();<\/script>':"",m=o?.textStyles?.length?"<style data-nn-ts>"+o.textStyles.map(a=>{let c=[];return a.fontFamily&&c.push(`font-family:${a.fontFamily}`),a.fontSize!==void 0&&c.push(`font-size:${a.fontSize}px`),a.fontWeight!==void 0&&c.push(`font-weight:${a.fontWeight}`),a.textColor&&c.push(`color:${a.textColor}`),a.lineHeight!==void 0&&c.push(`line-height:${a.lineHeight}`),c.length?`.nn-ts-${fe(a.name)}{${c.join(";")}}`:""}).filter(Boolean).join("")+"</style>":"",P=Object.entries(q).map(([a,c],v)=>`@media (max-width:${c}px){.nn-page{--nn-pad:${18-v*2}px}}`).join(`
`),W=Ze[e.layout]??Ze.single,k=a=>{let c=_t(e.slots[a],t,e.collections);return c?`<!--nn-slot:${a}-->
<${Qe(a)} class="nn-slot" data-slot="${a}">
${c}
</${Qe(a)}>
<!--/nn-slot:${a}-->`:""},M=a=>(e.slots[a]?.length??0)>0,z=k("header"),f=[];M("sidebar-left")&&f.push(k("sidebar-left")),f.push(k("main")),M("sidebar-right")&&f.push(k("sidebar-right"));let b=e.layout==="single"?f.join(`
`):`<div class="nn-shell">
${f.join(`
`)}
</div>`,$=k("footer");return`<!DOCTYPE html>
<html lang="en" data-theme-domain="${pe(n)}" data-layout="${e.layout}"${o&&(o.textStyles?.length||o.swatches?.length)?` data-design="${encodeURIComponent(JSON.stringify(o))}"`:""}${e.collections?.length?` data-collections="${encodeURIComponent(JSON.stringify(e.collections))}"`:""}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${pe(e.title)}</title>
${e.custom?.head?`<!--nn-head-->
${e.custom.head}
<!--/nn-head-->`:""}
${e.description?`<meta name="description" content="${pe(e.description)}">
`:""}<meta name="theme-color" content="${i.light.paper}">
<style>
@layer nn-page {
  :root {
    color-scheme: light;
    ${r(i.light)}${s.length?";"+s.join(";"):""}${p?";"+p:""}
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
  .nn-slot { min-width: 0; position: relative; } /* ISSUE-38: the containing block for the absolutized */
  @media (max-width: ${q.sm}px) {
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
    @media (max-width: ${q.xs}px) { section.hero { grid-template-columns: 1fr; } }
  }
  ${P}
  ${V}
}
</style>
</head>
<body>
<div class="nn-page">
${z}
${b}
${$}
</div>
${m}${O}${e.custom?.body?`
<!--nn-body-->
${e.custom.body}
<!--/nn-body-->`:""}
</body>
</html>
`}var Y=class extends Error{constructor(t){super(t),this.name="ParseError"}};function qt(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function j(e,t){if(!qt(e))throw new Y(`${t}: expected an object, got ${ue(e)}`);return e}function ue(e){return e===null?"null":Array.isArray(e)?"an array":typeof e}function E(e,t,n={}){if(typeof e!="string")throw new Y(`${t}: expected a string, got ${ue(e)}`);if(n.max!==void 0&&e.length>n.max)throw new Y(`${t}: longer than ${n.max} characters`);if(n.pattern!==void 0&&!n.pattern.test(e))throw new Y(`${t}: malformed`);return e}function K(e,t){if(!Array.isArray(e))throw new Y(`${t}: expected an array, got ${ue(e)}`);return e}function me(e,t,n={}){return E(e[t],t,n)}function he(e,t,n={}){return e[t]===void 0?void 0:E(e[t],t,n)}var tt=["single","with-left-sidebar","with-right-sidebar","both-sidebars"];function Ut(e){let t=j(e,"slots");for(let i of Object.keys(t))if(!oe.some(r=>r===i))throw new TypeError(`slots.${i}: unknown slot id (expected one of ${oe.join(" | ")})`);let n={};for(let i of oe){let r=t[i];r!==void 0&&(n[i]=K(r,`slots.${i}`).map((s,o)=>{let p=j(s,`slots.${i}[${o}]`),y=E(p.kind,`slots.${i}[${o}].kind`,{max:60}),L=p.variant===void 0?void 0:E(p.variant,`slots.${i}[${o}].variant`,{max:40}),S=j(p.props,`slots.${i}[${o}].props`),T={kind:y,props:S};L!==void 0&&(T.variant=L);let F=p.id===void 0?void 0:E(p.id,`slots.${i}[${o}].id`,{max:60});F!==void 0&&(T.id=F);let V=p.label===void 0?void 0:E(p.label,`slots.${i}[${o}].label`,{max:200});V!==void 0&&(T.label=V);let O=p.hidden;if(O!==void 0){if(O!==!0)throw new TypeError(`slots.${i}[${o}].hidden: expected true when present`);T.hidden=!0}let m=p.locked;if(m!==void 0){if(m!==!0)throw new TypeError(`slots.${i}[${o}].locked: expected true when present`);T.locked=!0}let P=p.size;if(P!==void 0){let f=j(P,`slots.${i}[${o}].size`),b={};for(let $ of["w","h"]){let a=f[$];if(a!==void 0){if(typeof a!="number"||!Number.isFinite(a)||a<120||a>5e3)throw new TypeError(`slots.${i}[${o}].size.${$}: expected 120-5000`);b[$]=a}}Object.keys(b).length&&(T.size=b)}let W=p.pos;if(W!==void 0){let f=j(W,`slots.${i}[${o}].pos`),b=f.x,$=f.y,a=c=>typeof c=="number"&&Number.isFinite(c)&&Math.abs(c)<=4e3;if(!a(b)||!a($))throw new TypeError(`slots.${i}[${o}].pos: expected x/y within \xB14000`);T.pos={x:b,y:$}}let k=p.style;if(k!==void 0){let f=j(k,`slots.${i}[${o}].style`),b={},$=["left","center","right"];if(f.align!==void 0){let d=E(f.align,`slots.${i}[${o}].style.align`,{max:6});if(!$.includes(d))throw new TypeError(`slots.${i}[${o}].style.align: expected left|center|right`);b.align=d}if(f.ts!==void 0&&(b.ts=E(f.ts,`slots.${i}[${o}].style.ts`,{max:60})),f.dock!==void 0){let d=E(f.dock,`slots.${i}[${o}].style.dock`,{max:6});if(!["left","center","right"].includes(d))throw new TypeError(`slots.${i}[${o}].style.dock: expected left|center|right`);b.dock=d}if(f.stretch!==void 0){if(f.stretch!==!0)throw new TypeError(`slots.${i}[${o}].style.stretch: expected true when present`);b.stretch=!0}if(f.absolutized!==void 0){if(f.absolutized!==!0)throw new TypeError(`slots.${i}[${o}].style.absolutized: expected true when present`);b.absolutized=!0}if(f.fx!==void 0){let d=j(f.fx,`slots.${i}[${o}].style.fx`),w={};if(d.entrance!==void 0){let g=E(d.entrance,`slots.${i}[${o}].style.fx.entrance`,{max:6});if(!["rise","fade","zoom"].includes(g))throw new TypeError(`slots.${i}[${o}].style.fx.entrance: expected rise|fade|zoom`);w.entrance=g}if(d.reveal!==void 0){if(d.reveal!==!0)throw new TypeError(`slots.${i}[${o}].style.fx.reveal: expected true when present`);w.reveal=!0}Object.keys(w).length&&(b.fx=w)}if(f.padSides!==void 0){let d=j(f.padSides,`slots.${i}[${o}].style.padSides`),w={};for(let g of["t","r","b","l"]){let C=d[g];if(C!==void 0){if(typeof C!="number"||!Number.isFinite(C)||C<0||C>400)throw new TypeError(`slots.${i}[${o}].style.padSides.${g}: expected 0-400`);w[g]=C}}Object.keys(w).length&&(b.padSides=w)}for(let[d,w]of[["width",2e3],["pad",400],["fontSize",200],["fontWeight",900]]){let g=f[d];if(g!==void 0){if(typeof g!="number"||!Number.isFinite(g)||g<=0||g>w)throw new TypeError(`slots.${i}[${o}].style.${d}: expected a sane positive number`);b[d]=g}}for(let d of["textColor","bg","borderColor"]){let w=f[d];if(w!==void 0){let g=E(w,`slots.${i}[${o}].style.${d}`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$|^var\(--[a-z0-9-]+\)$/.test(g))throw new TypeError(`slots.${i}[${o}].style.${d}: expected a color, a role var, or a swatch var`);b[d]=g}}let a=f.z;if(a!==void 0){if(typeof a!="number"||!Number.isInteger(a)||a<0||a>999)throw new TypeError(`slots.${i}[${o}].style.z: expected an integer 0-999`);b.z=a}let c=f.margin;if(c!==void 0){if(typeof c!="number"||!Number.isFinite(c)||c<0||c>400)throw new TypeError(`slots.${i}[${o}].style.margin: expected 0-400`);b.margin=c}for(let[d,w]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let g=f[d];if(g!==void 0){if(typeof g!="number"||!Number.isFinite(g)||g<0||g>w)throw new TypeError(`slots.${i}[${o}].style.${d}: expected a sane number`);b[d]=g}}let v=f.opacity;if(v!==void 0){if(typeof v!="number"||!Number.isFinite(v)||v<0||v>100)throw new TypeError(`slots.${i}[${o}].style.opacity: expected 0-100`);b.opacity=v}let l=f.fontFamily;if(l!==void 0){let d=E(l,`slots.${i}[${o}].style.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(d))throw new TypeError(`slots.${i}[${o}].style.fontFamily: expected a font family list`);b.fontFamily=d}Object.keys(b).length&&(T.style=b)}let M=p.bp;if(M!==void 0){let f=j(M,`slots.${i}[${o}].bp`),b={},$=(a,c)=>{let v={},l=["left","center","right"];if(a.align!==void 0){let R=E(a.align,`${c}.align`,{max:6});if(!l.includes(R))throw new TypeError(`${c}.align: expected left|center|right`);v.align=R}for(let[R,H]of[["width",2e3],["pad",400],["fontSize",200],["fontWeight",900]]){let I=a[R];if(I!==void 0){if(typeof I!="number"||!Number.isFinite(I)||I<=0||I>H)throw new TypeError(`${c}.${R}: expected a sane positive number`);v[R]=I}}for(let R of["textColor","bg","borderColor"]){let H=a[R];if(H!==void 0){let I=E(H,`${c}.${R}`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(I))throw new TypeError(`${c}.${R}: expected a color`);v[R]=I}}let d=a.z;if(d!==void 0){if(typeof d!="number"||!Number.isInteger(d)||d<0||d>999)throw new TypeError(`${c}.z: expected an integer 0-999`);v.z=d}let w=a.margin;if(w!==void 0){if(typeof w!="number"||!Number.isFinite(w)||w<0||w>400)throw new TypeError(`${c}.margin: expected 0-400`);v.margin=w}for(let[R,H]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let I=a[R];if(I!==void 0){if(typeof I!="number"||!Number.isFinite(I)||I<0||I>H)throw new TypeError(`${c}.${R}: expected a sane number`);v[R]=I}}let g=a.opacity;if(g!==void 0){if(typeof g!="number"||!Number.isFinite(g)||g<0||g>100)throw new TypeError(`${c}.opacity: expected 0-100`);v.opacity=g}let C=a.fontFamily;if(C!==void 0){let R=E(C,`${c}.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(R))throw new TypeError(`${c}.fontFamily: expected a font family list`);v.fontFamily=R}return Object.keys(v).length?v:{}};for(let a of["tablet","mobile"]){let c=f[a];if(c===void 0)continue;let v=j(c,`slots.${i}[${o}].bp.${a}`),l=$(v,`slots.${i}[${o}].bp.${a}`),d=v.size;if(d!==void 0){let g=j(d,`slots.${i}[${o}].bp.${a}.size`),C={};for(let R of["w","h"]){let H=g[R];if(H!==void 0){if(typeof H!="number"||!Number.isFinite(H)||H<120||H>5e3)throw new TypeError(`slots.${i}[${o}].bp.${a}.size.${R}: expected 120-5000`);C[R]=H}}Object.keys(C).length&&(l.size=C)}let w=v.pos;if(w!==void 0){let g=j(w,`slots.${i}[${o}].bp.${a}.pos`),C=g.x,R=g.y,H=I=>typeof I=="number"&&Number.isFinite(I)&&Math.abs(I)<=4e3;if(!H(C)||!H(R))throw new TypeError(`slots.${i}[${o}].bp.${a}.pos: expected x/y within \xB14000`);l.pos={x:C,y:R}}Object.keys(l).length&&(b[a]=l)}Object.keys(b).length&&(T.bp=b)}let z=p.bind;if(z!==void 0){let f=j(z,`slots.${i}[${o}].bind`),b={};for(let[$,a]of Object.entries(f))b[E($,`slots.${i}[${o}].bind key`,{max:60})]=E(a,`slots.${i}[${o}].bind.${$}`,{max:60});Object.keys(b).length&&(T.bind=b)}return T}))}return n}function nt(e){try{let t=j(e,"page"),n=me(t,"title",{max:200}),i=he(t,"theme",{max:40});if(i!==void 0&&!Object.keys(Q).includes(i))throw new TypeError(`theme: "${i}" is not a known world`);let r=me(t,"layout",{max:20}),s=tt.find(O=>O===r);if(!s)throw new TypeError(`layout: "${r}" is not a known layout (expected one of ${tt.join(" | ")})`);let o=he(t,"description",{max:400}),p;if(t.palette!==void 0&&t.palette!==null){let O=j(t.palette,"palette");p={};for(let[m,P]of Object.entries(O)){if(typeof P!="string")throw new TypeError(`palette.${m}: expected a string, got ${typeof P}`);p[m]=P}}let y,L=t.collections;if(L!=null){let O=K(L,"collections"),m=new Set,P=O.map((W,k)=>{let M=j(W,`collections[${k}]`),z=E(M.name,`collections[${k}].name`,{max:60}),f=z.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(!f)throw new TypeError(`collections[${k}].name: expected a name with letters or digits`);if(m.has(f))throw new TypeError(`collections[${k}].name: "${z}" collides with another collection`);m.add(f);let b=K(M.fields??[],`collections[${k}].fields`).map((a,c)=>E(a,`collections[${k}].fields[${c}]`,{max:30}));if(b.length===0||b.length>12)throw new TypeError(`collections[${k}].fields: expected 1-12 fields`);let $=K(M.records??[],`collections[${k}].records`).slice(0,200).map((a,c)=>{let v=j(a,`collections[${k}].records[${c}]`),l={};for(let d of b){let w=v[d];l[d]=w===void 0?"":E(w,`collections[${k}].records[${c}].${d}`,{max:2e3})}return l});return{name:z,fields:b,records:$}});P.length&&(y=P)}let S,T=t.custom;if(T!=null){let O=j(T,"custom"),m={};for(let P of["head","body"]){let W=O[P];if(W!==void 0){let k=E(W,`custom.${P}`,{max:65536});k.trim()&&(m[P]=k)}}Object.keys(m).length&&(S=m)}let F,V=t.design;if(V!=null){let O=j(V,"design"),m={},P=new Set,W=k=>k.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(O.textStyles!==void 0){let k=K(O.textStyles,"design.textStyles");m.textStyles=k.map((M,z)=>{let f=j(M,`design.textStyles[${z}]`),b=E(f.name,`design.textStyles[${z}].name`,{max:60}),$=W(b);if(!$)throw new TypeError(`design.textStyles[${z}].name: expected a name with letters or digits`);if(P.has("ts:"+$))throw new TypeError(`design.textStyles[${z}].name: "${b}" collides with another token`);P.add("ts:"+$);let a={name:b};if(f.fontFamily!==void 0){let c=E(f.fontFamily,`design.textStyles[${z}].fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(c))throw new TypeError(`design.textStyles[${z}].fontFamily: expected a font family list`);a.fontFamily=c}for(let[c,v]of[["fontSize",200],["fontWeight",900]]){let l=f[c];if(l!==void 0){if(typeof l!="number"||!Number.isFinite(l)||l<=0||l>v)throw new TypeError(`design.textStyles[${z}].${c}: expected a sane positive number`);a[c]=l}}if(f.lineHeight!==void 0){let c=f.lineHeight;if(typeof c!="number"||!Number.isFinite(c)||c<.5||c>4)throw new TypeError(`design.textStyles[${z}].lineHeight: expected 0.5-4`);a.lineHeight=c}if(f.textColor!==void 0){let c=E(f.textColor,`design.textStyles[${z}].textColor`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$|^var\(--[a-z0-9-]+\)$/.test(c))throw new TypeError(`design.textStyles[${z}].textColor: expected a color, a role var, or a swatch var`);a.textColor=c}return a})}if(O.swatches!==void 0){let k=K(O.swatches,"design.swatches");m.swatches=k.map((M,z)=>{let f=j(M,`design.swatches[${z}]`),b=E(f.name,`design.swatches[${z}].name`,{max:60}),$=W(b);if(!$)throw new TypeError(`design.swatches[${z}].name: expected a name with letters or digits`);if(P.has("sw:"+$))throw new TypeError(`design.swatches[${z}].name: "${b}" collides with another token`);P.add("sw:"+$);let a=E(f.color,`design.swatches[${z}].color`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(a))throw new TypeError(`design.swatches[${z}].color: expected a literal color`);return{name:b,color:a}})}Object.keys(m).length&&(F=m)}return{title:n,theme:i,layout:s,slots:Ut(t.slots),...o!==void 0?{description:o}:{},...p!==void 0?{palette:p}:{},...F!==void 0?{design:F}:{},...S!==void 0?{custom:S}:{},...y!==void 0?{collections:y}:{}}}catch(t){throw t instanceof Y?new TypeError(t.message):t}}var G=(e,t)=>({law:e,message:t});function Gt(e){let t=[],n=e.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]??"";if(!n)return t;let i=n.match(/<header[\s>]/i);if(!i)return t;let r=n.slice(0,i.index??0);r=r.replace(/<style[^>]*>[\s\S]*?<\/style>/gi,"").replace(/<!--[\s\S]*?-->/g,""),r=r.replace(/<a class="skip-link"[\s\S]*?<\/a>/i,"");let s=r.replace(/<[^>]+>/g,"").trim();s.length>0&&t.push(G("header",`visible content precedes the header in the body: ${s.slice(0,60)}`));let o=n.slice(i.index??0).match(/<header[^>]*>/i)?.[0]??"";return/\sstyle="[^"]*(max-)?width\s*:/i.test(o)&&t.push(G("header","the header carries an inline width constraint \u2014 its width is grammar, not style")),t}function Jt(e){let t=[],n=e.replace(/<script[\s\S]*?<\/script>/gi,"");return/<h1[\s>]/i.test(n)||t.push(G("document-king","no h1 in the static markup \u2014 the name of the page is injected by script")),/<a\s[^>]*href="#[^"]+"/i.test(n)||t.push(G("document-king","no in-page link in the static markup \u2014 navigation depends on script")),(n.match(/<p[\s>]/gi)??[]).length===0&&t.push(G("document-king","no prose in the static markup \u2014 the meaning is borrowed from script")),t}function Yt(e){let t=(e.match(/<h1[\s>]/gi)??[]).length;return t===1?[]:[G("single-h1",`a page announces itself once; found ${t}`)]}function Kt(e,t){let n=[],r=(t??[...e.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(o=>o[1]??"").join(`
`)).replace(/@layer\s+[a-z0-9-]+\s*\{/gi,""),s=[...e.matchAll(/data-component="([a-z0-9-]+)"/gi)].map(o=>o[1]??"");for(let o of new Set(s)){let p=new RegExp(`<[^>]*data-component="${o}"[^>]*>`,"i"),y=e.match(p)?.[0]??"",L=y.match(/\bid="([^"]+)"/i)?.[1]??"",S=(y.match(/\bclass="([^"]+)"/i)?.[1]??"").split(/\s+/).filter(Boolean);if(!/container-type\s*:\s*inline-size/.test(r)){n.push(G("container",`component "${o}" has no container-type: inline-size anywhere in the stylesheet`));continue}[...r.matchAll(/([^{}]+)\{[^}]*container-type[^}]*\}/g)].some(V=>{let O=V[1]??"";return O.includes(`data-component="${o}"`)||L&&O.includes(`#${L}`)||S.some(m=>O.includes(`.${m}`))})||n.push(G("container",`component "${o}" is not covered by a container-type rule`))}return n}var Xt=["https://wa.me/","https://www.instagram.com/","https://instagram.com/"];function Zt(e){let t=[];for(let n of e.matchAll(/\b(?:src|href)="(https?:\/\/[^"]+)"/gi)){let i=n[1]??"",r=Math.max(e.lastIndexOf("<a ",n.index??0),e.lastIndexOf("<a	",n.index??0)),s=e.indexOf(">",n.index??0);r!==-1&&s!==-1&&e.slice(r,s).startsWith("<a ")||Xt.some(p=>i.startsWith(p))||t.push(G("offline",`external subresource: ${i.slice(0,80)}`))}return t}function Qt(e,t,n){try{let i=t(e);return n(e,i)===e?[]:[G("byte","apply(extract(html)) drifted from html \u2014 the incision is not surgical")]}catch(i){return[G("byte",`the round trip threw: ${String(i).slice(0,90)}`)]}}var ge={header:{statute:{id:"header",name:"The Header Stands Full Width",statement:"The header, if present, stands at the top of the body and takes the full width of the screen; its height is free, its width is grammar.",severity:"reject"},validate:e=>Gt(e),checks:2},"document-king":{statute:{id:"document-king",name:"The Document Stays King",statement:"No script is ever required for a page to render its meaning; the static markup carries the name, the voice, the way in.",severity:"reject"},validate:e=>Jt(e),checks:3},byte:{statute:{id:"byte",name:"The Byte Law",statement:"An edit that changes nothing writes nothing, and every edit proves its own incision: apply(extract(html)) is html, byte for byte.",severity:"reject"},validate:(e,t)=>Qt(e,t.byte.extract,t.byte.apply),checks:1,when:e=>!!e.byte},"single-h1":{statute:{id:"single-h1",name:"One Announcement",statement:"A page announces itself exactly once \u2014 one h1, no more, no fewer.",severity:"reject"},validate:e=>Yt(e),checks:1},container:{statute:{id:"container",name:"Every Component Is a Container",statement:"Every declared component declares container-type: inline-size \u2014 the pot before the weather.",severity:"reject"},validate:(e,t)=>Kt(e,t.css),checks:1},offline:{statute:{id:"offline",name:"The Offline Law",statement:"No external subresources; a page's meaning survives an airplane. WhatsApp and Instagram profile links are channels, not subresources.",severity:"reject"},validate:e=>Zt(e),checks:2},"laws-over-taste":{statute:{id:"laws-over-taste",name:"Laws Override Taste",statement:"The laws reject; taste merely colors. Everything not forbidden is allowed, and the forbidden is small, argued, and tested.",severity:"reject"},validate:()=>[],checks:0}},en=Object.values(ge).map(e=>e.statute),Ir=Object.values(ge).map(e=>({id:e.statute.id,name:e.statute.name,statement:e.statute.statement}));function rt(e,t={}){let n=[],i=0;for(let r of en){let s=ge[r.id];s.when&&!s.when(t)||(i+=s.checks,n.push(...s.validate(e,t)))}return{ok:n.length===0,violations:n,checks:i}}function it(e){let t;try{t=nt(e)}catch(r){if(r instanceof TypeError)return{ok:!1,error:r.message};throw r}let n=et(t,Ke),i=rt(n);return{ok:i.ok,html:n,violations:i.violations,checks:i.checks}}var Kr=Object.fromEntries(Object.entries(Q).map(([e,t])=>[e,t.label]));window.StudioEngine={composeHandler:it};})();
