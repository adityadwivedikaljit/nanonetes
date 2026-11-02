(()=>{var f=class extends Error{};var v=e=>e.replaceAll("&#x27;","'").replaceAll("&#39;","'").replaceAll("&quot;",'"').replaceAll("&amp;","&"),u=e=>e.replaceAll("&","&amp;").replaceAll("'","&#x27;").replaceAll('"',"&quot;");function k(e,n,r){throw new f(`component "${e}" drifted in ${n}: ${r}`)}function H(e,n,r,t){let o=e.match(new RegExp(n.source,n.flags.replace("g","")));return o||k(r,t,"region not found"),o[0]}var Z=["site","stack"],Q=/<header class="site[^"]*">[\s\S]*?<\/header>/,Te=/<span class="brand-mark">([^<]*)<\/span>/,Le=/<span><strong>([\s\S]*?)<\/strong><br>/,Pe=/<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">([^<]*)<\/small>/,je=/<a class="brand" href="([^"]*)">/,Oe=/<nav class="site-nav" aria-label="([^"]*)">/,Ie=/<a href="([^"]*)">([^<]*)<\/a>/g;function ee(e,n){return H(e,Q,"navbar",n)}function De(e,n){let r=Q.test(e)&&e.match(/^<header/)?.index===0?e:ee(e,n),t=(s,h)=>{let m=r.match(s);return(!m||m[1]===void 0)&&k("navbar",n,`field "${h}" not found`),m[1]},o=r.match(Oe);o||k("navbar",n,'field "nav" not found');let i=o.index+o[0].length,a=r.indexOf("</nav>",i);a<0&&k("navbar",n,'field "nav" not closed');let c=[...r.slice(i,a).matchAll(Ie)].map(s=>({href:v(s[1]),label:v(s[2])}));return c.length||k("navbar",n,"nav has no links"),{brandHref:v(t(je,"brand href")),mark:v(t(Te,"mark")),name:v(t(Le,"name")),craftUpper:v(t(Pe,"craft")),navLabel:v(o[1]),links:c}}function Ne(e){let n=e.links.map(r=>`<a href="${u(r.href)}">${u(r.label)}</a>`).join("");return`<header class="site">
  <a class="brand" href="${u(e.brandHref)}"><span class="brand-mark">${u(e.mark)}</span>
    <span><strong>${u(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${u(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${u(e.navLabel)}">
    ${n}
  </nav>
</header>`}function Ve(e){let n=e.links.map(t=>`<a href="${u(t.href)}">${u(t.label)}</a>`).join("");return`<header class="site stack">
  <style>header.site.stack{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}header.site.stack .site-nav{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}</style>
  <a class="brand" href="${u(e.brandHref)}"><span class="brand-mark">${u(e.mark)}</span>
    <span><strong>${u(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${u(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${u(e.navLabel)}">
    ${n}
  </nav>
</header>`}function X(e,n="site"){return n==="site"?Ne(e):n==="stack"?Ve(e):k("navbar","(render)",`unknown variant "${n}" (known: ${Z.join(", ")})`)}var te={kind:"navbar",variants:Z,tokens:["--soft"],extract:De,render:X,apply(e,n,r,t="site"){let o=ee(e,r),i=X(n,t);return o===i?e:e.replace(o,()=>i)}};var He=(e,n)=>`<style>[data-component="${e}"]{container-type:inline-size;display:block}</style>
<div data-component="${e}">
${n}
</div>`,M=(e,n,r,t,o,i,a)=>({kind:e,name:n,category:r,variants:t,propSpecs:o,defaults:i,render:(c,s)=>He(e,a.render(c,s)),extract:(c,s)=>a.extract(c,s??"catalog")});var Me=`<style>
[data-component="navbar"]{border-bottom:1px solid var(--line,rgba(0,0,0,.15));padding:14px 20px;display:flex;align-items:baseline;gap:14px}
[data-component="navbar"] .brand{text-decoration:none;font-family:var(--display,Georgia,serif);font-size:1.05rem}
[data-component="navbar"] .brand strong{font-weight:650}
[data-component="navbar"] nav{margin-inline-start:auto;display:flex;gap:10px}
[data-component="navbar"] nav a{text-decoration:none;font-family:var(--label,system-ui,sans-serif);font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;color:var(--soft,rgba(0,0,0,.6))}
[data-component="navbar"] nav a:hover{color:var(--accent,currentColor)}
</style>`,ne=(()=>{let e=M("navbar","Navigation","Headers",["site","stack"],[{name:"name",tier:"recommended",type:"text",label:"Business name",description:"The business name the header opens every page with."},{name:"links",tier:"recommended",type:"list",label:"Nav items",item:{name:"link",tier:"recommended",type:"text",label:"Link",description:"One menu entry \u2014 the label shown in the nav and the anchor it opens."},description:"The menu across the top, in order \u2014 each entry's label and the section it scrolls to."},{name:"craftUpper",tier:"advanced",type:"text",label:"Craft line (small caps)",description:"The small-caps craft line beside the name \u2014 the trade, in capitals."}],()=>({brandHref:"#top",mark:"AK",name:"Anushka's Kitchen",craftUpper:"LUXURY CAKES",navLabel:"Site",links:[{label:"Story",href:"#story"}]}),te),n=e.render;return e.render=(r,t)=>Me+n(r,t),e})();var V=["atelier","centered","split","editorial","ledger"],We={atelier:"section.hero.atelier{display:flex;flex-direction:column;gap:30px;max-width:760px}",centered:"section.hero.centered{display:flex;flex-direction:column;align-items:center;text-align:center}",split:"section.hero.split{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}",editorial:"section.hero.editorial{display:grid;gap:34px}",ledger:"section.hero.ledger{display:grid;gap:26px;border-left:3px solid var(--accent);padding-left:26px}"},_e=/<section class="hero[^"]*">[\s\S]*?<\/section>/,Be=/<p class="kicker">([\s\S]*?)<\/p>/,qe=/<h1>([\s\S]*?)<\/h1>/,Fe=/<p class="lede">([\s\S]*?)<\/p>/,Ue=/<div class="facts mono">\s*<span>([\s\S]*?)<\/span>/,Ge=/<a class="(btn[^"]*)" href="([^"]*)">([^<]*)<\/a>/g;function re(e,n){return H(e,_e,"hero",n)}function oe(e,n){let r=/<section class="hero/.test(e)&&/^<section class="hero/.test(e.trim())?e:re(e,n),t=r.match(/<section class="(hero[^"]*)"/)?.[1];t||k("hero",n,"section class not found");let o=t.split(/\s+/);(o[0]!=="hero"||o.length!==2)&&k("hero",n,`class "${t}" is not "hero <variant>"`);let i=V.find(s=>s===o[1]);i||k("hero",n,`unknown variant "${o[1]}"`);let a=(s,h)=>{let m=r.match(s);return(!m||m[1]===void 0)&&k("hero",n,`field "${h}" not found`),m[1]},c=[...r.matchAll(Ge)].map(s=>({cls:v(s[1]),href:s[2],label:v(s[3])}));return c.length||k("hero",n,"no actions found"),{variant:i,veil:r.includes('class="hero-veil"'),kicker:v(a(Be,"kicker")),headline:v(a(qe,"headline")),lede:v(a(Fe,"lede")),credentials:v(a(Ue,"credentials")),actions:c}}function ae(e){let n=e.actions.map(t=>`      <a class="${u(t.cls)}" href="${t.href}">${u(t.label)}</a>`).join(`
`),r=e.veil?`      <div class="hero-veil" aria-hidden="true"></div>
`:"";return`<section class="hero ${e.variant}">
`+r+`    <p class="kicker">${u(e.kicker)}</p>
    <h1>${u(e.headline)}</h1>
    <p class="lede">${u(e.lede)}</p>
    <div class="facts mono">
      <span>${u(e.credentials)}</span>
    </div>
    <div class="actions">
${n}
    </div>
  </section>`}function ie(e){let n=`<style>${We[e.variant]}</style>`;return ae(e).replace(`<section class="hero ${e.variant}">
`,`<section class="hero ${e.variant}">
      ${n}
`)}function Ke(e,n){return oe(e,n).variant}function Je(e,n,r,t){let o=t??n.variant;V.includes(o)||k("hero",r,`unknown variant "${o}" (known: ${V.join(", ")})`);let i=re(e,r);if(Ke(i,r)===o)return e;let a=ie({...n,variant:o});return i===a?e:e.replace(i,()=>a)}var se={kind:"hero",variants:V,tokens:["--accent","--soft"],extract:oe,render:(e,n)=>{let r=n??e.variant;return V.includes(r)||k("hero","(render)",`unknown variant "${n}"`),ie({...e,variant:r})},apply:(e,n,r,t)=>Je(e,n,r,t),renderShipped:ae};var Ye={arch:'<svg viewBox="0 0 400 500" style="right:4%;top:12%;width:min(38%,340px);opacity:.9" aria-hidden="true"><path d="M200 40 C 90 40 40 140 40 250 L 40 460 L 360 460 L 360 250 C 360 140 310 40 200 40 Z" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".55"/><path d="M200 80 C 120 80 80 160 80 255 L 80 460" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".35"/><circle cx="200" cy="190" r="52" fill="var(--accent)" opacity=".12"/><circle cx="200" cy="190" r="26" fill="var(--accent)" opacity=".2"/></svg>',sun:'<svg viewBox="0 0 300 300" style="right:6%;top:8%;width:min(30%,260px)" aria-hidden="true"><circle cx="150" cy="150" r="70" fill="var(--accent)" opacity=".14"/><circle cx="150" cy="150" r="46" fill="var(--accent)" opacity=".2"/><line x1="150" y1="14" x2="150" y2="46" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="150" y1="254" x2="150" y2="286" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="14" y1="150" x2="46" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="254" y1="150" x2="286" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="54" y1="54" x2="77" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="223" y1="223" x2="246" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="246" y1="54" x2="223" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="77" y1="223" x2="54" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/></svg>',waves:'<svg viewBox="0 0 600 240" style="left:0;bottom:0;width:100%;opacity:.5" aria-hidden="true" preserveAspectRatio="none"><path d="M0 160 C 100 100 200 220 300 160 C 400 100 500 220 600 160 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".08"/><path d="M0 190 C 100 130 200 250 300 190 C 400 130 500 250 600 190 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".12"/><path d="M0 120 C 100 60 200 180 300 120 C 400 60 500 180 600 120" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".3"/></svg>',grid:'<svg viewBox="0 0 400 400" style="right:4%;top:10%;width:min(32%,300px);opacity:.5" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="70" y1="0" x2="70" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="140" y1="0" x2="140" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="210" y1="0" x2="210" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="280" y1="0" x2="280" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="350" y1="0" x2="350" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="70" x2="400" y2="70" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="140" x2="400" y2="140" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="210" x2="400" y2="210" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="280" x2="400" y2="280" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="350" x2="400" y2="350" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><circle cx="210" cy="210" r="90" fill="none" stroke="var(--accent)" stroke-width="1.4" opacity=".5"/><circle cx="210" cy="210" r="60" fill="var(--accent)" opacity=".08"/></svg>'},Xe={atelier:"arch",centered:"sun",split:"grid",editorial:"waves",ledger:"grid"},ce=(()=>{let e=M("hero","Hero Section","Sections",["atelier","centered","split","editorial","ledger"],[{name:"headline",tier:"recommended",type:"text",label:"Headline",description:"The page's opening line \u2014 the largest words on the site, set as the h1."},{name:"lede",tier:"recommended",type:"longtext",label:"Lede",description:"The sentence under the headline \u2014 what you do, in one breath."},{name:"variant",tier:"recommended",type:"enum",label:"Chrome",options:["atelier","centered","split","editorial","ledger"],description:"Which chrome dresses the hero \u2014 the layout and ornament the headline sits in."},{name:"veil",tier:"advanced",type:"enum",label:"Veil",options:["on","off"],description:"A soft accent glow layered behind the headline \u2014 'off' keeps the background plain."}],()=>({variant:"atelier",veil:!1,kicker:"THE MAKING",headline:"Rooms that hold lives.",lede:"Measured, made, handed over.",credentials:"SINCE 2012",actions:[{cls:"btn primary",href:"#contact",label:"Begin with a plan"}]}),se),n=e.render;return e.render=(r,t)=>{let o=n(r,t),i=t??r.variant??"atelier",a=Ye[Xe[i]??"arch"]??"";return o.replace(/(<section class="hero [^"]*">)/,`$1
      <div class="hero-art">${a}</div>`)},e})();var S={xs:480,sm:768,md:1024,lg:1280,xl:1536};var d=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),g=e=>e.split("&quot;").join('"').split("&lt;").join("<").split("&gt;").join(">").split("&amp;").join("&"),le=e=>String(e).replace(/\B(?=(\d{3})+(?!\d))/g,","),z=(e,n)=>`<style>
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
    @media (max-width: ${S.xs}px) { & { padding-inline: 2px; } }
  }
}
@layer nn-${e} {
${n}
}
</style>
<section class="nn-${e}" data-component="${e}">`,A=e=>"</section>";var Ze=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title, shown with the chapter marker."},{name:"stats",tier:"recommended",type:"enum",label:"Stat rows",options:["two","three"],description:"How many rows the strip carries \u2014 two for a quiet practice, three when the numbers earn the space."},{name:"numeralScale",tier:"advanced",type:"range",label:"Numeral size (rem)",range:[1.6,3.4],step:.1,unit:"rem",description:"How large the stat numerals render, in rem."}],de={kind:"proof",name:"Stats",category:"Sections",variants:["rows"],propSpecs:Ze,defaults:()=>({heading:"The practice",stats:[{value:"8,145",label:"people follow the work"},{value:"73",label:"reels published"}]}),render:(e,n)=>{if(n!==void 0&&n!=="rows")throw new f(`citizen "proof": unknown variant "${n}" (known: "rows")`);let r=e,t=(r.stats??[]).map(o=>`    <p class="proof-row"><strong>${d(o.value)}</strong><span>${d(o.label)}</span></p>`).join(`
`);return z("proof",`.nn-proof {
  & .proof-row {
    display: flex;
    align-items: baseline;
    gap: 16px;
    padding: 14px 0;
    border-bottom: 1px solid var(--line, rgba(0,0,0,.12));
    margin: 0;
    & strong { font-weight: 400; font-size: clamp(1.9rem, 3.6vw, ${r.numeralScale??2.6}rem); line-height: 1; min-width: 3.2ch; }
    & span { font-family: var(--label, system-ui, sans-serif); font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); }
  }
  /* a real :has: hover any row and the chapter marker takes the accent */
  &:has(.proof-row:hover) .band-title::after { background: var(--accent, currentColor); flex-basis: 72px; }
  @media (max-width: ${S.xs}px) { & .proof-row { gap: 10px; } }
}`)+`
  <h2 class="band-title">${d(r.heading)}</h2>
${t}
${A("proof")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new f(`citizen "proof" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let n=g(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),r=[...e.matchAll(/<p class="proof-row"><strong>([^<]*)<\/strong><span>([^<]*)<\/span><\/p>/g)].map(t=>({value:g(t[1]??""),label:g(t[2]??"")}));return{heading:n,stats:r}}};var Qe=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The section's title, drawn above the chapters with the marker beneath it."},{name:"chapters",tier:"recommended",type:"longtext",label:"Chapters",description:"The chapter bodies \u2014 each heading in small caps, its lines of prose beneath."},{name:"chapterMarker",tier:"advanced",type:"enum",label:"Chapter marker",options:["tick","none"],description:"The short accent tick under the title \u2014 'none' hides it for a quieter section."}],pe={kind:"story",name:"Text Section",category:"Sections",variants:["chapters"],propSpecs:Qe,defaults:()=>({heading:"How we work",chapters:[{heading:"The making",lines:["A measured survey first.","Nothing is bought before the plan is agreed on paper."]}]}),render:(e,n)=>{if(n!==void 0&&n!=="chapters")throw new f(`citizen "story": unknown variant "${n}" (known: "chapters")`);let r=e,t=r.chapterMarker==="none"?"display:none":'content:"";height:1px;flex:0 0 44px;background:var(--accent-soft,rgba(0,0,0,.15))',o=(r.chapters??[]).map(i=>`    <h3>${d(i.heading)}</h3>
${(i.lines??[]).map(a=>`    <p>${d(a)}</p>`).join(`
`)}`).join(`
`);return z("story",`.nn-story {
  & .band-title {
    &::after { ${t} }
    /* a real :has: a chapter heading directly after the title tightens the gap */
    &:has(+ h3) { margin-block-end: 12px; }
  }
  & h3 { font-family: var(--label, system-ui, sans-serif); font-size: .78rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); margin: 26px 0 8px; }
  & h3:first-of-type { margin-top: 0; }
  & p { margin: 0 0 14px; line-height: 1.72; }
}`)+`
  <h2 class="band-title">${d(r.heading)}</h2>
${o}
${A("story")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new f(`citizen "story" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let n=g(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),r=[...e.matchAll(/<h3>([^<]*)<\/h3>\n((?: {4}<p>[^<]*<\/p>\n?)+)/g)].map(t=>({heading:g(t[1]??""),lines:[...(t[2]??"").matchAll(/<p>([^<]*)<\/p>/g)].map(o=>g(o[1]??""))}));return{heading:n,chapters:r}}};var et=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The promise line above the ledger \u2014 what the practice takes on."},{name:"items",tier:"recommended",type:"longtext",label:"Ledger entries",description:"Each entry is a name over a line: the service in small caps, its one-sentence description below."},{name:"accentEdge",tier:"advanced",type:"enum",label:"Entry edge",options:["bottom","left"],law:"laws-over-taste",description:"Where the accent rule sits \u2014 a hairline under each entry, or a bar down the name's left edge."}],fe={kind:"ledger",name:"Services List",category:"Sections",variants:["ledger"],propSpecs:et,defaults:()=>({heading:"What we take on",items:[{name:"Full homes",line:"Concept to handover, one accountable team."}]}),render:(e,n)=>{if(n!==void 0&&n!=="ledger")throw new f(`citizen "ledger": unknown variant "${n}" (known: "ledger")`);let r=e,t=r.accentEdge==="left"?".nn-ledger dt{border-inline-start:3px solid var(--accent,currentColor);padding-inline-start:10px}":".nn-ledger dd{border-bottom:1px solid var(--line,rgba(0,0,0,.12));padding-bottom:16px}",o=(r.items??[]).map(i=>`      <dt>${d(i.name)}</dt>
      <dd>${d(i.line)}</dd>`).join(`
`);return z("ledger",`.nn-ledger {
  margin: 22px 0 0;
  display: grid;
  & dt { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); padding-top: 16px; transition: color .2s; }
  & dd { margin: 6px 0 0; }
  /* a real :has: hovering an entry returns its name to full ink */
  &:has(dd:hover) dt { color: var(--ink, currentColor); }
  ${t}
}`)+`
  <h2 class="band-title">${d(r.heading)}</h2>
    <dl class="ledger nn-ledger">
${o}
    </dl>
${A("ledger")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new f(`citizen "ledger" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let n=g(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),r=[...e.matchAll(/<dt>([^<]*)<\/dt>\n {6}<dd>([^<]*)<\/dd>/g)].map(t=>({name:g(t[1]??""),line:g(t[2]??"")}));return{heading:n,items:r}}};var _=["grid","masonry","carousel"],tt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The gallery's title, set above the reel grid."},{name:"reels",tier:"recommended",type:"longtext",label:"Reel paths",description:"Reel paths from your media folder, one per line \u2014 each video shows 4:5 inside the grid."},{name:"quotes",tier:"recommended",type:"longtext",label:"Quotes",description:"Captions worth keeping \u2014 each shows its text, the like count, and the month posted."},{name:"columns",tier:"advanced",type:"number",label:"Grid columns",range:[1,3],description:"How many reels share a row \u2014 one stacked column up to three abreast; in the carousel, how many show per view."},{name:"autoplay",tier:"advanced",type:"enum",label:"Autoplay",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 the strip drifts a reel at a time until the visitor hovers or focuses it."},{name:"arrows",tier:"advanced",type:"enum",label:"Arrows",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 prev and next arrows ride the strip; without script it still scrolls by wheel or touch."}],me="  & video { width: 100%; aspect-ratio: 4/5; object-fit: cover; display: block; border-radius: 4px; border: 1px solid var(--line, rgba(0,0,0,.12)); background: var(--card, transparent); }",ge="  & .reel-quote { margin: 22px 0 0; & blockquote { margin: 0 0 6px; font-style: italic; } & figcaption { font-family: var(--label, system-ui, sans-serif); font-size: 11.5px; letter-spacing: .12em; color: var(--soft, rgba(0,0,0,.55)); } }",he={kind:"feed",name:"Gallery",category:"Media",variants:[..._],propSpecs:tt,defaults:()=>({heading:"From the feed",reels:[],quotes:[{text:"A caption worth reading, from the real feed.",likes:12,when:"Jul 2026"}],autoplay:"off",arrows:"off"}),render:(e,n)=>{let r=n??"grid";if(!_.includes(r))throw new f(`citizen "feed": unknown layout "${n}" (known: ${_.join(", ")})`);let t=e,o=Math.min(Math.max(t.columns??2,1),3),i=x=>String(x??"off")==="on",a=i(t.autoplay),c=i(t.arrows),s=(t.reels??[]).map((x,$)=>`        <figure class="reel">
          <video controls muted playsinline preload="metadata" aria-label="${d(t.reelLabels?.[$]||`Reel ${$+1}`)}">
            <source src="${d(x)}" type="video/mp4">
          </video>
        </figure>`).join(`
`),h=(t.quotes??[]).map(x=>`      <figure class="reel-quote">
        <blockquote><p>${d(x.text)}</p></blockquote>
        <figcaption>&#9825; ${le(x.likes)} &middot; ${d(x.when)}</figcaption>
      </figure>`).join(`
`),m="",l="";if(r==="grid")m=`  & .reel-grid {
    --nn-feed-cols: ${o};
    display: grid;
    gap: 18px;
    grid-template-columns: repeat(var(--nn-feed-cols), 1fr);
    @container (max-width: 559px) { & { grid-template-columns: 1fr; } }
    @media (max-width: ${S.xs}px) { & { gap: 12px; } }
  }
  & .reel { margin: 0; }`,l=`  <h2 class="band-title">${d(t.heading)}</h2>
  <div class="reel-grid">
${s}
  </div>
${h}`;else if(r==="masonry")m=`  & .reel-grid {
    --nn-feed-cols: ${o};
    column-count: var(--nn-feed-cols);
    column-gap: 18px;
    @container (max-width: 559px) { & { column-count: 1; } }
  }
  & .reel { margin: 0 0 18px; break-inside: avoid; }`,l=`  <h2 class="band-title">${d(t.heading)}</h2>
  <div class="reel-grid">
${s}
  </div>
${h}`;else{m=`  & .car { position: relative; }
  & .car-strip {
    --nn-feed-cols: ${o};
    display: flex;
    gap: 18px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-behavior: smooth;
    padding-bottom: 4px;
    @container (max-width: 559px) { & .reel { flex-basis: 86%; } }
  }
  & .car-strip .reel { flex: 0 0 calc((100% - (var(--nn-feed-cols) - 1) * 18px) / var(--nn-feed-cols)); scroll-snap-align: start; margin: 0; }
${c?`  & .car-arrow {
    position: absolute; top: 50%; transform: translateY(-50%); z-index: 2;
    width: 34px; height: 34px; border-radius: 50%; cursor: pointer;
    background: var(--card, #fff); border: 1px solid var(--line, rgba(0,0,0,.12));
    color: var(--ink, inherit); font-size: 18px; line-height: 1;
    display: flex; align-items: center; justify-content: center;
  }
  & .car-prev { left: -12px; }
  & .car-next { right: -12px; }
`:""}  & .reel { margin: 0; }`;let $=c?`  <button class="car-arrow car-prev" type="button" aria-label="Previous reels">\u2039</button>
  <button class="car-arrow car-next" type="button" aria-label="Next reels">\u203A</button>
`:"",p="";if(c||a){let y=[];c&&y.push('document.addEventListener("click",function(e){var b=e.target.closest?e.target.closest(".nn-feed .car-arrow"):null;if(!b)return;var st=b.closest(".nn-feed").querySelector(".car-strip");var t=st?st.querySelector(".reel"):null;if(t)st.scrollBy({left:(b.classList.contains("car-prev")?-1:1)*(t.getBoundingClientRect().width+18),behavior:"smooth"});});'),a&&y.push('setInterval(function(){if(s.matches(":hover")||s.matches(":focus-within"))return;var t=s.querySelector(".reel");if(!t)return;var m=s.scrollWidth-s.clientWidth;if(m<=0)return;var n=s.scrollLeft+t.getBoundingClientRect().width+18;s.scrollTo({left:n>m?0:n,behavior:"smooth"});},4000);'),p=`  <script>(function(){var f=document.currentScript.closest(".nn-feed");var s=f?f.querySelector(".car-strip"):null;if(!s)return;${y.join("")}})();<\/script>
`}return l=`  <h2 class="band-title">${d(t.heading)}</h2>
  <div class="car${a?" car-play":""}">
  <div class="car-strip">
${s}
  </div>
${$}</div>
${h}`,z("feed",`.nn-feed {
${m}
${me}
${ge}
}`)+`
${l}
${p}${A("feed")}`}return z("feed",`.nn-feed {
${m}
${me}
${ge}
}`)+`
${l}
${A("feed")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new f(`citizen "feed" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let n=g(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),r=[...e.matchAll(/<source src="([^"]+)" type="video\/mp4">/g)].map(s=>s[1]??""),t=[...e.matchAll(/<video [^>]*aria-label="([^"]*)">/g)].map(s=>g(s[1]??"")),o=[...e.matchAll(/<blockquote><p>([\s\S]*?)<\/p><\/blockquote>\s*<figcaption>&#9825; ([\d,]+) &middot; ([^<&]+)<\/figcaption>/g)].map(s=>({text:g((s[1]??"").replace(/<br\s*\/?>/g,`
`)),likes:Number((s[2]??"0").replace(/,/g,"")),when:(s[3]??"").trim()})),i=Number(e.match(/--nn-feed-cols:\s*(\d+)/)?.[1]??2),a=e.includes("car-play")?"on":"off",c=e.includes("car-arrow")?"on":"off";return{heading:n,reels:r,reelLabels:t,quotes:o,columns:i,autoplay:a,arrows:c}}};var nt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the booking form."},{name:"note",tier:"recommended",type:"longtext",label:"Intro note",description:"The one-line promise under the title \u2014 what writing in earns the visitor."},{name:"cta",tier:"recommended",type:"text",label:"Button text",description:"The submit button's text \u2014 the words the visitor presses to send the form."},{name:"whatsapp",tier:"recommended",type:"text",label:"WhatsApp digits",description:"The number the WhatsApp link dials \u2014 digits only."},{name:"fieldStyle",tier:"advanced",type:"enum",label:"Field style",options:["underline","boxed"],law:"laws-over-taste",description:"How the fields draw \u2014 a quiet underline, or a boxed outline with rounded corners."}],ue={kind:"contact",name:"Contact Form",category:"Forms",variants:["form"],propSpecs:nt,defaults:()=>({heading:"Say hello",note:"Write two lines \u2014 the reply comes the same day.",cta:"Say hello",whatsapp:"919876543210"}),render:(e,n)=>{if(n!==void 0&&n!=="form")throw new f(`citizen "contact": unknown variant "${n}" (known: "form")`);let r=e;return z("contact",`.nn-contact {
  & .book-form {
    display: grid;
    gap: 16px;
    max-width: 520px;
    margin-top: 24px;
    & .form-label { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .18em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); transition: color .2s; }
    & .form-field { width: 100%; margin-top: 6px; font: inherit; color: inherit; background: transparent; transition: border-color .25s; }
    & .form-field {
      ${r.fieldStyle==="boxed"?"border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; padding: 10px 12px;":"border: none; border-bottom: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 0; padding: 10px 2px;"}
    }
    & .form-field:focus { outline: none; border-color: var(--accent, currentColor); box-shadow: 0 1px 0 var(--accent, currentColor); }
    /* a real :has: the label above the focused field takes the accent */
    & .form-label:has(+ .form-field:focus) { color: var(--accent, currentColor); }
    & .form-submit { justify-self: start; margin-top: 4px; padding: 12px 28px; font: inherit; font-size: 15px; color: var(--paper, #fff); background: var(--accent, #333); border: 1px solid var(--accent, currentColor); border-radius: 100px; cursor: pointer; }
  }
  & .book-alt { color: var(--soft, rgba(0,0,0,.55)); font-size: .95rem; }
}`)+`
  <h2 class="band-title">${d(r.heading)}</h2>
    <p>${d(r.note)}</p>
    <form class="book-form" novalidate>
      <label class="form-label" for="nn-contact-name">Your name</label>
      <input class="form-field" id="nn-contact-name" name="name" type="text" aria-describedby="nn-contact-error" required>
      <label class="form-label" for="nn-contact-need">What do you need</label>
      <input class="form-field" id="nn-contact-need" name="need" type="text" aria-describedby="nn-contact-error" required>
      <output class="form-error" id="nn-contact-error" role="alert"></output>
      <button class="form-submit" type="submit">${d(r.cta)}</button>
    </form>
    <p class="book-alt">Prefer to write directly? <a href="https://wa.me/${d(r.whatsapp)}">WhatsApp us</a>.</p>
${A("contact")}`},extract:e=>{if(!e.includes('class="book-form"'))throw new f(`citizen "contact" extract: the class="book-form" anchor is missing \u2014 this markup is not this citizen's render`);return{heading:g(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),note:g(e.match(/<\/h2>\s*<p>([^<]+)<\/p>/)?.[1]??""),cta:g(e.match(/<button class="form-submit"[^>]*>([^<]+)<\/button>/)?.[1]??""),whatsapp:e.match(/https:\/\/wa\.me\/(\d+)/)?.[1]??""}}};var rt=[{name:"mark",tier:"recommended",type:"text",label:"Footer mark",description:"The closing line of every page \u2014 the studio's name and city, in soft ink."},{name:"phone",tier:"recommended",type:"text",label:"Phone",description:"The number shown at the close, linked to WhatsApp with the same digits."},{name:"igHandle",tier:"advanced",type:"text",label:"Instagram handle",description:"The Instagram profile linked after the phone \u2014 the handle without the @."}],ye={kind:"footer",name:"Footer",category:"Footer",variants:["closing"],propSpecs:rt,defaults:()=>({mark:"The Studio \xB7 The City",phone:"+91 98765 43210",igHandle:"thestudio"}),render:(e,n)=>{if(n!==void 0&&n!=="closing")throw new f(`citizen "footer": unknown variant "${n}" (known: "closing")`);let r=e,t=r.phone.replace(/\D/g,""),o=r.igHandle?` &middot; <a class="foot-ig" href="https://www.instagram.com/${d(r.igHandle)}/">@${d(r.igHandle)}</a>`:"";return`<style>
.nn-footer{container-type:inline-size;display:block;border-top:1px solid var(--line,rgba(0,0,0,.15));padding:34px 20px 52px;color:var(--soft,rgba(0,0,0,.55));font-size:13.5px}
.nn-footer p{margin:0 0 8px}
.nn-footer a{color:inherit}
</style>
<footer class="nn-footer" data-component="footer">
  <p class="foot-mark">${d(r.mark)}</p>
  <p class="foot-links">WhatsApp <a class="foot-tel" href="https://wa.me/${t}">${d(r.phone)}</a>${o}</p>
</footer>`},extract:e=>{if(!e.includes('class="foot-mark"'))throw new f(`citizen "footer" extract: the class="foot-mark" anchor is missing \u2014 this markup is not this citizen's render`);return{mark:g(e.match(/class="foot-mark">([^<]*)<\/p>/)?.[1]??""),phone:g(e.match(/class="foot-tel"[^>]*>([^<]+)<\/a>/)?.[1]??""),igHandle:e.match(/class="foot-ig" href="https:\/\/www\.instagram\.com\/([^"/]+)\/">/)?.[1]??""}}};var B=["free","arch","circle"],ot=[{name:"src",tier:"recommended",type:"media",label:"Picture",accept:["image/jpeg","image/png","image/webp","image/gif"],description:"The picture's site-relative path \u2014 assets/studio/\u2026 from the Kiln, or instagram/\u2026 from the harvest. No https:// links: a picture lives on the site."},{name:"alt",tier:"recommended",type:"text",label:"Alt text",required:!0,description:"What the picture shows, in words \u2014 the honesty law. An unnamed picture does not enter the page; say what a visitor would see."},{name:"shape",tier:"recommended",type:"enum",label:"Shape",options:[...B],description:"The frame the picture wears \u2014 free stands square, arch carries the house's rounded vault, circle rounds it to a coin."},{name:"focal",tier:"advanced",type:"text",label:"Focal point",description:"Where the picture's centre sits when the shape must crop it \u2014 'X% Y%'; '50% 30%' keeps a face high inside the arch."}],be={kind:"image",name:"Image",category:"Media",variants:["frame"],propSpecs:ot,defaults:()=>({src:"",alt:"The picture's name, in one honest line.",shape:"arch",focal:""}),render:(e,n)=>{if(n!==void 0&&n!=="frame")throw new f(`citizen "image": unknown variant "${n}" (known: "frame")`);let r=e,t=B.includes(r.shape)?r.shape:void 0;if(!t)throw new f(`citizen "image": unknown shape "${String(r.shape)}" (known: ${B.join(", ")})`);let o=String(r.alt??""),i=String(r.focal??"").trim(),a=i?` style="object-position: ${d(i)}"`:"",c=String(r.src??"").trim()===""?`  <figure class="pic shape-${t} pic-empty" role="img" aria-label="${d(o)}"></figure>`:`  <figure class="pic shape-${t}">
    <img src="${d(r.src)}" alt="${d(o)}" loading="lazy"${a}>
  </figure>`;return z("image",`.nn-image {
  & .pic { margin: 0; }
  & .pic img, & .pic.pic-empty { width: 100%; display: block; object-fit: cover; }
  & .shape-free img, & .shape-free.pic-empty { aspect-ratio: 4/3; border-radius: 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-arch img, & .shape-arch.pic-empty { aspect-ratio: 3/4; border-radius: 999px 999px 6px 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-circle img, & .shape-circle.pic-empty { aspect-ratio: 1/1; border-radius: 50%; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .pic-empty {
    background: repeating-linear-gradient(45deg, transparent 0 9px, var(--accent-soft, rgba(0,0,0,.05)) 9px 18px);
  }
  @media (max-width: ${S.xs}px) { & .pic { margin-inline: 2px; } }
}`)+`
${c}
${A("image")}`},extract:(e,n)=>{let r=n??"catalog";if(!e.includes('data-component="image"'))throw new f(`citizen "image" extract [${r}]: the data-component="image" anchor is missing \u2014 this markup is not this citizen's render`);let t=e.match(/<figure[^>]*class="pic shape-(free|arch|circle)/)?.[1];if(!t)throw new f(`citizen "image" extract [${r}]: no shape class found \u2014 this markup is not this citizen's render`);let o=e.match(/<img ([^>]*)>/)?.[1]??"",i=(h,m)=>h.match(new RegExp(`${m}="([^"]*)"`))?.[1],a=i(o,"alt")??e.match(/aria-label="([^"]*)"/)?.[1]??"",c=i(o,"src")??"",s=(e.match(/object-position:\s*([^"]+)/)?.[1]??"").trim();return{src:g(c),alt:g(a),shape:t,focal:g(s)}}};var xe=new Map([ne,ce,de,pe,fe,he,ue,ye,be].map(e=>[e.kind,e]));function we(e){let n=xe.get(e);if(!n)throw new Error(`catalog: no citizen named "${e}" \u2014 the known kinds are: ${at().join(", ")}`);return n}function at(){return[...xe.keys()]}var D={beauty:{label:"Beauty & Bridal",light:{paper:"#faf6f1",ink:"#2b2420",soft:"#6f6259",accent:"#9c5a4c","accent-soft":"rgba(156,90,76,.14)",line:"rgba(43,36,32,.16)",card:"#fffdf9"},dark:{paper:"#191412",ink:"#ede4da",soft:"#a89a8e",accent:"#d29486","accent-soft":"rgba(210,148,134,.13)",line:"rgba(237,228,218,.18)",card:"#221b18"}},interiors:{label:"Interiors & Spaces",light:{paper:"#f4f1ea",ink:"#3b3126",soft:"#857b6e",accent:"#a98d5f","accent-soft":"rgba(169,141,95,.15)",line:"rgba(59,49,38,.18)",card:"#fffdf6"},dark:{paper:"#1c1915",ink:"#e4dcc8",soft:"#a39a8a",accent:"#c9ae7c","accent-soft":"rgba(201,174,124,.14)",line:"rgba(228,220,200,.2)",card:"#262119"}},wellness:{label:"Nutrition & Mind",light:{paper:"#f5f7f2",ink:"#26332b",soft:"#66756c",accent:"#4f7a5e","accent-soft":"rgba(79,122,94,.14)",line:"rgba(38,51,43,.17)",card:"#fdfefb"},dark:{paper:"#151b17",ink:"#e2e8df",soft:"#93a298",accent:"#8fb99e","accent-soft":"rgba(143,185,158,.13)",line:"rgba(226,232,223,.19)",card:"#1c2420"}},coaching:{label:"Coaching & Movement",light:{paper:"#faf7f0",ink:"#23211c",soft:"#6e6a60",accent:"#a07d22","accent-soft":"rgba(160,125,34,.15)",line:"rgba(35,33,28,.16)",card:"#fffdf7"},dark:{paper:"#181613",ink:"#ece7da",soft:"#a29b8c",accent:"#d3ac4e","accent-soft":"rgba(211,172,78,.14)",line:"rgba(236,231,218,.19)",card:"#201d18"}},bakes:{label:"Bakes & Cakes",light:{paper:"#fbf6ec",ink:"#35281e",soft:"#77664f",accent:"#b4763b","accent-soft":"rgba(180,118,59,.15)",line:"rgba(53,40,30,.17)",card:"#fffdf6"},dark:{paper:"#1a1410",ink:"#f0e6d6",soft:"#a8977f",accent:"#d19a5e","accent-soft":"rgba(209,154,94,.14)",line:"rgba(240,230,214,.19)",card:"#241b14"}},estates:{label:"Real Estate",light:{paper:"#f7f6f3",ink:"#262b31",soft:"#68707a",accent:"#8c7a54","accent-soft":"rgba(140,122,84,.15)",line:"rgba(38,43,49,.16)",card:"#fefdfb"},dark:{paper:"#16191c",ink:"#e5e7e4",soft:"#98a1a8",accent:"#c0aa78","accent-soft":"rgba(192,170,120,.14)",line:"rgba(229,231,228,.19)",card:"#1d2125"}},atelier:{label:"Fashion & Atelier",light:{paper:"#fbfaf8",ink:"#1e1c1a",soft:"#6c6862",accent:"#7a3b3b","accent-soft":"rgba(122,59,59,.13)",line:"rgba(30,28,26,.15)",card:"#ffffff"},dark:{paper:"#171514",ink:"#ece8e2",soft:"#a29c93",accent:"#c07a6f","accent-soft":"rgba(192,122,111,.13)",line:"rgba(236,232,226,.18)",card:"#201d1b"}},education:{label:"Tutors & Learning",light:{paper:"#f8f7f2",ink:"#2a2d33",soft:"#6a6f78",accent:"#46617a","accent-soft":"rgba(70,97,122,.14)",line:"rgba(42,45,51,.16)",card:"#fefdfb"},dark:{paper:"#16181b",ink:"#e4e6ea",soft:"#99a0ab",accent:"#8ba6c0","accent-soft":"rgba(139,166,192,.14)",line:"rgba(228,230,234,.19)",card:"#1d2024"}},pets:{label:"Pets & Care",light:{paper:"#f7f5ef",ink:"#2e2a22",soft:"#6f6a5c",accent:"#5a6b3f","accent-soft":"rgba(90,107,63,.14)",line:"rgba(46,42,34,.16)",card:"#fefcf7"},dark:{paper:"#171612",ink:"#eae6da",soft:"#a19a88",accent:"#a9ba80","accent-soft":"rgba(169,186,128,.13)",line:"rgba(234,230,218,.18)",card:"#201e18"}}};var W=["header","sidebar-left","main","sidebar-right","footer"],ve=D,q=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),ke={single:"minmax(0, 1fr)","with-left-sidebar":"minmax(0, 280px) minmax(0, 1fr)","with-right-sidebar":"minmax(0, 1fr) minmax(0, 280px)","both-sidebars":"minmax(0, 240px) minmax(0, 1fr) minmax(0, 240px)"};function $e(e){return e==="header"?"header":e==="main"?"main":e==="sidebar-left"||e==="sidebar-right"?"aside":"div"}function it(e,n){let r=new Map;return(e??[]).map(t=>{if(t.hidden)return null;let o=n(t.kind),i=t.variant??o.variants[0]??"",a=(r.get(t.kind)??0)+1;r.set(t.kind,a);let c=t.label===void 0?"":` label="${encodeURIComponent(t.label)}"`,s=t.size?.w===void 0?"":` w="${t.size.w}"`,h=t.size?.h===void 0?"":` h="${t.size.h}"`,m=t.style===void 0?"":` style="${encodeURIComponent(JSON.stringify(t.style))}"`,l=[];t.size?.w!==void 0&&l.push(`width:${t.size.w}px`,"margin-inline:auto"),t.size?.h!==void 0&&l.push(`height:${t.size.h}px`),t.style?.align&&l.push(`text-align:${t.style.align}`),t.style?.width!==void 0&&l.push(`max-width:${t.style.width}px`,"margin-inline:auto"),t.style?.pad!==void 0&&l.push(`padding:${t.style.pad}px`),t.style?.fontSize!==void 0&&l.push(`font-size:${t.style.fontSize}px`),t.style?.fontWeight!==void 0&&l.push(`font-weight:${t.style.fontWeight}`),t.style?.textColor&&l.push(`color:${t.style.textColor}`),t.style?.bg&&l.push(`background:${t.style.bg}`),t.style?.fontFamily&&l.push(`font-family:${t.style.fontFamily}`),t.style?.borderWidth&&l.push(`border:${t.style.borderWidth}px solid ${t.style.borderColor??"currentColor"}`),t.style?.radius!==void 0&&l.push(`border-radius:${t.style.radius}px`),t.style?.shadowBlur&&l.push(`box-shadow:0 2px ${t.style.shadowBlur}px rgba(0,0,0,.16)`),t.style?.opacity!==void 0&&l.push(`opacity:${t.style.opacity/100}`);let x=l.length?` style="${l.join(";")}"`:"",$=o.render(t.props,i),p=x?$.replace(/(<(?:section|div|header|footer|nav|article|main|figure|aside|blockquote|p|h[1-6]|dl|ul|ol)\b)/,`$1${x}`):$;return`<!--nn-section:${t.kind}:${i}:id="${t.kind}-${a}"${c}${s}${h}${m}-->
${p}
<!--/nn-section-->`}).filter(t=>t!==null).join(`
`)}function Se(e,n){let r=e.theme??"beauty",t=ve[r]??ve.beauty,o=p=>Object.entries(p).map(([y,O])=>`--${y}:${O}`).join(";"),i=e.palette?Object.entries(e.palette).filter(([p,y])=>p in t.light&&y!==t.light[p]).map(([p,y])=>`--${p}:${y}`):[],a=Object.entries(S).map(([p,y],O)=>`@media (max-width:${y}px){.nn-page{--nn-pad:${18-O*2}px}}`).join(`
`),c=ke[e.layout]??ke.single,s=p=>{let y=it(e.slots[p],n);return y?`<!--nn-slot:${p}-->
<${$e(p)} class="nn-slot" data-slot="${p}">
${y}
</${$e(p)}>
<!--/nn-slot:${p}-->`:""},h=p=>(e.slots[p]?.length??0)>0,m=s("header"),l=[];h("sidebar-left")&&l.push(s("sidebar-left")),l.push(s("main")),h("sidebar-right")&&l.push(s("sidebar-right"));let x=e.layout==="single"?l.join(`
`):`<div class="nn-shell">
${l.join(`
`)}
</div>`,$=s("footer");return`<!DOCTYPE html>
<html lang="en" data-theme-domain="${q(r)}" data-layout="${e.layout}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${q(e.title)}</title>
${e.description?`<meta name="description" content="${q(e.description)}">
`:""}<meta name="theme-color" content="${t.light.paper}">
<style>
@layer nn-page {
  :root {
    color-scheme: light;
    ${o(t.light)}${i.length?";"+i.join(";"):""}
    --body: Georgia, "Iowan Old Style", serif;
    --display: Georgia, "Iowan Old Style", serif;
    --label: system-ui, "Segoe UI", sans-serif;
  }
  [data-theme="dark"] {
    color-scheme: dark;
    ${o(t.dark)}
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) { color-scheme: dark; ${o(t.dark)} }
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
  .nn-shell { display: grid; grid-template-columns: ${c}; gap: 28px; align-items: start; }
  .nn-slot { min-width: 0; }
  @media (max-width: ${S.sm}px) {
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
    @media (max-width: ${S.xs}px) { section.hero { grid-template-columns: 1fr; } }
  }
  ${a}
}
</style>
</head>
<body>
<div class="nn-page">
${m}
${x}
${$}
</div>
</body>
</html>
`}var P=class extends Error{constructor(n){super(n),this.name="ParseError"}};function st(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function j(e,n){if(!st(e))throw new P(`${n}: expected an object, got ${F(e)}`);return e}function F(e){return e===null?"null":Array.isArray(e)?"an array":typeof e}function T(e,n,r={}){if(typeof e!="string")throw new P(`${n}: expected a string, got ${F(e)}`);if(r.max!==void 0&&e.length>r.max)throw new P(`${n}: longer than ${r.max} characters`);if(r.pattern!==void 0&&!r.pattern.test(e))throw new P(`${n}: malformed`);return e}function Re(e,n){if(!Array.isArray(e))throw new P(`${n}: expected an array, got ${F(e)}`);return e}function U(e,n,r={}){return T(e[n],n,r)}function G(e,n,r={}){return e[n]===void 0?void 0:T(e[n],n,r)}var ze=["single","with-left-sidebar","with-right-sidebar","both-sidebars"];function ct(e){let n=j(e,"slots");for(let t of Object.keys(n))if(!W.some(o=>o===t))throw new TypeError(`slots.${t}: unknown slot id (expected one of ${W.join(" | ")})`);let r={};for(let t of W){let o=n[t];o!==void 0&&(r[t]=Re(o,`slots.${t}`).map((i,a)=>{let c=j(i,`slots.${t}[${a}]`),s=T(c.kind,`slots.${t}[${a}].kind`,{max:60}),h=c.variant===void 0?void 0:T(c.variant,`slots.${t}[${a}].variant`,{max:40}),m=j(c.props,`slots.${t}[${a}].props`),l={kind:s,props:m};h!==void 0&&(l.variant=h);let x=c.id===void 0?void 0:T(c.id,`slots.${t}[${a}].id`,{max:60});x!==void 0&&(l.id=x);let $=c.label===void 0?void 0:T(c.label,`slots.${t}[${a}].label`,{max:200});$!==void 0&&(l.label=$);let p=c.hidden;if(p!==void 0){if(p!==!0)throw new TypeError(`slots.${t}[${a}].hidden: expected true when present`);l.hidden=!0}let y=c.locked;if(y!==void 0){if(y!==!0)throw new TypeError(`slots.${t}[${a}].locked: expected true when present`);l.locked=!0}let O=c.size;if(O!==void 0){let L=j(O,`slots.${t}[${a}].size`),E={};for(let N of["w","h"]){let R=L[N];if(R!==void 0){if(typeof R!="number"||!Number.isFinite(R)||R<120||R>5e3)throw new TypeError(`slots.${t}[${a}].size.${N}: expected 120-5000`);E[N]=R}}Object.keys(E).length&&(l.size=E)}let J=c.style;if(J!==void 0){let L=j(J,`slots.${t}[${a}].style`),E={},N=["left","center","right"];if(L.align!==void 0){let b=T(L.align,`slots.${t}[${a}].style.align`,{max:6});if(!N.includes(b))throw new TypeError(`slots.${t}[${a}].style.align: expected left|center|right`);E.align=b}for(let[b,I]of[["width",2e3],["pad",400],["fontSize",200],["fontWeight",900]]){let w=L[b];if(w!==void 0){if(typeof w!="number"||!Number.isFinite(w)||w<=0||w>I)throw new TypeError(`slots.${t}[${a}].style.${b}: expected a sane positive number`);E[b]=w}}for(let b of["textColor","bg","borderColor"]){let I=L[b];if(I!==void 0){let w=T(I,`slots.${t}[${a}].style.${b}`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(w))throw new TypeError(`slots.${t}[${a}].style.${b}: expected a color`);E[b]=w}}for(let[b,I]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let w=L[b];if(w!==void 0){if(typeof w!="number"||!Number.isFinite(w)||w<0||w>I)throw new TypeError(`slots.${t}[${a}].style.${b}: expected a sane number`);E[b]=w}}let R=L.opacity;if(R!==void 0){if(typeof R!="number"||!Number.isFinite(R)||R<0||R>100)throw new TypeError(`slots.${t}[${a}].style.opacity: expected 0-100`);E.opacity=R}let Y=L.fontFamily;if(Y!==void 0){let b=T(Y,`slots.${t}[${a}].style.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(b))throw new TypeError(`slots.${t}[${a}].style.fontFamily: expected a font family list`);E.fontFamily=b}Object.keys(E).length&&(l.style=E)}return l}))}return r}function Ae(e){try{let n=j(e,"page"),r=U(n,"title",{max:200}),t=G(n,"theme",{max:40});if(t!==void 0&&!Object.keys(D).includes(t))throw new TypeError(`theme: "${t}" is not a known world`);let o=U(n,"layout",{max:20}),i=ze.find(s=>s===o);if(!i)throw new TypeError(`layout: "${o}" is not a known layout (expected one of ${ze.join(" | ")})`);let a=G(n,"description",{max:400}),c;if(n.palette!==void 0&&n.palette!==null){let s=j(n.palette,"palette");c={};for(let[h,m]of Object.entries(s)){if(typeof m!="string")throw new TypeError(`palette.${h}: expected a string, got ${typeof m}`);c[h]=m}}return{title:r,theme:t,layout:i,slots:ct(n.slots),...a!==void 0?{description:a}:{},...c!==void 0?{palette:c}:{}}}catch(n){throw n instanceof P?new TypeError(n.message):n}}var C=(e,n)=>({law:e,message:n});function lt(e){let n=[],r=e.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]??"";if(!r)return n;let t=r.match(/<header[\s>]/i);if(!t)return n;let o=r.slice(0,t.index??0);o=o.replace(/<style[^>]*>[\s\S]*?<\/style>/gi,"").replace(/<!--[\s\S]*?-->/g,""),o=o.replace(/<a class="skip-link"[\s\S]*?<\/a>/i,"");let i=o.replace(/<[^>]+>/g,"").trim();i.length>0&&n.push(C("header",`visible content precedes the header in the body: ${i.slice(0,60)}`));let a=r.slice(t.index??0).match(/<header[^>]*>/i)?.[0]??"";return/\sstyle="[^"]*(max-)?width\s*:/i.test(a)&&n.push(C("header","the header carries an inline width constraint \u2014 its width is grammar, not style")),n}function dt(e){let n=[],r=e.replace(/<script[\s\S]*?<\/script>/gi,"");return/<h1[\s>]/i.test(r)||n.push(C("document-king","no h1 in the static markup \u2014 the name of the page is injected by script")),/<a\s[^>]*href="#[^"]+"/i.test(r)||n.push(C("document-king","no in-page link in the static markup \u2014 navigation depends on script")),(r.match(/<p[\s>]/gi)??[]).length===0&&n.push(C("document-king","no prose in the static markup \u2014 the meaning is borrowed from script")),n}function pt(e){let n=(e.match(/<h1[\s>]/gi)??[]).length;return n===1?[]:[C("single-h1",`a page announces itself once; found ${n}`)]}function ft(e,n){let r=[],o=(n??[...e.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(a=>a[1]??"").join(`
`)).replace(/@layer\s+[a-z0-9-]+\s*\{/gi,""),i=[...e.matchAll(/data-component="([a-z0-9-]+)"/gi)].map(a=>a[1]??"");for(let a of new Set(i)){let c=new RegExp(`<[^>]*data-component="${a}"[^>]*>`,"i"),s=e.match(c)?.[0]??"",h=s.match(/\bid="([^"]+)"/i)?.[1]??"",m=(s.match(/\bclass="([^"]+)"/i)?.[1]??"").split(/\s+/).filter(Boolean);if(!/container-type\s*:\s*inline-size/.test(o)){r.push(C("container",`component "${a}" has no container-type: inline-size anywhere in the stylesheet`));continue}[...o.matchAll(/([^{}]+)\{[^}]*container-type[^}]*\}/g)].some($=>{let p=$[1]??"";return p.includes(`data-component="${a}"`)||h&&p.includes(`#${h}`)||m.some(y=>p.includes(`.${y}`))})||r.push(C("container",`component "${a}" is not covered by a container-type rule`))}return r}var mt=["https://wa.me/","https://www.instagram.com/","https://instagram.com/"];function gt(e){let n=[];for(let r of e.matchAll(/(?:src|href)="(https?:\/\/[^"]+)"/gi)){let t=r[1]??"";mt.some(o=>t.startsWith(o))||n.push(C("offline",`external subresource: ${t.slice(0,80)}`))}return n}function ht(e,n,r){try{let t=n(e);return r(e,t)===e?[]:[C("byte","apply(extract(html)) drifted from html \u2014 the incision is not surgical")]}catch(t){return[C("byte",`the round trip threw: ${String(t).slice(0,90)}`)]}}var K={header:{statute:{id:"header",name:"The Header Stands Full Width",statement:"The header, if present, stands at the top of the body and takes the full width of the screen; its height is free, its width is grammar.",severity:"reject"},validate:e=>lt(e),checks:2},"document-king":{statute:{id:"document-king",name:"The Document Stays King",statement:"No script is ever required for a page to render its meaning; the static markup carries the name, the voice, the way in.",severity:"reject"},validate:e=>dt(e),checks:3},byte:{statute:{id:"byte",name:"The Byte Law",statement:"An edit that changes nothing writes nothing, and every edit proves its own incision: apply(extract(html)) is html, byte for byte.",severity:"reject"},validate:(e,n)=>ht(e,n.byte.extract,n.byte.apply),checks:1,when:e=>!!e.byte},"single-h1":{statute:{id:"single-h1",name:"One Announcement",statement:"A page announces itself exactly once \u2014 one h1, no more, no fewer.",severity:"reject"},validate:e=>pt(e),checks:1},container:{statute:{id:"container",name:"Every Component Is a Container",statement:"Every declared component declares container-type: inline-size \u2014 the pot before the weather.",severity:"reject"},validate:(e,n)=>ft(e,n.css),checks:1},offline:{statute:{id:"offline",name:"The Offline Law",statement:"No external subresources; a page's meaning survives an airplane. WhatsApp and Instagram profile links are channels, not subresources.",severity:"reject"},validate:e=>gt(e),checks:2},"laws-over-taste":{statute:{id:"laws-over-taste",name:"Laws Override Taste",statement:"The laws reject; taste merely colors. Everything not forbidden is allowed, and the forbidden is small, argued, and tested.",severity:"reject"},validate:()=>[],checks:0}},ut=Object.values(K).map(e=>e.statute),On=Object.values(K).map(e=>({id:e.statute.id,name:e.statute.name,statement:e.statute.statement}));function Ee(e,n={}){let r=[],t=0;for(let o of ut){let i=K[o.id];i.when&&!i.when(n)||(t+=i.checks,r.push(...i.validate(e,n)))}return{ok:r.length===0,violations:r,checks:t}}function Ce(e){let n;try{n=Ae(e)}catch(o){if(o instanceof TypeError)return{ok:!1,error:o.message};throw o}let r=Se(n,we),t=Ee(r);return{ok:t.ok,html:r,violations:t.violations,checks:t.checks}}var Kn=Object.fromEntries(Object.entries(D).map(([e,n])=>[e,n.label]));window.StudioEngine={composeHandler:Ce};})();
