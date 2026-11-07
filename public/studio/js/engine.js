(()=>{var v=class extends Error{};var H=e=>e.replaceAll("&#x27;","'").replaceAll("&#39;","'").replaceAll("&quot;",'"').replaceAll("&amp;","&"),C=e=>e.replaceAll("&","&amp;").replaceAll("'","&#x27;").replaceAll('"',"&quot;"),G=e=>e.replace(/\[([^\]]+)\]\((https?:[^\s)'"<>]+)\)/g,'<a href="$2" rel="noopener">$1</a>'),J=e=>e.replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g,"[$2]($1)");function F(e,n,r){throw new v(`component "${e}" drifted in ${n}: ${r}`)}function X(e,n,r,t){let a=e.match(new RegExp(n.source,n.flags.replace("g","")));return a||F(r,t,"region not found"),a[0]}var de=["site","stack"],pe=/<header class="site[^"]*">[\s\S]*?<\/header>/,We=/<span class="brand-mark">([^<]*)<\/span>/,Be=/<span><strong>([\s\S]*?)<\/strong><br>/,Me=/<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">([^<]*)<\/small>/,_e=/<a class="brand" href="([^"]*)">/,qe=/<nav class="site-nav" aria-label="([^"]*)">/,Ue=/<a href="([^"]*)">([^<]*)<\/a>/g;function fe(e,n){return X(e,pe,"navbar",n)}function Ge(e,n){let r=pe.test(e)&&e.match(/^<header/)?.index===0?e:fe(e,n),t=(m,z)=>{let w=r.match(m);return(!w||w[1]===void 0)&&F("navbar",n,`field "${z}" not found`),w[1]},a=r.match(qe);a||F("navbar",n,'field "nav" not found');let c=a.index+a[0].length,i=r.indexOf("</nav>",c);i<0&&F("navbar",n,'field "nav" not closed');let p=[...r.slice(c,i).matchAll(Ue)].map(m=>({href:H(m[1]),label:H(m[2])}));return p.length||F("navbar",n,"nav has no links"),{brandHref:H(t(_e,"brand href")),mark:H(t(We,"mark")),name:H(t(Be,"name")),craftUpper:H(t(Me,"craft")),navLabel:H(a[1]),links:p}}function Je(e){let n=e.links.map(r=>`<a href="${C(r.href)}">${C(r.label)}</a>`).join("");return`<header class="site">
  <a class="brand" href="${C(e.brandHref)}"><span class="brand-mark">${C(e.mark)}</span>
    <span><strong>${C(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${C(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${C(e.navLabel)}">
    ${n}
  </nav>
</header>`}function Ye(e){let n=e.links.map(t=>`<a href="${C(t.href)}">${C(t.label)}</a>`).join("");return`<header class="site stack">
  <style>header.site.stack{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}header.site.stack .site-nav{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}</style>
  <a class="brand" href="${C(e.brandHref)}"><span class="brand-mark">${C(e.mark)}</span>
    <span><strong>${C(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${C(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${C(e.navLabel)}">
    ${n}
  </nav>
</header>`}function le(e,n="site"){return n==="site"?Je(e):n==="stack"?Ye(e):F("navbar","(render)",`unknown variant "${n}" (known: ${de.join(", ")})`)}var me={kind:"navbar",variants:de,tokens:["--soft"],extract:Ge,render:le,apply(e,n,r,t="site"){let a=fe(e,r),c=le(n,t);return a===c?e:e.replace(a,()=>c)}};var Ke=(e,n)=>`<style>[data-component="${e}"]{container-type:inline-size;display:block}</style>
<div data-component="${e}">
${n}
</div>`,Z=(e,n,r,t,a,c,i)=>({kind:e,name:n,category:r,variants:t,propSpecs:a,defaults:c,render:(p,m)=>Ke(e,i.render(p,m)),extract:(p,m)=>i.extract(p,m??"catalog")});var Xe=`<style>
[data-component="navbar"]{border-bottom:1px solid var(--line,rgba(0,0,0,.15));padding:14px 20px;display:flex;align-items:baseline;gap:14px}
[data-component="navbar"] .brand{text-decoration:none;font-family:var(--display,Georgia,serif);font-size:1.05rem}
[data-component="navbar"] .brand strong{font-weight:650}
[data-component="navbar"] nav{margin-inline-start:auto;display:flex;gap:10px}
[data-component="navbar"] nav a{text-decoration:none;font-family:var(--label,system-ui,sans-serif);font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;color:var(--soft,rgba(0,0,0,.6))}
[data-component="navbar"] nav a:hover{color:var(--accent,currentColor)}
</style>`,ue=(()=>{let e=Z("navbar","Navigation","Headers",["site","stack"],[{name:"name",tier:"recommended",type:"text",label:"Business name",description:"The business name the header opens every page with."},{name:"links",tier:"recommended",type:"list",label:"Nav items",item:{name:"link",tier:"recommended",type:"text",label:"Link",description:"One menu entry \u2014 the label shown in the nav and the anchor it opens."},description:"The menu across the top, in order \u2014 each entry's label and the section it scrolls to."},{name:"craftUpper",tier:"advanced",type:"text",label:"Craft line (small caps)",description:"The small-caps craft line beside the name \u2014 the trade, in capitals."}],()=>({brandHref:"#top",mark:"YM",name:"Your Business Name",craftUpper:"YOUR CRAFT LINE",navLabel:"Site",links:[{label:"Story",href:"#story"}]}),me),n=e.render;return e.render=(r,t)=>Xe+n(r,t),e})();var K=["atelier","centered","split","editorial","ledger"],Ze={atelier:"section.hero.atelier{display:flex;flex-direction:column;gap:30px;max-width:760px}",centered:"section.hero.centered{display:flex;flex-direction:column;align-items:center;text-align:center}",split:"section.hero.split{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}",editorial:"section.hero.editorial{display:grid;gap:34px}",ledger:"section.hero.ledger{display:grid;gap:26px;border-left:3px solid var(--accent);padding-left:26px}"},Qe=/<section class="hero[^"]*">[\s\S]*?<\/section>/,et=/<p class="kicker">([\s\S]*?)<\/p>/,tt=/<h1>([\s\S]*?)<\/h1>/,nt=/<p class="lede">([\s\S]*?)<\/p>/,rt=/<div class="facts mono">\s*<span>([\s\S]*?)<\/span>/,ot=/<a class="(btn[^"]*)" href="([^"]*)">([^<]*)<\/a>/g;function ge(e,n){return X(e,Qe,"hero",n)}function he(e,n){let r=/<section class="hero/.test(e)&&/^<section class="hero/.test(e.trim())?e:ge(e,n),t=r.match(/<section class="(hero[^"]*)"/)?.[1];t||F("hero",n,"section class not found");let a=t.split(/\s+/);(a[0]!=="hero"||a.length!==2)&&F("hero",n,`class "${t}" is not "hero <variant>"`);let c=K.find(m=>m===a[1]);c||F("hero",n,`unknown variant "${a[1]}"`);let i=(m,z)=>{let w=r.match(m);return(!w||w[1]===void 0)&&F("hero",n,`field "${z}" not found`),w[1]},p=[...r.matchAll(ot)].map(m=>({cls:H(m[1]),href:m[2],label:H(m[3])}));return p.length||F("hero",n,"no actions found"),{variant:c,veil:r.includes('class="hero-veil"'),kicker:H(i(et,"kicker")),headline:H(i(tt,"headline")),lede:H(J(i(nt,"lede"))),credentials:H(i(rt,"credentials")),actions:p}}function ye(e){let n=e.actions.map(t=>`      <a class="${C(t.cls)}" href="${t.href}">${C(t.label)}</a>`).join(`
`),r=e.veil?`      <div class="hero-veil" aria-hidden="true"></div>
`:"";return`<section class="hero ${e.variant}">
`+r+`    <p class="kicker">${C(e.kicker)}</p>
    <h1>${C(e.headline)}</h1>
    <p class="lede">${G(C(e.lede))}</p>
    <div class="facts mono">
      <span>${C(e.credentials)}</span>
    </div>
    <div class="actions">
${n}
    </div>
  </section>`}function be(e){let n=`<style>${Ze[e.variant]}</style>`;return ye(e).replace(`<section class="hero ${e.variant}">
`,`<section class="hero ${e.variant}">
      ${n}
`)}function it(e,n){return he(e,n).variant}function at(e,n,r,t){let a=t??n.variant;K.includes(a)||F("hero",r,`unknown variant "${a}" (known: ${K.join(", ")})`);let c=ge(e,r);if(it(c,r)===a)return e;let i=be({...n,variant:a});return c===i?e:e.replace(c,()=>i)}var xe={kind:"hero",variants:K,tokens:["--accent","--soft"],extract:he,render:(e,n)=>{let r=n??e.variant;return K.includes(r)||F("hero","(render)",`unknown variant "${n}"`),be({...e,variant:r})},apply:(e,n,r,t)=>at(e,n,r,t),renderShipped:ye};var st={arch:'<svg viewBox="0 0 400 500" style="right:4%;top:12%;width:min(38%,340px);opacity:.9" aria-hidden="true"><path d="M200 40 C 90 40 40 140 40 250 L 40 460 L 360 460 L 360 250 C 360 140 310 40 200 40 Z" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".55"/><path d="M200 80 C 120 80 80 160 80 255 L 80 460" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".35"/><circle cx="200" cy="190" r="52" fill="var(--accent)" opacity=".12"/><circle cx="200" cy="190" r="26" fill="var(--accent)" opacity=".2"/></svg>',sun:'<svg viewBox="0 0 300 300" style="right:6%;top:8%;width:min(30%,260px)" aria-hidden="true"><circle cx="150" cy="150" r="70" fill="var(--accent)" opacity=".14"/><circle cx="150" cy="150" r="46" fill="var(--accent)" opacity=".2"/><line x1="150" y1="14" x2="150" y2="46" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="150" y1="254" x2="150" y2="286" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="14" y1="150" x2="46" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="254" y1="150" x2="286" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="54" y1="54" x2="77" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="223" y1="223" x2="246" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="246" y1="54" x2="223" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="77" y1="223" x2="54" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/></svg>',waves:'<svg viewBox="0 0 600 240" style="left:0;bottom:0;width:100%;opacity:.5" aria-hidden="true" preserveAspectRatio="none"><path d="M0 160 C 100 100 200 220 300 160 C 400 100 500 220 600 160 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".08"/><path d="M0 190 C 100 130 200 250 300 190 C 400 130 500 250 600 190 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".12"/><path d="M0 120 C 100 60 200 180 300 120 C 400 60 500 180 600 120" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".3"/></svg>',grid:'<svg viewBox="0 0 400 400" style="right:4%;top:10%;width:min(32%,300px);opacity:.5" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="70" y1="0" x2="70" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="140" y1="0" x2="140" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="210" y1="0" x2="210" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="280" y1="0" x2="280" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="350" y1="0" x2="350" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="70" x2="400" y2="70" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="140" x2="400" y2="140" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="210" x2="400" y2="210" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="280" x2="400" y2="280" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="350" x2="400" y2="350" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><circle cx="210" cy="210" r="90" fill="none" stroke="var(--accent)" stroke-width="1.4" opacity=".5"/><circle cx="210" cy="210" r="60" fill="var(--accent)" opacity=".08"/></svg>'},ct={atelier:"arch",centered:"sun",split:"grid",editorial:"waves",ledger:"grid"},we=(()=>{let e=Z("hero","Hero Section","Sections",["atelier","centered","split","editorial","ledger"],[{name:"headline",tier:"recommended",type:"text",label:"Headline",description:"The page's opening line \u2014 the largest words on the site, set as the h1."},{name:"actions",tier:"recommended",type:"list",label:"Buttons",item:{name:"action",tier:"recommended",type:"text",label:"Button",description:"One call-to-action - the label on the button and where it points."},description:"The hero call-to-action buttons, in order."},{name:"lede",tier:"recommended",type:"longtext",label:"Lede",description:"The sentence under the headline \u2014 what you do, in one breath."},{name:"variant",tier:"recommended",type:"enum",label:"Chrome",options:["atelier","centered","split","editorial","ledger"],description:"Which chrome dresses the hero \u2014 the layout and ornament the headline sits in."},{name:"veil",tier:"advanced",type:"enum",label:"Veil",options:["on","off"],description:"A soft accent glow layered behind the headline \u2014 'off' keeps the background plain."}],()=>({variant:"atelier",veil:!1,kicker:"THE MAKING",headline:"Rooms that hold lives.",lede:"Measured, made, handed over.",credentials:"SINCE 2012",actions:[{cls:"btn primary",href:"#contact",label:"Begin with a plan"}]}),xe),n=e.render;return e.render=(r,t)=>{let a=n(r,t),c=t??r.variant??"atelier",i=st[ct[c]??"arch"]??"";return a.replace(/(<section class="hero [^"]*">)/,`$1
      <div class="hero-art">${i}</div>`)},e})();var W={xs:480,sm:768,md:1024,lg:1280,xl:1536};var y=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),S=e=>e.split("&quot;").join('"').split("&lt;").join("<").split("&gt;").join(">").split("&amp;").join("&"),ve=e=>String(e).replace(/\B(?=(\d{3})+(?!\d))/g,","),B=(e,n)=>`<style>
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
    @media (max-width: ${W.xs}px) { & { padding-inline: 2px; } }
  }
}
@layer nn-${e} {
${n}
}
</style>
<section class="nn-${e}" data-component="${e}">`,M=e=>"</section>";var lt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title, shown with the chapter marker."},{name:"stats",tier:"recommended",type:"enum",label:"Stat rows",options:["two","three"],description:"How many rows the strip carries \u2014 two for a quiet practice, three when the numbers earn the space."},{name:"numeralScale",tier:"advanced",type:"range",label:"Numeral size (rem)",range:[1.6,3.4],step:.1,unit:"rem",description:"How large the stat numerals render, in rem."}],$e={kind:"proof",name:"Stats",category:"Sections",variants:["rows"],propSpecs:lt,defaults:()=>({heading:"The practice",stats:[{value:"8,145",label:"people follow the work"},{value:"73",label:"reels published"}]}),render:(e,n)=>{if(n!==void 0&&n!=="rows")throw new v(`citizen "proof": unknown variant "${n}" (known: "rows")`);let r=e,t=(r.stats??[]).map(a=>`    <p class="proof-row"><strong>${y(a.value)}</strong><span>${y(a.label)}</span></p>`).join(`
`);return B("proof",`.nn-proof {
  & .proof-row {
    display: flex;
    align-items: baseline;
    gap: 16px;
    padding: 14px 0;
    border-bottom: 1px solid var(--line, rgba(0,0,0,.12));
    margin: 0;
    & strong { font-weight: 400; font-size: ${r.numeralScale??2.6}rem; line-height: 1; min-width: 3.2ch; }
    & span { font-family: var(--label, system-ui, sans-serif); font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); }
  }
  /* a real :has: hover any row and the chapter marker takes the accent */
  &:has(.proof-row:hover) .band-title::after { background: var(--accent, currentColor); flex-basis: 72px; }
  @media (max-width: ${W.xs}px) { & .proof-row { gap: 10px; } }
}`)+`
  <h2 class="band-title">${y(r.heading)}</h2>
${t}
${M("proof")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new v(`citizen "proof" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let n=S(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),r=[...e.matchAll(/<p class="proof-row"><strong>([^<]*)<\/strong><span>([^<]*)<\/span><\/p>/g)].map(t=>({value:S(t[1]??""),label:S(t[2]??"")}));return{heading:n,stats:r}}};var dt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The section's title, drawn above the chapters with the marker beneath it."},{name:"chapters",tier:"recommended",type:"longtext",label:"Chapters",description:"The chapter bodies \u2014 each heading in small caps, its lines of prose beneath."},{name:"chapterMarker",tier:"advanced",type:"enum",label:"Chapter marker",options:["tick","none"],description:"The short accent tick under the title \u2014 'none' hides it for a quieter section."}],ke={kind:"story",name:"Text Section",category:"Sections",variants:["chapters"],propSpecs:dt,defaults:()=>({heading:"How we work",chapters:[{heading:"The making",lines:["A measured survey first.","Nothing is bought before the plan is agreed on paper."]}]}),render:(e,n)=>{if(n!==void 0&&n!=="chapters")throw new v(`citizen "story": unknown variant "${n}" (known: "chapters")`);let r=e,t=r.chapterMarker==="none"?"display:none":'content:"";height:1px;flex:0 0 44px;background:var(--accent-soft,rgba(0,0,0,.15))',a=(r.chapters??[]).map(c=>`    <h3>${y(c.heading)}</h3>
${(c.lines??[]).map(i=>`    <p>${G(y(i))}</p>`).join(`
`)}`).join(`
`);return B("story",`.nn-story {
  & .band-title {
    &::after { ${t} }
    /* a real :has: a chapter heading directly after the title tightens the gap */
    &:has(+ h3) { margin-block-end: 12px; }
  }
  & h3 { font-family: var(--label, system-ui, sans-serif); font-size: .78rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); margin: 26px 0 8px; }
  & h3:first-of-type { margin-top: 0; }
  & p { margin: 0 0 14px; line-height: 1.72; }
}`)+`
  <h2 class="band-title">${y(r.heading)}</h2>
${a}
${M("story")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new v(`citizen "story" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let n=S(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),r=[...e.matchAll(/<h3>([^<]*)<\/h3>\n((?: {4}<p>[\s\S]*?<\/p>\n?)+)/g)].map(t=>({heading:S(t[1]??""),lines:[...(t[2]??"").matchAll(/<p>([\s\S]*?)<\/p>/g)].map(a=>S(J(a[1]??"")))}));return{heading:n,chapters:r}}};var pt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The promise line above the ledger \u2014 what the practice takes on."},{name:"items",tier:"recommended",type:"longtext",label:"Ledger entries",description:"Each entry is a name over a line: the service in small caps, its one-sentence description below."},{name:"accentEdge",tier:"advanced",type:"enum",label:"Entry edge",options:["bottom","left"],law:"laws-over-taste",description:"Where the accent rule sits \u2014 a hairline under each entry, or a bar down the name's left edge."}],Se={kind:"ledger",name:"Services List",category:"Sections",variants:["ledger"],propSpecs:pt,defaults:()=>({heading:"What we take on",items:[{name:"Full homes",line:"Concept to handover, one accountable team."}]}),render:(e,n)=>{if(n!==void 0&&n!=="ledger")throw new v(`citizen "ledger": unknown variant "${n}" (known: "ledger")`);let r=e,t=r.accentEdge==="left"?".nn-ledger dt{border-inline-start:3px solid var(--accent,currentColor);padding-inline-start:10px}":".nn-ledger dd{border-bottom:1px solid var(--line,rgba(0,0,0,.12));padding-bottom:16px}",a=(r.items??[]).map(c=>`      <dt>${y(c.name)}</dt>
      <dd>${y(c.line)}</dd>`).join(`
`);return B("ledger",`.nn-ledger {
  margin: 22px 0 0;
  display: grid;
  & dt { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); padding-top: 16px; transition: color .2s; }
  & dd { margin: 6px 0 0; }
  /* a real :has: hovering an entry returns its name to full ink */
  &:has(dd:hover) dt { color: var(--ink, currentColor); }
  ${t}
}`)+`
  <h2 class="band-title">${y(r.heading)}</h2>
    <dl class="ledger nn-ledger">
${a}
    </dl>
${M("ledger")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new v(`citizen "ledger" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let n=S(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),r=[...e.matchAll(/<dt>([^<]*)<\/dt>\n {6}<dd>([^<]*)<\/dd>/g)].map(t=>({name:S(t[1]??""),line:S(t[2]??"")}));return{heading:n,items:r}}};var te=["grid","masonry","carousel"],ft=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The gallery's title, set above the reel grid."},{name:"reels",tier:"recommended",type:"longtext",label:"Reel paths",description:"Reel paths from your media folder, one per line \u2014 each video shows 4:5 inside the grid."},{name:"quotes",tier:"recommended",type:"longtext",label:"Quotes",description:"Captions worth keeping \u2014 each shows its text, the like count, and the month posted."},{name:"columns",tier:"advanced",type:"number",label:"Grid columns",range:[1,3],description:"How many reels share a row \u2014 one stacked column up to three abreast; in the carousel, how many show per view."},{name:"autoplay",tier:"advanced",type:"enum",label:"Autoplay",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 the strip drifts a reel at a time until the visitor hovers or focuses it."},{name:"arrows",tier:"advanced",type:"enum",label:"Arrows",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 prev and next arrows ride the strip; without script it still scrolls by wheel or touch."}],ze="  & video { width: 100%; aspect-ratio: 4/5; object-fit: cover; display: block; border-radius: 4px; border: 1px solid var(--line, rgba(0,0,0,.12)); background: var(--card, transparent); }",Ee="  & .reel-quote { margin: 22px 0 0; & blockquote { margin: 0 0 6px; font-style: italic; } & figcaption { font-family: var(--label, system-ui, sans-serif); font-size: 11.5px; letter-spacing: .12em; color: var(--soft, rgba(0,0,0,.55)); } }",Re={kind:"feed",name:"Gallery",category:"Media",variants:[...te],propSpecs:ft,defaults:()=>({heading:"From the feed",reels:[],quotes:[{text:"A caption worth reading, from the real feed.",likes:12,when:"Jul 2026"}],autoplay:"off",arrows:"off"}),render:(e,n)=>{let r=n??"grid";if(!te.includes(r))throw new v(`citizen "feed": unknown layout "${n}" (known: ${te.join(", ")})`);let t=e,a=Math.min(Math.max(t.columns??2,1),3),c=$=>String($??"off")==="on",i=c(t.autoplay),p=c(t.arrows),m=(t.reels??[]).map(($,f)=>`        <figure class="reel">
          <video controls muted playsinline preload="metadata" aria-label="${y(t.reelLabels?.[f]||`Reel ${f+1}`)}">
            <source src="${y($)}" type="video/mp4">
          </video>
        </figure>`).join(`
`),z=(t.quotes??[]).map($=>`      <figure class="reel-quote">
        <blockquote><p>${y($.text)}</p></blockquote>
        <figcaption>&#9825; ${ve($.likes)} &middot; ${y($.when)}</figcaption>
      </figure>`).join(`
`),w="",E="";if(r==="grid")w=`  & .reel-grid {
    --nn-feed-cols: ${a};
    display: grid;
    gap: 18px;
    grid-template-columns: repeat(var(--nn-feed-cols), 1fr);
    @container (max-width: 559px) { & { grid-template-columns: 1fr; } }
    @media (max-width: ${W.xs}px) { & { gap: 12px; } }
  }
  & .reel { margin: 0; }`,E=`  <h2 class="band-title">${y(t.heading)}</h2>
  <div class="reel-grid">
${m}
  </div>
${z}`;else if(r==="masonry")w=`  & .reel-grid {
    --nn-feed-cols: ${a};
    column-count: var(--nn-feed-cols);
    column-gap: 18px;
    @container (max-width: 559px) { & { column-count: 1; } }
  }
  & .reel { margin: 0 0 18px; break-inside: avoid; }`,E=`  <h2 class="band-title">${y(t.heading)}</h2>
  <div class="reel-grid">
${m}
  </div>
${z}`;else{w=`  & .car { position: relative; }
  & .car-strip {
    --nn-feed-cols: ${a};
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
`:""}  & .reel { margin: 0; }`;let f=p?`  <button class="car-arrow car-prev" type="button" aria-label="Previous reels">\u2039</button>
  <button class="car-arrow car-next" type="button" aria-label="Next reels">\u203A</button>
`:"",k="";if(p||i){let L=[];p&&L.push('document.addEventListener("click",function(e){var b=e.target.closest?e.target.closest(".nn-feed .car-arrow"):null;if(!b)return;var st=b.closest(".nn-feed").querySelector(".car-strip");var t=st?st.querySelector(".reel"):null;if(t)st.scrollBy({left:(b.classList.contains("car-prev")?-1:1)*(t.getBoundingClientRect().width+18),behavior:"smooth"});});'),i&&L.push('setInterval(function(){if(s.matches(":hover")||s.matches(":focus-within"))return;var t=s.querySelector(".reel");if(!t)return;var m=s.scrollWidth-s.clientWidth;if(m<=0)return;var n=s.scrollLeft+t.getBoundingClientRect().width+18;s.scrollTo({left:n>m?0:n,behavior:"smooth"});},4000);'),k=`  <script>(function(){var f=document.currentScript.closest(".nn-feed");var s=f?f.querySelector(".car-strip"):null;if(!s)return;${L.join("")}})();<\/script>
`}return E=`  <h2 class="band-title">${y(t.heading)}</h2>
  <div class="car${i?" car-play":""}">
  <div class="car-strip">
${m}
  </div>
${f}</div>
${z}`,B("feed",`.nn-feed {
${w}
${ze}
${Ee}
}`)+`
${E}
${k}${M("feed")}`}return B("feed",`.nn-feed {
${w}
${ze}
${Ee}
}`)+`
${E}
${M("feed")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new v(`citizen "feed" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let n=S(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),r=[...e.matchAll(/<source src="([^"]+)" type="video\/mp4">/g)].map(m=>m[1]??""),t=[...e.matchAll(/<video [^>]*aria-label="([^"]*)">/g)].map(m=>S(m[1]??"")),a=[...e.matchAll(/<blockquote><p>([\s\S]*?)<\/p><\/blockquote>\s*<figcaption>&#9825; ([\d,]+) &middot; ([^<&]+)<\/figcaption>/g)].map(m=>({text:S((m[1]??"").replace(/<br\s*\/?>/g,`
`)),likes:Number((m[2]??"0").replace(/,/g,"")),when:(m[3]??"").trim()})),c=Number(e.match(/--nn-feed-cols:\s*(\d+)/)?.[1]??2),i=e.includes("car-play")?"on":"off",p=e.includes("car-arrow")?"on":"off";return{heading:n,reels:r,reelLabels:t,quotes:a,columns:c,autoplay:i,arrows:p}}};var mt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the booking form."},{name:"note",tier:"recommended",type:"longtext",label:"Intro note",description:"The one-line promise under the title \u2014 what writing in earns the visitor."},{name:"cta",tier:"recommended",type:"text",label:"Button text",description:"The submit button's text \u2014 the words the visitor presses to send the form."},{name:"whatsapp",tier:"recommended",type:"text",label:"WhatsApp digits",description:"The number the WhatsApp link dials \u2014 digits only."},{name:"fieldStyle",tier:"advanced",type:"enum",label:"Field style",options:["boxed","underline"],law:"laws-over-taste",description:"How the fields draw \u2014 a boxed outline the eye can rest on (the default), or the quiet underline for bands that want to disappear."}],Te={kind:"contact",name:"Contact Form",category:"Forms",variants:["form"],propSpecs:mt,defaults:()=>({heading:"Say hello",note:"Write two lines \u2014 the reply comes the same day.",cta:"Say hello",whatsapp:"919876543210"}),render:(e,n)=>{if(n!==void 0&&n!=="form")throw new v(`citizen "contact": unknown variant "${n}" (known: "form")`);let r=e;return B("contact",`.nn-contact {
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
  <h2 class="band-title">${y(r.heading)}</h2>
    <p>${G(y(r.note))}</p>
    <form class="book-form" novalidate>
      <label class="form-label" for="nn-contact-name">Your name</label>
      <input class="form-field ${r.fieldStyle==="underline"?"is-underline":"is-boxed"}" id="nn-contact-name" name="name" type="text" aria-describedby="nn-contact-error" required>
      <label class="form-label" for="nn-contact-need">What do you need</label>
      <input class="form-field ${r.fieldStyle==="underline"?"is-underline":"is-boxed"}" id="nn-contact-need" name="need" type="text" aria-describedby="nn-contact-error" required>
      <output class="form-error" id="nn-contact-error" role="alert"></output>
      <button class="form-submit" type="submit">${y(r.cta)}</button>
    </form>
    <p class="book-alt">Prefer to write directly? <a href="https://wa.me/${y(r.whatsapp)}">WhatsApp us</a>.</p>
${M("contact")}`},extract:e=>{if(!e.includes('class="book-form"'))throw new v(`citizen "contact" extract: the class="book-form" anchor is missing \u2014 this markup is not this citizen's render`);return{heading:S(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),note:S(J(e.match(/<\/h2>\s*<p>([\s\S]*?)<\/p>/)?.[1]??"")),cta:S(e.match(/<button class="form-submit"[^>]*>([^<]+)<\/button>/)?.[1]??""),whatsapp:e.match(/https:\/\/wa\.me\/(\d+)/)?.[1]??"",fieldStyle:e.match(/class="form-field is-(\w+)"/)?.[1]==="underline"?"underline":void 0}}};var ut=[{name:"mark",tier:"recommended",type:"text",label:"Footer mark",description:"The closing line of every page \u2014 the studio's name and city, in soft ink."},{name:"phone",tier:"recommended",type:"text",label:"Phone",description:"The number shown at the close, linked to WhatsApp with the same digits."},{name:"igHandle",tier:"advanced",type:"text",label:"Instagram handle",description:"The Instagram profile linked after the phone \u2014 the handle without the @."}],Ce={kind:"footer",name:"Footer",category:"Footer",variants:["closing"],propSpecs:ut,defaults:()=>({mark:"The Studio \xB7 The City",phone:"+91 98765 43210",igHandle:"thestudio"}),render:(e,n)=>{if(n!==void 0&&n!=="closing")throw new v(`citizen "footer": unknown variant "${n}" (known: "closing")`);let r=e,t=r.phone.replace(/\D/g,""),a=r.igHandle?` &middot; <a class="foot-ig" href="https://www.instagram.com/${y(r.igHandle)}/">@${y(r.igHandle)}</a>`:"";return`<style>
.nn-footer{container-type:inline-size;display:block;border-top:1px solid var(--line,rgba(0,0,0,.15));padding:34px 20px 52px;color:var(--soft,rgba(0,0,0,.55));font-size:13.5px}
.nn-footer p{margin:0 0 8px}
.nn-footer a{color:inherit}
</style>
<footer class="nn-footer" data-component="footer">
  <p class="foot-mark">${y(r.mark)}</p>
  <p class="foot-links">WhatsApp <a class="foot-tel" href="https://wa.me/${t}">${y(r.phone)}</a>${a}</p>
</footer>`},extract:e=>{if(!e.includes('class="foot-mark"'))throw new v(`citizen "footer" extract: the class="foot-mark" anchor is missing \u2014 this markup is not this citizen's render`);return{mark:S(e.match(/class="foot-mark">([^<]*)<\/p>/)?.[1]??""),phone:S(e.match(/class="foot-tel"[^>]*>([^<]+)<\/a>/)?.[1]??""),igHandle:e.match(/class="foot-ig" href="https:\/\/www\.instagram\.com\/([^"/]+)\/">/)?.[1]??""}}};var ne=["free","arch","circle"],gt=[{name:"src",tier:"recommended",type:"media",label:"Picture",accept:["image/jpeg","image/png","image/webp","image/gif"],description:"The picture: upload from your device (embedded, works everywhere), a site path (assets/studio/\u2026 or instagram/\u2026), or a data URL. No https:// links \u2014 the offline law keeps the page alive on a plane."},{name:"alt",tier:"recommended",type:"text",label:"Alt text",required:!0,description:"What the picture shows, in words \u2014 the honesty law. An unnamed picture does not enter the page; say what a visitor would see."},{name:"shape",tier:"recommended",type:"enum",label:"Shape",options:[...ne],description:"The frame the picture wears \u2014 free stands square, arch carries the house's rounded vault, circle rounds it to a coin."},{name:"focal",tier:"advanced",type:"text",label:"Focal point",description:"Where the picture's centre sits when the shape must crop it \u2014 'X% Y%'; '50% 30%' keeps a face high inside the arch."}],Ae={kind:"image",name:"Image",category:"Media",variants:["frame"],propSpecs:gt,defaults:()=>({src:"",alt:"The picture's name, in one honest line.",shape:"arch",focal:""}),render:(e,n)=>{if(n!==void 0&&n!=="frame")throw new v(`citizen "image": unknown variant "${n}" (known: "frame")`);let r=e,t=ne.includes(r.shape)?r.shape:void 0;if(!t)throw new v(`citizen "image": unknown shape "${String(r.shape)}" (known: ${ne.join(", ")})`);let a=String(r.alt??""),c=String(r.focal??"").trim(),i=c?` style="object-position: ${y(c)}"`:"",p=String(r.src??"").trim()===""?`  <figure class="pic shape-${t} pic-empty" role="img" aria-label="${y(a)}"></figure>`:`  <figure class="pic shape-${t}">
    <img src="${y(r.src)}" alt="${y(a)}" loading="lazy"${i}>
  </figure>`;return B("image",`.nn-image {
  & .pic { margin: 0; }
  & .pic img, & .pic.pic-empty { width: 100%; display: block; object-fit: cover; }
  & .shape-free img, & .shape-free.pic-empty { aspect-ratio: 4/3; border-radius: 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-arch img, & .shape-arch.pic-empty { aspect-ratio: 3/4; border-radius: 999px 999px 6px 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-circle img, & .shape-circle.pic-empty { aspect-ratio: 1/1; border-radius: 50%; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .pic-empty {
    background: repeating-linear-gradient(45deg, transparent 0 9px, var(--accent-soft, rgba(0,0,0,.05)) 9px 18px);
  }
  @media (max-width: ${W.xs}px) { & .pic { margin-inline: 2px; } }
}`)+`
${p}
${M("image")}`},extract:(e,n)=>{let r=n??"catalog";if(!e.includes('data-component="image"'))throw new v(`citizen "image" extract [${r}]: the data-component="image" anchor is missing \u2014 this markup is not this citizen's render`);let t=e.match(/<figure[^>]*class="pic shape-(free|arch|circle)/)?.[1];if(!t)throw new v(`citizen "image" extract [${r}]: no shape class found \u2014 this markup is not this citizen's render`);let a=e.match(/<img ([^>]*)>/)?.[1]??"",c=(z,w)=>z.match(new RegExp(`${w}="([^"]*)"`))?.[1],i=c(a,"alt")??e.match(/aria-label="([^"]*)"/)?.[1]??"",p=c(a,"src")??"",m=(e.match(/object-position:\s*([^"]+)/)?.[1]??"").trim();return{src:S(p),alt:S(i),shape:t,focal:S(m)}}};var Le=new Map([ue,we,$e,ke,Se,Re,Te,Ce,Ae].map(e=>[e.kind,e]));function Oe(e){let n=Le.get(e);if(!n)throw new Error(`catalog: no citizen named "${e}" \u2014 the known kinds are: ${ht().join(", ")}`);return n}function ht(){return[...Le.keys()]}var Y={beauty:{label:"Beauty & Bridal",light:{paper:"#faf6f1",ink:"#2b2420",soft:"#6f6259",accent:"#9c5a4c","accent-soft":"rgba(156,90,76,.14)",line:"rgba(43,36,32,.16)",card:"#fffdf9"},dark:{paper:"#191412",ink:"#ede4da",soft:"#a89a8e",accent:"#d29486","accent-soft":"rgba(210,148,134,.13)",line:"rgba(237,228,218,.18)",card:"#221b18"}},interiors:{label:"Interiors & Spaces",light:{paper:"#f4f1ea",ink:"#3b3126",soft:"#857b6e",accent:"#a98d5f","accent-soft":"rgba(169,141,95,.15)",line:"rgba(59,49,38,.18)",card:"#fffdf6"},dark:{paper:"#1c1915",ink:"#e4dcc8",soft:"#a39a8a",accent:"#c9ae7c","accent-soft":"rgba(201,174,124,.14)",line:"rgba(228,220,200,.2)",card:"#262119"}},wellness:{label:"Nutrition & Mind",light:{paper:"#f5f7f2",ink:"#26332b",soft:"#66756c",accent:"#4f7a5e","accent-soft":"rgba(79,122,94,.14)",line:"rgba(38,51,43,.17)",card:"#fdfefb"},dark:{paper:"#151b17",ink:"#e2e8df",soft:"#93a298",accent:"#8fb99e","accent-soft":"rgba(143,185,158,.13)",line:"rgba(226,232,223,.19)",card:"#1c2420"}},coaching:{label:"Coaching & Movement",light:{paper:"#faf7f0",ink:"#23211c",soft:"#6e6a60",accent:"#a07d22","accent-soft":"rgba(160,125,34,.15)",line:"rgba(35,33,28,.16)",card:"#fffdf7"},dark:{paper:"#181613",ink:"#ece7da",soft:"#a29b8c",accent:"#d3ac4e","accent-soft":"rgba(211,172,78,.14)",line:"rgba(236,231,218,.19)",card:"#201d18"}},bakes:{label:"Bakes & Cakes",light:{paper:"#fbf6ec",ink:"#35281e",soft:"#77664f",accent:"#b4763b","accent-soft":"rgba(180,118,59,.15)",line:"rgba(53,40,30,.17)",card:"#fffdf6"},dark:{paper:"#1a1410",ink:"#f0e6d6",soft:"#a8977f",accent:"#d19a5e","accent-soft":"rgba(209,154,94,.14)",line:"rgba(240,230,214,.19)",card:"#241b14"}},estates:{label:"Real Estate",light:{paper:"#f7f6f3",ink:"#262b31",soft:"#68707a",accent:"#8c7a54","accent-soft":"rgba(140,122,84,.15)",line:"rgba(38,43,49,.16)",card:"#fefdfb"},dark:{paper:"#16191c",ink:"#e5e7e4",soft:"#98a1a8",accent:"#c0aa78","accent-soft":"rgba(192,170,120,.14)",line:"rgba(229,231,228,.19)",card:"#1d2125"}},atelier:{label:"Fashion & Atelier",light:{paper:"#fbfaf8",ink:"#1e1c1a",soft:"#6c6862",accent:"#7a3b3b","accent-soft":"rgba(122,59,59,.13)",line:"rgba(30,28,26,.15)",card:"#ffffff"},dark:{paper:"#171514",ink:"#ece8e2",soft:"#a29c93",accent:"#c07a6f","accent-soft":"rgba(192,122,111,.13)",line:"rgba(236,232,226,.18)",card:"#201d1b"}},education:{label:"Tutors & Learning",light:{paper:"#f8f7f2",ink:"#2a2d33",soft:"#6a6f78",accent:"#46617a","accent-soft":"rgba(70,97,122,.14)",line:"rgba(42,45,51,.16)",card:"#fefdfb"},dark:{paper:"#16181b",ink:"#e4e6ea",soft:"#99a0ab",accent:"#8ba6c0","accent-soft":"rgba(139,166,192,.14)",line:"rgba(228,230,234,.19)",card:"#1d2024"}},pets:{label:"Pets & Care",light:{paper:"#f7f5ef",ink:"#2e2a22",soft:"#6f6a5c",accent:"#5a6b3f","accent-soft":"rgba(90,107,63,.14)",line:"rgba(46,42,34,.16)",card:"#fefcf7"},dark:{paper:"#171612",ink:"#eae6da",soft:"#a19a88",accent:"#a9ba80","accent-soft":"rgba(169,186,128,.13)",line:"rgba(234,230,218,.18)",card:"#201e18"}}};var Q=["header","sidebar-left","main","sidebar-right","footer"],oe=e=>e.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),Pe=Y,re=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),Ne={single:"minmax(0, 1fr)","with-left-sidebar":"minmax(0, 280px) minmax(0, 1fr)","with-right-sidebar":"minmax(0, 1fr) minmax(0, 280px)","both-sidebars":"minmax(0, 240px) minmax(0, 1fr) minmax(0, 240px)"};function je(e){return e==="header"?"header":e==="main"?"main":e==="sidebar-left"||e==="sidebar-right"?"aside":"div"}function yt(e,n){let r=new Map;return(e??[]).map(t=>{if(t.hidden)return null;let a=n(t.kind),c=t.variant??a.variants[0]??"",i=(r.get(t.kind)??0)+1;r.set(t.kind,i);let p=t.label===void 0?"":` label="${encodeURIComponent(t.label)}"`,m=t.size?.w===void 0?"":` w="${t.size.w}"`,z=t.size?.h===void 0?"":` h="${t.size.h}"`,w=t.style===void 0?"":` style="${encodeURIComponent(JSON.stringify(t.style))}"`,E=t.pos===void 0?"":` pos="${encodeURIComponent(JSON.stringify(t.pos))}"`,$=t.bp===void 0?"":` bp="${encodeURIComponent(JSON.stringify(t.bp))}"`,f=[];if(t.size?.w!==void 0&&f.push(`width:${t.size.w}px`,"margin-inline:auto"),t.size?.h!==void 0&&f.push(`height:${t.size.h}px`),t.pos&&f.push("position:relative",`left:${t.pos.x}px`,`top:${t.pos.y}px`),t.style?.align&&f.push(`text-align:${t.style.align}`),t.style?.width!==void 0?f.push(`max-width:${t.style.width}px`,"margin-inline:auto"):t.style?.stretch&&f.push("max-width:100%","margin-inline:auto"),t.style?.padSides){let o=t.style.padSides;f.push(`padding:${o.t??0}px ${o.r??0}px ${o.b??0}px ${o.l??0}px`)}else t.style?.pad!==void 0&&f.push(`padding:${t.style.pad}px`);t.style?.dock==="left"&&(t.style.width!==void 0||t.style.stretch)?f.push("margin-left:0","margin-right:auto"):t.style?.dock==="right"&&(t.style.width!==void 0||t.style.stretch)?f.push("margin-left:auto","margin-right:0"):t.style?.dock==="center"&&(t.style.width!==void 0||t.style.stretch)&&f.push("margin-inline:auto"),t.style?.fontSize!==void 0&&f.push(`font-size:${t.style.fontSize}px`),t.style?.fontWeight!==void 0&&f.push(`font-weight:${t.style.fontWeight}`),t.style?.textColor&&f.push(`color:${t.style.textColor}`),t.style?.bg&&f.push(`background:${t.style.bg}`),t.style?.fontFamily&&f.push(`font-family:${t.style.fontFamily}`),t.style?.borderWidth&&f.push(`border:${t.style.borderWidth}px solid ${t.style.borderColor??"currentColor"}`),t.style?.radius!==void 0&&f.push(`border-radius:${t.style.radius}px`),t.style?.shadowBlur&&f.push(`box-shadow:0 2px ${t.style.shadowBlur}px rgba(0,0,0,.16)`),t.style?.opacity!==void 0&&f.push(`opacity:${t.style.opacity/100}`),t.style?.z!==void 0&&f.push(`z-index:${t.style.z}`),t.style?.margin!==void 0&&f.push(`margin-bottom:${t.style.margin}px`);let k=f.length?` style="${f.join(";")}"`:"",L=t.style?.fx?.entrance?` nn-fx-${t.style.fx.entrance}`:"",I=t.style?.fx?.reveal?" data-nn-reveal":"",_=a.render(t.props,c),x=t.style?.ts?oe(String(t.style.ts)):null,P=k||x||L||I?_.replace(/(<(?:section|div|header|footer|nav|article|main|figure|aside|blockquote|p|h[1-6]|dl|ul|ol)\b)([^>]*)/,(o,s,N)=>{let d=N;if(x){let b=d.match(/\s*class="([^"]*)"/);b?d=d.replace(b[0],` class="${b[1]} nn-ts-${x}"`):d=` class="nn-ts-${x}"`+d}if(L){let b=d.match(/\s*class="([^"]*)"/);b?d=d.replace(b[0],` class="${b[1]}${L}"`):d=` class="${L.trim()}"`+d}return s+(k??"")+d+I}):_,g=[],u=o=>{let s=[];return o&&(o.align&&s.push(`text-align:${o.align}`),o.width!==void 0&&s.push(`max-width:${o.width}px`,"margin-inline:auto"),o.pad!==void 0&&s.push(`padding:${o.pad}px`),o.fontSize!==void 0&&s.push(`font-size:${o.fontSize}px`),o.fontWeight!==void 0&&s.push(`font-weight:${o.fontWeight}`),o.textColor&&s.push(`color:${o.textColor}`),o.bg&&s.push(`background:${o.bg}`),o.fontFamily&&s.push(`font-family:${o.fontFamily}`),o.borderWidth&&s.push(`border:${o.borderWidth}px solid ${o.borderColor??"currentColor"}`),o.radius!==void 0&&s.push(`border-radius:${o.radius}px`),o.shadowBlur&&s.push(`box-shadow:0 2px ${o.shadowBlur}px rgba(0,0,0,.16)`),o.opacity!==void 0&&s.push(`opacity:${o.opacity/100}`),o.z!==void 0&&s.push(`z-index:${o.z}`),o.margin!==void 0&&s.push(`margin-bottom:${o.margin}px`),o.size?.w!==void 0&&s.push(`width:${o.size.w}px`,"margin-inline:auto"),o.size?.h!==void 0&&s.push(`height:${o.size.h}px`),o.pos&&s.push("position:relative",`left:${o.pos.x??0}px`,`top:${o.pos.y??0}px`)),s},T=(o,s)=>{let N=u(o);return N.length?`@media (max-width:${s}px){#${t.kind}-${i}{${N.join(";")}}}`:""};t.bp?.tablet&&g.push(T(t.bp.tablet,768)),t.bp?.mobile&&g.push(T(t.bp.mobile,390));let l=g.length?`<style>${g.join("")}</style>`:"";return`<!--nn-section:${t.kind}:${c}:id="${t.kind}-${i}"${p}${m}${z}${w}${E}${$}-->
${l}${P}
<!--/nn-section-->`}).filter(t=>t!==null).join(`
`)}function Ie(e,n){let r=e.theme??"beauty",t=Pe[r]??Pe.beauty,a=o=>Object.entries(o).map(([s,N])=>`--${s}:${N}`).join(";"),c=e.palette?Object.entries(e.palette).filter(([o,s])=>o in t.light&&s!==t.light[o]).map(([o,s])=>`--${o}:${s}`):[],i=e.design,p=i?.swatches?.length?i.swatches.map(o=>`--sw-${oe(o.name)}:${o.color}`).join(";"):"",m=Object.values(e.slots).flat(),z=new Set(m.map(o=>o.style?.fx?.entrance).filter(o=>!!o)),w=m.some(o=>o.style?.fx?.reveal),E={rise:"@keyframes nn-rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}",fade:"@keyframes nn-fade{from{opacity:0}to{opacity:1}}",zoom:"@keyframes nn-zoom{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}"},$=[...z].map(o=>`[class*=nn-fx-${o}]{animation:nn-${o} .7s ease-out both}`).join(""),f=z.size||w?`<style data-nn-fx>@media (prefers-reduced-motion: no-preference){${[...z].map(o=>E[o]??"").join("")}${$}}${w?"[data-nn-reveal]{will-change:opacity,transform}":""}</style>`:"",k=w?'<script data-nn-fx>(function(){var els=[].slice.call(document.querySelectorAll("[data-nn-reveal]"));if(!els.length)return;if(!("IntersectionObserver" in window))return;var hidden="nn-reveal-hidden";var css=document.createElement("style");css.textContent="."+hidden+"{opacity:0;transform:translateY(24px)}."+hidden+"[class*=nn-fx-]{animation:none}";document.head.appendChild(css);els.forEach(function(el){el.classList.add(hidden)});var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.remove(hidden);io.unobserve(en.target)}})},{threshold:.18});els.forEach(function(el){io.observe(el)})})();<\/script>':"",L=i?.textStyles?.length?"<style data-nn-ts>"+i.textStyles.map(o=>{let s=[];return o.fontFamily&&s.push(`font-family:${o.fontFamily}`),o.fontSize!==void 0&&s.push(`font-size:${o.fontSize}px`),o.fontWeight!==void 0&&s.push(`font-weight:${o.fontWeight}`),o.textColor&&s.push(`color:${o.textColor}`),o.lineHeight!==void 0&&s.push(`line-height:${o.lineHeight}`),s.length?`.nn-ts-${oe(o.name)}{${s.join(";")}}`:""}).filter(Boolean).join("")+"</style>":"",I=Object.entries(W).map(([o,s],N)=>`@media (max-width:${s}px){.nn-page{--nn-pad:${18-N*2}px}}`).join(`
`),_=Ne[e.layout]??Ne.single,x=o=>{let s=yt(e.slots[o],n);return s?`<!--nn-slot:${o}-->
<${je(o)} class="nn-slot" data-slot="${o}">
${s}
</${je(o)}>
<!--/nn-slot:${o}-->`:""},P=o=>(e.slots[o]?.length??0)>0,g=x("header"),u=[];P("sidebar-left")&&u.push(x("sidebar-left")),u.push(x("main")),P("sidebar-right")&&u.push(x("sidebar-right"));let T=e.layout==="single"?u.join(`
`):`<div class="nn-shell">
${u.join(`
`)}
</div>`,l=x("footer");return`<!DOCTYPE html>
<html lang="en" data-theme-domain="${re(r)}" data-layout="${e.layout}"${i&&(i.textStyles?.length||i.swatches?.length)?` data-design="${encodeURIComponent(JSON.stringify(i))}"`:""}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${re(e.title)}</title>
${e.custom?.head?`<!--nn-head-->
${e.custom.head}
<!--/nn-head-->`:""}
${e.description?`<meta name="description" content="${re(e.description)}">
`:""}<meta name="theme-color" content="${t.light.paper}">
<style>
@layer nn-page {
  :root {
    color-scheme: light;
    ${a(t.light)}${c.length?";"+c.join(";"):""}${p?";"+p:""}
    --body: Georgia, "Iowan Old Style", serif;
    --display: Georgia, "Iowan Old Style", serif;
    --label: system-ui, "Segoe UI", sans-serif;
  }
  [data-theme="dark"] {
    color-scheme: dark;
    ${a(t.dark)}
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) { color-scheme: dark; ${a(t.dark)} }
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
  .nn-shell { display: grid; grid-template-columns: ${_}; gap: 28px; align-items: start; }
  .nn-slot { min-width: 0; }
  @media (max-width: ${W.sm}px) {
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
    @media (max-width: ${W.xs}px) { section.hero { grid-template-columns: 1fr; } }
  }
  ${I}
  ${f}
}
</style>
</head>
<body>
<div class="nn-page">
${g}
${T}
${l}
</div>
${L}${k}${e.custom?.body?`
<!--nn-body-->
${e.custom.body}
<!--/nn-body-->`:""}
</body>
</html>
`}var U=class extends Error{constructor(n){super(n),this.name="ParseError"}};function bt(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function j(e,n){if(!bt(e))throw new U(`${n}: expected an object, got ${ie(e)}`);return e}function ie(e){return e===null?"null":Array.isArray(e)?"an array":typeof e}function A(e,n,r={}){if(typeof e!="string")throw new U(`${n}: expected a string, got ${ie(e)}`);if(r.max!==void 0&&e.length>r.max)throw new U(`${n}: longer than ${r.max} characters`);if(r.pattern!==void 0&&!r.pattern.test(e))throw new U(`${n}: malformed`);return e}function ee(e,n){if(!Array.isArray(e))throw new U(`${n}: expected an array, got ${ie(e)}`);return e}function ae(e,n,r={}){return A(e[n],n,r)}function se(e,n,r={}){return e[n]===void 0?void 0:A(e[n],n,r)}var De=["single","with-left-sidebar","with-right-sidebar","both-sidebars"];function xt(e){let n=j(e,"slots");for(let t of Object.keys(n))if(!Q.some(a=>a===t))throw new TypeError(`slots.${t}: unknown slot id (expected one of ${Q.join(" | ")})`);let r={};for(let t of Q){let a=n[t];a!==void 0&&(r[t]=ee(a,`slots.${t}`).map((c,i)=>{let p=j(c,`slots.${t}[${i}]`),m=A(p.kind,`slots.${t}[${i}].kind`,{max:60}),z=p.variant===void 0?void 0:A(p.variant,`slots.${t}[${i}].variant`,{max:40}),w=j(p.props,`slots.${t}[${i}].props`),E={kind:m,props:w};z!==void 0&&(E.variant=z);let $=p.id===void 0?void 0:A(p.id,`slots.${t}[${i}].id`,{max:60});$!==void 0&&(E.id=$);let f=p.label===void 0?void 0:A(p.label,`slots.${t}[${i}].label`,{max:200});f!==void 0&&(E.label=f);let k=p.hidden;if(k!==void 0){if(k!==!0)throw new TypeError(`slots.${t}[${i}].hidden: expected true when present`);E.hidden=!0}let L=p.locked;if(L!==void 0){if(L!==!0)throw new TypeError(`slots.${t}[${i}].locked: expected true when present`);E.locked=!0}let I=p.size;if(I!==void 0){let g=j(I,`slots.${t}[${i}].size`),u={};for(let T of["w","h"]){let l=g[T];if(l!==void 0){if(typeof l!="number"||!Number.isFinite(l)||l<120||l>5e3)throw new TypeError(`slots.${t}[${i}].size.${T}: expected 120-5000`);u[T]=l}}Object.keys(u).length&&(E.size=u)}let _=p.pos;if(_!==void 0){let g=j(_,`slots.${t}[${i}].pos`),u=g.x,T=g.y,l=o=>typeof o=="number"&&Number.isFinite(o)&&Math.abs(o)<=4e3;if(!l(u)||!l(T))throw new TypeError(`slots.${t}[${i}].pos: expected x/y within \xB14000`);E.pos={x:u,y:T}}let x=p.style;if(x!==void 0){let g=j(x,`slots.${t}[${i}].style`),u={},T=["left","center","right"];if(g.align!==void 0){let d=A(g.align,`slots.${t}[${i}].style.align`,{max:6});if(!T.includes(d))throw new TypeError(`slots.${t}[${i}].style.align: expected left|center|right`);u.align=d}if(g.ts!==void 0&&(u.ts=A(g.ts,`slots.${t}[${i}].style.ts`,{max:60})),g.dock!==void 0){let d=A(g.dock,`slots.${t}[${i}].style.dock`,{max:6});if(!["left","center","right"].includes(d))throw new TypeError(`slots.${t}[${i}].style.dock: expected left|center|right`);u.dock=d}if(g.stretch!==void 0){if(g.stretch!==!0)throw new TypeError(`slots.${t}[${i}].style.stretch: expected true when present`);u.stretch=!0}if(g.fx!==void 0){let d=j(g.fx,`slots.${t}[${i}].style.fx`),b={};if(d.entrance!==void 0){let h=A(d.entrance,`slots.${t}[${i}].style.fx.entrance`,{max:6});if(!["rise","fade","zoom"].includes(h))throw new TypeError(`slots.${t}[${i}].style.fx.entrance: expected rise|fade|zoom`);b.entrance=h}if(d.reveal!==void 0){if(d.reveal!==!0)throw new TypeError(`slots.${t}[${i}].style.fx.reveal: expected true when present`);b.reveal=!0}Object.keys(b).length&&(u.fx=b)}if(g.padSides!==void 0){let d=j(g.padSides,`slots.${t}[${i}].style.padSides`),b={};for(let h of["t","r","b","l"]){let D=d[h];if(D!==void 0){if(typeof D!="number"||!Number.isFinite(D)||D<0||D>400)throw new TypeError(`slots.${t}[${i}].style.padSides.${h}: expected 0-400`);b[h]=D}}Object.keys(b).length&&(u.padSides=b)}for(let[d,b]of[["width",2e3],["pad",400],["fontSize",200],["fontWeight",900]]){let h=g[d];if(h!==void 0){if(typeof h!="number"||!Number.isFinite(h)||h<=0||h>b)throw new TypeError(`slots.${t}[${i}].style.${d}: expected a sane positive number`);u[d]=h}}for(let d of["textColor","bg","borderColor"]){let b=g[d];if(b!==void 0){let h=A(b,`slots.${t}[${i}].style.${d}`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$|^var\(--[a-z0-9-]+\)$/.test(h))throw new TypeError(`slots.${t}[${i}].style.${d}: expected a color, a role var, or a swatch var`);u[d]=h}}let l=g.z;if(l!==void 0){if(typeof l!="number"||!Number.isInteger(l)||l<0||l>999)throw new TypeError(`slots.${t}[${i}].style.z: expected an integer 0-999`);u.z=l}let o=g.margin;if(o!==void 0){if(typeof o!="number"||!Number.isFinite(o)||o<0||o>400)throw new TypeError(`slots.${t}[${i}].style.margin: expected 0-400`);u.margin=o}for(let[d,b]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let h=g[d];if(h!==void 0){if(typeof h!="number"||!Number.isFinite(h)||h<0||h>b)throw new TypeError(`slots.${t}[${i}].style.${d}: expected a sane number`);u[d]=h}}let s=g.opacity;if(s!==void 0){if(typeof s!="number"||!Number.isFinite(s)||s<0||s>100)throw new TypeError(`slots.${t}[${i}].style.opacity: expected 0-100`);u.opacity=s}let N=g.fontFamily;if(N!==void 0){let d=A(N,`slots.${t}[${i}].style.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(d))throw new TypeError(`slots.${t}[${i}].style.fontFamily: expected a font family list`);u.fontFamily=d}Object.keys(u).length&&(E.style=u)}let P=p.bp;if(P!==void 0){let g=j(P,`slots.${t}[${i}].bp`),u={},T=(l,o)=>{let s={},N=["left","center","right"];if(l.align!==void 0){let R=A(l.align,`${o}.align`,{max:6});if(!N.includes(R))throw new TypeError(`${o}.align: expected left|center|right`);s.align=R}for(let[R,V]of[["width",2e3],["pad",400],["fontSize",200],["fontWeight",900]]){let O=l[R];if(O!==void 0){if(typeof O!="number"||!Number.isFinite(O)||O<=0||O>V)throw new TypeError(`${o}.${R}: expected a sane positive number`);s[R]=O}}for(let R of["textColor","bg","borderColor"]){let V=l[R];if(V!==void 0){let O=A(V,`${o}.${R}`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(O))throw new TypeError(`${o}.${R}: expected a color`);s[R]=O}}let d=l.z;if(d!==void 0){if(typeof d!="number"||!Number.isInteger(d)||d<0||d>999)throw new TypeError(`${o}.z: expected an integer 0-999`);s.z=d}let b=l.margin;if(b!==void 0){if(typeof b!="number"||!Number.isFinite(b)||b<0||b>400)throw new TypeError(`${o}.margin: expected 0-400`);s.margin=b}for(let[R,V]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let O=l[R];if(O!==void 0){if(typeof O!="number"||!Number.isFinite(O)||O<0||O>V)throw new TypeError(`${o}.${R}: expected a sane number`);s[R]=O}}let h=l.opacity;if(h!==void 0){if(typeof h!="number"||!Number.isFinite(h)||h<0||h>100)throw new TypeError(`${o}.opacity: expected 0-100`);s.opacity=h}let D=l.fontFamily;if(D!==void 0){let R=A(D,`${o}.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(R))throw new TypeError(`${o}.fontFamily: expected a font family list`);s.fontFamily=R}return Object.keys(s).length?s:{}};for(let l of["tablet","mobile"]){let o=g[l];if(o===void 0)continue;let s=j(o,`slots.${t}[${i}].bp.${l}`),N=T(s,`slots.${t}[${i}].bp.${l}`),d=s.size;if(d!==void 0){let h=j(d,`slots.${t}[${i}].bp.${l}.size`),D={};for(let R of["w","h"]){let V=h[R];if(V!==void 0){if(typeof V!="number"||!Number.isFinite(V)||V<120||V>5e3)throw new TypeError(`slots.${t}[${i}].bp.${l}.size.${R}: expected 120-5000`);D[R]=V}}Object.keys(D).length&&(N.size=D)}let b=s.pos;if(b!==void 0){let h=j(b,`slots.${t}[${i}].bp.${l}.pos`),D=h.x,R=h.y,V=O=>typeof O=="number"&&Number.isFinite(O)&&Math.abs(O)<=4e3;if(!V(D)||!V(R))throw new TypeError(`slots.${t}[${i}].bp.${l}.pos: expected x/y within \xB14000`);N.pos={x:D,y:R}}Object.keys(N).length&&(u[l]=N)}Object.keys(u).length&&(E.bp=u)}return E}))}return r}function Ve(e){try{let n=j(e,"page"),r=ae(n,"title",{max:200}),t=se(n,"theme",{max:40});if(t!==void 0&&!Object.keys(Y).includes(t))throw new TypeError(`theme: "${t}" is not a known world`);let a=ae(n,"layout",{max:20}),c=De.find($=>$===a);if(!c)throw new TypeError(`layout: "${a}" is not a known layout (expected one of ${De.join(" | ")})`);let i=se(n,"description",{max:400}),p;if(n.palette!==void 0&&n.palette!==null){let $=j(n.palette,"palette");p={};for(let[f,k]of Object.entries($)){if(typeof k!="string")throw new TypeError(`palette.${f}: expected a string, got ${typeof k}`);p[f]=k}}let m,z=n.custom;if(z!=null){let $=j(z,"custom"),f={};for(let k of["head","body"]){let L=$[k];if(L!==void 0){let I=A(L,`custom.${k}`,{max:65536});I.trim()&&(f[k]=I)}}Object.keys(f).length&&(m=f)}let w,E=n.design;if(E!=null){let $=j(E,"design"),f={},k=new Set,L=I=>I.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if($.textStyles!==void 0){let I=ee($.textStyles,"design.textStyles");f.textStyles=I.map((_,x)=>{let P=j(_,`design.textStyles[${x}]`),g=A(P.name,`design.textStyles[${x}].name`,{max:60}),u=L(g);if(!u)throw new TypeError(`design.textStyles[${x}].name: expected a name with letters or digits`);if(k.has("ts:"+u))throw new TypeError(`design.textStyles[${x}].name: "${g}" collides with another token`);k.add("ts:"+u);let T={name:g};if(P.fontFamily!==void 0){let l=A(P.fontFamily,`design.textStyles[${x}].fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(l))throw new TypeError(`design.textStyles[${x}].fontFamily: expected a font family list`);T.fontFamily=l}for(let[l,o]of[["fontSize",200],["fontWeight",900]]){let s=P[l];if(s!==void 0){if(typeof s!="number"||!Number.isFinite(s)||s<=0||s>o)throw new TypeError(`design.textStyles[${x}].${l}: expected a sane positive number`);T[l]=s}}if(P.lineHeight!==void 0){let l=P.lineHeight;if(typeof l!="number"||!Number.isFinite(l)||l<.5||l>4)throw new TypeError(`design.textStyles[${x}].lineHeight: expected 0.5-4`);T.lineHeight=l}if(P.textColor!==void 0){let l=A(P.textColor,`design.textStyles[${x}].textColor`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$|^var\(--[a-z0-9-]+\)$/.test(l))throw new TypeError(`design.textStyles[${x}].textColor: expected a color, a role var, or a swatch var`);T.textColor=l}return T})}if($.swatches!==void 0){let I=ee($.swatches,"design.swatches");f.swatches=I.map((_,x)=>{let P=j(_,`design.swatches[${x}]`),g=A(P.name,`design.swatches[${x}].name`,{max:60}),u=L(g);if(!u)throw new TypeError(`design.swatches[${x}].name: expected a name with letters or digits`);if(k.has("sw:"+u))throw new TypeError(`design.swatches[${x}].name: "${g}" collides with another token`);k.add("sw:"+u);let T=A(P.color,`design.swatches[${x}].color`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(T))throw new TypeError(`design.swatches[${x}].color: expected a literal color`);return{name:g,color:T}})}Object.keys(f).length&&(w=f)}return{title:r,theme:t,layout:c,slots:xt(n.slots),...i!==void 0?{description:i}:{},...p!==void 0?{palette:p}:{},...w!==void 0?{design:w}:{},...m!==void 0?{custom:m}:{}}}catch(n){throw n instanceof U?new TypeError(n.message):n}}var q=(e,n)=>({law:e,message:n});function wt(e){let n=[],r=e.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]??"";if(!r)return n;let t=r.match(/<header[\s>]/i);if(!t)return n;let a=r.slice(0,t.index??0);a=a.replace(/<style[^>]*>[\s\S]*?<\/style>/gi,"").replace(/<!--[\s\S]*?-->/g,""),a=a.replace(/<a class="skip-link"[\s\S]*?<\/a>/i,"");let c=a.replace(/<[^>]+>/g,"").trim();c.length>0&&n.push(q("header",`visible content precedes the header in the body: ${c.slice(0,60)}`));let i=r.slice(t.index??0).match(/<header[^>]*>/i)?.[0]??"";return/\sstyle="[^"]*(max-)?width\s*:/i.test(i)&&n.push(q("header","the header carries an inline width constraint \u2014 its width is grammar, not style")),n}function vt(e){let n=[],r=e.replace(/<script[\s\S]*?<\/script>/gi,"");return/<h1[\s>]/i.test(r)||n.push(q("document-king","no h1 in the static markup \u2014 the name of the page is injected by script")),/<a\s[^>]*href="#[^"]+"/i.test(r)||n.push(q("document-king","no in-page link in the static markup \u2014 navigation depends on script")),(r.match(/<p[\s>]/gi)??[]).length===0&&n.push(q("document-king","no prose in the static markup \u2014 the meaning is borrowed from script")),n}function $t(e){let n=(e.match(/<h1[\s>]/gi)??[]).length;return n===1?[]:[q("single-h1",`a page announces itself once; found ${n}`)]}function kt(e,n){let r=[],a=(n??[...e.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(i=>i[1]??"").join(`
`)).replace(/@layer\s+[a-z0-9-]+\s*\{/gi,""),c=[...e.matchAll(/data-component="([a-z0-9-]+)"/gi)].map(i=>i[1]??"");for(let i of new Set(c)){let p=new RegExp(`<[^>]*data-component="${i}"[^>]*>`,"i"),m=e.match(p)?.[0]??"",z=m.match(/\bid="([^"]+)"/i)?.[1]??"",w=(m.match(/\bclass="([^"]+)"/i)?.[1]??"").split(/\s+/).filter(Boolean);if(!/container-type\s*:\s*inline-size/.test(a)){r.push(q("container",`component "${i}" has no container-type: inline-size anywhere in the stylesheet`));continue}[...a.matchAll(/([^{}]+)\{[^}]*container-type[^}]*\}/g)].some(f=>{let k=f[1]??"";return k.includes(`data-component="${i}"`)||z&&k.includes(`#${z}`)||w.some(L=>k.includes(`.${L}`))})||r.push(q("container",`component "${i}" is not covered by a container-type rule`))}return r}var St=["https://wa.me/","https://www.instagram.com/","https://instagram.com/"];function zt(e){let n=[];for(let r of e.matchAll(/\b(?:src|href)="(https?:\/\/[^"]+)"/gi)){let t=r[1]??"",a=Math.max(e.lastIndexOf("<a ",r.index??0),e.lastIndexOf("<a	",r.index??0)),c=e.indexOf(">",r.index??0);a!==-1&&c!==-1&&e.slice(a,c).startsWith("<a ")||St.some(p=>t.startsWith(p))||n.push(q("offline",`external subresource: ${t.slice(0,80)}`))}return n}function Et(e,n,r){try{let t=n(e);return r(e,t)===e?[]:[q("byte","apply(extract(html)) drifted from html \u2014 the incision is not surgical")]}catch(t){return[q("byte",`the round trip threw: ${String(t).slice(0,90)}`)]}}var ce={header:{statute:{id:"header",name:"The Header Stands Full Width",statement:"The header, if present, stands at the top of the body and takes the full width of the screen; its height is free, its width is grammar.",severity:"reject"},validate:e=>wt(e),checks:2},"document-king":{statute:{id:"document-king",name:"The Document Stays King",statement:"No script is ever required for a page to render its meaning; the static markup carries the name, the voice, the way in.",severity:"reject"},validate:e=>vt(e),checks:3},byte:{statute:{id:"byte",name:"The Byte Law",statement:"An edit that changes nothing writes nothing, and every edit proves its own incision: apply(extract(html)) is html, byte for byte.",severity:"reject"},validate:(e,n)=>Et(e,n.byte.extract,n.byte.apply),checks:1,when:e=>!!e.byte},"single-h1":{statute:{id:"single-h1",name:"One Announcement",statement:"A page announces itself exactly once \u2014 one h1, no more, no fewer.",severity:"reject"},validate:e=>$t(e),checks:1},container:{statute:{id:"container",name:"Every Component Is a Container",statement:"Every declared component declares container-type: inline-size \u2014 the pot before the weather.",severity:"reject"},validate:(e,n)=>kt(e,n.css),checks:1},offline:{statute:{id:"offline",name:"The Offline Law",statement:"No external subresources; a page's meaning survives an airplane. WhatsApp and Instagram profile links are channels, not subresources.",severity:"reject"},validate:e=>zt(e),checks:2},"laws-over-taste":{statute:{id:"laws-over-taste",name:"Laws Override Taste",statement:"The laws reject; taste merely colors. Everything not forbidden is allowed, and the forbidden is small, argued, and tested.",severity:"reject"},validate:()=>[],checks:0}},Rt=Object.values(ce).map(e=>e.statute),Jn=Object.values(ce).map(e=>({id:e.statute.id,name:e.statute.name,statement:e.statute.statement}));function He(e,n={}){let r=[],t=0;for(let a of Rt){let c=ce[a.id];c.when&&!c.when(n)||(t+=c.checks,r.push(...c.validate(e,n)))}return{ok:r.length===0,violations:r,checks:t}}function Fe(e){let n;try{n=Ve(e)}catch(a){if(a instanceof TypeError)return{ok:!1,error:a.message};throw a}let r=Ie(n,Oe),t=He(r);return{ok:t.ok,html:r,violations:t.violations,checks:t.checks}}var dr=Object.fromEntries(Object.entries(Y).map(([e,n])=>[e,n.label]));window.StudioEngine={composeHandler:Fe};})();
