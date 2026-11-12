(()=>{var c=class extends Error{};var Q=t=>t.replaceAll("&#x27;","'").replaceAll("&#39;","'").replaceAll("&quot;",'"').replaceAll("&amp;","&"),W=t=>t.replaceAll("&","&amp;").replaceAll("'","&#x27;").replaceAll('"',"&quot;"),ae=t=>t.replace(/\[([^\]]+)\]\((https?:[^\s)'"<>]+)\)/g,'<a href="$2" rel="noopener">$1</a>'),se=t=>t.replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g,"[$2]($1)");function Z(t,e,n){throw new c(`component "${t}" drifted in ${e}: ${n}`)}function ve(t,e,n,r){let a=t.match(new RegExp(e.source,e.flags.replace("g","")));return a||Z(n,r,"region not found"),a[0]}var qe=["site","stack"],Me=/<header class="site[^"]*">[\s\S]*?<\/header>/,Qt=/<span class="brand-mark">([^<]*)<\/span>/,Zt=/<span><strong>([\s\S]*?)<\/strong><br>/,en=/<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">([^<]*)<\/small>/,tn=/<a class="brand" href="([^"]*)">/,nn=/<nav class="site-nav" aria-label="([^"]*)">/,rn=/<a href="([^"]*)">([^<]*)<\/a>/g;function Ve(t,e){return ve(t,Me,"navbar",e)}function an(t,e){let n=Me.test(t)&&t.match(/^<header/)?.index===0?t:Ve(t,e),r=(h,R)=>{let O=n.match(h);return(!O||O[1]===void 0)&&Z("navbar",e,`field "${R}" not found`),O[1]},a=n.match(nn);a||Z("navbar",e,'field "nav" not found');let i=a.index+a[0].length,s=n.indexOf("</nav>",i);s<0&&Z("navbar",e,'field "nav" not closed');let m=[...n.slice(i,s).matchAll(rn)].map(h=>({href:Q(h[1]),label:Q(h[2])}));return m.length||Z("navbar",e,"nav has no links"),{brandHref:Q(r(tn,"brand href")),mark:Q(r(Qt,"mark")),name:Q(r(Zt,"name")),craftUpper:Q(r(en,"craft")),navLabel:Q(a[1]),links:m}}function sn(t){let e=t.links.map(n=>`<a href="${W(n.href)}">${W(n.label)}</a>`).join("");return`<header class="site">
  <a class="brand" href="${W(t.brandHref)}"><span class="brand-mark">${W(t.mark)}</span>
    <span><strong>${W(t.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${W(t.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${W(t.navLabel)}">
    ${e}
  </nav>
</header>`}function on(t){let e=t.links.map(r=>`<a href="${W(r.href)}">${W(r.label)}</a>`).join("");return`<header class="site stack">
  <style>header.site.stack{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}header.site.stack .site-nav{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}</style>
  <a class="brand" href="${W(t.brandHref)}"><span class="brand-mark">${W(t.mark)}</span>
    <span><strong>${W(t.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${W(t.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${W(t.navLabel)}">
    ${e}
  </nav>
</header>`}function We(t,e="site"){return e==="site"?sn(t):e==="stack"?on(t):Z("navbar","(render)",`unknown variant "${e}" (known: ${qe.join(", ")})`)}var _e={kind:"navbar",variants:qe,tokens:["--soft"],extract:an,render:We,apply(t,e,n,r="site"){let a=Ve(t,n),i=We(e,r);return a===i?t:t.replace(a,()=>i)}};var ln=(t,e)=>`<style>[data-component="${t}"]{container-type:inline-size;display:block}</style>
<div data-component="${t}">
${e}
</div>`,$e=(t,e,n,r,a,i,s)=>({kind:t,name:e,category:n,variants:r,propSpecs:a,defaults:i,render:(m,h)=>ln(t,s.render(m,h)),extract:(m,h)=>s.extract(m,h??"catalog")});var cn=`<style>
[data-component="navbar"]{border-bottom:1px solid var(--line,rgba(0,0,0,.15));padding:14px 20px;display:flex;align-items:baseline;gap:14px}
[data-component="navbar"] .brand{text-decoration:none;font-family:var(--display,Georgia,serif);font-size:1.05rem}
[data-component="navbar"] .brand strong{font-weight:650}
[data-component="navbar"] nav{margin-inline-start:auto;display:flex;gap:10px}
[data-component="navbar"] nav a{text-decoration:none;font-family:var(--label,system-ui,sans-serif);font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;color:var(--soft,rgba(0,0,0,.6))}
[data-component="navbar"] nav a:hover{color:var(--accent,currentColor)}
</style>`,Ue=(()=>{let t=$e("navbar","Navigation","Headers",["site","stack"],[{name:"name",tier:"recommended",type:"text",label:"Business name",description:"The business name the header opens every page with."},{name:"links",tier:"recommended",type:"list",label:"Nav items",item:{name:"link",tier:"recommended",type:"text",label:"Link",description:"One menu entry \u2014 the label shown in the nav and the anchor it opens."},description:"The menu across the top, in order \u2014 each entry's label and the section it scrolls to."},{name:"craftUpper",tier:"advanced",type:"text",label:"Craft line (small caps)",description:"The small-caps craft line beside the name \u2014 the trade, in capitals."}],()=>({brandHref:"#top",mark:"YM",name:"Your Business Name",craftUpper:"YOUR CRAFT LINE",navLabel:"Site",links:[{label:"Story",href:"#story"}]}),_e),e=t.render;return t.render=(n,r)=>cn+e(n,r),t})();var ye=["atelier","centered","split","editorial","ledger"],dn={atelier:"section.hero.atelier{display:flex;flex-direction:column;gap:30px;max-width:760px}",centered:"section.hero.centered{display:flex;flex-direction:column;align-items:center;text-align:center}",split:"section.hero.split{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}",editorial:"section.hero.editorial{display:grid;gap:34px}",ledger:"section.hero.ledger{display:grid;gap:26px;border-left:3px solid var(--accent);padding-left:26px}"},pn=/<section class="hero[^"]*">[\s\S]*?<\/section>/,un=/<p class="kicker">([\s\S]*?)<\/p>/,fn=/<h1>([\s\S]*?)<\/h1>/,mn=/<p class="lede">([\s\S]*?)<\/p>/,hn=/<div class="facts mono">\s*<span>([\s\S]*?)<\/span>/,gn=/<a class="(btn[^"]*)" href="([^"]*)">([^<]*)<\/a>/g;function Ge(t,e){return ve(t,pn,"hero",e)}function Je(t,e){let n=/<section class="hero/.test(t)&&/^<section class="hero/.test(t.trim())?t:Ge(t,e),r=n.match(/<section class="(hero[^"]*)"/)?.[1];r||Z("hero",e,"section class not found");let a=r.split(/\s+/);(a[0]!=="hero"||a.length!==2)&&Z("hero",e,`class "${r}" is not "hero <variant>"`);let i=ye.find(h=>h===a[1]);i||Z("hero",e,`unknown variant "${a[1]}"`);let s=(h,R)=>{let O=n.match(h);return(!O||O[1]===void 0)&&Z("hero",e,`field "${R}" not found`),O[1]},m=[...n.matchAll(gn)].map(h=>({cls:Q(h[1]),href:h[2],label:Q(h[3])}));return m.length||Z("hero",e,"no actions found"),{variant:i,veil:n.includes('class="hero-veil"'),kicker:Q(s(un,"kicker")),headline:Q(s(fn,"headline")),lede:Q(se(s(mn,"lede"))),credentials:Q(s(hn,"credentials")),actions:m}}function Ye(t){let e=t.actions.map(r=>`      <a class="${W(r.cls)}" href="${r.href}">${W(r.label)}</a>`).join(`
`),n=t.veil?`      <div class="hero-veil" aria-hidden="true"></div>
`:"";return`<section class="hero ${t.variant}">
`+n+`    <p class="kicker">${W(t.kicker)}</p>
    <h1>${W(t.headline)}</h1>
    <p class="lede">${ae(W(t.lede))}</p>
    <div class="facts mono">
      <span>${W(t.credentials)}</span>
    </div>
    <div class="actions">
${e}
    </div>
  </section>`}function Ke(t){let e=`<style>${dn[t.variant]}</style>`;return Ye(t).replace(`<section class="hero ${t.variant}">
`,`<section class="hero ${t.variant}">
      ${e}
`)}function bn(t,e){return Je(t,e).variant}function yn(t,e,n,r){let a=r??e.variant;ye.includes(a)||Z("hero",n,`unknown variant "${a}" (known: ${ye.join(", ")})`);let i=Ge(t,n);if(bn(i,n)===a)return t;let s=Ke({...e,variant:a});return i===s?t:t.replace(i,()=>s)}var Xe={kind:"hero",variants:ye,tokens:["--accent","--soft"],extract:Je,render:(t,e)=>{let n=e??t.variant;return ye.includes(n)||Z("hero","(render)",`unknown variant "${e}"`),Ke({...t,variant:n})},apply:(t,e,n,r)=>yn(t,e,n,r),renderShipped:Ye};var xn={arch:'<svg viewBox="0 0 400 500" style="right:4%;top:12%;width:min(38%,340px);opacity:.9" aria-hidden="true"><path d="M200 40 C 90 40 40 140 40 250 L 40 460 L 360 460 L 360 250 C 360 140 310 40 200 40 Z" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".55"/><path d="M200 80 C 120 80 80 160 80 255 L 80 460" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".35"/><circle cx="200" cy="190" r="52" fill="var(--accent)" opacity=".12"/><circle cx="200" cy="190" r="26" fill="var(--accent)" opacity=".2"/></svg>',sun:'<svg viewBox="0 0 300 300" style="right:6%;top:8%;width:min(30%,260px)" aria-hidden="true"><circle cx="150" cy="150" r="70" fill="var(--accent)" opacity=".14"/><circle cx="150" cy="150" r="46" fill="var(--accent)" opacity=".2"/><line x1="150" y1="14" x2="150" y2="46" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="150" y1="254" x2="150" y2="286" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="14" y1="150" x2="46" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="254" y1="150" x2="286" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="54" y1="54" x2="77" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="223" y1="223" x2="246" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="246" y1="54" x2="223" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="77" y1="223" x2="54" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/></svg>',waves:'<svg viewBox="0 0 600 240" style="left:0;bottom:0;width:100%;opacity:.5" aria-hidden="true" preserveAspectRatio="none"><path d="M0 160 C 100 100 200 220 300 160 C 400 100 500 220 600 160 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".08"/><path d="M0 190 C 100 130 200 250 300 190 C 400 130 500 250 600 190 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".12"/><path d="M0 120 C 100 60 200 180 300 120 C 400 60 500 180 600 120" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".3"/></svg>',grid:'<svg viewBox="0 0 400 400" style="right:4%;top:10%;width:min(32%,300px);opacity:.5" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="70" y1="0" x2="70" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="140" y1="0" x2="140" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="210" y1="0" x2="210" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="280" y1="0" x2="280" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="350" y1="0" x2="350" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="70" x2="400" y2="70" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="140" x2="400" y2="140" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="210" x2="400" y2="210" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="280" x2="400" y2="280" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="350" x2="400" y2="350" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><circle cx="210" cy="210" r="90" fill="none" stroke="var(--accent)" stroke-width="1.4" opacity=".5"/><circle cx="210" cy="210" r="60" fill="var(--accent)" opacity=".08"/></svg>'},wn={atelier:"arch",centered:"sun",split:"grid",editorial:"waves",ledger:"grid"},Qe=(()=>{let t=$e("hero","Hero Section","Sections",["atelier","centered","split","editorial","ledger"],[{name:"headline",tier:"recommended",type:"text",label:"Headline",description:"The page's opening line \u2014 the largest words on the site, set as the h1."},{name:"actions",tier:"recommended",type:"list",label:"Buttons",item:{name:"action",tier:"recommended",type:"text",label:"Button",description:"One call-to-action - the label on the button and where it points."},description:"The hero call-to-action buttons, in order."},{name:"lede",tier:"recommended",type:"longtext",label:"Lede",description:"The sentence under the headline \u2014 what you do, in one breath."},{name:"variant",tier:"recommended",type:"enum",label:"Chrome",options:["atelier","centered","split","editorial","ledger"],description:"Which chrome dresses the hero \u2014 the layout and ornament the headline sits in."},{name:"veil",tier:"advanced",type:"enum",label:"Veil",options:["on","off"],description:"A soft accent glow layered behind the headline \u2014 'off' keeps the background plain."}],()=>({variant:"atelier",veil:!1,kicker:"THE MAKING",headline:"Rooms that hold lives.",lede:"Measured, made, handed over.",credentials:"SINCE 2012",actions:[{cls:"btn primary",href:"#contact",label:"Begin with a plan"}]}),Xe),e=t.render;return t.render=(n,r)=>{let a=e(n,r),i=r??n.variant??"atelier",s=xn[wn[i]??"arch"]??"";return a.replace(/(<section class="hero [^"]*">)/,`$1
      <div class="hero-art">${s}</div>`)},t})();var ne={xs:480,sm:768,md:1024,lg:1280,xl:1536};var o=t=>t.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),u=t=>t.split("&quot;").join('"').split("&lt;").join("<").split("&gt;").join(">").split("&amp;").join("&"),Ze=t=>String(t).replace(/\B(?=(\d{3})+(?!\d))/g,","),I=(t,e)=>`<style>
@layer nn-${t} {
  .nn-${t} {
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
    @media (max-width: ${ne.xs}px) { & { padding-inline: 2px; } }
  }
}
@layer nn-${t} {
${e}
}
</style>
<section class="nn-${t}" data-component="${t}">`,v=t=>"</section>";var kn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title, shown with the chapter marker."},{name:"stats",tier:"recommended",type:"enum",label:"Stat rows",options:["two","three"],description:"How many rows the strip carries \u2014 two for a quiet practice, three when the numbers earn the space."},{name:"numeralScale",tier:"advanced",type:"range",label:"Numeral size (rem)",range:[1.6,3.4],step:.1,unit:"rem",description:"How large the stat numerals render, in rem."}],et={kind:"proof",name:"Stats",category:"Sections",variants:["rows"],propSpecs:kn,defaults:()=>({heading:"The practice",stats:[{value:"8,145",label:"people follow the work"},{value:"73",label:"reels published"}]}),render:(t,e)=>{if(e!==void 0&&e!=="rows")throw new c(`citizen "proof": unknown variant "${e}" (known: "rows")`);let n=t,r=(n.stats??[]).map(a=>`    <p class="proof-row"><strong>${o(a.value)}</strong><span>${o(a.label)}</span></p>`).join(`
`);return I("proof",`.nn-proof {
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
  @media (max-width: ${ne.xs}px) { & .proof-row { gap: 10px; } }
}`)+`
  <h2 class="band-title">${o(n.heading)}</h2>
${r}
${v("proof")}`},extract:t=>{if(!t.includes('<h2 class="band-title">'))throw new c(`citizen "proof" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let e=u(t.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...t.matchAll(/<p class="proof-row"><strong>([^<]*)<\/strong><span>([^<]*)<\/span><\/p>/g)].map(r=>({value:u(r[1]??""),label:u(r[2]??"")}));return{heading:e,stats:n}}};var vn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The section's title, drawn above the chapters with the marker beneath it."},{name:"chapters",tier:"recommended",type:"longtext",label:"Chapters",description:"The chapter bodies \u2014 each heading in small caps, its lines of prose beneath."},{name:"chapterMarker",tier:"advanced",type:"enum",label:"Chapter marker",options:["tick","none"],description:"The short accent tick under the title \u2014 'none' hides it for a quieter section."}],tt={kind:"story",name:"Text Section",category:"Sections",variants:["chapters"],propSpecs:vn,defaults:()=>({heading:"How we work",chapters:[{heading:"The making",lines:["A measured survey first.","Nothing is bought before the plan is agreed on paper."]}]}),render:(t,e)=>{if(e!==void 0&&e!=="chapters")throw new c(`citizen "story": unknown variant "${e}" (known: "chapters")`);let n=t,r=n.chapterMarker==="none"?"display:none":'content:"";height:1px;flex:0 0 44px;background:var(--accent-soft,rgba(0,0,0,.15))',a=(n.chapters??[]).map(i=>`    <h3>${o(i.heading)}</h3>
${(i.lines??[]).map(s=>`    <p>${ae(o(s))}</p>`).join(`
`)}`).join(`
`);return I("story",`.nn-story {
  & .band-title {
    &::after { ${r} }
    /* a real :has: a chapter heading directly after the title tightens the gap */
    &:has(+ h3) { margin-block-end: 12px; }
  }
  & h3 { font-family: var(--label, system-ui, sans-serif); font-size: .78rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); margin: 26px 0 8px; }
  & h3:first-of-type { margin-top: 0; }
  & p { margin: 0 0 14px; line-height: 1.72; }
}`)+`
  <h2 class="band-title">${o(n.heading)}</h2>
${a}
${v("story")}`},extract:t=>{if(!t.includes('<h2 class="band-title">'))throw new c(`citizen "story" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let e=u(t.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...t.matchAll(/<h3>([^<]*)<\/h3>\n((?: {4}<p>[\s\S]*?<\/p>\n?)+)/g)].map(r=>({heading:u(r[1]??""),lines:[...(r[2]??"").matchAll(/<p>([\s\S]*?)<\/p>/g)].map(a=>u(se(a[1]??"")))}));return{heading:e,chapters:n}}};var $n=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The promise line above the ledger \u2014 what the practice takes on."},{name:"items",tier:"recommended",type:"longtext",label:"Ledger entries",description:"Each entry is a name over a line: the service in small caps, its one-sentence description below."},{name:"accentEdge",tier:"advanced",type:"enum",label:"Entry edge",options:["bottom","left"],law:"laws-over-taste",description:"Where the accent rule sits \u2014 a hairline under each entry, or a bar down the name's left edge."}],nt={kind:"ledger",name:"Services List",category:"Sections",variants:["ledger"],propSpecs:$n,defaults:()=>({heading:"What we take on",items:[{name:"Full homes",line:"Concept to handover, one accountable team."}]}),render:(t,e)=>{if(e!==void 0&&e!=="ledger")throw new c(`citizen "ledger": unknown variant "${e}" (known: "ledger")`);let n=t,r=n.accentEdge==="left"?".nn-ledger dt{border-inline-start:3px solid var(--accent,currentColor);padding-inline-start:10px}":".nn-ledger dd{border-bottom:1px solid var(--line,rgba(0,0,0,.12));padding-bottom:16px}",a=(n.items??[]).map(i=>`      <dt>${o(i.name)}</dt>
      <dd>${o(i.line)}</dd>`).join(`
`);return I("ledger",`.nn-ledger {
  margin: 22px 0 0;
  display: grid;
  & dt { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); padding-top: 16px; transition: color .2s; }
  & dd { margin: 6px 0 0; }
  /* a real :has: hovering an entry returns its name to full ink */
  &:has(dd:hover) dt { color: var(--ink, currentColor); }
  ${r}
}`)+`
  <h2 class="band-title">${o(n.heading)}</h2>
    <dl class="ledger nn-ledger">
${a}
    </dl>
${v("ledger")}`},extract:t=>{if(!t.includes('<h2 class="band-title">'))throw new c(`citizen "ledger" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let e=u(t.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...t.matchAll(/<dt>([^<]*)<\/dt>\n {6}<dd>([^<]*)<\/dd>/g)].map(r=>({name:u(r[1]??""),line:u(r[2]??"")}));return{heading:e,items:n}}};var Sn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The line above the questions \u2014 usually 'Questions', or 'Before you book'."},{name:"items",tier:"recommended",type:"longtext",label:"Questions & answers",description:"Each entry is a question over its answer; the answer stays hidden until the question is opened."}],rt={kind:"faq",name:"FAQ",category:"Sections",variants:["accordion"],propSpecs:Sn,defaults:()=>({heading:"Questions",items:[{q:"What happens in the first session?",a:"We talk \u2014 you set the pace, and nothing is decided for you."},{q:"Is everything confidential?",a:"Yes. What you say stays in the room, within the limits we agree on day one."}]}),render:(t,e)=>{if(e!==void 0&&e!=="accordion")throw new c(`citizen "faq": unknown variant "${e}" (known: "accordion")`);let n=t,r=(n.items??[]).map(a=>`      <details class="faq-item">
        <summary>${o(a.q)}</summary>
        <p>${o(a.a)}</p>
      </details>`).join(`
`);return I("faq",`.faq-box {
  margin: 22px 0 0;
  max-width: 66ch;
  & .faq-item { border-bottom: 1px solid var(--line, rgba(0,0,0,.12)); }
  & summary { cursor: pointer; list-style: none; padding: 16px 28px 16px 0; position: relative; font-family: var(--display, Georgia, serif); font-size: 1.05rem; }
  & summary::-webkit-details-marker { display: none; }
  & summary::after { content: "+"; position: absolute; right: 2px; top: 13px; color: var(--accent, currentColor); font-size: 1.2rem; line-height: 1; }
  & details[open] summary::after { content: "\\2212"; }
  & .faq-item p { margin: 0 0 18px; }
}`)+`
  <h2 class="band-title">${o(n.heading)}</h2>
    <div class="faq-box">
${r}
    </div>
${v("faq")}`},extract:t=>{if(!t.includes('<h2 class="band-title">'))throw new c(`citizen "faq" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let e=u(t.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...t.matchAll(/<details class="faq-item">\s*<summary>([^<]*)<\/summary>\s*<p>([^<]*)<\/p>\s*<\/details>/g)].map(r=>({q:u(r[1]??""),a:u(r[2]??"")}));return{heading:e,items:n}}};var zn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The line above the quotes \u2014 usually 'In their words'."},{name:"items",tier:"recommended",type:"longtext",label:"Quotes",description:"Each entry is a quote, the name of the person who said it, and a short line about them."}],it={kind:"testimonials",name:"Testimonials",category:"Sections",variants:["quotes"],propSpecs:zn,defaults:()=>({heading:"In their words",items:[{quote:"I came in exhausted and left with a plan I could actually keep.",name:"A. Sharma",role:"twelve weeks in"},{quote:"The first session made more sense than a year of reading on my own.",name:"R. Iyer",role:"parent"}]}),render:(t,e)=>{if(e!==void 0&&e!=="quotes")throw new c(`citizen "testimonials": unknown variant "${e}" (known: "quotes")`);let n=t,r=(n.items??[]).map(a=>`      <figure class="testi">
        <blockquote>${o(a.quote)}</blockquote>
        <figcaption><span class="testi-name">${o(a.name)}</span><span class="testi-role">${o(a.role)}</span></figcaption>
      </figure>`).join(`
`);return I("testimonials",`.testi-grid {
  margin: 22px 0 0;
  display: grid;
  gap: 22px;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  & .testi { margin: 0; border-top: 1px solid var(--line, rgba(0,0,0,.12)); padding-top: 16px; }
  & blockquote { margin: 0; font-family: var(--display, Georgia, serif); font-size: 1.12rem; line-height: 1.5; }
  & blockquote::before { content: "\\201C"; color: var(--accent, currentColor); margin-right: 1px; }
  & blockquote::after { content: "\\201D"; color: var(--accent, currentColor); }
  & figcaption { margin-top: 12px; display: flex; gap: 8px; align-items: baseline; font-family: var(--label, system-ui, sans-serif); font-size: 11px; letter-spacing: .1em; text-transform: uppercase; }
  & .testi-name { color: var(--ink, inherit); }
  & .testi-role { color: var(--soft, rgba(0,0,0,.55)); }
}`)+`
  <h2 class="band-title">${o(n.heading)}</h2>
    <div class="testi-grid">
${r}
    </div>
${v("testimonials")}`},extract:t=>{if(!t.includes('<h2 class="band-title">'))throw new c(`citizen "testimonials" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let e=u(t.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...t.matchAll(/<figure class="testi">\s*<blockquote>(.*?)<\/blockquote>\s*<figcaption><span class="testi-name">([^<]*)<\/span><span class="testi-role">([^<]*)<\/span><\/figcaption>\s*<\/figure>/g)].map(r=>({quote:u(Tn(r[1]??"")),name:u(r[2]??""),role:u(r[3]??"")}));return{heading:e,items:n}}};function Tn(t){return t.replace(/^\u201C/,"").replace(/\u201D$/,"")}var Cn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The line above the tiers \u2014 usually 'Fees' or 'Ways to work together'."},{name:"items",tier:"recommended",type:"longtext",label:"Tiers",description:"Each tier is a name, a price, a period, and the features listed under it, one per line."}],at={kind:"pricing",name:"Pricing",category:"Sections",variants:["tiers"],propSpecs:Cn,defaults:()=>({heading:"Ways to work together",items:[{name:"Single session",price:"\u20B92,500",period:"50 minutes",features:["One focused hour","A written summary","A next step you can start"]},{name:"Six sessions",price:"\u20B913,500",period:"six weeks",features:["Weekly, same time","Between-session notes","A plan reviewed at the end"]}]}),render:(t,e)=>{if(e!==void 0&&e!=="tiers")throw new c(`citizen "pricing": unknown variant "${e}" (known: "tiers")`);let n=t,r=(n.items??[]).map(a=>`      <article class="tier">
        <h3>${o(a.name)}</h3>
        <p class="tier-price">${o(a.price)}<span class="tier-period">${o(a.period)}</span></p>
        <ul class="tier-feats">${(a.features??[]).map(i=>`<li>${o(i)}</li>`).join("")}</ul>
      </article>`).join(`
