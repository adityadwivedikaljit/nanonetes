(()=>{var g=class extends Error{};var R=e=>e.replaceAll("&#x27;","'").replaceAll("&#39;","'").replaceAll("&quot;",'"').replaceAll("&amp;","&"),w=e=>e.replaceAll("&","&amp;").replaceAll("'","&#x27;").replaceAll('"',"&quot;");function E(e,n,r){throw new g(`component "${e}" drifted in ${n}: ${r}`)}function B(e,n,r,t){let o=e.match(new RegExp(n.source,n.flags.replace("g","")));return o||E(r,t,"region not found"),o[0]}var te=["site","stack"],ne=/<header class="site[^"]*">[\s\S]*?<\/header>/,Ie=/<span class="brand-mark">([^<]*)<\/span>/,Ne=/<span><strong>([\s\S]*?)<\/strong><br>/,De=/<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">([^<]*)<\/small>/,Ve=/<a class="brand" href="([^"]*)">/,He=/<nav class="site-nav" aria-label="([^"]*)">/,Me=/<a href="([^"]*)">([^<]*)<\/a>/g;function re(e,n){return B(e,ne,"navbar",n)}function We(e,n){let r=ne.test(e)&&e.match(/^<header/)?.index===0?e:re(e,n),t=(s,b)=>{let h=r.match(s);return(!h||h[1]===void 0)&&E("navbar",n,`field "${b}" not found`),h[1]},o=r.match(He);o||E("navbar",n,'field "nav" not found');let i=o.index+o[0].length,a=r.indexOf("</nav>",i);a<0&&E("navbar",n,'field "nav" not closed');let c=[...r.slice(i,a).matchAll(Me)].map(s=>({href:R(s[1]),label:R(s[2])}));return c.length||E("navbar",n,"nav has no links"),{brandHref:R(t(Ve,"brand href")),mark:R(t(Ie,"mark")),name:R(t(Ne,"name")),craftUpper:R(t(De,"craft")),navLabel:R(o[1]),links:c}}function _e(e){let n=e.links.map(r=>`<a href="${w(r.href)}">${w(r.label)}</a>`).join("");return`<header class="site">
  <a class="brand" href="${w(e.brandHref)}"><span class="brand-mark">${w(e.mark)}</span>
    <span><strong>${w(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${w(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${w(e.navLabel)}">
    ${n}
  </nav>
</header>`}function Be(e){let n=e.links.map(t=>`<a href="${w(t.href)}">${w(t.label)}</a>`).join("");return`<header class="site stack">
  <style>header.site.stack{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}header.site.stack .site-nav{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}</style>
  <a class="brand" href="${w(e.brandHref)}"><span class="brand-mark">${w(e.mark)}</span>
    <span><strong>${w(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${w(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${w(e.navLabel)}">
    ${n}
  </nav>
</header>`}function ee(e,n="site"){return n==="site"?_e(e):n==="stack"?Be(e):E("navbar","(render)",`unknown variant "${n}" (known: ${te.join(", ")})`)}var oe={kind:"navbar",variants:te,tokens:["--soft"],extract:We,render:ee,apply(e,n,r,t="site"){let o=re(e,r),i=ee(n,t);return o===i?e:e.replace(o,()=>i)}};var qe=(e,n)=>`<style>[data-component="${e}"]{container-type:inline-size;display:block}</style>
<div data-component="${e}">
${n}
</div>`,q=(e,n,r,t,o,i,a)=>({kind:e,name:n,category:r,variants:t,propSpecs:o,defaults:i,render:(c,s)=>qe(e,a.render(c,s)),extract:(c,s)=>a.extract(c,s??"catalog")});var Fe=`<style>
[data-component="navbar"]{border-bottom:1px solid var(--line,rgba(0,0,0,.15));padding:14px 20px;display:flex;align-items:baseline;gap:14px}
[data-component="navbar"] .brand{text-decoration:none;font-family:var(--display,Georgia,serif);font-size:1.05rem}
[data-component="navbar"] .brand strong{font-weight:650}
[data-component="navbar"] nav{margin-inline-start:auto;display:flex;gap:10px}
[data-component="navbar"] nav a{text-decoration:none;font-family:var(--label,system-ui,sans-serif);font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;color:var(--soft,rgba(0,0,0,.6))}
[data-component="navbar"] nav a:hover{color:var(--accent,currentColor)}
</style>`,ae=(()=>{let e=q("navbar","Navigation","Headers",["site","stack"],[{name:"name",tier:"recommended",type:"text",label:"Business name",description:"The business name the header opens every page with."},{name:"links",tier:"recommended",type:"list",label:"Nav items",item:{name:"link",tier:"recommended",type:"text",label:"Link",description:"One menu entry \u2014 the label shown in the nav and the anchor it opens."},description:"The menu across the top, in order \u2014 each entry's label and the section it scrolls to."},{name:"craftUpper",tier:"advanced",type:"text",label:"Craft line (small caps)",description:"The small-caps craft line beside the name \u2014 the trade, in capitals."}],()=>({brandHref:"#top",mark:"YM",name:"Your Business Name",craftUpper:"YOUR CRAFT LINE",navLabel:"Site",links:[{label:"Story",href:"#story"}]}),oe),n=e.render;return e.render=(r,t)=>Fe+n(r,t),e})();var W=["atelier","centered","split","editorial","ledger"],Ue={atelier:"section.hero.atelier{display:flex;flex-direction:column;gap:30px;max-width:760px}",centered:"section.hero.centered{display:flex;flex-direction:column;align-items:center;text-align:center}",split:"section.hero.split{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}",editorial:"section.hero.editorial{display:grid;gap:34px}",ledger:"section.hero.ledger{display:grid;gap:26px;border-left:3px solid var(--accent);padding-left:26px}"},Ge=/<section class="hero[^"]*">[\s\S]*?<\/section>/,Je=/<p class="kicker">([\s\S]*?)<\/p>/,Ye=/<h1>([\s\S]*?)<\/h1>/,Ke=/<p class="lede">([\s\S]*?)<\/p>/,Ze=/<div class="facts mono">\s*<span>([\s\S]*?)<\/span>/,Qe=/<a class="(btn[^"]*)" href="([^"]*)">([^<]*)<\/a>/g;function ie(e,n){return B(e,Ge,"hero",n)}function se(e,n){let r=/<section class="hero/.test(e)&&/^<section class="hero/.test(e.trim())?e:ie(e,n),t=r.match(/<section class="(hero[^"]*)"/)?.[1];t||E("hero",n,"section class not found");let o=t.split(/\s+/);(o[0]!=="hero"||o.length!==2)&&E("hero",n,`class "${t}" is not "hero <variant>"`);let i=W.find(s=>s===o[1]);i||E("hero",n,`unknown variant "${o[1]}"`);let a=(s,b)=>{let h=r.match(s);return(!h||h[1]===void 0)&&E("hero",n,`field "${b}" not found`),h[1]},c=[...r.matchAll(Qe)].map(s=>({cls:R(s[1]),href:s[2],label:R(s[3])}));return c.length||E("hero",n,"no actions found"),{variant:i,veil:r.includes('class="hero-veil"'),kicker:R(a(Je,"kicker")),headline:R(a(Ye,"headline")),lede:R(a(Ke,"lede")),credentials:R(a(Ze,"credentials")),actions:c}}function ce(e){let n=e.actions.map(t=>`      <a class="${w(t.cls)}" href="${t.href}">${w(t.label)}</a>`).join(`
`),r=e.veil?`      <div class="hero-veil" aria-hidden="true"></div>
`:"";return`<section class="hero ${e.variant}">
`+r+`    <p class="kicker">${w(e.kicker)}</p>
    <h1>${w(e.headline)}</h1>
    <p class="lede">${w(e.lede)}</p>
    <div class="facts mono">
      <span>${w(e.credentials)}</span>
    </div>
    <div class="actions">
${n}
    </div>
  </section>`}function le(e){let n=`<style>${Ue[e.variant]}</style>`;return ce(e).replace(`<section class="hero ${e.variant}">
`,`<section class="hero ${e.variant}">
      ${n}
`)}function Xe(e,n){return se(e,n).variant}function et(e,n,r,t){let o=t??n.variant;W.includes(o)||E("hero",r,`unknown variant "${o}" (known: ${W.join(", ")})`);let i=ie(e,r);if(Xe(i,r)===o)return e;let a=le({...n,variant:o});return i===a?e:e.replace(i,()=>a)}var de={kind:"hero",variants:W,tokens:["--accent","--soft"],extract:se,render:(e,n)=>{let r=n??e.variant;return W.includes(r)||E("hero","(render)",`unknown variant "${n}"`),le({...e,variant:r})},apply:(e,n,r,t)=>et(e,n,r,t),renderShipped:ce};var tt={arch:'<svg viewBox="0 0 400 500" style="right:4%;top:12%;width:min(38%,340px);opacity:.9" aria-hidden="true"><path d="M200 40 C 90 40 40 140 40 250 L 40 460 L 360 460 L 360 250 C 360 140 310 40 200 40 Z" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".55"/><path d="M200 80 C 120 80 80 160 80 255 L 80 460" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".35"/><circle cx="200" cy="190" r="52" fill="var(--accent)" opacity=".12"/><circle cx="200" cy="190" r="26" fill="var(--accent)" opacity=".2"/></svg>',sun:'<svg viewBox="0 0 300 300" style="right:6%;top:8%;width:min(30%,260px)" aria-hidden="true"><circle cx="150" cy="150" r="70" fill="var(--accent)" opacity=".14"/><circle cx="150" cy="150" r="46" fill="var(--accent)" opacity=".2"/><line x1="150" y1="14" x2="150" y2="46" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="150" y1="254" x2="150" y2="286" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="14" y1="150" x2="46" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="254" y1="150" x2="286" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="54" y1="54" x2="77" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="223" y1="223" x2="246" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="246" y1="54" x2="223" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="77" y1="223" x2="54" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/></svg>',waves:'<svg viewBox="0 0 600 240" style="left:0;bottom:0;width:100%;opacity:.5" aria-hidden="true" preserveAspectRatio="none"><path d="M0 160 C 100 100 200 220 300 160 C 400 100 500 220 600 160 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".08"/><path d="M0 190 C 100 130 200 250 300 190 C 400 130 500 250 600 190 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".12"/><path d="M0 120 C 100 60 200 180 300 120 C 400 60 500 180 600 120" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".3"/></svg>',grid:'<svg viewBox="0 0 400 400" style="right:4%;top:10%;width:min(32%,300px);opacity:.5" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="70" y1="0" x2="70" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="140" y1="0" x2="140" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="210" y1="0" x2="210" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="280" y1="0" x2="280" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="350" y1="0" x2="350" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="70" x2="400" y2="70" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="140" x2="400" y2="140" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="210" x2="400" y2="210" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="280" x2="400" y2="280" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="350" x2="400" y2="350" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><circle cx="210" cy="210" r="90" fill="none" stroke="var(--accent)" stroke-width="1.4" opacity=".5"/><circle cx="210" cy="210" r="60" fill="var(--accent)" opacity=".08"/></svg>'},nt={atelier:"arch",centered:"sun",split:"grid",editorial:"waves",ledger:"grid"},pe=(()=>{let e=q("hero","Hero Section","Sections",["atelier","centered","split","editorial","ledger"],[{name:"headline",tier:"recommended",type:"text",label:"Headline",description:"The page's opening line \u2014 the largest words on the site, set as the h1."},{name:"actions",tier:"recommended",type:"list",label:"Buttons",item:{name:"action",tier:"recommended",type:"text",label:"Button",description:"One call-to-action - the label on the button and where it points."},description:"The hero call-to-action buttons, in order."},{name:"lede",tier:"recommended",type:"longtext",label:"Lede",description:"The sentence under the headline \u2014 what you do, in one breath."},{name:"variant",tier:"recommended",type:"enum",label:"Chrome",options:["atelier","centered","split","editorial","ledger"],description:"Which chrome dresses the hero \u2014 the layout and ornament the headline sits in."},{name:"veil",tier:"advanced",type:"enum",label:"Veil",options:["on","off"],description:"A soft accent glow layered behind the headline \u2014 'off' keeps the background plain."}],()=>({variant:"atelier",veil:!1,kicker:"THE MAKING",headline:"Rooms that hold lives.",lede:"Measured, made, handed over.",credentials:"SINCE 2012",actions:[{cls:"btn primary",href:"#contact",label:"Begin with a plan"}]}),de),n=e.render;return e.render=(r,t)=>{let o=n(r,t),i=t??r.variant??"atelier",a=tt[nt[i]??"arch"]??"";return o.replace(/(<section class="hero [^"]*">)/,`$1
      <div class="hero-art">${a}</div>`)},e})();var A={xs:480,sm:768,md:1024,lg:1280,xl:1536};var l=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),fe=e=>e.replace(/\[([^\]]+)\]\((https?:[^\s)'"<>]+)\)/g,'<a href="$2" rel="noopener">$1</a>'),me=e=>e.replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g,"[$2]($1)"),u=e=>e.split("&quot;").join('"').split("&lt;").join("<").split("&gt;").join(">").split("&amp;").join("&"),ge=e=>String(e).replace(/\B(?=(\d{3})+(?!\d))/g,","),L=(e,n)=>`<style>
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
    @media (max-width: ${A.xs}px) { & { padding-inline: 2px; } }
  }
}
@layer nn-${e} {
${n}
}
</style>
<section class="nn-${e}" data-component="${e}">`,T=e=>"</section>";var rt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title, shown with the chapter marker."},{name:"stats",tier:"recommended",type:"enum",label:"Stat rows",options:["two","three"],description:"How many rows the strip carries \u2014 two for a quiet practice, three when the numbers earn the space."},{name:"numeralScale",tier:"advanced",type:"range",label:"Numeral size (rem)",range:[1.6,3.4],step:.1,unit:"rem",description:"How large the stat numerals render, in rem."}],he={kind:"proof",name:"Stats",category:"Sections",variants:["rows"],propSpecs:rt,defaults:()=>({heading:"The practice",stats:[{value:"8,145",label:"people follow the work"},{value:"73",label:"reels published"}]}),render:(e,n)=>{if(n!==void 0&&n!=="rows")throw new g(`citizen "proof": unknown variant "${n}" (known: "rows")`);let r=e,t=(r.stats??[]).map(o=>`    <p class="proof-row"><strong>${l(o.value)}</strong><span>${l(o.label)}</span></p>`).join(`
`);return L("proof",`.nn-proof {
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
  @media (max-width: ${A.xs}px) { & .proof-row { gap: 10px; } }
}`)+`
  <h2 class="band-title">${l(r.heading)}</h2>
${t}
${T("proof")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new g(`citizen "proof" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let n=u(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),r=[...e.matchAll(/<p class="proof-row"><strong>([^<]*)<\/strong><span>([^<]*)<\/span><\/p>/g)].map(t=>({value:u(t[1]??""),label:u(t[2]??"")}));return{heading:n,stats:r}}};var ot=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The section's title, drawn above the chapters with the marker beneath it."},{name:"chapters",tier:"recommended",type:"longtext",label:"Chapters",description:"The chapter bodies \u2014 each heading in small caps, its lines of prose beneath."},{name:"chapterMarker",tier:"advanced",type:"enum",label:"Chapter marker",options:["tick","none"],description:"The short accent tick under the title \u2014 'none' hides it for a quieter section."}],ue={kind:"story",name:"Text Section",category:"Sections",variants:["chapters"],propSpecs:ot,defaults:()=>({heading:"How we work",chapters:[{heading:"The making",lines:["A measured survey first.","Nothing is bought before the plan is agreed on paper."]}]}),render:(e,n)=>{if(n!==void 0&&n!=="chapters")throw new g(`citizen "story": unknown variant "${n}" (known: "chapters")`);let r=e,t=r.chapterMarker==="none"?"display:none":'content:"";height:1px;flex:0 0 44px;background:var(--accent-soft,rgba(0,0,0,.15))',o=(r.chapters??[]).map(i=>`    <h3>${l(i.heading)}</h3>
${(i.lines??[]).map(a=>`    <p>${fe(l(a))}</p>`).join(`
`)}`).join(`
`);return L("story",`.nn-story {
  & .band-title {
    &::after { ${t} }
    /* a real :has: a chapter heading directly after the title tightens the gap */
    &:has(+ h3) { margin-block-end: 12px; }
  }
  & h3 { font-family: var(--label, system-ui, sans-serif); font-size: .78rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); margin: 26px 0 8px; }
  & h3:first-of-type { margin-top: 0; }
  & p { margin: 0 0 14px; line-height: 1.72; }
}`)+`
  <h2 class="band-title">${l(r.heading)}</h2>
${o}
${T("story")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new g(`citizen "story" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let n=u(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),r=[...e.matchAll(/<h3>([^<]*)<\/h3>\n((?: {4}<p>[\s\S]*?<\/p>\n?)+)/g)].map(t=>({heading:u(t[1]??""),lines:[...(t[2]??"").matchAll(/<p>([\s\S]*?)<\/p>/g)].map(o=>u(me(o[1]??"")))}));return{heading:n,chapters:r}}};var at=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The promise line above the ledger \u2014 what the practice takes on."},{name:"items",tier:"recommended",type:"longtext",label:"Ledger entries",description:"Each entry is a name over a line: the service in small caps, its one-sentence description below."},{name:"accentEdge",tier:"advanced",type:"enum",label:"Entry edge",options:["bottom","left"],law:"laws-over-taste",description:"Where the accent rule sits \u2014 a hairline under each entry, or a bar down the name's left edge."}],ye={kind:"ledger",name:"Services List",category:"Sections",variants:["ledger"],propSpecs:at,defaults:()=>({heading:"What we take on",items:[{name:"Full homes",line:"Concept to handover, one accountable team."}]}),render:(e,n)=>{if(n!==void 0&&n!=="ledger")throw new g(`citizen "ledger": unknown variant "${n}" (known: "ledger")`);let r=e,t=r.accentEdge==="left"?".nn-ledger dt{border-inline-start:3px solid var(--accent,currentColor);padding-inline-start:10px}":".nn-ledger dd{border-bottom:1px solid var(--line,rgba(0,0,0,.12));padding-bottom:16px}",o=(r.items??[]).map(i=>`      <dt>${l(i.name)}</dt>
      <dd>${l(i.line)}</dd>`).join(`
`);return L("ledger",`.nn-ledger {
  margin: 22px 0 0;
  display: grid;
  & dt { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); padding-top: 16px; transition: color .2s; }
  & dd { margin: 6px 0 0; }
  /* a real :has: hovering an entry returns its name to full ink */
  &:has(dd:hover) dt { color: var(--ink, currentColor); }
  ${t}
}`)+`
  <h2 class="band-title">${l(r.heading)}</h2>
    <dl class="ledger nn-ledger">
${o}
    </dl>
${T("ledger")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new g(`citizen "ledger" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let n=u(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),r=[...e.matchAll(/<dt>([^<]*)<\/dt>\n {6}<dd>([^<]*)<\/dd>/g)].map(t=>({name:u(t[1]??""),line:u(t[2]??"")}));return{heading:n,items:r}}};var U=["grid","masonry","carousel"],it=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The gallery's title, set above the reel grid."},{name:"reels",tier:"recommended",type:"longtext",label:"Reel paths",description:"Reel paths from your media folder, one per line \u2014 each video shows 4:5 inside the grid."},{name:"quotes",tier:"recommended",type:"longtext",label:"Quotes",description:"Captions worth keeping \u2014 each shows its text, the like count, and the month posted."},{name:"columns",tier:"advanced",type:"number",label:"Grid columns",range:[1,3],description:"How many reels share a row \u2014 one stacked column up to three abreast; in the carousel, how many show per view."},{name:"autoplay",tier:"advanced",type:"enum",label:"Autoplay",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 the strip drifts a reel at a time until the visitor hovers or focuses it."},{name:"arrows",tier:"advanced",type:"enum",label:"Arrows",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 prev and next arrows ride the strip; without script it still scrolls by wheel or touch."}],be="  & video { width: 100%; aspect-ratio: 4/5; object-fit: cover; display: block; border-radius: 4px; border: 1px solid var(--line, rgba(0,0,0,.12)); background: var(--card, transparent); }",xe="  & .reel-quote { margin: 22px 0 0; & blockquote { margin: 0 0 6px; font-style: italic; } & figcaption { font-family: var(--label, system-ui, sans-serif); font-size: 11.5px; letter-spacing: .12em; color: var(--soft, rgba(0,0,0,.55)); } }",we={kind:"feed",name:"Gallery",category:"Media",variants:[...U],propSpecs:it,defaults:()=>({heading:"From the feed",reels:[],quotes:[{text:"A caption worth reading, from the real feed.",likes:12,when:"Jul 2026"}],autoplay:"off",arrows:"off"}),render:(e,n)=>{let r=n??"grid";if(!U.includes(r))throw new g(`citizen "feed": unknown layout "${n}" (known: ${U.join(", ")})`);let t=e,o=Math.min(Math.max(t.columns??2,1),3),i=S=>String(S??"off")==="on",a=i(t.autoplay),c=i(t.arrows),s=(t.reels??[]).map((S,d)=>`        <figure class="reel">
          <video controls muted playsinline preload="metadata" aria-label="${l(t.reelLabels?.[d]||`Reel ${d+1}`)}">
            <source src="${l(S)}" type="video/mp4">
          </video>
        </figure>`).join(`
`),b=(t.quotes??[]).map(S=>`      <figure class="reel-quote">
        <blockquote><p>${l(S.text)}</p></blockquote>
        <figcaption>&#9825; ${ge(S.likes)} &middot; ${l(S.when)}</figcaption>
      </figure>`).join(`
`),h="",y="";if(r==="grid")h=`  & .reel-grid {
    --nn-feed-cols: ${o};
    display: grid;
    gap: 18px;
    grid-template-columns: repeat(var(--nn-feed-cols), 1fr);
    @container (max-width: 559px) { & { grid-template-columns: 1fr; } }
    @media (max-width: ${A.xs}px) { & { gap: 12px; } }
  }
  & .reel { margin: 0; }`,y=`  <h2 class="band-title">${l(t.heading)}</h2>
  <div class="reel-grid">
${s}
  </div>
${b}`;else if(r==="masonry")h=`  & .reel-grid {
    --nn-feed-cols: ${o};
    column-count: var(--nn-feed-cols);
    column-gap: 18px;
    @container (max-width: 559px) { & { column-count: 1; } }
  }
  & .reel { margin: 0 0 18px; break-inside: avoid; }`,y=`  <h2 class="band-title">${l(t.heading)}</h2>
  <div class="reel-grid">
${s}
  </div>
${b}`;else{h=`  & .car { position: relative; }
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
`:""}  & .reel { margin: 0; }`;let d=c?`  <button class="car-arrow car-prev" type="button" aria-label="Previous reels">\u2039</button>
  <button class="car-arrow car-next" type="button" aria-label="Next reels">\u203A</button>
`:"",m="";if(c||a){let x=[];c&&x.push('document.addEventListener("click",function(e){var b=e.target.closest?e.target.closest(".nn-feed .car-arrow"):null;if(!b)return;var st=b.closest(".nn-feed").querySelector(".car-strip");var t=st?st.querySelector(".reel"):null;if(t)st.scrollBy({left:(b.classList.contains("car-prev")?-1:1)*(t.getBoundingClientRect().width+18),behavior:"smooth"});});'),a&&x.push('setInterval(function(){if(s.matches(":hover")||s.matches(":focus-within"))return;var t=s.querySelector(".reel");if(!t)return;var m=s.scrollWidth-s.clientWidth;if(m<=0)return;var n=s.scrollLeft+t.getBoundingClientRect().width+18;s.scrollTo({left:n>m?0:n,behavior:"smooth"});},4000);'),m=`  <script>(function(){var f=document.currentScript.closest(".nn-feed");var s=f?f.querySelector(".car-strip"):null;if(!s)return;${x.join("")}})();<\/script>
`}return y=`  <h2 class="band-title">${l(t.heading)}</h2>
  <div class="car${a?" car-play":""}">
  <div class="car-strip">
${s}
  </div>
${d}</div>
${b}`,L("feed",`.nn-feed {
${h}
${be}
${xe}
}`)+`
${y}
${m}${T("feed")}`}return L("feed",`.nn-feed {
${h}
${be}
${xe}
}`)+`
${y}
${T("feed")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new g(`citizen "feed" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let n=u(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),r=[...e.matchAll(/<source src="([^"]+)" type="video\/mp4">/g)].map(s=>s[1]??""),t=[...e.matchAll(/<video [^>]*aria-label="([^"]*)">/g)].map(s=>u(s[1]??"")),o=[...e.matchAll(/<blockquote><p>([\s\S]*?)<\/p><\/blockquote>\s*<figcaption>&#9825; ([\d,]+) &middot; ([^<&]+)<\/figcaption>/g)].map(s=>({text:u((s[1]??"").replace(/<br\s*\/?>/g,`
`)),likes:Number((s[2]??"0").replace(/,/g,"")),when:(s[3]??"").trim()})),i=Number(e.match(/--nn-feed-cols:\s*(\d+)/)?.[1]??2),a=e.includes("car-play")?"on":"off",c=e.includes("car-arrow")?"on":"off";return{heading:n,reels:r,reelLabels:t,quotes:o,columns:i,autoplay:a,arrows:c}}};var st=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the booking form."},{name:"note",tier:"recommended",type:"longtext",label:"Intro note",description:"The one-line promise under the title \u2014 what writing in earns the visitor."},{name:"cta",tier:"recommended",type:"text",label:"Button text",description:"The submit button's text \u2014 the words the visitor presses to send the form."},{name:"whatsapp",tier:"recommended",type:"text",label:"WhatsApp digits",description:"The number the WhatsApp link dials \u2014 digits only."},{name:"fieldStyle",tier:"advanced",type:"enum",label:"Field style",options:["boxed","underline"],law:"laws-over-taste",description:"How the fields draw \u2014 a boxed outline the eye can rest on (the default), or the quiet underline for bands that want to disappear."}],ve={kind:"contact",name:"Contact Form",category:"Forms",variants:["form"],propSpecs:st,defaults:()=>({heading:"Say hello",note:"Write two lines \u2014 the reply comes the same day.",cta:"Say hello",whatsapp:"919876543210"}),render:(e,n)=>{if(n!==void 0&&n!=="form")throw new g(`citizen "contact": unknown variant "${n}" (known: "form")`);let r=e;return L("contact",`.nn-contact {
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
  <h2 class="band-title">${l(r.heading)}</h2>
    <p>${l(r.note)}</p>
    <form class="book-form" novalidate>
      <label class="form-label" for="nn-contact-name">Your name</label>
      <input class="form-field ${r.fieldStyle==="underline"?"is-underline":"is-boxed"}" id="nn-contact-name" name="name" type="text" aria-describedby="nn-contact-error" required>
      <label class="form-label" for="nn-contact-need">What do you need</label>
      <input class="form-field ${r.fieldStyle==="underline"?"is-underline":"is-boxed"}" id="nn-contact-need" name="need" type="text" aria-describedby="nn-contact-error" required>
      <output class="form-error" id="nn-contact-error" role="alert"></output>
      <button class="form-submit" type="submit">${l(r.cta)}</button>
    </form>
    <p class="book-alt">Prefer to write directly? <a href="https://wa.me/${l(r.whatsapp)}">WhatsApp us</a>.</p>
${T("contact")}`},extract:e=>{if(!e.includes('class="book-form"'))throw new g(`citizen "contact" extract: the class="book-form" anchor is missing \u2014 this markup is not this citizen's render`);return{heading:u(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),note:u(e.match(/<\/h2>\s*<p>([^<]+)<\/p>/)?.[1]??""),cta:u(e.match(/<button class="form-submit"[^>]*>([^<]+)<\/button>/)?.[1]??""),whatsapp:e.match(/https:\/\/wa\.me\/(\d+)/)?.[1]??"",fieldStyle:e.match(/class="form-field is-(\w+)"/)?.[1]==="underline"?"underline":void 0}}};var ct=[{name:"mark",tier:"recommended",type:"text",label:"Footer mark",description:"The closing line of every page \u2014 the studio's name and city, in soft ink."},{name:"phone",tier:"recommended",type:"text",label:"Phone",description:"The number shown at the close, linked to WhatsApp with the same digits."},{name:"igHandle",tier:"advanced",type:"text",label:"Instagram handle",description:"The Instagram profile linked after the phone \u2014 the handle without the @."}],ke={kind:"footer",name:"Footer",category:"Footer",variants:["closing"],propSpecs:ct,defaults:()=>({mark:"The Studio \xB7 The City",phone:"+91 98765 43210",igHandle:"thestudio"}),render:(e,n)=>{if(n!==void 0&&n!=="closing")throw new g(`citizen "footer": unknown variant "${n}" (known: "closing")`);let r=e,t=r.phone.replace(/\D/g,""),o=r.igHandle?` &middot; <a class="foot-ig" href="https://www.instagram.com/${l(r.igHandle)}/">@${l(r.igHandle)}</a>`:"";return`<style>
.nn-footer{container-type:inline-size;display:block;border-top:1px solid var(--line,rgba(0,0,0,.15));padding:34px 20px 52px;color:var(--soft,rgba(0,0,0,.55));font-size:13.5px}
.nn-footer p{margin:0 0 8px}
.nn-footer a{color:inherit}
</style>
<footer class="nn-footer" data-component="footer">
  <p class="foot-mark">${l(r.mark)}</p>
  <p class="foot-links">WhatsApp <a class="foot-tel" href="https://wa.me/${t}">${l(r.phone)}</a>${o}</p>
</footer>`},extract:e=>{if(!e.includes('class="foot-mark"'))throw new g(`citizen "footer" extract: the class="foot-mark" anchor is missing \u2014 this markup is not this citizen's render`);return{mark:u(e.match(/class="foot-mark">([^<]*)<\/p>/)?.[1]??""),phone:u(e.match(/class="foot-tel"[^>]*>([^<]+)<\/a>/)?.[1]??""),igHandle:e.match(/class="foot-ig" href="https:\/\/www\.instagram\.com\/([^"/]+)\/">/)?.[1]??""}}};var G=["free","arch","circle"],lt=[{name:"src",tier:"recommended",type:"media",label:"Picture",accept:["image/jpeg","image/png","image/webp","image/gif"],description:"The picture: upload from your device (embedded, works everywhere), a site path (assets/studio/\u2026 or instagram/\u2026), or a data URL. No https:// links \u2014 the offline law keeps the page alive on a plane."},{name:"alt",tier:"recommended",type:"text",label:"Alt text",required:!0,description:"What the picture shows, in words \u2014 the honesty law. An unnamed picture does not enter the page; say what a visitor would see."},{name:"shape",tier:"recommended",type:"enum",label:"Shape",options:[...G],description:"The frame the picture wears \u2014 free stands square, arch carries the house's rounded vault, circle rounds it to a coin."},{name:"focal",tier:"advanced",type:"text",label:"Focal point",description:"Where the picture's centre sits when the shape must crop it \u2014 'X% Y%'; '50% 30%' keeps a face high inside the arch."}],$e={kind:"image",name:"Image",category:"Media",variants:["frame"],propSpecs:lt,defaults:()=>({src:"",alt:"The picture's name, in one honest line.",shape:"arch",focal:""}),render:(e,n)=>{if(n!==void 0&&n!=="frame")throw new g(`citizen "image": unknown variant "${n}" (known: "frame")`);let r=e,t=G.includes(r.shape)?r.shape:void 0;if(!t)throw new g(`citizen "image": unknown shape "${String(r.shape)}" (known: ${G.join(", ")})`);let o=String(r.alt??""),i=String(r.focal??"").trim(),a=i?` style="object-position: ${l(i)}"`:"",c=String(r.src??"").trim()===""?`  <figure class="pic shape-${t} pic-empty" role="img" aria-label="${l(o)}"></figure>`:`  <figure class="pic shape-${t}">
    <img src="${l(r.src)}" alt="${l(o)}" loading="lazy"${a}>
  </figure>`;return L("image",`.nn-image {
  & .pic { margin: 0; }
  & .pic img, & .pic.pic-empty { width: 100%; display: block; object-fit: cover; }
  & .shape-free img, & .shape-free.pic-empty { aspect-ratio: 4/3; border-radius: 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-arch img, & .shape-arch.pic-empty { aspect-ratio: 3/4; border-radius: 999px 999px 6px 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-circle img, & .shape-circle.pic-empty { aspect-ratio: 1/1; border-radius: 50%; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .pic-empty {
    background: repeating-linear-gradient(45deg, transparent 0 9px, var(--accent-soft, rgba(0,0,0,.05)) 9px 18px);
  }
  @media (max-width: ${A.xs}px) { & .pic { margin-inline: 2px; } }
}`)+`
${c}
${T("image")}`},extract:(e,n)=>{let r=n??"catalog";if(!e.includes('data-component="image"'))throw new g(`citizen "image" extract [${r}]: the data-component="image" anchor is missing \u2014 this markup is not this citizen's render`);let t=e.match(/<figure[^>]*class="pic shape-(free|arch|circle)/)?.[1];if(!t)throw new g(`citizen "image" extract [${r}]: no shape class found \u2014 this markup is not this citizen's render`);let o=e.match(/<img ([^>]*)>/)?.[1]??"",i=(b,h)=>b.match(new RegExp(`${h}="([^"]*)"`))?.[1],a=i(o,"alt")??e.match(/aria-label="([^"]*)"/)?.[1]??"",c=i(o,"src")??"",s=(e.match(/object-position:\s*([^"]+)/)?.[1]??"").trim();return{src:u(c),alt:u(a),shape:t,focal:u(s)}}};var Se=new Map([ae,pe,he,ue,ye,we,ve,ke,$e].map(e=>[e.kind,e]));function ze(e){let n=Se.get(e);if(!n)throw new Error(`catalog: no citizen named "${e}" \u2014 the known kinds are: ${dt().join(", ")}`);return n}function dt(){return[...Se.keys()]}var M={beauty:{label:"Beauty & Bridal",light:{paper:"#faf6f1",ink:"#2b2420",soft:"#6f6259",accent:"#9c5a4c","accent-soft":"rgba(156,90,76,.14)",line:"rgba(43,36,32,.16)",card:"#fffdf9"},dark:{paper:"#191412",ink:"#ede4da",soft:"#a89a8e",accent:"#d29486","accent-soft":"rgba(210,148,134,.13)",line:"rgba(237,228,218,.18)",card:"#221b18"}},interiors:{label:"Interiors & Spaces",light:{paper:"#f4f1ea",ink:"#3b3126",soft:"#857b6e",accent:"#a98d5f","accent-soft":"rgba(169,141,95,.15)",line:"rgba(59,49,38,.18)",card:"#fffdf6"},dark:{paper:"#1c1915",ink:"#e4dcc8",soft:"#a39a8a",accent:"#c9ae7c","accent-soft":"rgba(201,174,124,.14)",line:"rgba(228,220,200,.2)",card:"#262119"}},wellness:{label:"Nutrition & Mind",light:{paper:"#f5f7f2",ink:"#26332b",soft:"#66756c",accent:"#4f7a5e","accent-soft":"rgba(79,122,94,.14)",line:"rgba(38,51,43,.17)",card:"#fdfefb"},dark:{paper:"#151b17",ink:"#e2e8df",soft:"#93a298",accent:"#8fb99e","accent-soft":"rgba(143,185,158,.13)",line:"rgba(226,232,223,.19)",card:"#1c2420"}},coaching:{label:"Coaching & Movement",light:{paper:"#faf7f0",ink:"#23211c",soft:"#6e6a60",accent:"#a07d22","accent-soft":"rgba(160,125,34,.15)",line:"rgba(35,33,28,.16)",card:"#fffdf7"},dark:{paper:"#181613",ink:"#ece7da",soft:"#a29b8c",accent:"#d3ac4e","accent-soft":"rgba(211,172,78,.14)",line:"rgba(236,231,218,.19)",card:"#201d18"}},bakes:{label:"Bakes & Cakes",light:{paper:"#fbf6ec",ink:"#35281e",soft:"#77664f",accent:"#b4763b","accent-soft":"rgba(180,118,59,.15)",line:"rgba(53,40,30,.17)",card:"#fffdf6"},dark:{paper:"#1a1410",ink:"#f0e6d6",soft:"#a8977f",accent:"#d19a5e","accent-soft":"rgba(209,154,94,.14)",line:"rgba(240,230,214,.19)",card:"#241b14"}},estates:{label:"Real Estate",light:{paper:"#f7f6f3",ink:"#262b31",soft:"#68707a",accent:"#8c7a54","accent-soft":"rgba(140,122,84,.15)",line:"rgba(38,43,49,.16)",card:"#fefdfb"},dark:{paper:"#16191c",ink:"#e5e7e4",soft:"#98a1a8",accent:"#c0aa78","accent-soft":"rgba(192,170,120,.14)",line:"rgba(229,231,228,.19)",card:"#1d2125"}},atelier:{label:"Fashion & Atelier",light:{paper:"#fbfaf8",ink:"#1e1c1a",soft:"#6c6862",accent:"#7a3b3b","accent-soft":"rgba(122,59,59,.13)",line:"rgba(30,28,26,.15)",card:"#ffffff"},dark:{paper:"#171514",ink:"#ece8e2",soft:"#a29c93",accent:"#c07a6f","accent-soft":"rgba(192,122,111,.13)",line:"rgba(236,232,226,.18)",card:"#201d1b"}},education:{label:"Tutors & Learning",light:{paper:"#f8f7f2",ink:"#2a2d33",soft:"#6a6f78",accent:"#46617a","accent-soft":"rgba(70,97,122,.14)",line:"rgba(42,45,51,.16)",card:"#fefdfb"},dark:{paper:"#16181b",ink:"#e4e6ea",soft:"#99a0ab",accent:"#8ba6c0","accent-soft":"rgba(139,166,192,.14)",line:"rgba(228,230,234,.19)",card:"#1d2024"}},pets:{label:"Pets & Care",light:{paper:"#f7f5ef",ink:"#2e2a22",soft:"#6f6a5c",accent:"#5a6b3f","accent-soft":"rgba(90,107,63,.14)",line:"rgba(46,42,34,.16)",card:"#fefcf7"},dark:{paper:"#171612",ink:"#eae6da",soft:"#a19a88",accent:"#a9ba80","accent-soft":"rgba(169,186,128,.13)",line:"rgba(234,230,218,.18)",card:"#201e18"}}};var F=["header","sidebar-left","main","sidebar-right","footer"],Re=M,J=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),Ee={single:"minmax(0, 1fr)","with-left-sidebar":"minmax(0, 280px) minmax(0, 1fr)","with-right-sidebar":"minmax(0, 1fr) minmax(0, 280px)","both-sidebars":"minmax(0, 240px) minmax(0, 1fr) minmax(0, 240px)"};function Ae(e){return e==="header"?"header":e==="main"?"main":e==="sidebar-left"||e==="sidebar-right"?"aside":"div"}function pt(e,n){let r=new Map;return(e??[]).map(t=>{if(t.hidden)return null;let o=n(t.kind),i=t.variant??o.variants[0]??"",a=(r.get(t.kind)??0)+1;r.set(t.kind,a);let c=t.label===void 0?"":` label="${encodeURIComponent(t.label)}"`,s=t.size?.w===void 0?"":` w="${t.size.w}"`,b=t.size?.h===void 0?"":` h="${t.size.h}"`,h=t.style===void 0?"":` style="${encodeURIComponent(JSON.stringify(t.style))}"`,y=t.pos===void 0?"":` pos="${encodeURIComponent(JSON.stringify(t.pos))}"`,S=t.bp===void 0?"":` bp="${encodeURIComponent(JSON.stringify(t.bp))}"`,d=[];t.size?.w!==void 0&&d.push(`width:${t.size.w}px`,"margin-inline:auto"),t.size?.h!==void 0&&d.push(`height:${t.size.h}px`),t.pos&&d.push("position:relative",`left:${t.pos.x}px`,`top:${t.pos.y}px`),t.style?.align&&d.push(`text-align:${t.style.align}`),t.style?.width!==void 0&&d.push(`max-width:${t.style.width}px`,"margin-inline:auto"),t.style?.pad!==void 0&&d.push(`padding:${t.style.pad}px`),t.style?.fontSize!==void 0&&d.push(`font-size:${t.style.fontSize}px`),t.style?.fontWeight!==void 0&&d.push(`font-weight:${t.style.fontWeight}`),t.style?.textColor&&d.push(`color:${t.style.textColor}`),t.style?.bg&&d.push(`background:${t.style.bg}`),t.style?.fontFamily&&d.push(`font-family:${t.style.fontFamily}`),t.style?.borderWidth&&d.push(`border:${t.style.borderWidth}px solid ${t.style.borderColor??"currentColor"}`),t.style?.radius!==void 0&&d.push(`border-radius:${t.style.radius}px`),t.style?.shadowBlur&&d.push(`box-shadow:0 2px ${t.style.shadowBlur}px rgba(0,0,0,.16)`),t.style?.opacity!==void 0&&d.push(`opacity:${t.style.opacity/100}`),t.style?.z!==void 0&&d.push(`z-index:${t.style.z}`),t.style?.margin!==void 0&&d.push(`margin-bottom:${t.style.margin}px`);let m=d.length?` style="${d.join(";")}"`:"",x=o.render(t.props,i),N=m?x.replace(/(<(?:section|div|header|footer|nav|article|main|figure|aside|blockquote|p|h[1-6]|dl|ul|ol)\b)/,`$1${m}`):x,D=[],_=p=>{let f=[];return p&&(p.align&&f.push(`text-align:${p.align}`),p.width!==void 0&&f.push(`max-width:${p.width}px`,"margin-inline:auto"),p.pad!==void 0&&f.push(`padding:${p.pad}px`),p.fontSize!==void 0&&f.push(`font-size:${p.fontSize}px`),p.fontWeight!==void 0&&f.push(`font-weight:${p.fontWeight}`),p.textColor&&f.push(`color:${p.textColor}`),p.bg&&f.push(`background:${p.bg}`),p.opacity!==void 0&&f.push(`opacity:${p.opacity/100}`),p.margin!==void 0&&f.push(`margin-bottom:${p.margin}px`)),f},$=(p,f)=>{let C=_(p);return C.length?`@media (max-width:${f}px){#${t.kind}-${a}{${C.join(";")}}}`:""};t.bp?.tablet&&D.push($(t.bp.tablet,768)),t.bp?.mobile&&D.push($(t.bp.mobile,390));let v=D.length?`<style>${D.join("")}</style>`:"";return`<!--nn-section:${t.kind}:${i}:id="${t.kind}-${a}"${c}${s}${b}${h}${y}${S}-->
${v}${N}
<!--/nn-section-->`}).filter(t=>t!==null).join(`
`)}function Ce(e,n){let r=e.theme??"beauty",t=Re[r]??Re.beauty,o=m=>Object.entries(m).map(([x,N])=>`--${x}:${N}`).join(";"),i=e.palette?Object.entries(e.palette).filter(([m,x])=>m in t.light&&x!==t.light[m]).map(([m,x])=>`--${m}:${x}`):[],a=Object.entries(A).map(([m,x],N)=>`@media (max-width:${x}px){.nn-page{--nn-pad:${18-N*2}px}}`).join(`
`),c=Ee[e.layout]??Ee.single,s=m=>{let x=pt(e.slots[m],n);return x?`<!--nn-slot:${m}-->
<${Ae(m)} class="nn-slot" data-slot="${m}">
${x}
</${Ae(m)}>
<!--/nn-slot:${m}-->`:""},b=m=>(e.slots[m]?.length??0)>0,h=s("header"),y=[];b("sidebar-left")&&y.push(s("sidebar-left")),y.push(s("main")),b("sidebar-right")&&y.push(s("sidebar-right"));let S=e.layout==="single"?y.join(`
`):`<div class="nn-shell">
${y.join(`
`)}
</div>`,d=s("footer");return`<!DOCTYPE html>
<html lang="en" data-theme-domain="${J(r)}" data-layout="${e.layout}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${J(e.title)}</title>
${e.description?`<meta name="description" content="${J(e.description)}">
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
  @media (max-width: ${A.sm}px) {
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
    @media (max-width: ${A.xs}px) { section.hero { grid-template-columns: 1fr; } }
  }
  ${a}
}
</style>
</head>
<body>
<div class="nn-page">
${h}
${S}
${d}
</div>
</body>
</html>
`}var j=class extends Error{constructor(n){super(n),this.name="ParseError"}};function ft(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function I(e,n){if(!ft(e))throw new j(`${n}: expected an object, got ${Y(e)}`);return e}function Y(e){return e===null?"null":Array.isArray(e)?"an array":typeof e}function O(e,n,r={}){if(typeof e!="string")throw new j(`${n}: expected a string, got ${Y(e)}`);if(r.max!==void 0&&e.length>r.max)throw new j(`${n}: longer than ${r.max} characters`);if(r.pattern!==void 0&&!r.pattern.test(e))throw new j(`${n}: malformed`);return e}function Le(e,n){if(!Array.isArray(e))throw new j(`${n}: expected an array, got ${Y(e)}`);return e}function K(e,n,r={}){return O(e[n],n,r)}function Z(e,n,r={}){return e[n]===void 0?void 0:O(e[n],n,r)}var Te=["single","with-left-sidebar","with-right-sidebar","both-sidebars"];function mt(e){let n=I(e,"slots");for(let t of Object.keys(n))if(!F.some(o=>o===t))throw new TypeError(`slots.${t}: unknown slot id (expected one of ${F.join(" | ")})`);let r={};for(let t of F){let o=n[t];o!==void 0&&(r[t]=Le(o,`slots.${t}`).map((i,a)=>{let c=I(i,`slots.${t}[${a}]`),s=O(c.kind,`slots.${t}[${a}].kind`,{max:60}),b=c.variant===void 0?void 0:O(c.variant,`slots.${t}[${a}].variant`,{max:40}),h=I(c.props,`slots.${t}[${a}].props`),y={kind:s,props:h};b!==void 0&&(y.variant=b);let S=c.id===void 0?void 0:O(c.id,`slots.${t}[${a}].id`,{max:60});S!==void 0&&(y.id=S);let d=c.label===void 0?void 0:O(c.label,`slots.${t}[${a}].label`,{max:200});d!==void 0&&(y.label=d);let m=c.hidden;if(m!==void 0){if(m!==!0)throw new TypeError(`slots.${t}[${a}].hidden: expected true when present`);y.hidden=!0}let x=c.locked;if(x!==void 0){if(x!==!0)throw new TypeError(`slots.${t}[${a}].locked: expected true when present`);y.locked=!0}let N=c.size;if(N!==void 0){let $=I(N,`slots.${t}[${a}].size`),v={};for(let p of["w","h"]){let f=$[p];if(f!==void 0){if(typeof f!="number"||!Number.isFinite(f)||f<120||f>5e3)throw new TypeError(`slots.${t}[${a}].size.${p}: expected 120-5000`);v[p]=f}}Object.keys(v).length&&(y.size=v)}let D=c.pos;if(D!==void 0){let $=I(D,`slots.${t}[${a}].pos`),v=$.x,p=$.y,f=C=>typeof C=="number"&&Number.isFinite(C)&&Math.abs(C)<=4e3;if(!f(v)||!f(p))throw new TypeError(`slots.${t}[${a}].pos: expected x/y within \xB14000`);y.pos={x:v,y:p}}let _=c.style;if(_!==void 0){let $=I(_,`slots.${t}[${a}].style`),v={},p=["left","center","right"];if($.align!==void 0){let k=O($.align,`slots.${t}[${a}].style.align`,{max:6});if(!p.includes(k))throw new TypeError(`slots.${t}[${a}].style.align: expected left|center|right`);v.align=k}for(let[k,H]of[["width",2e3],["pad",400],["fontSize",200],["fontWeight",900]]){let z=$[k];if(z!==void 0){if(typeof z!="number"||!Number.isFinite(z)||z<=0||z>H)throw new TypeError(`slots.${t}[${a}].style.${k}: expected a sane positive number`);v[k]=z}}for(let k of["textColor","bg","borderColor"]){let H=$[k];if(H!==void 0){let z=O(H,`slots.${t}[${a}].style.${k}`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(z))throw new TypeError(`slots.${t}[${a}].style.${k}: expected a color`);v[k]=z}}let f=$.z;if(f!==void 0){if(typeof f!="number"||!Number.isInteger(f)||f<0||f>999)throw new TypeError(`slots.${t}[${a}].style.z: expected an integer 0-999`);v.z=f}let C=$.margin;if(C!==void 0){if(typeof C!="number"||!Number.isFinite(C)||C<0||C>400)throw new TypeError(`slots.${t}[${a}].style.margin: expected 0-400`);v.margin=C}for(let[k,H]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let z=$[k];if(z!==void 0){if(typeof z!="number"||!Number.isFinite(z)||z<0||z>H)throw new TypeError(`slots.${t}[${a}].style.${k}: expected a sane number`);v[k]=z}}let V=$.opacity;if(V!==void 0){if(typeof V!="number"||!Number.isFinite(V)||V<0||V>100)throw new TypeError(`slots.${t}[${a}].style.opacity: expected 0-100`);v.opacity=V}let X=$.fontFamily;if(X!==void 0){let k=O(X,`slots.${t}[${a}].style.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(k))throw new TypeError(`slots.${t}[${a}].style.fontFamily: expected a font family list`);v.fontFamily=k}Object.keys(v).length&&(y.style=v)}return y}))}return r}function Pe(e){try{let n=I(e,"page"),r=K(n,"title",{max:200}),t=Z(n,"theme",{max:40});if(t!==void 0&&!Object.keys(M).includes(t))throw new TypeError(`theme: "${t}" is not a known world`);let o=K(n,"layout",{max:20}),i=Te.find(s=>s===o);if(!i)throw new TypeError(`layout: "${o}" is not a known layout (expected one of ${Te.join(" | ")})`);let a=Z(n,"description",{max:400}),c;if(n.palette!==void 0&&n.palette!==null){let s=I(n.palette,"palette");c={};for(let[b,h]of Object.entries(s)){if(typeof h!="string")throw new TypeError(`palette.${b}: expected a string, got ${typeof h}`);c[b]=h}}return{title:r,theme:t,layout:i,slots:mt(n.slots),...a!==void 0?{description:a}:{},...c!==void 0?{palette:c}:{}}}catch(n){throw n instanceof j?new TypeError(n.message):n}}var P=(e,n)=>({law:e,message:n});function gt(e){let n=[],r=e.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]??"";if(!r)return n;let t=r.match(/<header[\s>]/i);if(!t)return n;let o=r.slice(0,t.index??0);o=o.replace(/<style[^>]*>[\s\S]*?<\/style>/gi,"").replace(/<!--[\s\S]*?-->/g,""),o=o.replace(/<a class="skip-link"[\s\S]*?<\/a>/i,"");let i=o.replace(/<[^>]+>/g,"").trim();i.length>0&&n.push(P("header",`visible content precedes the header in the body: ${i.slice(0,60)}`));let a=r.slice(t.index??0).match(/<header[^>]*>/i)?.[0]??"";return/\sstyle="[^"]*(max-)?width\s*:/i.test(a)&&n.push(P("header","the header carries an inline width constraint \u2014 its width is grammar, not style")),n}function ht(e){let n=[],r=e.replace(/<script[\s\S]*?<\/script>/gi,"");return/<h1[\s>]/i.test(r)||n.push(P("document-king","no h1 in the static markup \u2014 the name of the page is injected by script")),/<a\s[^>]*href="#[^"]+"/i.test(r)||n.push(P("document-king","no in-page link in the static markup \u2014 navigation depends on script")),(r.match(/<p[\s>]/gi)??[]).length===0&&n.push(P("document-king","no prose in the static markup \u2014 the meaning is borrowed from script")),n}function ut(e){let n=(e.match(/<h1[\s>]/gi)??[]).length;return n===1?[]:[P("single-h1",`a page announces itself once; found ${n}`)]}function yt(e,n){let r=[],o=(n??[...e.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(a=>a[1]??"").join(`
`)).replace(/@layer\s+[a-z0-9-]+\s*\{/gi,""),i=[...e.matchAll(/data-component="([a-z0-9-]+)"/gi)].map(a=>a[1]??"");for(let a of new Set(i)){let c=new RegExp(`<[^>]*data-component="${a}"[^>]*>`,"i"),s=e.match(c)?.[0]??"",b=s.match(/\bid="([^"]+)"/i)?.[1]??"",h=(s.match(/\bclass="([^"]+)"/i)?.[1]??"").split(/\s+/).filter(Boolean);if(!/container-type\s*:\s*inline-size/.test(o)){r.push(P("container",`component "${a}" has no container-type: inline-size anywhere in the stylesheet`));continue}[...o.matchAll(/([^{}]+)\{[^}]*container-type[^}]*\}/g)].some(d=>{let m=d[1]??"";return m.includes(`data-component="${a}"`)||b&&m.includes(`#${b}`)||h.some(x=>m.includes(`.${x}`))})||r.push(P("container",`component "${a}" is not covered by a container-type rule`))}return r}var bt=["https://wa.me/","https://www.instagram.com/","https://instagram.com/"];function xt(e){let n=[];for(let r of e.matchAll(/(?:src|href)="(https?:\/\/[^"]+)"/gi)){let t=r[1]??"";bt.some(o=>t.startsWith(o))||n.push(P("offline",`external subresource: ${t.slice(0,80)}`))}return n}function wt(e,n,r){try{let t=n(e);return r(e,t)===e?[]:[P("byte","apply(extract(html)) drifted from html \u2014 the incision is not surgical")]}catch(t){return[P("byte",`the round trip threw: ${String(t).slice(0,90)}`)]}}var Q={header:{statute:{id:"header",name:"The Header Stands Full Width",statement:"The header, if present, stands at the top of the body and takes the full width of the screen; its height is free, its width is grammar.",severity:"reject"},validate:e=>gt(e),checks:2},"document-king":{statute:{id:"document-king",name:"The Document Stays King",statement:"No script is ever required for a page to render its meaning; the static markup carries the name, the voice, the way in.",severity:"reject"},validate:e=>ht(e),checks:3},byte:{statute:{id:"byte",name:"The Byte Law",statement:"An edit that changes nothing writes nothing, and every edit proves its own incision: apply(extract(html)) is html, byte for byte.",severity:"reject"},validate:(e,n)=>wt(e,n.byte.extract,n.byte.apply),checks:1,when:e=>!!e.byte},"single-h1":{statute:{id:"single-h1",name:"One Announcement",statement:"A page announces itself exactly once \u2014 one h1, no more, no fewer.",severity:"reject"},validate:e=>ut(e),checks:1},container:{statute:{id:"container",name:"Every Component Is a Container",statement:"Every declared component declares container-type: inline-size \u2014 the pot before the weather.",severity:"reject"},validate:(e,n)=>yt(e,n.css),checks:1},offline:{statute:{id:"offline",name:"The Offline Law",statement:"No external subresources; a page's meaning survives an airplane. WhatsApp and Instagram profile links are channels, not subresources.",severity:"reject"},validate:e=>xt(e),checks:2},"laws-over-taste":{statute:{id:"laws-over-taste",name:"Laws Override Taste",statement:"The laws reject; taste merely colors. Everything not forbidden is allowed, and the forbidden is small, argued, and tested.",severity:"reject"},validate:()=>[],checks:0}},vt=Object.values(Q).map(e=>e.statute),Wn=Object.values(Q).map(e=>({id:e.statute.id,name:e.statute.name,statement:e.statute.statement}));function Oe(e,n={}){let r=[],t=0;for(let o of vt){let i=Q[o.id];i.when&&!i.when(n)||(t+=i.checks,r.push(...i.validate(e,n)))}return{ok:r.length===0,violations:r,checks:t}}function je(e){let n;try{n=Pe(e)}catch(o){if(o instanceof TypeError)return{ok:!1,error:o.message};throw o}let r=Ce(n,ze),t=Oe(r);return{ok:t.ok,html:r,violations:t.violations,checks:t.checks}}var rr=Object.fromEntries(Object.entries(M).map(([e,n])=>[e,n.label]));window.StudioEngine={composeHandler:je};})();
