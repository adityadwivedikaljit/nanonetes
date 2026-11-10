(()=>{var d=class extends Error{};var J=e=>e.replaceAll("&#x27;","'").replaceAll("&#39;","'").replaceAll("&quot;",'"').replaceAll("&amp;","&"),H=e=>e.replaceAll("&","&amp;").replaceAll("'","&#x27;").replaceAll('"',"&quot;"),Z=e=>e.replace(/\[([^\]]+)\]\((https?:[^\s)'"<>]+)\)/g,'<a href="$2" rel="noopener">$1</a>'),ee=e=>e.replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g,"[$2]($1)");function Y(e,t,n){throw new d(`component "${e}" drifted in ${t}: ${n}`)}function ce(e,t,n,i){let r=e.match(new RegExp(t.source,t.flags.replace("g","")));return r||Y(n,i,"region not found"),r[0]}var $e=["site","stack"],Se=/<header class="site[^"]*">[\s\S]*?<\/header>/,Tt=/<span class="brand-mark">([^<]*)<\/span>/,Ct=/<span><strong>([\s\S]*?)<\/strong><br>/,Et=/<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">([^<]*)<\/small>/,Rt=/<a class="brand" href="([^"]*)">/,At=/<nav class="site-nav" aria-label="([^"]*)">/,It=/<a href="([^"]*)">([^<]*)<\/a>/g;function ze(e,t){return ce(e,Se,"navbar",t)}function Ot(e,t){let n=Se.test(e)&&e.match(/^<header/)?.index===0?e:ze(e,t),i=(g,C)=>{let E=n.match(g);return(!E||E[1]===void 0)&&Y("navbar",t,`field "${C}" not found`),E[1]},r=n.match(At);r||Y("navbar",t,'field "nav" not found');let l=r.index+r[0].length,a=n.indexOf("</nav>",l);a<0&&Y("navbar",t,'field "nav" not closed');let u=[...n.slice(l,a).matchAll(It)].map(g=>({href:J(g[1]),label:J(g[2])}));return u.length||Y("navbar",t,"nav has no links"),{brandHref:J(i(Rt,"brand href")),mark:J(i(Tt,"mark")),name:J(i(Ct,"name")),craftUpper:J(i(Et,"craft")),navLabel:J(r[1]),links:u}}function Lt(e){let t=e.links.map(n=>`<a href="${H(n.href)}">${H(n.label)}</a>`).join("");return`<header class="site">
  <a class="brand" href="${H(e.brandHref)}"><span class="brand-mark">${H(e.mark)}</span>
    <span><strong>${H(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${H(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${H(e.navLabel)}">
    ${t}
  </nav>
</header>`}function Pt(e){let t=e.links.map(i=>`<a href="${H(i.href)}">${H(i.label)}</a>`).join("");return`<header class="site stack">
  <style>header.site.stack{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}header.site.stack .site-nav{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}</style>
  <a class="brand" href="${H(e.brandHref)}"><span class="brand-mark">${H(e.mark)}</span>
    <span><strong>${H(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${H(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${H(e.navLabel)}">
    ${t}
  </nav>
</header>`}function ve(e,t="site"){return t==="site"?Lt(e):t==="stack"?Pt(e):Y("navbar","(render)",`unknown variant "${t}" (known: ${$e.join(", ")})`)}var Te={kind:"navbar",variants:$e,tokens:["--soft"],extract:Ot,render:ve,apply(e,t,n,i="site"){let r=ze(e,n),l=ve(t,i);return r===l?e:e.replace(r,()=>l)}};var Nt=(e,t)=>`<style>[data-component="${e}"]{container-type:inline-size;display:block}</style>
<div data-component="${e}">
${t}
</div>`,de=(e,t,n,i,r,l,a)=>({kind:e,name:t,category:n,variants:i,propSpecs:r,defaults:l,render:(u,g)=>Nt(e,a.render(u,g)),extract:(u,g)=>a.extract(u,g??"catalog")});var Dt=`<style>
[data-component="navbar"]{border-bottom:1px solid var(--line,rgba(0,0,0,.15));padding:14px 20px;display:flex;align-items:baseline;gap:14px}
[data-component="navbar"] .brand{text-decoration:none;font-family:var(--display,Georgia,serif);font-size:1.05rem}
[data-component="navbar"] .brand strong{font-weight:650}
[data-component="navbar"] nav{margin-inline-start:auto;display:flex;gap:10px}
[data-component="navbar"] nav a{text-decoration:none;font-family:var(--label,system-ui,sans-serif);font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;color:var(--soft,rgba(0,0,0,.6))}
[data-component="navbar"] nav a:hover{color:var(--accent,currentColor)}
</style>`,Ce=(()=>{let e=de("navbar","Navigation","Headers",["site","stack"],[{name:"name",tier:"recommended",type:"text",label:"Business name",description:"The business name the header opens every page with."},{name:"links",tier:"recommended",type:"list",label:"Nav items",item:{name:"link",tier:"recommended",type:"text",label:"Link",description:"One menu entry \u2014 the label shown in the nav and the anchor it opens."},description:"The menu across the top, in order \u2014 each entry's label and the section it scrolls to."},{name:"craftUpper",tier:"advanced",type:"text",label:"Craft line (small caps)",description:"The small-caps craft line beside the name \u2014 the trade, in capitals."}],()=>({brandHref:"#top",mark:"YM",name:"Your Business Name",craftUpper:"YOUR CRAFT LINE",navLabel:"Site",links:[{label:"Story",href:"#story"}]}),Te),t=e.render;return e.render=(n,i)=>Dt+t(n,i),e})();var se=["atelier","centered","split","editorial","ledger"],jt={atelier:"section.hero.atelier{display:flex;flex-direction:column;gap:30px;max-width:760px}",centered:"section.hero.centered{display:flex;flex-direction:column;align-items:center;text-align:center}",split:"section.hero.split{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}",editorial:"section.hero.editorial{display:grid;gap:34px}",ledger:"section.hero.ledger{display:grid;gap:26px;border-left:3px solid var(--accent);padding-left:26px}"},Ht=/<section class="hero[^"]*">[\s\S]*?<\/section>/,Bt=/<p class="kicker">([\s\S]*?)<\/p>/,Ft=/<h1>([\s\S]*?)<\/h1>/,Wt=/<p class="lede">([\s\S]*?)<\/p>/,Mt=/<div class="facts mono">\s*<span>([\s\S]*?)<\/span>/,qt=/<a class="(btn[^"]*)" href="([^"]*)">([^<]*)<\/a>/g;function Ee(e,t){return ce(e,Ht,"hero",t)}function Re(e,t){let n=/<section class="hero/.test(e)&&/^<section class="hero/.test(e.trim())?e:Ee(e,t),i=n.match(/<section class="(hero[^"]*)"/)?.[1];i||Y("hero",t,"section class not found");let r=i.split(/\s+/);(r[0]!=="hero"||r.length!==2)&&Y("hero",t,`class "${i}" is not "hero <variant>"`);let l=se.find(g=>g===r[1]);l||Y("hero",t,`unknown variant "${r[1]}"`);let a=(g,C)=>{let E=n.match(g);return(!E||E[1]===void 0)&&Y("hero",t,`field "${C}" not found`),E[1]},u=[...n.matchAll(qt)].map(g=>({cls:J(g[1]),href:g[2],label:J(g[3])}));return u.length||Y("hero",t,"no actions found"),{variant:l,veil:n.includes('class="hero-veil"'),kicker:J(a(Bt,"kicker")),headline:J(a(Ft,"headline")),lede:J(ee(a(Wt,"lede"))),credentials:J(a(Mt,"credentials")),actions:u}}function Ae(e){let t=e.actions.map(i=>`      <a class="${H(i.cls)}" href="${i.href}">${H(i.label)}</a>`).join(`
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
  </section>`}function Ie(e){let t=`<style>${jt[e.variant]}</style>`;return Ae(e).replace(`<section class="hero ${e.variant}">
`,`<section class="hero ${e.variant}">
      ${t}
`)}function Vt(e,t){return Re(e,t).variant}function _t(e,t,n,i){let r=i??t.variant;se.includes(r)||Y("hero",n,`unknown variant "${r}" (known: ${se.join(", ")})`);let l=Ee(e,n);if(Vt(l,n)===r)return e;let a=Ie({...t,variant:r});return l===a?e:e.replace(l,()=>a)}var Oe={kind:"hero",variants:se,tokens:["--accent","--soft"],extract:Re,render:(e,t)=>{let n=t??e.variant;return se.includes(n)||Y("hero","(render)",`unknown variant "${t}"`),Ie({...e,variant:n})},apply:(e,t,n,i)=>_t(e,t,n,i),renderShipped:Ae};var Ut={arch:'<svg viewBox="0 0 400 500" style="right:4%;top:12%;width:min(38%,340px);opacity:.9" aria-hidden="true"><path d="M200 40 C 90 40 40 140 40 250 L 40 460 L 360 460 L 360 250 C 360 140 310 40 200 40 Z" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".55"/><path d="M200 80 C 120 80 80 160 80 255 L 80 460" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".35"/><circle cx="200" cy="190" r="52" fill="var(--accent)" opacity=".12"/><circle cx="200" cy="190" r="26" fill="var(--accent)" opacity=".2"/></svg>',sun:'<svg viewBox="0 0 300 300" style="right:6%;top:8%;width:min(30%,260px)" aria-hidden="true"><circle cx="150" cy="150" r="70" fill="var(--accent)" opacity=".14"/><circle cx="150" cy="150" r="46" fill="var(--accent)" opacity=".2"/><line x1="150" y1="14" x2="150" y2="46" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="150" y1="254" x2="150" y2="286" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="14" y1="150" x2="46" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="254" y1="150" x2="286" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="54" y1="54" x2="77" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="223" y1="223" x2="246" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="246" y1="54" x2="223" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="77" y1="223" x2="54" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/></svg>',waves:'<svg viewBox="0 0 600 240" style="left:0;bottom:0;width:100%;opacity:.5" aria-hidden="true" preserveAspectRatio="none"><path d="M0 160 C 100 100 200 220 300 160 C 400 100 500 220 600 160 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".08"/><path d="M0 190 C 100 130 200 250 300 190 C 400 130 500 250 600 190 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".12"/><path d="M0 120 C 100 60 200 180 300 120 C 400 60 500 180 600 120" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".3"/></svg>',grid:'<svg viewBox="0 0 400 400" style="right:4%;top:10%;width:min(32%,300px);opacity:.5" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="70" y1="0" x2="70" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="140" y1="0" x2="140" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="210" y1="0" x2="210" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="280" y1="0" x2="280" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="350" y1="0" x2="350" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="70" x2="400" y2="70" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="140" x2="400" y2="140" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="210" x2="400" y2="210" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="280" x2="400" y2="280" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="350" x2="400" y2="350" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><circle cx="210" cy="210" r="90" fill="none" stroke="var(--accent)" stroke-width="1.4" opacity=".5"/><circle cx="210" cy="210" r="60" fill="var(--accent)" opacity=".08"/></svg>'},Gt={atelier:"arch",centered:"sun",split:"grid",editorial:"waves",ledger:"grid"},Le=(()=>{let e=de("hero","Hero Section","Sections",["atelier","centered","split","editorial","ledger"],[{name:"headline",tier:"recommended",type:"text",label:"Headline",description:"The page's opening line \u2014 the largest words on the site, set as the h1."},{name:"actions",tier:"recommended",type:"list",label:"Buttons",item:{name:"action",tier:"recommended",type:"text",label:"Button",description:"One call-to-action - the label on the button and where it points."},description:"The hero call-to-action buttons, in order."},{name:"lede",tier:"recommended",type:"longtext",label:"Lede",description:"The sentence under the headline \u2014 what you do, in one breath."},{name:"variant",tier:"recommended",type:"enum",label:"Chrome",options:["atelier","centered","split","editorial","ledger"],description:"Which chrome dresses the hero \u2014 the layout and ornament the headline sits in."},{name:"veil",tier:"advanced",type:"enum",label:"Veil",options:["on","off"],description:"A soft accent glow layered behind the headline \u2014 'off' keeps the background plain."}],()=>({variant:"atelier",veil:!1,kicker:"THE MAKING",headline:"Rooms that hold lives.",lede:"Measured, made, handed over.",credentials:"SINCE 2012",actions:[{cls:"btn primary",href:"#contact",label:"Begin with a plan"}]}),Oe),t=e.render;return e.render=(n,i)=>{let r=t(n,i),l=i??n.variant??"atelier",a=Ut[Gt[l]??"arch"]??"";return r.replace(/(<section class="hero [^"]*">)/,`$1
      <div class="hero-art">${a}</div>`)},e})();var Q={xs:480,sm:768,md:1024,lg:1280,xl:1536};var s=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),m=e=>e.split("&quot;").join('"').split("&lt;").join("<").split("&gt;").join(">").split("&amp;").join("&"),Pe=e=>String(e).replace(/\B(?=(\d{3})+(?!\d))/g,","),D=(e,t)=>`<style>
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
    @media (max-width: ${Q.xs}px) { & { padding-inline: 2px; } }
  }
}
@layer nn-${e} {
${t}
}
</style>
<section class="nn-${e}" data-component="${e}">`,$=e=>"</section>";var Jt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title, shown with the chapter marker."},{name:"stats",tier:"recommended",type:"enum",label:"Stat rows",options:["two","three"],description:"How many rows the strip carries \u2014 two for a quiet practice, three when the numbers earn the space."},{name:"numeralScale",tier:"advanced",type:"range",label:"Numeral size (rem)",range:[1.6,3.4],step:.1,unit:"rem",description:"How large the stat numerals render, in rem."}],Ne={kind:"proof",name:"Stats",category:"Sections",variants:["rows"],propSpecs:Jt,defaults:()=>({heading:"The practice",stats:[{value:"8,145",label:"people follow the work"},{value:"73",label:"reels published"}]}),render:(e,t)=>{if(t!==void 0&&t!=="rows")throw new d(`citizen "proof": unknown variant "${t}" (known: "rows")`);let n=e,i=(n.stats??[]).map(r=>`    <p class="proof-row"><strong>${s(r.value)}</strong><span>${s(r.label)}</span></p>`).join(`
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
  @media (max-width: ${Q.xs}px) { & .proof-row { gap: 10px; } }
}`)+`
  <h2 class="band-title">${s(n.heading)}</h2>
${i}
${$("proof")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new d(`citizen "proof" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<p class="proof-row"><strong>([^<]*)<\/strong><span>([^<]*)<\/span><\/p>/g)].map(i=>({value:m(i[1]??""),label:m(i[2]??"")}));return{heading:t,stats:n}}};var Yt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The section's title, drawn above the chapters with the marker beneath it."},{name:"chapters",tier:"recommended",type:"longtext",label:"Chapters",description:"The chapter bodies \u2014 each heading in small caps, its lines of prose beneath."},{name:"chapterMarker",tier:"advanced",type:"enum",label:"Chapter marker",options:["tick","none"],description:"The short accent tick under the title \u2014 'none' hides it for a quieter section."}],De={kind:"story",name:"Text Section",category:"Sections",variants:["chapters"],propSpecs:Yt,defaults:()=>({heading:"How we work",chapters:[{heading:"The making",lines:["A measured survey first.","Nothing is bought before the plan is agreed on paper."]}]}),render:(e,t)=>{if(t!==void 0&&t!=="chapters")throw new d(`citizen "story": unknown variant "${t}" (known: "chapters")`);let n=e,i=n.chapterMarker==="none"?"display:none":'content:"";height:1px;flex:0 0 44px;background:var(--accent-soft,rgba(0,0,0,.15))',r=(n.chapters??[]).map(l=>`    <h3>${s(l.heading)}</h3>
${(l.lines??[]).map(a=>`    <p>${Z(s(a))}</p>`).join(`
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
  <h2 class="band-title">${s(n.heading)}</h2>
${r}
${$("story")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new d(`citizen "story" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<h3>([^<]*)<\/h3>\n((?: {4}<p>[\s\S]*?<\/p>\n?)+)/g)].map(i=>({heading:m(i[1]??""),lines:[...(i[2]??"").matchAll(/<p>([\s\S]*?)<\/p>/g)].map(r=>m(ee(r[1]??"")))}));return{heading:t,chapters:n}}};var Kt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The promise line above the ledger \u2014 what the practice takes on."},{name:"items",tier:"recommended",type:"longtext",label:"Ledger entries",description:"Each entry is a name over a line: the service in small caps, its one-sentence description below."},{name:"accentEdge",tier:"advanced",type:"enum",label:"Entry edge",options:["bottom","left"],law:"laws-over-taste",description:"Where the accent rule sits \u2014 a hairline under each entry, or a bar down the name's left edge."}],je={kind:"ledger",name:"Services List",category:"Sections",variants:["ledger"],propSpecs:Kt,defaults:()=>({heading:"What we take on",items:[{name:"Full homes",line:"Concept to handover, one accountable team."}]}),render:(e,t)=>{if(t!==void 0&&t!=="ledger")throw new d(`citizen "ledger": unknown variant "${t}" (known: "ledger")`);let n=e,i=n.accentEdge==="left"?".nn-ledger dt{border-inline-start:3px solid var(--accent,currentColor);padding-inline-start:10px}":".nn-ledger dd{border-bottom:1px solid var(--line,rgba(0,0,0,.12));padding-bottom:16px}",r=(n.items??[]).map(l=>`      <dt>${s(l.name)}</dt>
      <dd>${s(l.line)}</dd>`).join(`
`);return D("ledger",`.nn-ledger {
  margin: 22px 0 0;
  display: grid;
  & dt { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); padding-top: 16px; transition: color .2s; }
  & dd { margin: 6px 0 0; }
  /* a real :has: hovering an entry returns its name to full ink */
  &:has(dd:hover) dt { color: var(--ink, currentColor); }
  ${i}
}`)+`
  <h2 class="band-title">${s(n.heading)}</h2>
    <dl class="ledger nn-ledger">
${r}
    </dl>
${$("ledger")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new d(`citizen "ledger" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<dt>([^<]*)<\/dt>\n {6}<dd>([^<]*)<\/dd>/g)].map(i=>({name:m(i[1]??""),line:m(i[2]??"")}));return{heading:t,items:n}}};var Qt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The line above the questions \u2014 usually 'Questions', or 'Before you book'."},{name:"items",tier:"recommended",type:"longtext",label:"Questions & answers",description:"Each entry is a question over its answer; the answer stays hidden until the question is opened."}],He={kind:"faq",name:"FAQ",category:"Sections",variants:["accordion"],propSpecs:Qt,defaults:()=>({heading:"Questions",items:[{q:"What happens in the first session?",a:"We talk \u2014 you set the pace, and nothing is decided for you."},{q:"Is everything confidential?",a:"Yes. What you say stays in the room, within the limits we agree on day one."}]}),render:(e,t)=>{if(t!==void 0&&t!=="accordion")throw new d(`citizen "faq": unknown variant "${t}" (known: "accordion")`);let n=e,i=(n.items??[]).map(r=>`      <details class="faq-item">
        <summary>${s(r.q)}</summary>
        <p>${s(r.a)}</p>
      </details>`).join(`
`);return D("faq",`.nn-faq {
  margin: 22px 0 0;
  max-width: 66ch;
  & .faq-item { border-bottom: 1px solid var(--line, rgba(0,0,0,.12)); }
  & summary { cursor: pointer; list-style: none; padding: 16px 28px 16px 0; position: relative; font-family: var(--display, Georgia, serif); font-size: 1.05rem; }
  & summary::-webkit-details-marker { display: none; }
  & summary::after { content: "+"; position: absolute; right: 2px; top: 13px; color: var(--accent, currentColor); font-size: 1.2rem; line-height: 1; }
  & details[open] summary::after { content: "\\2212"; }
  & .faq-item p { margin: 0 0 18px; }
}`)+`
  <h2 class="band-title">${s(n.heading)}</h2>
    <div class="faq nn-faq">
${i}
    </div>
${$("faq")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new d(`citizen "faq" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<details class="faq-item">\s*<summary>([^<]*)<\/summary>\s*<p>([^<]*)<\/p>\s*<\/details>/g)].map(i=>({q:m(i[1]??""),a:m(i[2]??"")}));return{heading:t,items:n}}};var he=["grid","masonry","carousel"],Xt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The gallery's title, set above the reel grid."},{name:"reels",tier:"recommended",type:"longtext",label:"Reel paths",description:"Reel paths from your media folder, one per line \u2014 each video shows 4:5 inside the grid."},{name:"quotes",tier:"recommended",type:"longtext",label:"Quotes",description:"Captions worth keeping \u2014 each shows its text, the like count, and the month posted."},{name:"columns",tier:"advanced",type:"number",label:"Grid columns",range:[1,3],description:"How many reels share a row \u2014 one stacked column up to three abreast; in the carousel, how many show per view."},{name:"autoplay",tier:"advanced",type:"enum",label:"Autoplay",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 the strip drifts a reel at a time until the visitor hovers or focuses it."},{name:"arrows",tier:"advanced",type:"enum",label:"Arrows",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 prev and next arrows ride the strip; without script it still scrolls by wheel or touch."}],Be="  & video { width: 100%; aspect-ratio: 4/5; object-fit: cover; display: block; border-radius: 4px; border: 1px solid var(--line, rgba(0,0,0,.12)); background: var(--card, transparent); }",Fe="  & .reel-quote { margin: 22px 0 0; & blockquote { margin: 0 0 6px; font-style: italic; } & figcaption { font-family: var(--label, system-ui, sans-serif); font-size: 11.5px; letter-spacing: .12em; color: var(--soft, rgba(0,0,0,.55)); } }",We={kind:"feed",name:"Gallery",category:"Media",variants:[...he],propSpecs:Xt,defaults:()=>({heading:"From the feed",reels:[],quotes:[{text:"A caption worth reading, from the real feed.",likes:12,when:"Jul 2026"}],autoplay:"off",arrows:"off"}),render:(e,t)=>{let n=t??"grid";if(!he.includes(n))throw new d(`citizen "feed": unknown layout "${t}" (known: ${he.join(", ")})`);let i=e,r=Math.min(Math.max(i.columns??2,1),3),l=B=>String(B??"off")==="on",a=l(i.autoplay),u=l(i.arrows),g=(i.reels??[]).map((B,O)=>`        <figure class="reel">
          <video controls muted playsinline preload="metadata" aria-label="${s(i.reelLabels?.[O]||`Reel ${O+1}`)}">
            <source src="${s(B)}" type="video/mp4">
          </video>
        </figure>`).join(`
`),C=(i.quotes??[]).map(B=>`      <figure class="reel-quote">
        <blockquote><p>${s(B.text)}</p></blockquote>
        <figcaption>&#9825; ${Pe(B.likes)} &middot; ${s(B.when)}</figcaption>
      </figure>`).join(`
`),E=g?`  <div class="reel-grid">
${g}
  </div>
`:"",z="",_="";if(n==="grid")z=`  & .reel-grid {
    --nn-feed-cols: ${r};
    display: grid;
    gap: 18px;
    grid-template-columns: repeat(var(--nn-feed-cols), 1fr);
    @container (max-width: 559px) { & { grid-template-columns: 1fr; } }
    @media (max-width: ${Q.xs}px) { & { gap: 12px; } }
  }
  & .reel { margin: 0; }`,_=`  <h2 class="band-title">${s(i.heading)}</h2>
${E}${C}`;else if(n==="masonry")z=`  & .reel-grid {
    --nn-feed-cols: ${r};
    column-count: var(--nn-feed-cols);
    column-gap: 18px;
    @container (max-width: 559px) { & { column-count: 1; } }
  }
  & .reel { margin: 0 0 18px; break-inside: avoid; }`,_=`  <h2 class="band-title">${s(i.heading)}</h2>
${E}${C}`;else{z=`  & .car { position: relative; }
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
${u?`  & .car-arrow {
    position: absolute; top: 50%; transform: translateY(-50%); z-index: 2;
    width: 34px; height: 34px; border-radius: 50%; cursor: pointer;
    background: var(--card, #fff); border: 1px solid var(--line, rgba(0,0,0,.12));
    color: var(--ink, inherit); font-size: 18px; line-height: 1;
    display: flex; align-items: center; justify-content: center;
  }
  & .car-prev { left: -12px; }
  & .car-next { right: -12px; }
`:""}  & .reel { margin: 0; }`;let O=u&&g?`  <button class="car-arrow car-prev" type="button" aria-label="Previous reels">\u2039</button>
  <button class="car-arrow car-next" type="button" aria-label="Next reels">\u203A</button>
`:"",P="";if(g&&(u||a)){let M=[];u&&M.push('document.addEventListener("click",function(e){var b=e.target.closest?e.target.closest(".nn-feed .car-arrow"):null;if(!b)return;var st=b.closest(".nn-feed").querySelector(".car-strip");var t=st?st.querySelector(".reel"):null;if(t)st.scrollBy({left:(b.classList.contains("car-prev")?-1:1)*(t.getBoundingClientRect().width+18),behavior:"smooth"});});'),a&&M.push('setInterval(function(){if(s.matches(":hover")||s.matches(":focus-within"))return;var t=s.querySelector(".reel");if(!t)return;var m=s.scrollWidth-s.clientWidth;if(m<=0)return;var n=s.scrollLeft+t.getBoundingClientRect().width+18;s.scrollTo({left:n>m?0:n,behavior:"smooth"});},4000);'),P=`  <script>(function(){var f=document.currentScript.closest(".nn-feed");var s=f?f.querySelector(".car-strip"):null;if(!s)return;${M.join("")}})();<\/script>
`}let f=g?`  <div class="car${a?" car-play":""}">
  <div class="car-strip">
${g}
  </div>
${O}</div>
`:"";return _=`  <h2 class="band-title">${s(i.heading)}</h2>
${f}${C}`,D("feed",`.nn-feed {
${z}
${Be}
${Fe}
}`)+`
${_}
${P}${$("feed")}`}return D("feed",`.nn-feed {
${z}
${Be}
${Fe}
}`)+`
${_}
${$("feed")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new d(`citizen "feed" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<source src="([^"]+)" type="video\/mp4">/g)].map(g=>g[1]??""),i=[...e.matchAll(/<video [^>]*aria-label="([^"]*)">/g)].map(g=>m(g[1]??"")),r=[...e.matchAll(/<blockquote><p>([\s\S]*?)<\/p><\/blockquote>\s*<figcaption>&#9825; ([\d,]+) &middot; ([^<&]+)<\/figcaption>/g)].map(g=>({text:m((g[1]??"").replace(/<br\s*\/?>/g,`
`)),likes:Number((g[2]??"0").replace(/,/g,"")),when:(g[3]??"").trim()})),l=Number(e.match(/--nn-feed-cols:\s*(\d+)/)?.[1]??2),a=e.includes("car-play")?"on":"off",u=e.includes("car-arrow")?"on":"off";return{heading:t,reels:n,reelLabels:i,quotes:r,columns:l,autoplay:a,arrows:u}}};var Zt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the booking form."},{name:"note",tier:"recommended",type:"longtext",label:"Intro note",description:"The one-line promise under the title \u2014 what writing in earns the visitor."},{name:"cta",tier:"recommended",type:"text",label:"Button text",description:"The submit button's text \u2014 the words the visitor presses to send the form."},{name:"whatsapp",tier:"recommended",type:"text",label:"WhatsApp digits",description:"The number the WhatsApp link dials \u2014 digits only."},{name:"fieldStyle",tier:"advanced",type:"enum",label:"Field style",options:["boxed","underline"],law:"laws-over-taste",description:"How the fields draw \u2014 a boxed outline the eye can rest on (the default), or the quiet underline for bands that want to disappear."}],Me={kind:"contact",name:"Contact Form",category:"Forms",variants:["form"],propSpecs:Zt,defaults:()=>({heading:"Say hello",note:"Write two lines \u2014 the reply comes the same day.",cta:"Say hello",whatsapp:"919876543210"}),render:(e,t)=>{if(t!==void 0&&t!=="form")throw new d(`citizen "contact": unknown variant "${t}" (known: "form")`);let n=e;return D("contact",`.nn-contact {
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
  <h2 class="band-title">${s(n.heading)}</h2>
    <p>${Z(s(n.note))}</p>
    <form class="book-form" novalidate>
      <label class="form-label" for="nn-contact-name">Your name</label>
      <input class="form-field ${n.fieldStyle==="underline"?"is-underline":"is-boxed"}" id="nn-contact-name" name="name" type="text" aria-describedby="nn-contact-error" required>
      <label class="form-label" for="nn-contact-need">What do you need</label>
      <input class="form-field ${n.fieldStyle==="underline"?"is-underline":"is-boxed"}" id="nn-contact-need" name="need" type="text" aria-describedby="nn-contact-error" required>
      <output class="form-error" id="nn-contact-error" role="alert"></output>
      <button class="form-submit" type="submit">${s(n.cta)}</button>
    </form>
    <p class="book-alt">Prefer to write directly? <a href="https://wa.me/${s(n.whatsapp)}">WhatsApp us</a>.</p>
${$("contact")}`},extract:e=>{if(!e.includes('class="book-form"'))throw new d(`citizen "contact" extract: the class="book-form" anchor is missing \u2014 this markup is not this citizen's render`);return{heading:m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),note:m(ee(e.match(/<\/h2>\s*<p>([\s\S]*?)<\/p>/)?.[1]??"")),cta:m(e.match(/<button class="form-submit"[^>]*>([^<]+)<\/button>/)?.[1]??""),whatsapp:e.match(/https:\/\/wa\.me\/(\d+)/)?.[1]??"",fieldStyle:e.match(/class="form-field is-(\w+)"/)?.[1]==="underline"?"underline":void 0}}};var en=[{name:"mark",tier:"recommended",type:"text",label:"Footer mark",description:"The closing line of every page \u2014 the studio's name and city, in soft ink."},{name:"phone",tier:"recommended",type:"text",label:"Phone",description:"The number shown at the close, linked to WhatsApp with the same digits."},{name:"igHandle",tier:"advanced",type:"text",label:"Instagram handle",description:"The Instagram profile linked after the phone \u2014 the handle without the @."}],qe={kind:"footer",name:"Footer",category:"Footer",variants:["closing"],propSpecs:en,defaults:()=>({mark:"The Studio \xB7 The City",phone:"+91 98765 43210",igHandle:"thestudio"}),render:(e,t)=>{if(t!==void 0&&t!=="closing")throw new d(`citizen "footer": unknown variant "${t}" (known: "closing")`);let n=e,i=n.phone.replace(/\D/g,""),r=n.igHandle?` &middot; <a class="foot-ig" href="https://www.instagram.com/${s(n.igHandle)}/">@${s(n.igHandle)}</a>`:"";return`<style>
.nn-footer{container-type:inline-size;display:block;border-top:1px solid var(--line,rgba(0,0,0,.15));padding:34px 20px 52px;color:var(--soft,rgba(0,0,0,.55));font-size:13.5px}
.nn-footer p{margin:0 0 8px}
.nn-footer a{color:inherit}
</style>
<footer class="nn-footer" data-component="footer">
  <p class="foot-mark">${s(n.mark)}</p>
  <p class="foot-links">WhatsApp <a class="foot-tel" href="https://wa.me/${i}">${s(n.phone)}</a>${r}</p>
</footer>`},extract:e=>{if(!e.includes('class="foot-mark"'))throw new d(`citizen "footer" extract: the class="foot-mark" anchor is missing \u2014 this markup is not this citizen's render`);return{mark:m(e.match(/class="foot-mark">([^<]*)<\/p>/)?.[1]??""),phone:m(e.match(/class="foot-tel"[^>]*>([^<]+)<\/a>/)?.[1]??""),igHandle:e.match(/class="foot-ig" href="https:\/\/www\.instagram\.com\/([^"/]+)\/">/)?.[1]??""}}};var ue=["free","arch","circle"],tn=[{name:"src",tier:"recommended",type:"media",label:"Picture",accept:["image/jpeg","image/png","image/webp","image/gif"],description:"The picture: upload from your device (embedded, works everywhere), a site path (assets/studio/\u2026 or instagram/\u2026), or a data URL. No https:// links \u2014 the offline law keeps the page alive on a plane."},{name:"alt",tier:"recommended",type:"text",label:"Alt text",required:!0,description:"What the picture shows, in words \u2014 the honesty law. An unnamed picture does not enter the page; say what a visitor would see."},{name:"shape",tier:"recommended",type:"enum",label:"Shape",options:[...ue],description:"The frame the picture wears \u2014 free stands square, arch carries the house's rounded vault, circle rounds it to a coin."},{name:"focal",tier:"advanced",type:"text",label:"Focal point",description:"Where the picture's centre sits when the shape must crop it \u2014 'X% Y%'; '50% 30%' keeps a face high inside the arch."}],Ve={kind:"image",name:"Image",category:"Media",variants:["frame"],propSpecs:tn,defaults:()=>({src:"",alt:"The picture's name, in one honest line.",shape:"arch",focal:""}),render:(e,t)=>{if(t!==void 0&&t!=="frame")throw new d(`citizen "image": unknown variant "${t}" (known: "frame")`);let n=e,i=ue.includes(n.shape)?n.shape:void 0;if(!i)throw new d(`citizen "image": unknown shape "${String(n.shape)}" (known: ${ue.join(", ")})`);let r=String(n.alt??""),l=String(n.focal??"").trim(),a=l?` style="object-position: ${s(l)}"`:"",u=String(n.src??"").trim()===""?`  <figure class="pic shape-${i} pic-empty" role="img" aria-label="${s(r)}"></figure>`:`  <figure class="pic shape-${i}">
    <img src="${s(n.src)}" alt="${s(r)}" loading="lazy"${a}>
  </figure>`;return D("image",`.nn-image {
  & .pic { margin: 0; }
  & .pic img, & .pic.pic-empty { width: 100%; display: block; object-fit: cover; }
  & .shape-free img, & .shape-free.pic-empty { aspect-ratio: 4/3; border-radius: 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-arch img, & .shape-arch.pic-empty { aspect-ratio: 3/4; border-radius: 999px 999px 6px 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-circle img, & .shape-circle.pic-empty { aspect-ratio: 1/1; border-radius: 50%; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .pic-empty {
    background: repeating-linear-gradient(45deg, transparent 0 9px, var(--accent-soft, rgba(0,0,0,.05)) 9px 18px);
  }
  @media (max-width: ${Q.xs}px) { & .pic { margin-inline: 2px; } }
}`)+`
${u}
${$("image")}`},extract:(e,t)=>{let n=t??"catalog";if(!e.includes('data-component="image"'))throw new d(`citizen "image" extract [${n}]: the data-component="image" anchor is missing \u2014 this markup is not this citizen's render`);let i=e.match(/<figure[^>]*class="pic shape-(free|arch|circle)/)?.[1];if(!i)throw new d(`citizen "image" extract [${n}]: no shape class found \u2014 this markup is not this citizen's render`);let r=e.match(/<img ([^>]*)>/)?.[1]??"",l=(C,E)=>C.match(new RegExp(`${E}="([^"]*)"`))?.[1],a=l(r,"alt")??e.match(/aria-label="([^"]*)"/)?.[1]??"",u=l(r,"src")??"",g=(e.match(/object-position:\s*([^"]+)/)?.[1]??"").trim();return{src:m(u),alt:m(a),shape:i,focal:m(g)}}};var me=["p","h2","h3","h4"],nn=[{name:"text",tier:"recommended",type:"longtext",label:"Text",description:"The paragraph itself \u2014 [label](https://url) makes a link, the DESIGN group sets its type."},{name:"tag",tier:"advanced",type:"enum",label:"Tag",options:[...me],description:"Which element carries it \u2014 p for prose, h2/h3/h4 for a heading (the page's one h1 stays the hero's)."}],_e={kind:"text",name:"Text",category:"Basics",variants:["block"],propSpecs:nn,defaults:()=>({text:"Write here \u2014 one honest paragraph.",tag:"p"}),render:(e,t)=>{if(t!==void 0&&t!=="block")throw new d(`citizen "text": unknown variant "${t}" (known: "block")`);let n=e,i=me.includes(n.tag)?n.tag:"p";return D("text",`& .nn-text-body { margin: 0; }
`)+`
  <div class="nn-text"><${i} class="nn-text-body">${Z(s(n.text))}</${i}></div>
${$("text")}`},extract:e=>{let t=e.match(/<div[^>]*class="[^"]*nn-text[^"]*"[^>]*><(p|h2|h3|h4)[^>]*>([\s\S]*?)<\/\1><\/div>/);if(!t)throw new d(`citizen "text" extract: the class="nn-text" anchor is missing \u2014 this markup is not this citizen's render`);return{text:m(ee(t[2]??"")),tag:me.includes(t[1]??"")?t[1]:"p"}}},rn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The words on the button."},{name:"href",tier:"recommended",type:"text",label:"Points to",description:"Where it opens \u2014 an anchor (#section) or a path (/page)."}],Ue={kind:"button",name:"Button",category:"Basics",variants:["cta"],propSpecs:rn,defaults:()=>({label:"Say hello",href:"#contact"}),render:(e,t)=>{if(t!==void 0&&t!=="cta")throw new d(`citizen "button": unknown variant "${t}" (known: "cta")`);let n=e;return D("button",`& .btn { display: inline-block; margin: 0; }
`)+`
  <div class="nn-button"><a class="btn" href="${s(n.href)}">${s(n.label)}</a></div>
${$("button")}`},extract:e=>{let t=e.match(/<div[^>]*class="[^"]*nn-button[^"]*"[^>]*>\s*<a[^>]*class="[^"]*\bbtn\b[^"]*"\s+href="([^"]*)">([^<]*)<\/a>\s*<\/div>/);if(!t)throw new d(`citizen "button" extract: the class="nn-button" anchor is missing \u2014 this markup is not this citizen's render`);return{href:m(t[1]??""),label:m(t[2]??"")}}},Ge={kind:"box",name:"Box",category:"Basics",variants:["area"],propSpecs:[],defaults:()=>({}),render:(e,t)=>{if(t!==void 0&&t!=="area")throw new d(`citizen "box": unknown variant "${t}" (known: "area")`);return D("box",`& { min-height: 120px; }
`)+$("box")},extract:e=>{if(!/<section[^>]*class="[^"]*\bnn-box\b/.test(e))throw new d(`citizen "box" extract: the class="nn-box" anchor is missing \u2014 this markup is not this citizen's render`);return{}}};var te=e=>[{name:"label",tier:"recommended",type:"text",label:"Label",description:`The ${e}'s label, above the field.`},{name:"placeholder",tier:"recommended",type:"text",label:"Placeholder",description:"The hint inside the empty field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],q=(e,t)=>D("ui-"+e,t),V=`& .ui-label { display: block; font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); margin-bottom: 8px; }
  & .ui-field { width: 100%; box-sizing: border-box; font: inherit; color: inherit; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; padding: 10px 12px; }
  & .ui-field:focus { outline: none; border-color: var(--accent, currentColor); box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent, currentColor) 18%, transparent); }
  & .ui-help { font-size: .8rem; color: var(--soft, rgba(0,0,0,.5)); margin-top: 6px; }
  & .ui-row { display: flex; align-items: center; gap: 10px; }
  & .ui-row .ui-label { margin: 0; text-transform: none; font-size: .95rem; letter-spacing: 0; }
  & .ui-row .ui-field { width: auto; } /* a checkbox must not stretch across the row */`,an=[...te("input"),{name:"required",tier:"advanced",type:"enum",label:"Required",options:["off","on"],description:"Marks the field required \u2014 the browser enforces it when a Submit pairs."}],U=(e,t)=>{let n=e.indexOf('class="nn-'+t+'"');if(n===-1)return"";let i=e.indexOf("<div",n),r=0,l=i;for(;l<e.length;){let a=e.indexOf("<div",l),u=e.indexOf("</div>",l);if(u===-1)break;if(a!==-1&&a<u){r++,l=a+4;continue}if(r--,l=u+6,r===0)return e.slice(i,u+6)}return e.slice(i)},X=e=>m((e.match(/<label[^>]*>([\s\S]*?)<\/label>/)??["",""])[1]??""),K=e=>m((e.match(/<div class="ui-help">([\s\S]*?)<\/div>/)??["",""])[1]??""),Je={kind:"ui-input",name:"Text Input",category:"UI Components",variants:["field"],propSpecs:an,defaults:()=>({label:"Your name",placeholder:"Type here\u2026",help:"",required:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new d(`citizen "ui-input": unknown variant "${t}" (known: "field")`);let n=e;return q("input",V)+`
  <div class="nn-ui-input">
    <label class="ui-label">${s(n.label)}</label>
    <input class="ui-field" type="text" placeholder="${s(n.placeholder)}"${n.required==="on"?" required":""}>
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${$("ui-input")}`},extract:e=>{let t=U(e,"ui-input");if(!t)throw new d(`citizen "ui-input" extract: the class="nn-ui-input" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),placeholder:m((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),required:/\srequired[\s>]/.test(t)?"on":"off",help:K(t)}}},on=[...te("dropdown"),{name:"options",tier:"recommended",type:"list",label:"Options",item:{name:"option",tier:"recommended",type:"text",label:"Option",description:"One choice in the dropdown."},description:"The choices, in order."}],Ye={kind:"ui-dropdown",name:"Dropdown",category:"UI Components",variants:["select"],propSpecs:on,defaults:()=>({label:"What do you need",placeholder:"Choose one\u2026",help:"",options:["Option one","Option two","Option three"]}),render:(e,t)=>{if(t!==void 0&&t!=="select")throw new d(`citizen "ui-dropdown": unknown variant "${t}" (known: "select")`);let n=e,i=(n.options??[]).map(r=>`      <option>${s(r)}</option>`).join(`
`);return q("dropdown",V)+`
  <div class="nn-ui-dropdown">
    <label class="ui-label">${s(n.label)}</label>
    <select class="ui-field">
      <option disabled selected>${s(n.placeholder)}</option>
${i}
    </select>
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${$("ui-dropdown")}`},extract:e=>{let t=U(e,"ui-dropdown");if(!t)throw new d(`citizen "ui-dropdown" extract: the class="nn-ui-dropdown" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<option>([\s\S]*?)<\/option>/g)].map(i=>m(i[1]??""));return{label:X(t),placeholder:m((t.match(/<option disabled selected>([\s\S]*?)<\/option>/)??["",""])[1]??""),options:n,help:K(t)}}},sn=[...te("slider"),{name:"min",tier:"recommended",type:"number",label:"Min",range:[0,1e3],description:"The lowest value the slider reaches."},{name:"max",tier:"recommended",type:"number",label:"Max",range:[1,1e3],description:"The highest value the slider reaches."},{name:"value",tier:"recommended",type:"number",label:"Start at",range:[0,1e3],description:"The value the handle starts at."}],Ke={kind:"ui-slider",name:"Slider",category:"UI Components",variants:["range"],propSpecs:sn,defaults:()=>({label:"Budget",placeholder:"",help:"",min:0,max:100,value:40}),render:(e,t)=>{if(t!==void 0&&t!=="range")throw new d(`citizen "ui-slider": unknown variant "${t}" (known: "range")`);let n=e;return q("slider",V)+`
  <div class="nn-ui-slider">
    <label class="ui-label">${s(n.label)}</label>
    <input class="ui-field" type="range" min="${n.min??0}" max="${n.max??100}" value="${n.value??0}">
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${$("ui-slider")}`},extract:e=>{let t=U(e,"ui-slider");if(!t)throw new d(`citizen "ui-slider" extract: the class="nn-ui-slider" anchor is missing \u2014 this markup is not this citizen's render`);let n=i=>Number((t.match(new RegExp(i+'="([\\d.-]+)"'))??["","0"])[1]??0);return{label:X(t),min:n("min"),max:n("max"),value:n("value"),help:K(t)}}},ln=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The toggle's label, beside the switch."},{name:"on",tier:"recommended",type:"enum",label:"Starts",options:["off","on"],description:"Whether the switch starts on."}],Qe={kind:"ui-toggle",name:"Toggle",category:"UI Components",variants:["switch"],propSpecs:ln,defaults:()=>({label:"Email me updates",on:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="switch")throw new d(`citizen "ui-toggle": unknown variant "${t}" (known: "switch")`);let n=e,i=n.on==="on";return q("toggle",V+`& .ui-switch { appearance: none; width: 44px; height: 24px; border-radius: 999px; background: var(--line, rgba(0,0,0,.2)); position: relative; cursor: pointer; transition: background .2s; }
  & .ui-switch:checked { background: var(--accent, currentColor); }
  & .ui-switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: left .2s; }
  & .ui-switch:checked::after { left: 23px; }
`)+`
  <div class="nn-ui-toggle">
    <div class="ui-row">
      <input class="ui-switch" type="checkbox"${i?" checked":""}>
      <label class="ui-label">${s(n.label)}</label>
    </div>
  </div>
${$("ui-toggle")}`},extract:e=>{let t=U(e,"ui-toggle");if(!t)throw new d(`citizen "ui-toggle" extract: the class="nn-ui-toggle" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),on:/\schecked[\s>]/.test(t)?"on":"off"}}},cn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The checkbox's label, beside it."},{name:"checked",tier:"advanced",type:"enum",label:"Starts",options:["off","on"],description:"Whether it starts checked."}],Xe={kind:"ui-check",name:"Checkbox",category:"UI Components",variants:["check"],propSpecs:cn,defaults:()=>({label:"I agree to the terms",checked:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="check")throw new d(`citizen "ui-check": unknown variant "${t}" (known: "check")`);let n=e;return q("check",V)+`
  <div class="nn-ui-check">
    <div class="ui-row">
      <input class="ui-field" type="checkbox"${n.checked==="on"?" checked":""}>
      <label class="ui-label">${s(n.label)}</label>
    </div>
  </div>
${$("ui-check")}`},extract:e=>{let t=U(e,"ui-check");if(!t)throw new d(`citizen "ui-check" extract: the class="nn-ui-check" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),checked:/\schecked[\s>]/.test(t)?"on":"off"}}},dn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The rating's label, above the stars."},{name:"max",tier:"recommended",type:"number",label:"Stars",range:[3,10],description:"How many stars the rating shows."},{name:"value",tier:"advanced",type:"number",label:"Filled",range:[0,10],description:"How many start filled."}],Ze={kind:"ui-rating",name:"Rating",category:"UI Components",variants:["stars"],propSpecs:dn,defaults:()=>({label:"Rate the work",max:5,value:0}),render:(e,t)=>{if(t!==void 0&&t!=="stars")throw new d(`citizen "ui-rating": unknown variant "${t}" (known: "stars")`);let n=e,i=Math.max(3,Math.min(10,n.max??5)),r=Math.max(0,Math.min(i,n.value??0)),l="";for(let a=1;a<=i;a++)l+=`<span class="ui-star${a<=r?" filled":""}">\u2605</span>`;return q("rating",V+`& .ui-stars { font-size: 22px; letter-spacing: 4px; color: var(--line, rgba(0,0,0,.2)); }
  & .ui-star.filled { color: var(--accent, currentColor); }
`)+`
  <div class="nn-ui-rating">
    <label class="ui-label">${s(n.label)}</label>
    <div class="ui-stars">${l}</div>
  </div>
${$("ui-rating")}`},extract:e=>{if(e.indexOf('class="nn-ui-rating"')===-1)throw new d(`citizen "ui-rating" extract: the class="nn-ui-rating" anchor is missing \u2014 this markup is not this citizen's render`);let t=e.indexOf("<label",e.indexOf('class="nn-ui-rating"')),n=m((e.slice(t,e.indexOf("</label>",t)).match(/>([\s\S]*)$/)??["",""])[1]??""),i=e.indexOf('class="ui-stars"',t),r=e.slice(e.indexOf(">",i)+1,e.indexOf("</div>",i));if(!r)throw new d(`citizen "ui-rating" extract: the class="nn-ui-rating" anchor is missing \u2014 this markup is not this citizen's render`);let l=(r.match(/ui-star/g)??[]).length,a=(r.match(/ui-star filled/g)??[]).length;return{label:n,max:l,value:a}}},pn=[...te("text area"),{name:"rows",tier:"advanced",type:"number",label:"Rows",range:[2,20],description:"How tall the field starts."}],et={kind:"ui-textarea",name:"Text Area",category:"UI Components",variants:["long"],propSpecs:pn,defaults:()=>({label:"Tell us more",placeholder:"A few lines\u2026",help:"",rows:5}),render:(e,t)=>{if(t!==void 0&&t!=="long")throw new d(`citizen "ui-textarea": unknown variant "${t}" (known: "long")`);let n=e,i=Math.max(2,Math.min(20,n.rows??5));return q("textarea",V)+`
  <div class="nn-ui-textarea">
    <label class="ui-label">${s(n.label)}</label>
    <textarea class="ui-field" rows="${i}" placeholder="${s(n.placeholder)}"></textarea>
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${$("ui-textarea")}`},extract:e=>{let t=U(e,"ui-textarea");if(!t)throw new d(`citizen "ui-textarea" extract: the class="nn-ui-textarea" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),placeholder:m((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),rows:Number((t.match(/rows="(\d+)"/)??["","5"])[1]??5),help:K(t)}}},hn=[...te("number input"),{name:"min",tier:"recommended",type:"number",label:"Min",range:[-1e4,1e4],description:"The lowest value accepted."},{name:"max",tier:"recommended",type:"number",label:"Max",range:[-1e4,1e4],description:"The highest value accepted."},{name:"step",tier:"advanced",type:"number",label:"Step",range:[1,1e3],description:"How much one arrow-click moves."}],tt={kind:"ui-number",name:"Number Input",category:"UI Components",variants:["field"],propSpecs:hn,defaults:()=>({label:"Guests",placeholder:"How many?",help:"",min:1,max:20,step:1}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new d(`citizen "ui-number": unknown variant "${t}" (known: "field")`);let n=e;return q("number",V)+`
  <div class="nn-ui-number">
    <label class="ui-label">${s(n.label)}</label>
    <input class="ui-field" type="number" min="${n.min??0}" max="${n.max??100}" step="${n.step??1}" placeholder="${s(n.placeholder)}">
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${$("ui-number")}`},extract:e=>{let t=U(e,"ui-number");if(!t)throw new d(`citizen "ui-number" extract: the class="nn-ui-number" anchor is missing \u2014 this markup is not this citizen's render`);let n=(i,r)=>Number((t.match(new RegExp("\\s"+i+'="(-?[\\d.]+)"'))??["",String(r)])[1]??r);return{label:X(t),placeholder:m((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),min:n("min",0),max:n("max",100),step:n("step",1),help:K(t)}}},un=[...te("radio group"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the group."},description:"The choices, in order \u2014 one carries the check."},{name:"picked",tier:"advanced",type:"number",label:"Checked choice",range:[1,30],description:"Which choice starts checked (1-based)."}],nt={kind:"ui-radio",name:"Radio Group",category:"UI Components",variants:["one"],propSpecs:un,defaults:()=>({label:"The occasion",placeholder:"",help:"",options:["Bridal","Party","Everyday"],picked:1}),render:(e,t)=>{if(t!==void 0&&t!=="one")throw new d(`citizen "ui-radio": unknown variant "${t}" (known: "one")`);let n=e,i=Math.max(1,Math.min((n.options??[]).length,n.picked??1)),r=(n.options??[]).map((l,a)=>`    <div class="ui-row">
      <input class="ui-field" type="radio"${a+1===i?" checked":""}>
      <label class="ui-label">${s(l)}</label>
    </div>`).join(`
`);return q("radio",V)+`
  <div class="nn-ui-radio">
    <label class="ui-label">${s(n.label)}</label>
${r}
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${$("ui-radio")}`},extract:e=>{let t=U(e,"ui-radio");if(!t)throw new d(`citizen "ui-radio" extract: the class="nn-ui-radio" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(r=>m(r[1]??"")),i=[...t.matchAll(/<input class="ui-field" type="radio"(\s+checked)?>/g)].findIndex(r=>r[1])+1||1;return{label:n[0]??"",options:n.slice(1),picked:i,help:K(t)}}},mn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The date's label, above the field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],rt={kind:"ui-date",name:"Date",category:"UI Components",variants:["day"],propSpecs:mn,defaults:()=>({label:"The date",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="day")throw new d(`citizen "ui-date": unknown variant "${t}" (known: "day")`);let n=e;return q("date",V)+`
  <div class="nn-ui-date">
    <label class="ui-label">${s(n.label)}</label>
    <input class="ui-field" type="date">
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${$("ui-date")}`},extract:e=>{let t=U(e,"ui-date");if(!t)throw new d(`citizen "ui-date" extract: the class="nn-ui-date" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="date"/.test(t))throw new d('citizen "ui-date" extract: the date field is missing from the anchor slice');return{label:X(t),help:K(t)}}},fn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The upload's label, above the picker."},{name:"accept",tier:"advanced",type:"text",label:"Accept",description:"The file types the picker allows \u2014 e.g. .pdf,.jpg"},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the picker."}],it={kind:"ui-file",name:"File Upload",category:"UI Components",variants:["pick"],propSpecs:fn,defaults:()=>({label:"Send a reference",accept:"",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="pick")throw new d(`citizen "ui-file": unknown variant "${t}" (known: "pick")`);let n=e,i=(n.accept??"").trim();return q("file",V+`& .ui-filefield { padding: 8px 10px; }
`)+`
  <div class="nn-ui-file">
    <label class="ui-label">${s(n.label)}</label>
    <input class="ui-field ui-filefield" type="file"${i?` accept="${s(i)}"`:""}>
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${$("ui-file")}`},extract:e=>{let t=U(e,"ui-file");if(!t)throw new d(`citizen "ui-file" extract: the class="nn-ui-file" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),accept:m((t.match(/accept="([^"]*)"/)??["",""])[1]??""),help:K(t)}}},gn=[...te("search field")],at={kind:"ui-search",name:"Search",category:"UI Components",variants:["field"],propSpecs:gn,defaults:()=>({label:"Search the site",placeholder:"What are you looking for\u2026",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new d(`citizen "ui-search": unknown variant "${t}" (known: "field")`);let n=e;return q("search",V)+`
  <div class="nn-ui-search">
    <label class="ui-label">${s(n.label)}</label>
    <input class="ui-field" type="search" placeholder="${s(n.placeholder)}">
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${$("ui-search")}`},extract:e=>{let t=U(e,"ui-search");if(!t)throw new d(`citizen "ui-search" extract: the class="nn-ui-search" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="search"/.test(t))throw new d('citizen "ui-search" extract: the search field is missing from the anchor slice');return{label:X(t),placeholder:m((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),help:K(t)}}},bn=[...te("checkbox group"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the group."},description:"The choices, in order \u2014 any number carry checks."},{name:"checked",tier:"advanced",type:"text",label:"Checked choices",description:'Which choices start checked, comma-separated positions \u2014 e.g. "1,3" (1-based).'}],ot={kind:"ui-checks",name:"Checkbox Group",category:"UI Components",variants:["many"],propSpecs:bn,defaults:()=>({label:"The services",placeholder:"",help:"",options:["Bridal","Party","Everyday"],checked:"1"}),render:(e,t)=>{if(t!==void 0&&t!=="many")throw new d(`citizen "ui-checks": unknown variant "${t}" (known: "many")`);let n=e,i=new Set((n.checked??"").split(",").map(l=>parseInt(l.trim(),10)).filter(l=>Number.isFinite(l)&&l>=1)),r=(n.options??[]).map((l,a)=>`    <div class="ui-row">
      <input class="ui-field" type="checkbox"${i.has(a+1)?" checked":""}>
      <label class="ui-label">${s(l)}</label>
    </div>`).join(`
`);return q("checks",V)+`
  <div class="nn-ui-checks">
    <label class="ui-label">${s(n.label)}</label>
${r}
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${$("ui-checks")}`},extract:e=>{let t=U(e,"ui-checks");if(!t)throw new d(`citizen "ui-checks" extract: the class="nn-ui-checks" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(r=>m(r[1]??"")),i=[...t.matchAll(/<input class="ui-field" type="checkbox"(\s+checked)?>/g)].map((r,l)=>r[1]?l+1:0).filter(Boolean);return{label:n[0]??"",options:n.slice(1),checked:i.join(","),help:K(t)}}},yn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The time's label, above the field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],st={kind:"ui-time",name:"Time",category:"UI Components",variants:["hour"],propSpecs:yn,defaults:()=>({label:"The time",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="hour")throw new d(`citizen "ui-time": unknown variant "${t}" (known: "hour")`);let n=e;return q("time",V)+`
  <div class="nn-ui-time">
    <label class="ui-label">${s(n.label)}</label>
    <input class="ui-field" type="time">
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${$("ui-time")}`},extract:e=>{let t=U(e,"ui-time");if(!t)throw new d(`citizen "ui-time" extract: the class="nn-ui-time" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="time"/.test(t))throw new d('citizen "ui-time" extract: the time field is missing from the anchor slice');return{label:X(t),help:K(t)}}},xn=[...te("multi-select"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the list."},description:"The choices, in order \u2014 the visitor picks any number."},{name:"size",tier:"advanced",type:"number",label:"Rows shown",range:[2,12],description:"How many choices the list shows at once."}],lt={kind:"ui-multi",name:"Multi-Select",category:"UI Components",variants:["list"],propSpecs:xn,defaults:()=>({label:"The days",placeholder:"",help:"",options:["Monday","Wednesday","Friday"],size:3}),render:(e,t)=>{if(t!==void 0&&t!=="list")throw new d(`citizen "ui-multi": unknown variant "${t}" (known: "list")`);let n=e,i=Math.max(2,Math.min(12,n.size??3)),r=(n.options??[]).map(l=>`      <option>${s(l)}</option>`).join(`
`);return q("multi",V+`& select.ui-field[multiple] { padding: 6px; }
`)+`
  <div class="nn-ui-multi">
    <label class="ui-label">${s(n.label)}</label>
    <select class="ui-field" multiple size="${i}">
${r}
    </select>
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${$("ui-multi")}`},extract:e=>{let t=U(e,"ui-multi");if(!t)throw new d(`citizen "ui-multi" extract: the class="nn-ui-multi" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),options:[...t.matchAll(/<option>([\s\S]*?)<\/option>/g)].map(n=>m(n[1]??"")),size:Number((t.match(/size="(\d+)"/)??["","3"])[1]??3),help:K(t)}}},wn=[...te("tags field"),{name:"tags",tier:"recommended",type:"list",label:"Tags",item:{name:"tag",tier:"recommended",type:"text",label:"Tag",description:"One tag chip."},description:"The chips, in order."}],ct={kind:"ui-tags",name:"Tags",category:"UI Components",variants:["chips"],propSpecs:wn,defaults:()=>({label:"The interests",placeholder:"",help:"",tags:["Henna","Bridal","Minimal"]}),render:(e,t)=>{if(t!==void 0&&t!=="chips")throw new d(`citizen "ui-tags": unknown variant "${t}" (known: "chips")`);let n=e,i=(n.tags??[]).map(r=>`<span class="ui-tag">${s(r)}</span>`).join("");return q("tags",V+`& .ui-tags { display: flex; flex-wrap: wrap; gap: 8px; }
  & .ui-tag { font-family: var(--label, system-ui, sans-serif); font-size: .8rem; padding: 4px 12px; border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 999px; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); }
`)+`
  <div class="nn-ui-tags">
    <label class="ui-label">${s(n.label)}</label>
    <div class="ui-tags">${i}</div>
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${$("ui-tags")}`},extract:e=>{let t=U(e,"ui-tags");if(!t)throw new d(`citizen "ui-tags" extract: the class="nn-ui-tags" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),tags:[...t.matchAll(/<span class="ui-tag">([^<]*)<\/span>/g)].map(n=>m(n[1]??"")),help:K(t)}}},kn=[{name:"label",tier:"recommended",type:"text",label:"Line",description:"The line beside the bot-check box."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the box."}],dt={kind:"ui-captcha",name:"Captcha",category:"UI Components",variants:["bot"],propSpecs:kn,defaults:()=>({label:"I'm not a robot",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="bot")throw new d(`citizen "ui-captcha": unknown variant "${t}" (known: "bot")`);let n=e;return q("captcha",V+`& .ui-captcha { display: inline-flex; flex-direction: column; gap: 8px; border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; background: color-mix(in srgb, var(--paper, #fff) 75%, transparent); padding: 14px 16px; max-width: 320px; }
`)+`
  <div class="nn-ui-captcha">
    <div class="ui-captcha">
      <div class="ui-row">
        <input class="ui-field" type="checkbox">
        <label class="ui-label">${s(n.label)}</label>
      </div>
    </div>
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${$("ui-captcha")}`},extract:e=>{let t=U(e,"ui-captcha");if(!t)throw new d(`citizen "ui-captcha" extract: the class="nn-ui-captcha" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="checkbox"/.test(t))throw new d('citizen "ui-captcha" extract: the bot-check box is missing from the anchor slice');return{label:[...t.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(i=>m(i[1]??""))[0]??"",help:K(t)}}},vn=[...te("autocomplete"),{name:"suggestions",tier:"recommended",type:"list",label:"Suggestions",item:{name:"suggestion",tier:"recommended",type:"text",label:"Suggestion",description:"One suggestion as the visitor types."},description:"The suggestions the field offers."}],pt={kind:"ui-complete",name:"Autocomplete",category:"UI Components",variants:["suggest"],propSpecs:vn,defaults:()=>({label:"The city",placeholder:"Start typing\u2026",help:"",suggestions:["Mumbai","Delhi","Bengaluru"]}),render:(e,t)=>{if(t!==void 0&&t!=="suggest")throw new d(`citizen "ui-complete": unknown variant "${t}" (known: "suggest")`);let n=e,i=(n.suggestions??[]).map(r=>`      <option value="${s(r)}"></option>`).join(`
`);return q("complete",V)+`
  <div class="nn-ui-complete">
    <label class="ui-label">${s(n.label)}</label>
    <input class="ui-field" type="text" list="nn-dl-ui-complete" placeholder="${s(n.placeholder)}">
    <datalist id="nn-dl-ui-complete">
${i}
    </datalist>
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${$("ui-complete")}`},extract:e=>{let t=U(e,"ui-complete");if(!t)throw new d(`citizen "ui-complete" extract: the class="nn-ui-complete" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),placeholder:m((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),suggestions:[...t.matchAll(/<option value="([^"]*)"><\/option>/g)].map(n=>m(n[1]??"")),help:K(t)}}};var $n=[{name:"stats",tier:"recommended",type:"list",label:"Cards (unbound)",item:{name:"item",tier:"recommended",type:"text",label:"Card",description:"One card's raw data \u2014 the keys the card renders."},description:"The cards when the repeater is NOT bound to a collection."},{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the cards."},{name:"titleField",tier:"recommended",type:"text",label:"Title field",description:"The collection's field the card titles come from."},{name:"textField",tier:"recommended",type:"text",label:"Text field",description:"The collection's field the card texts come from."},{name:"columns",tier:"advanced",type:"enum",label:"Columns",options:["two","three","four"],description:"How many cards a row carries."}],ht={kind:"repeater",name:"Repeater",category:"CMS",variants:["cards"],propSpecs:$n,defaults:()=>({heading:"What we offer",titleField:"title",textField:"text",columns:"three"}),render:(e,t)=>{if(t!==void 0&&t!=="cards")throw new d(`citizen "repeater": unknown variant "${t}" (known: "cards")`);let n=e,i=n.columns==="two"?2:n.columns==="four"?4:3,l=(n.stats??[]).map(a=>{let u=a[n.titleField??"title"]??"",g=a[n.textField??"text"]??"";return`      <div class="rp-card">
        <div class="rp-title">${s(u)}</div>
        <div class="rp-text">${Z(s(g))}</div>
      </div>`}).join(`
`);return D("repeater",`& .rp-grid { display: grid; grid-template-columns: repeat(${i}, 1fr); gap: 20px; max-width: 960px; margin-top: 24px; }
  & .rp-card { background: color-mix(in srgb, var(--paper, #fff) 55%, transparent); border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 10px; padding: 18px 20px; }
  & .rp-title { font-family: var(--display, Georgia, serif); font-size: 1.05rem; margin-bottom: 8px; }
  & .rp-text { font-size: .95rem; color: var(--soft, rgba(0,0,0,.6)); line-height: 1.6; }
  @media (max-width: 768px) { & .rp-grid { grid-template-columns: 1fr; } }
`)+`
  <h2 class="band-title">${s(n.heading)}</h2>
    <div class="rp-grid">
${l}
    </div>
${$("repeater")}`},extract:e=>{if(!e.includes('class="nn-repeater"')&&!e.includes("rp-grid"))throw new d(`citizen "repeater" extract: the class="nn-repeater" anchor is missing \u2014 this markup is not this citizen's render`);let t=m((e.match(/<h2 class="band-title">([^<]*)<\/h2>/)??["",""])[1]??""),n=(e.match(/repeat\((\d)/)??[])[1],i=[...e.matchAll(/<div class="rp-card">\s*<div class="rp-title">([^<]*)<\/div>\s*<div class="rp-text">([\s\S]*?)<\/div>\s*<\/div>/g)].map(r=>({title:m(r[1]??""),text:ee(m((r[2]??"").trim()))}));return{heading:t,columns:n==="2"?"two":n==="4"?"four":"three",...i.length?{stats:i,titleField:"title",textField:"text"}:{}}}};var Sn=/^(auto|\d+(\.\d+)?fr|\d+px|minmax\(\d+px,\s*auto\))$/i,ut=e=>{let t=[],n=0,i="";for(let r of e)r==="("?n++:r===")"&&n--,r===","&&n===0?(t.push(i),i=""):i+=r;return t.push(i),t.map(r=>r.trim()).filter(Boolean)},mt=(e,t)=>{let n=ut(e??"");return(n.length?n:ut(t)).map(r=>Sn.test(r)?r.toLowerCase().replace(/\s*,\s*/g,","):"1fr")},zn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the grid."},{name:"cols",tier:"recommended",type:"text",label:"Column tracks",description:"The fr template, comma-separated \u2014 e.g. 1fr,9fr. The canvas ruler reads these off the selected section."},{name:"rows",tier:"recommended",type:"text",label:"Row tracks",description:"The row template, comma-separated \u2014 e.g. minmax(240px,Auto),minmax(180px,Auto). The left ladder reads these."},{name:"cells",tier:"recommended",type:"list",label:"Cells",item:{name:"cell",tier:"recommended",type:"text",label:"Cell",description:"One cell \u2014 Title | The cell's text."},description:"The cells flow into the tracks in order."},{name:"gap",tier:"advanced",type:"text",label:"Gap",description:"The gutter between tracks, px \u2014 e.g. 24px."}],ft={kind:"grid",name:"Grid",category:"Sections",variants:["tracks"],propSpecs:zn,defaults:()=>({heading:"Built on the grid",cols:"1fr,1fr",rows:"minmax(220px,Auto)",gap:"24px",cells:[{cell:"Measured first | Every track is named before a single pixel is placed."},{cell:"Honest reflow | The same tracks collapse to one column on a phone."}]}),render:(e,t)=>{if(t!==void 0&&t!=="tracks")throw new d(`citizen "grid": unknown variant "${t}" (known: "tracks")`);let n=e,i=mt(n.cols,"1fr,1fr"),r=mt(n.rows,"minmax(220px,auto)"),l=/^\d+px$/.test((n.gap??"").trim())?(n.gap??"").trim():"24px",a=(n.cells??[]).map(u=>{let g=u?.cell??"",C=g.indexOf("|"),E=(C>=0?g.slice(0,C):g).trim(),z=C>=0?g.slice(C+1).trim():"";return`      <div class="nn-cell">
        <div class="nn-cell-title">${s(E)}</div>
        <div class="nn-cell-text">${Z(s(z))}</div>
      </div>`}).join(`
`);return D("grid",`& .nn-grid-canvas { display: grid; grid-template-columns: ${i.join(" ")}; grid-template-rows: ${r.join(" ")}; gap: ${l}; max-width: 1080px; margin-top: 24px; }
  & .nn-cell { background: color-mix(in srgb, var(--paper, #fff) 55%, transparent); border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 10px; padding: 18px 20px; }
  & .nn-cell-title { font-family: var(--display, Georgia, serif); font-size: 1.05rem; margin-bottom: 8px; }
  & .nn-cell-text { font-size: .95rem; color: var(--soft, rgba(0,0,0,.6)); line-height: 1.6; }
  @media (max-width: 768px) { & .nn-grid-canvas { grid-template-columns: 1fr; grid-template-rows: auto; } }
`)+`
  <h2 class="band-title">${s(n.heading??"")}</h2>
    <div class="nn-grid-canvas">
${a}
    </div>
${$("grid")}`},extract:e=>{if(!e.includes("nn-grid-canvas"))throw new d(`citizen "grid" extract: the class="nn-grid-canvas" anchor is missing \u2014 this markup is not this citizen's render`);let t=m((e.match(/<h2 class="band-title">([^<]*)<\/h2>/)??["",""])[1]??""),n=u=>{let g=[],C=0,E="";for(let z of u)z==="("?C++:z===")"&&C--,z===" "&&C===0?(g.push(E),E=""):E+=z;return g.push(E),g.map(z=>z.trim()).filter(Boolean)},i=n((e.match(/grid-template-columns:\s*([^;]+);/)??["",""])[1]?.trim()??""),r=n((e.match(/grid-template-rows:\s*([^;]+);/)??["",""])[1]?.trim()??""),l=(e.match(/\.nn-grid-canvas \{[^}]*?gap:\s*(\d+px)/)??[])[1]??"24px",a=[...e.matchAll(/<div class="nn-cell">\s*<div class="nn-cell-title">([^<]*)<\/div>\s*<div class="nn-cell-text">([\s\S]*?)<\/div>\s*<\/div>/g)].map(u=>({cell:[m(u[1]??""),ee(m((u[2]??"").trim()))].filter(Boolean).join(" | ")}));return{heading:t,cols:i.join(","),rows:r.join(","),gap:l,cells:a}}};var gt=new Map([Ce,Le,Ne,De,je,He,We,Me,qe,Ve,_e,Ue,Ge,Je,Ye,Ke,Qe,Xe,Ze,et,tt,nt,rt,it,at,ot,st,lt,ct,dt,pt,ht,ft].map(e=>[e.kind,e]));function bt(e){let t=gt.get(e);if(!t)throw new Error(`catalog: no citizen named "${e}" \u2014 the known kinds are: ${Tn().join(", ")}`);return t}function Tn(){return[...gt.keys()]}var oe={beauty:{label:"Beauty & Bridal",light:{paper:"#faf6f1",ink:"#2b2420",soft:"#6f6259",accent:"#9c5a4c","accent-soft":"rgba(156,90,76,.14)",line:"rgba(43,36,32,.16)",card:"#fffdf9"},dark:{paper:"#191412",ink:"#ede4da",soft:"#a89a8e",accent:"#d29486","accent-soft":"rgba(210,148,134,.13)",line:"rgba(237,228,218,.18)",card:"#221b18"}},interiors:{label:"Interiors & Spaces",light:{paper:"#f4f1ea",ink:"#3b3126",soft:"#857b6e",accent:"#a98d5f","accent-soft":"rgba(169,141,95,.15)",line:"rgba(59,49,38,.18)",card:"#fffdf6"},dark:{paper:"#1c1915",ink:"#e4dcc8",soft:"#a39a8a",accent:"#c9ae7c","accent-soft":"rgba(201,174,124,.14)",line:"rgba(228,220,200,.2)",card:"#262119"}},wellness:{label:"Nutrition & Mind",light:{paper:"#f5f7f2",ink:"#26332b",soft:"#66756c",accent:"#4f7a5e","accent-soft":"rgba(79,122,94,.14)",line:"rgba(38,51,43,.17)",card:"#fdfefb"},dark:{paper:"#151b17",ink:"#e2e8df",soft:"#93a298",accent:"#8fb99e","accent-soft":"rgba(143,185,158,.13)",line:"rgba(226,232,223,.19)",card:"#1c2420"}},coaching:{label:"Coaching & Movement",light:{paper:"#faf7f0",ink:"#23211c",soft:"#6e6a60",accent:"#a07d22","accent-soft":"rgba(160,125,34,.15)",line:"rgba(35,33,28,.16)",card:"#fffdf7"},dark:{paper:"#181613",ink:"#ece7da",soft:"#a29b8c",accent:"#d3ac4e","accent-soft":"rgba(211,172,78,.14)",line:"rgba(236,231,218,.19)",card:"#201d18"}},bakes:{label:"Bakes & Cakes",light:{paper:"#fbf6ec",ink:"#35281e",soft:"#77664f",accent:"#b4763b","accent-soft":"rgba(180,118,59,.15)",line:"rgba(53,40,30,.17)",card:"#fffdf6"},dark:{paper:"#1a1410",ink:"#f0e6d6",soft:"#a8977f",accent:"#d19a5e","accent-soft":"rgba(209,154,94,.14)",line:"rgba(240,230,214,.19)",card:"#241b14"}},estates:{label:"Real Estate",light:{paper:"#f7f6f3",ink:"#262b31",soft:"#68707a",accent:"#8c7a54","accent-soft":"rgba(140,122,84,.15)",line:"rgba(38,43,49,.16)",card:"#fefdfb"},dark:{paper:"#16191c",ink:"#e5e7e4",soft:"#98a1a8",accent:"#c0aa78","accent-soft":"rgba(192,170,120,.14)",line:"rgba(229,231,228,.19)",card:"#1d2125"}},atelier:{label:"Fashion & Atelier",light:{paper:"#fbfaf8",ink:"#1e1c1a",soft:"#6c6862",accent:"#7a3b3b","accent-soft":"rgba(122,59,59,.13)",line:"rgba(30,28,26,.15)",card:"#ffffff"},dark:{paper:"#171514",ink:"#ece8e2",soft:"#a29c93",accent:"#c07a6f","accent-soft":"rgba(192,122,111,.13)",line:"rgba(236,232,226,.18)",card:"#201d1b"}},education:{label:"Tutors & Learning",light:{paper:"#f8f7f2",ink:"#2a2d33",soft:"#6a6f78",accent:"#46617a","accent-soft":"rgba(70,97,122,.14)",line:"rgba(42,45,51,.16)",card:"#fefdfb"},dark:{paper:"#16181b",ink:"#e4e6ea",soft:"#99a0ab",accent:"#8ba6c0","accent-soft":"rgba(139,166,192,.14)",line:"rgba(228,230,234,.19)",card:"#1d2024"}},pets:{label:"Pets & Care",light:{paper:"#f7f5ef",ink:"#2e2a22",soft:"#6f6a5c",accent:"#5a6b3f","accent-soft":"rgba(90,107,63,.14)",line:"rgba(46,42,34,.16)",card:"#fefcf7"},dark:{paper:"#171612",ink:"#eae6da",soft:"#a19a88",accent:"#a9ba80","accent-soft":"rgba(169,186,128,.13)",line:"rgba(234,230,218,.18)",card:"#201e18"}}};var W=e=>e===void 0?"0":typeof e=="number"?`${e}px`:e,pe=["header","sidebar-left","main","sidebar-right","footer"],ge=e=>e.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),yt=oe,fe=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),xt={single:"minmax(0, 1fr)","with-left-sidebar":"minmax(0, 280px) minmax(0, 1fr)","with-right-sidebar":"minmax(0, 1fr) minmax(0, 280px)","both-sidebars":"minmax(0, 240px) minmax(0, 1fr) minmax(0, 240px)"};function wt(e){return e==="header"?"header":e==="main"?"main":e==="sidebar-left"||e==="sidebar-right"?"aside":"div"}function Cn(e,t,n){let i=new Map;return(e??[]).map(r=>{if(r.hidden)return null;let l=t(r.kind),a=r.variant??l.variants[0]??"",u=(i.get(r.kind)??0)+1;i.set(r.kind,u);let g=r.label===void 0?"":` label="${encodeURIComponent(r.label)}"`,C=r.size?.w===void 0?"":` w="${r.size.w}"`,E=r.size?.h===void 0?"":` h="${r.size.h}"`,z=r.style===void 0?"":` style="${encodeURIComponent(JSON.stringify(r.style))}"`,_=r.pos===void 0?"":` pos="${encodeURIComponent(JSON.stringify(r.pos))}"`,B=r.grid===void 0?"":` grid="${encodeURIComponent(JSON.stringify(r.grid))}"`,O=r.bp===void 0?"":` bp="${encodeURIComponent(JSON.stringify(r.bp))}"`,P=r.bind===void 0||Object.keys(r.bind).length===0?"":` bind="${encodeURIComponent(JSON.stringify(r.bind))}"`,f=[];if(r.size?.w!==void 0&&f.push(`width:${r.size.w}px`,"margin-inline:auto"),r.size?.h!==void 0&&f.push(`height:${r.size.h}px`),r.pos?f.push(r.style?.absolutized?"position:absolute":"position:relative",`left:${r.pos.x}px`,`top:${r.pos.y}px`):r.style?.absolutized&&f.push("position:absolute","left:0px","top:0px"),r.grid&&((r.grid.c!==void 0||r.grid.span!==void 0)&&f.push(`grid-column:${r.grid.c??"auto"} / span ${r.grid.span??12}`),(r.grid.r!==void 0||r.grid.rspan!==void 0)&&f.push(`grid-row:${r.grid.r??"auto"} / span ${r.grid.rspan??1}`)),r.style?.align&&f.push(`text-align:${r.style.align}`),r.style?.valign&&f.push(`align-self:${r.style.valign}`),r.style?.width!==void 0?f.push(`max-width:${r.style.width}px`,"margin-inline:auto"):r.style?.stretch&&f.push("max-width:100%","margin-inline:auto"),r.style?.padSides){let o=r.style.padSides;f.push(`padding:${W(o.t)} ${W(o.r)} ${W(o.b)} ${W(o.l)}`)}else r.style?.pad!==void 0&&f.push(`padding:${W(r.style.pad)}`);if(r.style?.dock==="left"&&(r.style.width!==void 0||r.style.stretch)?f.push("margin-left:0","margin-right:auto"):r.style?.dock==="right"&&(r.style.width!==void 0||r.style.stretch)?f.push("margin-left:auto","margin-right:0"):r.style?.dock==="center"&&(r.style.width!==void 0||r.style.stretch)&&f.push("margin-inline:auto"),r.style?.fontSize!==void 0&&f.push(`font-size:${r.style.fontSize}px`),r.style?.fontWeight!==void 0&&f.push(`font-weight:${r.style.fontWeight}`),r.style?.textColor&&f.push(`color:${r.style.textColor}`),r.style?.bg&&f.push(`background:${r.style.bg}`),r.style?.fontFamily&&f.push(`font-family:${r.style.fontFamily}`),r.style?.opacity!==void 0&&f.push(`opacity:${r.style.opacity/100}`),r.style?.z!==void 0&&f.push(`z-index:${r.style.z}`),r.style?.lineHeight!==void 0&&f.push(`line-height:${r.style.lineHeight}`),r.style?.letterSpacing!==void 0&&f.push(`letter-spacing:${r.style.letterSpacing}px`),r.style?.textTransform&&f.push(`text-transform:${r.style.textTransform}`),r.style?.radiusCorners){let o=r.style.radiusCorners;f.push(`border-radius:${o.tl??0}px ${o.tr??0}px ${o.br??0}px ${o.bl??0}px`)}else r.style?.radius!==void 0&&f.push(`border-radius:${r.style.radius}px`);if(r.style?.borderSides){let o=r.style.borderSides;f.push(`border-width:${o.t??0}px ${o.r??0}px ${o.b??0}px ${o.l??0}px`),f.push(`border-style:${r.style.borderStyle??"solid"}`),f.push(`border-color:${r.style.borderColor??"currentColor"}`)}else r.style?.borderWidth&&f.push(`border:${r.style.borderWidth}px solid ${r.style.borderColor??"currentColor"}`);if(r.style?.shadow){let o=r.style.shadow;f.push(`box-shadow:${o.x??0}px ${o.y??2}px ${o.blur??8}px ${o.spread??0}px ${o.color??"rgba(0,0,0,.16)"}`)}else r.style?.shadowBlur&&f.push(`box-shadow:0 2px ${r.style.shadowBlur}px rgba(0,0,0,.16)`);if(r.style?.marginSides){let o=r.style.marginSides;f.push(`margin:${W(o.t)} ${W(o.r)} ${W(o.b)} ${W(o.l)}`)}else r.style?.margin!==void 0&&f.push(`margin-bottom:${W(r.style.margin)}`);let M=f.length?` style="${f.join(";")}"`:"",R=r.style?.fx?.entrance?` nn-fx-${r.style.fx.entrance}`:"",G=r.style?.fx?.reveal?" data-nn-reveal":"",A=l,b={...typeof A.defaults=="function"?A.defaults():A.defaults??{},...r.props??{}};if(r.bind&&n){let o={...r.props};for(let[h,y]of Object.entries(r.bind)){let w=n.find(I=>I.name===y);w&&(o[h]=w.records.map(I=>{let T={};for(let[ie,le]of Object.entries(I))T[ie]=String(le??"");return T}))}b=o}let x=l.render(b,a),p=r.style?.ts?ge(String(r.style.ts)):null,c=M||p||R||G?x.replace(/(<(?:section|div|header|footer|nav|article|main|figure|aside|blockquote|p|h[1-6]|dl|ul|ol)\b)([^>]*)/,(o,h,y)=>{let w=y;if(p){let I=w.match(/\s*class="([^"]*)"/);I?w=w.replace(I[0],` class="${I[1]} nn-ts-${p}"`):w=` class="nn-ts-${p}"`+w}if(R){let I=w.match(/\s*class="([^"]*)"/);I?w=w.replace(I[0],` class="${I[1]}${R}"`):w=` class="${R.trim()}"`+w}return h+(M??"")+w+G}):x,v=[],S=o=>{let h=[];if(!o)return h;if(o.align&&h.push(`text-align:${o.align}`),o.valign&&h.push(`align-self:${o.valign}`),o.width!==void 0&&h.push(`max-width:${o.width}px`,"margin-inline:auto"),o.padSides){let y=o.padSides;h.push(`padding:${W(y.t)} ${W(y.r)} ${W(y.b)} ${W(y.l)}`)}else o.pad!==void 0&&h.push(`padding:${W(o.pad)}`);if(o.fontSize!==void 0&&h.push(`font-size:${o.fontSize}px`),o.fontWeight!==void 0&&h.push(`font-weight:${o.fontWeight}`),o.textColor&&h.push(`color:${o.textColor}`),o.bg&&h.push(`background:${o.bg}`),o.fontFamily&&h.push(`font-family:${o.fontFamily}`),o.borderSides){let y=o.borderSides;h.push(`border-width:${y.t??0}px ${y.r??0}px ${y.b??0}px ${y.l??0}px`),h.push(`border-style:${o.borderStyle??"solid"}`),h.push(`border-color:${o.borderColor??"currentColor"}`)}else o.borderWidth&&h.push(`border:${o.borderWidth}px solid ${o.borderColor??"currentColor"}`);if(o.radiusCorners){let y=o.radiusCorners;h.push(`border-radius:${y.tl??0}px ${y.tr??0}px ${y.br??0}px ${y.bl??0}px`)}else o.radius!==void 0&&h.push(`border-radius:${o.radius}px`);if(o.shadow){let y=o.shadow;h.push(`box-shadow:${y.x??0}px ${y.y??2}px ${y.blur??8}px ${y.spread??0}px ${y.color??"rgba(0,0,0,.16)"}`)}else o.shadowBlur&&h.push(`box-shadow:0 2px ${o.shadowBlur}px rgba(0,0,0,.16)`);if(o.lineHeight!==void 0&&h.push(`line-height:${o.lineHeight}`),o.letterSpacing!==void 0&&h.push(`letter-spacing:${o.letterSpacing}px`),o.textTransform&&h.push(`text-transform:${o.textTransform}`),o.opacity!==void 0&&h.push(`opacity:${o.opacity/100}`),o.z!==void 0&&h.push(`z-index:${o.z}`),o.marginSides){let y=o.marginSides;h.push(`margin:${W(y.t)} ${W(y.r)} ${W(y.b)} ${W(y.l)}`)}else o.margin!==void 0&&h.push(`margin-bottom:${W(o.margin)}`);return o.size?.w!==void 0&&h.push(`width:${o.size.w}px`,"margin-inline:auto"),o.size?.h!==void 0&&h.push(`height:${o.size.h}px`),o.pos&&h.push("position:relative",`left:${o.pos.x??0}px`,`top:${o.pos.y??0}px`),o.grid&&((o.grid.c!==void 0||o.grid.span!==void 0)&&h.push(`grid-column:${o.grid.c??"auto"} / span ${o.grid.span??12}`),(o.grid.r!==void 0||o.grid.rspan!==void 0)&&h.push(`grid-row:${o.grid.r??"auto"} / span ${o.grid.rspan??1}`)),h},F=(o,h)=>{let y=S(o);return y.length?`@media (max-width:${h}px){#${r.kind}-${u}{${y.join(";")}}}`:""};r.bp?.tablet&&v.push(F(r.bp.tablet,768)),r.bp?.mobile&&v.push(F(r.bp.mobile,390));let k=v.length?`<style>${v.join("")}</style>`:"";return`<!--nn-section:${r.kind}:${a}:id="${r.kind}-${u}"${g}${C}${E}${z}${_}${B}${O}${P}-->
${k}${c}
<!--/nn-section-->`}).filter(r=>r!==null).join(`
`)}function kt(e,t){let n=e.theme??"beauty",i=yt[n]??yt.beauty,r=p=>Object.entries(p).map(([c,v])=>`--${c}:${v}`).join(";"),l=e.palette?Object.entries(e.palette).filter(([p,c])=>p in i.light&&c!==i.light[p]).map(([p,c])=>`--${p}:${c}`):[],a=e.design,u=a?.swatches?.length?a.swatches.map(p=>`--sw-${ge(p.name)}:${p.color}`).join(";"):"",g=Object.values(e.slots).flat(),C=new Set(g.map(p=>p.style?.fx?.entrance).filter(p=>!!p)),E=g.some(p=>p.style?.fx?.reveal),z={rise:"@keyframes nn-rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}",fade:"@keyframes nn-fade{from{opacity:0}to{opacity:1}}",zoom:"@keyframes nn-zoom{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}"},_=[...C].map(p=>`[class*=nn-fx-${p}]{animation:nn-${p} .7s ease-out both}`).join(""),B=C.size||E?`<style data-nn-fx>@media (prefers-reduced-motion: no-preference){${[...C].map(p=>z[p]??"").join("")}${_}}${E?"[data-nn-reveal]{will-change:opacity,transform}":""}</style>`:"",O=E?'<script data-nn-fx>(function(){var els=[].slice.call(document.querySelectorAll("[data-nn-reveal]"));if(!els.length)return;if(!("IntersectionObserver" in window))return;var hidden="nn-reveal-hidden";var css=document.createElement("style");css.textContent="."+hidden+"{opacity:0;transform:translateY(24px)}."+hidden+"[class*=nn-fx-]{animation:none}";document.head.appendChild(css);els.forEach(function(el){el.classList.add(hidden)});var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.remove(hidden);io.unobserve(en.target)}})},{threshold:.18});els.forEach(function(el){io.observe(el)})})();<\/script>':"",P=a?.textStyles?.length?"<style data-nn-ts>"+a.textStyles.map(p=>{let c=[];return p.fontFamily&&c.push(`font-family:${p.fontFamily}`),p.fontSize!==void 0&&c.push(`font-size:${p.fontSize}px`),p.fontWeight!==void 0&&c.push(`font-weight:${p.fontWeight}`),p.textColor&&c.push(`color:${p.textColor}`),p.lineHeight!==void 0&&c.push(`line-height:${p.lineHeight}`),c.length?`.nn-ts-${ge(p.name)}{${c.join(";")}}`:""}).filter(Boolean).join("")+"</style>":"",f=Object.entries(Q).map(([p,c],v)=>`@media (max-width:${c}px){.nn-page{--nn-pad:${18-v*2}px}}`).join(`
`),M=xt[e.layout]??xt.single,R=p=>{let c=Cn(e.slots[p],t,e.collections);return c?`<!--nn-slot:${p}-->
<${wt(p)} class="nn-slot" data-slot="${p}">
${c}
</${wt(p)}>
<!--/nn-slot:${p}-->`:""},G=p=>(e.slots[p]?.length??0)>0,A=R("header"),N=[];G("sidebar-left")&&N.push(R("sidebar-left")),N.push(R("main")),G("sidebar-right")&&N.push(R("sidebar-right"));let b=e.layout==="single"?N.join(`
`):`<div class="nn-shell">
${N.join(`
`)}
</div>`,x=R("footer");return`<!DOCTYPE html>
<html lang="en" data-theme-domain="${fe(n)}" data-layout="${e.layout}"${a&&(a.textStyles?.length||a.swatches?.length)?` data-design="${encodeURIComponent(JSON.stringify(a))}"`:""}${e.collections?.length?` data-collections="${encodeURIComponent(JSON.stringify(e.collections))}"`:""}>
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
    ${r(i.light)}${l.length?";"+l.join(";"):""}${u?";"+u:""}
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
  .nn-shell { display: grid; grid-template-columns: ${M}; gap: 28px; align-items: start; }
  .nn-slot { min-width: 0; position: relative; display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); } /* ISSUE-38: the containing block for the absolutized. B-2: the slot IS the 12-track canvas. */
  .nn-slot > * { grid-column: 1 / -1; min-width: 0; } /* B-2: a section spans all 12 tracks unless it carries a grid placement (an inline grid-column beats this rule) */
  @media (max-width: ${Q.sm}px) {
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
    @media (max-width: ${Q.xs}px) { section.hero { grid-template-columns: 1fr; } }
  }
  ${f}
  ${B}
}
</style>
</head>
<body>
<div class="nn-page">
${A}
${b}
${x}
</div>
${P}${O}${e.custom?.body?`
<!--nn-body-->
${e.custom.body}
<!--/nn-body-->`:""}
</body>
</html>
`}var re=class extends Error{constructor(t){super(t),this.name="ParseError"}};function En(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function j(e,t){if(!En(e))throw new re(`${t}: expected an object, got ${be(e)}`);return e}function be(e){return e===null?"null":Array.isArray(e)?"an array":typeof e}function L(e,t,n={}){if(typeof e!="string")throw new re(`${t}: expected a string, got ${be(e)}`);if(n.max!==void 0&&e.length>n.max)throw new re(`${t}: longer than ${n.max} characters`);if(n.pattern!==void 0&&!n.pattern.test(e))throw new re(`${t}: malformed`);return e}function ae(e,t){if(!Array.isArray(e))throw new re(`${t}: expected an array, got ${be(e)}`);return e}function ye(e,t,n={}){return L(e[t],t,n)}function xe(e,t,n={}){return e[t]===void 0?void 0:L(e[t],t,n)}var vt=["single","with-left-sidebar","with-right-sidebar","both-sidebars"];function Rn(e){let t=j(e,"slots");for(let i of Object.keys(t))if(!pe.some(r=>r===i))throw new TypeError(`slots.${i}: unknown slot id (expected one of ${pe.join(" | ")})`);let n={};for(let i of pe){let r=t[i];r!==void 0&&(n[i]=ae(r,`slots.${i}`).map((l,a)=>{let u=j(l,`slots.${i}[${a}]`),g=L(u.kind,`slots.${i}[${a}].kind`,{max:60}),C=u.variant===void 0?void 0:L(u.variant,`slots.${i}[${a}].variant`,{max:40}),E=j(u.props,`slots.${i}[${a}].props`),z={kind:g,props:E};C!==void 0&&(z.variant=C);let _=u.id===void 0?void 0:L(u.id,`slots.${i}[${a}].id`,{max:60});_!==void 0&&(z.id=_);let B=u.label===void 0?void 0:L(u.label,`slots.${i}[${a}].label`,{max:200});B!==void 0&&(z.label=B);let O=u.hidden;if(O!==void 0){if(O!==!0)throw new TypeError(`slots.${i}[${a}].hidden: expected true when present`);z.hidden=!0}let P=u.locked;if(P!==void 0){if(P!==!0)throw new TypeError(`slots.${i}[${a}].locked: expected true when present`);z.locked=!0}let f=u.size;if(f!==void 0){let b=j(f,`slots.${i}[${a}].size`),x={};for(let p of["w","h"]){let c=b[p];if(c!==void 0){if(typeof c!="number"||!Number.isFinite(c)||c<120||c>5e3)throw new TypeError(`slots.${i}[${a}].size.${p}: expected 120-5000`);x[p]=c}}Object.keys(x).length&&(z.size=x)}let M=u.pos;if(M!==void 0){let b=j(M,`slots.${i}[${a}].pos`),x=b.x,p=b.y,c=v=>typeof v=="number"&&Number.isFinite(v)&&Math.abs(v)<=4e3;if(!c(x)||!c(p))throw new TypeError(`slots.${i}[${a}].pos: expected x/y within \xB14000`);z.pos={x,y:p}}let R=u.grid;if(R!==void 0){let b=j(R,`slots.${i}[${a}].grid`),x={},p=(c,v,S,F)=>{if(c!==void 0){if(typeof c!="number"||!Number.isInteger(c)||c<v||c>S)throw new TypeError(`slots.${i}[${a}].grid.${F}: expected ${v}-${S}`);x[F]=c}};p(b.c,1,12,"c"),p(b.span,1,12,"span"),p(b.r,1,200,"r"),p(b.rspan,1,200,"rspan"),Object.keys(x).length&&(z.grid=x)}let G=u.style;if(G!==void 0){let b=j(G,`slots.${i}[${a}].style`),x={},p=["left","center","right"];if(b.align!==void 0){let k=L(b.align,`slots.${i}[${a}].style.align`,{max:6});if(!p.includes(k))throw new TypeError(`slots.${i}[${a}].style.align: expected left|center|right`);x.align=k}if(b.ts!==void 0&&(x.ts=L(b.ts,`slots.${i}[${a}].style.ts`,{max:60})),b.dock!==void 0){let k=L(b.dock,`slots.${i}[${a}].style.dock`,{max:6});if(!["left","center","right"].includes(k))throw new TypeError(`slots.${i}[${a}].style.dock: expected left|center|right`);x.dock=k}if(b.stretch!==void 0){if(b.stretch!==!0)throw new TypeError(`slots.${i}[${a}].style.stretch: expected true when present`);x.stretch=!0}if(b.absolutized!==void 0){if(b.absolutized!==!0)throw new TypeError(`slots.${i}[${a}].style.absolutized: expected true when present`);x.absolutized=!0}if(b.fx!==void 0){let k=j(b.fx,`slots.${i}[${a}].style.fx`),o={};if(k.entrance!==void 0){let h=L(k.entrance,`slots.${i}[${a}].style.fx.entrance`,{max:6});if(!["rise","fade","zoom"].includes(h))throw new TypeError(`slots.${i}[${a}].style.fx.entrance: expected rise|fade|zoom`);o.entrance=h}if(k.reveal!==void 0){if(k.reveal!==!0)throw new TypeError(`slots.${i}[${a}].style.fx.reveal: expected true when present`);o.reveal=!0}Object.keys(o).length&&(x.fx=o)}if(b.padSides!==void 0){let k=j(b.padSides,`slots.${i}[${a}].style.padSides`),o={};for(let h of["t","r","b","l"]){let y=k[h];if(y!==void 0){if(typeof y!="number"||!Number.isFinite(y)||y<0||y>400)throw new TypeError(`slots.${i}[${a}].style.padSides.${h}: expected 0-400`);o[h]=y}}Object.keys(o).length&&(x.padSides=o)}for(let[k,o]of[["width",2e3],["pad",400],["fontSize",200],["fontWeight",900]]){let h=b[k];if(h!==void 0){if(typeof h!="number"||!Number.isFinite(h)||h<=0||h>o)throw new TypeError(`slots.${i}[${a}].style.${k}: expected a sane positive number`);x[k]=h}}for(let k of["textColor","bg","borderColor"]){let o=b[k];if(o!==void 0){let h=L(o,`slots.${i}[${a}].style.${k}`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$|^var\(--[a-z0-9-]+\)$/.test(h))throw new TypeError(`slots.${i}[${a}].style.${k}: expected a color, a role var, or a swatch var`);x[k]=h}}let c=b.z;if(c!==void 0){if(typeof c!="number"||!Number.isInteger(c)||c<0||c>999)throw new TypeError(`slots.${i}[${a}].style.z: expected an integer 0-999`);x.z=c}let v=b.margin;if(v!==void 0){if(typeof v!="number"||!Number.isFinite(v)||v<0||v>400)throw new TypeError(`slots.${i}[${a}].style.margin: expected 0-400`);x.margin=v}for(let[k,o]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let h=b[k];if(h!==void 0){if(typeof h!="number"||!Number.isFinite(h)||h<0||h>o)throw new TypeError(`slots.${i}[${a}].style.${k}: expected a sane number`);x[k]=h}}let S=b.opacity;if(S!==void 0){if(typeof S!="number"||!Number.isFinite(S)||S<0||S>100)throw new TypeError(`slots.${i}[${a}].style.opacity: expected 0-100`);x.opacity=S}let F=b.fontFamily;if(F!==void 0){let k=L(F,`slots.${i}[${a}].style.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(k))throw new TypeError(`slots.${i}[${a}].style.fontFamily: expected a font family list`);x.fontFamily=k}Object.keys(x).length&&(z.style=x)}let A=u.bp;if(A!==void 0){let b=j(A,`slots.${i}[${a}].bp`),x={},p=(c,v)=>{let S={},F=["left","center","right"];if(c.align!==void 0){let w=L(c.align,`${v}.align`,{max:6});if(!F.includes(w))throw new TypeError(`${v}.align: expected left|center|right`);S.align=w}for(let[w,I]of[["width",2e3],["pad",400],["fontSize",200],["fontWeight",900]]){let T=c[w];if(T!==void 0){if(typeof T!="number"||!Number.isFinite(T)||T<=0||T>I)throw new TypeError(`${v}.${w}: expected a sane positive number`);S[w]=T}}for(let w of["textColor","bg","borderColor"]){let I=c[w];if(I!==void 0){let T=L(I,`${v}.${w}`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(T))throw new TypeError(`${v}.${w}: expected a color`);S[w]=T}}let k=c.z;if(k!==void 0){if(typeof k!="number"||!Number.isInteger(k)||k<0||k>999)throw new TypeError(`${v}.z: expected an integer 0-999`);S.z=k}let o=c.margin;if(o!==void 0){if(typeof o!="number"||!Number.isFinite(o)||o<0||o>400)throw new TypeError(`${v}.margin: expected 0-400`);S.margin=o}for(let[w,I]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let T=c[w];if(T!==void 0){if(typeof T!="number"||!Number.isFinite(T)||T<0||T>I)throw new TypeError(`${v}.${w}: expected a sane number`);S[w]=T}}let h=c.opacity;if(h!==void 0){if(typeof h!="number"||!Number.isFinite(h)||h<0||h>100)throw new TypeError(`${v}.opacity: expected 0-100`);S.opacity=h}let y=c.fontFamily;if(y!==void 0){let w=L(y,`${v}.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(w))throw new TypeError(`${v}.fontFamily: expected a font family list`);S.fontFamily=w}return Object.keys(S).length?S:{}};for(let c of["tablet","mobile"]){let v=b[c];if(v===void 0)continue;let S=j(v,`slots.${i}[${a}].bp.${c}`),F=p(S,`slots.${i}[${a}].bp.${c}`),k=S.size;if(k!==void 0){let y=j(k,`slots.${i}[${a}].bp.${c}.size`),w={};for(let I of["w","h"]){let T=y[I];if(T!==void 0){if(typeof T!="number"||!Number.isFinite(T)||T<120||T>5e3)throw new TypeError(`slots.${i}[${a}].bp.${c}.size.${I}: expected 120-5000`);w[I]=T}}Object.keys(w).length&&(F.size=w)}let o=S.pos;if(o!==void 0){let y=j(o,`slots.${i}[${a}].bp.${c}.pos`),w=y.x,I=y.y,T=ie=>typeof ie=="number"&&Number.isFinite(ie)&&Math.abs(ie)<=4e3;if(!T(w)||!T(I))throw new TypeError(`slots.${i}[${a}].bp.${c}.pos: expected x/y within \xB14000`);F.pos={x:w,y:I}}let h=S.grid;if(h!==void 0){let y=j(h,`slots.${i}[${a}].bp.${c}.grid`),w={},I=(T,ie,le,ke)=>{if(T!==void 0){if(typeof T!="number"||!Number.isInteger(T)||T<ie||T>le)throw new TypeError(`slots.${i}[${a}].bp.${c}.grid.${ke}: expected ${ie}-${le}`);w[ke]=T}};I(y.c,1,12,"c"),I(y.span,1,12,"span"),I(y.r,1,200,"r"),I(y.rspan,1,200,"rspan"),Object.keys(w).length&&(F.grid=w)}Object.keys(F).length&&(x[c]=F)}Object.keys(x).length&&(z.bp=x)}let N=u.bind;if(N!==void 0){let b=j(N,`slots.${i}[${a}].bind`),x={};for(let[p,c]of Object.entries(b))x[L(p,`slots.${i}[${a}].bind key`,{max:60})]=L(c,`slots.${i}[${a}].bind.${p}`,{max:60});Object.keys(x).length&&(z.bind=x)}return z}))}return n}function $t(e){try{let t=j(e,"page"),n=ye(t,"title",{max:200}),i=xe(t,"theme",{max:40});if(i!==void 0&&!Object.keys(oe).includes(i))throw new TypeError(`theme: "${i}" is not a known world`);let r=ye(t,"layout",{max:20}),l=vt.find(O=>O===r);if(!l)throw new TypeError(`layout: "${r}" is not a known layout (expected one of ${vt.join(" | ")})`);let a=xe(t,"description",{max:400}),u;if(t.palette!==void 0&&t.palette!==null){let O=j(t.palette,"palette");u={};for(let[P,f]of Object.entries(O)){if(typeof f!="string")throw new TypeError(`palette.${P}: expected a string, got ${typeof f}`);u[P]=f}}let g,C=t.collections;if(C!=null){let O=ae(C,"collections"),P=new Set,f=O.map((M,R)=>{let G=j(M,`collections[${R}]`),A=L(G.name,`collections[${R}].name`,{max:60}),N=A.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(!N)throw new TypeError(`collections[${R}].name: expected a name with letters or digits`);if(P.has(N))throw new TypeError(`collections[${R}].name: "${A}" collides with another collection`);P.add(N);let b=ae(G.fields??[],`collections[${R}].fields`).map((p,c)=>L(p,`collections[${R}].fields[${c}]`,{max:30}));if(b.length===0||b.length>12)throw new TypeError(`collections[${R}].fields: expected 1-12 fields`);let x=ae(G.records??[],`collections[${R}].records`).slice(0,200).map((p,c)=>{let v=j(p,`collections[${R}].records[${c}]`),S={};for(let F of b){let k=v[F];S[F]=k===void 0?"":L(k,`collections[${R}].records[${c}].${F}`,{max:2e3})}return S});return{name:A,fields:b,records:x}});f.length&&(g=f)}let E,z=t.custom;if(z!=null){let O=j(z,"custom"),P={};for(let f of["head","body"]){let M=O[f];if(M!==void 0){let R=L(M,`custom.${f}`,{max:65536});R.trim()&&(P[f]=R)}}Object.keys(P).length&&(E=P)}let _,B=t.design;if(B!=null){let O=j(B,"design"),P={},f=new Set,M=R=>R.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(O.textStyles!==void 0){let R=ae(O.textStyles,"design.textStyles");P.textStyles=R.map((G,A)=>{let N=j(G,`design.textStyles[${A}]`),b=L(N.name,`design.textStyles[${A}].name`,{max:60}),x=M(b);if(!x)throw new TypeError(`design.textStyles[${A}].name: expected a name with letters or digits`);if(f.has("ts:"+x))throw new TypeError(`design.textStyles[${A}].name: "${b}" collides with another token`);f.add("ts:"+x);let p={name:b};if(N.fontFamily!==void 0){let c=L(N.fontFamily,`design.textStyles[${A}].fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(c))throw new TypeError(`design.textStyles[${A}].fontFamily: expected a font family list`);p.fontFamily=c}for(let[c,v]of[["fontSize",200],["fontWeight",900]]){let S=N[c];if(S!==void 0){if(typeof S!="number"||!Number.isFinite(S)||S<=0||S>v)throw new TypeError(`design.textStyles[${A}].${c}: expected a sane positive number`);p[c]=S}}if(N.lineHeight!==void 0){let c=N.lineHeight;if(typeof c!="number"||!Number.isFinite(c)||c<.5||c>4)throw new TypeError(`design.textStyles[${A}].lineHeight: expected 0.5-4`);p.lineHeight=c}if(N.textColor!==void 0){let c=L(N.textColor,`design.textStyles[${A}].textColor`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$|^var\(--[a-z0-9-]+\)$/.test(c))throw new TypeError(`design.textStyles[${A}].textColor: expected a color, a role var, or a swatch var`);p.textColor=c}return p})}if(O.swatches!==void 0){let R=ae(O.swatches,"design.swatches");P.swatches=R.map((G,A)=>{let N=j(G,`design.swatches[${A}]`),b=L(N.name,`design.swatches[${A}].name`,{max:60}),x=M(b);if(!x)throw new TypeError(`design.swatches[${A}].name: expected a name with letters or digits`);if(f.has("sw:"+x))throw new TypeError(`design.swatches[${A}].name: "${b}" collides with another token`);f.add("sw:"+x);let p=L(N.color,`design.swatches[${A}].color`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(p))throw new TypeError(`design.swatches[${A}].color: expected a literal color`);return{name:b,color:p}})}Object.keys(P).length&&(_=P)}return{title:n,theme:i,layout:l,slots:Rn(t.slots),...a!==void 0?{description:a}:{},...u!==void 0?{palette:u}:{},..._!==void 0?{design:_}:{},...E!==void 0?{custom:E}:{},...g!==void 0?{collections:g}:{}}}catch(t){throw t instanceof re?new TypeError(t.message):t}}var ne=(e,t)=>({law:e,message:t});function An(e){let t=[],n=e.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]??"";if(!n)return t;let i=n.match(/<header[\s>]/i);if(!i)return t;let r=n.slice(0,i.index??0);r=r.replace(/<style[^>]*>[\s\S]*?<\/style>/gi,"").replace(/<!--[\s\S]*?-->/g,""),r=r.replace(/<a class="skip-link"[\s\S]*?<\/a>/i,"");let l=r.replace(/<[^>]+>/g,"").trim();l.length>0&&t.push(ne("header",`visible content precedes the header in the body: ${l.slice(0,60)}`));let a=n.slice(i.index??0).match(/<header[^>]*>/i)?.[0]??"";return/\sstyle="[^"]*(max-)?width\s*:/i.test(a)&&t.push(ne("header","the header carries an inline width constraint \u2014 its width is grammar, not style")),t}function In(e){let t=[],n=e.replace(/<script[\s\S]*?<\/script>/gi,"");return/<h1[\s>]/i.test(n)||t.push(ne("document-king","no h1 in the static markup \u2014 the name of the page is injected by script")),/<a\s[^>]*href="#[^"]+"/i.test(n)||t.push(ne("document-king","no in-page link in the static markup \u2014 navigation depends on script")),(n.match(/<p[\s>]/gi)??[]).length===0&&t.push(ne("document-king","no prose in the static markup \u2014 the meaning is borrowed from script")),t}function On(e){let t=(e.match(/<h1[\s>]/gi)??[]).length;return t===1?[]:[ne("single-h1",`a page announces itself once; found ${t}`)]}function Ln(e,t){let n=[],r=(t??[...e.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(a=>a[1]??"").join(`
`)).replace(/@layer\s+[a-z0-9-]+\s*\{/gi,""),l=[...e.matchAll(/data-component="([a-z0-9-]+)"/gi)].map(a=>a[1]??"");for(let a of new Set(l)){let u=new RegExp(`<[^>]*data-component="${a}"[^>]*>`,"i"),g=e.match(u)?.[0]??"",C=g.match(/\bid="([^"]+)"/i)?.[1]??"",E=(g.match(/\bclass="([^"]+)"/i)?.[1]??"").split(/\s+/).filter(Boolean);if(!/container-type\s*:\s*inline-size/.test(r)){n.push(ne("container",`component "${a}" has no container-type: inline-size anywhere in the stylesheet`));continue}[...r.matchAll(/([^{}]+)\{[^}]*container-type[^}]*\}/g)].some(B=>{let O=B[1]??"";return O.includes(`data-component="${a}"`)||C&&O.includes(`#${C}`)||E.some(P=>O.includes(`.${P}`))})||n.push(ne("container",`component "${a}" is not covered by a container-type rule`))}return n}var Pn=["https://wa.me/","https://www.instagram.com/","https://instagram.com/"];function Nn(e){let t=[];for(let n of e.matchAll(/\b(?:src|href)="(https?:\/\/[^"]+)"/gi)){let i=n[1]??"",r=Math.max(e.lastIndexOf("<a ",n.index??0),e.lastIndexOf("<a	",n.index??0)),l=e.indexOf(">",n.index??0);r!==-1&&l!==-1&&e.slice(r,l).startsWith("<a ")||Pn.some(u=>i.startsWith(u))||t.push(ne("offline",`external subresource: ${i.slice(0,80)}`))}return t}function Dn(e,t,n){try{let i=t(e);return n(e,i)===e?[]:[ne("byte","apply(extract(html)) drifted from html \u2014 the incision is not surgical")]}catch(i){return[ne("byte",`the round trip threw: ${String(i).slice(0,90)}`)]}}var we={header:{statute:{id:"header",name:"The Header Stands Full Width",statement:"The header, if present, stands at the top of the body and takes the full width of the screen; its height is free, its width is grammar.",severity:"reject"},validate:e=>An(e),checks:2},"document-king":{statute:{id:"document-king",name:"The Document Stays King",statement:"No script is ever required for a page to render its meaning; the static markup carries the name, the voice, the way in.",severity:"reject"},validate:e=>In(e),checks:3},byte:{statute:{id:"byte",name:"The Byte Law",statement:"An edit that changes nothing writes nothing, and every edit proves its own incision: apply(extract(html)) is html, byte for byte.",severity:"reject"},validate:(e,t)=>Dn(e,t.byte.extract,t.byte.apply),checks:1,when:e=>!!e.byte},"single-h1":{statute:{id:"single-h1",name:"One Announcement",statement:"A page announces itself exactly once \u2014 one h1, no more, no fewer.",severity:"reject"},validate:e=>On(e),checks:1},container:{statute:{id:"container",name:"Every Component Is a Container",statement:"Every declared component declares container-type: inline-size \u2014 the pot before the weather.",severity:"reject"},validate:(e,t)=>Ln(e,t.css),checks:1},offline:{statute:{id:"offline",name:"The Offline Law",statement:"No external subresources; a page's meaning survives an airplane. WhatsApp and Instagram profile links are channels, not subresources.",severity:"reject"},validate:e=>Nn(e),checks:2},"laws-over-taste":{statute:{id:"laws-over-taste",name:"Laws Override Taste",statement:"The laws reject; taste merely colors. Everything not forbidden is allowed, and the forbidden is small, argued, and tested.",severity:"reject"},validate:()=>[],checks:0}},jn=Object.values(we).map(e=>e.statute),$i=Object.values(we).map(e=>({id:e.statute.id,name:e.statute.name,statement:e.statute.statement}));function St(e,t={}){let n=[],i=0;for(let r of jn){let l=we[r.id];l.when&&!l.when(t)||(i+=l.checks,n.push(...l.validate(e,t)))}return{ok:n.length===0,violations:n,checks:i}}function zt(e){let t;try{t=$t(e)}catch(r){if(r instanceof TypeError)return{ok:!1,error:r.message};throw r}let n=kt(t,bt),i=St(n);return{ok:i.ok,html:n,violations:i.violations,checks:i.checks}}var Bi=Object.fromEntries(Object.entries(oe).map(([e,t])=>[e,t.label]));window.StudioEngine={composeHandler:zt};})();