`);return I("pricing",`.tier-grid {
  margin: 22px 0 0;
  display: grid;
  gap: 18px;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  & .tier { border: 1px solid var(--line, rgba(0,0,0,.12)); border-radius: 8px; padding: 20px 18px; }
  & h3 { margin: 0; font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .18em; text-transform: uppercase; color: var(--accent, inherit); }
  & .tier-price { margin: 10px 0 14px; font-family: var(--display, Georgia, serif); font-size: 1.6rem; line-height: 1.1; }
  & .tier-period { display: block; margin-top: 2px; font-family: var(--label, system-ui, sans-serif); font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); }
  & .tier-feats { margin: 0; padding: 0; list-style: none; }
  & .tier-feats li { padding: 7px 0; border-top: 1px solid var(--line, rgba(0,0,0,.1)); }
}`)+`
  <h2 class="band-title">${o(n.heading)}</h2>
    <div class="tier-grid">
${r}
    </div>
${v("pricing")}`},extract:t=>{if(!t.includes('<h2 class="band-title">'))throw new c(`citizen "pricing" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let e=u(t.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...t.matchAll(/<article class="tier">\s*<h3>([^<]*)<\/h3>\s*<p class="tier-price">([^<]*)<span class="tier-period">([^<]*)<\/span><\/p>\s*<ul class="tier-feats">([\s\S]*?)<\/ul>\s*<\/article>/g)].map(r=>({name:u(r[1]??""),price:u(r[2]??""),period:u(r[3]??""),features:[...(r[4]??"").matchAll(/<li>([^<]*)<\/li>/g)].map(a=>u(a[1]??""))}));return{heading:e,items:n}}};var En=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The line above the cards \u2014 usually 'What I help with'."},{name:"items",tier:"recommended",type:"longtext",label:"Cards",description:"Each card is a short kicker, a title, and one line describing the service."}],st={kind:"cards",name:"Service Cards",category:"Sections",variants:["grid"],propSpecs:En,defaults:()=>({heading:"What I help with",items:[{kicker:"01",title:"Anxiety & stress",line:"Tools you can use the same week, not someday."},{kicker:"02",title:"Relationships",line:"Understanding the pattern before changing it."},{kicker:"03",title:"Burnout",line:"Rebuilding a week that does not run you down."}]}),render:(t,e)=>{if(e!==void 0&&e!=="grid")throw new c(`citizen "cards": unknown variant "${e}" (known: "grid")`);let n=t,r=(n.items??[]).map(a=>`      <article class="card">
        <span class="card-kicker">${o(a.kicker)}</span>
        <h3>${o(a.title)}</h3>
        <p>${o(a.line)}</p>
      </article>`).join(`
`);return I("cards",`.card-grid {
  margin: 22px 0 0;
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  & .card { border-top: 2px solid var(--accent, currentColor); padding-top: 14px; }
  & .card-kicker { font-family: var(--label, system-ui, sans-serif); font-size: 11px; letter-spacing: .16em; color: var(--soft, rgba(0,0,0,.55)); }
  & h3 { margin: 8px 0 6px; font-family: var(--display, Georgia, serif); font-size: 1.2rem; font-weight: 400; }
  & p { margin: 0; }
}`)+`
  <h2 class="band-title">${o(n.heading)}</h2>
    <div class="card-grid">
${r}
    </div>
${v("cards")}`},extract:t=>{if(!t.includes('<h2 class="band-title">'))throw new c(`citizen "cards" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let e=u(t.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...t.matchAll(/<article class="card">\s*<span class="card-kicker">([^<]*)<\/span>\s*<h3>([^<]*)<\/h3>\s*<p>([^<]*)<\/p>\s*<\/article>/g)].map(r=>({kicker:u(r[1]??""),title:u(r[2]??""),line:u(r[3]??"")}));return{heading:e,items:n}}};var Rn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The line the band leads with \u2014 a short, direct invitation."},{name:"note",tier:"recommended",type:"text",label:"Supporting line",description:"One sentence under the title \u2014 the reassurance that lowers the ask."},{name:"cta",tier:"recommended",type:"text",label:"Button label",description:"The words on the button \u2014 an action, not a noun."},{name:"href",tier:"advanced",type:"url",label:"Button link",description:"Where the button goes \u2014 usually the contact section's anchor."}],ot={kind:"cta",name:"Call to Action",category:"Sections",variants:["banner"],propSpecs:Rn,defaults:()=>({heading:"The first step is a conversation.",note:"No commitment, no cost \u2014 just a few minutes to see if this is right for you.",cta:"Start with a call",href:"#contact"}),render:(t,e)=>{if(e!==void 0&&e!=="banner")throw new c(`citizen "cta": unknown variant "${e}" (known: "banner")`);let n=t;return I("cta",`.cta-box {
  margin: 22px 0 0;
  border-top: 1px solid var(--line, rgba(0,0,0,.12));
  border-bottom: 1px solid var(--line, rgba(0,0,0,.12));
  padding: 34px 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
  align-items: flex-start;
  & .cta-note { margin: 0; max-width: 52ch; }
}`)+`
  <h2 class="band-title">${o(n.heading)}</h2>
    <div class="cta-box">
      <p class="cta-note">${o(n.note)}</p>
      <a class="btn primary" href="${o(n.href||"#contact")}">${o(n.cta)}</a>
    </div>
${v("cta")}`},extract:t=>{if(!t.includes('<h2 class="band-title">'))throw new c(`citizen "cta" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let e=u(t.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=u(t.match(/<p class="cta-note">([^<]*)<\/p>/)?.[1]??""),r=t.match(/<a class="btn primary" href="([^"]*)"/)?.[1]??"",a=u(t.match(/<a class="btn primary" href="[^"]*">([^<]*)<\/a>/)?.[1]??"");return{heading:e,note:n,cta:a,href:u(r)}}};var Re=["grid","masonry","carousel"],An=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The gallery's title, set above the reel grid."},{name:"reels",tier:"recommended",type:"longtext",label:"Reel paths",description:"Reel paths from your media folder, one per line \u2014 each video shows 4:5 inside the grid."},{name:"quotes",tier:"recommended",type:"longtext",label:"Quotes",description:"Captions worth keeping \u2014 each shows its text, the like count, and the month posted."},{name:"columns",tier:"advanced",type:"number",label:"Grid columns",range:[1,3],description:"How many reels share a row \u2014 one stacked column up to three abreast; in the carousel, how many show per view."},{name:"autoplay",tier:"advanced",type:"enum",label:"Autoplay",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 the strip drifts a reel at a time until the visitor hovers or focuses it."},{name:"arrows",tier:"advanced",type:"enum",label:"Arrows",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 prev and next arrows ride the strip; without script it still scrolls by wheel or touch."}],lt="  & video { width: 100%; aspect-ratio: 4/5; object-fit: cover; display: block; border-radius: 4px; border: 1px solid var(--line, rgba(0,0,0,.12)); background: var(--card, transparent); }",ct="  & .reel-quote { margin: 22px 0 0; & blockquote { margin: 0 0 6px; font-style: italic; } & figcaption { font-family: var(--label, system-ui, sans-serif); font-size: 11.5px; letter-spacing: .12em; color: var(--soft, rgba(0,0,0,.55)); } }",dt={kind:"feed",name:"Gallery",category:"Media",variants:[...Re],propSpecs:An,defaults:()=>({heading:"From the feed",reels:[],quotes:[{text:"A caption worth reading, from the real feed.",likes:12,when:"Jul 2026"}],autoplay:"off",arrows:"off"}),render:(t,e)=>{let n=e??"grid";if(!Re.includes(n))throw new c(`citizen "feed": unknown layout "${e}" (known: ${Re.join(", ")})`);let r=t,a=Math.min(Math.max(r.columns??2,1),3),i=q=>String(q??"off")==="on",s=i(r.autoplay),m=i(r.arrows),h=(r.reels??[]).map((q,F)=>`        <figure class="reel">
          <video controls muted playsinline preload="metadata" aria-label="${o(r.reelLabels?.[F]||`Reel ${F+1}`)}">
            <source src="${o(q)}" type="video/mp4">
          </video>
        </figure>`).join(`
`),R=(r.quotes??[]).map(q=>`      <figure class="reel-quote">
        <blockquote><p>${o(q.text)}</p></blockquote>
        <figcaption>&#9825; ${Ze(q.likes)} &middot; ${o(q.when)}</figcaption>
      </figure>`).join(`
`),O=h?`  <div class="reel-grid">
${h}
  </div>
`:"",z="",Y="";if(n==="grid")z=`  & .reel-grid {
    --nn-feed-cols: ${a};
    display: grid;
    gap: 18px;
    grid-template-columns: repeat(var(--nn-feed-cols), 1fr);
    @container (max-width: 559px) { & { grid-template-columns: 1fr; } }
    @media (max-width: ${ne.xs}px) { & { gap: 12px; } }
  }
  & .reel { margin: 0; }`,Y=`  <h2 class="band-title">${o(r.heading)}</h2>
${O}${R}`;else if(n==="masonry")z=`  & .reel-grid {
    --nn-feed-cols: ${a};
    column-count: var(--nn-feed-cols);
    column-gap: 18px;
    @container (max-width: 559px) { & { column-count: 1; } }
  }
  & .reel { margin: 0 0 18px; break-inside: avoid; }`,Y=`  <h2 class="band-title">${o(r.heading)}</h2>
${O}${R}`;else{z=`  & .car { position: relative; }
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
${m?`  & .car-arrow {
    position: absolute; top: 50%; transform: translateY(-50%); z-index: 2;
    width: 34px; height: 34px; border-radius: 50%; cursor: pointer;
    background: var(--card, #fff); border: 1px solid var(--line, rgba(0,0,0,.12));
    color: var(--ink, inherit); font-size: 18px; line-height: 1;
    display: flex; align-items: center; justify-content: center;
  }
  & .car-prev { left: -12px; }
  & .car-next { right: -12px; }
`:""}  & .reel { margin: 0; }`;let F=m&&h?`  <button class="car-arrow car-prev" type="button" aria-label="Previous reels">\u2039</button>
  <button class="car-arrow car-next" type="button" aria-label="Next reels">\u203A</button>
`:"",N="";if(h&&(m||s)){let k=[];m&&k.push('document.addEventListener("click",function(e){var b=e.target.closest?e.target.closest(".nn-feed .car-arrow"):null;if(!b)return;var st=b.closest(".nn-feed").querySelector(".car-strip");var t=st?st.querySelector(".reel"):null;if(t)st.scrollBy({left:(b.classList.contains("car-prev")?-1:1)*(t.getBoundingClientRect().width+18),behavior:"smooth"});});'),s&&k.push('setInterval(function(){if(s.matches(":hover")||s.matches(":focus-within"))return;var t=s.querySelector(".reel");if(!t)return;var m=s.scrollWidth-s.clientWidth;if(m<=0)return;var n=s.scrollLeft+t.getBoundingClientRect().width+18;s.scrollTo({left:n>m?0:n,behavior:"smooth"});},4000);'),N=`  <script>(function(){var f=document.currentScript.closest(".nn-feed");var s=f?f.querySelector(".car-strip"):null;if(!s)return;${k.join("")}})();<\/script>
`}let B=h?`  <div class="car${s?" car-play":""}">
  <div class="car-strip">
