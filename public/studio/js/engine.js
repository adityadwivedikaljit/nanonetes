(()=>{var y=class extends Error{};var O=e=>e.replaceAll("&#x27;","'").replaceAll("&#39;","'").replaceAll("&quot;",'"').replaceAll("&amp;","&"),z=e=>e.replaceAll("&","&amp;").replaceAll("'","&#x27;").replaceAll('"',"&quot;");function P(e,n,r){throw new y(`component "${e}" drifted in ${n}: ${r}`)}function Y(e,n,r,t){let o=e.match(new RegExp(n.source,n.flags.replace("g","")));return o||P(r,t,"region not found"),o[0]}var ae=["site","stack"],se=/<header class="site[^"]*">[\s\S]*?<\/header>/,We=/<span class="brand-mark">([^<]*)<\/span>/,Be=/<span><strong>([\s\S]*?)<\/strong><br>/,Me=/<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">([^<]*)<\/small>/,_e=/<a class="brand" href="([^"]*)">/,Fe=/<nav class="site-nav" aria-label="([^"]*)">/,qe=/<a href="([^"]*)">([^<]*)<\/a>/g;function ce(e,n){return Y(e,se,"navbar",n)}function Ue(e,n){let r=se.test(e)&&e.match(/^<header/)?.index===0?e:ce(e,n),t=(c,$)=>{let b=r.match(c);return(!b||b[1]===void 0)&&P("navbar",n,`field "${$}" not found`),b[1]},o=r.match(Fe);o||P("navbar",n,'field "nav" not found');let s=o.index+o[0].length,i=r.indexOf("</nav>",s);i<0&&P("navbar",n,'field "nav" not closed');let l=[...r.slice(s,i).matchAll(qe)].map(c=>({href:O(c[1]),label:O(c[2])}));return l.length||P("navbar",n,"nav has no links"),{brandHref:O(t(_e,"brand href")),mark:O(t(We,"mark")),name:O(t(Be,"name")),craftUpper:O(t(Me,"craft")),navLabel:O(o[1]),links:l}}function Ge(e){let n=e.links.map(r=>`<a href="${z(r.href)}">${z(r.label)}</a>`).join("");return`<header class="site">
  <a class="brand" href="${z(e.brandHref)}"><span class="brand-mark">${z(e.mark)}</span>
    <span><strong>${z(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${z(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${z(e.navLabel)}">
    ${n}
  </nav>
</header>`}function Je(e){let n=e.links.map(t=>`<a href="${z(t.href)}">${z(t.label)}</a>`).join("");return`<header class="site stack">
  <style>header.site.stack{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}header.site.stack .site-nav{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}</style>
  <a class="brand" href="${z(e.brandHref)}"><span class="brand-mark">${z(e.mark)}</span>
    <span><strong>${z(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${z(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${z(e.navLabel)}">
    ${n}
  </nav>
</header>`}function ie(e,n="site"){return n==="site"?Ge(e):n==="stack"?Je(e):P("navbar","(render)",`unknown variant "${n}" (known: ${ae.join(", ")})`)}var le={kind:"navbar",variants:ae,tokens:["--soft"],extract:Ue,render:ie,apply(e,n,r,t="site"){let o=ce(e,r),s=ie(n,t);return o===s?e:e.replace(o,()=>s)}};var Ye=(e,n)=>`<style>[data-component="${e}"]{container-type:inline-size;display:block}</style>
<div data-component="${e}">
${n}
</div>`,K=(e,n,r,t,o,s,i)=>({kind:e,name:n,category:r,variants:t,propSpecs:o,defaults:s,render:(l,c)=>Ye(e,i.render(l,c)),extract:(l,c)=>i.extract(l,c??"catalog")});var Ke=`<style>
[data-component="navbar"]{border-bottom:1px solid var(--line,rgba(0,0,0,.15));padding:14px 20px;display:flex;align-items:baseline;gap:14px}
[data-component="navbar"] .brand{text-decoration:none;font-family:var(--display,Georgia,serif);font-size:1.05rem}
[data-component="navbar"] .brand strong{font-weight:650}
[data-component="navbar"] nav{margin-inline-start:auto;display:flex;gap:10px}
[data-component="navbar"] nav a{text-decoration:none;font-family:var(--label,system-ui,sans-serif);font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;color:var(--soft,rgba(0,0,0,.6))}
[data-component="navbar"] nav a:hover{color:var(--accent,currentColor)}
</style>`,de=(()=>{let e=K("navbar","Navigation","Headers",["site","stack"],[{name:"name",tier:"recommended",type:"text",label:"Business name",description:"The business name the header opens every page with."},{name:"links",tier:"recommended",type:"list",label:"Nav items",item:{name:"link",tier:"recommended",type:"text",label:"Link",description:"One menu entry \u2014 the label shown in the nav and the anchor it opens."},description:"The menu across the top, in order \u2014 each entry's label and the section it scrolls to."},{name:"craftUpper",tier:"advanced",type:"text",label:"Craft line (small caps)",description:"The small-caps craft line beside the name \u2014 the trade, in capitals."}],()=>({brandHref:"#top",mark:"YM",name:"Your Business Name",craftUpper:"YOUR CRAFT LINE",navLabel:"Site",links:[{label:"Story",href:"#story"}]}),le),n=e.render;return e.render=(r,t)=>Ke+n(r,t),e})();var G=["atelier","centered","split","editorial","ledger"],Ze={atelier:"section.hero.atelier{display:flex;flex-direction:column;gap:30px;max-width:760px}",centered:"section.hero.centered{display:flex;flex-direction:column;align-items:center;text-align:center}",split:"section.hero.split{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}",editorial:"section.hero.editorial{display:grid;gap:34px}",ledger:"section.hero.ledger{display:grid;gap:26px;border-left:3px solid var(--accent);padding-left:26px}"},Qe=/<section class="hero[^"]*">[\s\S]*?<\/section>/,Xe=/<p class="kicker">([\s\S]*?)<\/p>/,et=/<h1>([\s\S]*?)<\/h1>/,tt=/<p class="lede">([\s\S]*?)<\/p>/,nt=/<div class="facts mono">\s*<span>([\s\S]*?)<\/span>/,rt=/<a class="(btn[^"]*)" href="([^"]*)">([^<]*)<\/a>/g;function pe(e,n){return Y(e,Qe,"hero",n)}function fe(e,n){let r=/<section class="hero/.test(e)&&/^<section class="hero/.test(e.trim())?e:pe(e,n),t=r.match(/<section class="(hero[^"]*)"/)?.[1];t||P("hero",n,"section class not found");let o=t.split(/\s+/);(o[0]!=="hero"||o.length!==2)&&P("hero",n,`class "${t}" is not "hero <variant>"`);let s=G.find(c=>c===o[1]);s||P("hero",n,`unknown variant "${o[1]}"`);let i=(c,$)=>{let b=r.match(c);return(!b||b[1]===void 0)&&P("hero",n,`field "${$}" not found`),b[1]},l=[...r.matchAll(rt)].map(c=>({cls:O(c[1]),href:c[2],label:O(c[3])}));return l.length||P("hero",n,"no actions found"),{variant:s,veil:r.includes('class="hero-veil"'),kicker:O(i(Xe,"kicker")),headline:O(i(et,"headline")),lede:O(i(tt,"lede")),credentials:O(i(nt,"credentials")),actions:l}}function me(e){let n=e.actions.map(t=>`      <a class="${z(t.cls)}" href="${t.href}">${z(t.label)}</a>`).join(`
`),r=e.veil?`      <div class="hero-veil" aria-hidden="true"></div>
`:"";return`<section class="hero ${e.variant}">
`+r+`    <p class="kicker">${z(e.kicker)}</p>
    <h1>${z(e.headline)}</h1>
    <p class="lede">${z(e.lede)}</p>
    <div class="facts mono">
      <span>${z(e.credentials)}</span>
    </div>
    <div class="actions">
${n}
    </div>
  </section>`}function ue(e){let n=`<style>${Ze[e.variant]}</style>`;return me(e).replace(`<section class="hero ${e.variant}">
`,`<section class="hero ${e.variant}">
      ${n}
`)}function ot(e,n){return fe(e,n).variant}function it(e,n,r,t){let o=t??n.variant;G.includes(o)||P("hero",r,`unknown variant "${o}" (known: ${G.join(", ")})`);let s=pe(e,r);if(ot(s,r)===o)return e;let i=ue({...n,variant:o});return s===i?e:e.replace(s,()=>i)}var ge={kind:"hero",variants:G,tokens:["--accent","--soft"],extract:fe,render:(e,n)=>{let r=n??e.variant;return G.includes(r)||P("hero","(render)",`unknown variant "${n}"`),ue({...e,variant:r})},apply:(e,n,r,t)=>it(e,n,r,t),renderShipped:me};var at={arch:'<svg viewBox="0 0 400 500" style="right:4%;top:12%;width:min(38%,340px);opacity:.9" aria-hidden="true"><path d="M200 40 C 90 40 40 140 40 250 L 40 460 L 360 460 L 360 250 C 360 140 310 40 200 40 Z" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".55"/><path d="M200 80 C 120 80 80 160 80 255 L 80 460" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".35"/><circle cx="200" cy="190" r="52" fill="var(--accent)" opacity=".12"/><circle cx="200" cy="190" r="26" fill="var(--accent)" opacity=".2"/></svg>',sun:'<svg viewBox="0 0 300 300" style="right:6%;top:8%;width:min(30%,260px)" aria-hidden="true"><circle cx="150" cy="150" r="70" fill="var(--accent)" opacity=".14"/><circle cx="150" cy="150" r="46" fill="var(--accent)" opacity=".2"/><line x1="150" y1="14" x2="150" y2="46" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="150" y1="254" x2="150" y2="286" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="14" y1="150" x2="46" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="254" y1="150" x2="286" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="54" y1="54" x2="77" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="223" y1="223" x2="246" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="246" y1="54" x2="223" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="77" y1="223" x2="54" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/></svg>',waves:'<svg viewBox="0 0 600 240" style="left:0;bottom:0;width:100%;opacity:.5" aria-hidden="true" preserveAspectRatio="none"><path d="M0 160 C 100 100 200 220 300 160 C 400 100 500 220 600 160 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".08"/><path d="M0 190 C 100 130 200 250 300 190 C 400 130 500 250 600 190 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".12"/><path d="M0 120 C 100 60 200 180 300 120 C 400 60 500 180 600 120" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".3"/></svg>',grid:'<svg viewBox="0 0 400 400" style="right:4%;top:10%;width:min(32%,300px);opacity:.5" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="70" y1="0" x2="70" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="140" y1="0" x2="140" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="210" y1="0" x2="210" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="280" y1="0" x2="280" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="350" y1="0" x2="350" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="70" x2="400" y2="70" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="140" x2="400" y2="140" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="210" x2="400" y2="210" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="280" x2="400" y2="280" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="350" x2="400" y2="350" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><circle cx="210" cy="210" r="90" fill="none" stroke="var(--accent)" stroke-width="1.4" opacity=".5"/><circle cx="210" cy="210" r="60" fill="var(--accent)" opacity=".08"/></svg>'},st={atelier:"arch",centered:"sun",split:"grid",editorial:"waves",ledger:"grid"},he=(()=>{let e=K("hero","Hero Section","Sections",["atelier","centered","split","editorial","ledger"],[{name:"headline",tier:"recommended",type:"text",label:"Headline",description:"The page's opening line \u2014 the largest words on the site, set as the h1."},{name:"actions",tier:"recommended",type:"list",label:"Buttons",item:{name:"action",tier:"recommended",type:"text",label:"Button",description:"One call-to-action - the label on the button and where it points."},description:"The hero call-to-action buttons, in order."},{name:"lede",tier:"recommended",type:"longtext",label:"Lede",description:"The sentence under the headline \u2014 what you do, in one breath."},{name:"variant",tier:"recommended",type:"enum",label:"Chrome",options:["atelier","centered","split","editorial","ledger"],description:"Which chrome dresses the hero \u2014 the layout and ornament the headline sits in."},{name:"veil",tier:"advanced",type:"enum",label:"Veil",options:["on","off"],description:"A soft accent glow layered behind the headline \u2014 'off' keeps the background plain."}],()=>({variant:"atelier",veil:!1,kicker:"THE MAKING",headline:"Rooms that hold lives.",lede:"Measured, made, handed over.",credentials:"SINCE 2012",actions:[{cls:"btn primary",href:"#contact",label:"Begin with a plan"}]}),ge),n=e.render;return e.render=(r,t)=>{let o=n(r,t),s=t??r.variant??"atelier",i=at[st[s]??"arch"]??"";return o.replace(/(<section class="hero [^"]*">)/,`$1
      <div class="hero-art">${i}</div>`)},e})();var j={xs:480,sm:768,md:1024,lg:1280,xl:1536};var p=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),ye=e=>e.replace(/\[([^\]]+)\]\((https?:[^\s)'"<>]+)\)/g,'<a href="$2" rel="noopener">$1</a>'),be=e=>e.replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g,"[$2]($1)"),x=e=>e.split("&quot;").join('"').split("&lt;").join("<").split("&gt;").join(">").split("&amp;").join("&"),xe=e=>String(e).replace(/\B(?=(\d{3})+(?!\d))/g,","),N=(e,n)=>`<style>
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
    @media (max-width: ${j.xs}px) { & { padding-inline: 2px; } }
  }
}
@layer nn-${e} {
${n}
}
</style>
<section class="nn-${e}" data-component="${e}">`,I=e=>"</section>";var ct=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title, shown with the chapter marker."},{name:"stats",tier:"recommended",type:"enum",label:"Stat rows",options:["two","three"],description:"How many rows the strip carries \u2014 two for a quiet practice, three when the numbers earn the space."},{name:"numeralScale",tier:"advanced",type:"range",label:"Numeral size (rem)",range:[1.6,3.4],step:.1,unit:"rem",description:"How large the stat numerals render, in rem."}],we={kind:"proof",name:"Stats",category:"Sections",variants:["rows"],propSpecs:ct,defaults:()=>({heading:"The practice",stats:[{value:"8,145",label:"people follow the work"},{value:"73",label:"reels published"}]}),render:(e,n)=>{if(n!==void 0&&n!=="rows")throw new y(`citizen "proof": unknown variant "${n}" (known: "rows")`);let r=e,t=(r.stats??[]).map(o=>`    <p class="proof-row"><strong>${p(o.value)}</strong><span>${p(o.label)}</span></p>`).join(`
`);return N("proof",`.nn-proof {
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
  @media (max-width: ${j.xs}px) { & .proof-row { gap: 10px; } }
}`)+`
  <h2 class="band-title">${p(r.heading)}</h2>
${t}
${I("proof")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new y(`citizen "proof" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let n=x(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),r=[...e.matchAll(/<p class="proof-row"><strong>([^<]*)<\/strong><span>([^<]*)<\/span><\/p>/g)].map(t=>({value:x(t[1]??""),label:x(t[2]??"")}));return{heading:n,stats:r}}};var lt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The section's title, drawn above the chapters with the marker beneath it."},{name:"chapters",tier:"recommended",type:"longtext",label:"Chapters",description:"The chapter bodies \u2014 each heading in small caps, its lines of prose beneath."},{name:"chapterMarker",tier:"advanced",type:"enum",label:"Chapter marker",options:["tick","none"],description:"The short accent tick under the title \u2014 'none' hides it for a quieter section."}],ve={kind:"story",name:"Text Section",category:"Sections",variants:["chapters"],propSpecs:lt,defaults:()=>({heading:"How we work",chapters:[{heading:"The making",lines:["A measured survey first.","Nothing is bought before the plan is agreed on paper."]}]}),render:(e,n)=>{if(n!==void 0&&n!=="chapters")throw new y(`citizen "story": unknown variant "${n}" (known: "chapters")`);let r=e,t=r.chapterMarker==="none"?"display:none":'content:"";height:1px;flex:0 0 44px;background:var(--accent-soft,rgba(0,0,0,.15))',o=(r.chapters??[]).map(s=>`    <h3>${p(s.heading)}</h3>
${(s.lines??[]).map(i=>`    <p>${ye(p(i))}</p>`).join(`
`)}`).join(`
`);return N("story",`.nn-story {
  & .band-title {
    &::after { ${t} }
    /* a real :has: a chapter heading directly after the title tightens the gap */
    &:has(+ h3) { margin-block-end: 12px; }
  }
  & h3 { font-family: var(--label, system-ui, sans-serif); font-size: .78rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); margin: 26px 0 8px; }
  & h3:first-of-type { margin-top: 0; }
  & p { margin: 0 0 14px; line-height: 1.72; }
}`)+`
  <h2 class="band-title">${p(r.heading)}</h2>
${o}
${I("story")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new y(`citizen "story" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let n=x(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),r=[...e.matchAll(/<h3>([^<]*)<\/h3>\n((?: {4}<p>[\s\S]*?<\/p>\n?)+)/g)].map(t=>({heading:x(t[1]??""),lines:[...(t[2]??"").matchAll(/<p>([\s\S]*?)<\/p>/g)].map(o=>x(be(o[1]??"")))}));return{heading:n,chapters:r}}};var dt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The promise line above the ledger \u2014 what the practice takes on."},{name:"items",tier:"recommended",type:"longtext",label:"Ledger entries",description:"Each entry is a name over a line: the service in small caps, its one-sentence description below."},{name:"accentEdge",tier:"advanced",type:"enum",label:"Entry edge",options:["bottom","left"],law:"laws-over-taste",description:"Where the accent rule sits \u2014 a hairline under each entry, or a bar down the name's left edge."}],ke={kind:"ledger",name:"Services List",category:"Sections",variants:["ledger"],propSpecs:dt,defaults:()=>({heading:"What we take on",items:[{name:"Full homes",line:"Concept to handover, one accountable team."}]}),render:(e,n)=>{if(n!==void 0&&n!=="ledger")throw new y(`citizen "ledger": unknown variant "${n}" (known: "ledger")`);let r=e,t=r.accentEdge==="left"?".nn-ledger dt{border-inline-start:3px solid var(--accent,currentColor);padding-inline-start:10px}":".nn-ledger dd{border-bottom:1px solid var(--line,rgba(0,0,0,.12));padding-bottom:16px}",o=(r.items??[]).map(s=>`      <dt>${p(s.name)}</dt>
      <dd>${p(s.line)}</dd>`).join(`
`);return N("ledger",`.nn-ledger {
  margin: 22px 0 0;
  display: grid;
  & dt { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); padding-top: 16px; transition: color .2s; }
  & dd { margin: 6px 0 0; }
  /* a real :has: hovering an entry returns its name to full ink */
  &:has(dd:hover) dt { color: var(--ink, currentColor); }
  ${t}
}`)+`
  <h2 class="band-title">${p(r.heading)}</h2>
    <dl class="ledger nn-ledger">
${o}
    </dl>
${I("ledger")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new y(`citizen "ledger" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let n=x(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),r=[...e.matchAll(/<dt>([^<]*)<\/dt>\n {6}<dd>([^<]*)<\/dd>/g)].map(t=>({name:x(t[1]??""),line:x(t[2]??"")}));return{heading:n,items:r}}};var Q=["grid","masonry","carousel"],pt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The gallery's title, set above the reel grid."},{name:"reels",tier:"recommended",type:"longtext",label:"Reel paths",description:"Reel paths from your media folder, one per line \u2014 each video shows 4:5 inside the grid."},{name:"quotes",tier:"recommended",type:"longtext",label:"Quotes",description:"Captions worth keeping \u2014 each shows its text, the like count, and the month posted."},{name:"columns",tier:"advanced",type:"number",label:"Grid columns",range:[1,3],description:"How many reels share a row \u2014 one stacked column up to three abreast; in the carousel, how many show per view."},{name:"autoplay",tier:"advanced",type:"enum",label:"Autoplay",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 the strip drifts a reel at a time until the visitor hovers or focuses it."},{name:"arrows",tier:"advanced",type:"enum",label:"Arrows",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 prev and next arrows ride the strip; without script it still scrolls by wheel or touch."}],$e="  & video { width: 100%; aspect-ratio: 4/5; object-fit: cover; display: block; border-radius: 4px; border: 1px solid var(--line, rgba(0,0,0,.12)); background: var(--card, transparent); }",Se="  & .reel-quote { margin: 22px 0 0; & blockquote { margin: 0 0 6px; font-style: italic; } & figcaption { font-family: var(--label, system-ui, sans-serif); font-size: 11.5px; letter-spacing: .12em; color: var(--soft, rgba(0,0,0,.55)); } }",ze={kind:"feed",name:"Gallery",category:"Media",variants:[...Q],propSpecs:pt,defaults:()=>({heading:"From the feed",reels:[],quotes:[{text:"A caption worth reading, from the real feed.",likes:12,when:"Jul 2026"}],autoplay:"off",arrows:"off"}),render:(e,n)=>{let r=n??"grid";if(!Q.includes(r))throw new y(`citizen "feed": unknown layout "${n}" (known: ${Q.join(", ")})`);let t=e,o=Math.min(Math.max(t.columns??2,1),3),s=C=>String(C??"off")==="on",i=s(t.autoplay),l=s(t.arrows),c=(t.reels??[]).map((C,m)=>`        <figure class="reel">
          <video controls muted playsinline preload="metadata" aria-label="${p(t.reelLabels?.[m]||`Reel ${m+1}`)}">
            <source src="${p(C)}" type="video/mp4">
          </video>
        </figure>`).join(`
`),$=(t.quotes??[]).map(C=>`      <figure class="reel-quote">
        <blockquote><p>${p(C.text)}</p></blockquote>
        <figcaption>&#9825; ${xe(C.likes)} &middot; ${p(C.when)}</figcaption>
      </figure>`).join(`
`),b="",w="";if(r==="grid")b=`  & .reel-grid {
    --nn-feed-cols: ${o};
    display: grid;
    gap: 18px;
    grid-template-columns: repeat(var(--nn-feed-cols), 1fr);
    @container (max-width: 559px) { & { grid-template-columns: 1fr; } }
    @media (max-width: ${j.xs}px) { & { gap: 12px; } }
  }
  & .reel { margin: 0; }`,w=`  <h2 class="band-title">${p(t.heading)}</h2>
  <div class="reel-grid">
${c}
  </div>
${$}`;else if(r==="masonry")b=`  & .reel-grid {
    --nn-feed-cols: ${o};
    column-count: var(--nn-feed-cols);
    column-gap: 18px;
    @container (max-width: 559px) { & { column-count: 1; } }
  }
  & .reel { margin: 0 0 18px; break-inside: avoid; }`,w=`  <h2 class="band-title">${p(t.heading)}</h2>
  <div class="reel-grid">
${c}
  </div>
${$}`;else{b=`  & .car { position: relative; }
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
${l?`  & .car-arrow {
    position: absolute; top: 50%; transform: translateY(-50%); z-index: 2;
    width: 34px; height: 34px; border-radius: 50%; cursor: pointer;
    background: var(--card, #fff); border: 1px solid var(--line, rgba(0,0,0,.12));
    color: var(--ink, inherit); font-size: 18px; line-height: 1;
    display: flex; align-items: center; justify-content: center;
  }
  & .car-prev { left: -12px; }
  & .car-next { right: -12px; }
`:""}  & .reel { margin: 0; }`;let m=l?`  <button class="car-arrow car-prev" type="button" aria-label="Previous reels">\u2039</button>
  <button class="car-arrow car-next" type="button" aria-label="Next reels">\u203A</button>
`:"",u="";if(l||i){let S=[];l&&S.push('document.addEventListener("click",function(e){var b=e.target.closest?e.target.closest(".nn-feed .car-arrow"):null;if(!b)return;var st=b.closest(".nn-feed").querySelector(".car-strip");var t=st?st.querySelector(".reel"):null;if(t)st.scrollBy({left:(b.classList.contains("car-prev")?-1:1)*(t.getBoundingClientRect().width+18),behavior:"smooth"});});'),i&&S.push('setInterval(function(){if(s.matches(":hover")||s.matches(":focus-within"))return;var t=s.querySelector(".reel");if(!t)return;var m=s.scrollWidth-s.clientWidth;if(m<=0)return;var n=s.scrollLeft+t.getBoundingClientRect().width+18;s.scrollTo({left:n>m?0:n,behavior:"smooth"});},4000);'),u=`  <script>(function(){var f=document.currentScript.closest(".nn-feed");var s=f?f.querySelector(".car-strip"):null;if(!s)return;${S.join("")}})();<\/script>
`}return w=`  <h2 class="band-title">${p(t.heading)}</h2>
  <div class="car${i?" car-play":""}">
  <div class="car-strip">
${c}
  </div>
${m}</div>
${$}`,N("feed",`.nn-feed {
${b}
${$e}
${Se}
}`)+`
${w}
${u}${I("feed")}`}return N("feed",`.nn-feed {
${b}
${$e}
${Se}
}`)+`
${w}
${I("feed")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new y(`citizen "feed" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let n=x(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),r=[...e.matchAll(/<source src="([^"]+)" type="video\/mp4">/g)].map(c=>c[1]??""),t=[...e.matchAll(/<video [^>]*aria-label="([^"]*)">/g)].map(c=>x(c[1]??"")),o=[...e.matchAll(/<blockquote><p>([\s\S]*?)<\/p><\/blockquote>\s*<figcaption>&#9825; ([\d,]+) &middot; ([^<&]+)<\/figcaption>/g)].map(c=>({text:x((c[1]??"").replace(/<br\s*\/?>/g,`
`)),likes:Number((c[2]??"0").replace(/,/g,"")),when:(c[3]??"").trim()})),s=Number(e.match(/--nn-feed-cols:\s*(\d+)/)?.[1]??2),i=e.includes("car-play")?"on":"off",l=e.includes("car-arrow")?"on":"off";return{heading:n,reels:r,reelLabels:t,quotes:o,columns:s,autoplay:i,arrows:l}}};var ft=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the booking form."},{name:"note",tier:"recommended",type:"longtext",label:"Intro note",description:"The one-line promise under the title \u2014 what writing in earns the visitor."},{name:"cta",tier:"recommended",type:"text",label:"Button text",description:"The submit button's text \u2014 the words the visitor presses to send the form."},{name:"whatsapp",tier:"recommended",type:"text",label:"WhatsApp digits",description:"The number the WhatsApp link dials \u2014 digits only."},{name:"fieldStyle",tier:"advanced",type:"enum",label:"Field style",options:["boxed","underline"],law:"laws-over-taste",description:"How the fields draw \u2014 a boxed outline the eye can rest on (the default), or the quiet underline for bands that want to disappear."}],Re={kind:"contact",name:"Contact Form",category:"Forms",variants:["form"],propSpecs:ft,defaults:()=>({heading:"Say hello",note:"Write two lines \u2014 the reply comes the same day.",cta:"Say hello",whatsapp:"919876543210"}),render:(e,n)=>{if(n!==void 0&&n!=="form")throw new y(`citizen "contact": unknown variant "${n}" (known: "form")`);let r=e;return N("contact",`.nn-contact {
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
  <h2 class="band-title">${p(r.heading)}</h2>
    <p>${p(r.note)}</p>
    <form class="book-form" novalidate>
      <label class="form-label" for="nn-contact-name">Your name</label>
      <input class="form-field ${r.fieldStyle==="underline"?"is-underline":"is-boxed"}" id="nn-contact-name" name="name" type="text" aria-describedby="nn-contact-error" required>
      <label class="form-label" for="nn-contact-need">What do you need</label>
      <input class="form-field ${r.fieldStyle==="underline"?"is-underline":"is-boxed"}" id="nn-contact-need" name="need" type="text" aria-describedby="nn-contact-error" required>
      <output class="form-error" id="nn-contact-error" role="alert"></output>
      <button class="form-submit" type="submit">${p(r.cta)}</button>
    </form>
    <p class="book-alt">Prefer to write directly? <a href="https://wa.me/${p(r.whatsapp)}">WhatsApp us</a>.</p>
${I("contact")}`},extract:e=>{if(!e.includes('class="book-form"'))throw new y(`citizen "contact" extract: the class="book-form" anchor is missing \u2014 this markup is not this citizen's render`);return{heading:x(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),note:x(e.match(/<\/h2>\s*<p>([^<]+)<\/p>/)?.[1]??""),cta:x(e.match(/<button class="form-submit"[^>]*>([^<]+)<\/button>/)?.[1]??""),whatsapp:e.match(/https:\/\/wa\.me\/(\d+)/)?.[1]??"",fieldStyle:e.match(/class="form-field is-(\w+)"/)?.[1]==="underline"?"underline":void 0}}};var mt=[{name:"mark",tier:"recommended",type:"text",label:"Footer mark",description:"The closing line of every page \u2014 the studio's name and city, in soft ink."},{name:"phone",tier:"recommended",type:"text",label:"Phone",description:"The number shown at the close, linked to WhatsApp with the same digits."},{name:"igHandle",tier:"advanced",type:"text",label:"Instagram handle",description:"The Instagram profile linked after the phone \u2014 the handle without the @."}],Ee={kind:"footer",name:"Footer",category:"Footer",variants:["closing"],propSpecs:mt,defaults:()=>({mark:"The Studio \xB7 The City",phone:"+91 98765 43210",igHandle:"thestudio"}),render:(e,n)=>{if(n!==void 0&&n!=="closing")throw new y(`citizen "footer": unknown variant "${n}" (known: "closing")`);let r=e,t=r.phone.replace(/\D/g,""),o=r.igHandle?` &middot; <a class="foot-ig" href="https://www.instagram.com/${p(r.igHandle)}/">@${p(r.igHandle)}</a>`:"";return`<style>
.nn-footer{container-type:inline-size;display:block;border-top:1px solid var(--line,rgba(0,0,0,.15));padding:34px 20px 52px;color:var(--soft,rgba(0,0,0,.55));font-size:13.5px}
.nn-footer p{margin:0 0 8px}
.nn-footer a{color:inherit}
</style>
<footer class="nn-footer" data-component="footer">
  <p class="foot-mark">${p(r.mark)}</p>
  <p class="foot-links">WhatsApp <a class="foot-tel" href="https://wa.me/${t}">${p(r.phone)}</a>${o}</p>
</footer>`},extract:e=>{if(!e.includes('class="foot-mark"'))throw new y(`citizen "footer" extract: the class="foot-mark" anchor is missing \u2014 this markup is not this citizen's render`);return{mark:x(e.match(/class="foot-mark">([^<]*)<\/p>/)?.[1]??""),phone:x(e.match(/class="foot-tel"[^>]*>([^<]+)<\/a>/)?.[1]??""),igHandle:e.match(/class="foot-ig" href="https:\/\/www\.instagram\.com\/([^"/]+)\/">/)?.[1]??""}}};var X=["free","arch","circle"],ut=[{name:"src",tier:"recommended",type:"media",label:"Picture",accept:["image/jpeg","image/png","image/webp","image/gif"],description:"The picture: upload from your device (embedded, works everywhere), a site path (assets/studio/\u2026 or instagram/\u2026), or a data URL. No https:// links \u2014 the offline law keeps the page alive on a plane."},{name:"alt",tier:"recommended",type:"text",label:"Alt text",required:!0,description:"What the picture shows, in words \u2014 the honesty law. An unnamed picture does not enter the page; say what a visitor would see."},{name:"shape",tier:"recommended",type:"enum",label:"Shape",options:[...X],description:"The frame the picture wears \u2014 free stands square, arch carries the house's rounded vault, circle rounds it to a coin."},{name:"focal",tier:"advanced",type:"text",label:"Focal point",description:"Where the picture's centre sits when the shape must crop it \u2014 'X% Y%'; '50% 30%' keeps a face high inside the arch."}],Ae={kind:"image",name:"Image",category:"Media",variants:["frame"],propSpecs:ut,defaults:()=>({src:"",alt:"The picture's name, in one honest line.",shape:"arch",focal:""}),render:(e,n)=>{if(n!==void 0&&n!=="frame")throw new y(`citizen "image": unknown variant "${n}" (known: "frame")`);let r=e,t=X.includes(r.shape)?r.shape:void 0;if(!t)throw new y(`citizen "image": unknown shape "${String(r.shape)}" (known: ${X.join(", ")})`);let o=String(r.alt??""),s=String(r.focal??"").trim(),i=s?` style="object-position: ${p(s)}"`:"",l=String(r.src??"").trim()===""?`  <figure class="pic shape-${t} pic-empty" role="img" aria-label="${p(o)}"></figure>`:`  <figure class="pic shape-${t}">
    <img src="${p(r.src)}" alt="${p(o)}" loading="lazy"${i}>
  </figure>`;return N("image",`.nn-image {
  & .pic { margin: 0; }
  & .pic img, & .pic.pic-empty { width: 100%; display: block; object-fit: cover; }
  & .shape-free img, & .shape-free.pic-empty { aspect-ratio: 4/3; border-radius: 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-arch img, & .shape-arch.pic-empty { aspect-ratio: 3/4; border-radius: 999px 999px 6px 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-circle img, & .shape-circle.pic-empty { aspect-ratio: 1/1; border-radius: 50%; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .pic-empty {
    background: repeating-linear-gradient(45deg, transparent 0 9px, var(--accent-soft, rgba(0,0,0,.05)) 9px 18px);
  }
  @media (max-width: ${j.xs}px) { & .pic { margin-inline: 2px; } }
}`)+`
${l}
${I("image")}`},extract:(e,n)=>{let r=n??"catalog";if(!e.includes('data-component="image"'))throw new y(`citizen "image" extract [${r}]: the data-component="image" anchor is missing \u2014 this markup is not this citizen's render`);let t=e.match(/<figure[^>]*class="pic shape-(free|arch|circle)/)?.[1];if(!t)throw new y(`citizen "image" extract [${r}]: no shape class found \u2014 this markup is not this citizen's render`);let o=e.match(/<img ([^>]*)>/)?.[1]??"",s=($,b)=>$.match(new RegExp(`${b}="([^"]*)"`))?.[1],i=s(o,"alt")??e.match(/aria-label="([^"]*)"/)?.[1]??"",l=s(o,"src")??"",c=(e.match(/object-position:\s*([^"]+)/)?.[1]??"").trim();return{src:x(l),alt:x(i),shape:t,focal:x(c)}}};var Ce=new Map([de,he,we,ve,ke,ze,Re,Ee,Ae].map(e=>[e.kind,e]));function Te(e){let n=Ce.get(e);if(!n)throw new Error(`catalog: no citizen named "${e}" \u2014 the known kinds are: ${gt().join(", ")}`);return n}function gt(){return[...Ce.keys()]}var q={beauty:{label:"Beauty & Bridal",light:{paper:"#faf6f1",ink:"#2b2420",soft:"#6f6259",accent:"#9c5a4c","accent-soft":"rgba(156,90,76,.14)",line:"rgba(43,36,32,.16)",card:"#fffdf9"},dark:{paper:"#191412",ink:"#ede4da",soft:"#a89a8e",accent:"#d29486","accent-soft":"rgba(210,148,134,.13)",line:"rgba(237,228,218,.18)",card:"#221b18"}},interiors:{label:"Interiors & Spaces",light:{paper:"#f4f1ea",ink:"#3b3126",soft:"#857b6e",accent:"#a98d5f","accent-soft":"rgba(169,141,95,.15)",line:"rgba(59,49,38,.18)",card:"#fffdf6"},dark:{paper:"#1c1915",ink:"#e4dcc8",soft:"#a39a8a",accent:"#c9ae7c","accent-soft":"rgba(201,174,124,.14)",line:"rgba(228,220,200,.2)",card:"#262119"}},wellness:{label:"Nutrition & Mind",light:{paper:"#f5f7f2",ink:"#26332b",soft:"#66756c",accent:"#4f7a5e","accent-soft":"rgba(79,122,94,.14)",line:"rgba(38,51,43,.17)",card:"#fdfefb"},dark:{paper:"#151b17",ink:"#e2e8df",soft:"#93a298",accent:"#8fb99e","accent-soft":"rgba(143,185,158,.13)",line:"rgba(226,232,223,.19)",card:"#1c2420"}},coaching:{label:"Coaching & Movement",light:{paper:"#faf7f0",ink:"#23211c",soft:"#6e6a60",accent:"#a07d22","accent-soft":"rgba(160,125,34,.15)",line:"rgba(35,33,28,.16)",card:"#fffdf7"},dark:{paper:"#181613",ink:"#ece7da",soft:"#a29b8c",accent:"#d3ac4e","accent-soft":"rgba(211,172,78,.14)",line:"rgba(236,231,218,.19)",card:"#201d18"}},bakes:{label:"Bakes & Cakes",light:{paper:"#fbf6ec",ink:"#35281e",soft:"#77664f",accent:"#b4763b","accent-soft":"rgba(180,118,59,.15)",line:"rgba(53,40,30,.17)",card:"#fffdf6"},dark:{paper:"#1a1410",ink:"#f0e6d6",soft:"#a8977f",accent:"#d19a5e","accent-soft":"rgba(209,154,94,.14)",line:"rgba(240,230,214,.19)",card:"#241b14"}},estates:{label:"Real Estate",light:{paper:"#f7f6f3",ink:"#262b31",soft:"#68707a",accent:"#8c7a54","accent-soft":"rgba(140,122,84,.15)",line:"rgba(38,43,49,.16)",card:"#fefdfb"},dark:{paper:"#16191c",ink:"#e5e7e4",soft:"#98a1a8",accent:"#c0aa78","accent-soft":"rgba(192,170,120,.14)",line:"rgba(229,231,228,.19)",card:"#1d2125"}},atelier:{label:"Fashion & Atelier",light:{paper:"#fbfaf8",ink:"#1e1c1a",soft:"#6c6862",accent:"#7a3b3b","accent-soft":"rgba(122,59,59,.13)",line:"rgba(30,28,26,.15)",card:"#ffffff"},dark:{paper:"#171514",ink:"#ece8e2",soft:"#a29c93",accent:"#c07a6f","accent-soft":"rgba(192,122,111,.13)",line:"rgba(236,232,226,.18)",card:"#201d1b"}},education:{label:"Tutors & Learning",light:{paper:"#f8f7f2",ink:"#2a2d33",soft:"#6a6f78",accent:"#46617a","accent-soft":"rgba(70,97,122,.14)",line:"rgba(42,45,51,.16)",card:"#fefdfb"},dark:{paper:"#16181b",ink:"#e4e6ea",soft:"#99a0ab",accent:"#8ba6c0","accent-soft":"rgba(139,166,192,.14)",line:"rgba(228,230,234,.19)",card:"#1d2024"}},pets:{label:"Pets & Care",light:{paper:"#f7f5ef",ink:"#2e2a22",soft:"#6f6a5c",accent:"#5a6b3f","accent-soft":"rgba(90,107,63,.14)",line:"rgba(46,42,34,.16)",card:"#fefcf7"},dark:{paper:"#171612",ink:"#eae6da",soft:"#a19a88",accent:"#a9ba80","accent-soft":"rgba(169,186,128,.13)",line:"rgba(234,230,218,.18)",card:"#201e18"}}};var Z=["header","sidebar-left","main","sidebar-right","footer"],Le=q,ee=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),Oe={single:"minmax(0, 1fr)","with-left-sidebar":"minmax(0, 280px) minmax(0, 1fr)","with-right-sidebar":"minmax(0, 1fr) minmax(0, 280px)","both-sidebars":"minmax(0, 240px) minmax(0, 1fr) minmax(0, 240px)"};function Pe(e){return e==="header"?"header":e==="main"?"main":e==="sidebar-left"||e==="sidebar-right"?"aside":"div"}function ht(e,n){let r=new Map;return(e??[]).map(t=>{if(t.hidden)return null;let o=n(t.kind),s=t.variant??o.variants[0]??"",i=(r.get(t.kind)??0)+1;r.set(t.kind,i);let l=t.label===void 0?"":` label="${encodeURIComponent(t.label)}"`,c=t.size?.w===void 0?"":` w="${t.size.w}"`,$=t.size?.h===void 0?"":` h="${t.size.h}"`,b=t.style===void 0?"":` style="${encodeURIComponent(JSON.stringify(t.style))}"`,w=t.pos===void 0?"":` pos="${encodeURIComponent(JSON.stringify(t.pos))}"`,C=t.bp===void 0?"":` bp="${encodeURIComponent(JSON.stringify(t.bp))}"`,m=[];t.size?.w!==void 0&&m.push(`width:${t.size.w}px`,"margin-inline:auto"),t.size?.h!==void 0&&m.push(`height:${t.size.h}px`),t.pos&&m.push("position:relative",`left:${t.pos.x}px`,`top:${t.pos.y}px`),t.style?.align&&m.push(`text-align:${t.style.align}`),t.style?.width!==void 0&&m.push(`max-width:${t.style.width}px`,"margin-inline:auto"),t.style?.pad!==void 0&&m.push(`padding:${t.style.pad}px`),t.style?.fontSize!==void 0&&m.push(`font-size:${t.style.fontSize}px`),t.style?.fontWeight!==void 0&&m.push(`font-weight:${t.style.fontWeight}`),t.style?.textColor&&m.push(`color:${t.style.textColor}`),t.style?.bg&&m.push(`background:${t.style.bg}`),t.style?.fontFamily&&m.push(`font-family:${t.style.fontFamily}`),t.style?.borderWidth&&m.push(`border:${t.style.borderWidth}px solid ${t.style.borderColor??"currentColor"}`),t.style?.radius!==void 0&&m.push(`border-radius:${t.style.radius}px`),t.style?.shadowBlur&&m.push(`box-shadow:0 2px ${t.style.shadowBlur}px rgba(0,0,0,.16)`),t.style?.opacity!==void 0&&m.push(`opacity:${t.style.opacity/100}`),t.style?.z!==void 0&&m.push(`z-index:${t.style.z}`),t.style?.margin!==void 0&&m.push(`margin-bottom:${t.style.margin}px`);let u=m.length?` style="${m.join(";")}"`:"",S=o.render(t.props,s),_=u?S.replace(/(<(?:section|div|header|footer|nav|article|main|figure|aside|blockquote|p|h[1-6]|dl|ul|ol)\b)/,`$1${u}`):S,F=[],J=a=>{let f=[];return a&&(a.align&&f.push(`text-align:${a.align}`),a.width!==void 0&&f.push(`max-width:${a.width}px`,"margin-inline:auto"),a.pad!==void 0&&f.push(`padding:${a.pad}px`),a.fontSize!==void 0&&f.push(`font-size:${a.fontSize}px`),a.fontWeight!==void 0&&f.push(`font-weight:${a.fontWeight}`),a.textColor&&f.push(`color:${a.textColor}`),a.bg&&f.push(`background:${a.bg}`),a.fontFamily&&f.push(`font-family:${a.fontFamily}`),a.borderWidth&&f.push(`border:${a.borderWidth}px solid ${a.borderColor??"currentColor"}`),a.radius!==void 0&&f.push(`border-radius:${a.radius}px`),a.shadowBlur&&f.push(`box-shadow:0 2px ${a.shadowBlur}px rgba(0,0,0,.16)`),a.opacity!==void 0&&f.push(`opacity:${a.opacity/100}`),a.z!==void 0&&f.push(`z-index:${a.z}`),a.margin!==void 0&&f.push(`margin-bottom:${a.margin}px`),a.size?.w!==void 0&&f.push(`width:${a.size.w}px`,"margin-inline:auto"),a.size?.h!==void 0&&f.push(`height:${a.size.h}px`),a.pos&&f.push("position:relative",`left:${a.pos.x??0}px`,`top:${a.pos.y??0}px`)),f},U=(a,f)=>{let d=J(a);return d.length?`@media (max-width:${f}px){#${t.kind}-${i}{${d.join(";")}}}`:""};t.bp?.tablet&&F.push(U(t.bp.tablet,768)),t.bp?.mobile&&F.push(U(t.bp.mobile,390));let A=F.length?`<style>${F.join("")}</style>`:"";return`<!--nn-section:${t.kind}:${s}:id="${t.kind}-${i}"${l}${c}${$}${b}${w}${C}-->
${A}${_}
<!--/nn-section-->`}).filter(t=>t!==null).join(`
`)}function je(e,n){let r=e.theme??"beauty",t=Le[r]??Le.beauty,o=u=>Object.entries(u).map(([S,_])=>`--${S}:${_}`).join(";"),s=e.palette?Object.entries(e.palette).filter(([u,S])=>u in t.light&&S!==t.light[u]).map(([u,S])=>`--${u}:${S}`):[],i=Object.entries(j).map(([u,S],_)=>`@media (max-width:${S}px){.nn-page{--nn-pad:${18-_*2}px}}`).join(`
`),l=Oe[e.layout]??Oe.single,c=u=>{let S=ht(e.slots[u],n);return S?`<!--nn-slot:${u}-->
<${Pe(u)} class="nn-slot" data-slot="${u}">
${S}
</${Pe(u)}>
<!--/nn-slot:${u}-->`:""},$=u=>(e.slots[u]?.length??0)>0,b=c("header"),w=[];$("sidebar-left")&&w.push(c("sidebar-left")),w.push(c("main")),$("sidebar-right")&&w.push(c("sidebar-right"));let C=e.layout==="single"?w.join(`
`):`<div class="nn-shell">
${w.join(`
`)}
</div>`,m=c("footer");return`<!DOCTYPE html>
<html lang="en" data-theme-domain="${ee(r)}" data-layout="${e.layout}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${ee(e.title)}</title>
${e.description?`<meta name="description" content="${ee(e.description)}">
`:""}<meta name="theme-color" content="${t.light.paper}">
<style>
@layer nn-page {
  :root {
    color-scheme: light;
    ${o(t.light)}${s.length?";"+s.join(";"):""}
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
  .nn-shell { display: grid; grid-template-columns: ${l}; gap: 28px; align-items: start; }
  .nn-slot { min-width: 0; }
  @media (max-width: ${j.sm}px) {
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
    @media (max-width: ${j.xs}px) { section.hero { grid-template-columns: 1fr; } }
  }
  ${i}
}
</style>
</head>
<body>
<div class="nn-page">
${b}
${C}
${m}
</div>
</body>
</html>
`}var M=class extends Error{constructor(n){super(n),this.name="ParseError"}};function yt(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function D(e,n){if(!yt(e))throw new M(`${n}: expected an object, got ${te(e)}`);return e}function te(e){return e===null?"null":Array.isArray(e)?"an array":typeof e}function V(e,n,r={}){if(typeof e!="string")throw new M(`${n}: expected a string, got ${te(e)}`);if(r.max!==void 0&&e.length>r.max)throw new M(`${n}: longer than ${r.max} characters`);if(r.pattern!==void 0&&!r.pattern.test(e))throw new M(`${n}: malformed`);return e}function Ne(e,n){if(!Array.isArray(e))throw new M(`${n}: expected an array, got ${te(e)}`);return e}function ne(e,n,r={}){return V(e[n],n,r)}function re(e,n,r={}){return e[n]===void 0?void 0:V(e[n],n,r)}var Ie=["single","with-left-sidebar","with-right-sidebar","both-sidebars"];function bt(e){let n=D(e,"slots");for(let t of Object.keys(n))if(!Z.some(o=>o===t))throw new TypeError(`slots.${t}: unknown slot id (expected one of ${Z.join(" | ")})`);let r={};for(let t of Z){let o=n[t];o!==void 0&&(r[t]=Ne(o,`slots.${t}`).map((s,i)=>{let l=D(s,`slots.${t}[${i}]`),c=V(l.kind,`slots.${t}[${i}].kind`,{max:60}),$=l.variant===void 0?void 0:V(l.variant,`slots.${t}[${i}].variant`,{max:40}),b=D(l.props,`slots.${t}[${i}].props`),w={kind:c,props:b};$!==void 0&&(w.variant=$);let C=l.id===void 0?void 0:V(l.id,`slots.${t}[${i}].id`,{max:60});C!==void 0&&(w.id=C);let m=l.label===void 0?void 0:V(l.label,`slots.${t}[${i}].label`,{max:200});m!==void 0&&(w.label=m);let u=l.hidden;if(u!==void 0){if(u!==!0)throw new TypeError(`slots.${t}[${i}].hidden: expected true when present`);w.hidden=!0}let S=l.locked;if(S!==void 0){if(S!==!0)throw new TypeError(`slots.${t}[${i}].locked: expected true when present`);w.locked=!0}let _=l.size;if(_!==void 0){let A=D(_,`slots.${t}[${i}].size`),a={};for(let f of["w","h"]){let d=A[f];if(d!==void 0){if(typeof d!="number"||!Number.isFinite(d)||d<120||d>5e3)throw new TypeError(`slots.${t}[${i}].size.${f}: expected 120-5000`);a[f]=d}}Object.keys(a).length&&(w.size=a)}let F=l.pos;if(F!==void 0){let A=D(F,`slots.${t}[${i}].pos`),a=A.x,f=A.y,d=v=>typeof v=="number"&&Number.isFinite(v)&&Math.abs(v)<=4e3;if(!d(a)||!d(f))throw new TypeError(`slots.${t}[${i}].pos: expected x/y within \xB14000`);w.pos={x:a,y:f}}let J=l.style;if(J!==void 0){let A=D(J,`slots.${t}[${i}].style`),a={},f=["left","center","right"];if(A.align!==void 0){let g=V(A.align,`slots.${t}[${i}].style.align`,{max:6});if(!f.includes(g))throw new TypeError(`slots.${t}[${i}].style.align: expected left|center|right`);a.align=g}for(let[g,T]of[["width",2e3],["pad",400],["fontSize",200],["fontWeight",900]]){let h=A[g];if(h!==void 0){if(typeof h!="number"||!Number.isFinite(h)||h<=0||h>T)throw new TypeError(`slots.${t}[${i}].style.${g}: expected a sane positive number`);a[g]=h}}for(let g of["textColor","bg","borderColor"]){let T=A[g];if(T!==void 0){let h=V(T,`slots.${t}[${i}].style.${g}`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(h))throw new TypeError(`slots.${t}[${i}].style.${g}: expected a color`);a[g]=h}}let d=A.z;if(d!==void 0){if(typeof d!="number"||!Number.isInteger(d)||d<0||d>999)throw new TypeError(`slots.${t}[${i}].style.z: expected an integer 0-999`);a.z=d}let v=A.margin;if(v!==void 0){if(typeof v!="number"||!Number.isFinite(v)||v<0||v>400)throw new TypeError(`slots.${t}[${i}].style.margin: expected 0-400`);a.margin=v}for(let[g,T]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let h=A[g];if(h!==void 0){if(typeof h!="number"||!Number.isFinite(h)||h<0||h>T)throw new TypeError(`slots.${t}[${i}].style.${g}: expected a sane number`);a[g]=h}}let R=A.opacity;if(R!==void 0){if(typeof R!="number"||!Number.isFinite(R)||R<0||R>100)throw new TypeError(`slots.${t}[${i}].style.opacity: expected 0-100`);a.opacity=R}let W=A.fontFamily;if(W!==void 0){let g=V(W,`slots.${t}[${i}].style.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(g))throw new TypeError(`slots.${t}[${i}].style.fontFamily: expected a font family list`);a.fontFamily=g}Object.keys(a).length&&(w.style=a)}let U=l.bp;if(U!==void 0){let A=D(U,`slots.${t}[${i}].bp`),a={},f=(d,v)=>{let R={},W=["left","center","right"];if(d.align!==void 0){let k=V(d.align,`${v}.align`,{max:6});if(!W.includes(k))throw new TypeError(`${v}.align: expected left|center|right`);R.align=k}for(let[k,L]of[["width",2e3],["pad",400],["fontSize",200],["fontWeight",900]]){let E=d[k];if(E!==void 0){if(typeof E!="number"||!Number.isFinite(E)||E<=0||E>L)throw new TypeError(`${v}.${k}: expected a sane positive number`);R[k]=E}}for(let k of["textColor","bg","borderColor"]){let L=d[k];if(L!==void 0){let E=V(L,`${v}.${k}`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(E))throw new TypeError(`${v}.${k}: expected a color`);R[k]=E}}let g=d.z;if(g!==void 0){if(typeof g!="number"||!Number.isInteger(g)||g<0||g>999)throw new TypeError(`${v}.z: expected an integer 0-999`);R.z=g}let T=d.margin;if(T!==void 0){if(typeof T!="number"||!Number.isFinite(T)||T<0||T>400)throw new TypeError(`${v}.margin: expected 0-400`);R.margin=T}for(let[k,L]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let E=d[k];if(E!==void 0){if(typeof E!="number"||!Number.isFinite(E)||E<0||E>L)throw new TypeError(`${v}.${k}: expected a sane number`);R[k]=E}}let h=d.opacity;if(h!==void 0){if(typeof h!="number"||!Number.isFinite(h)||h<0||h>100)throw new TypeError(`${v}.opacity: expected 0-100`);R.opacity=h}let B=d.fontFamily;if(B!==void 0){let k=V(B,`${v}.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(k))throw new TypeError(`${v}.fontFamily: expected a font family list`);R.fontFamily=k}return Object.keys(R).length?R:{}};for(let d of["tablet","mobile"]){let v=A[d];if(v===void 0)continue;let R=D(v,`slots.${t}[${i}].bp.${d}`),W=f(R,`slots.${t}[${i}].bp.${d}`),g=R.size;if(g!==void 0){let h=D(g,`slots.${t}[${i}].bp.${d}.size`),B={};for(let k of["w","h"]){let L=h[k];if(L!==void 0){if(typeof L!="number"||!Number.isFinite(L)||L<120||L>5e3)throw new TypeError(`slots.${t}[${i}].bp.${d}.size.${k}: expected 120-5000`);B[k]=L}}Object.keys(B).length&&(W.size=B)}let T=R.pos;if(T!==void 0){let h=D(T,`slots.${t}[${i}].bp.${d}.pos`),B=h.x,k=h.y,L=E=>typeof E=="number"&&Number.isFinite(E)&&Math.abs(E)<=4e3;if(!L(B)||!L(k))throw new TypeError(`slots.${t}[${i}].bp.${d}.pos: expected x/y within \xB14000`);W.pos={x:B,y:k}}Object.keys(W).length&&(a[d]=W)}Object.keys(a).length&&(w.bp=a)}return w}))}return r}function De(e){try{let n=D(e,"page"),r=ne(n,"title",{max:200}),t=re(n,"theme",{max:40});if(t!==void 0&&!Object.keys(q).includes(t))throw new TypeError(`theme: "${t}" is not a known world`);let o=ne(n,"layout",{max:20}),s=Ie.find(c=>c===o);if(!s)throw new TypeError(`layout: "${o}" is not a known layout (expected one of ${Ie.join(" | ")})`);let i=re(n,"description",{max:400}),l;if(n.palette!==void 0&&n.palette!==null){let c=D(n.palette,"palette");l={};for(let[$,b]of Object.entries(c)){if(typeof b!="string")throw new TypeError(`palette.${$}: expected a string, got ${typeof b}`);l[$]=b}}return{title:r,theme:t,layout:s,slots:bt(n.slots),...i!==void 0?{description:i}:{},...l!==void 0?{palette:l}:{}}}catch(n){throw n instanceof M?new TypeError(n.message):n}}var H=(e,n)=>({law:e,message:n});function xt(e){let n=[],r=e.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]??"";if(!r)return n;let t=r.match(/<header[\s>]/i);if(!t)return n;let o=r.slice(0,t.index??0);o=o.replace(/<style[^>]*>[\s\S]*?<\/style>/gi,"").replace(/<!--[\s\S]*?-->/g,""),o=o.replace(/<a class="skip-link"[\s\S]*?<\/a>/i,"");let s=o.replace(/<[^>]+>/g,"").trim();s.length>0&&n.push(H("header",`visible content precedes the header in the body: ${s.slice(0,60)}`));let i=r.slice(t.index??0).match(/<header[^>]*>/i)?.[0]??"";return/\sstyle="[^"]*(max-)?width\s*:/i.test(i)&&n.push(H("header","the header carries an inline width constraint \u2014 its width is grammar, not style")),n}function wt(e){let n=[],r=e.replace(/<script[\s\S]*?<\/script>/gi,"");return/<h1[\s>]/i.test(r)||n.push(H("document-king","no h1 in the static markup \u2014 the name of the page is injected by script")),/<a\s[^>]*href="#[^"]+"/i.test(r)||n.push(H("document-king","no in-page link in the static markup \u2014 navigation depends on script")),(r.match(/<p[\s>]/gi)??[]).length===0&&n.push(H("document-king","no prose in the static markup \u2014 the meaning is borrowed from script")),n}function vt(e){let n=(e.match(/<h1[\s>]/gi)??[]).length;return n===1?[]:[H("single-h1",`a page announces itself once; found ${n}`)]}function kt(e,n){let r=[],o=(n??[...e.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(i=>i[1]??"").join(`
`)).replace(/@layer\s+[a-z0-9-]+\s*\{/gi,""),s=[...e.matchAll(/data-component="([a-z0-9-]+)"/gi)].map(i=>i[1]??"");for(let i of new Set(s)){let l=new RegExp(`<[^>]*data-component="${i}"[^>]*>`,"i"),c=e.match(l)?.[0]??"",$=c.match(/\bid="([^"]+)"/i)?.[1]??"",b=(c.match(/\bclass="([^"]+)"/i)?.[1]??"").split(/\s+/).filter(Boolean);if(!/container-type\s*:\s*inline-size/.test(o)){r.push(H("container",`component "${i}" has no container-type: inline-size anywhere in the stylesheet`));continue}[...o.matchAll(/([^{}]+)\{[^}]*container-type[^}]*\}/g)].some(m=>{let u=m[1]??"";return u.includes(`data-component="${i}"`)||$&&u.includes(`#${$}`)||b.some(S=>u.includes(`.${S}`))})||r.push(H("container",`component "${i}" is not covered by a container-type rule`))}return r}var $t=["https://wa.me/","https://www.instagram.com/","https://instagram.com/"];function St(e){let n=[];for(let r of e.matchAll(/(?:src|href)="(https?:\/\/[^"]+)"/gi)){let t=r[1]??"";$t.some(o=>t.startsWith(o))||n.push(H("offline",`external subresource: ${t.slice(0,80)}`))}return n}function zt(e,n,r){try{let t=n(e);return r(e,t)===e?[]:[H("byte","apply(extract(html)) drifted from html \u2014 the incision is not surgical")]}catch(t){return[H("byte",`the round trip threw: ${String(t).slice(0,90)}`)]}}var oe={header:{statute:{id:"header",name:"The Header Stands Full Width",statement:"The header, if present, stands at the top of the body and takes the full width of the screen; its height is free, its width is grammar.",severity:"reject"},validate:e=>xt(e),checks:2},"document-king":{statute:{id:"document-king",name:"The Document Stays King",statement:"No script is ever required for a page to render its meaning; the static markup carries the name, the voice, the way in.",severity:"reject"},validate:e=>wt(e),checks:3},byte:{statute:{id:"byte",name:"The Byte Law",statement:"An edit that changes nothing writes nothing, and every edit proves its own incision: apply(extract(html)) is html, byte for byte.",severity:"reject"},validate:(e,n)=>zt(e,n.byte.extract,n.byte.apply),checks:1,when:e=>!!e.byte},"single-h1":{statute:{id:"single-h1",name:"One Announcement",statement:"A page announces itself exactly once \u2014 one h1, no more, no fewer.",severity:"reject"},validate:e=>vt(e),checks:1},container:{statute:{id:"container",name:"Every Component Is a Container",statement:"Every declared component declares container-type: inline-size \u2014 the pot before the weather.",severity:"reject"},validate:(e,n)=>kt(e,n.css),checks:1},offline:{statute:{id:"offline",name:"The Offline Law",statement:"No external subresources; a page's meaning survives an airplane. WhatsApp and Instagram profile links are channels, not subresources.",severity:"reject"},validate:e=>St(e),checks:2},"laws-over-taste":{statute:{id:"laws-over-taste",name:"Laws Override Taste",statement:"The laws reject; taste merely colors. Everything not forbidden is allowed, and the forbidden is small, argued, and tested.",severity:"reject"},validate:()=>[],checks:0}},Rt=Object.values(oe).map(e=>e.statute),Un=Object.values(oe).map(e=>({id:e.statute.id,name:e.statute.name,statement:e.statute.statement}));function Ve(e,n={}){let r=[],t=0;for(let o of Rt){let s=oe[o.id];s.when&&!s.when(n)||(t+=s.checks,r.push(...s.validate(e,n)))}return{ok:r.length===0,violations:r,checks:t}}function He(e){let n;try{n=De(e)}catch(o){if(o instanceof TypeError)return{ok:!1,error:o.message};throw o}let r=je(n,Te),t=Ve(r);return{ok:t.ok,html:r,violations:t.violations,checks:t.checks}}var cr=Object.fromEntries(Object.entries(q).map(([e,n])=>[e,n.label]));window.StudioEngine={composeHandler:He};})();
