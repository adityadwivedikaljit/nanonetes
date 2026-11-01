(()=>{var d=class extends Error{};var b=e=>e.replaceAll("&#x27;","'").replaceAll("&#39;","'").replaceAll("&quot;",'"').replaceAll("&amp;","&"),g=e=>e.replaceAll("&","&amp;").replaceAll("'","&#x27;").replaceAll('"',"&quot;");function x(e,t,n){throw new d(`component "${e}" drifted in ${t}: ${n}`)}function T(e,t,n,r){let a=e.match(new RegExp(t.source,t.flags.replace("g","")));return a||x(n,r,"region not found"),a[0]}var q=["site","stack"],B=/<header class="site[^"]*">[\s\S]*?<\/header>/,we=/<span class="brand-mark">([^<]*)<\/span>/,ke=/<span><strong>([\s\S]*?)<\/strong><br>/,$e=/<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">([^<]*)<\/small>/,Se=/<a class="brand" href="([^"]*)">/,Re=/<nav class="site-nav" aria-label="([^"]*)">/,Ae=/<a href="([^"]*)">([^<]*)<\/a>/g;function F(e,t){return T(e,B,"navbar",t)}function Ee(e,t){let n=B.test(e)&&e.match(/^<header/)?.index===0?e:F(e,t),r=(s,h)=>{let m=n.match(s);return(!m||m[1]===void 0)&&x("navbar",t,`field "${h}" not found`),m[1]},a=n.match(Re);a||x("navbar",t,'field "nav" not found');let i=a.index+a[0].length,o=n.indexOf("</nav>",i);o<0&&x("navbar",t,'field "nav" not closed');let c=[...n.slice(i,o).matchAll(Ae)].map(s=>({href:b(s[1]),label:b(s[2])}));return c.length||x("navbar",t,"nav has no links"),{brandHref:b(r(Se,"brand href")),mark:b(r(we,"mark")),name:b(r(ke,"name")),craftUpper:b(r($e,"craft")),navLabel:b(a[1]),links:c}}function ze(e){let t=e.links.map(n=>`<a href="${g(n.href)}">${g(n.label)}</a>`).join("");return`<header class="site">
  <a class="brand" href="${g(e.brandHref)}"><span class="brand-mark">${g(e.mark)}</span>
    <span><strong>${g(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${g(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${g(e.navLabel)}">
    ${t}
  </nav>
</header>`}function Le(e){let t=e.links.map(r=>`<a href="${g(r.href)}">${g(r.label)}</a>`).join("");return`<header class="site stack">
  <style>header.site.stack{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}header.site.stack .site-nav{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}</style>
  <a class="brand" href="${g(e.brandHref)}"><span class="brand-mark">${g(e.mark)}</span>
    <span><strong>${g(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${g(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${g(e.navLabel)}">
    ${t}
  </nav>
</header>`}function W(e,t="site"){return t==="site"?ze(e):t==="stack"?Le(e):x("navbar","(render)",`unknown variant "${t}" (known: ${q.join(", ")})`)}var G={kind:"navbar",variants:q,tokens:["--soft"],extract:Ee,render:W,apply(e,t,n,r="site"){let a=F(e,n),i=W(t,r);return a===i?e:e.replace(a,()=>i)}};var Ce=(e,t)=>`<style>[data-component="${e}"]{container-type:inline-size;display:block}</style>
<div data-component="${e}">
${t}
</div>`,P=(e,t,n,r,a,i,o)=>({kind:e,name:t,category:n,variants:r,propSpecs:a,defaults:i,render:(c,s)=>Ce(e,o.render(c,s)),extract:(c,s)=>o.extract(c,s??"catalog")});var Te=`<style>
[data-component="navbar"]{border-bottom:1px solid var(--line,rgba(0,0,0,.15));padding:14px 20px;display:flex;align-items:baseline;gap:14px}
[data-component="navbar"] .brand{text-decoration:none;font-family:var(--display,Georgia,serif);font-size:1.05rem}
[data-component="navbar"] .brand strong{font-weight:650}
[data-component="navbar"] nav{margin-inline-start:auto;display:flex;gap:10px}
[data-component="navbar"] nav a{text-decoration:none;font-family:var(--label,system-ui,sans-serif);font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;color:var(--soft,rgba(0,0,0,.6))}
[data-component="navbar"] nav a:hover{color:var(--accent,currentColor)}
</style>`,U=(()=>{let e=P("navbar","Navigation","Headers",["site","stack"],[{name:"name",tier:"recommended",type:"text",label:"Business name",description:"The business name the header opens every page with."},{name:"links",tier:"recommended",type:"list",label:"Nav items",item:{name:"link",tier:"recommended",type:"text",label:"Link",description:"One menu entry \u2014 the label shown in the nav and the anchor it opens."},description:"The menu across the top, in order \u2014 each entry's label and the section it scrolls to."},{name:"craftUpper",tier:"advanced",type:"text",label:"Craft line (small caps)",description:"The small-caps craft line beside the name \u2014 the trade, in capitals."}],()=>({brandHref:"#top",mark:"AK",name:"Anushka's Kitchen",craftUpper:"LUXURY CAKES",navLabel:"Site",links:[{label:"Story",href:"#story"}]}),G),t=e.render;return e.render=(n,r)=>Te+t(n,r),e})();var C=["atelier","centered","split","editorial","ledger"],Pe={atelier:"section.hero.atelier{display:flex;flex-direction:column;gap:30px;max-width:760px}",centered:"section.hero.centered{display:flex;flex-direction:column;align-items:center;text-align:center}",split:"section.hero.split{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}",editorial:"section.hero.editorial{display:grid;gap:34px}",ledger:"section.hero.ledger{display:grid;gap:26px;border-left:3px solid var(--accent);padding-left:26px}"},je=/<section class="hero[^"]*">[\s\S]*?<\/section>/,Oe=/<p class="kicker">([\s\S]*?)<\/p>/,Ie=/<h1>([\s\S]*?)<\/h1>/,De=/<p class="lede">([\s\S]*?)<\/p>/,Ve=/<div class="facts mono">\s*<span>([\s\S]*?)<\/span>/,He=/<a class="(btn[^"]*)" href="([^"]*)">([^<]*)<\/a>/g;function K(e,t){return T(e,je,"hero",t)}function J(e,t){let n=/<section class="hero/.test(e)&&/^<section class="hero/.test(e.trim())?e:K(e,t),r=n.match(/<section class="(hero[^"]*)"/)?.[1];r||x("hero",t,"section class not found");let a=r.split(/\s+/);(a[0]!=="hero"||a.length!==2)&&x("hero",t,`class "${r}" is not "hero <variant>"`);let i=C.find(s=>s===a[1]);i||x("hero",t,`unknown variant "${a[1]}"`);let o=(s,h)=>{let m=n.match(s);return(!m||m[1]===void 0)&&x("hero",t,`field "${h}" not found`),m[1]},c=[...n.matchAll(He)].map(s=>({cls:b(s[1]),href:s[2],label:b(s[3])}));return c.length||x("hero",t,"no actions found"),{variant:i,veil:n.includes('class="hero-veil"'),kicker:b(o(Oe,"kicker")),headline:b(o(Ie,"headline")),lede:b(o(De,"lede")),credentials:b(o(Ve,"credentials")),actions:c}}function Y(e){let t=e.actions.map(r=>`      <a class="${g(r.cls)}" href="${r.href}">${g(r.label)}</a>`).join(`
`),n=e.veil?`      <div class="hero-veil" aria-hidden="true"></div>
`:"";return`<section class="hero ${e.variant}">
`+n+`    <p class="kicker">${g(e.kicker)}</p>
    <h1>${g(e.headline)}</h1>
    <p class="lede">${g(e.lede)}</p>
    <div class="facts mono">
      <span>${g(e.credentials)}</span>
    </div>
    <div class="actions">
${t}
    </div>
  </section>`}function X(e){let t=`<style>${Pe[e.variant]}</style>`;return Y(e).replace(`<section class="hero ${e.variant}">
`,`<section class="hero ${e.variant}">
      ${t}
`)}function Ne(e,t){return J(e,t).variant}function Me(e,t,n,r){let a=r??t.variant;C.includes(a)||x("hero",n,`unknown variant "${a}" (known: ${C.join(", ")})`);let i=K(e,n);if(Ne(i,n)===a)return e;let o=X({...t,variant:a});return i===o?e:e.replace(i,()=>o)}var Z={kind:"hero",variants:C,tokens:["--accent","--soft"],extract:J,render:(e,t)=>{let n=t??e.variant;return C.includes(n)||x("hero","(render)",`unknown variant "${t}"`),X({...e,variant:n})},apply:(e,t,n,r)=>Me(e,t,n,r),renderShipped:Y};var _e={arch:'<svg viewBox="0 0 400 500" style="right:4%;top:12%;width:min(38%,340px);opacity:.9" aria-hidden="true"><path d="M200 40 C 90 40 40 140 40 250 L 40 460 L 360 460 L 360 250 C 360 140 310 40 200 40 Z" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".55"/><path d="M200 80 C 120 80 80 160 80 255 L 80 460" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".35"/><circle cx="200" cy="190" r="52" fill="var(--accent)" opacity=".12"/><circle cx="200" cy="190" r="26" fill="var(--accent)" opacity=".2"/></svg>',sun:'<svg viewBox="0 0 300 300" style="right:6%;top:8%;width:min(30%,260px)" aria-hidden="true"><circle cx="150" cy="150" r="70" fill="var(--accent)" opacity=".14"/><circle cx="150" cy="150" r="46" fill="var(--accent)" opacity=".2"/><line x1="150" y1="14" x2="150" y2="46" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="150" y1="254" x2="150" y2="286" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="14" y1="150" x2="46" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="254" y1="150" x2="286" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="54" y1="54" x2="77" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="223" y1="223" x2="246" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="246" y1="54" x2="223" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="77" y1="223" x2="54" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/></svg>',waves:'<svg viewBox="0 0 600 240" style="left:0;bottom:0;width:100%;opacity:.5" aria-hidden="true" preserveAspectRatio="none"><path d="M0 160 C 100 100 200 220 300 160 C 400 100 500 220 600 160 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".08"/><path d="M0 190 C 100 130 200 250 300 190 C 400 130 500 250 600 190 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".12"/><path d="M0 120 C 100 60 200 180 300 120 C 400 60 500 180 600 120" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".3"/></svg>',grid:'<svg viewBox="0 0 400 400" style="right:4%;top:10%;width:min(32%,300px);opacity:.5" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="70" y1="0" x2="70" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="140" y1="0" x2="140" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="210" y1="0" x2="210" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="280" y1="0" x2="280" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="350" y1="0" x2="350" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="70" x2="400" y2="70" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="140" x2="400" y2="140" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="210" x2="400" y2="210" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="280" x2="400" y2="280" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="350" x2="400" y2="350" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><circle cx="210" cy="210" r="90" fill="none" stroke="var(--accent)" stroke-width="1.4" opacity=".5"/><circle cx="210" cy="210" r="60" fill="var(--accent)" opacity=".08"/></svg>'},We={atelier:"arch",centered:"sun",split:"grid",editorial:"waves",ledger:"grid"},Q=(()=>{let e=P("hero","Hero Section","Sections",["atelier","centered","split","editorial","ledger"],[{name:"headline",tier:"recommended",type:"text",label:"Headline",description:"The page's opening line \u2014 the largest words on the site, set as the h1."},{name:"lede",tier:"recommended",type:"longtext",label:"Lede",description:"The sentence under the headline \u2014 what you do, in one breath."},{name:"variant",tier:"recommended",type:"enum",label:"Chrome",options:["atelier","centered","split","editorial","ledger"],description:"Which chrome dresses the hero \u2014 the layout and ornament the headline sits in."},{name:"veil",tier:"advanced",type:"enum",label:"Veil",options:["on","off"],description:"A soft accent glow layered behind the headline \u2014 'off' keeps the background plain."}],()=>({variant:"atelier",veil:!1,kicker:"THE MAKING",headline:"Rooms that hold lives.",lede:"Measured, made, handed over.",credentials:"SINCE 2012",actions:[{cls:"btn primary",href:"#contact",label:"Begin with a plan"}]}),Z),t=e.render;return e.render=(n,r)=>{let a=t(n,r),i=r??n.variant??"atelier",o=_e[We[i]??"arch"]??"";return a.replace(/(<section class="hero [^"]*">)/,`$1
      <div class="hero-art">${o}</div>`)},e})();var w={xs:480,sm:768,md:1024,lg:1280,xl:1536};var l=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),p=e=>e.split("&quot;").join('"').split("&lt;").join("<").split("&gt;").join(">").split("&amp;").join("&"),ee=e=>String(e).replace(/\B(?=(\d{3})+(?!\d))/g,","),k=(e,t)=>`<style>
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
    @media (max-width: ${w.xs}px) { & { padding-inline: 2px; } }
  }
}
@layer nn-${e} {
${t}
}
</style>
<section class="nn-${e}" data-component="${e}">`,$=e=>"</section>";var qe=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title, shown with the chapter marker."},{name:"stats",tier:"recommended",type:"enum",label:"Stat rows",options:["two","three"],description:"How many rows the strip carries \u2014 two for a quiet practice, three when the numbers earn the space."},{name:"numeralScale",tier:"advanced",type:"range",label:"Numeral size (rem)",range:[1.6,3.4],step:.1,unit:"rem",description:"How large the stat numerals render, in rem."}],te={kind:"proof",name:"Stats",category:"Sections",variants:["rows"],propSpecs:qe,defaults:()=>({heading:"The practice",stats:[{value:"8,145",label:"people follow the work"},{value:"73",label:"reels published"}]}),render:(e,t)=>{if(t!==void 0&&t!=="rows")throw new d(`citizen "proof": unknown variant "${t}" (known: "rows")`);let n=e,r=(n.stats??[]).map(a=>`    <p class="proof-row"><strong>${l(a.value)}</strong><span>${l(a.label)}</span></p>`).join(`
`);return k("proof",`.nn-proof {
  & .proof-row {
    display: flex;
    align-items: baseline;
    gap: 16px;
    padding: 14px 0;
    border-bottom: 1px solid var(--line, rgba(0,0,0,.12));
    margin: 0;
    & strong { font-weight: 400; font-size: clamp(1.9rem, 3.6vw, ${n.numeralScale??2.6}rem); line-height: 1; min-width: 3.2ch; }
    & span { font-family: var(--label, system-ui, sans-serif); font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); }
  }
  /* a real :has: hover any row and the chapter marker takes the accent */
  &:has(.proof-row:hover) .band-title::after { background: var(--accent, currentColor); flex-basis: 72px; }
  @media (max-width: ${w.xs}px) { & .proof-row { gap: 10px; } }
}`)+`
  <h2 class="band-title">${l(n.heading)}</h2>
${r}
${$("proof")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new d(`citizen "proof" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=p(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<p class="proof-row"><strong>([^<]*)<\/strong><span>([^<]*)<\/span><\/p>/g)].map(r=>({value:p(r[1]??""),label:p(r[2]??"")}));return{heading:t,stats:n}}};var Be=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The section's title, drawn above the chapters with the marker beneath it."},{name:"chapters",tier:"recommended",type:"longtext",label:"Chapters",description:"The chapter bodies \u2014 each heading in small caps, its lines of prose beneath."},{name:"chapterMarker",tier:"advanced",type:"enum",label:"Chapter marker",options:["tick","none"],description:"The short accent tick under the title \u2014 'none' hides it for a quieter section."}],ne={kind:"story",name:"Text Section",category:"Sections",variants:["chapters"],propSpecs:Be,defaults:()=>({heading:"How we work",chapters:[{heading:"The making",lines:["A measured survey first.","Nothing is bought before the plan is agreed on paper."]}]}),render:(e,t)=>{if(t!==void 0&&t!=="chapters")throw new d(`citizen "story": unknown variant "${t}" (known: "chapters")`);let n=e,r=n.chapterMarker==="none"?"display:none":'content:"";height:1px;flex:0 0 44px;background:var(--accent-soft,rgba(0,0,0,.15))',a=(n.chapters??[]).map(i=>`    <h3>${l(i.heading)}</h3>
${(i.lines??[]).map(o=>`    <p>${l(o)}</p>`).join(`
`)}`).join(`
`);return k("story",`.nn-story {
  & .band-title {
    &::after { ${r} }
    /* a real :has: a chapter heading directly after the title tightens the gap */
    &:has(+ h3) { margin-block-end: 12px; }
  }
  & h3 { font-family: var(--label, system-ui, sans-serif); font-size: .78rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); margin: 26px 0 8px; }
  & h3:first-of-type { margin-top: 0; }
  & p { margin: 0 0 14px; line-height: 1.72; }
}`)+`
  <h2 class="band-title">${l(n.heading)}</h2>
${a}
${$("story")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new d(`citizen "story" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=p(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<h3>([^<]*)<\/h3>\n((?: {4}<p>[^<]*<\/p>\n?)+)/g)].map(r=>({heading:p(r[1]??""),lines:[...(r[2]??"").matchAll(/<p>([^<]*)<\/p>/g)].map(a=>p(a[1]??""))}));return{heading:t,chapters:n}}};var Fe=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The promise line above the ledger \u2014 what the practice takes on."},{name:"items",tier:"recommended",type:"longtext",label:"Ledger entries",description:"Each entry is a name over a line: the service in small caps, its one-sentence description below."},{name:"accentEdge",tier:"advanced",type:"enum",label:"Entry edge",options:["bottom","left"],law:"laws-over-taste",description:"Where the accent rule sits \u2014 a hairline under each entry, or a bar down the name's left edge."}],re={kind:"ledger",name:"Services List",category:"Sections",variants:["ledger"],propSpecs:Fe,defaults:()=>({heading:"What we take on",items:[{name:"Full homes",line:"Concept to handover, one accountable team."}]}),render:(e,t)=>{if(t!==void 0&&t!=="ledger")throw new d(`citizen "ledger": unknown variant "${t}" (known: "ledger")`);let n=e,r=n.accentEdge==="left"?".nn-ledger dt{border-inline-start:3px solid var(--accent,currentColor);padding-inline-start:10px}":".nn-ledger dd{border-bottom:1px solid var(--line,rgba(0,0,0,.12));padding-bottom:16px}",a=(n.items??[]).map(i=>`      <dt>${l(i.name)}</dt>
      <dd>${l(i.line)}</dd>`).join(`
`);return k("ledger",`.nn-ledger {
  margin: 22px 0 0;
  display: grid;
  & dt { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); padding-top: 16px; transition: color .2s; }
  & dd { margin: 6px 0 0; }
  /* a real :has: hovering an entry returns its name to full ink */
  &:has(dd:hover) dt { color: var(--ink, currentColor); }
  ${r}
}`)+`
  <h2 class="band-title">${l(n.heading)}</h2>
    <dl class="ledger nn-ledger">
${a}
    </dl>
${$("ledger")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new d(`citizen "ledger" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=p(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<dt>([^<]*)<\/dt>\n {6}<dd>([^<]*)<\/dd>/g)].map(r=>({name:p(r[1]??""),line:p(r[2]??"")}));return{heading:t,items:n}}};var I=["grid","masonry","carousel"],Ge=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The gallery's title, set above the reel grid."},{name:"reels",tier:"recommended",type:"longtext",label:"Reel paths",description:"Reel paths from your media folder, one per line \u2014 each video shows 4:5 inside the grid."},{name:"quotes",tier:"recommended",type:"longtext",label:"Quotes",description:"Captions worth keeping \u2014 each shows its text, the like count, and the month posted."},{name:"columns",tier:"advanced",type:"number",label:"Grid columns",range:[1,3],description:"How many reels share a row \u2014 one stacked column up to three abreast; in the carousel, how many show per view."},{name:"autoplay",tier:"advanced",type:"enum",label:"Autoplay",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 the strip drifts a reel at a time until the visitor hovers or focuses it."},{name:"arrows",tier:"advanced",type:"enum",label:"Arrows",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 prev and next arrows ride the strip; without script it still scrolls by wheel or touch."}],ae="  & video { width: 100%; aspect-ratio: 4/5; object-fit: cover; display: block; border-radius: 4px; border: 1px solid var(--line, rgba(0,0,0,.12)); background: var(--card, transparent); }",oe="  & .reel-quote { margin: 22px 0 0; & blockquote { margin: 0 0 6px; font-style: italic; } & figcaption { font-family: var(--label, system-ui, sans-serif); font-size: 11.5px; letter-spacing: .12em; color: var(--soft, rgba(0,0,0,.55)); } }",ie={kind:"feed",name:"Gallery",category:"Media",variants:[...I],propSpecs:Ge,defaults:()=>({heading:"From the feed",reels:[],quotes:[{text:"A caption worth reading, from the real feed.",likes:12,when:"Jul 2026"}],autoplay:"off",arrows:"off"}),render:(e,t)=>{let n=t??"grid";if(!I.includes(n))throw new d(`citizen "feed": unknown layout "${t}" (known: ${I.join(", ")})`);let r=e,a=Math.min(Math.max(r.columns??2,1),3),i=v=>String(v??"off")==="on",o=i(r.autoplay),c=i(r.arrows),s=(r.reels??[]).map((v,S)=>`        <figure class="reel">
          <video controls muted playsinline preload="metadata" aria-label="${l(r.reelLabels?.[S]||`Reel ${S+1}`)}">
            <source src="${l(v)}" type="video/mp4">
          </video>
        </figure>`).join(`
`),h=(r.quotes??[]).map(v=>`      <figure class="reel-quote">
        <blockquote><p>${l(v.text)}</p></blockquote>
        <figcaption>&#9825; ${ee(v.likes)} &middot; ${l(v.when)}</figcaption>
      </figure>`).join(`
`),m="",u="";if(n==="grid")m=`  & .reel-grid {
    --nn-feed-cols: ${a};
    display: grid;
    gap: 18px;
    grid-template-columns: repeat(var(--nn-feed-cols), 1fr);
    @container (max-width: 559px) { & { grid-template-columns: 1fr; } }
    @media (max-width: ${w.xs}px) { & { gap: 12px; } }
  }
  & .reel { margin: 0; }`,u=`  <h2 class="band-title">${l(r.heading)}</h2>
  <div class="reel-grid">
${s}
  </div>
${h}`;else if(n==="masonry")m=`  & .reel-grid {
    --nn-feed-cols: ${a};
    column-count: var(--nn-feed-cols);
    column-gap: 18px;
    @container (max-width: 559px) { & { column-count: 1; } }
  }
  & .reel { margin: 0 0 18px; break-inside: avoid; }`,u=`  <h2 class="band-title">${l(r.heading)}</h2>
  <div class="reel-grid">
${s}
  </div>
${h}`;else{m=`  & .car { position: relative; }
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
${c?`  & .car-arrow {
    position: absolute; top: 50%; transform: translateY(-50%); z-index: 2;
    width: 34px; height: 34px; border-radius: 50%; cursor: pointer;
    background: var(--card, #fff); border: 1px solid var(--line, rgba(0,0,0,.12));
    color: var(--ink, inherit); font-size: 18px; line-height: 1;
    display: flex; align-items: center; justify-content: center;
  }
  & .car-prev { left: -12px; }
  & .car-next { right: -12px; }
`:""}  & .reel { margin: 0; }`;let S=c?`  <button class="car-arrow car-prev" type="button" aria-label="Previous reels">\u2039</button>
  <button class="car-arrow car-next" type="button" aria-label="Next reels">\u203A</button>
`:"",f="";if(c||o){let y=[];c&&y.push('document.addEventListener("click",function(e){var b=e.target.closest?e.target.closest(".nn-feed .car-arrow"):null;if(!b)return;var st=b.closest(".nn-feed").querySelector(".car-strip");var t=st?st.querySelector(".reel"):null;if(t)st.scrollBy({left:(b.classList.contains("car-prev")?-1:1)*(t.getBoundingClientRect().width+18),behavior:"smooth"});});'),o&&y.push('setInterval(function(){if(s.matches(":hover")||s.matches(":focus-within"))return;var t=s.querySelector(".reel");if(!t)return;var m=s.scrollWidth-s.clientWidth;if(m<=0)return;var n=s.scrollLeft+t.getBoundingClientRect().width+18;s.scrollTo({left:n>m?0:n,behavior:"smooth"});},4000);'),f=`  <script>(function(){var f=document.currentScript.closest(".nn-feed");var s=f?f.querySelector(".car-strip"):null;if(!s)return;${y.join("")}})();<\/script>
`}return u=`  <h2 class="band-title">${l(r.heading)}</h2>
  <div class="car${o?" car-play":""}">
  <div class="car-strip">
${s}
  </div>
${S}</div>
${h}`,k("feed",`.nn-feed {
${m}
${ae}
${oe}
}`)+`
${u}
${f}${$("feed")}`}return k("feed",`.nn-feed {
${m}
${ae}
${oe}
}`)+`
${u}
${$("feed")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new d(`citizen "feed" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=p(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<source src="([^"]+)" type="video\/mp4">/g)].map(s=>s[1]??""),r=[...e.matchAll(/<video [^>]*aria-label="([^"]*)">/g)].map(s=>p(s[1]??"")),a=[...e.matchAll(/<blockquote><p>([\s\S]*?)<\/p><\/blockquote>\s*<figcaption>&#9825; ([\d,]+) &middot; ([^<&]+)<\/figcaption>/g)].map(s=>({text:p((s[1]??"").replace(/<br\s*\/?>/g,`
`)),likes:Number((s[2]??"0").replace(/,/g,"")),when:(s[3]??"").trim()})),i=Number(e.match(/--nn-feed-cols:\s*(\d+)/)?.[1]??2),o=e.includes("car-play")?"on":"off",c=e.includes("car-arrow")?"on":"off";return{heading:t,reels:n,reelLabels:r,quotes:a,columns:i,autoplay:o,arrows:c}}};var Ue=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the booking form."},{name:"note",tier:"recommended",type:"longtext",label:"Intro note",description:"The one-line promise under the title \u2014 what writing in earns the visitor."},{name:"cta",tier:"recommended",type:"text",label:"Button text",description:"The submit button's text \u2014 the words the visitor presses to send the form."},{name:"whatsapp",tier:"recommended",type:"text",label:"WhatsApp digits",description:"The number the WhatsApp link dials \u2014 digits only."},{name:"fieldStyle",tier:"advanced",type:"enum",label:"Field style",options:["underline","boxed"],law:"laws-over-taste",description:"How the fields draw \u2014 a quiet underline, or a boxed outline with rounded corners."}],se={kind:"contact",name:"Contact Form",category:"Forms",variants:["form"],propSpecs:Ue,defaults:()=>({heading:"Say hello",note:"Write two lines \u2014 the reply comes the same day.",cta:"Say hello",whatsapp:"919876543210"}),render:(e,t)=>{if(t!==void 0&&t!=="form")throw new d(`citizen "contact": unknown variant "${t}" (known: "form")`);let n=e;return k("contact",`.nn-contact {
  & .book-form {
    display: grid;
    gap: 16px;
    max-width: 520px;
    margin-top: 24px;
    & .form-label { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .18em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); transition: color .2s; }
    & .form-field { width: 100%; margin-top: 6px; font: inherit; color: inherit; background: transparent; transition: border-color .25s; }
    & .form-field {
      ${n.fieldStyle==="boxed"?"border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; padding: 10px 12px;":"border: none; border-bottom: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 0; padding: 10px 2px;"}
    }
    & .form-field:focus { outline: none; border-color: var(--accent, currentColor); box-shadow: 0 1px 0 var(--accent, currentColor); }
    /* a real :has: the label above the focused field takes the accent */
    & .form-label:has(+ .form-field:focus) { color: var(--accent, currentColor); }
    & .form-submit { justify-self: start; margin-top: 4px; padding: 12px 28px; font: inherit; font-size: 15px; color: var(--paper, #fff); background: var(--accent, #333); border: 1px solid var(--accent, currentColor); border-radius: 100px; cursor: pointer; }
  }
  & .book-alt { color: var(--soft, rgba(0,0,0,.55)); font-size: .95rem; }
}`)+`
  <h2 class="band-title">${l(n.heading)}</h2>
    <p>${l(n.note)}</p>
    <form class="book-form" novalidate>
      <label class="form-label" for="nn-contact-name">Your name</label>
      <input class="form-field" id="nn-contact-name" name="name" type="text" aria-describedby="nn-contact-error" required>
      <label class="form-label" for="nn-contact-need">What do you need</label>
      <input class="form-field" id="nn-contact-need" name="need" type="text" aria-describedby="nn-contact-error" required>
      <output class="form-error" id="nn-contact-error" role="alert"></output>
      <button class="form-submit" type="submit">${l(n.cta)}</button>
    </form>
    <p class="book-alt">Prefer to write directly? <a href="https://wa.me/${l(n.whatsapp)}">WhatsApp us</a>.</p>
${$("contact")}`},extract:e=>{if(!e.includes('class="book-form"'))throw new d(`citizen "contact" extract: the class="book-form" anchor is missing \u2014 this markup is not this citizen's render`);return{heading:p(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),note:p(e.match(/<\/h2>\s*<p>([^<]+)<\/p>/)?.[1]??""),cta:p(e.match(/<button class="form-submit"[^>]*>([^<]+)<\/button>/)?.[1]??""),whatsapp:e.match(/https:\/\/wa\.me\/(\d+)/)?.[1]??""}}};var Ke=[{name:"mark",tier:"recommended",type:"text",label:"Footer mark",description:"The closing line of every page \u2014 the studio's name and city, in soft ink."},{name:"phone",tier:"recommended",type:"text",label:"Phone",description:"The number shown at the close, linked to WhatsApp with the same digits."},{name:"igHandle",tier:"advanced",type:"text",label:"Instagram handle",description:"The Instagram profile linked after the phone \u2014 the handle without the @."}],ce={kind:"footer",name:"Footer",category:"Footer",variants:["closing"],propSpecs:Ke,defaults:()=>({mark:"The Studio \xB7 The City",phone:"+91 98765 43210",igHandle:"thestudio"}),render:(e,t)=>{if(t!==void 0&&t!=="closing")throw new d(`citizen "footer": unknown variant "${t}" (known: "closing")`);let n=e,r=n.phone.replace(/\D/g,""),a=n.igHandle?` &middot; <a class="foot-ig" href="https://www.instagram.com/${l(n.igHandle)}/">@${l(n.igHandle)}</a>`:"";return`<style>
.nn-footer{container-type:inline-size;display:block;border-top:1px solid var(--line,rgba(0,0,0,.15));padding:34px 20px 52px;color:var(--soft,rgba(0,0,0,.55));font-size:13.5px}
.nn-footer p{margin:0 0 8px}
.nn-footer a{color:inherit}
</style>
<footer class="nn-footer" data-component="footer">
  <p class="foot-mark">${l(n.mark)}</p>
  <p class="foot-links">WhatsApp <a class="foot-tel" href="https://wa.me/${r}">${l(n.phone)}</a>${a}</p>
</footer>`},extract:e=>{if(!e.includes('class="foot-mark"'))throw new d(`citizen "footer" extract: the class="foot-mark" anchor is missing \u2014 this markup is not this citizen's render`);return{mark:p(e.match(/class="foot-mark">([^<]*)<\/p>/)?.[1]??""),phone:p(e.match(/class="foot-tel"[^>]*>([^<]+)<\/a>/)?.[1]??""),igHandle:e.match(/class="foot-ig" href="https:\/\/www\.instagram\.com\/([^"/]+)\/">/)?.[1]??""}}};var D=["free","arch","circle"],Je=[{name:"src",tier:"recommended",type:"media",label:"Picture",accept:["image/jpeg","image/png","image/webp","image/gif"],description:"The picture's site-relative path \u2014 assets/studio/\u2026 from the Kiln, or instagram/\u2026 from the harvest. No https:// links: a picture lives on the site."},{name:"alt",tier:"recommended",type:"text",label:"Alt text",required:!0,description:"What the picture shows, in words \u2014 the honesty law. An unnamed picture does not enter the page; say what a visitor would see."},{name:"shape",tier:"recommended",type:"enum",label:"Shape",options:[...D],description:"The frame the picture wears \u2014 free stands square, arch carries the house's rounded vault, circle rounds it to a coin."},{name:"focal",tier:"advanced",type:"text",label:"Focal point",description:"Where the picture's centre sits when the shape must crop it \u2014 'X% Y%'; '50% 30%' keeps a face high inside the arch."}],le={kind:"image",name:"Image",category:"Media",variants:["frame"],propSpecs:Je,defaults:()=>({src:"",alt:"The picture's name, in one honest line.",shape:"arch",focal:""}),render:(e,t)=>{if(t!==void 0&&t!=="frame")throw new d(`citizen "image": unknown variant "${t}" (known: "frame")`);let n=e,r=D.includes(n.shape)?n.shape:void 0;if(!r)throw new d(`citizen "image": unknown shape "${String(n.shape)}" (known: ${D.join(", ")})`);let a=String(n.alt??""),i=String(n.focal??"").trim(),o=i?` style="object-position: ${l(i)}"`:"",c=String(n.src??"").trim()===""?`  <figure class="pic shape-${r} pic-empty" role="img" aria-label="${l(a)}"></figure>`:`  <figure class="pic shape-${r}">
    <img src="${l(n.src)}" alt="${l(a)}" loading="lazy"${o}>
  </figure>`;return k("image",`.nn-image {
  & .pic { margin: 0; }
  & .pic img, & .pic.pic-empty { width: 100%; display: block; object-fit: cover; }
  & .shape-free img, & .shape-free.pic-empty { aspect-ratio: 4/3; border-radius: 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-arch img, & .shape-arch.pic-empty { aspect-ratio: 3/4; border-radius: 999px 999px 6px 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-circle img, & .shape-circle.pic-empty { aspect-ratio: 1/1; border-radius: 50%; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .pic-empty {
    background: repeating-linear-gradient(45deg, transparent 0 9px, var(--accent-soft, rgba(0,0,0,.05)) 9px 18px);
  }
  @media (max-width: ${w.xs}px) { & .pic { margin-inline: 2px; } }
}`)+`
${c}
${$("image")}`},extract:(e,t)=>{let n=t??"catalog";if(!e.includes('data-component="image"'))throw new d(`citizen "image" extract [${n}]: the data-component="image" anchor is missing \u2014 this markup is not this citizen's render`);let r=e.match(/<figure[^>]*class="pic shape-(free|arch|circle)/)?.[1];if(!r)throw new d(`citizen "image" extract [${n}]: no shape class found \u2014 this markup is not this citizen's render`);let a=e.match(/<img ([^>]*)>/)?.[1]??"",i=(h,m)=>h.match(new RegExp(`${m}="([^"]*)"`))?.[1],o=i(a,"alt")??e.match(/aria-label="([^"]*)"/)?.[1]??"",c=i(a,"src")??"",s=(e.match(/object-position:\s*([^"]+)/)?.[1]??"").trim();return{src:p(c),alt:p(o),shape:r,focal:p(s)}}};var de=new Map([U,Q,te,ne,re,ie,se,ce,le].map(e=>[e.kind,e]));function pe(e){let t=de.get(e);if(!t)throw new Error(`catalog: no citizen named "${e}" \u2014 the known kinds are: ${Ye().join(", ")}`);return t}function Ye(){return[...de.keys()]}var z={beauty:{label:"Beauty & Bridal",light:{paper:"#faf6f1",ink:"#2b2420",soft:"#6f6259",accent:"#9c5a4c","accent-soft":"rgba(156,90,76,.14)",line:"rgba(43,36,32,.16)",card:"#fffdf9"},dark:{paper:"#191412",ink:"#ede4da",soft:"#a89a8e",accent:"#d29486","accent-soft":"rgba(210,148,134,.13)",line:"rgba(237,228,218,.18)",card:"#221b18"}},interiors:{label:"Interiors & Spaces",light:{paper:"#f4f1ea",ink:"#3b3126",soft:"#857b6e",accent:"#a98d5f","accent-soft":"rgba(169,141,95,.15)",line:"rgba(59,49,38,.18)",card:"#fffdf6"},dark:{paper:"#1c1915",ink:"#e4dcc8",soft:"#a39a8a",accent:"#c9ae7c","accent-soft":"rgba(201,174,124,.14)",line:"rgba(228,220,200,.2)",card:"#262119"}},wellness:{label:"Nutrition & Mind",light:{paper:"#f5f7f2",ink:"#26332b",soft:"#66756c",accent:"#4f7a5e","accent-soft":"rgba(79,122,94,.14)",line:"rgba(38,51,43,.17)",card:"#fdfefb"},dark:{paper:"#151b17",ink:"#e2e8df",soft:"#93a298",accent:"#8fb99e","accent-soft":"rgba(143,185,158,.13)",line:"rgba(226,232,223,.19)",card:"#1c2420"}},coaching:{label:"Coaching & Movement",light:{paper:"#faf7f0",ink:"#23211c",soft:"#6e6a60",accent:"#a07d22","accent-soft":"rgba(160,125,34,.15)",line:"rgba(35,33,28,.16)",card:"#fffdf7"},dark:{paper:"#181613",ink:"#ece7da",soft:"#a29b8c",accent:"#d3ac4e","accent-soft":"rgba(211,172,78,.14)",line:"rgba(236,231,218,.19)",card:"#201d18"}},bakes:{label:"Bakes & Cakes",light:{paper:"#fbf6ec",ink:"#35281e",soft:"#77664f",accent:"#b4763b","accent-soft":"rgba(180,118,59,.15)",line:"rgba(53,40,30,.17)",card:"#fffdf6"},dark:{paper:"#1a1410",ink:"#f0e6d6",soft:"#a8977f",accent:"#d19a5e","accent-soft":"rgba(209,154,94,.14)",line:"rgba(240,230,214,.19)",card:"#241b14"}},estates:{label:"Real Estate",light:{paper:"#f7f6f3",ink:"#262b31",soft:"#68707a",accent:"#8c7a54","accent-soft":"rgba(140,122,84,.15)",line:"rgba(38,43,49,.16)",card:"#fefdfb"},dark:{paper:"#16191c",ink:"#e5e7e4",soft:"#98a1a8",accent:"#c0aa78","accent-soft":"rgba(192,170,120,.14)",line:"rgba(229,231,228,.19)",card:"#1d2125"}},atelier:{label:"Fashion & Atelier",light:{paper:"#fbfaf8",ink:"#1e1c1a",soft:"#6c6862",accent:"#7a3b3b","accent-soft":"rgba(122,59,59,.13)",line:"rgba(30,28,26,.15)",card:"#ffffff"},dark:{paper:"#171514",ink:"#ece8e2",soft:"#a29c93",accent:"#c07a6f","accent-soft":"rgba(192,122,111,.13)",line:"rgba(236,232,226,.18)",card:"#201d1b"}},education:{label:"Tutors & Learning",light:{paper:"#f8f7f2",ink:"#2a2d33",soft:"#6a6f78",accent:"#46617a","accent-soft":"rgba(70,97,122,.14)",line:"rgba(42,45,51,.16)",card:"#fefdfb"},dark:{paper:"#16181b",ink:"#e4e6ea",soft:"#99a0ab",accent:"#8ba6c0","accent-soft":"rgba(139,166,192,.14)",line:"rgba(228,230,234,.19)",card:"#1d2024"}},pets:{label:"Pets & Care",light:{paper:"#f7f5ef",ink:"#2e2a22",soft:"#6f6a5c",accent:"#5a6b3f","accent-soft":"rgba(90,107,63,.14)",line:"rgba(46,42,34,.16)",card:"#fefcf7"},dark:{paper:"#171612",ink:"#eae6da",soft:"#a19a88",accent:"#a9ba80","accent-soft":"rgba(169,186,128,.13)",line:"rgba(234,230,218,.18)",card:"#201e18"}}};var j=["header","sidebar-left","main","sidebar-right","footer"],fe=z,V=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),me={single:"minmax(0, 1fr)","with-left-sidebar":"minmax(0, 280px) minmax(0, 1fr)","with-right-sidebar":"minmax(0, 1fr) minmax(0, 280px)","both-sidebars":"minmax(0, 240px) minmax(0, 1fr) minmax(0, 240px)"};function ge(e){return e==="header"?"header":e==="main"?"main":e==="sidebar-left"||e==="sidebar-right"?"aside":"div"}function Xe(e,t){let n=new Map;return(e??[]).map(r=>{if(r.hidden)return null;let a=t(r.kind),i=r.variant??a.variants[0]??"",o=(n.get(r.kind)??0)+1;n.set(r.kind,o);let c=r.label===void 0?"":` label="${encodeURIComponent(r.label)}"`,s=a.render(r.props,i);return`<!--nn-section:${r.kind}:${i}:id="${r.kind}-${o}"${c}-->
${s}
<!--/nn-section-->`}).filter(r=>r!==null).join(`
`)}function he(e,t){let n=e.theme??"beauty",r=fe[n]??fe.beauty,a=f=>Object.entries(f).map(([y,O])=>`--${y}:${O}`).join(";"),i=e.palette?Object.entries(e.palette).filter(([f,y])=>f in r.light&&y!==r.light[f]).map(([f,y])=>`--${f}:${y}`):[],o=Object.entries(w).map(([f,y],O)=>`@media (max-width:${y}px){.nn-page{--nn-pad:${18-O*2}px}}`).join(`
`),c=me[e.layout]??me.single,s=f=>{let y=Xe(e.slots[f],t);return y?`<!--nn-slot:${f}-->
<${ge(f)} class="nn-slot" data-slot="${f}">
${y}
</${ge(f)}>
<!--/nn-slot:${f}-->`:""},h=f=>(e.slots[f]?.length??0)>0,m=s("header"),u=[];h("sidebar-left")&&u.push(s("sidebar-left")),u.push(s("main")),h("sidebar-right")&&u.push(s("sidebar-right"));let v=e.layout==="single"?u.join(`
`):`<div class="nn-shell">
${u.join(`
`)}
</div>`,S=s("footer");return`<!DOCTYPE html>
<html lang="en" data-theme-domain="${V(n)}" data-layout="${e.layout}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${V(e.title)}</title>
${e.description?`<meta name="description" content="${V(e.description)}">
`:""}<meta name="theme-color" content="${r.light.paper}">
<style>
@layer nn-page {
  :root {
    color-scheme: light;
    ${a(r.light)}${i.length?";"+i.join(";"):""}
    --body: Georgia, "Iowan Old Style", serif;
    --display: Georgia, "Iowan Old Style", serif;
    --label: system-ui, "Segoe UI", sans-serif;
  }
  [data-theme="dark"] {
    color-scheme: dark;
    ${a(r.dark)}
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) { color-scheme: dark; ${a(r.dark)} }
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
  @media (max-width: ${w.sm}px) {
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
    @media (max-width: ${w.xs}px) { section.hero { grid-template-columns: 1fr; } }
  }
  ${o}
}
</style>
</head>
<body>
<div class="nn-page">
${m}
${v}
${S}
</div>
</body>
</html>
`}var A=class extends Error{constructor(t){super(t),this.name="ParseError"}};function Ze(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function L(e,t){if(!Ze(e))throw new A(`${t}: expected an object, got ${H(e)}`);return e}function H(e){return e===null?"null":Array.isArray(e)?"an array":typeof e}function E(e,t,n={}){if(typeof e!="string")throw new A(`${t}: expected a string, got ${H(e)}`);if(n.max!==void 0&&e.length>n.max)throw new A(`${t}: longer than ${n.max} characters`);if(n.pattern!==void 0&&!n.pattern.test(e))throw new A(`${t}: malformed`);return e}function ue(e,t){if(!Array.isArray(e))throw new A(`${t}: expected an array, got ${H(e)}`);return e}function N(e,t,n={}){return E(e[t],t,n)}function M(e,t,n={}){return e[t]===void 0?void 0:E(e[t],t,n)}var ye=["single","with-left-sidebar","with-right-sidebar","both-sidebars"];function Qe(e){let t=L(e,"slots");for(let r of Object.keys(t))if(!j.some(a=>a===r))throw new TypeError(`slots.${r}: unknown slot id (expected one of ${j.join(" | ")})`);let n={};for(let r of j){let a=t[r];a!==void 0&&(n[r]=ue(a,`slots.${r}`).map((i,o)=>{let c=L(i,`slots.${r}[${o}]`),s=E(c.kind,`slots.${r}[${o}].kind`,{max:60}),h=c.variant===void 0?void 0:E(c.variant,`slots.${r}[${o}].variant`,{max:40}),m=L(c.props,`slots.${r}[${o}].props`),u={kind:s,props:m};h!==void 0&&(u.variant=h);let v=c.id===void 0?void 0:E(c.id,`slots.${r}[${o}].id`,{max:60});v!==void 0&&(u.id=v);let S=c.label===void 0?void 0:E(c.label,`slots.${r}[${o}].label`,{max:200});S!==void 0&&(u.label=S);let f=c.hidden;if(f!==void 0){if(f!==!0)throw new TypeError(`slots.${r}[${o}].hidden: expected true when present`);u.hidden=!0}let y=c.locked;if(y!==void 0){if(y!==!0)throw new TypeError(`slots.${r}[${o}].locked: expected true when present`);u.locked=!0}return u}))}return n}function be(e){try{let t=L(e,"page"),n=N(t,"title",{max:200}),r=M(t,"theme",{max:40});if(r!==void 0&&!Object.keys(z).includes(r))throw new TypeError(`theme: "${r}" is not a known world`);let a=N(t,"layout",{max:20}),i=ye.find(s=>s===a);if(!i)throw new TypeError(`layout: "${a}" is not a known layout (expected one of ${ye.join(" | ")})`);let o=M(t,"description",{max:400}),c;if(t.palette!==void 0&&t.palette!==null){let s=L(t.palette,"palette");c={};for(let[h,m]of Object.entries(s)){if(typeof m!="string")throw new TypeError(`palette.${h}: expected a string, got ${typeof m}`);c[h]=m}}return{title:n,theme:r,layout:i,slots:Qe(t.slots),...o!==void 0?{description:o}:{},...c!==void 0?{palette:c}:{}}}catch(t){throw t instanceof A?new TypeError(t.message):t}}var R=(e,t)=>({law:e,message:t});function et(e){let t=[],n=e.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]??"";if(!n)return t;let r=n.match(/<header[\s>]/i);if(!r)return t;let a=n.slice(0,r.index??0);a=a.replace(/<style[^>]*>[\s\S]*?<\/style>/gi,"").replace(/<!--[\s\S]*?-->/g,""),a=a.replace(/<a class="skip-link"[\s\S]*?<\/a>/i,"");let i=a.replace(/<[^>]+>/g,"").trim();i.length>0&&t.push(R("header",`visible content precedes the header in the body: ${i.slice(0,60)}`));let o=n.slice(r.index??0).match(/<header[^>]*>/i)?.[0]??"";return/\sstyle="[^"]*(max-)?width\s*:/i.test(o)&&t.push(R("header","the header carries an inline width constraint \u2014 its width is grammar, not style")),t}function tt(e){let t=[],n=e.replace(/<script[\s\S]*?<\/script>/gi,"");return/<h1[\s>]/i.test(n)||t.push(R("document-king","no h1 in the static markup \u2014 the name of the page is injected by script")),/<a\s[^>]*href="#[^"]+"/i.test(n)||t.push(R("document-king","no in-page link in the static markup \u2014 navigation depends on script")),(n.match(/<p[\s>]/gi)??[]).length===0&&t.push(R("document-king","no prose in the static markup \u2014 the meaning is borrowed from script")),t}function nt(e){let t=(e.match(/<h1[\s>]/gi)??[]).length;return t===1?[]:[R("single-h1",`a page announces itself once; found ${t}`)]}function rt(e,t){let n=[],a=(t??[...e.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(o=>o[1]??"").join(`
`)).replace(/@layer\s+[a-z0-9-]+\s*\{/gi,""),i=[...e.matchAll(/data-component="([a-z0-9-]+)"/gi)].map(o=>o[1]??"");for(let o of new Set(i)){let c=new RegExp(`<[^>]*data-component="${o}"[^>]*>`,"i"),s=e.match(c)?.[0]??"",h=s.match(/\bid="([^"]+)"/i)?.[1]??"",m=(s.match(/\bclass="([^"]+)"/i)?.[1]??"").split(/\s+/).filter(Boolean);if(!/container-type\s*:\s*inline-size/.test(a)){n.push(R("container",`component "${o}" has no container-type: inline-size anywhere in the stylesheet`));continue}[...a.matchAll(/([^{}]+)\{[^}]*container-type[^}]*\}/g)].some(S=>{let f=S[1]??"";return f.includes(`data-component="${o}"`)||h&&f.includes(`#${h}`)||m.some(y=>f.includes(`.${y}`))})||n.push(R("container",`component "${o}" is not covered by a container-type rule`))}return n}var at=["https://wa.me/","https://www.instagram.com/","https://instagram.com/"];function ot(e){let t=[];for(let n of e.matchAll(/(?:src|href)="(https?:\/\/[^"]+)"/gi)){let r=n[1]??"";at.some(a=>r.startsWith(a))||t.push(R("offline",`external subresource: ${r.slice(0,80)}`))}return t}function it(e,t,n){try{let r=t(e);return n(e,r)===e?[]:[R("byte","apply(extract(html)) drifted from html \u2014 the incision is not surgical")]}catch(r){return[R("byte",`the round trip threw: ${String(r).slice(0,90)}`)]}}var _={header:{statute:{id:"header",name:"The Header Stands Full Width",statement:"The header, if present, stands at the top of the body and takes the full width of the screen; its height is free, its width is grammar.",severity:"reject"},validate:e=>et(e),checks:2},"document-king":{statute:{id:"document-king",name:"The Document Stays King",statement:"No script is ever required for a page to render its meaning; the static markup carries the name, the voice, the way in.",severity:"reject"},validate:e=>tt(e),checks:3},byte:{statute:{id:"byte",name:"The Byte Law",statement:"An edit that changes nothing writes nothing, and every edit proves its own incision: apply(extract(html)) is html, byte for byte.",severity:"reject"},validate:(e,t)=>it(e,t.byte.extract,t.byte.apply),checks:1,when:e=>!!e.byte},"single-h1":{statute:{id:"single-h1",name:"One Announcement",statement:"A page announces itself exactly once \u2014 one h1, no more, no fewer.",severity:"reject"},validate:e=>nt(e),checks:1},container:{statute:{id:"container",name:"Every Component Is a Container",statement:"Every declared component declares container-type: inline-size \u2014 the pot before the weather.",severity:"reject"},validate:(e,t)=>rt(e,t.css),checks:1},offline:{statute:{id:"offline",name:"The Offline Law",statement:"No external subresources; a page's meaning survives an airplane. WhatsApp and Instagram profile links are channels, not subresources.",severity:"reject"},validate:e=>ot(e),checks:2},"laws-over-taste":{statute:{id:"laws-over-taste",name:"Laws Override Taste",statement:"The laws reject; taste merely colors. Everything not forbidden is allowed, and the forbidden is small, argued, and tested.",severity:"reject"},validate:()=>[],checks:0}},st=Object.values(_).map(e=>e.statute),Rn=Object.values(_).map(e=>({id:e.statute.id,name:e.statute.name,statement:e.statute.statement}));function xe(e,t={}){let n=[],r=0;for(let a of st){let i=_[a.id];i.when&&!i.when(t)||(r+=i.checks,n.push(...i.validate(e,t)))}return{ok:n.length===0,violations:n,checks:r}}function ve(e){let t;try{t=be(e)}catch(a){if(a instanceof TypeError)return{ok:!1,error:a.message};throw a}let n=he(t,pe),r=xe(n);return{ok:r.ok,html:n,violations:r.violations,checks:r.checks}}var Nn=Object.fromEntries(Object.entries(z).map(([e,t])=>[e,t.label]));window.StudioEngine={composeHandler:ve};})();