${h}
  </div>
${F}</div>
`:"";return Y=`  <h2 class="band-title">${o(r.heading)}</h2>
${B}${R}`,I("feed",`.nn-feed {
${z}
${lt}
${ct}
}`)+`
${Y}
${N}${v("feed")}`}return I("feed",`.nn-feed {
${z}
${lt}
${ct}
}`)+`
${Y}
${v("feed")}`},extract:t=>{if(!t.includes('<h2 class="band-title">'))throw new c(`citizen "feed" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let e=u(t.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...t.matchAll(/<source src="([^"]+)" type="video\/mp4">/g)].map(h=>h[1]??""),r=[...t.matchAll(/<video [^>]*aria-label="([^"]*)">/g)].map(h=>u(h[1]??"")),a=[...t.matchAll(/<blockquote><p>([\s\S]*?)<\/p><\/blockquote>\s*<figcaption>&#9825; ([\d,]+) &middot; ([^<&]+)<\/figcaption>/g)].map(h=>({text:u((h[1]??"").replace(/<br\s*\/?>/g,`
`)),likes:Number((h[2]??"0").replace(/,/g,"")),when:(h[3]??"").trim()})),i=Number(t.match(/--nn-feed-cols:\s*(\d+)/)?.[1]??2),s=t.includes("car-play")?"on":"off",m=t.includes("car-arrow")?"on":"off";return{heading:e,reels:n,reelLabels:r,quotes:a,columns:i,autoplay:s,arrows:m}}};var In=`<script data-nn-contact>(function(){
  function trim(v){ return String(v == null ? "" : v).replace(/^\\s+|\\s+$/g, ""); }
  function siteKey(){
    var m = location.pathname.match(/^\\/site\\/([a-z0-9~-]+)/i);
    if (m) return m[1].toLowerCase();
    var host = location.hostname.toLowerCase(), suffix = ".nanonetes.com";
    if (host.length > suffix.length && host.slice(-suffix.length) === suffix) return host.slice(0, -suffix.length);
    return "nanonetes";
  }
  var forms = document.querySelectorAll("form.book-form");
  for (var i = 0; i < forms.length; i++) (function(form){
    var openedAt = Date.now();
    var status = form.querySelector(".form-status");
    var button = form.querySelector(".form-submit");
    var trap = form.querySelector(".form-trap");
    function show(message, isError){
      if (!status) return;
      status.hidden = false;
      status.textContent = message;
      status.className = "form-status " + (isError ? "is-error" : "is-sent");
    }
    function fail(message){
      if (button) button.disabled = false;
      show(message, true);
    }
    function field(name){
      var el = form.querySelector("[name=" + name + "]");
      return el ? trim(el.value) : "";
    }
    form.addEventListener("submit", function(ev){
      ev.preventDefault();
      var firstName = field("firstName");
      var lastName = field("lastName");
      var email = field("email");
      var message = field("message");
      var honey = trap ? trim(trap.value) : "";
      if (honey) {
        form.reset();
        show("Thank you \u2014 your message is received.", false);
        return;
      }
      if (!firstName) return fail("Please add your first name.");
      if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) return fail("Please add an email address we can reply to.");
      if (message.length < 2) return fail("Please write a message.");
      if (button) button.disabled = true;
      show("Sending\u2026", false);
      fetch("/api/forms/contact/submissions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          firstName: firstName,
          lastName: lastName,
          email: email,
          message: message,
          website: honey,
          elapsedMs: Date.now() - openedAt,
          site: siteKey()
        })
      }).then(function(res){
        return res.json().catch(function(){ return {}; }).then(function(body){ return { ok: res.ok, body: body || {} }; });
      }).then(function(result){
        if (result.ok && result.body.ok) {
          form.reset();
          if (button) button.disabled = false;
          show("Thank you \u2014 your message is received. We reply the same day.", false);
        } else {
          fail(result.body.error || "Something went wrong \u2014 please try again, or write to us on WhatsApp.");
        }
      }).catch(function(){
        fail("The message could not reach us \u2014 please try again, or write to us on WhatsApp.");
      });
    });
  })(forms[i]);
})();<\/script>`,On=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the booking form."},{name:"note",tier:"recommended",type:"longtext",label:"Intro note",description:"The one-line promise under the title \u2014 what writing in earns the visitor."},{name:"cta",tier:"recommended",type:"text",label:"Button text",description:"The submit button's text \u2014 the words the visitor presses to send the form."},{name:"whatsapp",tier:"recommended",type:"text",label:"WhatsApp digits",description:"The number the WhatsApp link dials \u2014 digits only."},{name:"fieldStyle",tier:"advanced",type:"enum",label:"Field style",options:["boxed","underline"],law:"laws-over-taste",description:"How the fields draw \u2014 a boxed outline the eye can rest on (the default), or the quiet underline for bands that want to disappear."}],pt={kind:"contact",name:"Contact Form",category:"Forms",variants:["form"],propSpecs:On,defaults:()=>({heading:"Say hello",note:"Write two lines \u2014 the reply comes the same day.",cta:"Say hello",whatsapp:"919876543210"}),render:(t,e)=>{if(e!==void 0&&e!=="form")throw new c(`citizen "contact": unknown variant "${e}" (known: "form")`);let n=t,r=n.fieldStyle==="underline"?"is-underline":"is-boxed";return I("contact",`.nn-contact {
  & .book-form {
    position: relative;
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
    & .form-field.is-textarea { min-height: 108px; resize: vertical; line-height: 1.5; }
    & .form-field:focus { outline: none; border-color: var(--accent, currentColor); box-shadow: 0 1px 0 var(--accent, currentColor); }
    /* a real :has: the label above the focused field takes the accent */
    & .form-label:has(+ .form-field:focus) { color: var(--accent, currentColor); }
    /* the honeypot is for bots, not people: out of the flow and out of sight */
    & .form-trap { position: absolute; inline-size: 1px; block-size: 1px; padding: 0; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0; }
    & .form-status { margin: 0; font-size: .95rem; color: var(--soft, rgba(0,0,0,.6)); }
    & .form-status.is-error { color: var(--danger, #b3261e); }
    & .form-status.is-sent { color: var(--accent, currentColor); }
    & .form-submit { justify-self: start; margin-top: 4px; padding: 12px 28px; font: inherit; font-size: 15px; color: var(--paper, #fff); background: var(--accent, #333); border: 1px solid var(--accent, currentColor); border-radius: 100px; cursor: pointer; }
    & .form-submit:disabled { opacity: .6; cursor: progress; }
  }
  & .book-alt { color: var(--soft, rgba(0,0,0,.55)); font-size: .95rem; }
}`)+`
  <h2 class="band-title">${o(n.heading)}</h2>
    <p>${ae(o(n.note))}</p>
    <form class="book-form" novalidate>
      <label class="form-label" for="nn-contact-first">First name</label>
      <input class="form-field ${r}" id="nn-contact-first" name="firstName" type="text" autocomplete="given-name" aria-describedby="nn-contact-status" required>
      <label class="form-label" for="nn-contact-last">Last name</label>
      <input class="form-field ${r}" id="nn-contact-last" name="lastName" type="text" autocomplete="family-name" aria-describedby="nn-contact-status">
      <label class="form-label" for="nn-contact-email">Email</label>
      <input class="form-field ${r}" id="nn-contact-email" name="email" type="email" autocomplete="email" aria-describedby="nn-contact-status" required>
      <label class="form-label" for="nn-contact-message">Message</label>
      <textarea class="form-field is-textarea ${r}" id="nn-contact-message" name="message" rows="4" aria-describedby="nn-contact-status" required></textarea>
      <span class="form-trap" aria-hidden="true"><label for="nn-contact-website">Website</label><input id="nn-contact-website" name="website" type="text" tabindex="-1" autocomplete="off"></span>
      <output class="form-status" id="nn-contact-status" role="status" aria-live="polite" hidden></output>
      <button class="form-submit" type="submit">${o(n.cta)}</button>
    </form>
${In}
    <p class="book-alt">Prefer to write directly? <a href="https://wa.me/${o(n.whatsapp)}">WhatsApp us</a>.</p>
${v("contact")}`},extract:t=>{if(!t.includes('class="book-form"'))throw new c(`citizen "contact" extract: the class="book-form" anchor is missing \u2014 this markup is not this citizen's render`);return{heading:u(t.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),note:u(se(t.match(/<\/h2>\s*<p>([\s\S]*?)<\/p>/)?.[1]??"")),cta:u(t.match(/<button class="form-submit"[^>]*>([^<]+)<\/button>/)?.[1]??""),whatsapp:t.match(/https:\/\/wa\.me\/(\d+)/)?.[1]??"",fieldStyle:t.match(/class="form-field is-(\w+)"/)?.[1]==="underline"?"underline":void 0}}};var Pn=[{name:"mark",tier:"recommended",type:"text",label:"Footer mark",description:"The closing line of every page \u2014 the studio's name and city, in soft ink."},{name:"phone",tier:"recommended",type:"text",label:"Phone",description:"The number shown at the close, linked to WhatsApp with the same digits."},{name:"igHandle",tier:"advanced",type:"text",label:"Instagram handle",description:"The Instagram profile linked after the phone \u2014 the handle without the @."}],ut={kind:"footer",name:"Footer",category:"Footer",variants:["closing"],propSpecs:Pn,defaults:()=>({mark:"The Studio \xB7 The City",phone:"+91 98765 43210",igHandle:"thestudio"}),render:(t,e)=>{if(e!==void 0&&e!=="closing")throw new c(`citizen "footer": unknown variant "${e}" (known: "closing")`);let n=t,r=n.phone.replace(/\D/g,""),a=n.igHandle?` &middot; <a class="foot-ig" href="https://www.instagram.com/${o(n.igHandle)}/">@${o(n.igHandle)}</a>`:"";return`<style>
.nn-footer{container-type:inline-size;display:block;border-top:1px solid var(--line,rgba(0,0,0,.15));padding:34px 20px 52px;color:var(--soft,rgba(0,0,0,.55));font-size:13.5px}
.nn-footer p{margin:0 0 8px}
.nn-footer a{color:inherit}
</style>
<footer class="nn-footer" data-component="footer">
  <p class="foot-mark">${o(n.mark)}</p>
  <p class="foot-links">WhatsApp <a class="foot-tel" href="https://wa.me/${r}">${o(n.phone)}</a>${a}</p>
</footer>`},extract:t=>{if(!t.includes('class="foot-mark"'))throw new c(`citizen "footer" extract: the class="foot-mark" anchor is missing \u2014 this markup is not this citizen's render`);return{mark:u(t.match(/class="foot-mark">([^<]*)<\/p>/)?.[1]??""),phone:u(t.match(/class="foot-tel"[^>]*>([^<]+)<\/a>/)?.[1]??""),igHandle:t.match(/class="foot-ig" href="https:\/\/www\.instagram\.com\/([^"/]+)\/">/)?.[1]??""}}};var Ae=["free","arch","circle"],Ln=[{name:"src",tier:"recommended",type:"media",label:"Picture",accept:["image/jpeg","image/png","image/webp","image/gif"],description:"The picture: upload from your device (embedded, works everywhere), a site path (assets/studio/\u2026 or instagram/\u2026), or a data URL. No https:// links \u2014 the offline law keeps the page alive on a plane."},{name:"alt",tier:"recommended",type:"text",label:"Alt text",required:!0,description:"What the picture shows, in words \u2014 the honesty law. An unnamed picture does not enter the page; say what a visitor would see."},{name:"shape",tier:"recommended",type:"enum",label:"Shape",options:[...Ae],description:"The frame the picture wears \u2014 free stands square, arch carries the house's rounded vault, circle rounds it to a coin."},{name:"focal",tier:"advanced",type:"text",label:"Focal point",description:"Where the picture's centre sits when the shape must crop it \u2014 'X% Y%'; '50% 30%' keeps a face high inside the arch."}],ft={kind:"image",name:"Image",category:"Media",variants:["frame"],propSpecs:Ln,defaults:()=>({src:"",alt:"The picture's name, in one honest line.",shape:"arch",focal:""}),render:(t,e)=>{if(e!==void 0&&e!=="frame")throw new c(`citizen "image": unknown variant "${e}" (known: "frame")`);let n=t,r=Ae.includes(n.shape)?n.shape:void 0;if(!r)throw new c(`citizen "image": unknown shape "${String(n.shape)}" (known: ${Ae.join(", ")})`);let a=String(n.alt??""),i=String(n.focal??"").trim(),s=i?` style="object-position: ${o(i)}"`:"",m=String(n.src??"").trim()===""?`  <figure class="pic shape-${r} pic-empty" role="img" aria-label="${o(a)}"></figure>`:`  <figure class="pic shape-${r}">
    <img src="${o(n.src)}" alt="${o(a)}" loading="lazy"${s}>
  </figure>`;return I("image",`.nn-image {
  & .pic { margin: 0; }
  & .pic img, & .pic.pic-empty { width: 100%; display: block; object-fit: cover; }
  & .shape-free img, & .shape-free.pic-empty { aspect-ratio: 4/3; border-radius: 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-arch img, & .shape-arch.pic-empty { aspect-ratio: 3/4; border-radius: 999px 999px 6px 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-circle img, & .shape-circle.pic-empty { aspect-ratio: 1/1; border-radius: 50%; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .pic-empty {
    background: repeating-linear-gradient(45deg, transparent 0 9px, var(--accent-soft, rgba(0,0,0,.05)) 9px 18px);
  }
  @media (max-width: ${ne.xs}px) { & .pic { margin-inline: 2px; } }
}`)+`
${m}
${v("image")}`},extract:(t,e)=>{let n=e??"catalog";if(!t.includes('data-component="image"'))throw new c(`citizen "image" extract [${n}]: the data-component="image" anchor is missing \u2014 this markup is not this citizen's render`);let r=t.match(/<figure[^>]*class="pic shape-(free|arch|circle)/)?.[1];if(!r)throw new c(`citizen "image" extract [${n}]: no shape class found \u2014 this markup is not this citizen's render`);let a=t.match(/<img ([^>]*)>/)?.[1]??"",i=(R,O)=>R.match(new RegExp(`${O}="([^"]*)"`))?.[1],s=i(a,"alt")??t.match(/aria-label="([^"]*)"/)?.[1]??"",m=i(a,"src")??"",h=(t.match(/object-position:\s*([^"]+)/)?.[1]??"").trim();return{src:u(m),alt:u(s),shape:r,focal:u(h)}}};var Ie=["p","h2","h3","h4"],Nn=[{name:"text",tier:"recommended",type:"longtext",label:"Text",description:"The paragraph itself \u2014 [label](https://url) makes a link, the DESIGN group sets its type."},{name:"tag",tier:"advanced",type:"enum",label:"Tag",options:[...Ie],description:"Which element carries it \u2014 p for prose, h2/h3/h4 for a heading (the page's one h1 stays the hero's)."}],mt={kind:"text",name:"Text",category:"Basics",variants:["block"],propSpecs:Nn,defaults:()=>({text:"Write here \u2014 one honest paragraph.",tag:"p"}),render:(t,e)=>{if(e!==void 0&&e!=="block")throw new c(`citizen "text": unknown variant "${e}" (known: "block")`);let n=t,r=Ie.includes(n.tag)?n.tag:"p";return I("text",`& .nn-text-body { margin: 0; }
`)+`
  <div class="nn-text"><${r} class="nn-text-body">${ae(o(n.text))}</${r}></div>
${v("text")}`},extract:t=>{let e=t.match(/<div[^>]*class="[^"]*nn-text[^"]*"[^>]*><(p|h2|h3|h4)[^>]*>([\s\S]*?)<\/\1><\/div>/);if(!e)throw new c(`citizen "text" extract: the class="nn-text" anchor is missing \u2014 this markup is not this citizen's render`);return{text:u(se(e[2]??"")),tag:Ie.includes(e[1]??"")?e[1]:"p"}}},Fn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The words on the button."},{name:"href",tier:"recommended",type:"text",label:"Points to",description:"Where it opens \u2014 an anchor (#section) or a path (/page)."}],ht={kind:"button",name:"Button",category:"Basics",variants:["cta"],propSpecs:Fn,defaults:()=>({label:"Say hello",href:"#contact"}),render:(t,e)=>{if(e!==void 0&&e!=="cta")throw new c(`citizen "button": unknown variant "${e}" (known: "cta")`);let n=t;return I("button",`& .btn { display: inline-block; margin: 0; }
`)+`
  <div class="nn-button"><a class="btn" href="${o(n.href)}">${o(n.label)}</a></div>
${v("button")}`},extract:t=>{let e=t.match(/<div[^>]*class="[^"]*nn-button[^"]*"[^>]*>\s*<a[^>]*class="[^"]*\bbtn\b[^"]*"\s+href="([^"]*)">([^<]*)<\/a>\s*<\/div>/);if(!e)throw new c(`citizen "button" extract: the class="nn-button" anchor is missing \u2014 this markup is not this citizen's render`);return{href:u(e[1]??""),label:u(e[2]??"")}}},gt={kind:"box",name:"Box",category:"Basics",variants:["area"],propSpecs:[],defaults:()=>({}),render:(t,e)=>{if(e!==void 0&&e!=="area")throw new c(`citizen "box": unknown variant "${e}" (known: "area")`);return I("box",`& { min-height: 120px; }
`)+v("box")},extract:t=>{if(!/<section[^>]*class="[^"]*\bnn-box\b/.test(t))throw new c(`citizen "box" extract: the class="nn-box" anchor is missing \u2014 this markup is not this citizen's render`);return{}}};var oe=t=>[{name:"label",tier:"recommended",type:"text",label:"Label",description:`The ${t}'s label, above the field.`},{name:"placeholder",tier:"recommended",type:"text",label:"Placeholder",description:"The hint inside the empty field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],G=(t,e)=>I("ui-"+t,e),J=`& .ui-label { display: block; font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); margin-bottom: 8px; }
  & .ui-field { width: 100%; box-sizing: border-box; font: inherit; color: inherit; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; padding: 10px 12px; }
  & .ui-field:focus { outline: none; border-color: var(--accent, currentColor); box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent, currentColor) 18%, transparent); }
  & .ui-help { font-size: .8rem; color: var(--soft, rgba(0,0,0,.5)); margin-top: 6px; }
  & .ui-row { display: flex; align-items: center; gap: 10px; }
  & .ui-row .ui-label { margin: 0; text-transform: none; font-size: .95rem; letter-spacing: 0; }
  & .ui-row .ui-field { width: auto; } /* a checkbox must not stretch across the row */`,Dn=[...oe("input"),{name:"required",tier:"advanced",type:"enum",label:"Required",options:["off","on"],description:"Marks the field required \u2014 the browser enforces it when a Submit pairs."}],K=(t,e)=>{let n=t.indexOf('class="nn-'+e+'"');if(n===-1)return"";let r=t.indexOf("<div",n),a=0,i=r;for(;i<t.length;){let s=t.indexOf("<div",i),m=t.indexOf("</div>",i);if(m===-1)break;if(s!==-1&&s<m){a++,i=s+4;continue}if(a--,i=m+6,a===0)return t.slice(r,m+6)}return t.slice(r)},re=t=>u((t.match(/<label[^>]*>([\s\S]*?)<\/label>/)??["",""])[1]??""),ee=t=>u((t.match(/<div class="ui-help">([\s\S]*?)<\/div>/)??["",""])[1]??""),bt={kind:"ui-input",name:"Text Input",category:"UI Components",variants:["field"],propSpecs:Dn,defaults:()=>({label:"Your name",placeholder:"Type here\u2026",help:"",required:"off"}),render:(t,e)=>{if(e!==void 0&&e!=="field")throw new c(`citizen "ui-input": unknown variant "${e}" (known: "field")`);let n=t;return G("input",J)+`
  <div class="nn-ui-input">
    <label class="ui-label">${o(n.label)}</label>
    <input class="ui-field" type="text" placeholder="${o(n.placeholder)}"${n.required==="on"?" required":""}>
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${v("ui-input")}`},extract:t=>{let e=K(t,"ui-input");if(!e)throw new c(`citizen "ui-input" extract: the class="nn-ui-input" anchor is missing \u2014 this markup is not this citizen's render`);return{label:re(e),placeholder:u((e.match(/placeholder="([^"]*)"/)??["",""])[1]??""),required:/\srequired[\s>]/.test(e)?"on":"off",help:ee(e)}}},jn=[...oe("dropdown"),{name:"options",tier:"recommended",type:"list",label:"Options",item:{name:"option",tier:"recommended",type:"text",label:"Option",description:"One choice in the dropdown."},description:"The choices, in order."}],yt={kind:"ui-dropdown",name:"Dropdown",category:"UI Components",variants:["select"],propSpecs:jn,defaults:()=>({label:"What do you need",placeholder:"Choose one\u2026",help:"",options:["Option one","Option two","Option three"]}),render:(t,e)=>{if(e!==void 0&&e!=="select")throw new c(`citizen "ui-dropdown": unknown variant "${e}" (known: "select")`);let n=t,r=(n.options??[]).map(a=>`      <option>${o(a)}</option>`).join(`
`);return G("dropdown",J)+`
  <div class="nn-ui-dropdown">
    <label class="ui-label">${o(n.label)}</label>
    <select class="ui-field">
      <option disabled selected>${o(n.placeholder)}</option>
${r}
    </select>
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${v("ui-dropdown")}`},extract:t=>{let e=K(t,"ui-dropdown");if(!e)throw new c(`citizen "ui-dropdown" extract: the class="nn-ui-dropdown" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...e.matchAll(/<option>([\s\S]*?)<\/option>/g)].map(r=>u(r[1]??""));return{label:re(e),placeholder:u((e.match(/<option disabled selected>([\s\S]*?)<\/option>/)??["",""])[1]??""),options:n,help:ee(e)}}},Hn=[...oe("slider"),{name:"min",tier:"recommended",type:"number",label:"Min",range:[0,1e3],description:"The lowest value the slider reaches."},{name:"max",tier:"recommended",type:"number",label:"Max",range:[1,1e3],description:"The highest value the slider reaches."},{name:"value",tier:"recommended",type:"number",label:"Start at",range:[0,1e3],description:"The value the handle starts at."}],xt={kind:"ui-slider",name:"Slider",category:"UI Components",variants:["range"],propSpecs:Hn,defaults:()=>({label:"Budget",placeholder:"",help:"",min:0,max:100,value:40}),render:(t,e)=>{if(e!==void 0&&e!=="range")throw new c(`citizen "ui-slider": unknown variant "${e}" (known: "range")`);let n=t;return G("slider",J)+`
  <div class="nn-ui-slider">
    <label class="ui-label">${o(n.label)}</label>
    <input class="ui-field" type="range" min="${n.min??0}" max="${n.max??100}" value="${n.value??0}">
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${v("ui-slider")}`},extract:t=>{let e=K(t,"ui-slider");if(!e)throw new c(`citizen "ui-slider" extract: the class="nn-ui-slider" anchor is missing \u2014 this markup is not this citizen's render`);let n=r=>Number((e.match(new RegExp(r+'="([\\d.-]+)"'))??["","0"])[1]??0);return{label:re(e),min:n("min"),max:n("max"),value:n("value"),help:ee(e)}}},Bn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The toggle's label, beside the switch."},{name:"on",tier:"recommended",type:"enum",label:"Starts",options:["off","on"],description:"Whether the switch starts on."}],wt={kind:"ui-toggle",name:"Toggle",category:"UI Components",variants:["switch"],propSpecs:Bn,defaults:()=>({label:"Email me updates",on:"off"}),render:(t,e)=>{if(e!==void 0&&e!=="switch")throw new c(`citizen "ui-toggle": unknown variant "${e}" (known: "switch")`);let n=t,r=n.on==="on";return G("toggle",J+`& .ui-switch { appearance: none; width: 44px; height: 24px; border-radius: 999px; background: var(--line, rgba(0,0,0,.2)); position: relative; cursor: pointer; transition: background .2s; }
  & .ui-switch:checked { background: var(--accent, currentColor); }
  & .ui-switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: left .2s; }
  & .ui-switch:checked::after { left: 23px; }
`)+`
  <div class="nn-ui-toggle">
    <div class="ui-row">
      <input class="ui-switch" type="checkbox"${r?" checked":""}>
      <label class="ui-label">${o(n.label)}</label>
    </div>
  </div>
${v("ui-toggle")}`},extract:t=>{let e=K(t,"ui-toggle");if(!e)throw new c(`citizen "ui-toggle" extract: the class="nn-ui-toggle" anchor is missing \u2014 this markup is not this citizen's render`);return{label:re(e),on:/\schecked[\s>]/.test(e)?"on":"off"}}},Wn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The checkbox's label, beside it."},{name:"checked",tier:"advanced",type:"enum",label:"Starts",options:["off","on"],description:"Whether it starts checked."}],kt={kind:"ui-check",name:"Checkbox",category:"UI Components",variants:["check"],propSpecs:Wn,defaults:()=>({label:"I agree to the terms",checked:"off"}),render:(t,e)=>{if(e!==void 0&&e!=="check")throw new c(`citizen "ui-check": unknown variant "${e}" (known: "check")`);let n=t;return G("check",J)+`
  <div class="nn-ui-check">
    <div class="ui-row">
      <input class="ui-field" type="checkbox"${n.checked==="on"?" checked":""}>
      <label class="ui-label">${o(n.label)}</label>
    </div>
  </div>
${v("ui-check")}`},extract:t=>{let e=K(t,"ui-check");if(!e)throw new c(`citizen "ui-check" extract: the class="nn-ui-check" anchor is missing \u2014 this markup is not this citizen's render`);return{label:re(e),checked:/\schecked[\s>]/.test(e)?"on":"off"}}},qn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The rating's label, above the stars."},{name:"max",tier:"recommended",type:"number",label:"Stars",range:[3,10],description:"How many stars the rating shows."},{name:"value",tier:"advanced",type:"number",label:"Filled",range:[0,10],description:"How many start filled."}],vt={kind:"ui-rating",name:"Rating",category:"UI Components",variants:["stars"],propSpecs:qn,defaults:()=>({label:"Rate the work",max:5,value:0}),render:(t,e)=>{if(e!==void 0&&e!=="stars")throw new c(`citizen "ui-rating": unknown variant "${e}" (known: "stars")`);let n=t,r=Math.max(3,Math.min(10,n.max??5)),a=Math.max(0,Math.min(r,n.value??0)),i="";for(let s=1;s<=r;s++)i+=`<span class="ui-star${s<=a?" filled":""}">\u2605</span>`;return G("rating",J+`& .ui-stars { font-size: 22px; letter-spacing: 4px; color: var(--line, rgba(0,0,0,.2)); }
  & .ui-star.filled { color: var(--accent, currentColor); }
`)+`
  <div class="nn-ui-rating">
    <label class="ui-label">${o(n.label)}</label>
    <div class="ui-stars">${i}</div>
  </div>
${v("ui-rating")}`},extract:t=>{if(t.indexOf('class="nn-ui-rating"')===-1)throw new c(`citizen "ui-rating" extract: the class="nn-ui-rating" anchor is missing \u2014 this markup is not this citizen's render`);let e=t.indexOf("<label",t.indexOf('class="nn-ui-rating"')),n=u((t.slice(e,t.indexOf("</label>",e)).match(/>([\s\S]*)$/)??["",""])[1]??""),r=t.indexOf('class="ui-stars"',e),a=t.slice(t.indexOf(">",r)+1,t.indexOf("</div>",r));if(!a)throw new c(`citizen "ui-rating" extract: the class="nn-ui-rating" anchor is missing \u2014 this markup is not this citizen's render`);let i=(a.match(/ui-star/g)??[]).length,s=(a.match(/ui-star filled/g)??[]).length;return{label:n,max:i,value:s}}},Mn=[...oe("text area"),{name:"rows",tier:"advanced",type:"number",label:"Rows",range:[2,20],description:"How tall the field starts."}],$t={kind:"ui-textarea",name:"Text Area",category:"UI Components",variants:["long"],propSpecs:Mn,defaults:()=>({label:"Tell us more",placeholder:"A few lines\u2026",help:"",rows:5}),render:(t,e)=>{if(e!==void 0&&e!=="long")throw new c(`citizen "ui-textarea": unknown variant "${e}" (known: "long")`);let n=t,r=Math.max(2,Math.min(20,n.rows??5));return G("textarea",J)+`
  <div class="nn-ui-textarea">
    <label class="ui-label">${o(n.label)}</label>
    <textarea class="ui-field" rows="${r}" placeholder="${o(n.placeholder)}"></textarea>
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${v("ui-textarea")}`},extract:t=>{let e=K(t,"ui-textarea");if(!e)throw new c(`citizen "ui-textarea" extract: the class="nn-ui-textarea" anchor is missing \u2014 this markup is not this citizen's render`);return{label:re(e),placeholder:u((e.match(/placeholder="([^"]*)"/)??["",""])[1]??""),rows:Number((e.match(/rows="(\d+)"/)??["","5"])[1]??5),help:ee(e)}}},Vn=[...oe("number input"),{name:"min",tier:"recommended",type:"number",label:"Min",range:[-1e4,1e4],description:"The lowest value accepted."},{name:"max",tier:"recommended",type:"number",label:"Max",range:[-1e4,1e4],description:"The highest value accepted."},{name:"step",tier:"advanced",type:"number",label:"Step",range:[1,1e3],description:"How much one arrow-click moves."}],St={kind:"ui-number",name:"Number Input",category:"UI Components",variants:["field"],propSpecs:Vn,defaults:()=>({label:"Guests",placeholder:"How many?",help:"",min:1,max:20,step:1}),render:(t,e)=>{if(e!==void 0&&e!=="field")throw new c(`citizen "ui-number": unknown variant "${e}" (known: "field")`);let n=t;return G("number",J)+`
  <div class="nn-ui-number">
    <label class="ui-label">${o(n.label)}</label>
    <input class="ui-field" type="number" min="${n.min??0}" max="${n.max??100}" step="${n.step??1}" placeholder="${o(n.placeholder)}">
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${v("ui-number")}`},extract:t=>{let e=K(t,"ui-number");if(!e)throw new c(`citizen "ui-number" extract: the class="nn-ui-number" anchor is missing \u2014 this markup is not this citizen's render`);let n=(r,a)=>Number((e.match(new RegExp("\\s"+r+'="(-?[\\d.]+)"'))??["",String(a)])[1]??a);return{label:re(e),placeholder:u((e.match(/placeholder="([^"]*)"/)??["",""])[1]??""),min:n("min",0),max:n("max",100),step:n("step",1),help:ee(e)}}},_n=[...oe("radio group"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the group."},description:"The choices, in order \u2014 one carries the check."},{name:"picked",tier:"advanced",type:"number",label:"Checked choice",range:[1,30],description:"Which choice starts checked (1-based)."}],zt={kind:"ui-radio",name:"Radio Group",category:"UI Components",variants:["one"],propSpecs:_n,defaults:()=>({label:"The occasion",placeholder:"",help:"",options:["Bridal","Party","Everyday"],picked:1}),render:(t,e)=>{if(e!==void 0&&e!=="one")throw new c(`citizen "ui-radio": unknown variant "${e}" (known: "one")`);let n=t,r=Math.max(1,Math.min((n.options??[]).length,n.picked??1)),a=(n.options??[]).map((i,s)=>`    <div class="ui-row">
      <input class="ui-field" type="radio"${s+1===r?" checked":""}>
      <label class="ui-label">${o(i)}</label>
    </div>`).join(`
`);return G("radio",J)+`
  <div class="nn-ui-radio">
    <label class="ui-label">${o(n.label)}</label>
${a}
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${v("ui-radio")}`},extract:t=>{let e=K(t,"ui-radio");if(!e)throw new c(`citizen "ui-radio" extract: the class="nn-ui-radio" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...e.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(a=>u(a[1]??"")),r=[...e.matchAll(/<input class="ui-field" type="radio"(\s+checked)?>/g)].findIndex(a=>a[1])+1||1;return{label:n[0]??"",options:n.slice(1),picked:r,help:ee(e)}}},Un=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The date's label, above the field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],Tt={kind:"ui-date",name:"Date",category:"UI Components",variants:["day"],propSpecs:Un,defaults:()=>({label:"The date",help:""}),render:(t,e)=>{if(e!==void 0&&e!=="day")throw new c(`citizen "ui-date": unknown variant "${e}" (known: "day")`);let n=t;return G("date",J)+`
  <div class="nn-ui-date">
    <label class="ui-label">${o(n.label)}</label>
    <input class="ui-field" type="date">
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${v("ui-date")}`},extract:t=>{let e=K(t,"ui-date");if(!e)throw new c(`citizen "ui-date" extract: the class="nn-ui-date" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="date"/.test(e))throw new c('citizen "ui-date" extract: the date field is missing from the anchor slice');return{label:re(e),help:ee(e)}}},Gn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The upload's label, above the picker."},{name:"accept",tier:"advanced",type:"text",label:"Accept",description:"The file types the picker allows \u2014 e.g. .pdf,.jpg"},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the picker."}],Ct={kind:"ui-file",name:"File Upload",category:"UI Components",variants:["pick"],propSpecs:Gn,defaults:()=>({label:"Send a reference",accept:"",help:""}),render:(t,e)=>{if(e!==void 0&&e!=="pick")throw new c(`citizen "ui-file": unknown variant "${e}" (known: "pick")`);let n=t,r=(n.accept??"").trim();return G("file",J+`& .ui-filefield { padding: 8px 10px; }
`)+`
  <div class="nn-ui-file">
    <label class="ui-label">${o(n.label)}</label>
    <input class="ui-field ui-filefield" type="file"${r?` accept="${o(r)}"`:""}>
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${v("ui-file")}`},extract:t=>{let e=K(t,"ui-file");if(!e)throw new c(`citizen "ui-file" extract: the class="nn-ui-file" anchor is missing \u2014 this markup is not this citizen's render`);return{label:re(e),accept:u((e.match(/accept="([^"]*)"/)??["",""])[1]??""),help:ee(e)}}},Jn=[...oe("search field")],Et={kind:"ui-search",name:"Search",category:"UI Components",variants:["field"],propSpecs:Jn,defaults:()=>({label:"Search the site",placeholder:"What are you looking for\u2026",help:""}),render:(t,e)=>{if(e!==void 0&&e!=="field")throw new c(`citizen "ui-search": unknown variant "${e}" (known: "field")`);let n=t;return G("search",J)+`
  <div class="nn-ui-search">
    <label class="ui-label">${o(n.label)}</label>
    <input class="ui-field" type="search" placeholder="${o(n.placeholder)}">
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${v("ui-search")}`},extract:t=>{let e=K(t,"ui-search");if(!e)throw new c(`citizen "ui-search" extract: the class="nn-ui-search" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="search"/.test(e))throw new c('citizen "ui-search" extract: the search field is missing from the anchor slice');return{label:re(e),placeholder:u((e.match(/placeholder="([^"]*)"/)??["",""])[1]??""),help:ee(e)}}},Yn=[...oe("checkbox group"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the group."},description:"The choices, in order \u2014 any number carry checks."},{name:"checked",tier:"advanced",type:"text",label:"Checked choices",description:'Which choices start checked, comma-separated positions \u2014 e.g. "1,3" (1-based).'}],Rt={kind:"ui-checks",name:"Checkbox Group",category:"UI Components",variants:["many"],propSpecs:Yn,defaults:()=>({label:"The services",placeholder:"",help:"",options:["Bridal","Party","Everyday"],checked:"1"}),render:(t,e)=>{if(e!==void 0&&e!=="many")throw new c(`citizen "ui-checks": unknown variant "${e}" (known: "many")`);let n=t,r=new Set((n.checked??"").split(",").map(i=>parseInt(i.trim(),10)).filter(i=>Number.isFinite(i)&&i>=1)),a=(n.options??[]).map((i,s)=>`    <div class="ui-row">
      <input class="ui-field" type="checkbox"${r.has(s+1)?" checked":""}>
      <label class="ui-label">${o(i)}</label>
    </div>`).join(`
`);return G("checks",J)+`
  <div class="nn-ui-checks">
    <label class="ui-label">${o(n.label)}</label>
${a}
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${v("ui-checks")}`},extract:t=>{let e=K(t,"ui-checks");if(!e)throw new c(`citizen "ui-checks" extract: the class="nn-ui-checks" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...e.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(a=>u(a[1]??"")),r=[...e.matchAll(/<input class="ui-field" type="checkbox"(\s+checked)?>/g)].map((a,i)=>a[1]?i+1:0).filter(Boolean);return{label:n[0]??"",options:n.slice(1),checked:r.join(","),help:ee(e)}}},Kn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The time's label, above the field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],At={kind:"ui-time",name:"Time",category:"UI Components",variants:["hour"],propSpecs:Kn,defaults:()=>({label:"The time",help:""}),render:(t,e)=>{if(e!==void 0&&e!=="hour")throw new c(`citizen "ui-time": unknown variant "${e}" (known: "hour")`);let n=t;return G("time",J)+`
  <div class="nn-ui-time">
    <label class="ui-label">${o(n.label)}</label>
    <input class="ui-field" type="time">
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${v("ui-time")}`},extract:t=>{let e=K(t,"ui-time");if(!e)throw new c(`citizen "ui-time" extract: the class="nn-ui-time" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="time"/.test(e))throw new c('citizen "ui-time" extract: the time field is missing from the anchor slice');return{label:re(e),help:ee(e)}}},Xn=[...oe("multi-select"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the list."},description:"The choices, in order \u2014 the visitor picks any number."},{name:"size",tier:"advanced",type:"number",label:"Rows shown",range:[2,12],description:"How many choices the list shows at once."}],It={kind:"ui-multi",name:"Multi-Select",category:"UI Components",variants:["list"],propSpecs:Xn,defaults:()=>({label:"The days",placeholder:"",help:"",options:["Monday","Wednesday","Friday"],size:3}),render:(t,e)=>{if(e!==void 0&&e!=="list")throw new c(`citizen "ui-multi": unknown variant "${e}" (known: "list")`);let n=t,r=Math.max(2,Math.min(12,n.size??3)),a=(n.options??[]).map(i=>`      <option>${o(i)}</option>`).join(`
`);return G("multi",J+`& select.ui-field[multiple] { padding: 6px; }
`)+`
  <div class="nn-ui-multi">
    <label class="ui-label">${o(n.label)}</label>
    <select class="ui-field" multiple size="${r}">
${a}
    </select>
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${v("ui-multi")}`},extract:t=>{let e=K(t,"ui-multi");if(!e)throw new c(`citizen "ui-multi" extract: the class="nn-ui-multi" anchor is missing \u2014 this markup is not this citizen's render`);return{label:re(e),options:[...e.matchAll(/<option>([\s\S]*?)<\/option>/g)].map(n=>u(n[1]??"")),size:Number((e.match(/size="(\d+)"/)??["","3"])[1]??3),help:ee(e)}}},Qn=[...oe("tags field"),{name:"tags",tier:"recommended",type:"list",label:"Tags",item:{name:"tag",tier:"recommended",type:"text",label:"Tag",description:"One tag chip."},description:"The chips, in order."}],Ot={kind:"ui-tags",name:"Tags",category:"UI Components",variants:["chips"],propSpecs:Qn,defaults:()=>({label:"The interests",placeholder:"",help:"",tags:["Henna","Bridal","Minimal"]}),render:(t,e)=>{if(e!==void 0&&e!=="chips")throw new c(`citizen "ui-tags": unknown variant "${e}" (known: "chips")`);let n=t,r=(n.tags??[]).map(a=>`<span class="ui-tag">${o(a)}</span>`).join("");return G("tags",J+`& .ui-tags { display: flex; flex-wrap: wrap; gap: 8px; }
  & .ui-tag { font-family: var(--label, system-ui, sans-serif); font-size: .8rem; padding: 4px 12px; border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 999px; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); }
`)+`
  <div class="nn-ui-tags">
    <label class="ui-label">${o(n.label)}</label>
    <div class="ui-tags">${r}</div>
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${v("ui-tags")}`},extract:t=>{let e=K(t,"ui-tags");if(!e)throw new c(`citizen "ui-tags" extract: the class="nn-ui-tags" anchor is missing \u2014 this markup is not this citizen's render`);return{label:re(e),tags:[...e.matchAll(/<span class="ui-tag">([^<]*)<\/span>/g)].map(n=>u(n[1]??"")),help:ee(e)}}},Zn=[{name:"label",tier:"recommended",type:"text",label:"Line",description:"The line beside the bot-check box."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the box."}],Pt={kind:"ui-captcha",name:"Captcha",category:"UI Components",variants:["bot"],propSpecs:Zn,defaults:()=>({label:"I'm not a robot",help:""}),render:(t,e)=>{if(e!==void 0&&e!=="bot")throw new c(`citizen "ui-captcha": unknown variant "${e}" (known: "bot")`);let n=t;return G("captcha",J+`& .ui-captcha { display: inline-flex; flex-direction: column; gap: 8px; border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; background: color-mix(in srgb, var(--paper, #fff) 75%, transparent); padding: 14px 16px; max-width: 320px; }
`)+`
  <div class="nn-ui-captcha">
    <div class="ui-captcha">
      <div class="ui-row">
        <input class="ui-field" type="checkbox">
        <label class="ui-label">${o(n.label)}</label>
      </div>
    </div>
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${v("ui-captcha")}`},extract:t=>{let e=K(t,"ui-captcha");if(!e)throw new c(`citizen "ui-captcha" extract: the class="nn-ui-captcha" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="checkbox"/.test(e))throw new c('citizen "ui-captcha" extract: the bot-check box is missing from the anchor slice');return{label:[...e.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(r=>u(r[1]??""))[0]??"",help:ee(e)}}},er=[...oe("autocomplete"),{name:"suggestions",tier:"recommended",type:"list",label:"Suggestions",item:{name:"suggestion",tier:"recommended",type:"text",label:"Suggestion",description:"One suggestion as the visitor types."},description:"The suggestions the field offers."}],Lt={kind:"ui-complete",name:"Autocomplete",category:"UI Components",variants:["suggest"],propSpecs:er,defaults:()=>({label:"The city",placeholder:"Start typing\u2026",help:"",suggestions:["Mumbai","Delhi","Bengaluru"]}),render:(t,e)=>{if(e!==void 0&&e!=="suggest")throw new c(`citizen "ui-complete": unknown variant "${e}" (known: "suggest")`);let n=t,r=(n.suggestions??[]).map(a=>`      <option value="${o(a)}"></option>`).join(`
`);return G("complete",J)+`
  <div class="nn-ui-complete">
    <label class="ui-label">${o(n.label)}</label>
    <input class="ui-field" type="text" list="nn-dl-ui-complete" placeholder="${o(n.placeholder)}">
    <datalist id="nn-dl-ui-complete">
${r}
    </datalist>
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${v("ui-complete")}`},extract:t=>{let e=K(t,"ui-complete");if(!e)throw new c(`citizen "ui-complete" extract: the class="nn-ui-complete" anchor is missing \u2014 this markup is not this citizen's render`);return{label:re(e),placeholder:u((e.match(/placeholder="([^"]*)"/)??["",""])[1]??""),suggestions:[...e.matchAll(/<option value="([^"]*)"><\/option>/g)].map(n=>u(n[1]??"")),help:ee(e)}}};var tr=[{name:"stats",tier:"recommended",type:"list",label:"Cards (unbound)",item:{name:"item",tier:"recommended",type:"text",label:"Card",description:"One card's raw data \u2014 the keys the card renders."},description:"The cards when the repeater is NOT bound to a collection."},{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the cards."},{name:"titleField",tier:"recommended",type:"text",label:"Title field",description:"The collection's field the card titles come from."},{name:"textField",tier:"recommended",type:"text",label:"Text field",description:"The collection's field the card texts come from."},{name:"columns",tier:"advanced",type:"enum",label:"Columns",options:["two","three","four"],description:"How many cards a row carries."}],Nt={kind:"repeater",name:"Repeater",category:"CMS",variants:["cards"],propSpecs:tr,defaults:()=>({heading:"What we offer",titleField:"title",textField:"text",columns:"three"}),render:(t,e)=>{if(e!==void 0&&e!=="cards")throw new c(`citizen "repeater": unknown variant "${e}" (known: "cards")`);let n=t,r=n.columns==="two"?2:n.columns==="four"?4:3,i=(n.stats??[]).map(s=>{let m=s[n.titleField??"title"]??"",h=s[n.textField??"text"]??"";return`      <div class="rp-card">
        <div class="rp-title">${o(m)}</div>
        <div class="rp-text">${ae(o(h))}</div>
      </div>`}).join(`
`);return I("repeater",`& .rp-grid { display: grid; grid-template-columns: repeat(${r}, 1fr); gap: 20px; max-width: 960px; margin-top: 24px; }
  & .rp-card { background: color-mix(in srgb, var(--paper, #fff) 55%, transparent); border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 10px; padding: 18px 20px; }
  & .rp-title { font-family: var(--display, Georgia, serif); font-size: 1.05rem; margin-bottom: 8px; }
  & .rp-text { font-size: .95rem; color: var(--soft, rgba(0,0,0,.6)); line-height: 1.6; }
  @media (max-width: 768px) { & .rp-grid { grid-template-columns: 1fr; } }
`)+`
  <h2 class="band-title">${o(n.heading)}</h2>
    <div class="rp-grid">
${i}
    </div>
${v("repeater")}`},extract:t=>{if(!t.includes('class="nn-repeater"')&&!t.includes("rp-grid"))throw new c(`citizen "repeater" extract: the class="nn-repeater" anchor is missing \u2014 this markup is not this citizen's render`);let e=u((t.match(/<h2 class="band-title">([^<]*)<\/h2>/)??["",""])[1]??""),n=(t.match(/repeat\((\d)/)??[])[1],r=[...t.matchAll(/<div class="rp-card">\s*<div class="rp-title">([^<]*)<\/div>\s*<div class="rp-text">([\s\S]*?)<\/div>\s*<\/div>/g)].map(a=>({title:u(a[1]??""),text:se(u((a[2]??"").trim()))}));return{heading:e,columns:n==="2"?"two":n==="4"?"four":"three",...r.length?{stats:r,titleField:"title",textField:"text"}:{}}}};var nr=/^(auto|\d+(\.\d+)?fr|\d+px|minmax\(\d+px,\s*auto\))$/i,Ft=t=>{let e=[],n=0,r="";for(let a of t)a==="("?n++:a===")"&&n--,a===","&&n===0?(e.push(r),r=""):r+=a;return e.push(r),e.map(a=>a.trim()).filter(Boolean)},Dt=(t,e)=>{let n=Ft(t??"");return(n.length?n:Ft(e)).map(a=>nr.test(a)?a.toLowerCase().replace(/\s*,\s*/g,","):"1fr")},rr=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the grid."},{name:"cols",tier:"recommended",type:"text",label:"Column tracks",description:"The fr template, comma-separated \u2014 e.g. 1fr,9fr. The canvas ruler reads these off the selected section."},{name:"rows",tier:"recommended",type:"text",label:"Row tracks",description:"The row template, comma-separated \u2014 e.g. minmax(240px,Auto),minmax(180px,Auto). The left ladder reads these."},{name:"cells",tier:"recommended",type:"list",label:"Cells",item:{name:"cell",tier:"recommended",type:"text",label:"Cell",description:"One cell \u2014 Title | The cell's text."},description:"The cells flow into the tracks in order."},{name:"gap",tier:"advanced",type:"text",label:"Gap",description:"The gutter between tracks, px \u2014 e.g. 24px."}],jt={kind:"grid",name:"Grid",category:"Sections",variants:["tracks"],propSpecs:rr,defaults:()=>({heading:"Built on the grid",cols:"1fr,1fr",rows:"minmax(220px,Auto)",gap:"24px",cells:[{cell:"Measured first | Every track is named before a single pixel is placed."},{cell:"Honest reflow | The same tracks collapse to one column on a phone."}]}),render:(t,e)=>{if(e!==void 0&&e!=="tracks")throw new c(`citizen "grid": unknown variant "${e}" (known: "tracks")`);let n=t,r=Dt(n.cols,"1fr,1fr"),a=Dt(n.rows,"minmax(220px,auto)"),i=/^\d+px$/.test((n.gap??"").trim())?(n.gap??"").trim():"24px",s=(n.cells??[]).map(m=>{let h=m?.cell??"",R=h.indexOf("|"),O=(R>=0?h.slice(0,R):h).trim(),z=R>=0?h.slice(R+1).trim():"";return`      <div class="nn-cell">
        <div class="nn-cell-title">${o(O)}</div>
        <div class="nn-cell-text">${ae(o(z))}</div>
      </div>`}).join(`
`);return I("grid",`& .nn-grid-canvas { display: grid; grid-template-columns: ${r.join(" ")}; grid-template-rows: ${a.join(" ")}; gap: ${i}; max-width: 1080px; margin-top: 24px; }
  & .nn-cell { background: color-mix(in srgb, var(--paper, #fff) 55%, transparent); border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 10px; padding: 18px 20px; }
  & .nn-cell-title { font-family: var(--display, Georgia, serif); font-size: 1.05rem; margin-bottom: 8px; }
  & .nn-cell-text { font-size: .95rem; color: var(--soft, rgba(0,0,0,.6)); line-height: 1.6; }
  @media (max-width: 768px) { & .nn-grid-canvas { grid-template-columns: 1fr; grid-template-rows: auto; } }
`)+`
  <h2 class="band-title">${o(n.heading??"")}</h2>
    <div class="nn-grid-canvas">
${s}
    </div>
${v("grid")}`},extract:t=>{if(!t.includes("nn-grid-canvas"))throw new c(`citizen "grid" extract: the class="nn-grid-canvas" anchor is missing \u2014 this markup is not this citizen's render`);let e=u((t.match(/<h2 class="band-title">([^<]*)<\/h2>/)??["",""])[1]??""),n=m=>{let h=[],R=0,O="";for(let z of m)z==="("?R++:z===")"&&R--,z===" "&&R===0?(h.push(O),O=""):O+=z;return h.push(O),h.map(z=>z.trim()).filter(Boolean)},r=n((t.match(/grid-template-columns:\s*([^;]+);/)??["",""])[1]?.trim()??""),a=n((t.match(/grid-template-rows:\s*([^;]+);/)??["",""])[1]?.trim()??""),i=(t.match(/\.nn-grid-canvas \{[^}]*?gap:\s*(\d+px)/)??[])[1]??"24px",s=[...t.matchAll(/<div class="nn-cell">\s*<div class="nn-cell-title">([^<]*)<\/div>\s*<div class="nn-cell-text">([\s\S]*?)<\/div>\s*<\/div>/g)].map(m=>({cell:[u(m[1]??""),se(u((m[2]??"").trim()))].filter(Boolean).join(" | ")}));return{heading:e,cols:r.join(","),rows:a.join(","),gap:i,cells:s}}};var Ht=new Map([Ue,Qe,et,tt,nt,rt,it,at,st,ot,dt,pt,ut,ft,mt,ht,gt,bt,yt,xt,wt,kt,vt,$t,St,zt,Tt,Ct,Et,Rt,At,It,Ot,Pt,Lt,Nt,jt].map(t=>[t.kind,t]));function Bt(t){let e=Ht.get(t);if(!e)throw new Error(`catalog: no citizen named "${t}" \u2014 the known kinds are: ${ir().join(", ")}`);return e}function ir(){return[...Ht.keys()]}var he={beauty:{label:"Beauty & Bridal",light:{paper:"#faf6f1",ink:"#2b2420",soft:"#6f6259",accent:"#9c5a4c","accent-soft":"rgba(156,90,76,.14)",line:"rgba(43,36,32,.16)",card:"#fffdf9"},dark:{paper:"#191412",ink:"#ede4da",soft:"#a89a8e",accent:"#d29486","accent-soft":"rgba(210,148,134,.13)",line:"rgba(237,228,218,.18)",card:"#221b18"}},interiors:{label:"Interiors & Spaces",light:{paper:"#f4f1ea",ink:"#3b3126",soft:"#857b6e",accent:"#a98d5f","accent-soft":"rgba(169,141,95,.15)",line:"rgba(59,49,38,.18)",card:"#fffdf6"},dark:{paper:"#1c1915",ink:"#e4dcc8",soft:"#a39a8a",accent:"#c9ae7c","accent-soft":"rgba(201,174,124,.14)",line:"rgba(228,220,200,.2)",card:"#262119"}},wellness:{label:"Nutrition & Mind",light:{paper:"#f5f7f2",ink:"#26332b",soft:"#66756c",accent:"#4f7a5e","accent-soft":"rgba(79,122,94,.14)",line:"rgba(38,51,43,.17)",card:"#fdfefb"},dark:{paper:"#151b17",ink:"#e2e8df",soft:"#93a298",accent:"#8fb99e","accent-soft":"rgba(143,185,158,.13)",line:"rgba(226,232,223,.19)",card:"#1c2420"}},coaching:{label:"Coaching & Movement",light:{paper:"#faf7f0",ink:"#23211c",soft:"#6e6a60",accent:"#a07d22","accent-soft":"rgba(160,125,34,.15)",line:"rgba(35,33,28,.16)",card:"#fffdf7"},dark:{paper:"#181613",ink:"#ece7da",soft:"#a29b8c",accent:"#d3ac4e","accent-soft":"rgba(211,172,78,.14)",line:"rgba(236,231,218,.19)",card:"#201d18"}},bakes:{label:"Bakes & Cakes",light:{paper:"#fbf6ec",ink:"#35281e",soft:"#77664f",accent:"#b4763b","accent-soft":"rgba(180,118,59,.15)",line:"rgba(53,40,30,.17)",card:"#fffdf6"},dark:{paper:"#1a1410",ink:"#f0e6d6",soft:"#a8977f",accent:"#d19a5e","accent-soft":"rgba(209,154,94,.14)",line:"rgba(240,230,214,.19)",card:"#241b14"}},estates:{label:"Real Estate",light:{paper:"#f7f6f3",ink:"#262b31",soft:"#68707a",accent:"#8c7a54","accent-soft":"rgba(140,122,84,.15)",line:"rgba(38,43,49,.16)",card:"#fefdfb"},dark:{paper:"#16191c",ink:"#e5e7e4",soft:"#98a1a8",accent:"#c0aa78","accent-soft":"rgba(192,170,120,.14)",line:"rgba(229,231,228,.19)",card:"#1d2125"}},atelier:{label:"Fashion & Atelier",light:{paper:"#fbfaf8",ink:"#1e1c1a",soft:"#6c6862",accent:"#7a3b3b","accent-soft":"rgba(122,59,59,.13)",line:"rgba(30,28,26,.15)",card:"#ffffff"},dark:{paper:"#171514",ink:"#ece8e2",soft:"#a29c93",accent:"#c07a6f","accent-soft":"rgba(192,122,111,.13)",line:"rgba(236,232,226,.18)",card:"#201d1b"}},education:{label:"Tutors & Learning",light:{paper:"#f8f7f2",ink:"#2a2d33",soft:"#6a6f78",accent:"#46617a","accent-soft":"rgba(70,97,122,.14)",line:"rgba(42,45,51,.16)",card:"#fefdfb"},dark:{paper:"#16181b",ink:"#e4e6ea",soft:"#99a0ab",accent:"#8ba6c0","accent-soft":"rgba(139,166,192,.14)",line:"rgba(228,230,234,.19)",card:"#1d2024"}},pets:{label:"Pets & Care",light:{paper:"#f7f5ef",ink:"#2e2a22",soft:"#6f6a5c",accent:"#5a6b3f","accent-soft":"rgba(90,107,63,.14)",line:"rgba(46,42,34,.16)",card:"#fefcf7"},dark:{paper:"#171612",ink:"#eae6da",soft:"#a19a88",accent:"#a9ba80","accent-soft":"rgba(169,186,128,.13)",line:"rgba(234,230,218,.18)",card:"#201e18"}},therapy:{label:"Psychologists",light:{paper:"#f6f7f5",ink:"#242a2b",soft:"#5f6b6b",accent:"#3f6b63","accent-soft":"rgba(63,107,99,.14)",line:"rgba(36,42,43,.16)",card:"#fdfefd"},dark:{paper:"#151a1a",ink:"#e3e9e8",soft:"#93a3a1",accent:"#7fb0a6","accent-soft":"rgba(127,176,166,.13)",line:"rgba(227,233,232,.19)",card:"#1b2222"}}};var M=t=>t===void 0?"0":typeof t=="number"?`${t}px`:t,Se=["header","sidebar-left","main","sidebar-right","footer"],Pe=t=>t.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),Wt=he,Oe=t=>t.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),qt={single:"minmax(0, 1fr)","with-left-sidebar":"minmax(0, 280px) minmax(0, 1fr)","with-right-sidebar":"minmax(0, 1fr) minmax(0, 280px)","both-sidebars":"minmax(0, 240px) minmax(0, 1fr) minmax(0, 240px)"};function Mt(t){return t==="header"?"header":t==="main"?"main":t==="sidebar-left"||t==="sidebar-right"?"aside":"div"}var ar=t=>{let e=t?.entrance;if(e!==void 0)return typeof e=="string"?{preset:e}:e},sr=t=>{let e=t.target;return e&&e!=="self"?e:""};function or(t,e){switch(t.preset){case"expand":return`transform:scale(var(--nn-${e}-scale,1.05))`;case"shrink":return`transform:scale(var(--nn-${e}-scale,.95))`;case"skew":return`transform:skewX(var(--nn-${e}-angle,8deg))`;case"rotate":return`transform:rotate(var(--nn-${e}-angle,8deg))`;case"move":return`transform:translate(calc(cos(var(--nn-${e}-dir,0deg)) * var(--nn-${e}-dist,16px)), calc(sin(var(--nn-${e}-dir,0deg)) * var(--nn-${e}-dist,16px)))`;case"twist":return`transform:rotate(var(--nn-${e}-angle,8deg)) scale(var(--nn-${e}-scale,1.04))`;case"fade":return"opacity:.35";case"appear":return"opacity:1";case"color":return"background-color:var(--accent,currentColor)"}}var lr={rise:"@keyframes nn-ent-rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}",fade:"@keyframes nn-ent-fade{from{opacity:0}to{opacity:1}}",zoom:"@keyframes nn-ent-zoom{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}",slide:"@keyframes nn-ent-slide{from{opacity:0;transform:translateX(-28px)}to{opacity:1;transform:none}}",spin:"@keyframes nn-ent-spin{from{opacity:0;transform:rotate(var(--nn-ent-dir,180deg)) scale(.92)}to{opacity:1;transform:none}}",flip:"@keyframes nn-ent-flip{from{opacity:0;transform:perspective(600px) rotateY(var(--nn-ent-dir,90deg))}to{opacity:1;transform:none}}",expand:"@keyframes nn-ent-expand{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}",shrink:"@keyframes nn-ent-shrink{from{opacity:0;transform:scale(1.08)}to{opacity:1;transform:none}}"};function cr(t,e,n,r="main"){let a=new Map;return(t??[]).map(i=>{if(i.hidden)return null;let s=e(i.kind),m=i.variant??s.variants[0]??"",h=(a.get(i.kind)??0)+1;a.set(i.kind,h);let R=i.label===void 0?"":` label="${encodeURIComponent(i.label)}"`,O=i.size?.w===void 0?"":` w="${i.size.w}"`,z=i.size?.h===void 0?"":` h="${i.size.h}"`,Y=i.style===void 0?"":` style="${encodeURIComponent(JSON.stringify(i.style))}"`,q=i.pos===void 0?"":` pos="${encodeURIComponent(JSON.stringify(i.pos))}"`,F=i.grid===void 0?"":` grid="${encodeURIComponent(JSON.stringify(i.grid))}"`,N=i.bp===void 0?"":` bp="${encodeURIComponent(JSON.stringify(i.bp))}"`,B=i.bind===void 0||Object.keys(i.bind).length===0?"":` bind="${encodeURIComponent(JSON.stringify(i.bind))}"`,k=[];if(i.size?.w!==void 0&&k.push(`width:${i.size.w}px`,"margin-inline:auto"),i.size?.h!==void 0&&k.push(`height:${i.size.h}px`),i.pos?k.push(i.style?.absolutized?"position:absolute":"position:relative",`left:${i.pos.x}px`,`top:${i.pos.y}px`):i.style?.absolutized&&k.push("position:absolute","left:0px","top:0px"),i.grid&&((i.grid.c!==void 0||i.grid.span!==void 0)&&k.push(`grid-column:${i.grid.c??"auto"} / span ${i.grid.span??12}`),(i.grid.r!==void 0||i.grid.rspan!==void 0)&&k.push(`grid-row:${i.grid.r??"auto"} / span ${i.grid.rspan??1}`)),i.style?.align&&k.push(`text-align:${i.style.align}`),i.style?.valign&&k.push(`align-self:${i.style.valign}`),i.style?.width!==void 0?k.push(`max-width:${i.style.width}px`,"margin-inline:auto"):i.style?.stretch&&k.push("max-width:100%","margin-inline:auto"),i.style?.padSides){let l=i.style.padSides;k.push(`padding:${M(l.t)} ${M(l.r)} ${M(l.b)} ${M(l.l)}`)}else i.style?.pad!==void 0&&k.push(`padding:${M(i.style.pad)}`);if(i.style?.dock==="left"&&(i.style.width!==void 0||i.style.stretch)?k.push("margin-left:0","margin-right:auto"):i.style?.dock==="right"&&(i.style.width!==void 0||i.style.stretch)?k.push("margin-left:auto","margin-right:0"):i.style?.dock==="center"&&(i.style.width!==void 0||i.style.stretch)&&k.push("margin-inline:auto"),i.style?.fontSize!==void 0&&k.push(`font-size:${i.style.fontSize}px`),i.style?.fontWeight!==void 0&&k.push(`font-weight:${i.style.fontWeight}`),i.style?.textColor&&k.push(`color:${i.style.textColor}`),i.style?.bg&&k.push(`background:${i.style.bg}`),i.style?.fontFamily&&k.push(`font-family:${i.style.fontFamily}`),i.style?.opacity!==void 0&&k.push(`opacity:${i.style.opacity/100}`),i.style?.z!==void 0&&k.push(`z-index:${i.style.z}`),i.style?.lineHeight!==void 0&&k.push(`line-height:${i.style.lineHeight}`),i.style?.letterSpacing!==void 0&&k.push(`letter-spacing:${i.style.letterSpacing}px`),i.style?.textTransform&&k.push(`text-transform:${i.style.textTransform}`),i.style?.radiusCorners){let l=i.style.radiusCorners;k.push(`border-radius:${l.tl??0}px ${l.tr??0}px ${l.br??0}px ${l.bl??0}px`)}else i.style?.radius!==void 0&&k.push(`border-radius:${i.style.radius}px`);if(i.style?.borderSides){let l=i.style.borderSides;k.push(`border-width:${l.t??0}px ${l.r??0}px ${l.b??0}px ${l.l??0}px`),k.push(`border-style:${i.style.borderStyle??"solid"}`),k.push(`border-color:${i.style.borderColor??"currentColor"}`)}else i.style?.borderWidth&&k.push(`border:${i.style.borderWidth}px solid ${i.style.borderColor??"currentColor"}`);if(i.style?.shadow){let l=i.style.shadow;k.push(`box-shadow:${l.x??0}px ${l.y??2}px ${l.blur??8}px ${l.spread??0}px ${l.color??"rgba(0,0,0,.16)"}`)}else i.style?.shadowBlur&&k.push(`box-shadow:0 2px ${i.style.shadowBlur}px rgba(0,0,0,.16)`);if(i.style?.marginSides){let l=i.style.marginSides;k.push(`margin:${M(l.t)} ${M(l.r)} ${M(l.b)} ${M(l.l)}`)}else i.style?.margin!==void 0&&k.push(`margin-bottom:${M(i.style.margin)}`);let T=i.style?.fx,V=`${r}-${i.kind}-${h}`,P=[],g=[],d=[];if(T){d.push(`data-nn-fx-scope="${V}"`);let l=ar(T);if(l){let x=l.duration??.7,w=l.delay??0,A=l.easing??"ease-out",ie=l.direction??(l.preset==="flip"?90:l.preset==="spin"?180:0);P.push(`--nn-ent-d:${x}s`,`--nn-ent-delay:${w}s`,`--nn-ent-ease:${A}`,`--nn-ent-dir:${ie}deg`),g.push(`@media (prefers-reduced-motion: no-preference){${lr[l.preset]}[data-nn-fx-scope="${V}"]{animation:nn-ent-${l.preset} var(--nn-ent-d,.7s) var(--nn-ent-ease,ease-out) var(--nn-ent-delay,0s) both}}`)}for(let[x,w]of[["hover",T.hover],["click",T.click]]){if(!w)continue;let A=x==="hover"?"hv":"cl",ie=w.duration??.3,me=w.delay??0,ge=w.easing??"ease-out",be=w.scale!==void 0?w.scale/100:w.preset==="shrink"?.95:w.preset==="expand"?1.05:1.04,ze=w.angle??8,Te=w.distance??16,we=w.direction??0;P.push(`--nn-${A}-d:${ie}s`,`--nn-${A}-delay:${me}s`,`--nn-${A}-ease:${ge}`,`--nn-${A}-scale:${be}`,`--nn-${A}-angle:${ze}deg`,`--nn-${A}-dist:${Te}px`,`--nn-${A}-dir:${we}deg`);let ke=sr(w),de=ke?`[data-nn-fx-scope="${V}"] ${ke}`:`[data-nn-fx-scope="${V}"]`,Ce=or(w,A),Ee=`transition:transform var(--nn-${A}-d,.3s) var(--nn-${A}-ease,ease-out) var(--nn-${A}-delay,0s),opacity var(--nn-${A}-d,.3s) var(--nn-${A}-ease,ease-out) var(--nn-${A}-delay,0s),background-color var(--nn-${A}-d,.3s) var(--nn-${A}-ease,ease-out) var(--nn-${A}-delay,0s)`;if(x==="hover")(w.trigger??"start")==="reset"?(g.push(`${de}{${Ee};${Ce}}`),g.push(`${de}:hover{transform:none;opacity:1;background-color:inherit}`)):(w.preset==="appear"&&g.push(`${de}{opacity:.3}`),g.push(`${de}{${Ee}}`),g.push(`${de}:hover{${Ce}}`));else{let Be=w.trigger??"toggle";d.push(`data-nn-click="${Be}"`),ke&&d.push(`data-nn-click-target="${ke}"`),w.preset==="appear"&&g.push(`${de}:not(.nn-fx-on){opacity:.3}`),g.push(`${de}{${Ee}}`),g.push(`${de}.nn-fx-on{${Ce}}`)}}if(T.reveal){let x=T.reveal===!0?{}:T.reveal,w=x.type??"in",A=x.preset??"rise",ie=x.duration??.7,me=x.delay??0,ge=x.easing??"ease-out",be=x.distance??(A==="fade"?0:A==="slide"?32:24),ze=x.scale!==void 0?x.scale/100:A==="zoom"?.92:1,Te=x.direction??90,we=x.area??[0,50];P.push(`--nn-rev-d:${ie}s`,`--nn-rev-delay:${me}s`,`--nn-rev-ease:${ge}`,`--nn-rev-dist:${be}px`,`--nn-rev-scale:${ze}`,`--nn-rev-dir:${Te}deg`),d.push("data-nn-reveal",`data-nn-rev-type="${w}"`,`data-nn-rev-area-a="${we[0]}"`,`data-nn-rev-area-b="${we[1]}"`),g.push(`@media (prefers-reduced-motion: no-preference){[data-nn-fx-scope="${V}"]{transition:opacity var(--nn-rev-d,.7s) var(--nn-rev-ease,ease-out) var(--nn-rev-delay,0s),transform var(--nn-rev-d,.7s) var(--nn-rev-ease,ease-out) var(--nn-rev-delay,0s)}.nn-rev-hidden[data-nn-fx-scope="${V}"]{opacity:0;animation:none;transform:translate(calc(cos(var(--nn-rev-dir,90deg)) * var(--nn-rev-dist,24px)), calc(sin(var(--nn-rev-dir,90deg)) * var(--nn-rev-dist,24px))) scale(var(--nn-rev-scale,.92))}}`)}}let b=k.length||P.length?` style="${k.concat(P).join(";")}"`:"",E=d.length?" "+d.join(" "):"",p=g.length?`<style data-nn-fx>${g.join("")}</style>`:"",$=s,f={...typeof $.defaults=="function"?$.defaults():$.defaults??{},...i.props??{}};if(i.bind&&n){let l={...i.props};for(let[x,w]of Object.entries(i.bind)){let A=n.find(ie=>ie.name===w);A&&(l[x]=A.records.map(ie=>{let me={};for(let[ge,be]of Object.entries(ie))me[ge]=String(be??"");return me}))}f=l}let L=s.render(f,m),C=i.style?.ts?Pe(String(i.style.ts)):null,fe=b||C||E?L.replace(/(<(?:section|div|header|footer|nav|article|main|figure|aside|blockquote|p|h[1-6]|dl|ul|ol)\b)([^>]*)/,(l,x,w)=>{let A=w;if(C){let ie=A.match(/\s*class="([^"]*)"/);ie?A=A.replace(ie[0],` class="${ie[1]} nn-ts-${C}"`):A=` class="nn-ts-${C}"`+A}return x+(b??"")+A+E}):L,y=[],_=l=>{let x=[];if(!l)return x;if(l.align&&x.push(`text-align:${l.align}`),l.valign&&x.push(`align-self:${l.valign}`),l.width!==void 0&&x.push(`max-width:${l.width}px`,"margin-inline:auto"),l.padSides){let w=l.padSides;x.push(`padding:${M(w.t)} ${M(w.r)} ${M(w.b)} ${M(w.l)}`)}else l.pad!==void 0&&x.push(`padding:${M(l.pad)}`);if(l.fontSize!==void 0&&x.push(`font-size:${l.fontSize}px`),l.fontWeight!==void 0&&x.push(`font-weight:${l.fontWeight}`),l.textColor&&x.push(`color:${l.textColor}`),l.bg&&x.push(`background:${l.bg}`),l.fontFamily&&x.push(`font-family:${l.fontFamily}`),l.borderSides){let w=l.borderSides;x.push(`border-width:${w.t??0}px ${w.r??0}px ${w.b??0}px ${w.l??0}px`),x.push(`border-style:${l.borderStyle??"solid"}`),x.push(`border-color:${l.borderColor??"currentColor"}`)}else l.borderWidth&&x.push(`border:${l.borderWidth}px solid ${l.borderColor??"currentColor"}`);if(l.radiusCorners){let w=l.radiusCorners;x.push(`border-radius:${w.tl??0}px ${w.tr??0}px ${w.br??0}px ${w.bl??0}px`)}else l.radius!==void 0&&x.push(`border-radius:${l.radius}px`);if(l.shadow){let w=l.shadow;x.push(`box-shadow:${w.x??0}px ${w.y??2}px ${w.blur??8}px ${w.spread??0}px ${w.color??"rgba(0,0,0,.16)"}`)}else l.shadowBlur&&x.push(`box-shadow:0 2px ${l.shadowBlur}px rgba(0,0,0,.16)`);if(l.lineHeight!==void 0&&x.push(`line-height:${l.lineHeight}`),l.letterSpacing!==void 0&&x.push(`letter-spacing:${l.letterSpacing}px`),l.textTransform&&x.push(`text-transform:${l.textTransform}`),l.opacity!==void 0&&x.push(`opacity:${l.opacity/100}`),l.z!==void 0&&x.push(`z-index:${l.z}`),l.marginSides){let w=l.marginSides;x.push(`margin:${M(w.t)} ${M(w.r)} ${M(w.b)} ${M(w.l)}`)}else l.margin!==void 0&&x.push(`margin-bottom:${M(l.margin)}`);return l.size?.w!==void 0&&x.push(`width:${l.size.w}px`,"margin-inline:auto"),l.size?.h!==void 0&&x.push(`height:${l.size.h}px`),l.pos&&x.push("position:relative",`left:${l.pos.x??0}px`,`top:${l.pos.y??0}px`),l.grid&&((l.grid.c!==void 0||l.grid.span!==void 0)&&x.push(`grid-column:${l.grid.c??"auto"} / span ${l.grid.span??12}`),(l.grid.r!==void 0||l.grid.rspan!==void 0)&&x.push(`grid-row:${l.grid.r??"auto"} / span ${l.grid.rspan??1}`)),x},D=(l,x)=>{let w=_(l);return w.length?`@media (max-width:${x}px){#${i.kind}-${h}{${w.join(";")}}}`:""};i.bp?.tablet&&y.push(D(i.bp.tablet,768)),i.bp?.mobile&&y.push(D(i.bp.mobile,390));let U=y.length?`<style>${y.join("")}</style>`:"";return`<!--nn-section:${i.kind}:${m}:id="${i.kind}-${h}"${R}${O}${z}${Y}${q}${F}${N}${B}-->
${U}${p}${fe}
<!--/nn-section-->`}).filter(i=>i!==null).join(`
`)}function Vt(t,e){let n=t.theme??"beauty",r=Wt[n]??Wt.beauty,a=g=>Object.entries(g).map(([d,b])=>`--${d}:${b}`).join(";"),i=t.palette?Object.entries(t.palette).filter(([g,d])=>g in r.light&&d!==r.light[g]).map(([g,d])=>`--${g}:${d}`):[],s=t.design,m=s?.swatches?.length?s.swatches.map(g=>`--sw-${Pe(g.name)}:${g.color}`).join(";"):"",h=Object.values(t.slots).flat(),R=h.some(g=>g.style?.fx?.click!==void 0),O=h.some(g=>g.style?.fx?.reveal!==void 0),z=R||O?"<script data-nn-fx>(function(){"+(O?'var els=[].slice.call(document.querySelectorAll("[data-nn-reveal]"));if(els.length&&("IntersectionObserver" in window)){els.forEach(function(el){el.classList.add("nn-rev-hidden");var type=el.getAttribute("data-nn-rev-type")||"in";var a=parseFloat(el.getAttribute("data-nn-rev-area-a")||"0")||0;var b=parseFloat(el.getAttribute("data-nn-rev-area-b")||"50");b=(b===b)?b:50;var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.remove("nn-rev-hidden")}else if(type==="out"){en.target.classList.add("nn-rev-hidden")}})},{rootMargin:"-"+(100-b)+"% 0px -"+a+"% 0px",threshold:0});io.observe(el)})}':"")+(R?'document.addEventListener("click",function(e){var root=e.target&&e.target.closest?e.target.closest("[data-nn-click]"):null;if(!root)return;var mode=root.getAttribute("data-nn-click");var sel=root.getAttribute("data-nn-click-target")||"";var target=sel?root.querySelector(sel):root;if(!target)return;if(mode==="toggle")target.classList.toggle("nn-fx-on");else if(mode==="start")target.classList.add("nn-fx-on");else if(mode==="reset")target.classList.remove("nn-fx-on")});':"")+"})();<\/script>":"",Y=s?.textStyles?.length?"<style data-nn-ts>"+s.textStyles.map(g=>{let d=[];return g.fontFamily&&d.push(`font-family:${g.fontFamily}`),g.fontSize!==void 0&&d.push(`font-size:${g.fontSize}px`),g.fontWeight!==void 0&&d.push(`font-weight:${g.fontWeight}`),g.textColor&&d.push(`color:${g.textColor}`),g.lineHeight!==void 0&&d.push(`line-height:${g.lineHeight}`),d.length?`.nn-ts-${Pe(g.name)}{${d.join(";")}}`:""}).filter(Boolean).join("")+"</style>":"",q=Object.entries(ne).map(([g,d],b)=>`@media (max-width:${d}px){.nn-page{--nn-pad:${18-b*2}px}}`).join(`
`),F=qt[t.layout]??qt.single,N=g=>{let d=cr(t.slots[g],e,t.collections,g);return d?`<!--nn-slot:${g}-->
<${Mt(g)} class="nn-slot" data-slot="${g}">
${d}
</${Mt(g)}>
<!--/nn-slot:${g}-->`:""},B=g=>(t.slots[g]?.length??0)>0,k=N("header"),T=[];B("sidebar-left")&&T.push(N("sidebar-left")),T.push(N("main")),B("sidebar-right")&&T.push(N("sidebar-right"));let V=t.layout==="single"?T.join(`
`):`<div class="nn-shell">
${T.join(`
`)}
</div>`,P=N("footer");return`<!DOCTYPE html>
<html lang="en" data-theme-domain="${Oe(n)}" data-layout="${t.layout}"${s&&(s.textStyles?.length||s.swatches?.length)?` data-design="${encodeURIComponent(JSON.stringify(s))}"`:""}${t.collections?.length?` data-collections="${encodeURIComponent(JSON.stringify(t.collections))}"`:""}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${Oe(t.title)}</title>
${t.custom?.head?`<!--nn-head-->
${t.custom.head}
<!--/nn-head-->`:""}
${t.description?`<meta name="description" content="${Oe(t.description)}">
`:""}<meta name="theme-color" content="${r.light.paper}">
<style>
@layer nn-page {
  :root {
    color-scheme: light;
    ${a(r.light)}${i.length?";"+i.join(";"):""}${m?";"+m:""}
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
  .nn-shell { display: grid; grid-template-columns: ${F}; gap: 28px; align-items: start; }
  .nn-slot { min-width: 0; position: relative; display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); } /* ISSUE-38: the containing block for the absolutized. B-2: the slot IS the 12-track canvas. */
  .nn-slot > * { grid-column: 1 / -1; min-width: 0; } /* B-2: a section spans all 12 tracks unless it carries a grid placement (an inline grid-column beats this rule) */
  @media (max-width: ${ne.sm}px) {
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
    @media (max-width: ${ne.xs}px) { section.hero { grid-template-columns: 1fr; } }
  }
  ${q}
}
</style>
</head>
<body>
<div class="nn-page">
${k}
${V}
${P}
</div>
${Y}${z}${t.custom?.body?`
<!--nn-body-->
${t.custom.body}
<!--/nn-body-->`:""}
</body>
</html>
`}var ce=class extends Error{constructor(e){super(e),this.name="ParseError"}};function dr(t){return typeof t=="object"&&t!==null&&!Array.isArray(t)}function j(t,e){if(!dr(t))throw new ce(`${e}: expected an object, got ${Le(t)}`);return t}function Le(t){return t===null?"null":Array.isArray(t)?"an array":typeof t}function H(t,e,n={}){if(typeof t!="string")throw new ce(`${e}: expected a string, got ${Le(t)}`);if(n.max!==void 0&&t.length>n.max)throw new ce(`${e}: longer than ${n.max} characters`);if(n.pattern!==void 0&&!n.pattern.test(t))throw new ce(`${e}: malformed`);return t}function pe(t,e){if(!Array.isArray(t))throw new ce(`${e}: expected an array, got ${Le(t)}`);return t}function Ne(t,e,n={}){return H(t[e],e,n)}function Fe(t,e,n={}){return t[e]===void 0?void 0:H(t[e],e,n)}var _t=["single","with-left-sidebar","with-right-sidebar","both-sidebars"],xe=(t,e,n)=>{if(typeof t=="number"){if(!Number.isFinite(t)||t<0||t>n)throw new TypeError(`${e}: expected 0-${n}`);return t}let r=H(t,e,{max:24});if(!/^-?\d*\.?\d+(px|%|rem|em|vw|vh)$/.test(r))throw new TypeError(`${e}: expected a number or a CSS length (px/%/rem/em/vw/vh)`);return r},ue=(t,e,n,r=["t","r","b","l"])=>{let a=j(t,e),i={};for(let s of r)a[s]!==void 0&&(i[s]=xe(a[s],`${e}.${s}`,n));return i},pr=/^(#[0-9a-fA-F]{3,8}|var\(--[a-z0-9-]+\)|[a-z][a-z0-9 ,().%\/#-]*)$/i,De=(t,e)=>{let n=H(t,e,{max:200});if(!pr.test(n))throw new TypeError(`${e}: expected a color, a var, or a gradient`);return n},te=(t,e,n)=>{let r=H(t,e,{max:12});if(!n.includes(r))throw new TypeError(`${e}: expected ${n.join("|")}`);return r},je=["linear","ease","ease-in","ease-out","ease-in-out"],Ut=["rise","fade","zoom","slide","spin","flip","expand","shrink"],ur=["expand","shrink","skew","rotate","move","twist","fade","appear","color"],fr=["rise","fade","zoom","slide"],X=(t,e,n,r)=>{if(typeof t!="number"||!Number.isFinite(t)||t<n||t>r)throw new TypeError(`${e}: expected ${n}-${r}`);return t},mr=(t,e)=>{let n=H(t,e,{max:60});if(n!=="self"&&!/^\.[A-Za-z][A-Za-z0-9_-]*$/.test(n))throw new TypeError(`${e}: expected "self" or a single class selector (.name)`);return n},Gt=(t,e,n)=>{let r=j(t,e),a={preset:te(r.preset,`${e}.preset`,ur)};return r.trigger!==void 0&&(a.trigger=te(r.trigger,`${e}.trigger`,n?["start","reset","toggle"]:["start","reset"])),r.target!==void 0&&(a.target=mr(r.target,`${e}.target`)),r.direction!==void 0&&(a.direction=X(r.direction,`${e}.direction`,-360,360)),r.duration!==void 0&&(a.duration=X(r.duration,`${e}.duration`,0,20)),r.delay!==void 0&&(a.delay=X(r.delay,`${e}.delay`,0,20)),r.easing!==void 0&&(a.easing=te(r.easing,`${e}.easing`,je)),r.scale!==void 0&&(a.scale=X(r.scale,`${e}.scale`,0,400)),r.angle!==void 0&&(a.angle=X(r.angle,`${e}.angle`,-360,360)),r.distance!==void 0&&(a.distance=X(r.distance,`${e}.distance`,0,2e3)),a},hr=(t,e)=>{if(typeof t=="string")return{preset:te(t,e,Ut)};let n=j(t,e),r={preset:te(n.preset,`${e}.preset`,Ut)};return n.direction!==void 0&&(r.direction=X(n.direction,`${e}.direction`,-360,360)),n.duration!==void 0&&(r.duration=X(n.duration,`${e}.duration`,0,20)),n.delay!==void 0&&(r.delay=X(n.delay,`${e}.delay`,0,20)),n.easing!==void 0&&(r.easing=te(n.easing,`${e}.easing`,je)),r},gr=(t,e)=>{if(t===!0)return!0;let n=j(t,e),r={};if(n.type!==void 0&&(r.type=te(n.type,`${e}.type`,["in","out"])),n.preset!==void 0&&(r.preset=te(n.preset,`${e}.preset`,fr)),n.direction!==void 0&&(r.direction=X(n.direction,`${e}.direction`,-360,360)),n.scale!==void 0&&(r.scale=X(n.scale,`${e}.scale`,0,400)),n.distance!==void 0&&(r.distance=X(n.distance,`${e}.distance`,0,2e3)),n.duration!==void 0&&(r.duration=X(n.duration,`${e}.duration`,0,20)),n.delay!==void 0&&(r.delay=X(n.delay,`${e}.delay`,0,20)),n.easing!==void 0&&(r.easing=te(n.easing,`${e}.easing`,je)),n.area!==void 0){let a=pe(n.area,`${e}.area`);if(a.length!==2)throw new TypeError(`${e}.area: expected [from, to]`);let i=X(a[0],`${e}.area[0]`,0,100),s=X(a[1],`${e}.area[1]`,0,100);if(i>s)throw new TypeError(`${e}.area: expected from \u2264 to`);r.area=[i,s]}return r},Jt=(t,e)=>{let n=j(t,e),r={},a=(i,s,m)=>{let h=n[i];if(h!==void 0){if(typeof h!="number"||!Number.isFinite(h)||h<s||h>m)throw new TypeError(`${e}.${i}: expected ${s}-${m}`);r[i]=h}};return a("x",-200,200),a("y",-200,200),a("blur",0,300),a("spread",-100,200),n.color!==void 0&&(r.color=De(n.color,`${e}.color`)),r};function br(t){let e=j(t,"slots");for(let r of Object.keys(e))if(!Se.some(a=>a===r))throw new TypeError(`slots.${r}: unknown slot id (expected one of ${Se.join(" | ")})`);let n={};for(let r of Se){let a=e[r];a!==void 0&&(n[r]=pe(a,`slots.${r}`).map((i,s)=>{let m=j(i,`slots.${r}[${s}]`),h=H(m.kind,`slots.${r}[${s}].kind`,{max:60}),R=m.variant===void 0?void 0:H(m.variant,`slots.${r}[${s}].variant`,{max:40}),O=j(m.props,`slots.${r}[${s}].props`),z={kind:h,props:O};R!==void 0&&(z.variant=R);let Y=m.id===void 0?void 0:H(m.id,`slots.${r}[${s}].id`,{max:60});Y!==void 0&&(z.id=Y);let q=m.label===void 0?void 0:H(m.label,`slots.${r}[${s}].label`,{max:200});q!==void 0&&(z.label=q);let F=m.hidden;if(F!==void 0){if(F!==!0)throw new TypeError(`slots.${r}[${s}].hidden: expected true when present`);z.hidden=!0}let N=m.locked;if(N!==void 0){if(N!==!0)throw new TypeError(`slots.${r}[${s}].locked: expected true when present`);z.locked=!0}let B=m.size;if(B!==void 0){let d=j(B,`slots.${r}[${s}].size`),b={};for(let E of["w","h"]){let p=d[E];if(p!==void 0){if(typeof p!="number"||!Number.isFinite(p)||p<120||p>5e3)throw new TypeError(`slots.${r}[${s}].size.${E}: expected 120-5000`);b[E]=p}}Object.keys(b).length&&(z.size=b)}let k=m.pos;if(k!==void 0){let d=j(k,`slots.${r}[${s}].pos`),b=d.x,E=d.y,p=$=>typeof $=="number"&&Number.isFinite($)&&Math.abs($)<=4e3;if(!p(b)||!p(E))throw new TypeError(`slots.${r}[${s}].pos: expected x/y within \xB14000`);z.pos={x:b,y:E}}let T=m.grid;if(T!==void 0){let d=j(T,`slots.${r}[${s}].grid`),b={},E=(p,$,S,f)=>{if(p!==void 0){if(typeof p!="number"||!Number.isInteger(p)||p<$||p>S)throw new TypeError(`slots.${r}[${s}].grid.${f}: expected ${$}-${S}`);b[f]=p}};E(d.c,1,12,"c"),E(d.span,1,12,"span"),E(d.r,1,200,"r"),E(d.rspan,1,200,"rspan"),Object.keys(b).length&&(z.grid=b)}let V=m.style;if(V!==void 0){let d=j(V,`slots.${r}[${s}].style`),b={},E=["left","center","right"];if(d.align!==void 0){let f=H(d.align,`slots.${r}[${s}].style.align`,{max:6});if(!E.includes(f))throw new TypeError(`slots.${r}[${s}].style.align: expected left|center|right`);b.align=f}if(d.ts!==void 0&&(b.ts=H(d.ts,`slots.${r}[${s}].style.ts`,{max:60})),d.dock!==void 0){let f=H(d.dock,`slots.${r}[${s}].style.dock`,{max:6});if(!["left","center","right"].includes(f))throw new TypeError(`slots.${r}[${s}].style.dock: expected left|center|right`);b.dock=f}if(d.stretch!==void 0){if(d.stretch!==!0)throw new TypeError(`slots.${r}[${s}].style.stretch: expected true when present`);b.stretch=!0}if(d.absolutized!==void 0){if(d.absolutized!==!0)throw new TypeError(`slots.${r}[${s}].style.absolutized: expected true when present`);b.absolutized=!0}if(d.fx!==void 0){let f=`slots.${r}[${s}].style.fx`,L=j(d.fx,f),C={};L.entrance!==void 0&&(C.entrance=hr(L.entrance,`${f}.entrance`)),L.hover!==void 0&&(C.hover=Gt(L.hover,`${f}.hover`,!1)),L.click!==void 0&&(C.click=Gt(L.click,`${f}.click`,!0)),L.reveal!==void 0&&(C.reveal=gr(L.reveal,`${f}.reveal`)),Object.keys(C).length&&(b.fx=C)}if(d.padSides!==void 0){let f=ue(d.padSides,`slots.${r}[${s}].style.padSides`,400);Object.keys(f).length&&(b.padSides=f)}for(let[f,L]of[["width",2e3],["fontSize",200],["fontWeight",900]]){let C=d[f];if(C!==void 0){if(typeof C!="number"||!Number.isFinite(C)||C<=0||C>L)throw new TypeError(`slots.${r}[${s}].style.${f}: expected a sane positive number`);b[f]=C}}d.pad!==void 0&&(b.pad=xe(d.pad,`slots.${r}[${s}].style.pad`,400)),d.valign!==void 0&&(b.valign=te(d.valign,`slots.${r}[${s}].style.valign`,["top","center","bottom"]));for(let f of["textColor","bg","borderColor"]){let L=d[f];L!==void 0&&(b[f]=De(L,`slots.${r}[${s}].style.${f}`))}let p=d.z;if(p!==void 0){if(typeof p!="number"||!Number.isInteger(p)||p<0||p>999)throw new TypeError(`slots.${r}[${s}].style.z: expected an integer 0-999`);b.z=p}if(d.margin!==void 0&&(b.margin=xe(d.margin,`slots.${r}[${s}].style.margin`,400)),d.marginSides!==void 0){let f=ue(d.marginSides,`slots.${r}[${s}].style.marginSides`,400);Object.keys(f).length&&(b.marginSides=f)}for(let[f,L]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let C=d[f];if(C!==void 0){if(typeof C!="number"||!Number.isFinite(C)||C<0||C>L)throw new TypeError(`slots.${r}[${s}].style.${f}: expected a sane number`);b[f]=C}}if(d.borderSides!==void 0){let f=ue(d.borderSides,`slots.${r}[${s}].style.borderSides`,40);Object.keys(f).length&&(b.borderSides=f)}if(d.borderStyle!==void 0&&(b.borderStyle=te(d.borderStyle,`slots.${r}[${s}].style.borderStyle`,["solid","dashed","dotted","none"])),d.radiusCorners!==void 0){let f=ue(d.radiusCorners,`slots.${r}[${s}].style.radiusCorners`,200,["tl","tr","br","bl"]);Object.keys(f).length&&(b.radiusCorners=f)}if(d.shadow!==void 0){let f=Jt(d.shadow,`slots.${r}[${s}].style.shadow`);Object.keys(f).length&&(b.shadow=f)}if(d.lineHeight!==void 0){let f=d.lineHeight;if(typeof f!="number"||!Number.isFinite(f)||f<=0||f>4)throw new TypeError(`slots.${r}[${s}].style.lineHeight: expected 0-4`);b.lineHeight=f}if(d.letterSpacing!==void 0){let f=d.letterSpacing;if(typeof f!="number"||!Number.isFinite(f)||f<-20||f>60)throw new TypeError(`slots.${r}[${s}].style.letterSpacing: expected -20 to 60`);b.letterSpacing=f}d.textTransform!==void 0&&(b.textTransform=te(d.textTransform,`slots.${r}[${s}].style.textTransform`,["none","uppercase","lowercase","capitalize"]));let $=d.opacity;if($!==void 0){if(typeof $!="number"||!Number.isFinite($)||$<0||$>100)throw new TypeError(`slots.${r}[${s}].style.opacity: expected 0-100`);b.opacity=$}let S=d.fontFamily;if(S!==void 0){let f=H(S,`slots.${r}[${s}].style.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(f))throw new TypeError(`slots.${r}[${s}].style.fontFamily: expected a font family list`);b.fontFamily=f}Object.keys(b).length&&(z.style=b)}let P=m.bp;if(P!==void 0){let d=j(P,`slots.${r}[${s}].bp`),b={},E=(p,$)=>{let S={},f=["left","center","right"];if(p.align!==void 0){let y=H(p.align,`${$}.align`,{max:6});if(!f.includes(y))throw new TypeError(`${$}.align: expected left|center|right`);S.align=y}for(let[y,_]of[["width",2e3],["fontSize",200],["fontWeight",900]]){let D=p[y];if(D!==void 0){if(typeof D!="number"||!Number.isFinite(D)||D<=0||D>_)throw new TypeError(`${$}.${y}: expected a sane positive number`);S[y]=D}}if(p.pad!==void 0&&(S.pad=xe(p.pad,`${$}.pad`,400)),p.padSides!==void 0){let y=ue(p.padSides,`${$}.padSides`,400);Object.keys(y).length&&(S.padSides=y)}p.valign!==void 0&&(S.valign=te(p.valign,`${$}.valign`,["top","center","bottom"]));for(let y of["textColor","bg","borderColor"]){let _=p[y];_!==void 0&&(S[y]=De(_,`${$}.${y}`))}let L=p.z;if(L!==void 0){if(typeof L!="number"||!Number.isInteger(L)||L<0||L>999)throw new TypeError(`${$}.z: expected an integer 0-999`);S.z=L}if(p.margin!==void 0&&(S.margin=xe(p.margin,`${$}.margin`,400)),p.marginSides!==void 0){let y=ue(p.marginSides,`${$}.marginSides`,400);Object.keys(y).length&&(S.marginSides=y)}for(let[y,_]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let D=p[y];if(D!==void 0){if(typeof D!="number"||!Number.isFinite(D)||D<0||D>_)throw new TypeError(`${$}.${y}: expected a sane number`);S[y]=D}}if(p.borderSides!==void 0){let y=ue(p.borderSides,`${$}.borderSides`,40);Object.keys(y).length&&(S.borderSides=y)}if(p.borderStyle!==void 0&&(S.borderStyle=te(p.borderStyle,`${$}.borderStyle`,["solid","dashed","dotted","none"])),p.radiusCorners!==void 0){let y=ue(p.radiusCorners,`${$}.radiusCorners`,200,["tl","tr","br","bl"]);Object.keys(y).length&&(S.radiusCorners=y)}if(p.shadow!==void 0){let y=Jt(p.shadow,`${$}.shadow`);Object.keys(y).length&&(S.shadow=y)}if(p.lineHeight!==void 0){let y=p.lineHeight;if(typeof y!="number"||!Number.isFinite(y)||y<=0||y>4)throw new TypeError(`${$}.lineHeight: expected 0-4`);S.lineHeight=y}if(p.letterSpacing!==void 0){let y=p.letterSpacing;if(typeof y!="number"||!Number.isFinite(y)||y<-20||y>60)throw new TypeError(`${$}.letterSpacing: expected -20 to 60`);S.letterSpacing=y}p.textTransform!==void 0&&(S.textTransform=te(p.textTransform,`${$}.textTransform`,["none","uppercase","lowercase","capitalize"]));let C=p.opacity;if(C!==void 0){if(typeof C!="number"||!Number.isFinite(C)||C<0||C>100)throw new TypeError(`${$}.opacity: expected 0-100`);S.opacity=C}let fe=p.fontFamily;if(fe!==void 0){let y=H(fe,`${$}.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(y))throw new TypeError(`${$}.fontFamily: expected a font family list`);S.fontFamily=y}return Object.keys(S).length?S:{}};for(let p of["tablet","mobile"]){let $=d[p];if($===void 0)continue;let S=j($,`slots.${r}[${s}].bp.${p}`),f=E(S,`slots.${r}[${s}].bp.${p}`),L=S.size;if(L!==void 0){let y=j(L,`slots.${r}[${s}].bp.${p}.size`),_={};for(let D of["w","h"]){let U=y[D];if(U!==void 0){if(typeof U!="number"||!Number.isFinite(U)||U<120||U>5e3)throw new TypeError(`slots.${r}[${s}].bp.${p}.size.${D}: expected 120-5000`);_[D]=U}}Object.keys(_).length&&(f.size=_)}let C=S.pos;if(C!==void 0){let y=j(C,`slots.${r}[${s}].bp.${p}.pos`),_=y.x,D=y.y,U=l=>typeof l=="number"&&Number.isFinite(l)&&Math.abs(l)<=4e3;if(!U(_)||!U(D))throw new TypeError(`slots.${r}[${s}].bp.${p}.pos: expected x/y within \xB14000`);f.pos={x:_,y:D}}let fe=S.grid;if(fe!==void 0){let y=j(fe,`slots.${r}[${s}].bp.${p}.grid`),_={},D=(U,l,x,w)=>{if(U!==void 0){if(typeof U!="number"||!Number.isInteger(U)||U<l||U>x)throw new TypeError(`slots.${r}[${s}].bp.${p}.grid.${w}: expected ${l}-${x}`);_[w]=U}};D(y.c,1,12,"c"),D(y.span,1,12,"span"),D(y.r,1,200,"r"),D(y.rspan,1,200,"rspan"),Object.keys(_).length&&(f.grid=_)}Object.keys(f).length&&(b[p]=f)}Object.keys(b).length&&(z.bp=b)}let g=m.bind;if(g!==void 0){let d=j(g,`slots.${r}[${s}].bind`),b={};for(let[E,p]of Object.entries(d))b[H(E,`slots.${r}[${s}].bind key`,{max:60})]=H(p,`slots.${r}[${s}].bind.${E}`,{max:60});Object.keys(b).length&&(z.bind=b)}return z}))}return n}function Yt(t){try{let e=j(t,"page"),n=Ne(e,"title",{max:200}),r=Fe(e,"theme",{max:40});if(r!==void 0&&!Object.keys(he).includes(r))throw new TypeError(`theme: "${r}" is not a known world`);let a=Ne(e,"layout",{max:20}),i=_t.find(F=>F===a);if(!i)throw new TypeError(`layout: "${a}" is not a known layout (expected one of ${_t.join(" | ")})`);let s=Fe(e,"description",{max:400}),m;if(e.palette!==void 0&&e.palette!==null){let F=j(e.palette,"palette");m={};for(let[N,B]of Object.entries(F)){if(typeof B!="string")throw new TypeError(`palette.${N}: expected a string, got ${typeof B}`);m[N]=B}}let h,R=e.collections;if(R!=null){let F=pe(R,"collections"),N=new Set,B=F.map((k,T)=>{let V=j(k,`collections[${T}]`),P=H(V.name,`collections[${T}].name`,{max:60}),g=P.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(!g)throw new TypeError(`collections[${T}].name: expected a name with letters or digits`);if(N.has(g))throw new TypeError(`collections[${T}].name: "${P}" collides with another collection`);N.add(g);let d=pe(V.fields??[],`collections[${T}].fields`).map((E,p)=>H(E,`collections[${T}].fields[${p}]`,{max:30}));if(d.length===0||d.length>12)throw new TypeError(`collections[${T}].fields: expected 1-12 fields`);let b=pe(V.records??[],`collections[${T}].records`).slice(0,200).map((E,p)=>{let $=j(E,`collections[${T}].records[${p}]`),S={};for(let f of d){let L=$[f];S[f]=L===void 0?"":H(L,`collections[${T}].records[${p}].${f}`,{max:2e3})}return S});return{name:P,fields:d,records:b}});B.length&&(h=B)}let O,z=e.custom;if(z!=null){let F=j(z,"custom"),N={};for(let B of["head","body"]){let k=F[B];if(k!==void 0){let T=H(k,`custom.${B}`,{max:65536});T.trim()&&(N[B]=T)}}Object.keys(N).length&&(O=N)}let Y,q=e.design;if(q!=null){let F=j(q,"design"),N={},B=new Set,k=T=>T.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(F.textStyles!==void 0){let T=pe(F.textStyles,"design.textStyles");N.textStyles=T.map((V,P)=>{let g=j(V,`design.textStyles[${P}]`),d=H(g.name,`design.textStyles[${P}].name`,{max:60}),b=k(d);if(!b)throw new TypeError(`design.textStyles[${P}].name: expected a name with letters or digits`);if(B.has("ts:"+b))throw new TypeError(`design.textStyles[${P}].name: "${d}" collides with another token`);B.add("ts:"+b);let E={name:d};if(g.fontFamily!==void 0){let p=H(g.fontFamily,`design.textStyles[${P}].fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(p))throw new TypeError(`design.textStyles[${P}].fontFamily: expected a font family list`);E.fontFamily=p}for(let[p,$]of[["fontSize",200],["fontWeight",900]]){let S=g[p];if(S!==void 0){if(typeof S!="number"||!Number.isFinite(S)||S<=0||S>$)throw new TypeError(`design.textStyles[${P}].${p}: expected a sane positive number`);E[p]=S}}if(g.lineHeight!==void 0){let p=g.lineHeight;if(typeof p!="number"||!Number.isFinite(p)||p<.5||p>4)throw new TypeError(`design.textStyles[${P}].lineHeight: expected 0.5-4`);E.lineHeight=p}if(g.textColor!==void 0){let p=H(g.textColor,`design.textStyles[${P}].textColor`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$|^var\(--[a-z0-9-]+\)$/.test(p))throw new TypeError(`design.textStyles[${P}].textColor: expected a color, a role var, or a swatch var`);E.textColor=p}return E})}if(F.swatches!==void 0){let T=pe(F.swatches,"design.swatches");N.swatches=T.map((V,P)=>{let g=j(V,`design.swatches[${P}]`),d=H(g.name,`design.swatches[${P}].name`,{max:60}),b=k(d);if(!b)throw new TypeError(`design.swatches[${P}].name: expected a name with letters or digits`);if(B.has("sw:"+b))throw new TypeError(`design.swatches[${P}].name: "${d}" collides with another token`);B.add("sw:"+b);let E=H(g.color,`design.swatches[${P}].color`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(E))throw new TypeError(`design.swatches[${P}].color: expected a literal color`);return{name:d,color:E}})}Object.keys(N).length&&(Y=N)}return{title:n,theme:r,layout:i,slots:br(e.slots),...s!==void 0?{description:s}:{},...m!==void 0?{palette:m}:{},...Y!==void 0?{design:Y}:{},...O!==void 0?{custom:O}:{},...h!==void 0?{collections:h}:{}}}catch(e){throw e instanceof ce?new TypeError(e.message):e}}var le=(t,e)=>({law:t,message:e});function yr(t){let e=[],n=t.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]??"";if(!n)return e;let r=n.match(/<header[\s>]/i);if(!r)return e;let a=n.slice(0,r.index??0);a=a.replace(/<style[^>]*>[\s\S]*?<\/style>/gi,"").replace(/<!--[\s\S]*?-->/g,""),a=a.replace(/<a class="skip-link"[\s\S]*?<\/a>/i,"");let i=a.replace(/<[^>]+>/g,"").trim();i.length>0&&e.push(le("header",`visible content precedes the header in the body: ${i.slice(0,60)}`));let s=n.slice(r.index??0).match(/<header[^>]*>/i)?.[0]??"";return/\sstyle="[^"]*(max-)?width\s*:/i.test(s)&&e.push(le("header","the header carries an inline width constraint \u2014 its width is grammar, not style")),e}function xr(t){let e=[],n=t.replace(/<script[\s\S]*?<\/script>/gi,"");return/<h1[\s>]/i.test(n)||e.push(le("document-king","no h1 in the static markup \u2014 the name of the page is injected by script")),/<a\s[^>]*href="#[^"]+"/i.test(n)||e.push(le("document-king","no in-page link in the static markup \u2014 navigation depends on script")),(n.match(/<p[\s>]/gi)??[]).length===0&&e.push(le("document-king","no prose in the static markup \u2014 the meaning is borrowed from script")),e}function wr(t){let e=(t.match(/<h1[\s>]/gi)??[]).length;return e===1?[]:[le("single-h1",`a page announces itself once; found ${e}`)]}function kr(t,e){let n=[],a=(e??[...t.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(s=>s[1]??"").join(`
`)).replace(/@layer\s+[a-z0-9-]+\s*\{/gi,""),i=[...t.matchAll(/data-component="([a-z0-9-]+)"/gi)].map(s=>s[1]??"");for(let s of new Set(i)){let m=new RegExp(`<[^>]*data-component="${s}"[^>]*>`,"i"),h=t.match(m)?.[0]??"",R=h.match(/\bid="([^"]+)"/i)?.[1]??"",O=(h.match(/\bclass="([^"]+)"/i)?.[1]??"").split(/\s+/).filter(Boolean);if(!/container-type\s*:\s*inline-size/.test(a)){n.push(le("container",`component "${s}" has no container-type: inline-size anywhere in the stylesheet`));continue}[...a.matchAll(/([^{}]+)\{[^}]*container-type[^}]*\}/g)].some(q=>{let F=q[1]??"";return F.includes(`data-component="${s}"`)||R&&F.includes(`#${R}`)||O.some(N=>F.includes(`.${N}`))})||n.push(le("container",`component "${s}" is not covered by a container-type rule`))}return n}var vr=["https://wa.me/","https://www.instagram.com/","https://instagram.com/"];function $r(t){let e=[];for(let n of t.matchAll(/\b(?:src|href)="(https?:\/\/[^"]+)"/gi)){let r=n[1]??"",a=Math.max(t.lastIndexOf("<a ",n.index??0),t.lastIndexOf("<a	",n.index??0)),i=t.indexOf(">",n.index??0);a!==-1&&i!==-1&&t.slice(a,i).startsWith("<a ")||vr.some(m=>r.startsWith(m))||e.push(le("offline",`external subresource: ${r.slice(0,80)}`))}return e}function Sr(t,e,n){try{let r=e(t);return n(t,r)===t?[]:[le("byte","apply(extract(html)) drifted from html \u2014 the incision is not surgical")]}catch(r){return[le("byte",`the round trip threw: ${String(r).slice(0,90)}`)]}}var He={header:{statute:{id:"header",name:"The Header Stands Full Width",statement:"The header, if present, stands at the top of the body and takes the full width of the screen; its height is free, its width is grammar.",severity:"reject"},validate:t=>yr(t),checks:2},"document-king":{statute:{id:"document-king",name:"The Document Stays King",statement:"No script is ever required for a page to render its meaning; the static markup carries the name, the voice, the way in.",severity:"reject"},validate:t=>xr(t),checks:3},byte:{statute:{id:"byte",name:"The Byte Law",statement:"An edit that changes nothing writes nothing, and every edit proves its own incision: apply(extract(html)) is html, byte for byte.",severity:"reject"},validate:(t,e)=>Sr(t,e.byte.extract,e.byte.apply),checks:1,when:t=>!!t.byte},"single-h1":{statute:{id:"single-h1",name:"One Announcement",statement:"A page announces itself exactly once \u2014 one h1, no more, no fewer.",severity:"reject"},validate:t=>wr(t),checks:1},container:{statute:{id:"container",name:"Every Component Is a Container",statement:"Every declared component declares container-type: inline-size \u2014 the pot before the weather.",severity:"reject"},validate:(t,e)=>kr(t,e.css),checks:1},offline:{statute:{id:"offline",name:"The Offline Law",statement:"No external subresources; a page's meaning survives an airplane. WhatsApp and Instagram profile links are channels, not subresources.",severity:"reject"},validate:t=>$r(t),checks:2},"laws-over-taste":{statute:{id:"laws-over-taste",name:"Laws Override Taste",statement:"The laws reject; taste merely colors. Everything not forbidden is allowed, and the forbidden is small, argued, and tested.",severity:"reject"},validate:()=>[],checks:0}},zr=Object.values(He).map(t=>t.statute),Ca=Object.values(He).map(t=>({id:t.statute.id,name:t.statute.name,statement:t.statute.statement}));function Kt(t,e={}){let n=[],r=0;for(let a of zr){let i=He[a.id];i.when&&!i.when(e)||(r+=i.checks,n.push(...i.validate(t,e)))}return{ok:n.length===0,violations:n,checks:r}}function Xt(t){let e;try{e=Yt(t)}catch(a){if(a instanceof TypeError)return{ok:!1,error:a.message};throw a}let n=Vt(e,Bt),r=Kt(n);return{ok:r.ok,html:n,violations:r.violations,checks:r.checks}}var Ma=Object.fromEntries(Object.entries(he).map(([t,e])=>[t,e.label]));window.StudioEngine={composeHandler:Xt};})();
