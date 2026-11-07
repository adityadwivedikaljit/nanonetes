(()=>{var x=class extends Error{};var M=e=>e.replaceAll("&#x27;","'").replaceAll("&#39;","'").replaceAll("&quot;",'"').replaceAll("&amp;","&"),N=e=>e.replaceAll("&","&amp;").replaceAll("'","&#x27;").replaceAll('"',"&quot;"),G=e=>e.replace(/\[([^\]]+)\]\((https?:[^\s)'"<>]+)\)/g,'<a href="$2" rel="noopener">$1</a>'),J=e=>e.replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g,"[$2]($1)");function _(e,t,o){throw new x(`component "${e}" drifted in ${t}: ${o}`)}function Q(e,t,o,r){let n=e.match(new RegExp(t.source,t.flags.replace("g","")));return n||_(o,r,"region not found"),n[0]}var fe=["site","stack"],me=/<header class="site[^"]*">[\s\S]*?<\/header>/,Ue=/<span class="brand-mark">([^<]*)<\/span>/,Ge=/<span><strong>([\s\S]*?)<\/strong><br>/,Je=/<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">([^<]*)<\/small>/,Ye=/<a class="brand" href="([^"]*)">/,Ke=/<nav class="site-nav" aria-label="([^"]*)">/,Xe=/<a href="([^"]*)">([^<]*)<\/a>/g;function ue(e,t){return Q(e,me,"navbar",t)}function Ze(e,t){let o=me.test(e)&&e.match(/^<header/)?.index===0?e:ue(e,t),r=(g,L)=>{let S=o.match(g);return(!S||S[1]===void 0)&&_("navbar",t,`field "${L}" not found`),S[1]},n=o.match(Ke);n||_("navbar",t,'field "nav" not found');let d=n.index+n[0].length,i=o.indexOf("</nav>",d);i<0&&_("navbar",t,'field "nav" not closed');let f=[...o.slice(d,i).matchAll(Xe)].map(g=>({href:M(g[1]),label:M(g[2])}));return f.length||_("navbar",t,"nav has no links"),{brandHref:M(r(Ye,"brand href")),mark:M(r(Ue,"mark")),name:M(r(Ge,"name")),craftUpper:M(r(Je,"craft")),navLabel:M(n[1]),links:f}}function Qe(e){let t=e.links.map(o=>`<a href="${N(o.href)}">${N(o.label)}</a>`).join("");return`<header class="site">
  <a class="brand" href="${N(e.brandHref)}"><span class="brand-mark">${N(e.mark)}</span>
    <span><strong>${N(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${N(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${N(e.navLabel)}">
    ${t}
  </nav>
</header>`}function et(e){let t=e.links.map(r=>`<a href="${N(r.href)}">${N(r.label)}</a>`).join("");return`<header class="site stack">
  <style>header.site.stack{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}header.site.stack .site-nav{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}</style>
  <a class="brand" href="${N(e.brandHref)}"><span class="brand-mark">${N(e.mark)}</span>
    <span><strong>${N(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${N(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${N(e.navLabel)}">
    ${t}
  </nav>
</header>`}function pe(e,t="site"){return t==="site"?Qe(e):t==="stack"?et(e):_("navbar","(render)",`unknown variant "${t}" (known: ${fe.join(", ")})`)}var he={kind:"navbar",variants:fe,tokens:["--soft"],extract:Ze,render:pe,apply(e,t,o,r="site"){let n=ue(e,o),d=pe(t,r);return n===d?e:e.replace(n,()=>d)}};var tt=(e,t)=>`<style>[data-component="${e}"]{container-type:inline-size;display:block}</style>
<div data-component="${e}">
${t}
</div>`,ee=(e,t,o,r,n,d,i)=>({kind:e,name:t,category:o,variants:r,propSpecs:n,defaults:d,render:(f,g)=>tt(e,i.render(f,g)),extract:(f,g)=>i.extract(f,g??"catalog")});var nt=`<style>
[data-component="navbar"]{border-bottom:1px solid var(--line,rgba(0,0,0,.15));padding:14px 20px;display:flex;align-items:baseline;gap:14px}
[data-component="navbar"] .brand{text-decoration:none;font-family:var(--display,Georgia,serif);font-size:1.05rem}
[data-component="navbar"] .brand strong{font-weight:650}
[data-component="navbar"] nav{margin-inline-start:auto;display:flex;gap:10px}
[data-component="navbar"] nav a{text-decoration:none;font-family:var(--label,system-ui,sans-serif);font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;color:var(--soft,rgba(0,0,0,.6))}
[data-component="navbar"] nav a:hover{color:var(--accent,currentColor)}
</style>`,ge=(()=>{let e=ee("navbar","Navigation","Headers",["site","stack"],[{name:"name",tier:"recommended",type:"text",label:"Business name",description:"The business name the header opens every page with."},{name:"links",tier:"recommended",type:"list",label:"Nav items",item:{name:"link",tier:"recommended",type:"text",label:"Link",description:"One menu entry \u2014 the label shown in the nav and the anchor it opens."},description:"The menu across the top, in order \u2014 each entry's label and the section it scrolls to."},{name:"craftUpper",tier:"advanced",type:"text",label:"Craft line (small caps)",description:"The small-caps craft line beside the name \u2014 the trade, in capitals."}],()=>({brandHref:"#top",mark:"YM",name:"Your Business Name",craftUpper:"YOUR CRAFT LINE",navLabel:"Site",links:[{label:"Story",href:"#story"}]}),he),t=e.render;return e.render=(o,r)=>nt+t(o,r),e})();var Z=["atelier","centered","split","editorial","ledger"],rt={atelier:"section.hero.atelier{display:flex;flex-direction:column;gap:30px;max-width:760px}",centered:"section.hero.centered{display:flex;flex-direction:column;align-items:center;text-align:center}",split:"section.hero.split{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}",editorial:"section.hero.editorial{display:grid;gap:34px}",ledger:"section.hero.ledger{display:grid;gap:26px;border-left:3px solid var(--accent);padding-left:26px}"},ot=/<section class="hero[^"]*">[\s\S]*?<\/section>/,it=/<p class="kicker">([\s\S]*?)<\/p>/,at=/<h1>([\s\S]*?)<\/h1>/,st=/<p class="lede">([\s\S]*?)<\/p>/,ct=/<div class="facts mono">\s*<span>([\s\S]*?)<\/span>/,lt=/<a class="(btn[^"]*)" href="([^"]*)">([^<]*)<\/a>/g;function ye(e,t){return Q(e,ot,"hero",t)}function be(e,t){let o=/<section class="hero/.test(e)&&/^<section class="hero/.test(e.trim())?e:ye(e,t),r=o.match(/<section class="(hero[^"]*)"/)?.[1];r||_("hero",t,"section class not found");let n=r.split(/\s+/);(n[0]!=="hero"||n.length!==2)&&_("hero",t,`class "${r}" is not "hero <variant>"`);let d=Z.find(g=>g===n[1]);d||_("hero",t,`unknown variant "${n[1]}"`);let i=(g,L)=>{let S=o.match(g);return(!S||S[1]===void 0)&&_("hero",t,`field "${L}" not found`),S[1]},f=[...o.matchAll(lt)].map(g=>({cls:M(g[1]),href:g[2],label:M(g[3])}));return f.length||_("hero",t,"no actions found"),{variant:d,veil:o.includes('class="hero-veil"'),kicker:M(i(it,"kicker")),headline:M(i(at,"headline")),lede:M(J(i(st,"lede"))),credentials:M(i(ct,"credentials")),actions:f}}function xe(e){let t=e.actions.map(r=>`      <a class="${N(r.cls)}" href="${r.href}">${N(r.label)}</a>`).join(`
`),o=e.veil?`      <div class="hero-veil" aria-hidden="true"></div>
`:"";return`<section class="hero ${e.variant}">
`+o+`    <p class="kicker">${N(e.kicker)}</p>
    <h1>${N(e.headline)}</h1>
    <p class="lede">${G(N(e.lede))}</p>
    <div class="facts mono">
      <span>${N(e.credentials)}</span>
    </div>
    <div class="actions">
${t}
    </div>
  </section>`}function we(e){let t=`<style>${rt[e.variant]}</style>`;return xe(e).replace(`<section class="hero ${e.variant}">
`,`<section class="hero ${e.variant}">
      ${t}
`)}function dt(e,t){return be(e,t).variant}function pt(e,t,o,r){let n=r??t.variant;Z.includes(n)||_("hero",o,`unknown variant "${n}" (known: ${Z.join(", ")})`);let d=ye(e,o);if(dt(d,o)===n)return e;let i=we({...t,variant:n});return d===i?e:e.replace(d,()=>i)}var $e={kind:"hero",variants:Z,tokens:["--accent","--soft"],extract:be,render:(e,t)=>{let o=t??e.variant;return Z.includes(o)||_("hero","(render)",`unknown variant "${t}"`),we({...e,variant:o})},apply:(e,t,o,r)=>pt(e,t,o,r),renderShipped:xe};var ft={arch:'<svg viewBox="0 0 400 500" style="right:4%;top:12%;width:min(38%,340px);opacity:.9" aria-hidden="true"><path d="M200 40 C 90 40 40 140 40 250 L 40 460 L 360 460 L 360 250 C 360 140 310 40 200 40 Z" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".55"/><path d="M200 80 C 120 80 80 160 80 255 L 80 460" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".35"/><circle cx="200" cy="190" r="52" fill="var(--accent)" opacity=".12"/><circle cx="200" cy="190" r="26" fill="var(--accent)" opacity=".2"/></svg>',sun:'<svg viewBox="0 0 300 300" style="right:6%;top:8%;width:min(30%,260px)" aria-hidden="true"><circle cx="150" cy="150" r="70" fill="var(--accent)" opacity=".14"/><circle cx="150" cy="150" r="46" fill="var(--accent)" opacity=".2"/><line x1="150" y1="14" x2="150" y2="46" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="150" y1="254" x2="150" y2="286" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="14" y1="150" x2="46" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="254" y1="150" x2="286" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="54" y1="54" x2="77" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="223" y1="223" x2="246" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="246" y1="54" x2="223" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="77" y1="223" x2="54" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/></svg>',waves:'<svg viewBox="0 0 600 240" style="left:0;bottom:0;width:100%;opacity:.5" aria-hidden="true" preserveAspectRatio="none"><path d="M0 160 C 100 100 200 220 300 160 C 400 100 500 220 600 160 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".08"/><path d="M0 190 C 100 130 200 250 300 190 C 400 130 500 250 600 190 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".12"/><path d="M0 120 C 100 60 200 180 300 120 C 400 60 500 180 600 120" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".3"/></svg>',grid:'<svg viewBox="0 0 400 400" style="right:4%;top:10%;width:min(32%,300px);opacity:.5" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="70" y1="0" x2="70" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="140" y1="0" x2="140" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="210" y1="0" x2="210" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="280" y1="0" x2="280" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="350" y1="0" x2="350" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="70" x2="400" y2="70" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="140" x2="400" y2="140" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="210" x2="400" y2="210" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="280" x2="400" y2="280" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="350" x2="400" y2="350" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><circle cx="210" cy="210" r="90" fill="none" stroke="var(--accent)" stroke-width="1.4" opacity=".5"/><circle cx="210" cy="210" r="60" fill="var(--accent)" opacity=".08"/></svg>'},mt={atelier:"arch",centered:"sun",split:"grid",editorial:"waves",ledger:"grid"},ve=(()=>{let e=ee("hero","Hero Section","Sections",["atelier","centered","split","editorial","ledger"],[{name:"headline",tier:"recommended",type:"text",label:"Headline",description:"The page's opening line \u2014 the largest words on the site, set as the h1."},{name:"actions",tier:"recommended",type:"list",label:"Buttons",item:{name:"action",tier:"recommended",type:"text",label:"Button",description:"One call-to-action - the label on the button and where it points."},description:"The hero call-to-action buttons, in order."},{name:"lede",tier:"recommended",type:"longtext",label:"Lede",description:"The sentence under the headline \u2014 what you do, in one breath."},{name:"variant",tier:"recommended",type:"enum",label:"Chrome",options:["atelier","centered","split","editorial","ledger"],description:"Which chrome dresses the hero \u2014 the layout and ornament the headline sits in."},{name:"veil",tier:"advanced",type:"enum",label:"Veil",options:["on","off"],description:"A soft accent glow layered behind the headline \u2014 'off' keeps the background plain."}],()=>({variant:"atelier",veil:!1,kicker:"THE MAKING",headline:"Rooms that hold lives.",lede:"Measured, made, handed over.",credentials:"SINCE 2012",actions:[{cls:"btn primary",href:"#contact",label:"Begin with a plan"}]}),$e),t=e.render;return e.render=(o,r)=>{let n=t(o,r),d=r??o.variant??"atelier",i=ft[mt[d]??"arch"]??"";return n.replace(/(<section class="hero [^"]*">)/,`$1
      <div class="hero-art">${i}</div>`)},e})();var q={xs:480,sm:768,md:1024,lg:1280,xl:1536};var y=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),v=e=>e.split("&quot;").join('"').split("&lt;").join("<").split("&gt;").join(">").split("&amp;").join("&"),ke=e=>String(e).replace(/\B(?=(\d{3})+(?!\d))/g,","),F=(e,t)=>`<style>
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
<section class="nn-${e}" data-component="${e}">`,W=e=>"</section>";var ut=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title, shown with the chapter marker."},{name:"stats",tier:"recommended",type:"enum",label:"Stat rows",options:["two","three"],description:"How many rows the strip carries \u2014 two for a quiet practice, three when the numbers earn the space."},{name:"numeralScale",tier:"advanced",type:"range",label:"Numeral size (rem)",range:[1.6,3.4],step:.1,unit:"rem",description:"How large the stat numerals render, in rem."}],Se={kind:"proof",name:"Stats",category:"Sections",variants:["rows"],propSpecs:ut,defaults:()=>({heading:"The practice",stats:[{value:"8,145",label:"people follow the work"},{value:"73",label:"reels published"}]}),render:(e,t)=>{if(t!==void 0&&t!=="rows")throw new x(`citizen "proof": unknown variant "${t}" (known: "rows")`);let o=e,r=(o.stats??[]).map(n=>`    <p class="proof-row"><strong>${y(n.value)}</strong><span>${y(n.label)}</span></p>`).join(`
`);return F("proof",`.nn-proof {
  & .proof-row {
    display: flex;
    align-items: baseline;
    gap: 16px;
    padding: 14px 0;
    border-bottom: 1px solid var(--line, rgba(0,0,0,.12));
    margin: 0;
    & strong { font-weight: 400; font-size: ${o.numeralScale??2.6}rem; line-height: 1; min-width: 3.2ch; }
    & span { font-family: var(--label, system-ui, sans-serif); font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); }
  }
  /* a real :has: hover any row and the chapter marker takes the accent */
  &:has(.proof-row:hover) .band-title::after { background: var(--accent, currentColor); flex-basis: 72px; }
  @media (max-width: ${q.xs}px) { & .proof-row { gap: 10px; } }
}`)+`
  <h2 class="band-title">${y(o.heading)}</h2>
${r}
${W("proof")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new x(`citizen "proof" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=v(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),o=[...e.matchAll(/<p class="proof-row"><strong>([^<]*)<\/strong><span>([^<]*)<\/span><\/p>/g)].map(r=>({value:v(r[1]??""),label:v(r[2]??"")}));return{heading:t,stats:o}}};var ht=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The section's title, drawn above the chapters with the marker beneath it."},{name:"chapters",tier:"recommended",type:"longtext",label:"Chapters",description:"The chapter bodies \u2014 each heading in small caps, its lines of prose beneath."},{name:"chapterMarker",tier:"advanced",type:"enum",label:"Chapter marker",options:["tick","none"],description:"The short accent tick under the title \u2014 'none' hides it for a quieter section."}],ze={kind:"story",name:"Text Section",category:"Sections",variants:["chapters"],propSpecs:ht,defaults:()=>({heading:"How we work",chapters:[{heading:"The making",lines:["A measured survey first.","Nothing is bought before the plan is agreed on paper."]}]}),render:(e,t)=>{if(t!==void 0&&t!=="chapters")throw new x(`citizen "story": unknown variant "${t}" (known: "chapters")`);let o=e,r=o.chapterMarker==="none"?"display:none":'content:"";height:1px;flex:0 0 44px;background:var(--accent-soft,rgba(0,0,0,.15))',n=(o.chapters??[]).map(d=>`    <h3>${y(d.heading)}</h3>
${(d.lines??[]).map(i=>`    <p>${G(y(i))}</p>`).join(`
`)}`).join(`
`);return F("story",`.nn-story {
  & .band-title {
    &::after { ${r} }
    /* a real :has: a chapter heading directly after the title tightens the gap */
    &:has(+ h3) { margin-block-end: 12px; }
  }
  & h3 { font-family: var(--label, system-ui, sans-serif); font-size: .78rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); margin: 26px 0 8px; }
  & h3:first-of-type { margin-top: 0; }
  & p { margin: 0 0 14px; line-height: 1.72; }
}`)+`
  <h2 class="band-title">${y(o.heading)}</h2>
${n}
${W("story")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new x(`citizen "story" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=v(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),o=[...e.matchAll(/<h3>([^<]*)<\/h3>\n((?: {4}<p>[\s\S]*?<\/p>\n?)+)/g)].map(r=>({heading:v(r[1]??""),lines:[...(r[2]??"").matchAll(/<p>([\s\S]*?)<\/p>/g)].map(n=>v(J(n[1]??"")))}));return{heading:t,chapters:o}}};var gt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The promise line above the ledger \u2014 what the practice takes on."},{name:"items",tier:"recommended",type:"longtext",label:"Ledger entries",description:"Each entry is a name over a line: the service in small caps, its one-sentence description below."},{name:"accentEdge",tier:"advanced",type:"enum",label:"Entry edge",options:["bottom","left"],law:"laws-over-taste",description:"Where the accent rule sits \u2014 a hairline under each entry, or a bar down the name's left edge."}],Re={kind:"ledger",name:"Services List",category:"Sections",variants:["ledger"],propSpecs:gt,defaults:()=>({heading:"What we take on",items:[{name:"Full homes",line:"Concept to handover, one accountable team."}]}),render:(e,t)=>{if(t!==void 0&&t!=="ledger")throw new x(`citizen "ledger": unknown variant "${t}" (known: "ledger")`);let o=e,r=o.accentEdge==="left"?".nn-ledger dt{border-inline-start:3px solid var(--accent,currentColor);padding-inline-start:10px}":".nn-ledger dd{border-bottom:1px solid var(--line,rgba(0,0,0,.12));padding-bottom:16px}",n=(o.items??[]).map(d=>`      <dt>${y(d.name)}</dt>
      <dd>${y(d.line)}</dd>`).join(`
`);return F("ledger",`.nn-ledger {
  margin: 22px 0 0;
  display: grid;
  & dt { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); padding-top: 16px; transition: color .2s; }
  & dd { margin: 6px 0 0; }
  /* a real :has: hovering an entry returns its name to full ink */
  &:has(dd:hover) dt { color: var(--ink, currentColor); }
  ${r}
}`)+`
  <h2 class="band-title">${y(o.heading)}</h2>
    <dl class="ledger nn-ledger">
${n}
    </dl>
${W("ledger")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new x(`citizen "ledger" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=v(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),o=[...e.matchAll(/<dt>([^<]*)<\/dt>\n {6}<dd>([^<]*)<\/dd>/g)].map(r=>({name:v(r[1]??""),line:v(r[2]??"")}));return{heading:t,items:o}}};var ne=["grid","masonry","carousel"],yt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The gallery's title, set above the reel grid."},{name:"reels",tier:"recommended",type:"longtext",label:"Reel paths",description:"Reel paths from your media folder, one per line \u2014 each video shows 4:5 inside the grid."},{name:"quotes",tier:"recommended",type:"longtext",label:"Quotes",description:"Captions worth keeping \u2014 each shows its text, the like count, and the month posted."},{name:"columns",tier:"advanced",type:"number",label:"Grid columns",range:[1,3],description:"How many reels share a row \u2014 one stacked column up to three abreast; in the carousel, how many show per view."},{name:"autoplay",tier:"advanced",type:"enum",label:"Autoplay",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 the strip drifts a reel at a time until the visitor hovers or focuses it."},{name:"arrows",tier:"advanced",type:"enum",label:"Arrows",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 prev and next arrows ride the strip; without script it still scrolls by wheel or touch."}],Ee="  & video { width: 100%; aspect-ratio: 4/5; object-fit: cover; display: block; border-radius: 4px; border: 1px solid var(--line, rgba(0,0,0,.12)); background: var(--card, transparent); }",Ce="  & .reel-quote { margin: 22px 0 0; & blockquote { margin: 0 0 6px; font-style: italic; } & figcaption { font-family: var(--label, system-ui, sans-serif); font-size: 11.5px; letter-spacing: .12em; color: var(--soft, rgba(0,0,0,.55)); } }",Te={kind:"feed",name:"Gallery",category:"Media",variants:[...ne],propSpecs:yt,defaults:()=>({heading:"From the feed",reels:[],quotes:[{text:"A caption worth reading, from the real feed.",likes:12,when:"Jul 2026"}],autoplay:"off",arrows:"off"}),render:(e,t)=>{let o=t??"grid";if(!ne.includes(o))throw new x(`citizen "feed": unknown layout "${t}" (known: ${ne.join(", ")})`);let r=e,n=Math.min(Math.max(r.columns??2,1),3),d=j=>String(j??"off")==="on",i=d(r.autoplay),f=d(r.arrows),g=(r.reels??[]).map((j,V)=>`        <figure class="reel">
          <video controls muted playsinline preload="metadata" aria-label="${y(r.reelLabels?.[V]||`Reel ${V+1}`)}">
            <source src="${y(j)}" type="video/mp4">
          </video>
        </figure>`).join(`
`),L=(r.quotes??[]).map(j=>`      <figure class="reel-quote">
        <blockquote><p>${y(j.text)}</p></blockquote>
        <figcaption>&#9825; ${ke(j.likes)} &middot; ${y(j.when)}</figcaption>
      </figure>`).join(`
`),S="",T="";if(o==="grid")S=`  & .reel-grid {
    --nn-feed-cols: ${n};
    display: grid;
    gap: 18px;
    grid-template-columns: repeat(var(--nn-feed-cols), 1fr);
    @container (max-width: 559px) { & { grid-template-columns: 1fr; } }
    @media (max-width: ${q.xs}px) { & { gap: 12px; } }
  }
  & .reel { margin: 0; }`,T=`  <h2 class="band-title">${y(r.heading)}</h2>
  <div class="reel-grid">
${g}
  </div>
${L}`;else if(o==="masonry")S=`  & .reel-grid {
    --nn-feed-cols: ${n};
    column-count: var(--nn-feed-cols);
    column-gap: 18px;
    @container (max-width: 559px) { & { column-count: 1; } }
  }
  & .reel { margin: 0 0 18px; break-inside: avoid; }`,T=`  <h2 class="band-title">${y(r.heading)}</h2>
  <div class="reel-grid">
${g}
  </div>
${L}`;else{S=`  & .car { position: relative; }
  & .car-strip {
    --nn-feed-cols: ${n};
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
`:"",A="";if(f||i){let m=[];f&&m.push('document.addEventListener("click",function(e){var b=e.target.closest?e.target.closest(".nn-feed .car-arrow"):null;if(!b)return;var st=b.closest(".nn-feed").querySelector(".car-strip");var t=st?st.querySelector(".reel"):null;if(t)st.scrollBy({left:(b.classList.contains("car-prev")?-1:1)*(t.getBoundingClientRect().width+18),behavior:"smooth"});});'),i&&m.push('setInterval(function(){if(s.matches(":hover")||s.matches(":focus-within"))return;var t=s.querySelector(".reel");if(!t)return;var m=s.scrollWidth-s.clientWidth;if(m<=0)return;var n=s.scrollLeft+t.getBoundingClientRect().width+18;s.scrollTo({left:n>m?0:n,behavior:"smooth"});},4000);'),A=`  <script>(function(){var f=document.currentScript.closest(".nn-feed");var s=f?f.querySelector(".car-strip"):null;if(!s)return;${m.join("")}})();<\/script>
`}return T=`  <h2 class="band-title">${y(r.heading)}</h2>
  <div class="car${i?" car-play":""}">
  <div class="car-strip">
${g}
  </div>
${V}</div>
${L}`,F("feed",`.nn-feed {
${S}
${Ee}
${Ce}
}`)+`
${T}
${A}${W("feed")}`}return F("feed",`.nn-feed {
${S}
${Ee}
${Ce}
}`)+`
${T}
${W("feed")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new x(`citizen "feed" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=v(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),o=[...e.matchAll(/<source src="([^"]+)" type="video\/mp4">/g)].map(g=>g[1]??""),r=[...e.matchAll(/<video [^>]*aria-label="([^"]*)">/g)].map(g=>v(g[1]??"")),n=[...e.matchAll(/<blockquote><p>([\s\S]*?)<\/p><\/blockquote>\s*<figcaption>&#9825; ([\d,]+) &middot; ([^<&]+)<\/figcaption>/g)].map(g=>({text:v((g[1]??"").replace(/<br\s*\/?>/g,`
`)),likes:Number((g[2]??"0").replace(/,/g,"")),when:(g[3]??"").trim()})),d=Number(e.match(/--nn-feed-cols:\s*(\d+)/)?.[1]??2),i=e.includes("car-play")?"on":"off",f=e.includes("car-arrow")?"on":"off";return{heading:t,reels:o,reelLabels:r,quotes:n,columns:d,autoplay:i,arrows:f}}};var bt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the booking form."},{name:"note",tier:"recommended",type:"longtext",label:"Intro note",description:"The one-line promise under the title \u2014 what writing in earns the visitor."},{name:"cta",tier:"recommended",type:"text",label:"Button text",description:"The submit button's text \u2014 the words the visitor presses to send the form."},{name:"whatsapp",tier:"recommended",type:"text",label:"WhatsApp digits",description:"The number the WhatsApp link dials \u2014 digits only."},{name:"fieldStyle",tier:"advanced",type:"enum",label:"Field style",options:["boxed","underline"],law:"laws-over-taste",description:"How the fields draw \u2014 a boxed outline the eye can rest on (the default), or the quiet underline for bands that want to disappear."}],Ae={kind:"contact",name:"Contact Form",category:"Forms",variants:["form"],propSpecs:bt,defaults:()=>({heading:"Say hello",note:"Write two lines \u2014 the reply comes the same day.",cta:"Say hello",whatsapp:"919876543210"}),render:(e,t)=>{if(t!==void 0&&t!=="form")throw new x(`citizen "contact": unknown variant "${t}" (known: "form")`);let o=e;return F("contact",`.nn-contact {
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
  <h2 class="band-title">${y(o.heading)}</h2>
    <p>${G(y(o.note))}</p>
    <form class="book-form" novalidate>
      <label class="form-label" for="nn-contact-name">Your name</label>
      <input class="form-field ${o.fieldStyle==="underline"?"is-underline":"is-boxed"}" id="nn-contact-name" name="name" type="text" aria-describedby="nn-contact-error" required>
      <label class="form-label" for="nn-contact-need">What do you need</label>
      <input class="form-field ${o.fieldStyle==="underline"?"is-underline":"is-boxed"}" id="nn-contact-need" name="need" type="text" aria-describedby="nn-contact-error" required>
      <output class="form-error" id="nn-contact-error" role="alert"></output>
      <button class="form-submit" type="submit">${y(o.cta)}</button>
    </form>
    <p class="book-alt">Prefer to write directly? <a href="https://wa.me/${y(o.whatsapp)}">WhatsApp us</a>.</p>
${W("contact")}`},extract:e=>{if(!e.includes('class="book-form"'))throw new x(`citizen "contact" extract: the class="book-form" anchor is missing \u2014 this markup is not this citizen's render`);return{heading:v(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),note:v(J(e.match(/<\/h2>\s*<p>([\s\S]*?)<\/p>/)?.[1]??"")),cta:v(e.match(/<button class="form-submit"[^>]*>([^<]+)<\/button>/)?.[1]??""),whatsapp:e.match(/https:\/\/wa\.me\/(\d+)/)?.[1]??"",fieldStyle:e.match(/class="form-field is-(\w+)"/)?.[1]==="underline"?"underline":void 0}}};var xt=[{name:"mark",tier:"recommended",type:"text",label:"Footer mark",description:"The closing line of every page \u2014 the studio's name and city, in soft ink."},{name:"phone",tier:"recommended",type:"text",label:"Phone",description:"The number shown at the close, linked to WhatsApp with the same digits."},{name:"igHandle",tier:"advanced",type:"text",label:"Instagram handle",description:"The Instagram profile linked after the phone \u2014 the handle without the @."}],Le={kind:"footer",name:"Footer",category:"Footer",variants:["closing"],propSpecs:xt,defaults:()=>({mark:"The Studio \xB7 The City",phone:"+91 98765 43210",igHandle:"thestudio"}),render:(e,t)=>{if(t!==void 0&&t!=="closing")throw new x(`citizen "footer": unknown variant "${t}" (known: "closing")`);let o=e,r=o.phone.replace(/\D/g,""),n=o.igHandle?` &middot; <a class="foot-ig" href="https://www.instagram.com/${y(o.igHandle)}/">@${y(o.igHandle)}</a>`:"";return`<style>
.nn-footer{container-type:inline-size;display:block;border-top:1px solid var(--line,rgba(0,0,0,.15));padding:34px 20px 52px;color:var(--soft,rgba(0,0,0,.55));font-size:13.5px}
.nn-footer p{margin:0 0 8px}
.nn-footer a{color:inherit}
</style>
<footer class="nn-footer" data-component="footer">
  <p class="foot-mark">${y(o.mark)}</p>
  <p class="foot-links">WhatsApp <a class="foot-tel" href="https://wa.me/${r}">${y(o.phone)}</a>${n}</p>
</footer>`},extract:e=>{if(!e.includes('class="foot-mark"'))throw new x(`citizen "footer" extract: the class="foot-mark" anchor is missing \u2014 this markup is not this citizen's render`);return{mark:v(e.match(/class="foot-mark">([^<]*)<\/p>/)?.[1]??""),phone:v(e.match(/class="foot-tel"[^>]*>([^<]+)<\/a>/)?.[1]??""),igHandle:e.match(/class="foot-ig" href="https:\/\/www\.instagram\.com\/([^"/]+)\/">/)?.[1]??""}}};var re=["free","arch","circle"],wt=[{name:"src",tier:"recommended",type:"media",label:"Picture",accept:["image/jpeg","image/png","image/webp","image/gif"],description:"The picture: upload from your device (embedded, works everywhere), a site path (assets/studio/\u2026 or instagram/\u2026), or a data URL. No https:// links \u2014 the offline law keeps the page alive on a plane."},{name:"alt",tier:"recommended",type:"text",label:"Alt text",required:!0,description:"What the picture shows, in words \u2014 the honesty law. An unnamed picture does not enter the page; say what a visitor would see."},{name:"shape",tier:"recommended",type:"enum",label:"Shape",options:[...re],description:"The frame the picture wears \u2014 free stands square, arch carries the house's rounded vault, circle rounds it to a coin."},{name:"focal",tier:"advanced",type:"text",label:"Focal point",description:"Where the picture's centre sits when the shape must crop it \u2014 'X% Y%'; '50% 30%' keeps a face high inside the arch."}],Oe={kind:"image",name:"Image",category:"Media",variants:["frame"],propSpecs:wt,defaults:()=>({src:"",alt:"The picture's name, in one honest line.",shape:"arch",focal:""}),render:(e,t)=>{if(t!==void 0&&t!=="frame")throw new x(`citizen "image": unknown variant "${t}" (known: "frame")`);let o=e,r=re.includes(o.shape)?o.shape:void 0;if(!r)throw new x(`citizen "image": unknown shape "${String(o.shape)}" (known: ${re.join(", ")})`);let n=String(o.alt??""),d=String(o.focal??"").trim(),i=d?` style="object-position: ${y(d)}"`:"",f=String(o.src??"").trim()===""?`  <figure class="pic shape-${r} pic-empty" role="img" aria-label="${y(n)}"></figure>`:`  <figure class="pic shape-${r}">
    <img src="${y(o.src)}" alt="${y(n)}" loading="lazy"${i}>
  </figure>`;return F("image",`.nn-image {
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
${f}
${W("image")}`},extract:(e,t)=>{let o=t??"catalog";if(!e.includes('data-component="image"'))throw new x(`citizen "image" extract [${o}]: the data-component="image" anchor is missing \u2014 this markup is not this citizen's render`);let r=e.match(/<figure[^>]*class="pic shape-(free|arch|circle)/)?.[1];if(!r)throw new x(`citizen "image" extract [${o}]: no shape class found \u2014 this markup is not this citizen's render`);let n=e.match(/<img ([^>]*)>/)?.[1]??"",d=(L,S)=>L.match(new RegExp(`${S}="([^"]*)"`))?.[1],i=d(n,"alt")??e.match(/aria-label="([^"]*)"/)?.[1]??"",f=d(n,"src")??"",g=(e.match(/object-position:\s*([^"]+)/)?.[1]??"").trim();return{src:v(f),alt:v(i),shape:r,focal:v(g)}}};var oe=["p","h2","h3","h4"],$t=[{name:"text",tier:"recommended",type:"longtext",label:"Text",description:"The paragraph itself \u2014 [label](https://url) makes a link, the DESIGN group sets its type."},{name:"tag",tier:"advanced",type:"enum",label:"Tag",options:[...oe],description:"Which element carries it \u2014 p for prose, h2/h3/h4 for a heading (the page's one h1 stays the hero's)."}],Pe={kind:"text",name:"Text",category:"Basics",variants:["block"],propSpecs:$t,defaults:()=>({text:"Write here \u2014 one honest paragraph.",tag:"p"}),render:(e,t)=>{if(t!==void 0&&t!=="block")throw new x(`citizen "text": unknown variant "${t}" (known: "block")`);let o=e,r=oe.includes(o.tag)?o.tag:"p";return F("text",`& .nn-text-body { margin: 0; }
`)+`
  <div class="nn-text"><${r} class="nn-text-body">${G(y(o.text))}</${r}></div>
${W("text")}`},extract:e=>{let t=e.match(/<div[^>]*class="[^"]*nn-text[^"]*"[^>]*><(p|h2|h3|h4)[^>]*>([\s\S]*?)<\/\1><\/div>/);if(!t)throw new x(`citizen "text" extract: the class="nn-text" anchor is missing \u2014 this markup is not this citizen's render`);return{text:v(J(t[2]??"")),tag:oe.includes(t[1]??"")?t[1]:"p"}}},vt=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The words on the button."},{name:"href",tier:"recommended",type:"text",label:"Points to",description:"Where it opens \u2014 an anchor (#section) or a path (/page)."}],Ne={kind:"button",name:"Button",category:"Basics",variants:["cta"],propSpecs:vt,defaults:()=>({label:"Say hello",href:"#contact"}),render:(e,t)=>{if(t!==void 0&&t!=="cta")throw new x(`citizen "button": unknown variant "${t}" (known: "cta")`);let o=e;return F("button",`& .btn { display: inline-block; margin: 0; }
`)+`
  <div class="nn-button"><a class="btn" href="${y(o.href)}">${y(o.label)}</a></div>
${W("button")}`},extract:e=>{let t=e.match(/<div[^>]*class="[^"]*nn-button[^"]*"[^>]*>\s*<a[^>]*class="[^"]*\bbtn\b[^"]*"\s+href="([^"]*)">([^<]*)<\/a>\s*<\/div>/);if(!t)throw new x(`citizen "button" extract: the class="nn-button" anchor is missing \u2014 this markup is not this citizen's render`);return{href:v(t[1]??""),label:v(t[2]??"")}}},Ie={kind:"box",name:"Box",category:"Basics",variants:["area"],propSpecs:[],defaults:()=>({}),render:(e,t)=>{if(t!==void 0&&t!=="area")throw new x(`citizen "box": unknown variant "${t}" (known: "area")`);return F("box",`& { min-height: 120px; }
`)+W("box")},extract:e=>{if(!/<section[^>]*class="[^"]*\bnn-box\b/.test(e))throw new x(`citizen "box" extract: the class="nn-box" anchor is missing \u2014 this markup is not this citizen's render`);return{}}};var je=new Map([ge,ve,Se,ze,Re,Te,Ae,Le,Oe,Pe,Ne,Ie].map(e=>[e.kind,e]));function De(e){let t=je.get(e);if(!t)throw new Error(`catalog: no citizen named "${e}" \u2014 the known kinds are: ${kt().join(", ")}`);return t}function kt(){return[...je.keys()]}var X={beauty:{label:"Beauty & Bridal",light:{paper:"#faf6f1",ink:"#2b2420",soft:"#6f6259",accent:"#9c5a4c","accent-soft":"rgba(156,90,76,.14)",line:"rgba(43,36,32,.16)",card:"#fffdf9"},dark:{paper:"#191412",ink:"#ede4da",soft:"#a89a8e",accent:"#d29486","accent-soft":"rgba(210,148,134,.13)",line:"rgba(237,228,218,.18)",card:"#221b18"}},interiors:{label:"Interiors & Spaces",light:{paper:"#f4f1ea",ink:"#3b3126",soft:"#857b6e",accent:"#a98d5f","accent-soft":"rgba(169,141,95,.15)",line:"rgba(59,49,38,.18)",card:"#fffdf6"},dark:{paper:"#1c1915",ink:"#e4dcc8",soft:"#a39a8a",accent:"#c9ae7c","accent-soft":"rgba(201,174,124,.14)",line:"rgba(228,220,200,.2)",card:"#262119"}},wellness:{label:"Nutrition & Mind",light:{paper:"#f5f7f2",ink:"#26332b",soft:"#66756c",accent:"#4f7a5e","accent-soft":"rgba(79,122,94,.14)",line:"rgba(38,51,43,.17)",card:"#fdfefb"},dark:{paper:"#151b17",ink:"#e2e8df",soft:"#93a298",accent:"#8fb99e","accent-soft":"rgba(143,185,158,.13)",line:"rgba(226,232,223,.19)",card:"#1c2420"}},coaching:{label:"Coaching & Movement",light:{paper:"#faf7f0",ink:"#23211c",soft:"#6e6a60",accent:"#a07d22","accent-soft":"rgba(160,125,34,.15)",line:"rgba(35,33,28,.16)",card:"#fffdf7"},dark:{paper:"#181613",ink:"#ece7da",soft:"#a29b8c",accent:"#d3ac4e","accent-soft":"rgba(211,172,78,.14)",line:"rgba(236,231,218,.19)",card:"#201d18"}},bakes:{label:"Bakes & Cakes",light:{paper:"#fbf6ec",ink:"#35281e",soft:"#77664f",accent:"#b4763b","accent-soft":"rgba(180,118,59,.15)",line:"rgba(53,40,30,.17)",card:"#fffdf6"},dark:{paper:"#1a1410",ink:"#f0e6d6",soft:"#a8977f",accent:"#d19a5e","accent-soft":"rgba(209,154,94,.14)",line:"rgba(240,230,214,.19)",card:"#241b14"}},estates:{label:"Real Estate",light:{paper:"#f7f6f3",ink:"#262b31",soft:"#68707a",accent:"#8c7a54","accent-soft":"rgba(140,122,84,.15)",line:"rgba(38,43,49,.16)",card:"#fefdfb"},dark:{paper:"#16191c",ink:"#e5e7e4",soft:"#98a1a8",accent:"#c0aa78","accent-soft":"rgba(192,170,120,.14)",line:"rgba(229,231,228,.19)",card:"#1d2125"}},atelier:{label:"Fashion & Atelier",light:{paper:"#fbfaf8",ink:"#1e1c1a",soft:"#6c6862",accent:"#7a3b3b","accent-soft":"rgba(122,59,59,.13)",line:"rgba(30,28,26,.15)",card:"#ffffff"},dark:{paper:"#171514",ink:"#ece8e2",soft:"#a29c93",accent:"#c07a6f","accent-soft":"rgba(192,122,111,.13)",line:"rgba(236,232,226,.18)",card:"#201d1b"}},education:{label:"Tutors & Learning",light:{paper:"#f8f7f2",ink:"#2a2d33",soft:"#6a6f78",accent:"#46617a","accent-soft":"rgba(70,97,122,.14)",line:"rgba(42,45,51,.16)",card:"#fefdfb"},dark:{paper:"#16181b",ink:"#e4e6ea",soft:"#99a0ab",accent:"#8ba6c0","accent-soft":"rgba(139,166,192,.14)",line:"rgba(228,230,234,.19)",card:"#1d2024"}},pets:{label:"Pets & Care",light:{paper:"#f7f5ef",ink:"#2e2a22",soft:"#6f6a5c",accent:"#5a6b3f","accent-soft":"rgba(90,107,63,.14)",line:"rgba(46,42,34,.16)",card:"#fefcf7"},dark:{paper:"#171612",ink:"#eae6da",soft:"#a19a88",accent:"#a9ba80","accent-soft":"rgba(169,186,128,.13)",line:"rgba(234,230,218,.18)",card:"#201e18"}}};var te=["header","sidebar-left","main","sidebar-right","footer"],ae=e=>e.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),Ve=X,ie=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),He={single:"minmax(0, 1fr)","with-left-sidebar":"minmax(0, 280px) minmax(0, 1fr)","with-right-sidebar":"minmax(0, 1fr) minmax(0, 280px)","both-sidebars":"minmax(0, 240px) minmax(0, 1fr) minmax(0, 240px)"};function Fe(e){return e==="header"?"header":e==="main"?"main":e==="sidebar-left"||e==="sidebar-right"?"aside":"div"}function St(e,t,o){let r=new Map;return(e??[]).map(n=>{if(n.hidden)return null;let d=t(n.kind),i=n.variant??d.variants[0]??"",f=(r.get(n.kind)??0)+1;r.set(n.kind,f);let g=n.label===void 0?"":` label="${encodeURIComponent(n.label)}"`,L=n.size?.w===void 0?"":` w="${n.size.w}"`,S=n.size?.h===void 0?"":` h="${n.size.h}"`,T=n.style===void 0?"":` style="${encodeURIComponent(JSON.stringify(n.style))}"`,j=n.pos===void 0?"":` pos="${encodeURIComponent(JSON.stringify(n.pos))}"`,V=n.bp===void 0?"":` bp="${encodeURIComponent(JSON.stringify(n.bp))}"`,A=n.bind===void 0||Object.keys(n.bind).length===0?"":` bind="${encodeURIComponent(JSON.stringify(n.bind))}"`,m=[];if(n.size?.w!==void 0&&m.push(`width:${n.size.w}px`,"margin-inline:auto"),n.size?.h!==void 0&&m.push(`height:${n.size.h}px`),n.pos?m.push(n.style?.absolutized?"position:absolute":"position:relative",`left:${n.pos.x}px`,`top:${n.pos.y}px`):n.style?.absolutized&&m.push("position:absolute","left:0px","top:0px"),n.style?.align&&m.push(`text-align:${n.style.align}`),n.style?.width!==void 0?m.push(`max-width:${n.style.width}px`,"margin-inline:auto"):n.style?.stretch&&m.push("max-width:100%","margin-inline:auto"),n.style?.padSides){let s=n.style.padSides;m.push(`padding:${s.t??0}px ${s.r??0}px ${s.b??0}px ${s.l??0}px`)}else n.style?.pad!==void 0&&m.push(`padding:${n.style.pad}px`);n.style?.dock==="left"&&(n.style.width!==void 0||n.style.stretch)?m.push("margin-left:0","margin-right:auto"):n.style?.dock==="right"&&(n.style.width!==void 0||n.style.stretch)?m.push("margin-left:auto","margin-right:0"):n.style?.dock==="center"&&(n.style.width!==void 0||n.style.stretch)&&m.push("margin-inline:auto"),n.style?.fontSize!==void 0&&m.push(`font-size:${n.style.fontSize}px`),n.style?.fontWeight!==void 0&&m.push(`font-weight:${n.style.fontWeight}`),n.style?.textColor&&m.push(`color:${n.style.textColor}`),n.style?.bg&&m.push(`background:${n.style.bg}`),n.style?.fontFamily&&m.push(`font-family:${n.style.fontFamily}`),n.style?.borderWidth&&m.push(`border:${n.style.borderWidth}px solid ${n.style.borderColor??"currentColor"}`),n.style?.radius!==void 0&&m.push(`border-radius:${n.style.radius}px`),n.style?.shadowBlur&&m.push(`box-shadow:0 2px ${n.style.shadowBlur}px rgba(0,0,0,.16)`),n.style?.opacity!==void 0&&m.push(`opacity:${n.style.opacity/100}`),n.style?.z!==void 0&&m.push(`z-index:${n.style.z}`),n.style?.margin!==void 0&&m.push(`margin-bottom:${n.style.margin}px`);let O=m.length?` style="${m.join(";")}"`:"",H=n.style?.fx?.entrance?` nn-fx-${n.style.fx.entrance}`:"",$=n.style?.fx?.reveal?" data-nn-reveal":"",B=n.props;if(n.bind&&o){let s={...n.props};for(let[c,b]of Object.entries(n.bind)){let u=o.find(R=>R.name===b);u&&Array.isArray(s[c])&&(s[c]=u.records.map(R=>{let E={};for(let[D,P]of Object.entries(R))E[D]=String(P??"");return E}))}B=s}let z=d.render(B,i),p=n.style?.ts?ae(String(n.style.ts)):null,h=O||p||H||$?z.replace(/(<(?:section|div|header|footer|nav|article|main|figure|aside|blockquote|p|h[1-6]|dl|ul|ol)\b)([^>]*)/,(s,c,b)=>{let u=b;if(p){let R=u.match(/\s*class="([^"]*)"/);R?u=u.replace(R[0],` class="${R[1]} nn-ts-${p}"`):u=` class="nn-ts-${p}"`+u}if(H){let R=u.match(/\s*class="([^"]*)"/);R?u=u.replace(R[0],` class="${R[1]}${H}"`):u=` class="${H.trim()}"`+u}return c+(O??"")+u+$}):z,k=[],a=s=>{let c=[];return s&&(s.align&&c.push(`text-align:${s.align}`),s.width!==void 0&&c.push(`max-width:${s.width}px`,"margin-inline:auto"),s.pad!==void 0&&c.push(`padding:${s.pad}px`),s.fontSize!==void 0&&c.push(`font-size:${s.fontSize}px`),s.fontWeight!==void 0&&c.push(`font-weight:${s.fontWeight}`),s.textColor&&c.push(`color:${s.textColor}`),s.bg&&c.push(`background:${s.bg}`),s.fontFamily&&c.push(`font-family:${s.fontFamily}`),s.borderWidth&&c.push(`border:${s.borderWidth}px solid ${s.borderColor??"currentColor"}`),s.radius!==void 0&&c.push(`border-radius:${s.radius}px`),s.shadowBlur&&c.push(`box-shadow:0 2px ${s.shadowBlur}px rgba(0,0,0,.16)`),s.opacity!==void 0&&c.push(`opacity:${s.opacity/100}`),s.z!==void 0&&c.push(`z-index:${s.z}`),s.margin!==void 0&&c.push(`margin-bottom:${s.margin}px`),s.size?.w!==void 0&&c.push(`width:${s.size.w}px`,"margin-inline:auto"),s.size?.h!==void 0&&c.push(`height:${s.size.h}px`),s.pos&&c.push("position:relative",`left:${s.pos.x??0}px`,`top:${s.pos.y??0}px`)),c},l=(s,c)=>{let b=a(s);return b.length?`@media (max-width:${c}px){#${n.kind}-${f}{${b.join(";")}}}`:""};n.bp?.tablet&&k.push(l(n.bp.tablet,768)),n.bp?.mobile&&k.push(l(n.bp.mobile,390));let w=k.length?`<style>${k.join("")}</style>`:"";return`<!--nn-section:${n.kind}:${i}:id="${n.kind}-${f}"${g}${L}${S}${T}${j}${V}${A}-->
${w}${h}
<!--/nn-section-->`}).filter(n=>n!==null).join(`
`)}function We(e,t){let o=e.theme??"beauty",r=Ve[o]??Ve.beauty,n=a=>Object.entries(a).map(([l,w])=>`--${l}:${w}`).join(";"),d=e.palette?Object.entries(e.palette).filter(([a,l])=>a in r.light&&l!==r.light[a]).map(([a,l])=>`--${a}:${l}`):[],i=e.design,f=i?.swatches?.length?i.swatches.map(a=>`--sw-${ae(a.name)}:${a.color}`).join(";"):"",g=Object.values(e.slots).flat(),L=new Set(g.map(a=>a.style?.fx?.entrance).filter(a=>!!a)),S=g.some(a=>a.style?.fx?.reveal),T={rise:"@keyframes nn-rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}",fade:"@keyframes nn-fade{from{opacity:0}to{opacity:1}}",zoom:"@keyframes nn-zoom{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}"},j=[...L].map(a=>`[class*=nn-fx-${a}]{animation:nn-${a} .7s ease-out both}`).join(""),V=L.size||S?`<style data-nn-fx>@media (prefers-reduced-motion: no-preference){${[...L].map(a=>T[a]??"").join("")}${j}}${S?"[data-nn-reveal]{will-change:opacity,transform}":""}</style>`:"",A=S?'<script data-nn-fx>(function(){var els=[].slice.call(document.querySelectorAll("[data-nn-reveal]"));if(!els.length)return;if(!("IntersectionObserver" in window))return;var hidden="nn-reveal-hidden";var css=document.createElement("style");css.textContent="."+hidden+"{opacity:0;transform:translateY(24px)}."+hidden+"[class*=nn-fx-]{animation:none}";document.head.appendChild(css);els.forEach(function(el){el.classList.add(hidden)});var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.remove(hidden);io.unobserve(en.target)}})},{threshold:.18});els.forEach(function(el){io.observe(el)})})();<\/script>':"",m=i?.textStyles?.length?"<style data-nn-ts>"+i.textStyles.map(a=>{let l=[];return a.fontFamily&&l.push(`font-family:${a.fontFamily}`),a.fontSize!==void 0&&l.push(`font-size:${a.fontSize}px`),a.fontWeight!==void 0&&l.push(`font-weight:${a.fontWeight}`),a.textColor&&l.push(`color:${a.textColor}`),a.lineHeight!==void 0&&l.push(`line-height:${a.lineHeight}`),l.length?`.nn-ts-${ae(a.name)}{${l.join(";")}}`:""}).filter(Boolean).join("")+"</style>":"",O=Object.entries(q).map(([a,l],w)=>`@media (max-width:${l}px){.nn-page{--nn-pad:${18-w*2}px}}`).join(`
`),H=He[e.layout]??He.single,$=a=>{let l=St(e.slots[a],t,e.collections);return l?`<!--nn-slot:${a}-->
<${Fe(a)} class="nn-slot" data-slot="${a}">
${l}
</${Fe(a)}>
<!--/nn-slot:${a}-->`:""},B=a=>(e.slots[a]?.length??0)>0,z=$("header"),p=[];B("sidebar-left")&&p.push($("sidebar-left")),p.push($("main")),B("sidebar-right")&&p.push($("sidebar-right"));let h=e.layout==="single"?p.join(`
`):`<div class="nn-shell">
${p.join(`
`)}
</div>`,k=$("footer");return`<!DOCTYPE html>
<html lang="en" data-theme-domain="${ie(o)}" data-layout="${e.layout}"${i&&(i.textStyles?.length||i.swatches?.length)?` data-design="${encodeURIComponent(JSON.stringify(i))}"`:""}${e.collections?.length?` data-collections="${encodeURIComponent(JSON.stringify(e.collections))}"`:""}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${ie(e.title)}</title>
${e.custom?.head?`<!--nn-head-->
${e.custom.head}
<!--/nn-head-->`:""}
${e.description?`<meta name="description" content="${ie(e.description)}">
`:""}<meta name="theme-color" content="${r.light.paper}">
<style>
@layer nn-page {
  :root {
    color-scheme: light;
    ${n(r.light)}${d.length?";"+d.join(";"):""}${f?";"+f:""}
    --body: Georgia, "Iowan Old Style", serif;
    --display: Georgia, "Iowan Old Style", serif;
    --label: system-ui, "Segoe UI", sans-serif;
  }
  [data-theme="dark"] {
    color-scheme: dark;
    ${n(r.dark)}
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) { color-scheme: dark; ${n(r.dark)} }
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
  .nn-shell { display: grid; grid-template-columns: ${H}; gap: 28px; align-items: start; }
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
  ${O}
  ${V}
}
</style>
</head>
<body>
<div class="nn-page">
${z}
${h}
${k}
</div>
${m}${A}${e.custom?.body?`
<!--nn-body-->
${e.custom.body}
<!--/nn-body-->`:""}
</body>
</html>
`}var Y=class extends Error{constructor(t){super(t),this.name="ParseError"}};function zt(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function I(e,t){if(!zt(e))throw new Y(`${t}: expected an object, got ${se(e)}`);return e}function se(e){return e===null?"null":Array.isArray(e)?"an array":typeof e}function C(e,t,o={}){if(typeof e!="string")throw new Y(`${t}: expected a string, got ${se(e)}`);if(o.max!==void 0&&e.length>o.max)throw new Y(`${t}: longer than ${o.max} characters`);if(o.pattern!==void 0&&!o.pattern.test(e))throw new Y(`${t}: malformed`);return e}function K(e,t){if(!Array.isArray(e))throw new Y(`${t}: expected an array, got ${se(e)}`);return e}function ce(e,t,o={}){return C(e[t],t,o)}function le(e,t,o={}){return e[t]===void 0?void 0:C(e[t],t,o)}var Be=["single","with-left-sidebar","with-right-sidebar","both-sidebars"];function Rt(e){let t=I(e,"slots");for(let r of Object.keys(t))if(!te.some(n=>n===r))throw new TypeError(`slots.${r}: unknown slot id (expected one of ${te.join(" | ")})`);let o={};for(let r of te){let n=t[r];n!==void 0&&(o[r]=K(n,`slots.${r}`).map((d,i)=>{let f=I(d,`slots.${r}[${i}]`),g=C(f.kind,`slots.${r}[${i}].kind`,{max:60}),L=f.variant===void 0?void 0:C(f.variant,`slots.${r}[${i}].variant`,{max:40}),S=I(f.props,`slots.${r}[${i}].props`),T={kind:g,props:S};L!==void 0&&(T.variant=L);let j=f.id===void 0?void 0:C(f.id,`slots.${r}[${i}].id`,{max:60});j!==void 0&&(T.id=j);let V=f.label===void 0?void 0:C(f.label,`slots.${r}[${i}].label`,{max:200});V!==void 0&&(T.label=V);let A=f.hidden;if(A!==void 0){if(A!==!0)throw new TypeError(`slots.${r}[${i}].hidden: expected true when present`);T.hidden=!0}let m=f.locked;if(m!==void 0){if(m!==!0)throw new TypeError(`slots.${r}[${i}].locked: expected true when present`);T.locked=!0}let O=f.size;if(O!==void 0){let p=I(O,`slots.${r}[${i}].size`),h={};for(let k of["w","h"]){let a=p[k];if(a!==void 0){if(typeof a!="number"||!Number.isFinite(a)||a<120||a>5e3)throw new TypeError(`slots.${r}[${i}].size.${k}: expected 120-5000`);h[k]=a}}Object.keys(h).length&&(T.size=h)}let H=f.pos;if(H!==void 0){let p=I(H,`slots.${r}[${i}].pos`),h=p.x,k=p.y,a=l=>typeof l=="number"&&Number.isFinite(l)&&Math.abs(l)<=4e3;if(!a(h)||!a(k))throw new TypeError(`slots.${r}[${i}].pos: expected x/y within \xB14000`);T.pos={x:h,y:k}}let $=f.style;if($!==void 0){let p=I($,`slots.${r}[${i}].style`),h={},k=["left","center","right"];if(p.align!==void 0){let c=C(p.align,`slots.${r}[${i}].style.align`,{max:6});if(!k.includes(c))throw new TypeError(`slots.${r}[${i}].style.align: expected left|center|right`);h.align=c}if(p.ts!==void 0&&(h.ts=C(p.ts,`slots.${r}[${i}].style.ts`,{max:60})),p.dock!==void 0){let c=C(p.dock,`slots.${r}[${i}].style.dock`,{max:6});if(!["left","center","right"].includes(c))throw new TypeError(`slots.${r}[${i}].style.dock: expected left|center|right`);h.dock=c}if(p.stretch!==void 0){if(p.stretch!==!0)throw new TypeError(`slots.${r}[${i}].style.stretch: expected true when present`);h.stretch=!0}if(p.absolutized!==void 0){if(p.absolutized!==!0)throw new TypeError(`slots.${r}[${i}].style.absolutized: expected true when present`);h.absolutized=!0}if(p.fx!==void 0){let c=I(p.fx,`slots.${r}[${i}].style.fx`),b={};if(c.entrance!==void 0){let u=C(c.entrance,`slots.${r}[${i}].style.fx.entrance`,{max:6});if(!["rise","fade","zoom"].includes(u))throw new TypeError(`slots.${r}[${i}].style.fx.entrance: expected rise|fade|zoom`);b.entrance=u}if(c.reveal!==void 0){if(c.reveal!==!0)throw new TypeError(`slots.${r}[${i}].style.fx.reveal: expected true when present`);b.reveal=!0}Object.keys(b).length&&(h.fx=b)}if(p.padSides!==void 0){let c=I(p.padSides,`slots.${r}[${i}].style.padSides`),b={};for(let u of["t","r","b","l"]){let R=c[u];if(R!==void 0){if(typeof R!="number"||!Number.isFinite(R)||R<0||R>400)throw new TypeError(`slots.${r}[${i}].style.padSides.${u}: expected 0-400`);b[u]=R}}Object.keys(b).length&&(h.padSides=b)}for(let[c,b]of[["width",2e3],["pad",400],["fontSize",200],["fontWeight",900]]){let u=p[c];if(u!==void 0){if(typeof u!="number"||!Number.isFinite(u)||u<=0||u>b)throw new TypeError(`slots.${r}[${i}].style.${c}: expected a sane positive number`);h[c]=u}}for(let c of["textColor","bg","borderColor"]){let b=p[c];if(b!==void 0){let u=C(b,`slots.${r}[${i}].style.${c}`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$|^var\(--[a-z0-9-]+\)$/.test(u))throw new TypeError(`slots.${r}[${i}].style.${c}: expected a color, a role var, or a swatch var`);h[c]=u}}let a=p.z;if(a!==void 0){if(typeof a!="number"||!Number.isInteger(a)||a<0||a>999)throw new TypeError(`slots.${r}[${i}].style.z: expected an integer 0-999`);h.z=a}let l=p.margin;if(l!==void 0){if(typeof l!="number"||!Number.isFinite(l)||l<0||l>400)throw new TypeError(`slots.${r}[${i}].style.margin: expected 0-400`);h.margin=l}for(let[c,b]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let u=p[c];if(u!==void 0){if(typeof u!="number"||!Number.isFinite(u)||u<0||u>b)throw new TypeError(`slots.${r}[${i}].style.${c}: expected a sane number`);h[c]=u}}let w=p.opacity;if(w!==void 0){if(typeof w!="number"||!Number.isFinite(w)||w<0||w>100)throw new TypeError(`slots.${r}[${i}].style.opacity: expected 0-100`);h.opacity=w}let s=p.fontFamily;if(s!==void 0){let c=C(s,`slots.${r}[${i}].style.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(c))throw new TypeError(`slots.${r}[${i}].style.fontFamily: expected a font family list`);h.fontFamily=c}Object.keys(h).length&&(T.style=h)}let B=f.bp;if(B!==void 0){let p=I(B,`slots.${r}[${i}].bp`),h={},k=(a,l)=>{let w={},s=["left","center","right"];if(a.align!==void 0){let E=C(a.align,`${l}.align`,{max:6});if(!s.includes(E))throw new TypeError(`${l}.align: expected left|center|right`);w.align=E}for(let[E,D]of[["width",2e3],["pad",400],["fontSize",200],["fontWeight",900]]){let P=a[E];if(P!==void 0){if(typeof P!="number"||!Number.isFinite(P)||P<=0||P>D)throw new TypeError(`${l}.${E}: expected a sane positive number`);w[E]=P}}for(let E of["textColor","bg","borderColor"]){let D=a[E];if(D!==void 0){let P=C(D,`${l}.${E}`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(P))throw new TypeError(`${l}.${E}: expected a color`);w[E]=P}}let c=a.z;if(c!==void 0){if(typeof c!="number"||!Number.isInteger(c)||c<0||c>999)throw new TypeError(`${l}.z: expected an integer 0-999`);w.z=c}let b=a.margin;if(b!==void 0){if(typeof b!="number"||!Number.isFinite(b)||b<0||b>400)throw new TypeError(`${l}.margin: expected 0-400`);w.margin=b}for(let[E,D]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let P=a[E];if(P!==void 0){if(typeof P!="number"||!Number.isFinite(P)||P<0||P>D)throw new TypeError(`${l}.${E}: expected a sane number`);w[E]=P}}let u=a.opacity;if(u!==void 0){if(typeof u!="number"||!Number.isFinite(u)||u<0||u>100)throw new TypeError(`${l}.opacity: expected 0-100`);w.opacity=u}let R=a.fontFamily;if(R!==void 0){let E=C(R,`${l}.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(E))throw new TypeError(`${l}.fontFamily: expected a font family list`);w.fontFamily=E}return Object.keys(w).length?w:{}};for(let a of["tablet","mobile"]){let l=p[a];if(l===void 0)continue;let w=I(l,`slots.${r}[${i}].bp.${a}`),s=k(w,`slots.${r}[${i}].bp.${a}`),c=w.size;if(c!==void 0){let u=I(c,`slots.${r}[${i}].bp.${a}.size`),R={};for(let E of["w","h"]){let D=u[E];if(D!==void 0){if(typeof D!="number"||!Number.isFinite(D)||D<120||D>5e3)throw new TypeError(`slots.${r}[${i}].bp.${a}.size.${E}: expected 120-5000`);R[E]=D}}Object.keys(R).length&&(s.size=R)}let b=w.pos;if(b!==void 0){let u=I(b,`slots.${r}[${i}].bp.${a}.pos`),R=u.x,E=u.y,D=P=>typeof P=="number"&&Number.isFinite(P)&&Math.abs(P)<=4e3;if(!D(R)||!D(E))throw new TypeError(`slots.${r}[${i}].bp.${a}.pos: expected x/y within \xB14000`);s.pos={x:R,y:E}}Object.keys(s).length&&(h[a]=s)}Object.keys(h).length&&(T.bp=h)}let z=f.bind;if(z!==void 0){let p=I(z,`slots.${r}[${i}].bind`),h={};for(let[k,a]of Object.entries(p))h[C(k,`slots.${r}[${i}].bind key`,{max:60})]=C(a,`slots.${r}[${i}].bind.${k}`,{max:60});Object.keys(h).length&&(T.bind=h)}return T}))}return o}function Me(e){try{let t=I(e,"page"),o=ce(t,"title",{max:200}),r=le(t,"theme",{max:40});if(r!==void 0&&!Object.keys(X).includes(r))throw new TypeError(`theme: "${r}" is not a known world`);let n=ce(t,"layout",{max:20}),d=Be.find(A=>A===n);if(!d)throw new TypeError(`layout: "${n}" is not a known layout (expected one of ${Be.join(" | ")})`);let i=le(t,"description",{max:400}),f;if(t.palette!==void 0&&t.palette!==null){let A=I(t.palette,"palette");f={};for(let[m,O]of Object.entries(A)){if(typeof O!="string")throw new TypeError(`palette.${m}: expected a string, got ${typeof O}`);f[m]=O}}let g,L=t.collections;if(L!=null){let A=K(L,"collections"),m=new Set,O=A.map((H,$)=>{let B=I(H,`collections[${$}]`),z=C(B.name,`collections[${$}].name`,{max:60}),p=z.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(!p)throw new TypeError(`collections[${$}].name: expected a name with letters or digits`);if(m.has(p))throw new TypeError(`collections[${$}].name: "${z}" collides with another collection`);m.add(p);let h=K(B.fields??[],`collections[${$}].fields`).map((a,l)=>C(a,`collections[${$}].fields[${l}]`,{max:30}));if(h.length===0||h.length>12)throw new TypeError(`collections[${$}].fields: expected 1-12 fields`);let k=K(B.records??[],`collections[${$}].records`).slice(0,200).map((a,l)=>{let w=I(a,`collections[${$}].records[${l}]`),s={};for(let c of h){let b=w[c];s[c]=b===void 0?"":C(b,`collections[${$}].records[${l}].${c}`,{max:2e3})}return s});return{name:z,fields:h,records:k}});O.length&&(g=O)}let S,T=t.custom;if(T!=null){let A=I(T,"custom"),m={};for(let O of["head","body"]){let H=A[O];if(H!==void 0){let $=C(H,`custom.${O}`,{max:65536});$.trim()&&(m[O]=$)}}Object.keys(m).length&&(S=m)}let j,V=t.design;if(V!=null){let A=I(V,"design"),m={},O=new Set,H=$=>$.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(A.textStyles!==void 0){let $=K(A.textStyles,"design.textStyles");m.textStyles=$.map((B,z)=>{let p=I(B,`design.textStyles[${z}]`),h=C(p.name,`design.textStyles[${z}].name`,{max:60}),k=H(h);if(!k)throw new TypeError(`design.textStyles[${z}].name: expected a name with letters or digits`);if(O.has("ts:"+k))throw new TypeError(`design.textStyles[${z}].name: "${h}" collides with another token`);O.add("ts:"+k);let a={name:h};if(p.fontFamily!==void 0){let l=C(p.fontFamily,`design.textStyles[${z}].fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(l))throw new TypeError(`design.textStyles[${z}].fontFamily: expected a font family list`);a.fontFamily=l}for(let[l,w]of[["fontSize",200],["fontWeight",900]]){let s=p[l];if(s!==void 0){if(typeof s!="number"||!Number.isFinite(s)||s<=0||s>w)throw new TypeError(`design.textStyles[${z}].${l}: expected a sane positive number`);a[l]=s}}if(p.lineHeight!==void 0){let l=p.lineHeight;if(typeof l!="number"||!Number.isFinite(l)||l<.5||l>4)throw new TypeError(`design.textStyles[${z}].lineHeight: expected 0.5-4`);a.lineHeight=l}if(p.textColor!==void 0){let l=C(p.textColor,`design.textStyles[${z}].textColor`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$|^var\(--[a-z0-9-]+\)$/.test(l))throw new TypeError(`design.textStyles[${z}].textColor: expected a color, a role var, or a swatch var`);a.textColor=l}return a})}if(A.swatches!==void 0){let $=K(A.swatches,"design.swatches");m.swatches=$.map((B,z)=>{let p=I(B,`design.swatches[${z}]`),h=C(p.name,`design.swatches[${z}].name`,{max:60}),k=H(h);if(!k)throw new TypeError(`design.swatches[${z}].name: expected a name with letters or digits`);if(O.has("sw:"+k))throw new TypeError(`design.swatches[${z}].name: "${h}" collides with another token`);O.add("sw:"+k);let a=C(p.color,`design.swatches[${z}].color`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(a))throw new TypeError(`design.swatches[${z}].color: expected a literal color`);return{name:h,color:a}})}Object.keys(m).length&&(j=m)}return{title:o,theme:r,layout:d,slots:Rt(t.slots),...i!==void 0?{description:i}:{},...f!==void 0?{palette:f}:{},...j!==void 0?{design:j}:{},...S!==void 0?{custom:S}:{},...g!==void 0?{collections:g}:{}}}catch(t){throw t instanceof Y?new TypeError(t.message):t}}var U=(e,t)=>({law:e,message:t});function Et(e){let t=[],o=e.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]??"";if(!o)return t;let r=o.match(/<header[\s>]/i);if(!r)return t;let n=o.slice(0,r.index??0);n=n.replace(/<style[^>]*>[\s\S]*?<\/style>/gi,"").replace(/<!--[\s\S]*?-->/g,""),n=n.replace(/<a class="skip-link"[\s\S]*?<\/a>/i,"");let d=n.replace(/<[^>]+>/g,"").trim();d.length>0&&t.push(U("header",`visible content precedes the header in the body: ${d.slice(0,60)}`));let i=o.slice(r.index??0).match(/<header[^>]*>/i)?.[0]??"";return/\sstyle="[^"]*(max-)?width\s*:/i.test(i)&&t.push(U("header","the header carries an inline width constraint \u2014 its width is grammar, not style")),t}function Ct(e){let t=[],o=e.replace(/<script[\s\S]*?<\/script>/gi,"");return/<h1[\s>]/i.test(o)||t.push(U("document-king","no h1 in the static markup \u2014 the name of the page is injected by script")),/<a\s[^>]*href="#[^"]+"/i.test(o)||t.push(U("document-king","no in-page link in the static markup \u2014 navigation depends on script")),(o.match(/<p[\s>]/gi)??[]).length===0&&t.push(U("document-king","no prose in the static markup \u2014 the meaning is borrowed from script")),t}function Tt(e){let t=(e.match(/<h1[\s>]/gi)??[]).length;return t===1?[]:[U("single-h1",`a page announces itself once; found ${t}`)]}function At(e,t){let o=[],n=(t??[...e.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(i=>i[1]??"").join(`
`)).replace(/@layer\s+[a-z0-9-]+\s*\{/gi,""),d=[...e.matchAll(/data-component="([a-z0-9-]+)"/gi)].map(i=>i[1]??"");for(let i of new Set(d)){let f=new RegExp(`<[^>]*data-component="${i}"[^>]*>`,"i"),g=e.match(f)?.[0]??"",L=g.match(/\bid="([^"]+)"/i)?.[1]??"",S=(g.match(/\bclass="([^"]+)"/i)?.[1]??"").split(/\s+/).filter(Boolean);if(!/container-type\s*:\s*inline-size/.test(n)){o.push(U("container",`component "${i}" has no container-type: inline-size anywhere in the stylesheet`));continue}[...n.matchAll(/([^{}]+)\{[^}]*container-type[^}]*\}/g)].some(V=>{let A=V[1]??"";return A.includes(`data-component="${i}"`)||L&&A.includes(`#${L}`)||S.some(m=>A.includes(`.${m}`))})||o.push(U("container",`component "${i}" is not covered by a container-type rule`))}return o}var Lt=["https://wa.me/","https://www.instagram.com/","https://instagram.com/"];function Ot(e){let t=[];for(let o of e.matchAll(/\b(?:src|href)="(https?:\/\/[^"]+)"/gi)){let r=o[1]??"",n=Math.max(e.lastIndexOf("<a ",o.index??0),e.lastIndexOf("<a	",o.index??0)),d=e.indexOf(">",o.index??0);n!==-1&&d!==-1&&e.slice(n,d).startsWith("<a ")||Lt.some(f=>r.startsWith(f))||t.push(U("offline",`external subresource: ${r.slice(0,80)}`))}return t}function Pt(e,t,o){try{let r=t(e);return o(e,r)===e?[]:[U("byte","apply(extract(html)) drifted from html \u2014 the incision is not surgical")]}catch(r){return[U("byte",`the round trip threw: ${String(r).slice(0,90)}`)]}}var de={header:{statute:{id:"header",name:"The Header Stands Full Width",statement:"The header, if present, stands at the top of the body and takes the full width of the screen; its height is free, its width is grammar.",severity:"reject"},validate:e=>Et(e),checks:2},"document-king":{statute:{id:"document-king",name:"The Document Stays King",statement:"No script is ever required for a page to render its meaning; the static markup carries the name, the voice, the way in.",severity:"reject"},validate:e=>Ct(e),checks:3},byte:{statute:{id:"byte",name:"The Byte Law",statement:"An edit that changes nothing writes nothing, and every edit proves its own incision: apply(extract(html)) is html, byte for byte.",severity:"reject"},validate:(e,t)=>Pt(e,t.byte.extract,t.byte.apply),checks:1,when:e=>!!e.byte},"single-h1":{statute:{id:"single-h1",name:"One Announcement",statement:"A page announces itself exactly once \u2014 one h1, no more, no fewer.",severity:"reject"},validate:e=>Tt(e),checks:1},container:{statute:{id:"container",name:"Every Component Is a Container",statement:"Every declared component declares container-type: inline-size \u2014 the pot before the weather.",severity:"reject"},validate:(e,t)=>At(e,t.css),checks:1},offline:{statute:{id:"offline",name:"The Offline Law",statement:"No external subresources; a page's meaning survives an airplane. WhatsApp and Instagram profile links are channels, not subresources.",severity:"reject"},validate:e=>Ot(e),checks:2},"laws-over-taste":{statute:{id:"laws-over-taste",name:"Laws Override Taste",statement:"The laws reject; taste merely colors. Everything not forbidden is allowed, and the forbidden is small, argued, and tested.",severity:"reject"},validate:()=>[],checks:0}},Nt=Object.values(de).map(e=>e.statute),ir=Object.values(de).map(e=>({id:e.statute.id,name:e.statute.name,statement:e.statute.statement}));function _e(e,t={}){let o=[],r=0;for(let n of Nt){let d=de[n.id];d.when&&!d.when(t)||(r+=d.checks,o.push(...d.validate(e,t)))}return{ok:o.length===0,violations:o,checks:r}}function qe(e){let t;try{t=Me(e)}catch(n){if(n instanceof TypeError)return{ok:!1,error:n.message};throw n}let o=We(t,De),r=_e(o);return{ok:r.ok,html:o,violations:r.violations,checks:r.checks}}var $r=Object.fromEntries(Object.entries(X).map(([e,t])=>[e,t.label]));window.StudioEngine={composeHandler:qe};})();
