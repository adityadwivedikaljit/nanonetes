(()=>{var b=class extends Error{};var B=e=>e.replaceAll("&#x27;","'").replaceAll("&#39;","'").replaceAll("&quot;",'"').replaceAll("&amp;","&"),N=e=>e.replaceAll("&","&amp;").replaceAll("'","&#x27;").replaceAll('"',"&quot;"),G=e=>e.replace(/\[([^\]]+)\]\((https?:[^\s)'"<>]+)\)/g,'<a href="$2" rel="noopener">$1</a>'),J=e=>e.replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g,"[$2]($1)");function _(e,t,n){throw new b(`component "${e}" drifted in ${t}: ${n}`)}function re(e,t,n,o){let r=e.match(new RegExp(t.source,t.flags.replace("g","")));return r||_(n,o,"region not found"),r[0]}var ye=["site","stack"],xe=/<header class="site[^"]*">[\s\S]*?<\/header>/,ot=/<span class="brand-mark">([^<]*)<\/span>/,it=/<span><strong>([\s\S]*?)<\/strong><br>/,at=/<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">([^<]*)<\/small>/,st=/<a class="brand" href="([^"]*)">/,ct=/<nav class="site-nav" aria-label="([^"]*)">/,lt=/<a href="([^"]*)">([^<]*)<\/a>/g;function we(e,t){return re(e,xe,"navbar",t)}function dt(e,t){let n=xe.test(e)&&e.match(/^<header/)?.index===0?e:we(e,t),o=(y,A)=>{let S=n.match(y);return(!S||S[1]===void 0)&&_("navbar",t,`field "${A}" not found`),S[1]},r=n.match(ct);r||_("navbar",t,'field "nav" not found');let l=r.index+r[0].length,i=n.indexOf("</nav>",l);i<0&&_("navbar",t,'field "nav" not closed');let p=[...n.slice(l,i).matchAll(lt)].map(y=>({href:B(y[1]),label:B(y[2])}));return p.length||_("navbar",t,"nav has no links"),{brandHref:B(o(st,"brand href")),mark:B(o(ot,"mark")),name:B(o(it,"name")),craftUpper:B(o(at,"craft")),navLabel:B(r[1]),links:p}}function pt(e){let t=e.links.map(n=>`<a href="${N(n.href)}">${N(n.label)}</a>`).join("");return`<header class="site">
  <a class="brand" href="${N(e.brandHref)}"><span class="brand-mark">${N(e.mark)}</span>
    <span><strong>${N(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${N(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${N(e.navLabel)}">
    ${t}
  </nav>
</header>`}function ft(e){let t=e.links.map(o=>`<a href="${N(o.href)}">${N(o.label)}</a>`).join("");return`<header class="site stack">
  <style>header.site.stack{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}header.site.stack .site-nav{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}</style>
  <a class="brand" href="${N(e.brandHref)}"><span class="brand-mark">${N(e.mark)}</span>
    <span><strong>${N(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${N(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${N(e.navLabel)}">
    ${t}
  </nav>
</header>`}function be(e,t="site"){return t==="site"?pt(e):t==="stack"?ft(e):_("navbar","(render)",`unknown variant "${t}" (known: ${ye.join(", ")})`)}var ve={kind:"navbar",variants:ye,tokens:["--soft"],extract:dt,render:be,apply(e,t,n,o="site"){let r=we(e,n),l=be(t,o);return r===l?e:e.replace(r,()=>l)}};var ut=(e,t)=>`<style>[data-component="${e}"]{container-type:inline-size;display:block}</style>
<div data-component="${e}">
${t}
</div>`,oe=(e,t,n,o,r,l,i)=>({kind:e,name:t,category:n,variants:o,propSpecs:r,defaults:l,render:(p,y)=>ut(e,i.render(p,y)),extract:(p,y)=>i.extract(p,y??"catalog")});var mt=`<style>
[data-component="navbar"]{border-bottom:1px solid var(--line,rgba(0,0,0,.15));padding:14px 20px;display:flex;align-items:baseline;gap:14px}
[data-component="navbar"] .brand{text-decoration:none;font-family:var(--display,Georgia,serif);font-size:1.05rem}
[data-component="navbar"] .brand strong{font-weight:650}
[data-component="navbar"] nav{margin-inline-start:auto;display:flex;gap:10px}
[data-component="navbar"] nav a{text-decoration:none;font-family:var(--label,system-ui,sans-serif);font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;color:var(--soft,rgba(0,0,0,.6))}
[data-component="navbar"] nav a:hover{color:var(--accent,currentColor)}
</style>`,ke=(()=>{let e=oe("navbar","Navigation","Headers",["site","stack"],[{name:"name",tier:"recommended",type:"text",label:"Business name",description:"The business name the header opens every page with."},{name:"links",tier:"recommended",type:"list",label:"Nav items",item:{name:"link",tier:"recommended",type:"text",label:"Link",description:"One menu entry \u2014 the label shown in the nav and the anchor it opens."},description:"The menu across the top, in order \u2014 each entry's label and the section it scrolls to."},{name:"craftUpper",tier:"advanced",type:"text",label:"Craft line (small caps)",description:"The small-caps craft line beside the name \u2014 the trade, in capitals."}],()=>({brandHref:"#top",mark:"YM",name:"Your Business Name",craftUpper:"YOUR CRAFT LINE",navLabel:"Site",links:[{label:"Story",href:"#story"}]}),ve),t=e.render;return e.render=(n,o)=>mt+t(n,o),e})();var ee=["atelier","centered","split","editorial","ledger"],ht={atelier:"section.hero.atelier{display:flex;flex-direction:column;gap:30px;max-width:760px}",centered:"section.hero.centered{display:flex;flex-direction:column;align-items:center;text-align:center}",split:"section.hero.split{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}",editorial:"section.hero.editorial{display:grid;gap:34px}",ledger:"section.hero.ledger{display:grid;gap:26px;border-left:3px solid var(--accent);padding-left:26px}"},gt=/<section class="hero[^"]*">[\s\S]*?<\/section>/,bt=/<p class="kicker">([\s\S]*?)<\/p>/,yt=/<h1>([\s\S]*?)<\/h1>/,xt=/<p class="lede">([\s\S]*?)<\/p>/,wt=/<div class="facts mono">\s*<span>([\s\S]*?)<\/span>/,vt=/<a class="(btn[^"]*)" href="([^"]*)">([^<]*)<\/a>/g;function $e(e,t){return re(e,gt,"hero",t)}function Se(e,t){let n=/<section class="hero/.test(e)&&/^<section class="hero/.test(e.trim())?e:$e(e,t),o=n.match(/<section class="(hero[^"]*)"/)?.[1];o||_("hero",t,"section class not found");let r=o.split(/\s+/);(r[0]!=="hero"||r.length!==2)&&_("hero",t,`class "${o}" is not "hero <variant>"`);let l=ee.find(y=>y===r[1]);l||_("hero",t,`unknown variant "${r[1]}"`);let i=(y,A)=>{let S=n.match(y);return(!S||S[1]===void 0)&&_("hero",t,`field "${A}" not found`),S[1]},p=[...n.matchAll(vt)].map(y=>({cls:B(y[1]),href:y[2],label:B(y[3])}));return p.length||_("hero",t,"no actions found"),{variant:l,veil:n.includes('class="hero-veil"'),kicker:B(i(bt,"kicker")),headline:B(i(yt,"headline")),lede:B(J(i(xt,"lede"))),credentials:B(i(wt,"credentials")),actions:p}}function ze(e){let t=e.actions.map(o=>`      <a class="${N(o.cls)}" href="${o.href}">${N(o.label)}</a>`).join(`
`),n=e.veil?`      <div class="hero-veil" aria-hidden="true"></div>
`:"";return`<section class="hero ${e.variant}">
`+n+`    <p class="kicker">${N(e.kicker)}</p>
    <h1>${N(e.headline)}</h1>
    <p class="lede">${G(N(e.lede))}</p>
    <div class="facts mono">
      <span>${N(e.credentials)}</span>
    </div>
    <div class="actions">
${t}
    </div>
  </section>`}function Re(e){let t=`<style>${ht[e.variant]}</style>`;return ze(e).replace(`<section class="hero ${e.variant}">
`,`<section class="hero ${e.variant}">
      ${t}
`)}function kt(e,t){return Se(e,t).variant}function $t(e,t,n,o){let r=o??t.variant;ee.includes(r)||_("hero",n,`unknown variant "${r}" (known: ${ee.join(", ")})`);let l=$e(e,n);if(kt(l,n)===r)return e;let i=Re({...t,variant:r});return l===i?e:e.replace(l,()=>i)}var Ce={kind:"hero",variants:ee,tokens:["--accent","--soft"],extract:Se,render:(e,t)=>{let n=t??e.variant;return ee.includes(n)||_("hero","(render)",`unknown variant "${t}"`),Re({...e,variant:n})},apply:(e,t,n,o)=>$t(e,t,n,o),renderShipped:ze};var St={arch:'<svg viewBox="0 0 400 500" style="right:4%;top:12%;width:min(38%,340px);opacity:.9" aria-hidden="true"><path d="M200 40 C 90 40 40 140 40 250 L 40 460 L 360 460 L 360 250 C 360 140 310 40 200 40 Z" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".55"/><path d="M200 80 C 120 80 80 160 80 255 L 80 460" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".35"/><circle cx="200" cy="190" r="52" fill="var(--accent)" opacity=".12"/><circle cx="200" cy="190" r="26" fill="var(--accent)" opacity=".2"/></svg>',sun:'<svg viewBox="0 0 300 300" style="right:6%;top:8%;width:min(30%,260px)" aria-hidden="true"><circle cx="150" cy="150" r="70" fill="var(--accent)" opacity=".14"/><circle cx="150" cy="150" r="46" fill="var(--accent)" opacity=".2"/><line x1="150" y1="14" x2="150" y2="46" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="150" y1="254" x2="150" y2="286" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="14" y1="150" x2="46" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="254" y1="150" x2="286" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="54" y1="54" x2="77" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="223" y1="223" x2="246" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="246" y1="54" x2="223" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="77" y1="223" x2="54" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/></svg>',waves:'<svg viewBox="0 0 600 240" style="left:0;bottom:0;width:100%;opacity:.5" aria-hidden="true" preserveAspectRatio="none"><path d="M0 160 C 100 100 200 220 300 160 C 400 100 500 220 600 160 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".08"/><path d="M0 190 C 100 130 200 250 300 190 C 400 130 500 250 600 190 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".12"/><path d="M0 120 C 100 60 200 180 300 120 C 400 60 500 180 600 120" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".3"/></svg>',grid:'<svg viewBox="0 0 400 400" style="right:4%;top:10%;width:min(32%,300px);opacity:.5" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="70" y1="0" x2="70" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="140" y1="0" x2="140" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="210" y1="0" x2="210" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="280" y1="0" x2="280" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="350" y1="0" x2="350" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="70" x2="400" y2="70" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="140" x2="400" y2="140" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="210" x2="400" y2="210" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="280" x2="400" y2="280" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="350" x2="400" y2="350" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><circle cx="210" cy="210" r="90" fill="none" stroke="var(--accent)" stroke-width="1.4" opacity=".5"/><circle cx="210" cy="210" r="60" fill="var(--accent)" opacity=".08"/></svg>'},zt={atelier:"arch",centered:"sun",split:"grid",editorial:"waves",ledger:"grid"},Ee=(()=>{let e=oe("hero","Hero Section","Sections",["atelier","centered","split","editorial","ledger"],[{name:"headline",tier:"recommended",type:"text",label:"Headline",description:"The page's opening line \u2014 the largest words on the site, set as the h1."},{name:"actions",tier:"recommended",type:"list",label:"Buttons",item:{name:"action",tier:"recommended",type:"text",label:"Button",description:"One call-to-action - the label on the button and where it points."},description:"The hero call-to-action buttons, in order."},{name:"lede",tier:"recommended",type:"longtext",label:"Lede",description:"The sentence under the headline \u2014 what you do, in one breath."},{name:"variant",tier:"recommended",type:"enum",label:"Chrome",options:["atelier","centered","split","editorial","ledger"],description:"Which chrome dresses the hero \u2014 the layout and ornament the headline sits in."},{name:"veil",tier:"advanced",type:"enum",label:"Veil",options:["on","off"],description:"A soft accent glow layered behind the headline \u2014 'off' keeps the background plain."}],()=>({variant:"atelier",veil:!1,kicker:"THE MAKING",headline:"Rooms that hold lives.",lede:"Measured, made, handed over.",credentials:"SINCE 2012",actions:[{cls:"btn primary",href:"#contact",label:"Begin with a plan"}]}),Ce),t=e.render;return e.render=(n,o)=>{let r=t(n,o),l=o??n.variant??"atelier",i=St[zt[l]??"arch"]??"";return r.replace(/(<section class="hero [^"]*">)/,`$1
      <div class="hero-art">${i}</div>`)},e})();var q={xs:480,sm:768,md:1024,lg:1280,xl:1536};var u=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),x=e=>e.split("&quot;").join('"').split("&lt;").join("<").split("&gt;").join(">").split("&amp;").join("&"),Te=e=>String(e).replace(/\B(?=(\d{3})+(?!\d))/g,","),H=(e,t)=>`<style>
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
<section class="nn-${e}" data-component="${e}">`,L=e=>"</section>";var Rt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title, shown with the chapter marker."},{name:"stats",tier:"recommended",type:"enum",label:"Stat rows",options:["two","three"],description:"How many rows the strip carries \u2014 two for a quiet practice, three when the numbers earn the space."},{name:"numeralScale",tier:"advanced",type:"range",label:"Numeral size (rem)",range:[1.6,3.4],step:.1,unit:"rem",description:"How large the stat numerals render, in rem."}],Oe={kind:"proof",name:"Stats",category:"Sections",variants:["rows"],propSpecs:Rt,defaults:()=>({heading:"The practice",stats:[{value:"8,145",label:"people follow the work"},{value:"73",label:"reels published"}]}),render:(e,t)=>{if(t!==void 0&&t!=="rows")throw new b(`citizen "proof": unknown variant "${t}" (known: "rows")`);let n=e,o=(n.stats??[]).map(r=>`    <p class="proof-row"><strong>${u(r.value)}</strong><span>${u(r.label)}</span></p>`).join(`
`);return H("proof",`.nn-proof {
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
${o}
${L("proof")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new b(`citizen "proof" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=x(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<p class="proof-row"><strong>([^<]*)<\/strong><span>([^<]*)<\/span><\/p>/g)].map(o=>({value:x(o[1]??""),label:x(o[2]??"")}));return{heading:t,stats:n}}};var Ct=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The section's title, drawn above the chapters with the marker beneath it."},{name:"chapters",tier:"recommended",type:"longtext",label:"Chapters",description:"The chapter bodies \u2014 each heading in small caps, its lines of prose beneath."},{name:"chapterMarker",tier:"advanced",type:"enum",label:"Chapter marker",options:["tick","none"],description:"The short accent tick under the title \u2014 'none' hides it for a quieter section."}],Ae={kind:"story",name:"Text Section",category:"Sections",variants:["chapters"],propSpecs:Ct,defaults:()=>({heading:"How we work",chapters:[{heading:"The making",lines:["A measured survey first.","Nothing is bought before the plan is agreed on paper."]}]}),render:(e,t)=>{if(t!==void 0&&t!=="chapters")throw new b(`citizen "story": unknown variant "${t}" (known: "chapters")`);let n=e,o=n.chapterMarker==="none"?"display:none":'content:"";height:1px;flex:0 0 44px;background:var(--accent-soft,rgba(0,0,0,.15))',r=(n.chapters??[]).map(l=>`    <h3>${u(l.heading)}</h3>
${(l.lines??[]).map(i=>`    <p>${G(u(i))}</p>`).join(`
`)}`).join(`
`);return H("story",`.nn-story {
  & .band-title {
    &::after { ${o} }
    /* a real :has: a chapter heading directly after the title tightens the gap */
    &:has(+ h3) { margin-block-end: 12px; }
  }
  & h3 { font-family: var(--label, system-ui, sans-serif); font-size: .78rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); margin: 26px 0 8px; }
  & h3:first-of-type { margin-top: 0; }
  & p { margin: 0 0 14px; line-height: 1.72; }
}`)+`
  <h2 class="band-title">${u(n.heading)}</h2>
${r}
${L("story")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new b(`citizen "story" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=x(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<h3>([^<]*)<\/h3>\n((?: {4}<p>[\s\S]*?<\/p>\n?)+)/g)].map(o=>({heading:x(o[1]??""),lines:[...(o[2]??"").matchAll(/<p>([\s\S]*?)<\/p>/g)].map(r=>x(J(r[1]??"")))}));return{heading:t,chapters:n}}};var Et=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The promise line above the ledger \u2014 what the practice takes on."},{name:"items",tier:"recommended",type:"longtext",label:"Ledger entries",description:"Each entry is a name over a line: the service in small caps, its one-sentence description below."},{name:"accentEdge",tier:"advanced",type:"enum",label:"Entry edge",options:["bottom","left"],law:"laws-over-taste",description:"Where the accent rule sits \u2014 a hairline under each entry, or a bar down the name's left edge."}],Le={kind:"ledger",name:"Services List",category:"Sections",variants:["ledger"],propSpecs:Et,defaults:()=>({heading:"What we take on",items:[{name:"Full homes",line:"Concept to handover, one accountable team."}]}),render:(e,t)=>{if(t!==void 0&&t!=="ledger")throw new b(`citizen "ledger": unknown variant "${t}" (known: "ledger")`);let n=e,o=n.accentEdge==="left"?".nn-ledger dt{border-inline-start:3px solid var(--accent,currentColor);padding-inline-start:10px}":".nn-ledger dd{border-bottom:1px solid var(--line,rgba(0,0,0,.12));padding-bottom:16px}",r=(n.items??[]).map(l=>`      <dt>${u(l.name)}</dt>
      <dd>${u(l.line)}</dd>`).join(`
`);return H("ledger",`.nn-ledger {
  margin: 22px 0 0;
  display: grid;
  & dt { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); padding-top: 16px; transition: color .2s; }
  & dd { margin: 6px 0 0; }
  /* a real :has: hovering an entry returns its name to full ink */
  &:has(dd:hover) dt { color: var(--ink, currentColor); }
  ${o}
}`)+`
  <h2 class="band-title">${u(n.heading)}</h2>
    <dl class="ledger nn-ledger">
${r}
    </dl>
${L("ledger")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new b(`citizen "ledger" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=x(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<dt>([^<]*)<\/dt>\n {6}<dd>([^<]*)<\/dd>/g)].map(o=>({name:x(o[1]??""),line:x(o[2]??"")}));return{heading:t,items:n}}};var ae=["grid","masonry","carousel"],Tt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The gallery's title, set above the reel grid."},{name:"reels",tier:"recommended",type:"longtext",label:"Reel paths",description:"Reel paths from your media folder, one per line \u2014 each video shows 4:5 inside the grid."},{name:"quotes",tier:"recommended",type:"longtext",label:"Quotes",description:"Captions worth keeping \u2014 each shows its text, the like count, and the month posted."},{name:"columns",tier:"advanced",type:"number",label:"Grid columns",range:[1,3],description:"How many reels share a row \u2014 one stacked column up to three abreast; in the carousel, how many show per view."},{name:"autoplay",tier:"advanced",type:"enum",label:"Autoplay",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 the strip drifts a reel at a time until the visitor hovers or focuses it."},{name:"arrows",tier:"advanced",type:"enum",label:"Arrows",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 prev and next arrows ride the strip; without script it still scrolls by wheel or touch."}],Pe="  & video { width: 100%; aspect-ratio: 4/5; object-fit: cover; display: block; border-radius: 4px; border: 1px solid var(--line, rgba(0,0,0,.12)); background: var(--card, transparent); }",Ie="  & .reel-quote { margin: 22px 0 0; & blockquote { margin: 0 0 6px; font-style: italic; } & figcaption { font-family: var(--label, system-ui, sans-serif); font-size: 11.5px; letter-spacing: .12em; color: var(--soft, rgba(0,0,0,.55)); } }",Ne={kind:"feed",name:"Gallery",category:"Media",variants:[...ae],propSpecs:Tt,defaults:()=>({heading:"From the feed",reels:[],quotes:[{text:"A caption worth reading, from the real feed.",likes:12,when:"Jul 2026"}],autoplay:"off",arrows:"off"}),render:(e,t)=>{let n=t??"grid";if(!ae.includes(n))throw new b(`citizen "feed": unknown layout "${t}" (known: ${ae.join(", ")})`);let o=e,r=Math.min(Math.max(o.columns??2,1),3),l=D=>String(D??"off")==="on",i=l(o.autoplay),p=l(o.arrows),y=(o.reels??[]).map((D,F)=>`        <figure class="reel">
          <video controls muted playsinline preload="metadata" aria-label="${u(o.reelLabels?.[F]||`Reel ${F+1}`)}">
            <source src="${u(D)}" type="video/mp4">
          </video>
        </figure>`).join(`
`),A=(o.quotes??[]).map(D=>`      <figure class="reel-quote">
        <blockquote><p>${u(D.text)}</p></blockquote>
        <figcaption>&#9825; ${Te(D.likes)} &middot; ${u(D.when)}</figcaption>
      </figure>`).join(`
`),S="",T="";if(n==="grid")S=`  & .reel-grid {
    --nn-feed-cols: ${r};
    display: grid;
    gap: 18px;
    grid-template-columns: repeat(var(--nn-feed-cols), 1fr);
    @container (max-width: 559px) { & { grid-template-columns: 1fr; } }
    @media (max-width: ${q.xs}px) { & { gap: 12px; } }
  }
  & .reel { margin: 0; }`,T=`  <h2 class="band-title">${u(o.heading)}</h2>
  <div class="reel-grid">
${y}
  </div>
${A}`;else if(n==="masonry")S=`  & .reel-grid {
    --nn-feed-cols: ${r};
    column-count: var(--nn-feed-cols);
    column-gap: 18px;
    @container (max-width: 559px) { & { column-count: 1; } }
  }
  & .reel { margin: 0 0 18px; break-inside: avoid; }`,T=`  <h2 class="band-title">${u(o.heading)}</h2>
  <div class="reel-grid">
${y}
  </div>
${A}`;else{S=`  & .car { position: relative; }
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
`:""}  & .reel { margin: 0; }`;let F=p?`  <button class="car-arrow car-prev" type="button" aria-label="Previous reels">\u2039</button>
  <button class="car-arrow car-next" type="button" aria-label="Next reels">\u203A</button>
`:"",O="";if(p||i){let m=[];p&&m.push('document.addEventListener("click",function(e){var b=e.target.closest?e.target.closest(".nn-feed .car-arrow"):null;if(!b)return;var st=b.closest(".nn-feed").querySelector(".car-strip");var t=st?st.querySelector(".reel"):null;if(t)st.scrollBy({left:(b.classList.contains("car-prev")?-1:1)*(t.getBoundingClientRect().width+18),behavior:"smooth"});});'),i&&m.push('setInterval(function(){if(s.matches(":hover")||s.matches(":focus-within"))return;var t=s.querySelector(".reel");if(!t)return;var m=s.scrollWidth-s.clientWidth;if(m<=0)return;var n=s.scrollLeft+t.getBoundingClientRect().width+18;s.scrollTo({left:n>m?0:n,behavior:"smooth"});},4000);'),O=`  <script>(function(){var f=document.currentScript.closest(".nn-feed");var s=f?f.querySelector(".car-strip"):null;if(!s)return;${m.join("")}})();<\/script>
`}return T=`  <h2 class="band-title">${u(o.heading)}</h2>
  <div class="car${i?" car-play":""}">
  <div class="car-strip">
${y}
  </div>
${F}</div>
${A}`,H("feed",`.nn-feed {
${S}
${Pe}
${Ie}
}`)+`
${T}
${O}${L("feed")}`}return H("feed",`.nn-feed {
${S}
${Pe}
${Ie}
}`)+`
${T}
${L("feed")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new b(`citizen "feed" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=x(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<source src="([^"]+)" type="video\/mp4">/g)].map(y=>y[1]??""),o=[...e.matchAll(/<video [^>]*aria-label="([^"]*)">/g)].map(y=>x(y[1]??"")),r=[...e.matchAll(/<blockquote><p>([\s\S]*?)<\/p><\/blockquote>\s*<figcaption>&#9825; ([\d,]+) &middot; ([^<&]+)<\/figcaption>/g)].map(y=>({text:x((y[1]??"").replace(/<br\s*\/?>/g,`
`)),likes:Number((y[2]??"0").replace(/,/g,"")),when:(y[3]??"").trim()})),l=Number(e.match(/--nn-feed-cols:\s*(\d+)/)?.[1]??2),i=e.includes("car-play")?"on":"off",p=e.includes("car-arrow")?"on":"off";return{heading:t,reels:n,reelLabels:o,quotes:r,columns:l,autoplay:i,arrows:p}}};var Ot=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the booking form."},{name:"note",tier:"recommended",type:"longtext",label:"Intro note",description:"The one-line promise under the title \u2014 what writing in earns the visitor."},{name:"cta",tier:"recommended",type:"text",label:"Button text",description:"The submit button's text \u2014 the words the visitor presses to send the form."},{name:"whatsapp",tier:"recommended",type:"text",label:"WhatsApp digits",description:"The number the WhatsApp link dials \u2014 digits only."},{name:"fieldStyle",tier:"advanced",type:"enum",label:"Field style",options:["boxed","underline"],law:"laws-over-taste",description:"How the fields draw \u2014 a boxed outline the eye can rest on (the default), or the quiet underline for bands that want to disappear."}],je={kind:"contact",name:"Contact Form",category:"Forms",variants:["form"],propSpecs:Ot,defaults:()=>({heading:"Say hello",note:"Write two lines \u2014 the reply comes the same day.",cta:"Say hello",whatsapp:"919876543210"}),render:(e,t)=>{if(t!==void 0&&t!=="form")throw new b(`citizen "contact": unknown variant "${t}" (known: "form")`);let n=e;return H("contact",`.nn-contact {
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
    <p>${G(u(n.note))}</p>
    <form class="book-form" novalidate>
      <label class="form-label" for="nn-contact-name">Your name</label>
      <input class="form-field ${n.fieldStyle==="underline"?"is-underline":"is-boxed"}" id="nn-contact-name" name="name" type="text" aria-describedby="nn-contact-error" required>
      <label class="form-label" for="nn-contact-need">What do you need</label>
      <input class="form-field ${n.fieldStyle==="underline"?"is-underline":"is-boxed"}" id="nn-contact-need" name="need" type="text" aria-describedby="nn-contact-error" required>
      <output class="form-error" id="nn-contact-error" role="alert"></output>
      <button class="form-submit" type="submit">${u(n.cta)}</button>
    </form>
    <p class="book-alt">Prefer to write directly? <a href="https://wa.me/${u(n.whatsapp)}">WhatsApp us</a>.</p>
${L("contact")}`},extract:e=>{if(!e.includes('class="book-form"'))throw new b(`citizen "contact" extract: the class="book-form" anchor is missing \u2014 this markup is not this citizen's render`);return{heading:x(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),note:x(J(e.match(/<\/h2>\s*<p>([\s\S]*?)<\/p>/)?.[1]??"")),cta:x(e.match(/<button class="form-submit"[^>]*>([^<]+)<\/button>/)?.[1]??""),whatsapp:e.match(/https:\/\/wa\.me\/(\d+)/)?.[1]??"",fieldStyle:e.match(/class="form-field is-(\w+)"/)?.[1]==="underline"?"underline":void 0}}};var At=[{name:"mark",tier:"recommended",type:"text",label:"Footer mark",description:"The closing line of every page \u2014 the studio's name and city, in soft ink."},{name:"phone",tier:"recommended",type:"text",label:"Phone",description:"The number shown at the close, linked to WhatsApp with the same digits."},{name:"igHandle",tier:"advanced",type:"text",label:"Instagram handle",description:"The Instagram profile linked after the phone \u2014 the handle without the @."}],De={kind:"footer",name:"Footer",category:"Footer",variants:["closing"],propSpecs:At,defaults:()=>({mark:"The Studio \xB7 The City",phone:"+91 98765 43210",igHandle:"thestudio"}),render:(e,t)=>{if(t!==void 0&&t!=="closing")throw new b(`citizen "footer": unknown variant "${t}" (known: "closing")`);let n=e,o=n.phone.replace(/\D/g,""),r=n.igHandle?` &middot; <a class="foot-ig" href="https://www.instagram.com/${u(n.igHandle)}/">@${u(n.igHandle)}</a>`:"";return`<style>
.nn-footer{container-type:inline-size;display:block;border-top:1px solid var(--line,rgba(0,0,0,.15));padding:34px 20px 52px;color:var(--soft,rgba(0,0,0,.55));font-size:13.5px}
.nn-footer p{margin:0 0 8px}
.nn-footer a{color:inherit}
</style>
<footer class="nn-footer" data-component="footer">
  <p class="foot-mark">${u(n.mark)}</p>
  <p class="foot-links">WhatsApp <a class="foot-tel" href="https://wa.me/${o}">${u(n.phone)}</a>${r}</p>
</footer>`},extract:e=>{if(!e.includes('class="foot-mark"'))throw new b(`citizen "footer" extract: the class="foot-mark" anchor is missing \u2014 this markup is not this citizen's render`);return{mark:x(e.match(/class="foot-mark">([^<]*)<\/p>/)?.[1]??""),phone:x(e.match(/class="foot-tel"[^>]*>([^<]+)<\/a>/)?.[1]??""),igHandle:e.match(/class="foot-ig" href="https:\/\/www\.instagram\.com\/([^"/]+)\/">/)?.[1]??""}}};var se=["free","arch","circle"],Lt=[{name:"src",tier:"recommended",type:"media",label:"Picture",accept:["image/jpeg","image/png","image/webp","image/gif"],description:"The picture: upload from your device (embedded, works everywhere), a site path (assets/studio/\u2026 or instagram/\u2026), or a data URL. No https:// links \u2014 the offline law keeps the page alive on a plane."},{name:"alt",tier:"recommended",type:"text",label:"Alt text",required:!0,description:"What the picture shows, in words \u2014 the honesty law. An unnamed picture does not enter the page; say what a visitor would see."},{name:"shape",tier:"recommended",type:"enum",label:"Shape",options:[...se],description:"The frame the picture wears \u2014 free stands square, arch carries the house's rounded vault, circle rounds it to a coin."},{name:"focal",tier:"advanced",type:"text",label:"Focal point",description:"Where the picture's centre sits when the shape must crop it \u2014 'X% Y%'; '50% 30%' keeps a face high inside the arch."}],He={kind:"image",name:"Image",category:"Media",variants:["frame"],propSpecs:Lt,defaults:()=>({src:"",alt:"The picture's name, in one honest line.",shape:"arch",focal:""}),render:(e,t)=>{if(t!==void 0&&t!=="frame")throw new b(`citizen "image": unknown variant "${t}" (known: "frame")`);let n=e,o=se.includes(n.shape)?n.shape:void 0;if(!o)throw new b(`citizen "image": unknown shape "${String(n.shape)}" (known: ${se.join(", ")})`);let r=String(n.alt??""),l=String(n.focal??"").trim(),i=l?` style="object-position: ${u(l)}"`:"",p=String(n.src??"").trim()===""?`  <figure class="pic shape-${o} pic-empty" role="img" aria-label="${u(r)}"></figure>`:`  <figure class="pic shape-${o}">
    <img src="${u(n.src)}" alt="${u(r)}" loading="lazy"${i}>
  </figure>`;return H("image",`.nn-image {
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
${L("image")}`},extract:(e,t)=>{let n=t??"catalog";if(!e.includes('data-component="image"'))throw new b(`citizen "image" extract [${n}]: the data-component="image" anchor is missing \u2014 this markup is not this citizen's render`);let o=e.match(/<figure[^>]*class="pic shape-(free|arch|circle)/)?.[1];if(!o)throw new b(`citizen "image" extract [${n}]: no shape class found \u2014 this markup is not this citizen's render`);let r=e.match(/<img ([^>]*)>/)?.[1]??"",l=(A,S)=>A.match(new RegExp(`${S}="([^"]*)"`))?.[1],i=l(r,"alt")??e.match(/aria-label="([^"]*)"/)?.[1]??"",p=l(r,"src")??"",y=(e.match(/object-position:\s*([^"]+)/)?.[1]??"").trim();return{src:x(p),alt:x(i),shape:o,focal:x(y)}}};var ce=["p","h2","h3","h4"],Pt=[{name:"text",tier:"recommended",type:"longtext",label:"Text",description:"The paragraph itself \u2014 [label](https://url) makes a link, the DESIGN group sets its type."},{name:"tag",tier:"advanced",type:"enum",label:"Tag",options:[...ce],description:"Which element carries it \u2014 p for prose, h2/h3/h4 for a heading (the page's one h1 stays the hero's)."}],Ve={kind:"text",name:"Text",category:"Basics",variants:["block"],propSpecs:Pt,defaults:()=>({text:"Write here \u2014 one honest paragraph.",tag:"p"}),render:(e,t)=>{if(t!==void 0&&t!=="block")throw new b(`citizen "text": unknown variant "${t}" (known: "block")`);let n=e,o=ce.includes(n.tag)?n.tag:"p";return H("text",`& .nn-text-body { margin: 0; }
`)+`
  <div class="nn-text"><${o} class="nn-text-body">${G(u(n.text))}</${o}></div>
${L("text")}`},extract:e=>{let t=e.match(/<div[^>]*class="[^"]*nn-text[^"]*"[^>]*><(p|h2|h3|h4)[^>]*>([\s\S]*?)<\/\1><\/div>/);if(!t)throw new b(`citizen "text" extract: the class="nn-text" anchor is missing \u2014 this markup is not this citizen's render`);return{text:x(J(t[2]??"")),tag:ce.includes(t[1]??"")?t[1]:"p"}}},It=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The words on the button."},{name:"href",tier:"recommended",type:"text",label:"Points to",description:"Where it opens \u2014 an anchor (#section) or a path (/page)."}],Fe={kind:"button",name:"Button",category:"Basics",variants:["cta"],propSpecs:It,defaults:()=>({label:"Say hello",href:"#contact"}),render:(e,t)=>{if(t!==void 0&&t!=="cta")throw new b(`citizen "button": unknown variant "${t}" (known: "cta")`);let n=e;return H("button",`& .btn { display: inline-block; margin: 0; }
`)+`
  <div class="nn-button"><a class="btn" href="${u(n.href)}">${u(n.label)}</a></div>
${L("button")}`},extract:e=>{let t=e.match(/<div[^>]*class="[^"]*nn-button[^"]*"[^>]*>\s*<a[^>]*class="[^"]*\bbtn\b[^"]*"\s+href="([^"]*)">([^<]*)<\/a>\s*<\/div>/);if(!t)throw new b(`citizen "button" extract: the class="nn-button" anchor is missing \u2014 this markup is not this citizen's render`);return{href:x(t[1]??""),label:x(t[2]??"")}}},We={kind:"box",name:"Box",category:"Basics",variants:["area"],propSpecs:[],defaults:()=>({}),render:(e,t)=>{if(t!==void 0&&t!=="area")throw new b(`citizen "box": unknown variant "${t}" (known: "area")`);return H("box",`& { min-height: 120px; }
`)+L("box")},extract:e=>{if(!/<section[^>]*class="[^"]*\bnn-box\b/.test(e))throw new b(`citizen "box" extract: the class="nn-box" anchor is missing \u2014 this markup is not this citizen's render`);return{}}};var le=e=>[{name:"label",tier:"recommended",type:"text",label:"Label",description:`The ${e}'s label, above the field.`},{name:"placeholder",tier:"recommended",type:"text",label:"Placeholder",description:"The hint inside the empty field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],X=(e,t)=>H("ui-"+e,t),Z=`& .ui-label { display: block; font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); margin-bottom: 8px; }
  & .ui-field { width: 100%; box-sizing: border-box; font: inherit; color: inherit; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; padding: 10px 12px; }
  & .ui-field:focus { outline: none; border-color: var(--accent, currentColor); box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent, currentColor) 18%, transparent); }
  & .ui-help { font-size: .8rem; color: var(--soft, rgba(0,0,0,.5)); margin-top: 6px; }
  & .ui-row { display: flex; align-items: center; gap: 10px; }
  & .ui-row .ui-label { margin: 0; text-transform: none; font-size: .95rem; letter-spacing: 0; }
  & .ui-row .ui-field { width: auto; } /* a checkbox must not stretch across the row */`,Nt=[...le("input"),{name:"required",tier:"advanced",type:"enum",label:"Required",options:["off","on"],description:"Marks the field required \u2014 the browser enforces it when a Submit pairs."}],te=(e,t)=>{let n=e.indexOf('class="nn-'+t+'"'),o=e.indexOf("<div",n),r=0,l=o;for(;l<e.length;){let i=e.indexOf("<div",l),p=e.indexOf("</div>",l);if(p===-1)break;if(i!==-1&&i<p){r++,l=i+4;continue}if(r--,l=p+6,r===0)return e.slice(o,p+6)}return e.slice(o)},ne=e=>x((e.match(/<label[^>]*>([\s\S]*?)<\/label>/)??["",""])[1]??""),de=e=>x((e.match(/<div class="ui-help">([\s\S]*?)<\/div>/)??["",""])[1]??""),Me={kind:"ui-input",name:"Text Input",category:"UI Components",variants:["field"],propSpecs:Nt,defaults:()=>({label:"Your name",placeholder:"Type here\u2026",help:"",required:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new b(`citizen "ui-input": unknown variant "${t}" (known: "field")`);let n=e;return X("input",Z)+`
  <div class="nn-ui-input">
    <label class="ui-label">${u(n.label)}</label>
    <input class="ui-field" type="text" placeholder="${u(n.placeholder)}"${n.required==="on"?" required":""}>
    ${n.help?`<div class="ui-help">${u(n.help)}</div>`:""}
  </div>
${L("ui-input")}`},extract:e=>{let t=te(e,"ui-input");if(!t)throw new b(`citizen "ui-input" extract: the class="nn-ui-input" anchor is missing \u2014 this markup is not this citizen's render`);return{label:ne(t),placeholder:x((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),required:/\srequired[\s>]/.test(t)?"on":"off",help:de(t)}}},jt=[...le("dropdown"),{name:"options",tier:"recommended",type:"list",label:"Options",item:{name:"option",tier:"recommended",type:"text",label:"Option",description:"One choice in the dropdown."},description:"The choices, in order."}],Be={kind:"ui-dropdown",name:"Dropdown",category:"UI Components",variants:["select"],propSpecs:jt,defaults:()=>({label:"What do you need",placeholder:"Choose one\u2026",help:"",options:["Option one","Option two","Option three"]}),render:(e,t)=>{if(t!==void 0&&t!=="select")throw new b(`citizen "ui-dropdown": unknown variant "${t}" (known: "select")`);let n=e,o=(n.options??[]).map(r=>`      <option>${u(r)}</option>`).join(`
`);return X("dropdown",Z)+`
  <div class="nn-ui-dropdown">
    <label class="ui-label">${u(n.label)}</label>
    <select class="ui-field">
      <option disabled selected>${u(n.placeholder)}</option>
${o}
    </select>
    ${n.help?`<div class="ui-help">${u(n.help)}</div>`:""}
  </div>
${L("ui-dropdown")}`},extract:e=>{let t=te(e,"ui-dropdown");if(!t)throw new b(`citizen "ui-dropdown" extract: the class="nn-ui-dropdown" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<option>([\s\S]*?)<\/option>/g)].map(o=>x(o[1]??""));return{label:ne(t),placeholder:x((t.match(/<option disabled selected>([\s\S]*?)<\/option>/)??["",""])[1]??""),options:n,help:de(t)}}},Dt=[...le("slider"),{name:"min",tier:"recommended",type:"number",label:"Min",range:[0,1e3]},{name:"max",tier:"recommended",type:"number",label:"Max",range:[1,1e3]},{name:"value",tier:"recommended",type:"number",label:"Start at",range:[0,1e3]}],_e={kind:"ui-slider",name:"Slider",category:"UI Components",variants:["range"],propSpecs:Dt,defaults:()=>({label:"Budget",placeholder:"",help:"",min:0,max:100,value:40}),render:(e,t)=>{if(t!==void 0&&t!=="range")throw new b(`citizen "ui-slider": unknown variant "${t}" (known: "range")`);let n=e;return X("slider",Z)+`
  <div class="nn-ui-slider">
    <label class="ui-label">${u(n.label)}</label>
    <input class="ui-field" type="range" min="${n.min??0}" max="${n.max??100}" value="${n.value??0}">
    ${n.help?`<div class="ui-help">${u(n.help)}</div>`:""}
  </div>
${L("ui-slider")}`},extract:e=>{let t=te(e,"ui-slider");if(!t)throw new b(`citizen "ui-slider" extract: the class="nn-ui-slider" anchor is missing \u2014 this markup is not this citizen's render`);let n=o=>Number((t.match(new RegExp(o+'="([\\d.-]+)"'))??["","0"])[1]??0);return{label:ne(t),min:n("min"),max:n("max"),value:n("value"),help:de(t)}}},Ht=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The toggle's label, beside the switch."},{name:"on",tier:"recommended",type:"enum",label:"Starts",options:["off","on"],description:"Whether the switch starts on."}],qe={kind:"ui-toggle",name:"Toggle",category:"UI Components",variants:["switch"],propSpecs:Ht,defaults:()=>({label:"Email me updates",on:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="switch")throw new b(`citizen "ui-toggle": unknown variant "${t}" (known: "switch")`);let n=e,o=n.on==="on";return X("toggle",Z+`& .ui-switch { appearance: none; width: 44px; height: 24px; border-radius: 999px; background: var(--line, rgba(0,0,0,.2)); position: relative; cursor: pointer; transition: background .2s; }
  & .ui-switch:checked { background: var(--accent, currentColor); }
  & .ui-switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: left .2s; }
  & .ui-switch:checked::after { left: 23px; }
`)+`
  <div class="nn-ui-toggle">
    <div class="ui-row">
      <input class="ui-switch" type="checkbox"${o?" checked":""}>
      <label class="ui-label">${u(n.label)}</label>
    </div>
  </div>
${L("ui-toggle")}`},extract:e=>{let t=te(e,"ui-toggle");if(!t)throw new b(`citizen "ui-toggle" extract: the class="nn-ui-toggle" anchor is missing \u2014 this markup is not this citizen's render`);return{label:ne(t),on:/\schecked[\s>]/.test(t)?"on":"off"}}},Vt=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The checkbox's label, beside it."},{name:"checked",tier:"advanced",type:"enum",label:"Starts",options:["off","on"],description:"Whether it starts checked."}],Ue={kind:"ui-check",name:"Checkbox",category:"UI Components",variants:["check"],propSpecs:Vt,defaults:()=>({label:"I agree to the terms",checked:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="check")throw new b(`citizen "ui-check": unknown variant "${t}" (known: "check")`);let n=e;return X("check",Z)+`
  <div class="nn-ui-check">
    <div class="ui-row">
      <input class="ui-field" type="checkbox"${n.checked==="on"?" checked":""}>
      <label class="ui-label">${u(n.label)}</label>
    </div>
  </div>
${L("ui-check")}`},extract:e=>{let t=te(e,"ui-check");if(!t)throw new b(`citizen "ui-check" extract: the class="nn-ui-check" anchor is missing \u2014 this markup is not this citizen's render`);return{label:ne(t),checked:/\schecked[\s>]/.test(t)?"on":"off"}}},Ft=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The rating's label, above the stars."},{name:"max",tier:"recommended",type:"number",label:"Stars",range:[3,10],description:"How many stars the rating shows."},{name:"value",tier:"advanced",type:"number",label:"Filled",range:[0,10],description:"How many start filled."}],Ge={kind:"ui-rating",name:"Rating",category:"UI Components",variants:["stars"],propSpecs:Ft,defaults:()=>({label:"Rate the work",max:5,value:0}),render:(e,t)=>{if(t!==void 0&&t!=="stars")throw new b(`citizen "ui-rating": unknown variant "${t}" (known: "stars")`);let n=e,o=Math.max(3,Math.min(10,n.max??5)),r=Math.max(0,Math.min(o,n.value??0)),l="";for(let i=1;i<=o;i++)l+=`<span class="ui-star${i<=r?" filled":""}">\u2605</span>`;return X("rating",Z+`& .ui-stars { font-size: 22px; letter-spacing: 4px; color: var(--line, rgba(0,0,0,.2)); }
  & .ui-star.filled { color: var(--accent, currentColor); }
`)+`
  <div class="nn-ui-rating">
    <label class="ui-label">${u(n.label)}</label>
    <div class="ui-stars">${l}</div>
  </div>
${L("ui-rating")}`},extract:e=>{let t=e.indexOf("<label",e.indexOf('class="nn-ui-rating"')),n=x((e.slice(t,e.indexOf("</label>",t)).match(/>([\s\S]*)$/)??["",""])[1]??""),o=e.indexOf('class="ui-stars"',t),r=e.slice(e.indexOf(">",o)+1,e.indexOf("</div>",o));if(!r)throw new b(`citizen "ui-rating" extract: the class="nn-ui-rating" anchor is missing \u2014 this markup is not this citizen's render`);let l=(r.match(/ui-star/g)??[]).length,i=(r.match(/ui-star filled/g)??[]).length;return{label:n,max:l,value:i}}};var Je=new Map([ke,Ee,Oe,Ae,Le,Ne,je,De,He,Ve,Fe,We,Me,Be,_e,qe,Ue,Ge].map(e=>[e.kind,e]));function Ye(e){let t=Je.get(e);if(!t)throw new Error(`catalog: no citizen named "${e}" \u2014 the known kinds are: ${Wt().join(", ")}`);return t}function Wt(){return[...Je.keys()]}var Q={beauty:{label:"Beauty & Bridal",light:{paper:"#faf6f1",ink:"#2b2420",soft:"#6f6259",accent:"#9c5a4c","accent-soft":"rgba(156,90,76,.14)",line:"rgba(43,36,32,.16)",card:"#fffdf9"},dark:{paper:"#191412",ink:"#ede4da",soft:"#a89a8e",accent:"#d29486","accent-soft":"rgba(210,148,134,.13)",line:"rgba(237,228,218,.18)",card:"#221b18"}},interiors:{label:"Interiors & Spaces",light:{paper:"#f4f1ea",ink:"#3b3126",soft:"#857b6e",accent:"#a98d5f","accent-soft":"rgba(169,141,95,.15)",line:"rgba(59,49,38,.18)",card:"#fffdf6"},dark:{paper:"#1c1915",ink:"#e4dcc8",soft:"#a39a8a",accent:"#c9ae7c","accent-soft":"rgba(201,174,124,.14)",line:"rgba(228,220,200,.2)",card:"#262119"}},wellness:{label:"Nutrition & Mind",light:{paper:"#f5f7f2",ink:"#26332b",soft:"#66756c",accent:"#4f7a5e","accent-soft":"rgba(79,122,94,.14)",line:"rgba(38,51,43,.17)",card:"#fdfefb"},dark:{paper:"#151b17",ink:"#e2e8df",soft:"#93a298",accent:"#8fb99e","accent-soft":"rgba(143,185,158,.13)",line:"rgba(226,232,223,.19)",card:"#1c2420"}},coaching:{label:"Coaching & Movement",light:{paper:"#faf7f0",ink:"#23211c",soft:"#6e6a60",accent:"#a07d22","accent-soft":"rgba(160,125,34,.15)",line:"rgba(35,33,28,.16)",card:"#fffdf7"},dark:{paper:"#181613",ink:"#ece7da",soft:"#a29b8c",accent:"#d3ac4e","accent-soft":"rgba(211,172,78,.14)",line:"rgba(236,231,218,.19)",card:"#201d18"}},bakes:{label:"Bakes & Cakes",light:{paper:"#fbf6ec",ink:"#35281e",soft:"#77664f",accent:"#b4763b","accent-soft":"rgba(180,118,59,.15)",line:"rgba(53,40,30,.17)",card:"#fffdf6"},dark:{paper:"#1a1410",ink:"#f0e6d6",soft:"#a8977f",accent:"#d19a5e","accent-soft":"rgba(209,154,94,.14)",line:"rgba(240,230,214,.19)",card:"#241b14"}},estates:{label:"Real Estate",light:{paper:"#f7f6f3",ink:"#262b31",soft:"#68707a",accent:"#8c7a54","accent-soft":"rgba(140,122,84,.15)",line:"rgba(38,43,49,.16)",card:"#fefdfb"},dark:{paper:"#16191c",ink:"#e5e7e4",soft:"#98a1a8",accent:"#c0aa78","accent-soft":"rgba(192,170,120,.14)",line:"rgba(229,231,228,.19)",card:"#1d2125"}},atelier:{label:"Fashion & Atelier",light:{paper:"#fbfaf8",ink:"#1e1c1a",soft:"#6c6862",accent:"#7a3b3b","accent-soft":"rgba(122,59,59,.13)",line:"rgba(30,28,26,.15)",card:"#ffffff"},dark:{paper:"#171514",ink:"#ece8e2",soft:"#a29c93",accent:"#c07a6f","accent-soft":"rgba(192,122,111,.13)",line:"rgba(236,232,226,.18)",card:"#201d1b"}},education:{label:"Tutors & Learning",light:{paper:"#f8f7f2",ink:"#2a2d33",soft:"#6a6f78",accent:"#46617a","accent-soft":"rgba(70,97,122,.14)",line:"rgba(42,45,51,.16)",card:"#fefdfb"},dark:{paper:"#16181b",ink:"#e4e6ea",soft:"#99a0ab",accent:"#8ba6c0","accent-soft":"rgba(139,166,192,.14)",line:"rgba(228,230,234,.19)",card:"#1d2024"}},pets:{label:"Pets & Care",light:{paper:"#f7f5ef",ink:"#2e2a22",soft:"#6f6a5c",accent:"#5a6b3f","accent-soft":"rgba(90,107,63,.14)",line:"rgba(46,42,34,.16)",card:"#fefcf7"},dark:{paper:"#171612",ink:"#eae6da",soft:"#a19a88",accent:"#a9ba80","accent-soft":"rgba(169,186,128,.13)",line:"rgba(234,230,218,.18)",card:"#201e18"}}};var ie=["header","sidebar-left","main","sidebar-right","footer"],fe=e=>e.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),Ke=Q,pe=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),Xe={single:"minmax(0, 1fr)","with-left-sidebar":"minmax(0, 280px) minmax(0, 1fr)","with-right-sidebar":"minmax(0, 1fr) minmax(0, 280px)","both-sidebars":"minmax(0, 240px) minmax(0, 1fr) minmax(0, 240px)"};function Ze(e){return e==="header"?"header":e==="main"?"main":e==="sidebar-left"||e==="sidebar-right"?"aside":"div"}function Mt(e,t,n){let o=new Map;return(e??[]).map(r=>{if(r.hidden)return null;let l=t(r.kind),i=r.variant??l.variants[0]??"",p=(o.get(r.kind)??0)+1;o.set(r.kind,p);let y=r.label===void 0?"":` label="${encodeURIComponent(r.label)}"`,A=r.size?.w===void 0?"":` w="${r.size.w}"`,S=r.size?.h===void 0?"":` h="${r.size.h}"`,T=r.style===void 0?"":` style="${encodeURIComponent(JSON.stringify(r.style))}"`,D=r.pos===void 0?"":` pos="${encodeURIComponent(JSON.stringify(r.pos))}"`,F=r.bp===void 0?"":` bp="${encodeURIComponent(JSON.stringify(r.bp))}"`,O=r.bind===void 0||Object.keys(r.bind).length===0?"":` bind="${encodeURIComponent(JSON.stringify(r.bind))}"`,m=[];if(r.size?.w!==void 0&&m.push(`width:${r.size.w}px`,"margin-inline:auto"),r.size?.h!==void 0&&m.push(`height:${r.size.h}px`),r.pos?m.push(r.style?.absolutized?"position:absolute":"position:relative",`left:${r.pos.x}px`,`top:${r.pos.y}px`):r.style?.absolutized&&m.push("position:absolute","left:0px","top:0px"),r.style?.align&&m.push(`text-align:${r.style.align}`),r.style?.width!==void 0?m.push(`max-width:${r.style.width}px`,"margin-inline:auto"):r.style?.stretch&&m.push("max-width:100%","margin-inline:auto"),r.style?.padSides){let s=r.style.padSides;m.push(`padding:${s.t??0}px ${s.r??0}px ${s.b??0}px ${s.l??0}px`)}else r.style?.pad!==void 0&&m.push(`padding:${r.style.pad}px`);r.style?.dock==="left"&&(r.style.width!==void 0||r.style.stretch)?m.push("margin-left:0","margin-right:auto"):r.style?.dock==="right"&&(r.style.width!==void 0||r.style.stretch)?m.push("margin-left:auto","margin-right:0"):r.style?.dock==="center"&&(r.style.width!==void 0||r.style.stretch)&&m.push("margin-inline:auto"),r.style?.fontSize!==void 0&&m.push(`font-size:${r.style.fontSize}px`),r.style?.fontWeight!==void 0&&m.push(`font-weight:${r.style.fontWeight}`),r.style?.textColor&&m.push(`color:${r.style.textColor}`),r.style?.bg&&m.push(`background:${r.style.bg}`),r.style?.fontFamily&&m.push(`font-family:${r.style.fontFamily}`),r.style?.borderWidth&&m.push(`border:${r.style.borderWidth}px solid ${r.style.borderColor??"currentColor"}`),r.style?.radius!==void 0&&m.push(`border-radius:${r.style.radius}px`),r.style?.shadowBlur&&m.push(`box-shadow:0 2px ${r.style.shadowBlur}px rgba(0,0,0,.16)`),r.style?.opacity!==void 0&&m.push(`opacity:${r.style.opacity/100}`),r.style?.z!==void 0&&m.push(`z-index:${r.style.z}`),r.style?.margin!==void 0&&m.push(`margin-bottom:${r.style.margin}px`);let P=m.length?` style="${m.join(";")}"`:"",W=r.style?.fx?.entrance?` nn-fx-${r.style.fx.entrance}`:"",k=r.style?.fx?.reveal?" data-nn-reveal":"",M=r.props;if(r.bind&&n){let s={...r.props};for(let[c,w]of Object.entries(r.bind)){let h=n.find(R=>R.name===w);h&&Array.isArray(s[c])&&(s[c]=h.records.map(R=>{let C={};for(let[V,I]of Object.entries(R))C[V]=String(I??"");return C}))}M=s}let z=l.render(M,i),f=r.style?.ts?fe(String(r.style.ts)):null,g=P||f||W||k?z.replace(/(<(?:section|div|header|footer|nav|article|main|figure|aside|blockquote|p|h[1-6]|dl|ul|ol)\b)([^>]*)/,(s,c,w)=>{let h=w;if(f){let R=h.match(/\s*class="([^"]*)"/);R?h=h.replace(R[0],` class="${R[1]} nn-ts-${f}"`):h=` class="nn-ts-${f}"`+h}if(W){let R=h.match(/\s*class="([^"]*)"/);R?h=h.replace(R[0],` class="${R[1]}${W}"`):h=` class="${W.trim()}"`+h}return c+(P??"")+h+k}):z,$=[],a=s=>{let c=[];return s&&(s.align&&c.push(`text-align:${s.align}`),s.width!==void 0&&c.push(`max-width:${s.width}px`,"margin-inline:auto"),s.pad!==void 0&&c.push(`padding:${s.pad}px`),s.fontSize!==void 0&&c.push(`font-size:${s.fontSize}px`),s.fontWeight!==void 0&&c.push(`font-weight:${s.fontWeight}`),s.textColor&&c.push(`color:${s.textColor}`),s.bg&&c.push(`background:${s.bg}`),s.fontFamily&&c.push(`font-family:${s.fontFamily}`),s.borderWidth&&c.push(`border:${s.borderWidth}px solid ${s.borderColor??"currentColor"}`),s.radius!==void 0&&c.push(`border-radius:${s.radius}px`),s.shadowBlur&&c.push(`box-shadow:0 2px ${s.shadowBlur}px rgba(0,0,0,.16)`),s.opacity!==void 0&&c.push(`opacity:${s.opacity/100}`),s.z!==void 0&&c.push(`z-index:${s.z}`),s.margin!==void 0&&c.push(`margin-bottom:${s.margin}px`),s.size?.w!==void 0&&c.push(`width:${s.size.w}px`,"margin-inline:auto"),s.size?.h!==void 0&&c.push(`height:${s.size.h}px`),s.pos&&c.push("position:relative",`left:${s.pos.x??0}px`,`top:${s.pos.y??0}px`)),c},d=(s,c)=>{let w=a(s);return w.length?`@media (max-width:${c}px){#${r.kind}-${p}{${w.join(";")}}}`:""};r.bp?.tablet&&$.push(d(r.bp.tablet,768)),r.bp?.mobile&&$.push(d(r.bp.mobile,390));let v=$.length?`<style>${$.join("")}</style>`:"";return`<!--nn-section:${r.kind}:${i}:id="${r.kind}-${p}"${y}${A}${S}${T}${D}${F}${O}-->
${v}${g}
<!--/nn-section-->`}).filter(r=>r!==null).join(`
`)}function Qe(e,t){let n=e.theme??"beauty",o=Ke[n]??Ke.beauty,r=a=>Object.entries(a).map(([d,v])=>`--${d}:${v}`).join(";"),l=e.palette?Object.entries(e.palette).filter(([a,d])=>a in o.light&&d!==o.light[a]).map(([a,d])=>`--${a}:${d}`):[],i=e.design,p=i?.swatches?.length?i.swatches.map(a=>`--sw-${fe(a.name)}:${a.color}`).join(";"):"",y=Object.values(e.slots).flat(),A=new Set(y.map(a=>a.style?.fx?.entrance).filter(a=>!!a)),S=y.some(a=>a.style?.fx?.reveal),T={rise:"@keyframes nn-rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}",fade:"@keyframes nn-fade{from{opacity:0}to{opacity:1}}",zoom:"@keyframes nn-zoom{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}"},D=[...A].map(a=>`[class*=nn-fx-${a}]{animation:nn-${a} .7s ease-out both}`).join(""),F=A.size||S?`<style data-nn-fx>@media (prefers-reduced-motion: no-preference){${[...A].map(a=>T[a]??"").join("")}${D}}${S?"[data-nn-reveal]{will-change:opacity,transform}":""}</style>`:"",O=S?'<script data-nn-fx>(function(){var els=[].slice.call(document.querySelectorAll("[data-nn-reveal]"));if(!els.length)return;if(!("IntersectionObserver" in window))return;var hidden="nn-reveal-hidden";var css=document.createElement("style");css.textContent="."+hidden+"{opacity:0;transform:translateY(24px)}."+hidden+"[class*=nn-fx-]{animation:none}";document.head.appendChild(css);els.forEach(function(el){el.classList.add(hidden)});var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.remove(hidden);io.unobserve(en.target)}})},{threshold:.18});els.forEach(function(el){io.observe(el)})})();<\/script>':"",m=i?.textStyles?.length?"<style data-nn-ts>"+i.textStyles.map(a=>{let d=[];return a.fontFamily&&d.push(`font-family:${a.fontFamily}`),a.fontSize!==void 0&&d.push(`font-size:${a.fontSize}px`),a.fontWeight!==void 0&&d.push(`font-weight:${a.fontWeight}`),a.textColor&&d.push(`color:${a.textColor}`),a.lineHeight!==void 0&&d.push(`line-height:${a.lineHeight}`),d.length?`.nn-ts-${fe(a.name)}{${d.join(";")}}`:""}).filter(Boolean).join("")+"</style>":"",P=Object.entries(q).map(([a,d],v)=>`@media (max-width:${d}px){.nn-page{--nn-pad:${18-v*2}px}}`).join(`
`),W=Xe[e.layout]??Xe.single,k=a=>{let d=Mt(e.slots[a],t,e.collections);return d?`<!--nn-slot:${a}-->
<${Ze(a)} class="nn-slot" data-slot="${a}">
${d}
</${Ze(a)}>
<!--/nn-slot:${a}-->`:""},M=a=>(e.slots[a]?.length??0)>0,z=k("header"),f=[];M("sidebar-left")&&f.push(k("sidebar-left")),f.push(k("main")),M("sidebar-right")&&f.push(k("sidebar-right"));let g=e.layout==="single"?f.join(`
`):`<div class="nn-shell">
${f.join(`
`)}
</div>`,$=k("footer");return`<!DOCTYPE html>
<html lang="en" data-theme-domain="${pe(n)}" data-layout="${e.layout}"${i&&(i.textStyles?.length||i.swatches?.length)?` data-design="${encodeURIComponent(JSON.stringify(i))}"`:""}${e.collections?.length?` data-collections="${encodeURIComponent(JSON.stringify(e.collections))}"`:""}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${pe(e.title)}</title>
${e.custom?.head?`<!--nn-head-->
${e.custom.head}
<!--/nn-head-->`:""}
${e.description?`<meta name="description" content="${pe(e.description)}">
`:""}<meta name="theme-color" content="${o.light.paper}">
<style>
@layer nn-page {
  :root {
    color-scheme: light;
    ${r(o.light)}${l.length?";"+l.join(";"):""}${p?";"+p:""}
    --body: Georgia, "Iowan Old Style", serif;
    --display: Georgia, "Iowan Old Style", serif;
    --label: system-ui, "Segoe UI", sans-serif;
  }
  [data-theme="dark"] {
    color-scheme: dark;
    ${r(o.dark)}
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) { color-scheme: dark; ${r(o.dark)} }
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
  ${F}
}
</style>
</head>
<body>
<div class="nn-page">
${z}
${g}
${$}
</div>
${m}${O}${e.custom?.body?`
<!--nn-body-->
${e.custom.body}
<!--/nn-body-->`:""}
</body>
</html>
`}var Y=class extends Error{constructor(t){super(t),this.name="ParseError"}};function Bt(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function j(e,t){if(!Bt(e))throw new Y(`${t}: expected an object, got ${ue(e)}`);return e}function ue(e){return e===null?"null":Array.isArray(e)?"an array":typeof e}function E(e,t,n={}){if(typeof e!="string")throw new Y(`${t}: expected a string, got ${ue(e)}`);if(n.max!==void 0&&e.length>n.max)throw new Y(`${t}: longer than ${n.max} characters`);if(n.pattern!==void 0&&!n.pattern.test(e))throw new Y(`${t}: malformed`);return e}function K(e,t){if(!Array.isArray(e))throw new Y(`${t}: expected an array, got ${ue(e)}`);return e}function me(e,t,n={}){return E(e[t],t,n)}function he(e,t,n={}){return e[t]===void 0?void 0:E(e[t],t,n)}var et=["single","with-left-sidebar","with-right-sidebar","both-sidebars"];function _t(e){let t=j(e,"slots");for(let o of Object.keys(t))if(!ie.some(r=>r===o))throw new TypeError(`slots.${o}: unknown slot id (expected one of ${ie.join(" | ")})`);let n={};for(let o of ie){let r=t[o];r!==void 0&&(n[o]=K(r,`slots.${o}`).map((l,i)=>{let p=j(l,`slots.${o}[${i}]`),y=E(p.kind,`slots.${o}[${i}].kind`,{max:60}),A=p.variant===void 0?void 0:E(p.variant,`slots.${o}[${i}].variant`,{max:40}),S=j(p.props,`slots.${o}[${i}].props`),T={kind:y,props:S};A!==void 0&&(T.variant=A);let D=p.id===void 0?void 0:E(p.id,`slots.${o}[${i}].id`,{max:60});D!==void 0&&(T.id=D);let F=p.label===void 0?void 0:E(p.label,`slots.${o}[${i}].label`,{max:200});F!==void 0&&(T.label=F);let O=p.hidden;if(O!==void 0){if(O!==!0)throw new TypeError(`slots.${o}[${i}].hidden: expected true when present`);T.hidden=!0}let m=p.locked;if(m!==void 0){if(m!==!0)throw new TypeError(`slots.${o}[${i}].locked: expected true when present`);T.locked=!0}let P=p.size;if(P!==void 0){let f=j(P,`slots.${o}[${i}].size`),g={};for(let $ of["w","h"]){let a=f[$];if(a!==void 0){if(typeof a!="number"||!Number.isFinite(a)||a<120||a>5e3)throw new TypeError(`slots.${o}[${i}].size.${$}: expected 120-5000`);g[$]=a}}Object.keys(g).length&&(T.size=g)}let W=p.pos;if(W!==void 0){let f=j(W,`slots.${o}[${i}].pos`),g=f.x,$=f.y,a=d=>typeof d=="number"&&Number.isFinite(d)&&Math.abs(d)<=4e3;if(!a(g)||!a($))throw new TypeError(`slots.${o}[${i}].pos: expected x/y within \xB14000`);T.pos={x:g,y:$}}let k=p.style;if(k!==void 0){let f=j(k,`slots.${o}[${i}].style`),g={},$=["left","center","right"];if(f.align!==void 0){let c=E(f.align,`slots.${o}[${i}].style.align`,{max:6});if(!$.includes(c))throw new TypeError(`slots.${o}[${i}].style.align: expected left|center|right`);g.align=c}if(f.ts!==void 0&&(g.ts=E(f.ts,`slots.${o}[${i}].style.ts`,{max:60})),f.dock!==void 0){let c=E(f.dock,`slots.${o}[${i}].style.dock`,{max:6});if(!["left","center","right"].includes(c))throw new TypeError(`slots.${o}[${i}].style.dock: expected left|center|right`);g.dock=c}if(f.stretch!==void 0){if(f.stretch!==!0)throw new TypeError(`slots.${o}[${i}].style.stretch: expected true when present`);g.stretch=!0}if(f.absolutized!==void 0){if(f.absolutized!==!0)throw new TypeError(`slots.${o}[${i}].style.absolutized: expected true when present`);g.absolutized=!0}if(f.fx!==void 0){let c=j(f.fx,`slots.${o}[${i}].style.fx`),w={};if(c.entrance!==void 0){let h=E(c.entrance,`slots.${o}[${i}].style.fx.entrance`,{max:6});if(!["rise","fade","zoom"].includes(h))throw new TypeError(`slots.${o}[${i}].style.fx.entrance: expected rise|fade|zoom`);w.entrance=h}if(c.reveal!==void 0){if(c.reveal!==!0)throw new TypeError(`slots.${o}[${i}].style.fx.reveal: expected true when present`);w.reveal=!0}Object.keys(w).length&&(g.fx=w)}if(f.padSides!==void 0){let c=j(f.padSides,`slots.${o}[${i}].style.padSides`),w={};for(let h of["t","r","b","l"]){let R=c[h];if(R!==void 0){if(typeof R!="number"||!Number.isFinite(R)||R<0||R>400)throw new TypeError(`slots.${o}[${i}].style.padSides.${h}: expected 0-400`);w[h]=R}}Object.keys(w).length&&(g.padSides=w)}for(let[c,w]of[["width",2e3],["pad",400],["fontSize",200],["fontWeight",900]]){let h=f[c];if(h!==void 0){if(typeof h!="number"||!Number.isFinite(h)||h<=0||h>w)throw new TypeError(`slots.${o}[${i}].style.${c}: expected a sane positive number`);g[c]=h}}for(let c of["textColor","bg","borderColor"]){let w=f[c];if(w!==void 0){let h=E(w,`slots.${o}[${i}].style.${c}`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$|^var\(--[a-z0-9-]+\)$/.test(h))throw new TypeError(`slots.${o}[${i}].style.${c}: expected a color, a role var, or a swatch var`);g[c]=h}}let a=f.z;if(a!==void 0){if(typeof a!="number"||!Number.isInteger(a)||a<0||a>999)throw new TypeError(`slots.${o}[${i}].style.z: expected an integer 0-999`);g.z=a}let d=f.margin;if(d!==void 0){if(typeof d!="number"||!Number.isFinite(d)||d<0||d>400)throw new TypeError(`slots.${o}[${i}].style.margin: expected 0-400`);g.margin=d}for(let[c,w]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let h=f[c];if(h!==void 0){if(typeof h!="number"||!Number.isFinite(h)||h<0||h>w)throw new TypeError(`slots.${o}[${i}].style.${c}: expected a sane number`);g[c]=h}}let v=f.opacity;if(v!==void 0){if(typeof v!="number"||!Number.isFinite(v)||v<0||v>100)throw new TypeError(`slots.${o}[${i}].style.opacity: expected 0-100`);g.opacity=v}let s=f.fontFamily;if(s!==void 0){let c=E(s,`slots.${o}[${i}].style.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(c))throw new TypeError(`slots.${o}[${i}].style.fontFamily: expected a font family list`);g.fontFamily=c}Object.keys(g).length&&(T.style=g)}let M=p.bp;if(M!==void 0){let f=j(M,`slots.${o}[${i}].bp`),g={},$=(a,d)=>{let v={},s=["left","center","right"];if(a.align!==void 0){let C=E(a.align,`${d}.align`,{max:6});if(!s.includes(C))throw new TypeError(`${d}.align: expected left|center|right`);v.align=C}for(let[C,V]of[["width",2e3],["pad",400],["fontSize",200],["fontWeight",900]]){let I=a[C];if(I!==void 0){if(typeof I!="number"||!Number.isFinite(I)||I<=0||I>V)throw new TypeError(`${d}.${C}: expected a sane positive number`);v[C]=I}}for(let C of["textColor","bg","borderColor"]){let V=a[C];if(V!==void 0){let I=E(V,`${d}.${C}`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(I))throw new TypeError(`${d}.${C}: expected a color`);v[C]=I}}let c=a.z;if(c!==void 0){if(typeof c!="number"||!Number.isInteger(c)||c<0||c>999)throw new TypeError(`${d}.z: expected an integer 0-999`);v.z=c}let w=a.margin;if(w!==void 0){if(typeof w!="number"||!Number.isFinite(w)||w<0||w>400)throw new TypeError(`${d}.margin: expected 0-400`);v.margin=w}for(let[C,V]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let I=a[C];if(I!==void 0){if(typeof I!="number"||!Number.isFinite(I)||I<0||I>V)throw new TypeError(`${d}.${C}: expected a sane number`);v[C]=I}}let h=a.opacity;if(h!==void 0){if(typeof h!="number"||!Number.isFinite(h)||h<0||h>100)throw new TypeError(`${d}.opacity: expected 0-100`);v.opacity=h}let R=a.fontFamily;if(R!==void 0){let C=E(R,`${d}.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(C))throw new TypeError(`${d}.fontFamily: expected a font family list`);v.fontFamily=C}return Object.keys(v).length?v:{}};for(let a of["tablet","mobile"]){let d=f[a];if(d===void 0)continue;let v=j(d,`slots.${o}[${i}].bp.${a}`),s=$(v,`slots.${o}[${i}].bp.${a}`),c=v.size;if(c!==void 0){let h=j(c,`slots.${o}[${i}].bp.${a}.size`),R={};for(let C of["w","h"]){let V=h[C];if(V!==void 0){if(typeof V!="number"||!Number.isFinite(V)||V<120||V>5e3)throw new TypeError(`slots.${o}[${i}].bp.${a}.size.${C}: expected 120-5000`);R[C]=V}}Object.keys(R).length&&(s.size=R)}let w=v.pos;if(w!==void 0){let h=j(w,`slots.${o}[${i}].bp.${a}.pos`),R=h.x,C=h.y,V=I=>typeof I=="number"&&Number.isFinite(I)&&Math.abs(I)<=4e3;if(!V(R)||!V(C))throw new TypeError(`slots.${o}[${i}].bp.${a}.pos: expected x/y within \xB14000`);s.pos={x:R,y:C}}Object.keys(s).length&&(g[a]=s)}Object.keys(g).length&&(T.bp=g)}let z=p.bind;if(z!==void 0){let f=j(z,`slots.${o}[${i}].bind`),g={};for(let[$,a]of Object.entries(f))g[E($,`slots.${o}[${i}].bind key`,{max:60})]=E(a,`slots.${o}[${i}].bind.${$}`,{max:60});Object.keys(g).length&&(T.bind=g)}return T}))}return n}function tt(e){try{let t=j(e,"page"),n=me(t,"title",{max:200}),o=he(t,"theme",{max:40});if(o!==void 0&&!Object.keys(Q).includes(o))throw new TypeError(`theme: "${o}" is not a known world`);let r=me(t,"layout",{max:20}),l=et.find(O=>O===r);if(!l)throw new TypeError(`layout: "${r}" is not a known layout (expected one of ${et.join(" | ")})`);let i=he(t,"description",{max:400}),p;if(t.palette!==void 0&&t.palette!==null){let O=j(t.palette,"palette");p={};for(let[m,P]of Object.entries(O)){if(typeof P!="string")throw new TypeError(`palette.${m}: expected a string, got ${typeof P}`);p[m]=P}}let y,A=t.collections;if(A!=null){let O=K(A,"collections"),m=new Set,P=O.map((W,k)=>{let M=j(W,`collections[${k}]`),z=E(M.name,`collections[${k}].name`,{max:60}),f=z.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(!f)throw new TypeError(`collections[${k}].name: expected a name with letters or digits`);if(m.has(f))throw new TypeError(`collections[${k}].name: "${z}" collides with another collection`);m.add(f);let g=K(M.fields??[],`collections[${k}].fields`).map((a,d)=>E(a,`collections[${k}].fields[${d}]`,{max:30}));if(g.length===0||g.length>12)throw new TypeError(`collections[${k}].fields: expected 1-12 fields`);let $=K(M.records??[],`collections[${k}].records`).slice(0,200).map((a,d)=>{let v=j(a,`collections[${k}].records[${d}]`),s={};for(let c of g){let w=v[c];s[c]=w===void 0?"":E(w,`collections[${k}].records[${d}].${c}`,{max:2e3})}return s});return{name:z,fields:g,records:$}});P.length&&(y=P)}let S,T=t.custom;if(T!=null){let O=j(T,"custom"),m={};for(let P of["head","body"]){let W=O[P];if(W!==void 0){let k=E(W,`custom.${P}`,{max:65536});k.trim()&&(m[P]=k)}}Object.keys(m).length&&(S=m)}let D,F=t.design;if(F!=null){let O=j(F,"design"),m={},P=new Set,W=k=>k.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(O.textStyles!==void 0){let k=K(O.textStyles,"design.textStyles");m.textStyles=k.map((M,z)=>{let f=j(M,`design.textStyles[${z}]`),g=E(f.name,`design.textStyles[${z}].name`,{max:60}),$=W(g);if(!$)throw new TypeError(`design.textStyles[${z}].name: expected a name with letters or digits`);if(P.has("ts:"+$))throw new TypeError(`design.textStyles[${z}].name: "${g}" collides with another token`);P.add("ts:"+$);let a={name:g};if(f.fontFamily!==void 0){let d=E(f.fontFamily,`design.textStyles[${z}].fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(d))throw new TypeError(`design.textStyles[${z}].fontFamily: expected a font family list`);a.fontFamily=d}for(let[d,v]of[["fontSize",200],["fontWeight",900]]){let s=f[d];if(s!==void 0){if(typeof s!="number"||!Number.isFinite(s)||s<=0||s>v)throw new TypeError(`design.textStyles[${z}].${d}: expected a sane positive number`);a[d]=s}}if(f.lineHeight!==void 0){let d=f.lineHeight;if(typeof d!="number"||!Number.isFinite(d)||d<.5||d>4)throw new TypeError(`design.textStyles[${z}].lineHeight: expected 0.5-4`);a.lineHeight=d}if(f.textColor!==void 0){let d=E(f.textColor,`design.textStyles[${z}].textColor`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$|^var\(--[a-z0-9-]+\)$/.test(d))throw new TypeError(`design.textStyles[${z}].textColor: expected a color, a role var, or a swatch var`);a.textColor=d}return a})}if(O.swatches!==void 0){let k=K(O.swatches,"design.swatches");m.swatches=k.map((M,z)=>{let f=j(M,`design.swatches[${z}]`),g=E(f.name,`design.swatches[${z}].name`,{max:60}),$=W(g);if(!$)throw new TypeError(`design.swatches[${z}].name: expected a name with letters or digits`);if(P.has("sw:"+$))throw new TypeError(`design.swatches[${z}].name: "${g}" collides with another token`);P.add("sw:"+$);let a=E(f.color,`design.swatches[${z}].color`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(a))throw new TypeError(`design.swatches[${z}].color: expected a literal color`);return{name:g,color:a}})}Object.keys(m).length&&(D=m)}return{title:n,theme:o,layout:l,slots:_t(t.slots),...i!==void 0?{description:i}:{},...p!==void 0?{palette:p}:{},...D!==void 0?{design:D}:{},...S!==void 0?{custom:S}:{},...y!==void 0?{collections:y}:{}}}catch(t){throw t instanceof Y?new TypeError(t.message):t}}var U=(e,t)=>({law:e,message:t});function qt(e){let t=[],n=e.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]??"";if(!n)return t;let o=n.match(/<header[\s>]/i);if(!o)return t;let r=n.slice(0,o.index??0);r=r.replace(/<style[^>]*>[\s\S]*?<\/style>/gi,"").replace(/<!--[\s\S]*?-->/g,""),r=r.replace(/<a class="skip-link"[\s\S]*?<\/a>/i,"");let l=r.replace(/<[^>]+>/g,"").trim();l.length>0&&t.push(U("header",`visible content precedes the header in the body: ${l.slice(0,60)}`));let i=n.slice(o.index??0).match(/<header[^>]*>/i)?.[0]??"";return/\sstyle="[^"]*(max-)?width\s*:/i.test(i)&&t.push(U("header","the header carries an inline width constraint \u2014 its width is grammar, not style")),t}function Ut(e){let t=[],n=e.replace(/<script[\s\S]*?<\/script>/gi,"");return/<h1[\s>]/i.test(n)||t.push(U("document-king","no h1 in the static markup \u2014 the name of the page is injected by script")),/<a\s[^>]*href="#[^"]+"/i.test(n)||t.push(U("document-king","no in-page link in the static markup \u2014 navigation depends on script")),(n.match(/<p[\s>]/gi)??[]).length===0&&t.push(U("document-king","no prose in the static markup \u2014 the meaning is borrowed from script")),t}function Gt(e){let t=(e.match(/<h1[\s>]/gi)??[]).length;return t===1?[]:[U("single-h1",`a page announces itself once; found ${t}`)]}function Jt(e,t){let n=[],r=(t??[...e.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(i=>i[1]??"").join(`
`)).replace(/@layer\s+[a-z0-9-]+\s*\{/gi,""),l=[...e.matchAll(/data-component="([a-z0-9-]+)"/gi)].map(i=>i[1]??"");for(let i of new Set(l)){let p=new RegExp(`<[^>]*data-component="${i}"[^>]*>`,"i"),y=e.match(p)?.[0]??"",A=y.match(/\bid="([^"]+)"/i)?.[1]??"",S=(y.match(/\bclass="([^"]+)"/i)?.[1]??"").split(/\s+/).filter(Boolean);if(!/container-type\s*:\s*inline-size/.test(r)){n.push(U("container",`component "${i}" has no container-type: inline-size anywhere in the stylesheet`));continue}[...r.matchAll(/([^{}]+)\{[^}]*container-type[^}]*\}/g)].some(F=>{let O=F[1]??"";return O.includes(`data-component="${i}"`)||A&&O.includes(`#${A}`)||S.some(m=>O.includes(`.${m}`))})||n.push(U("container",`component "${i}" is not covered by a container-type rule`))}return n}var Yt=["https://wa.me/","https://www.instagram.com/","https://instagram.com/"];function Kt(e){let t=[];for(let n of e.matchAll(/\b(?:src|href)="(https?:\/\/[^"]+)"/gi)){let o=n[1]??"",r=Math.max(e.lastIndexOf("<a ",n.index??0),e.lastIndexOf("<a	",n.index??0)),l=e.indexOf(">",n.index??0);r!==-1&&l!==-1&&e.slice(r,l).startsWith("<a ")||Yt.some(p=>o.startsWith(p))||t.push(U("offline",`external subresource: ${o.slice(0,80)}`))}return t}function Xt(e,t,n){try{let o=t(e);return n(e,o)===e?[]:[U("byte","apply(extract(html)) drifted from html \u2014 the incision is not surgical")]}catch(o){return[U("byte",`the round trip threw: ${String(o).slice(0,90)}`)]}}var ge={header:{statute:{id:"header",name:"The Header Stands Full Width",statement:"The header, if present, stands at the top of the body and takes the full width of the screen; its height is free, its width is grammar.",severity:"reject"},validate:e=>qt(e),checks:2},"document-king":{statute:{id:"document-king",name:"The Document Stays King",statement:"No script is ever required for a page to render its meaning; the static markup carries the name, the voice, the way in.",severity:"reject"},validate:e=>Ut(e),checks:3},byte:{statute:{id:"byte",name:"The Byte Law",statement:"An edit that changes nothing writes nothing, and every edit proves its own incision: apply(extract(html)) is html, byte for byte.",severity:"reject"},validate:(e,t)=>Xt(e,t.byte.extract,t.byte.apply),checks:1,when:e=>!!e.byte},"single-h1":{statute:{id:"single-h1",name:"One Announcement",statement:"A page announces itself exactly once \u2014 one h1, no more, no fewer.",severity:"reject"},validate:e=>Gt(e),checks:1},container:{statute:{id:"container",name:"Every Component Is a Container",statement:"Every declared component declares container-type: inline-size \u2014 the pot before the weather.",severity:"reject"},validate:(e,t)=>Jt(e,t.css),checks:1},offline:{statute:{id:"offline",name:"The Offline Law",statement:"No external subresources; a page's meaning survives an airplane. WhatsApp and Instagram profile links are channels, not subresources.",severity:"reject"},validate:e=>Kt(e),checks:2},"laws-over-taste":{statute:{id:"laws-over-taste",name:"Laws Override Taste",statement:"The laws reject; taste merely colors. Everything not forbidden is allowed, and the forbidden is small, argued, and tested.",severity:"reject"},validate:()=>[],checks:0}},Zt=Object.values(ge).map(e=>e.statute),Cr=Object.values(ge).map(e=>({id:e.statute.id,name:e.statute.name,statement:e.statute.statement}));function nt(e,t={}){let n=[],o=0;for(let r of Zt){let l=ge[r.id];l.when&&!l.when(t)||(o+=l.checks,n.push(...l.validate(e,t)))}return{ok:n.length===0,violations:n,checks:o}}function rt(e){let t;try{t=tt(e)}catch(r){if(r instanceof TypeError)return{ok:!1,error:r.message};throw r}let n=Qe(t,Ye),o=nt(n);return{ok:o.ok,html:n,violations:o.violations,checks:o.checks}}var Br=Object.fromEntries(Object.entries(Q).map(([e,t])=>[e,t.label]));window.StudioEngine={composeHandler:rt};})();
