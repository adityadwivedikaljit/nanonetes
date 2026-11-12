(()=>{var c=class extends Error{};var J=e=>e.replaceAll("&#x27;","'").replaceAll("&#39;","'").replaceAll("&quot;",'"').replaceAll("&amp;","&"),H=e=>e.replaceAll("&","&amp;").replaceAll("'","&#x27;").replaceAll('"',"&quot;"),Z=e=>e.replace(/\[([^\]]+)\]\((https?:[^\s)'"<>]+)\)/g,'<a href="$2" rel="noopener">$1</a>'),ee=e=>e.replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g,"[$2]($1)");function Y(e,t,n){throw new c(`component "${e}" drifted in ${t}: ${n}`)}function he(e,t,n,i){let r=e.match(new RegExp(t.source,t.flags.replace("g","")));return r||Y(n,i,"region not found"),r[0]}var Te=["site","stack"],Ee=/<header class="site[^"]*">[\s\S]*?<\/header>/,Nt=/<span class="brand-mark">([^<]*)<\/span>/,jt=/<span><strong>([\s\S]*?)<\/strong><br>/,Dt=/<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">([^<]*)<\/small>/,Ht=/<a class="brand" href="([^"]*)">/,Bt=/<nav class="site-nav" aria-label="([^"]*)">/,Wt=/<a href="([^"]*)">([^<]*)<\/a>/g;function Re(e,t){return he(e,Ee,"navbar",t)}function qt(e,t){let n=Ee.test(e)&&e.match(/^<header/)?.index===0?e:Re(e,t),i=(b,C)=>{let T=n.match(b);return(!T||T[1]===void 0)&&Y("navbar",t,`field "${C}" not found`),T[1]},r=n.match(Bt);r||Y("navbar",t,'field "nav" not found');let d=r.index+r[0].length,a=n.indexOf("</nav>",d);a<0&&Y("navbar",t,'field "nav" not closed');let f=[...n.slice(d,a).matchAll(Wt)].map(b=>({href:J(b[1]),label:J(b[2])}));return f.length||Y("navbar",t,"nav has no links"),{brandHref:J(i(Ht,"brand href")),mark:J(i(Nt,"mark")),name:J(i(jt,"name")),craftUpper:J(i(Dt,"craft")),navLabel:J(r[1]),links:f}}function Ft(e){let t=e.links.map(n=>`<a href="${H(n.href)}">${H(n.label)}</a>`).join("");return`<header class="site">
  <a class="brand" href="${H(e.brandHref)}"><span class="brand-mark">${H(e.mark)}</span>
    <span><strong>${H(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${H(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${H(e.navLabel)}">
    ${t}
  </nav>
</header>`}function Mt(e){let t=e.links.map(i=>`<a href="${H(i.href)}">${H(i.label)}</a>`).join("");return`<header class="site stack">
  <style>header.site.stack{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}header.site.stack .site-nav{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}</style>
  <a class="brand" href="${H(e.brandHref)}"><span class="brand-mark">${H(e.mark)}</span>
    <span><strong>${H(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${H(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${H(e.navLabel)}">
    ${t}
  </nav>
</header>`}function Ce(e,t="site"){return t==="site"?Ft(e):t==="stack"?Mt(e):Y("navbar","(render)",`unknown variant "${t}" (known: ${Te.join(", ")})`)}var Ae={kind:"navbar",variants:Te,tokens:["--soft"],extract:qt,render:Ce,apply(e,t,n,i="site"){let r=Re(e,n),d=Ce(t,i);return r===d?e:e.replace(r,()=>d)}};var Vt=(e,t)=>`<style>[data-component="${e}"]{container-type:inline-size;display:block}</style>
<div data-component="${e}">
${t}
</div>`,ue=(e,t,n,i,r,d,a)=>({kind:e,name:t,category:n,variants:i,propSpecs:r,defaults:d,render:(f,b)=>Vt(e,a.render(f,b)),extract:(f,b)=>a.extract(f,b??"catalog")});var _t=`<style>
[data-component="navbar"]{border-bottom:1px solid var(--line,rgba(0,0,0,.15));padding:14px 20px;display:flex;align-items:baseline;gap:14px}
[data-component="navbar"] .brand{text-decoration:none;font-family:var(--display,Georgia,serif);font-size:1.05rem}
[data-component="navbar"] .brand strong{font-weight:650}
[data-component="navbar"] nav{margin-inline-start:auto;display:flex;gap:10px}
[data-component="navbar"] nav a{text-decoration:none;font-family:var(--label,system-ui,sans-serif);font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;color:var(--soft,rgba(0,0,0,.6))}
[data-component="navbar"] nav a:hover{color:var(--accent,currentColor)}
</style>`,Ie=(()=>{let e=ue("navbar","Navigation","Headers",["site","stack"],[{name:"name",tier:"recommended",type:"text",label:"Business name",description:"The business name the header opens every page with."},{name:"links",tier:"recommended",type:"list",label:"Nav items",item:{name:"link",tier:"recommended",type:"text",label:"Link",description:"One menu entry \u2014 the label shown in the nav and the anchor it opens."},description:"The menu across the top, in order \u2014 each entry's label and the section it scrolls to."},{name:"craftUpper",tier:"advanced",type:"text",label:"Craft line (small caps)",description:"The small-caps craft line beside the name \u2014 the trade, in capitals."}],()=>({brandHref:"#top",mark:"YM",name:"Your Business Name",craftUpper:"YOUR CRAFT LINE",navLabel:"Site",links:[{label:"Story",href:"#story"}]}),Ae),t=e.render;return e.render=(n,i)=>_t+t(n,i),e})();var ce=["atelier","centered","split","editorial","ledger"],Ut={atelier:"section.hero.atelier{display:flex;flex-direction:column;gap:30px;max-width:760px}",centered:"section.hero.centered{display:flex;flex-direction:column;align-items:center;text-align:center}",split:"section.hero.split{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}",editorial:"section.hero.editorial{display:grid;gap:34px}",ledger:"section.hero.ledger{display:grid;gap:26px;border-left:3px solid var(--accent);padding-left:26px}"},Gt=/<section class="hero[^"]*">[\s\S]*?<\/section>/,Jt=/<p class="kicker">([\s\S]*?)<\/p>/,Yt=/<h1>([\s\S]*?)<\/h1>/,Kt=/<p class="lede">([\s\S]*?)<\/p>/,Qt=/<div class="facts mono">\s*<span>([\s\S]*?)<\/span>/,Xt=/<a class="(btn[^"]*)" href="([^"]*)">([^<]*)<\/a>/g;function Oe(e,t){return he(e,Gt,"hero",t)}function Pe(e,t){let n=/<section class="hero/.test(e)&&/^<section class="hero/.test(e.trim())?e:Oe(e,t),i=n.match(/<section class="(hero[^"]*)"/)?.[1];i||Y("hero",t,"section class not found");let r=i.split(/\s+/);(r[0]!=="hero"||r.length!==2)&&Y("hero",t,`class "${i}" is not "hero <variant>"`);let d=ce.find(b=>b===r[1]);d||Y("hero",t,`unknown variant "${r[1]}"`);let a=(b,C)=>{let T=n.match(b);return(!T||T[1]===void 0)&&Y("hero",t,`field "${C}" not found`),T[1]},f=[...n.matchAll(Xt)].map(b=>({cls:J(b[1]),href:b[2],label:J(b[3])}));return f.length||Y("hero",t,"no actions found"),{variant:d,veil:n.includes('class="hero-veil"'),kicker:J(a(Jt,"kicker")),headline:J(a(Yt,"headline")),lede:J(ee(a(Kt,"lede"))),credentials:J(a(Qt,"credentials")),actions:f}}function Le(e){let t=e.actions.map(i=>`      <a class="${H(i.cls)}" href="${i.href}">${H(i.label)}</a>`).join(`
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
  </section>`}function Ne(e){let t=`<style>${Ut[e.variant]}</style>`;return Le(e).replace(`<section class="hero ${e.variant}">
`,`<section class="hero ${e.variant}">
      ${t}
`)}function Zt(e,t){return Pe(e,t).variant}function en(e,t,n,i){let r=i??t.variant;ce.includes(r)||Y("hero",n,`unknown variant "${r}" (known: ${ce.join(", ")})`);let d=Oe(e,n);if(Zt(d,n)===r)return e;let a=Ne({...t,variant:r});return d===a?e:e.replace(d,()=>a)}var je={kind:"hero",variants:ce,tokens:["--accent","--soft"],extract:Pe,render:(e,t)=>{let n=t??e.variant;return ce.includes(n)||Y("hero","(render)",`unknown variant "${t}"`),Ne({...e,variant:n})},apply:(e,t,n,i)=>en(e,t,n,i),renderShipped:Le};var tn={arch:'<svg viewBox="0 0 400 500" style="right:4%;top:12%;width:min(38%,340px);opacity:.9" aria-hidden="true"><path d="M200 40 C 90 40 40 140 40 250 L 40 460 L 360 460 L 360 250 C 360 140 310 40 200 40 Z" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".55"/><path d="M200 80 C 120 80 80 160 80 255 L 80 460" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".35"/><circle cx="200" cy="190" r="52" fill="var(--accent)" opacity=".12"/><circle cx="200" cy="190" r="26" fill="var(--accent)" opacity=".2"/></svg>',sun:'<svg viewBox="0 0 300 300" style="right:6%;top:8%;width:min(30%,260px)" aria-hidden="true"><circle cx="150" cy="150" r="70" fill="var(--accent)" opacity=".14"/><circle cx="150" cy="150" r="46" fill="var(--accent)" opacity=".2"/><line x1="150" y1="14" x2="150" y2="46" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="150" y1="254" x2="150" y2="286" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="14" y1="150" x2="46" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="254" y1="150" x2="286" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="54" y1="54" x2="77" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="223" y1="223" x2="246" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="246" y1="54" x2="223" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="77" y1="223" x2="54" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/></svg>',waves:'<svg viewBox="0 0 600 240" style="left:0;bottom:0;width:100%;opacity:.5" aria-hidden="true" preserveAspectRatio="none"><path d="M0 160 C 100 100 200 220 300 160 C 400 100 500 220 600 160 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".08"/><path d="M0 190 C 100 130 200 250 300 190 C 400 130 500 250 600 190 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".12"/><path d="M0 120 C 100 60 200 180 300 120 C 400 60 500 180 600 120" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".3"/></svg>',grid:'<svg viewBox="0 0 400 400" style="right:4%;top:10%;width:min(32%,300px);opacity:.5" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="70" y1="0" x2="70" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="140" y1="0" x2="140" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="210" y1="0" x2="210" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="280" y1="0" x2="280" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="350" y1="0" x2="350" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="70" x2="400" y2="70" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="140" x2="400" y2="140" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="210" x2="400" y2="210" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="280" x2="400" y2="280" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="350" x2="400" y2="350" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><circle cx="210" cy="210" r="90" fill="none" stroke="var(--accent)" stroke-width="1.4" opacity=".5"/><circle cx="210" cy="210" r="60" fill="var(--accent)" opacity=".08"/></svg>'},nn={atelier:"arch",centered:"sun",split:"grid",editorial:"waves",ledger:"grid"},De=(()=>{let e=ue("hero","Hero Section","Sections",["atelier","centered","split","editorial","ledger"],[{name:"headline",tier:"recommended",type:"text",label:"Headline",description:"The page's opening line \u2014 the largest words on the site, set as the h1."},{name:"actions",tier:"recommended",type:"list",label:"Buttons",item:{name:"action",tier:"recommended",type:"text",label:"Button",description:"One call-to-action - the label on the button and where it points."},description:"The hero call-to-action buttons, in order."},{name:"lede",tier:"recommended",type:"longtext",label:"Lede",description:"The sentence under the headline \u2014 what you do, in one breath."},{name:"variant",tier:"recommended",type:"enum",label:"Chrome",options:["atelier","centered","split","editorial","ledger"],description:"Which chrome dresses the hero \u2014 the layout and ornament the headline sits in."},{name:"veil",tier:"advanced",type:"enum",label:"Veil",options:["on","off"],description:"A soft accent glow layered behind the headline \u2014 'off' keeps the background plain."}],()=>({variant:"atelier",veil:!1,kicker:"THE MAKING",headline:"Rooms that hold lives.",lede:"Measured, made, handed over.",credentials:"SINCE 2012",actions:[{cls:"btn primary",href:"#contact",label:"Begin with a plan"}]}),je),t=e.render;return e.render=(n,i)=>{let r=t(n,i),d=i??n.variant??"atelier",a=tn[nn[d]??"arch"]??"";return r.replace(/(<section class="hero [^"]*">)/,`$1
      <div class="hero-art">${a}</div>`)},e})();var Q={xs:480,sm:768,md:1024,lg:1280,xl:1536};var o=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),h=e=>e.split("&quot;").join('"').split("&lt;").join("<").split("&gt;").join(">").split("&amp;").join("&"),He=e=>String(e).replace(/\B(?=(\d{3})+(?!\d))/g,","),R=(e,t)=>`<style>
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
<section class="nn-${e}" data-component="${e}">`,k=e=>"</section>";var rn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title, shown with the chapter marker."},{name:"stats",tier:"recommended",type:"enum",label:"Stat rows",options:["two","three"],description:"How many rows the strip carries \u2014 two for a quiet practice, three when the numbers earn the space."},{name:"numeralScale",tier:"advanced",type:"range",label:"Numeral size (rem)",range:[1.6,3.4],step:.1,unit:"rem",description:"How large the stat numerals render, in rem."}],Be={kind:"proof",name:"Stats",category:"Sections",variants:["rows"],propSpecs:rn,defaults:()=>({heading:"The practice",stats:[{value:"8,145",label:"people follow the work"},{value:"73",label:"reels published"}]}),render:(e,t)=>{if(t!==void 0&&t!=="rows")throw new c(`citizen "proof": unknown variant "${t}" (known: "rows")`);let n=e,i=(n.stats??[]).map(r=>`    <p class="proof-row"><strong>${o(r.value)}</strong><span>${o(r.label)}</span></p>`).join(`
`);return R("proof",`.nn-proof {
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
  <h2 class="band-title">${o(n.heading)}</h2>
${i}
${k("proof")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new c(`citizen "proof" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=h(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<p class="proof-row"><strong>([^<]*)<\/strong><span>([^<]*)<\/span><\/p>/g)].map(i=>({value:h(i[1]??""),label:h(i[2]??"")}));return{heading:t,stats:n}}};var an=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The section's title, drawn above the chapters with the marker beneath it."},{name:"chapters",tier:"recommended",type:"longtext",label:"Chapters",description:"The chapter bodies \u2014 each heading in small caps, its lines of prose beneath."},{name:"chapterMarker",tier:"advanced",type:"enum",label:"Chapter marker",options:["tick","none"],description:"The short accent tick under the title \u2014 'none' hides it for a quieter section."}],We={kind:"story",name:"Text Section",category:"Sections",variants:["chapters"],propSpecs:an,defaults:()=>({heading:"How we work",chapters:[{heading:"The making",lines:["A measured survey first.","Nothing is bought before the plan is agreed on paper."]}]}),render:(e,t)=>{if(t!==void 0&&t!=="chapters")throw new c(`citizen "story": unknown variant "${t}" (known: "chapters")`);let n=e,i=n.chapterMarker==="none"?"display:none":'content:"";height:1px;flex:0 0 44px;background:var(--accent-soft,rgba(0,0,0,.15))',r=(n.chapters??[]).map(d=>`    <h3>${o(d.heading)}</h3>
${(d.lines??[]).map(a=>`    <p>${Z(o(a))}</p>`).join(`
`)}`).join(`
`);return R("story",`.nn-story {
  & .band-title {
    &::after { ${i} }
    /* a real :has: a chapter heading directly after the title tightens the gap */
    &:has(+ h3) { margin-block-end: 12px; }
  }
  & h3 { font-family: var(--label, system-ui, sans-serif); font-size: .78rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); margin: 26px 0 8px; }
  & h3:first-of-type { margin-top: 0; }
  & p { margin: 0 0 14px; line-height: 1.72; }
}`)+`
  <h2 class="band-title">${o(n.heading)}</h2>
${r}
${k("story")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new c(`citizen "story" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=h(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<h3>([^<]*)<\/h3>\n((?: {4}<p>[\s\S]*?<\/p>\n?)+)/g)].map(i=>({heading:h(i[1]??""),lines:[...(i[2]??"").matchAll(/<p>([\s\S]*?)<\/p>/g)].map(r=>h(ee(r[1]??"")))}));return{heading:t,chapters:n}}};var sn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The promise line above the ledger \u2014 what the practice takes on."},{name:"items",tier:"recommended",type:"longtext",label:"Ledger entries",description:"Each entry is a name over a line: the service in small caps, its one-sentence description below."},{name:"accentEdge",tier:"advanced",type:"enum",label:"Entry edge",options:["bottom","left"],law:"laws-over-taste",description:"Where the accent rule sits \u2014 a hairline under each entry, or a bar down the name's left edge."}],qe={kind:"ledger",name:"Services List",category:"Sections",variants:["ledger"],propSpecs:sn,defaults:()=>({heading:"What we take on",items:[{name:"Full homes",line:"Concept to handover, one accountable team."}]}),render:(e,t)=>{if(t!==void 0&&t!=="ledger")throw new c(`citizen "ledger": unknown variant "${t}" (known: "ledger")`);let n=e,i=n.accentEdge==="left"?".nn-ledger dt{border-inline-start:3px solid var(--accent,currentColor);padding-inline-start:10px}":".nn-ledger dd{border-bottom:1px solid var(--line,rgba(0,0,0,.12));padding-bottom:16px}",r=(n.items??[]).map(d=>`      <dt>${o(d.name)}</dt>
      <dd>${o(d.line)}</dd>`).join(`
`);return R("ledger",`.nn-ledger {
  margin: 22px 0 0;
  display: grid;
  & dt { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); padding-top: 16px; transition: color .2s; }
  & dd { margin: 6px 0 0; }
  /* a real :has: hovering an entry returns its name to full ink */
  &:has(dd:hover) dt { color: var(--ink, currentColor); }
  ${i}
}`)+`
  <h2 class="band-title">${o(n.heading)}</h2>
    <dl class="ledger nn-ledger">
${r}
    </dl>
${k("ledger")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new c(`citizen "ledger" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=h(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<dt>([^<]*)<\/dt>\n {6}<dd>([^<]*)<\/dd>/g)].map(i=>({name:h(i[1]??""),line:h(i[2]??"")}));return{heading:t,items:n}}};var on=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The line above the questions \u2014 usually 'Questions', or 'Before you book'."},{name:"items",tier:"recommended",type:"longtext",label:"Questions & answers",description:"Each entry is a question over its answer; the answer stays hidden until the question is opened."}],Fe={kind:"faq",name:"FAQ",category:"Sections",variants:["accordion"],propSpecs:on,defaults:()=>({heading:"Questions",items:[{q:"What happens in the first session?",a:"We talk \u2014 you set the pace, and nothing is decided for you."},{q:"Is everything confidential?",a:"Yes. What you say stays in the room, within the limits we agree on day one."}]}),render:(e,t)=>{if(t!==void 0&&t!=="accordion")throw new c(`citizen "faq": unknown variant "${t}" (known: "accordion")`);let n=e,i=(n.items??[]).map(r=>`      <details class="faq-item">
        <summary>${o(r.q)}</summary>
        <p>${o(r.a)}</p>
      </details>`).join(`
`);return R("faq",`.faq-box {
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
${i}
    </div>
${k("faq")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new c(`citizen "faq" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=h(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<details class="faq-item">\s*<summary>([^<]*)<\/summary>\s*<p>([^<]*)<\/p>\s*<\/details>/g)].map(i=>({q:h(i[1]??""),a:h(i[2]??"")}));return{heading:t,items:n}}};var ln=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The line above the quotes \u2014 usually 'In their words'."},{name:"items",tier:"recommended",type:"longtext",label:"Quotes",description:"Each entry is a quote, the name of the person who said it, and a short line about them."}],Me={kind:"testimonials",name:"Testimonials",category:"Sections",variants:["quotes"],propSpecs:ln,defaults:()=>({heading:"In their words",items:[{quote:"I came in exhausted and left with a plan I could actually keep.",name:"A. Sharma",role:"twelve weeks in"},{quote:"The first session made more sense than a year of reading on my own.",name:"R. Iyer",role:"parent"}]}),render:(e,t)=>{if(t!==void 0&&t!=="quotes")throw new c(`citizen "testimonials": unknown variant "${t}" (known: "quotes")`);let n=e,i=(n.items??[]).map(r=>`      <figure class="testi">
        <blockquote>${o(r.quote)}</blockquote>
        <figcaption><span class="testi-name">${o(r.name)}</span><span class="testi-role">${o(r.role)}</span></figcaption>
      </figure>`).join(`
`);return R("testimonials",`.testi-grid {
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
${i}
    </div>
${k("testimonials")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new c(`citizen "testimonials" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=h(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<figure class="testi">\s*<blockquote>(.*?)<\/blockquote>\s*<figcaption><span class="testi-name">([^<]*)<\/span><span class="testi-role">([^<]*)<\/span><\/figcaption>\s*<\/figure>/g)].map(i=>({quote:h(cn(i[1]??"")),name:h(i[2]??""),role:h(i[3]??"")}));return{heading:t,items:n}}};function cn(e){return e.replace(/^\u201C/,"").replace(/\u201D$/,"")}var dn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The line above the tiers \u2014 usually 'Fees' or 'Ways to work together'."},{name:"items",tier:"recommended",type:"longtext",label:"Tiers",description:"Each tier is a name, a price, a period, and the features listed under it, one per line."}],Ve={kind:"pricing",name:"Pricing",category:"Sections",variants:["tiers"],propSpecs:dn,defaults:()=>({heading:"Ways to work together",items:[{name:"Single session",price:"\u20B92,500",period:"50 minutes",features:["One focused hour","A written summary","A next step you can start"]},{name:"Six sessions",price:"\u20B913,500",period:"six weeks",features:["Weekly, same time","Between-session notes","A plan reviewed at the end"]}]}),render:(e,t)=>{if(t!==void 0&&t!=="tiers")throw new c(`citizen "pricing": unknown variant "${t}" (known: "tiers")`);let n=e,i=(n.items??[]).map(r=>`      <article class="tier">
        <h3>${o(r.name)}</h3>
        <p class="tier-price">${o(r.price)}<span class="tier-period">${o(r.period)}</span></p>
        <ul class="tier-feats">${(r.features??[]).map(d=>`<li>${o(d)}</li>`).join("")}</ul>
      </article>`).join(`
`);return R("pricing",`.tier-grid {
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
${i}
    </div>
${k("pricing")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new c(`citizen "pricing" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=h(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<article class="tier">\s*<h3>([^<]*)<\/h3>\s*<p class="tier-price">([^<]*)<span class="tier-period">([^<]*)<\/span><\/p>\s*<ul class="tier-feats">([\s\S]*?)<\/ul>\s*<\/article>/g)].map(i=>({name:h(i[1]??""),price:h(i[2]??""),period:h(i[3]??""),features:[...(i[4]??"").matchAll(/<li>([^<]*)<\/li>/g)].map(r=>h(r[1]??""))}));return{heading:t,items:n}}};var pn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The line above the cards \u2014 usually 'What I help with'."},{name:"items",tier:"recommended",type:"longtext",label:"Cards",description:"Each card is a short kicker, a title, and one line describing the service."}],_e={kind:"cards",name:"Service Cards",category:"Sections",variants:["grid"],propSpecs:pn,defaults:()=>({heading:"What I help with",items:[{kicker:"01",title:"Anxiety & stress",line:"Tools you can use the same week, not someday."},{kicker:"02",title:"Relationships",line:"Understanding the pattern before changing it."},{kicker:"03",title:"Burnout",line:"Rebuilding a week that does not run you down."}]}),render:(e,t)=>{if(t!==void 0&&t!=="grid")throw new c(`citizen "cards": unknown variant "${t}" (known: "grid")`);let n=e,i=(n.items??[]).map(r=>`      <article class="card">
        <span class="card-kicker">${o(r.kicker)}</span>
        <h3>${o(r.title)}</h3>
        <p>${o(r.line)}</p>
      </article>`).join(`
`);return R("cards",`.card-grid {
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
${i}
    </div>
${k("cards")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new c(`citizen "cards" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=h(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<article class="card">\s*<span class="card-kicker">([^<]*)<\/span>\s*<h3>([^<]*)<\/h3>\s*<p>([^<]*)<\/p>\s*<\/article>/g)].map(i=>({kicker:h(i[1]??""),title:h(i[2]??""),line:h(i[3]??"")}));return{heading:t,items:n}}};var hn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The line the band leads with \u2014 a short, direct invitation."},{name:"note",tier:"recommended",type:"text",label:"Supporting line",description:"One sentence under the title \u2014 the reassurance that lowers the ask."},{name:"cta",tier:"recommended",type:"text",label:"Button label",description:"The words on the button \u2014 an action, not a noun."},{name:"href",tier:"advanced",type:"url",label:"Button link",description:"Where the button goes \u2014 usually the contact section's anchor."}],Ue={kind:"cta",name:"Call to Action",category:"Sections",variants:["banner"],propSpecs:hn,defaults:()=>({heading:"The first step is a conversation.",note:"No commitment, no cost \u2014 just a few minutes to see if this is right for you.",cta:"Start with a call",href:"#contact"}),render:(e,t)=>{if(t!==void 0&&t!=="banner")throw new c(`citizen "cta": unknown variant "${t}" (known: "banner")`);let n=e;return R("cta",`.cta-box {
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
${k("cta")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new c(`citizen "cta" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=h(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=h(e.match(/<p class="cta-note">([^<]*)<\/p>/)?.[1]??""),i=e.match(/<a class="btn primary" href="([^"]*)"/)?.[1]??"",r=h(e.match(/<a class="btn primary" href="[^"]*">([^<]*)<\/a>/)?.[1]??"");return{heading:t,note:n,cta:r,href:h(i)}}};var fe=["grid","masonry","carousel"],un=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The gallery's title, set above the reel grid."},{name:"reels",tier:"recommended",type:"longtext",label:"Reel paths",description:"Reel paths from your media folder, one per line \u2014 each video shows 4:5 inside the grid."},{name:"quotes",tier:"recommended",type:"longtext",label:"Quotes",description:"Captions worth keeping \u2014 each shows its text, the like count, and the month posted."},{name:"columns",tier:"advanced",type:"number",label:"Grid columns",range:[1,3],description:"How many reels share a row \u2014 one stacked column up to three abreast; in the carousel, how many show per view."},{name:"autoplay",tier:"advanced",type:"enum",label:"Autoplay",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 the strip drifts a reel at a time until the visitor hovers or focuses it."},{name:"arrows",tier:"advanced",type:"enum",label:"Arrows",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 prev and next arrows ride the strip; without script it still scrolls by wheel or touch."}],Ge="  & video { width: 100%; aspect-ratio: 4/5; object-fit: cover; display: block; border-radius: 4px; border: 1px solid var(--line, rgba(0,0,0,.12)); background: var(--card, transparent); }",Je="  & .reel-quote { margin: 22px 0 0; & blockquote { margin: 0 0 6px; font-style: italic; } & figcaption { font-family: var(--label, system-ui, sans-serif); font-size: 11.5px; letter-spacing: .12em; color: var(--soft, rgba(0,0,0,.55)); } }",Ye={kind:"feed",name:"Gallery",category:"Media",variants:[...fe],propSpecs:un,defaults:()=>({heading:"From the feed",reels:[],quotes:[{text:"A caption worth reading, from the real feed.",likes:12,when:"Jul 2026"}],autoplay:"off",arrows:"off"}),render:(e,t)=>{let n=t??"grid";if(!fe.includes(n))throw new c(`citizen "feed": unknown layout "${t}" (known: ${fe.join(", ")})`);let i=e,r=Math.min(Math.max(i.columns??2,1),3),d=B=>String(B??"off")==="on",a=d(i.autoplay),f=d(i.arrows),b=(i.reels??[]).map((B,O)=>`        <figure class="reel">
          <video controls muted playsinline preload="metadata" aria-label="${o(i.reelLabels?.[O]||`Reel ${O+1}`)}">
            <source src="${o(B)}" type="video/mp4">
          </video>
        </figure>`).join(`
`),C=(i.quotes??[]).map(B=>`      <figure class="reel-quote">
        <blockquote><p>${o(B.text)}</p></blockquote>
        <figcaption>&#9825; ${He(B.likes)} &middot; ${o(B.when)}</figcaption>
      </figure>`).join(`
`),T=b?`  <div class="reel-grid">
${b}
  </div>
`:"",z="",_="";if(n==="grid")z=`  & .reel-grid {
    --nn-feed-cols: ${r};
    display: grid;
    gap: 18px;
    grid-template-columns: repeat(var(--nn-feed-cols), 1fr);
    @container (max-width: 559px) { & { grid-template-columns: 1fr; } }
    @media (max-width: ${Q.xs}px) { & { gap: 12px; } }
  }
  & .reel { margin: 0; }`,_=`  <h2 class="band-title">${o(i.heading)}</h2>
${T}${C}`;else if(n==="masonry")z=`  & .reel-grid {
    --nn-feed-cols: ${r};
    column-count: var(--nn-feed-cols);
    column-gap: 18px;
    @container (max-width: 559px) { & { column-count: 1; } }
  }
  & .reel { margin: 0 0 18px; break-inside: avoid; }`,_=`  <h2 class="band-title">${o(i.heading)}</h2>
${T}${C}`;else{z=`  & .car { position: relative; }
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
${f?`  & .car-arrow {
    position: absolute; top: 50%; transform: translateY(-50%); z-index: 2;
    width: 34px; height: 34px; border-radius: 50%; cursor: pointer;
    background: var(--card, #fff); border: 1px solid var(--line, rgba(0,0,0,.12));
    color: var(--ink, inherit); font-size: 18px; line-height: 1;
    display: flex; align-items: center; justify-content: center;
  }
  & .car-prev { left: -12px; }
  & .car-next { right: -12px; }
`:""}  & .reel { margin: 0; }`;let O=f&&b?`  <button class="car-arrow car-prev" type="button" aria-label="Previous reels">\u2039</button>
  <button class="car-arrow car-next" type="button" aria-label="Next reels">\u203A</button>
`:"",L="";if(b&&(f||a)){let q=[];f&&q.push('document.addEventListener("click",function(e){var b=e.target.closest?e.target.closest(".nn-feed .car-arrow"):null;if(!b)return;var st=b.closest(".nn-feed").querySelector(".car-strip");var t=st?st.querySelector(".reel"):null;if(t)st.scrollBy({left:(b.classList.contains("car-prev")?-1:1)*(t.getBoundingClientRect().width+18),behavior:"smooth"});});'),a&&q.push('setInterval(function(){if(s.matches(":hover")||s.matches(":focus-within"))return;var t=s.querySelector(".reel");if(!t)return;var m=s.scrollWidth-s.clientWidth;if(m<=0)return;var n=s.scrollLeft+t.getBoundingClientRect().width+18;s.scrollTo({left:n>m?0:n,behavior:"smooth"});},4000);'),L=`  <script>(function(){var f=document.currentScript.closest(".nn-feed");var s=f?f.querySelector(".car-strip"):null;if(!s)return;${q.join("")}})();<\/script>
`}let y=b?`  <div class="car${a?" car-play":""}">
  <div class="car-strip">
${b}
  </div>
${O}</div>
`:"";return _=`  <h2 class="band-title">${o(i.heading)}</h2>
${y}${C}`,R("feed",`.nn-feed {
${z}
${Ge}
${Je}
}`)+`
${_}
${L}${k("feed")}`}return R("feed",`.nn-feed {
${z}
${Ge}
${Je}
}`)+`
${_}
${k("feed")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new c(`citizen "feed" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=h(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<source src="([^"]+)" type="video\/mp4">/g)].map(b=>b[1]??""),i=[...e.matchAll(/<video [^>]*aria-label="([^"]*)">/g)].map(b=>h(b[1]??"")),r=[...e.matchAll(/<blockquote><p>([\s\S]*?)<\/p><\/blockquote>\s*<figcaption>&#9825; ([\d,]+) &middot; ([^<&]+)<\/figcaption>/g)].map(b=>({text:h((b[1]??"").replace(/<br\s*\/?>/g,`
`)),likes:Number((b[2]??"0").replace(/,/g,"")),when:(b[3]??"").trim()})),d=Number(e.match(/--nn-feed-cols:\s*(\d+)/)?.[1]??2),a=e.includes("car-play")?"on":"off",f=e.includes("car-arrow")?"on":"off";return{heading:t,reels:n,reelLabels:i,quotes:r,columns:d,autoplay:a,arrows:f}}};var mn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the booking form."},{name:"note",tier:"recommended",type:"longtext",label:"Intro note",description:"The one-line promise under the title \u2014 what writing in earns the visitor."},{name:"cta",tier:"recommended",type:"text",label:"Button text",description:"The submit button's text \u2014 the words the visitor presses to send the form."},{name:"whatsapp",tier:"recommended",type:"text",label:"WhatsApp digits",description:"The number the WhatsApp link dials \u2014 digits only."},{name:"fieldStyle",tier:"advanced",type:"enum",label:"Field style",options:["boxed","underline"],law:"laws-over-taste",description:"How the fields draw \u2014 a boxed outline the eye can rest on (the default), or the quiet underline for bands that want to disappear."}],Ke={kind:"contact",name:"Contact Form",category:"Forms",variants:["form"],propSpecs:mn,defaults:()=>({heading:"Say hello",note:"Write two lines \u2014 the reply comes the same day.",cta:"Say hello",whatsapp:"919876543210"}),render:(e,t)=>{if(t!==void 0&&t!=="form")throw new c(`citizen "contact": unknown variant "${t}" (known: "form")`);let n=e;return R("contact",`.nn-contact {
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
  <h2 class="band-title">${o(n.heading)}</h2>
    <p>${Z(o(n.note))}</p>
    <form class="book-form" novalidate>
      <label class="form-label" for="nn-contact-name">Your name</label>
      <input class="form-field ${n.fieldStyle==="underline"?"is-underline":"is-boxed"}" id="nn-contact-name" name="name" type="text" aria-describedby="nn-contact-error" required>
      <label class="form-label" for="nn-contact-need">What do you need</label>
      <input class="form-field ${n.fieldStyle==="underline"?"is-underline":"is-boxed"}" id="nn-contact-need" name="need" type="text" aria-describedby="nn-contact-error" required>
      <output class="form-error" id="nn-contact-error" role="alert"></output>
      <button class="form-submit" type="submit">${o(n.cta)}</button>
    </form>
    <p class="book-alt">Prefer to write directly? <a href="https://wa.me/${o(n.whatsapp)}">WhatsApp us</a>.</p>
${k("contact")}`},extract:e=>{if(!e.includes('class="book-form"'))throw new c(`citizen "contact" extract: the class="book-form" anchor is missing \u2014 this markup is not this citizen's render`);return{heading:h(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),note:h(ee(e.match(/<\/h2>\s*<p>([\s\S]*?)<\/p>/)?.[1]??"")),cta:h(e.match(/<button class="form-submit"[^>]*>([^<]+)<\/button>/)?.[1]??""),whatsapp:e.match(/https:\/\/wa\.me\/(\d+)/)?.[1]??"",fieldStyle:e.match(/class="form-field is-(\w+)"/)?.[1]==="underline"?"underline":void 0}}};var fn=[{name:"mark",tier:"recommended",type:"text",label:"Footer mark",description:"The closing line of every page \u2014 the studio's name and city, in soft ink."},{name:"phone",tier:"recommended",type:"text",label:"Phone",description:"The number shown at the close, linked to WhatsApp with the same digits."},{name:"igHandle",tier:"advanced",type:"text",label:"Instagram handle",description:"The Instagram profile linked after the phone \u2014 the handle without the @."}],Qe={kind:"footer",name:"Footer",category:"Footer",variants:["closing"],propSpecs:fn,defaults:()=>({mark:"The Studio \xB7 The City",phone:"+91 98765 43210",igHandle:"thestudio"}),render:(e,t)=>{if(t!==void 0&&t!=="closing")throw new c(`citizen "footer": unknown variant "${t}" (known: "closing")`);let n=e,i=n.phone.replace(/\D/g,""),r=n.igHandle?` &middot; <a class="foot-ig" href="https://www.instagram.com/${o(n.igHandle)}/">@${o(n.igHandle)}</a>`:"";return`<style>
.nn-footer{container-type:inline-size;display:block;border-top:1px solid var(--line,rgba(0,0,0,.15));padding:34px 20px 52px;color:var(--soft,rgba(0,0,0,.55));font-size:13.5px}
.nn-footer p{margin:0 0 8px}
.nn-footer a{color:inherit}
</style>
<footer class="nn-footer" data-component="footer">
  <p class="foot-mark">${o(n.mark)}</p>
  <p class="foot-links">WhatsApp <a class="foot-tel" href="https://wa.me/${i}">${o(n.phone)}</a>${r}</p>
</footer>`},extract:e=>{if(!e.includes('class="foot-mark"'))throw new c(`citizen "footer" extract: the class="foot-mark" anchor is missing \u2014 this markup is not this citizen's render`);return{mark:h(e.match(/class="foot-mark">([^<]*)<\/p>/)?.[1]??""),phone:h(e.match(/class="foot-tel"[^>]*>([^<]+)<\/a>/)?.[1]??""),igHandle:e.match(/class="foot-ig" href="https:\/\/www\.instagram\.com\/([^"/]+)\/">/)?.[1]??""}}};var ge=["free","arch","circle"],gn=[{name:"src",tier:"recommended",type:"media",label:"Picture",accept:["image/jpeg","image/png","image/webp","image/gif"],description:"The picture: upload from your device (embedded, works everywhere), a site path (assets/studio/\u2026 or instagram/\u2026), or a data URL. No https:// links \u2014 the offline law keeps the page alive on a plane."},{name:"alt",tier:"recommended",type:"text",label:"Alt text",required:!0,description:"What the picture shows, in words \u2014 the honesty law. An unnamed picture does not enter the page; say what a visitor would see."},{name:"shape",tier:"recommended",type:"enum",label:"Shape",options:[...ge],description:"The frame the picture wears \u2014 free stands square, arch carries the house's rounded vault, circle rounds it to a coin."},{name:"focal",tier:"advanced",type:"text",label:"Focal point",description:"Where the picture's centre sits when the shape must crop it \u2014 'X% Y%'; '50% 30%' keeps a face high inside the arch."}],Xe={kind:"image",name:"Image",category:"Media",variants:["frame"],propSpecs:gn,defaults:()=>({src:"",alt:"The picture's name, in one honest line.",shape:"arch",focal:""}),render:(e,t)=>{if(t!==void 0&&t!=="frame")throw new c(`citizen "image": unknown variant "${t}" (known: "frame")`);let n=e,i=ge.includes(n.shape)?n.shape:void 0;if(!i)throw new c(`citizen "image": unknown shape "${String(n.shape)}" (known: ${ge.join(", ")})`);let r=String(n.alt??""),d=String(n.focal??"").trim(),a=d?` style="object-position: ${o(d)}"`:"",f=String(n.src??"").trim()===""?`  <figure class="pic shape-${i} pic-empty" role="img" aria-label="${o(r)}"></figure>`:`  <figure class="pic shape-${i}">
    <img src="${o(n.src)}" alt="${o(r)}" loading="lazy"${a}>
  </figure>`;return R("image",`.nn-image {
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
${f}
${k("image")}`},extract:(e,t)=>{let n=t??"catalog";if(!e.includes('data-component="image"'))throw new c(`citizen "image" extract [${n}]: the data-component="image" anchor is missing \u2014 this markup is not this citizen's render`);let i=e.match(/<figure[^>]*class="pic shape-(free|arch|circle)/)?.[1];if(!i)throw new c(`citizen "image" extract [${n}]: no shape class found \u2014 this markup is not this citizen's render`);let r=e.match(/<img ([^>]*)>/)?.[1]??"",d=(C,T)=>C.match(new RegExp(`${T}="([^"]*)"`))?.[1],a=d(r,"alt")??e.match(/aria-label="([^"]*)"/)?.[1]??"",f=d(r,"src")??"",b=(e.match(/object-position:\s*([^"]+)/)?.[1]??"").trim();return{src:h(f),alt:h(a),shape:i,focal:h(b)}}};var be=["p","h2","h3","h4"],bn=[{name:"text",tier:"recommended",type:"longtext",label:"Text",description:"The paragraph itself \u2014 [label](https://url) makes a link, the DESIGN group sets its type."},{name:"tag",tier:"advanced",type:"enum",label:"Tag",options:[...be],description:"Which element carries it \u2014 p for prose, h2/h3/h4 for a heading (the page's one h1 stays the hero's)."}],Ze={kind:"text",name:"Text",category:"Basics",variants:["block"],propSpecs:bn,defaults:()=>({text:"Write here \u2014 one honest paragraph.",tag:"p"}),render:(e,t)=>{if(t!==void 0&&t!=="block")throw new c(`citizen "text": unknown variant "${t}" (known: "block")`);let n=e,i=be.includes(n.tag)?n.tag:"p";return R("text",`& .nn-text-body { margin: 0; }
`)+`
  <div class="nn-text"><${i} class="nn-text-body">${Z(o(n.text))}</${i}></div>
${k("text")}`},extract:e=>{let t=e.match(/<div[^>]*class="[^"]*nn-text[^"]*"[^>]*><(p|h2|h3|h4)[^>]*>([\s\S]*?)<\/\1><\/div>/);if(!t)throw new c(`citizen "text" extract: the class="nn-text" anchor is missing \u2014 this markup is not this citizen's render`);return{text:h(ee(t[2]??"")),tag:be.includes(t[1]??"")?t[1]:"p"}}},yn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The words on the button."},{name:"href",tier:"recommended",type:"text",label:"Points to",description:"Where it opens \u2014 an anchor (#section) or a path (/page)."}],et={kind:"button",name:"Button",category:"Basics",variants:["cta"],propSpecs:yn,defaults:()=>({label:"Say hello",href:"#contact"}),render:(e,t)=>{if(t!==void 0&&t!=="cta")throw new c(`citizen "button": unknown variant "${t}" (known: "cta")`);let n=e;return R("button",`& .btn { display: inline-block; margin: 0; }
`)+`
  <div class="nn-button"><a class="btn" href="${o(n.href)}">${o(n.label)}</a></div>
${k("button")}`},extract:e=>{let t=e.match(/<div[^>]*class="[^"]*nn-button[^"]*"[^>]*>\s*<a[^>]*class="[^"]*\bbtn\b[^"]*"\s+href="([^"]*)">([^<]*)<\/a>\s*<\/div>/);if(!t)throw new c(`citizen "button" extract: the class="nn-button" anchor is missing \u2014 this markup is not this citizen's render`);return{href:h(t[1]??""),label:h(t[2]??"")}}},tt={kind:"box",name:"Box",category:"Basics",variants:["area"],propSpecs:[],defaults:()=>({}),render:(e,t)=>{if(t!==void 0&&t!=="area")throw new c(`citizen "box": unknown variant "${t}" (known: "area")`);return R("box",`& { min-height: 120px; }
`)+k("box")},extract:e=>{if(!/<section[^>]*class="[^"]*\bnn-box\b/.test(e))throw new c(`citizen "box" extract: the class="nn-box" anchor is missing \u2014 this markup is not this citizen's render`);return{}}};var te=e=>[{name:"label",tier:"recommended",type:"text",label:"Label",description:`The ${e}'s label, above the field.`},{name:"placeholder",tier:"recommended",type:"text",label:"Placeholder",description:"The hint inside the empty field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],M=(e,t)=>R("ui-"+e,t),V=`& .ui-label { display: block; font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); margin-bottom: 8px; }
  & .ui-field { width: 100%; box-sizing: border-box; font: inherit; color: inherit; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; padding: 10px 12px; }
  & .ui-field:focus { outline: none; border-color: var(--accent, currentColor); box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent, currentColor) 18%, transparent); }
  & .ui-help { font-size: .8rem; color: var(--soft, rgba(0,0,0,.5)); margin-top: 6px; }
  & .ui-row { display: flex; align-items: center; gap: 10px; }
  & .ui-row .ui-label { margin: 0; text-transform: none; font-size: .95rem; letter-spacing: 0; }
  & .ui-row .ui-field { width: auto; } /* a checkbox must not stretch across the row */`,xn=[...te("input"),{name:"required",tier:"advanced",type:"enum",label:"Required",options:["off","on"],description:"Marks the field required \u2014 the browser enforces it when a Submit pairs."}],U=(e,t)=>{let n=e.indexOf('class="nn-'+t+'"');if(n===-1)return"";let i=e.indexOf("<div",n),r=0,d=i;for(;d<e.length;){let a=e.indexOf("<div",d),f=e.indexOf("</div>",d);if(f===-1)break;if(a!==-1&&a<f){r++,d=a+4;continue}if(r--,d=f+6,r===0)return e.slice(i,f+6)}return e.slice(i)},X=e=>h((e.match(/<label[^>]*>([\s\S]*?)<\/label>/)??["",""])[1]??""),K=e=>h((e.match(/<div class="ui-help">([\s\S]*?)<\/div>/)??["",""])[1]??""),nt={kind:"ui-input",name:"Text Input",category:"UI Components",variants:["field"],propSpecs:xn,defaults:()=>({label:"Your name",placeholder:"Type here\u2026",help:"",required:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new c(`citizen "ui-input": unknown variant "${t}" (known: "field")`);let n=e;return M("input",V)+`
  <div class="nn-ui-input">
    <label class="ui-label">${o(n.label)}</label>
    <input class="ui-field" type="text" placeholder="${o(n.placeholder)}"${n.required==="on"?" required":""}>
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${k("ui-input")}`},extract:e=>{let t=U(e,"ui-input");if(!t)throw new c(`citizen "ui-input" extract: the class="nn-ui-input" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),placeholder:h((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),required:/\srequired[\s>]/.test(t)?"on":"off",help:K(t)}}},wn=[...te("dropdown"),{name:"options",tier:"recommended",type:"list",label:"Options",item:{name:"option",tier:"recommended",type:"text",label:"Option",description:"One choice in the dropdown."},description:"The choices, in order."}],rt={kind:"ui-dropdown",name:"Dropdown",category:"UI Components",variants:["select"],propSpecs:wn,defaults:()=>({label:"What do you need",placeholder:"Choose one\u2026",help:"",options:["Option one","Option two","Option three"]}),render:(e,t)=>{if(t!==void 0&&t!=="select")throw new c(`citizen "ui-dropdown": unknown variant "${t}" (known: "select")`);let n=e,i=(n.options??[]).map(r=>`      <option>${o(r)}</option>`).join(`
`);return M("dropdown",V)+`
  <div class="nn-ui-dropdown">
    <label class="ui-label">${o(n.label)}</label>
    <select class="ui-field">
      <option disabled selected>${o(n.placeholder)}</option>
${i}
    </select>
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${k("ui-dropdown")}`},extract:e=>{let t=U(e,"ui-dropdown");if(!t)throw new c(`citizen "ui-dropdown" extract: the class="nn-ui-dropdown" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<option>([\s\S]*?)<\/option>/g)].map(i=>h(i[1]??""));return{label:X(t),placeholder:h((t.match(/<option disabled selected>([\s\S]*?)<\/option>/)??["",""])[1]??""),options:n,help:K(t)}}},kn=[...te("slider"),{name:"min",tier:"recommended",type:"number",label:"Min",range:[0,1e3],description:"The lowest value the slider reaches."},{name:"max",tier:"recommended",type:"number",label:"Max",range:[1,1e3],description:"The highest value the slider reaches."},{name:"value",tier:"recommended",type:"number",label:"Start at",range:[0,1e3],description:"The value the handle starts at."}],it={kind:"ui-slider",name:"Slider",category:"UI Components",variants:["range"],propSpecs:kn,defaults:()=>({label:"Budget",placeholder:"",help:"",min:0,max:100,value:40}),render:(e,t)=>{if(t!==void 0&&t!=="range")throw new c(`citizen "ui-slider": unknown variant "${t}" (known: "range")`);let n=e;return M("slider",V)+`
  <div class="nn-ui-slider">
    <label class="ui-label">${o(n.label)}</label>
    <input class="ui-field" type="range" min="${n.min??0}" max="${n.max??100}" value="${n.value??0}">
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${k("ui-slider")}`},extract:e=>{let t=U(e,"ui-slider");if(!t)throw new c(`citizen "ui-slider" extract: the class="nn-ui-slider" anchor is missing \u2014 this markup is not this citizen's render`);let n=i=>Number((t.match(new RegExp(i+'="([\\d.-]+)"'))??["","0"])[1]??0);return{label:X(t),min:n("min"),max:n("max"),value:n("value"),help:K(t)}}},vn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The toggle's label, beside the switch."},{name:"on",tier:"recommended",type:"enum",label:"Starts",options:["off","on"],description:"Whether the switch starts on."}],at={kind:"ui-toggle",name:"Toggle",category:"UI Components",variants:["switch"],propSpecs:vn,defaults:()=>({label:"Email me updates",on:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="switch")throw new c(`citizen "ui-toggle": unknown variant "${t}" (known: "switch")`);let n=e,i=n.on==="on";return M("toggle",V+`& .ui-switch { appearance: none; width: 44px; height: 24px; border-radius: 999px; background: var(--line, rgba(0,0,0,.2)); position: relative; cursor: pointer; transition: background .2s; }
  & .ui-switch:checked { background: var(--accent, currentColor); }
  & .ui-switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: left .2s; }
  & .ui-switch:checked::after { left: 23px; }
`)+`
  <div class="nn-ui-toggle">
    <div class="ui-row">
      <input class="ui-switch" type="checkbox"${i?" checked":""}>
      <label class="ui-label">${o(n.label)}</label>
    </div>
  </div>
${k("ui-toggle")}`},extract:e=>{let t=U(e,"ui-toggle");if(!t)throw new c(`citizen "ui-toggle" extract: the class="nn-ui-toggle" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),on:/\schecked[\s>]/.test(t)?"on":"off"}}},$n=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The checkbox's label, beside it."},{name:"checked",tier:"advanced",type:"enum",label:"Starts",options:["off","on"],description:"Whether it starts checked."}],st={kind:"ui-check",name:"Checkbox",category:"UI Components",variants:["check"],propSpecs:$n,defaults:()=>({label:"I agree to the terms",checked:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="check")throw new c(`citizen "ui-check": unknown variant "${t}" (known: "check")`);let n=e;return M("check",V)+`
  <div class="nn-ui-check">
    <div class="ui-row">
      <input class="ui-field" type="checkbox"${n.checked==="on"?" checked":""}>
      <label class="ui-label">${o(n.label)}</label>
    </div>
  </div>
${k("ui-check")}`},extract:e=>{let t=U(e,"ui-check");if(!t)throw new c(`citizen "ui-check" extract: the class="nn-ui-check" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),checked:/\schecked[\s>]/.test(t)?"on":"off"}}},Sn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The rating's label, above the stars."},{name:"max",tier:"recommended",type:"number",label:"Stars",range:[3,10],description:"How many stars the rating shows."},{name:"value",tier:"advanced",type:"number",label:"Filled",range:[0,10],description:"How many start filled."}],ot={kind:"ui-rating",name:"Rating",category:"UI Components",variants:["stars"],propSpecs:Sn,defaults:()=>({label:"Rate the work",max:5,value:0}),render:(e,t)=>{if(t!==void 0&&t!=="stars")throw new c(`citizen "ui-rating": unknown variant "${t}" (known: "stars")`);let n=e,i=Math.max(3,Math.min(10,n.max??5)),r=Math.max(0,Math.min(i,n.value??0)),d="";for(let a=1;a<=i;a++)d+=`<span class="ui-star${a<=r?" filled":""}">\u2605</span>`;return M("rating",V+`& .ui-stars { font-size: 22px; letter-spacing: 4px; color: var(--line, rgba(0,0,0,.2)); }
  & .ui-star.filled { color: var(--accent, currentColor); }
`)+`
  <div class="nn-ui-rating">
    <label class="ui-label">${o(n.label)}</label>
    <div class="ui-stars">${d}</div>
  </div>
${k("ui-rating")}`},extract:e=>{if(e.indexOf('class="nn-ui-rating"')===-1)throw new c(`citizen "ui-rating" extract: the class="nn-ui-rating" anchor is missing \u2014 this markup is not this citizen's render`);let t=e.indexOf("<label",e.indexOf('class="nn-ui-rating"')),n=h((e.slice(t,e.indexOf("</label>",t)).match(/>([\s\S]*)$/)??["",""])[1]??""),i=e.indexOf('class="ui-stars"',t),r=e.slice(e.indexOf(">",i)+1,e.indexOf("</div>",i));if(!r)throw new c(`citizen "ui-rating" extract: the class="nn-ui-rating" anchor is missing \u2014 this markup is not this citizen's render`);let d=(r.match(/ui-star/g)??[]).length,a=(r.match(/ui-star filled/g)??[]).length;return{label:n,max:d,value:a}}},zn=[...te("text area"),{name:"rows",tier:"advanced",type:"number",label:"Rows",range:[2,20],description:"How tall the field starts."}],lt={kind:"ui-textarea",name:"Text Area",category:"UI Components",variants:["long"],propSpecs:zn,defaults:()=>({label:"Tell us more",placeholder:"A few lines\u2026",help:"",rows:5}),render:(e,t)=>{if(t!==void 0&&t!=="long")throw new c(`citizen "ui-textarea": unknown variant "${t}" (known: "long")`);let n=e,i=Math.max(2,Math.min(20,n.rows??5));return M("textarea",V)+`
  <div class="nn-ui-textarea">
    <label class="ui-label">${o(n.label)}</label>
    <textarea class="ui-field" rows="${i}" placeholder="${o(n.placeholder)}"></textarea>
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${k("ui-textarea")}`},extract:e=>{let t=U(e,"ui-textarea");if(!t)throw new c(`citizen "ui-textarea" extract: the class="nn-ui-textarea" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),placeholder:h((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),rows:Number((t.match(/rows="(\d+)"/)??["","5"])[1]??5),help:K(t)}}},Cn=[...te("number input"),{name:"min",tier:"recommended",type:"number",label:"Min",range:[-1e4,1e4],description:"The lowest value accepted."},{name:"max",tier:"recommended",type:"number",label:"Max",range:[-1e4,1e4],description:"The highest value accepted."},{name:"step",tier:"advanced",type:"number",label:"Step",range:[1,1e3],description:"How much one arrow-click moves."}],ct={kind:"ui-number",name:"Number Input",category:"UI Components",variants:["field"],propSpecs:Cn,defaults:()=>({label:"Guests",placeholder:"How many?",help:"",min:1,max:20,step:1}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new c(`citizen "ui-number": unknown variant "${t}" (known: "field")`);let n=e;return M("number",V)+`
  <div class="nn-ui-number">
    <label class="ui-label">${o(n.label)}</label>
    <input class="ui-field" type="number" min="${n.min??0}" max="${n.max??100}" step="${n.step??1}" placeholder="${o(n.placeholder)}">
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${k("ui-number")}`},extract:e=>{let t=U(e,"ui-number");if(!t)throw new c(`citizen "ui-number" extract: the class="nn-ui-number" anchor is missing \u2014 this markup is not this citizen's render`);let n=(i,r)=>Number((t.match(new RegExp("\\s"+i+'="(-?[\\d.]+)"'))??["",String(r)])[1]??r);return{label:X(t),placeholder:h((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),min:n("min",0),max:n("max",100),step:n("step",1),help:K(t)}}},Tn=[...te("radio group"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the group."},description:"The choices, in order \u2014 one carries the check."},{name:"picked",tier:"advanced",type:"number",label:"Checked choice",range:[1,30],description:"Which choice starts checked (1-based)."}],dt={kind:"ui-radio",name:"Radio Group",category:"UI Components",variants:["one"],propSpecs:Tn,defaults:()=>({label:"The occasion",placeholder:"",help:"",options:["Bridal","Party","Everyday"],picked:1}),render:(e,t)=>{if(t!==void 0&&t!=="one")throw new c(`citizen "ui-radio": unknown variant "${t}" (known: "one")`);let n=e,i=Math.max(1,Math.min((n.options??[]).length,n.picked??1)),r=(n.options??[]).map((d,a)=>`    <div class="ui-row">
      <input class="ui-field" type="radio"${a+1===i?" checked":""}>
      <label class="ui-label">${o(d)}</label>
    </div>`).join(`
`);return M("radio",V)+`
  <div class="nn-ui-radio">
    <label class="ui-label">${o(n.label)}</label>
${r}
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${k("ui-radio")}`},extract:e=>{let t=U(e,"ui-radio");if(!t)throw new c(`citizen "ui-radio" extract: the class="nn-ui-radio" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(r=>h(r[1]??"")),i=[...t.matchAll(/<input class="ui-field" type="radio"(\s+checked)?>/g)].findIndex(r=>r[1])+1||1;return{label:n[0]??"",options:n.slice(1),picked:i,help:K(t)}}},En=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The date's label, above the field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],pt={kind:"ui-date",name:"Date",category:"UI Components",variants:["day"],propSpecs:En,defaults:()=>({label:"The date",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="day")throw new c(`citizen "ui-date": unknown variant "${t}" (known: "day")`);let n=e;return M("date",V)+`
  <div class="nn-ui-date">
    <label class="ui-label">${o(n.label)}</label>
    <input class="ui-field" type="date">
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${k("ui-date")}`},extract:e=>{let t=U(e,"ui-date");if(!t)throw new c(`citizen "ui-date" extract: the class="nn-ui-date" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="date"/.test(t))throw new c('citizen "ui-date" extract: the date field is missing from the anchor slice');return{label:X(t),help:K(t)}}},Rn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The upload's label, above the picker."},{name:"accept",tier:"advanced",type:"text",label:"Accept",description:"The file types the picker allows \u2014 e.g. .pdf,.jpg"},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the picker."}],ht={kind:"ui-file",name:"File Upload",category:"UI Components",variants:["pick"],propSpecs:Rn,defaults:()=>({label:"Send a reference",accept:"",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="pick")throw new c(`citizen "ui-file": unknown variant "${t}" (known: "pick")`);let n=e,i=(n.accept??"").trim();return M("file",V+`& .ui-filefield { padding: 8px 10px; }
`)+`
  <div class="nn-ui-file">
    <label class="ui-label">${o(n.label)}</label>
    <input class="ui-field ui-filefield" type="file"${i?` accept="${o(i)}"`:""}>
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${k("ui-file")}`},extract:e=>{let t=U(e,"ui-file");if(!t)throw new c(`citizen "ui-file" extract: the class="nn-ui-file" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),accept:h((t.match(/accept="([^"]*)"/)??["",""])[1]??""),help:K(t)}}},An=[...te("search field")],ut={kind:"ui-search",name:"Search",category:"UI Components",variants:["field"],propSpecs:An,defaults:()=>({label:"Search the site",placeholder:"What are you looking for\u2026",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new c(`citizen "ui-search": unknown variant "${t}" (known: "field")`);let n=e;return M("search",V)+`
  <div class="nn-ui-search">
    <label class="ui-label">${o(n.label)}</label>
    <input class="ui-field" type="search" placeholder="${o(n.placeholder)}">
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${k("ui-search")}`},extract:e=>{let t=U(e,"ui-search");if(!t)throw new c(`citizen "ui-search" extract: the class="nn-ui-search" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="search"/.test(t))throw new c('citizen "ui-search" extract: the search field is missing from the anchor slice');return{label:X(t),placeholder:h((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),help:K(t)}}},In=[...te("checkbox group"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the group."},description:"The choices, in order \u2014 any number carry checks."},{name:"checked",tier:"advanced",type:"text",label:"Checked choices",description:'Which choices start checked, comma-separated positions \u2014 e.g. "1,3" (1-based).'}],mt={kind:"ui-checks",name:"Checkbox Group",category:"UI Components",variants:["many"],propSpecs:In,defaults:()=>({label:"The services",placeholder:"",help:"",options:["Bridal","Party","Everyday"],checked:"1"}),render:(e,t)=>{if(t!==void 0&&t!=="many")throw new c(`citizen "ui-checks": unknown variant "${t}" (known: "many")`);let n=e,i=new Set((n.checked??"").split(",").map(d=>parseInt(d.trim(),10)).filter(d=>Number.isFinite(d)&&d>=1)),r=(n.options??[]).map((d,a)=>`    <div class="ui-row">
      <input class="ui-field" type="checkbox"${i.has(a+1)?" checked":""}>
      <label class="ui-label">${o(d)}</label>
    </div>`).join(`
`);return M("checks",V)+`
  <div class="nn-ui-checks">
    <label class="ui-label">${o(n.label)}</label>
${r}
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${k("ui-checks")}`},extract:e=>{let t=U(e,"ui-checks");if(!t)throw new c(`citizen "ui-checks" extract: the class="nn-ui-checks" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(r=>h(r[1]??"")),i=[...t.matchAll(/<input class="ui-field" type="checkbox"(\s+checked)?>/g)].map((r,d)=>r[1]?d+1:0).filter(Boolean);return{label:n[0]??"",options:n.slice(1),checked:i.join(","),help:K(t)}}},On=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The time's label, above the field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],ft={kind:"ui-time",name:"Time",category:"UI Components",variants:["hour"],propSpecs:On,defaults:()=>({label:"The time",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="hour")throw new c(`citizen "ui-time": unknown variant "${t}" (known: "hour")`);let n=e;return M("time",V)+`
  <div class="nn-ui-time">
    <label class="ui-label">${o(n.label)}</label>
    <input class="ui-field" type="time">
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${k("ui-time")}`},extract:e=>{let t=U(e,"ui-time");if(!t)throw new c(`citizen "ui-time" extract: the class="nn-ui-time" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="time"/.test(t))throw new c('citizen "ui-time" extract: the time field is missing from the anchor slice');return{label:X(t),help:K(t)}}},Pn=[...te("multi-select"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the list."},description:"The choices, in order \u2014 the visitor picks any number."},{name:"size",tier:"advanced",type:"number",label:"Rows shown",range:[2,12],description:"How many choices the list shows at once."}],gt={kind:"ui-multi",name:"Multi-Select",category:"UI Components",variants:["list"],propSpecs:Pn,defaults:()=>({label:"The days",placeholder:"",help:"",options:["Monday","Wednesday","Friday"],size:3}),render:(e,t)=>{if(t!==void 0&&t!=="list")throw new c(`citizen "ui-multi": unknown variant "${t}" (known: "list")`);let n=e,i=Math.max(2,Math.min(12,n.size??3)),r=(n.options??[]).map(d=>`      <option>${o(d)}</option>`).join(`
`);return M("multi",V+`& select.ui-field[multiple] { padding: 6px; }
`)+`
  <div class="nn-ui-multi">
    <label class="ui-label">${o(n.label)}</label>
    <select class="ui-field" multiple size="${i}">
${r}
    </select>
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${k("ui-multi")}`},extract:e=>{let t=U(e,"ui-multi");if(!t)throw new c(`citizen "ui-multi" extract: the class="nn-ui-multi" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),options:[...t.matchAll(/<option>([\s\S]*?)<\/option>/g)].map(n=>h(n[1]??"")),size:Number((t.match(/size="(\d+)"/)??["","3"])[1]??3),help:K(t)}}},Ln=[...te("tags field"),{name:"tags",tier:"recommended",type:"list",label:"Tags",item:{name:"tag",tier:"recommended",type:"text",label:"Tag",description:"One tag chip."},description:"The chips, in order."}],bt={kind:"ui-tags",name:"Tags",category:"UI Components",variants:["chips"],propSpecs:Ln,defaults:()=>({label:"The interests",placeholder:"",help:"",tags:["Henna","Bridal","Minimal"]}),render:(e,t)=>{if(t!==void 0&&t!=="chips")throw new c(`citizen "ui-tags": unknown variant "${t}" (known: "chips")`);let n=e,i=(n.tags??[]).map(r=>`<span class="ui-tag">${o(r)}</span>`).join("");return M("tags",V+`& .ui-tags { display: flex; flex-wrap: wrap; gap: 8px; }
  & .ui-tag { font-family: var(--label, system-ui, sans-serif); font-size: .8rem; padding: 4px 12px; border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 999px; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); }
`)+`
  <div class="nn-ui-tags">
    <label class="ui-label">${o(n.label)}</label>
    <div class="ui-tags">${i}</div>
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${k("ui-tags")}`},extract:e=>{let t=U(e,"ui-tags");if(!t)throw new c(`citizen "ui-tags" extract: the class="nn-ui-tags" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),tags:[...t.matchAll(/<span class="ui-tag">([^<]*)<\/span>/g)].map(n=>h(n[1]??"")),help:K(t)}}},Nn=[{name:"label",tier:"recommended",type:"text",label:"Line",description:"The line beside the bot-check box."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the box."}],yt={kind:"ui-captcha",name:"Captcha",category:"UI Components",variants:["bot"],propSpecs:Nn,defaults:()=>({label:"I'm not a robot",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="bot")throw new c(`citizen "ui-captcha": unknown variant "${t}" (known: "bot")`);let n=e;return M("captcha",V+`& .ui-captcha { display: inline-flex; flex-direction: column; gap: 8px; border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; background: color-mix(in srgb, var(--paper, #fff) 75%, transparent); padding: 14px 16px; max-width: 320px; }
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
${k("ui-captcha")}`},extract:e=>{let t=U(e,"ui-captcha");if(!t)throw new c(`citizen "ui-captcha" extract: the class="nn-ui-captcha" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="checkbox"/.test(t))throw new c('citizen "ui-captcha" extract: the bot-check box is missing from the anchor slice');return{label:[...t.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(i=>h(i[1]??""))[0]??"",help:K(t)}}},jn=[...te("autocomplete"),{name:"suggestions",tier:"recommended",type:"list",label:"Suggestions",item:{name:"suggestion",tier:"recommended",type:"text",label:"Suggestion",description:"One suggestion as the visitor types."},description:"The suggestions the field offers."}],xt={kind:"ui-complete",name:"Autocomplete",category:"UI Components",variants:["suggest"],propSpecs:jn,defaults:()=>({label:"The city",placeholder:"Start typing\u2026",help:"",suggestions:["Mumbai","Delhi","Bengaluru"]}),render:(e,t)=>{if(t!==void 0&&t!=="suggest")throw new c(`citizen "ui-complete": unknown variant "${t}" (known: "suggest")`);let n=e,i=(n.suggestions??[]).map(r=>`      <option value="${o(r)}"></option>`).join(`
`);return M("complete",V)+`
  <div class="nn-ui-complete">
    <label class="ui-label">${o(n.label)}</label>
    <input class="ui-field" type="text" list="nn-dl-ui-complete" placeholder="${o(n.placeholder)}">
    <datalist id="nn-dl-ui-complete">
${i}
    </datalist>
    ${n.help?`<div class="ui-help">${o(n.help)}</div>`:""}
  </div>
${k("ui-complete")}`},extract:e=>{let t=U(e,"ui-complete");if(!t)throw new c(`citizen "ui-complete" extract: the class="nn-ui-complete" anchor is missing \u2014 this markup is not this citizen's render`);return{label:X(t),placeholder:h((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),suggestions:[...t.matchAll(/<option value="([^"]*)"><\/option>/g)].map(n=>h(n[1]??"")),help:K(t)}}};var Dn=[{name:"stats",tier:"recommended",type:"list",label:"Cards (unbound)",item:{name:"item",tier:"recommended",type:"text",label:"Card",description:"One card's raw data \u2014 the keys the card renders."},description:"The cards when the repeater is NOT bound to a collection."},{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the cards."},{name:"titleField",tier:"recommended",type:"text",label:"Title field",description:"The collection's field the card titles come from."},{name:"textField",tier:"recommended",type:"text",label:"Text field",description:"The collection's field the card texts come from."},{name:"columns",tier:"advanced",type:"enum",label:"Columns",options:["two","three","four"],description:"How many cards a row carries."}],wt={kind:"repeater",name:"Repeater",category:"CMS",variants:["cards"],propSpecs:Dn,defaults:()=>({heading:"What we offer",titleField:"title",textField:"text",columns:"three"}),render:(e,t)=>{if(t!==void 0&&t!=="cards")throw new c(`citizen "repeater": unknown variant "${t}" (known: "cards")`);let n=e,i=n.columns==="two"?2:n.columns==="four"?4:3,d=(n.stats??[]).map(a=>{let f=a[n.titleField??"title"]??"",b=a[n.textField??"text"]??"";return`      <div class="rp-card">
        <div class="rp-title">${o(f)}</div>
        <div class="rp-text">${Z(o(b))}</div>
      </div>`}).join(`
`);return R("repeater",`& .rp-grid { display: grid; grid-template-columns: repeat(${i}, 1fr); gap: 20px; max-width: 960px; margin-top: 24px; }
  & .rp-card { background: color-mix(in srgb, var(--paper, #fff) 55%, transparent); border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 10px; padding: 18px 20px; }
  & .rp-title { font-family: var(--display, Georgia, serif); font-size: 1.05rem; margin-bottom: 8px; }
  & .rp-text { font-size: .95rem; color: var(--soft, rgba(0,0,0,.6)); line-height: 1.6; }
  @media (max-width: 768px) { & .rp-grid { grid-template-columns: 1fr; } }
`)+`
  <h2 class="band-title">${o(n.heading)}</h2>
    <div class="rp-grid">
${d}
    </div>
${k("repeater")}`},extract:e=>{if(!e.includes('class="nn-repeater"')&&!e.includes("rp-grid"))throw new c(`citizen "repeater" extract: the class="nn-repeater" anchor is missing \u2014 this markup is not this citizen's render`);let t=h((e.match(/<h2 class="band-title">([^<]*)<\/h2>/)??["",""])[1]??""),n=(e.match(/repeat\((\d)/)??[])[1],i=[...e.matchAll(/<div class="rp-card">\s*<div class="rp-title">([^<]*)<\/div>\s*<div class="rp-text">([\s\S]*?)<\/div>\s*<\/div>/g)].map(r=>({title:h(r[1]??""),text:ee(h((r[2]??"").trim()))}));return{heading:t,columns:n==="2"?"two":n==="4"?"four":"three",...i.length?{stats:i,titleField:"title",textField:"text"}:{}}}};var Hn=/^(auto|\d+(\.\d+)?fr|\d+px|minmax\(\d+px,\s*auto\))$/i,kt=e=>{let t=[],n=0,i="";for(let r of e)r==="("?n++:r===")"&&n--,r===","&&n===0?(t.push(i),i=""):i+=r;return t.push(i),t.map(r=>r.trim()).filter(Boolean)},vt=(e,t)=>{let n=kt(e??"");return(n.length?n:kt(t)).map(r=>Hn.test(r)?r.toLowerCase().replace(/\s*,\s*/g,","):"1fr")},Bn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the grid."},{name:"cols",tier:"recommended",type:"text",label:"Column tracks",description:"The fr template, comma-separated \u2014 e.g. 1fr,9fr. The canvas ruler reads these off the selected section."},{name:"rows",tier:"recommended",type:"text",label:"Row tracks",description:"The row template, comma-separated \u2014 e.g. minmax(240px,Auto),minmax(180px,Auto). The left ladder reads these."},{name:"cells",tier:"recommended",type:"list",label:"Cells",item:{name:"cell",tier:"recommended",type:"text",label:"Cell",description:"One cell \u2014 Title | The cell's text."},description:"The cells flow into the tracks in order."},{name:"gap",tier:"advanced",type:"text",label:"Gap",description:"The gutter between tracks, px \u2014 e.g. 24px."}],$t={kind:"grid",name:"Grid",category:"Sections",variants:["tracks"],propSpecs:Bn,defaults:()=>({heading:"Built on the grid",cols:"1fr,1fr",rows:"minmax(220px,Auto)",gap:"24px",cells:[{cell:"Measured first | Every track is named before a single pixel is placed."},{cell:"Honest reflow | The same tracks collapse to one column on a phone."}]}),render:(e,t)=>{if(t!==void 0&&t!=="tracks")throw new c(`citizen "grid": unknown variant "${t}" (known: "tracks")`);let n=e,i=vt(n.cols,"1fr,1fr"),r=vt(n.rows,"minmax(220px,auto)"),d=/^\d+px$/.test((n.gap??"").trim())?(n.gap??"").trim():"24px",a=(n.cells??[]).map(f=>{let b=f?.cell??"",C=b.indexOf("|"),T=(C>=0?b.slice(0,C):b).trim(),z=C>=0?b.slice(C+1).trim():"";return`      <div class="nn-cell">
        <div class="nn-cell-title">${o(T)}</div>
        <div class="nn-cell-text">${Z(o(z))}</div>
      </div>`}).join(`
`);return R("grid",`& .nn-grid-canvas { display: grid; grid-template-columns: ${i.join(" ")}; grid-template-rows: ${r.join(" ")}; gap: ${d}; max-width: 1080px; margin-top: 24px; }
  & .nn-cell { background: color-mix(in srgb, var(--paper, #fff) 55%, transparent); border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 10px; padding: 18px 20px; }
  & .nn-cell-title { font-family: var(--display, Georgia, serif); font-size: 1.05rem; margin-bottom: 8px; }
  & .nn-cell-text { font-size: .95rem; color: var(--soft, rgba(0,0,0,.6)); line-height: 1.6; }
  @media (max-width: 768px) { & .nn-grid-canvas { grid-template-columns: 1fr; grid-template-rows: auto; } }
`)+`
  <h2 class="band-title">${o(n.heading??"")}</h2>
    <div class="nn-grid-canvas">
${a}
    </div>
${k("grid")}`},extract:e=>{if(!e.includes("nn-grid-canvas"))throw new c(`citizen "grid" extract: the class="nn-grid-canvas" anchor is missing \u2014 this markup is not this citizen's render`);let t=h((e.match(/<h2 class="band-title">([^<]*)<\/h2>/)??["",""])[1]??""),n=f=>{let b=[],C=0,T="";for(let z of f)z==="("?C++:z===")"&&C--,z===" "&&C===0?(b.push(T),T=""):T+=z;return b.push(T),b.map(z=>z.trim()).filter(Boolean)},i=n((e.match(/grid-template-columns:\s*([^;]+);/)??["",""])[1]?.trim()??""),r=n((e.match(/grid-template-rows:\s*([^;]+);/)??["",""])[1]?.trim()??""),d=(e.match(/\.nn-grid-canvas \{[^}]*?gap:\s*(\d+px)/)??[])[1]??"24px",a=[...e.matchAll(/<div class="nn-cell">\s*<div class="nn-cell-title">([^<]*)<\/div>\s*<div class="nn-cell-text">([\s\S]*?)<\/div>\s*<\/div>/g)].map(f=>({cell:[h(f[1]??""),ee(h((f[2]??"").trim()))].filter(Boolean).join(" | ")}));return{heading:t,cols:i.join(","),rows:r.join(","),gap:d,cells:a}}};var St=new Map([Ie,De,Be,We,qe,Fe,Me,Ve,_e,Ue,Ye,Ke,Qe,Xe,Ze,et,tt,nt,rt,it,at,st,ot,lt,ct,dt,pt,ht,ut,mt,ft,gt,bt,yt,xt,wt,$t].map(e=>[e.kind,e]));function zt(e){let t=St.get(e);if(!t)throw new Error(`catalog: no citizen named "${e}" \u2014 the known kinds are: ${Wn().join(", ")}`);return t}function Wn(){return[...St.keys()]}var oe={beauty:{label:"Beauty & Bridal",light:{paper:"#faf6f1",ink:"#2b2420",soft:"#6f6259",accent:"#9c5a4c","accent-soft":"rgba(156,90,76,.14)",line:"rgba(43,36,32,.16)",card:"#fffdf9"},dark:{paper:"#191412",ink:"#ede4da",soft:"#a89a8e",accent:"#d29486","accent-soft":"rgba(210,148,134,.13)",line:"rgba(237,228,218,.18)",card:"#221b18"}},interiors:{label:"Interiors & Spaces",light:{paper:"#f4f1ea",ink:"#3b3126",soft:"#857b6e",accent:"#a98d5f","accent-soft":"rgba(169,141,95,.15)",line:"rgba(59,49,38,.18)",card:"#fffdf6"},dark:{paper:"#1c1915",ink:"#e4dcc8",soft:"#a39a8a",accent:"#c9ae7c","accent-soft":"rgba(201,174,124,.14)",line:"rgba(228,220,200,.2)",card:"#262119"}},wellness:{label:"Nutrition & Mind",light:{paper:"#f5f7f2",ink:"#26332b",soft:"#66756c",accent:"#4f7a5e","accent-soft":"rgba(79,122,94,.14)",line:"rgba(38,51,43,.17)",card:"#fdfefb"},dark:{paper:"#151b17",ink:"#e2e8df",soft:"#93a298",accent:"#8fb99e","accent-soft":"rgba(143,185,158,.13)",line:"rgba(226,232,223,.19)",card:"#1c2420"}},coaching:{label:"Coaching & Movement",light:{paper:"#faf7f0",ink:"#23211c",soft:"#6e6a60",accent:"#a07d22","accent-soft":"rgba(160,125,34,.15)",line:"rgba(35,33,28,.16)",card:"#fffdf7"},dark:{paper:"#181613",ink:"#ece7da",soft:"#a29b8c",accent:"#d3ac4e","accent-soft":"rgba(211,172,78,.14)",line:"rgba(236,231,218,.19)",card:"#201d18"}},bakes:{label:"Bakes & Cakes",light:{paper:"#fbf6ec",ink:"#35281e",soft:"#77664f",accent:"#b4763b","accent-soft":"rgba(180,118,59,.15)",line:"rgba(53,40,30,.17)",card:"#fffdf6"},dark:{paper:"#1a1410",ink:"#f0e6d6",soft:"#a8977f",accent:"#d19a5e","accent-soft":"rgba(209,154,94,.14)",line:"rgba(240,230,214,.19)",card:"#241b14"}},estates:{label:"Real Estate",light:{paper:"#f7f6f3",ink:"#262b31",soft:"#68707a",accent:"#8c7a54","accent-soft":"rgba(140,122,84,.15)",line:"rgba(38,43,49,.16)",card:"#fefdfb"},dark:{paper:"#16191c",ink:"#e5e7e4",soft:"#98a1a8",accent:"#c0aa78","accent-soft":"rgba(192,170,120,.14)",line:"rgba(229,231,228,.19)",card:"#1d2125"}},atelier:{label:"Fashion & Atelier",light:{paper:"#fbfaf8",ink:"#1e1c1a",soft:"#6c6862",accent:"#7a3b3b","accent-soft":"rgba(122,59,59,.13)",line:"rgba(30,28,26,.15)",card:"#ffffff"},dark:{paper:"#171514",ink:"#ece8e2",soft:"#a29c93",accent:"#c07a6f","accent-soft":"rgba(192,122,111,.13)",line:"rgba(236,232,226,.18)",card:"#201d1b"}},education:{label:"Tutors & Learning",light:{paper:"#f8f7f2",ink:"#2a2d33",soft:"#6a6f78",accent:"#46617a","accent-soft":"rgba(70,97,122,.14)",line:"rgba(42,45,51,.16)",card:"#fefdfb"},dark:{paper:"#16181b",ink:"#e4e6ea",soft:"#99a0ab",accent:"#8ba6c0","accent-soft":"rgba(139,166,192,.14)",line:"rgba(228,230,234,.19)",card:"#1d2024"}},pets:{label:"Pets & Care",light:{paper:"#f7f5ef",ink:"#2e2a22",soft:"#6f6a5c",accent:"#5a6b3f","accent-soft":"rgba(90,107,63,.14)",line:"rgba(46,42,34,.16)",card:"#fefcf7"},dark:{paper:"#171612",ink:"#eae6da",soft:"#a19a88",accent:"#a9ba80","accent-soft":"rgba(169,186,128,.13)",line:"rgba(234,230,218,.18)",card:"#201e18"}},therapy:{label:"Psychologists",light:{paper:"#f6f7f5",ink:"#242a2b",soft:"#5f6b6b",accent:"#3f6b63","accent-soft":"rgba(63,107,99,.14)",line:"rgba(36,42,43,.16)",card:"#fdfefd"},dark:{paper:"#151a1a",ink:"#e3e9e8",soft:"#93a3a1",accent:"#7fb0a6","accent-soft":"rgba(127,176,166,.13)",line:"rgba(227,233,232,.19)",card:"#1b2222"}}};var W=e=>e===void 0?"0":typeof e=="number"?`${e}px`:e,me=["header","sidebar-left","main","sidebar-right","footer"],xe=e=>e.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),Ct=oe,ye=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),Tt={single:"minmax(0, 1fr)","with-left-sidebar":"minmax(0, 280px) minmax(0, 1fr)","with-right-sidebar":"minmax(0, 1fr) minmax(0, 280px)","both-sidebars":"minmax(0, 240px) minmax(0, 1fr) minmax(0, 240px)"};function Et(e){return e==="header"?"header":e==="main"?"main":e==="sidebar-left"||e==="sidebar-right"?"aside":"div"}function qn(e,t,n){let i=new Map;return(e??[]).map(r=>{if(r.hidden)return null;let d=t(r.kind),a=r.variant??d.variants[0]??"",f=(i.get(r.kind)??0)+1;i.set(r.kind,f);let b=r.label===void 0?"":` label="${encodeURIComponent(r.label)}"`,C=r.size?.w===void 0?"":` w="${r.size.w}"`,T=r.size?.h===void 0?"":` h="${r.size.h}"`,z=r.style===void 0?"":` style="${encodeURIComponent(JSON.stringify(r.style))}"`,_=r.pos===void 0?"":` pos="${encodeURIComponent(JSON.stringify(r.pos))}"`,B=r.grid===void 0?"":` grid="${encodeURIComponent(JSON.stringify(r.grid))}"`,O=r.bp===void 0?"":` bp="${encodeURIComponent(JSON.stringify(r.bp))}"`,L=r.bind===void 0||Object.keys(r.bind).length===0?"":` bind="${encodeURIComponent(JSON.stringify(r.bind))}"`,y=[];if(r.size?.w!==void 0&&y.push(`width:${r.size.w}px`,"margin-inline:auto"),r.size?.h!==void 0&&y.push(`height:${r.size.h}px`),r.pos?y.push(r.style?.absolutized?"position:absolute":"position:relative",`left:${r.pos.x}px`,`top:${r.pos.y}px`):r.style?.absolutized&&y.push("position:absolute","left:0px","top:0px"),r.grid&&((r.grid.c!==void 0||r.grid.span!==void 0)&&y.push(`grid-column:${r.grid.c??"auto"} / span ${r.grid.span??12}`),(r.grid.r!==void 0||r.grid.rspan!==void 0)&&y.push(`grid-row:${r.grid.r??"auto"} / span ${r.grid.rspan??1}`)),r.style?.align&&y.push(`text-align:${r.style.align}`),r.style?.valign&&y.push(`align-self:${r.style.valign}`),r.style?.width!==void 0?y.push(`max-width:${r.style.width}px`,"margin-inline:auto"):r.style?.stretch&&y.push("max-width:100%","margin-inline:auto"),r.style?.padSides){let s=r.style.padSides;y.push(`padding:${W(s.t)} ${W(s.r)} ${W(s.b)} ${W(s.l)}`)}else r.style?.pad!==void 0&&y.push(`padding:${W(r.style.pad)}`);if(r.style?.dock==="left"&&(r.style.width!==void 0||r.style.stretch)?y.push("margin-left:0","margin-right:auto"):r.style?.dock==="right"&&(r.style.width!==void 0||r.style.stretch)?y.push("margin-left:auto","margin-right:0"):r.style?.dock==="center"&&(r.style.width!==void 0||r.style.stretch)&&y.push("margin-inline:auto"),r.style?.fontSize!==void 0&&y.push(`font-size:${r.style.fontSize}px`),r.style?.fontWeight!==void 0&&y.push(`font-weight:${r.style.fontWeight}`),r.style?.textColor&&y.push(`color:${r.style.textColor}`),r.style?.bg&&y.push(`background:${r.style.bg}`),r.style?.fontFamily&&y.push(`font-family:${r.style.fontFamily}`),r.style?.opacity!==void 0&&y.push(`opacity:${r.style.opacity/100}`),r.style?.z!==void 0&&y.push(`z-index:${r.style.z}`),r.style?.lineHeight!==void 0&&y.push(`line-height:${r.style.lineHeight}`),r.style?.letterSpacing!==void 0&&y.push(`letter-spacing:${r.style.letterSpacing}px`),r.style?.textTransform&&y.push(`text-transform:${r.style.textTransform}`),r.style?.radiusCorners){let s=r.style.radiusCorners;y.push(`border-radius:${s.tl??0}px ${s.tr??0}px ${s.br??0}px ${s.bl??0}px`)}else r.style?.radius!==void 0&&y.push(`border-radius:${r.style.radius}px`);if(r.style?.borderSides){let s=r.style.borderSides;y.push(`border-width:${s.t??0}px ${s.r??0}px ${s.b??0}px ${s.l??0}px`),y.push(`border-style:${r.style.borderStyle??"solid"}`),y.push(`border-color:${r.style.borderColor??"currentColor"}`)}else r.style?.borderWidth&&y.push(`border:${r.style.borderWidth}px solid ${r.style.borderColor??"currentColor"}`);if(r.style?.shadow){let s=r.style.shadow;y.push(`box-shadow:${s.x??0}px ${s.y??2}px ${s.blur??8}px ${s.spread??0}px ${s.color??"rgba(0,0,0,.16)"}`)}else r.style?.shadowBlur&&y.push(`box-shadow:0 2px ${r.style.shadowBlur}px rgba(0,0,0,.16)`);if(r.style?.marginSides){let s=r.style.marginSides;y.push(`margin:${W(s.t)} ${W(s.r)} ${W(s.b)} ${W(s.l)}`)}else r.style?.margin!==void 0&&y.push(`margin-bottom:${W(r.style.margin)}`);let q=y.length?` style="${y.join(";")}"`:"",E=r.style?.fx?.entrance?` nn-fx-${r.style.fx.entrance}`:"",G=r.style?.fx?.reveal?" data-nn-reveal":"",I=d,m={...typeof I.defaults=="function"?I.defaults():I.defaults??{},...r.props??{}};if(r.bind&&n){let s={...r.props};for(let[$,p]of Object.entries(r.bind)){let A=n.find(S=>S.name===p);A&&(s[$]=A.records.map(S=>{let F={};for(let[ie,pe]of Object.entries(S))F[ie]=String(pe??"");return F}))}m=s}let x=d.render(m,a),u=r.style?.ts?xe(String(r.style.ts)):null,l=q||u||E||G?x.replace(/(<(?:section|div|header|footer|nav|article|main|figure|aside|blockquote|p|h[1-6]|dl|ul|ol)\b)([^>]*)/,(s,$,p)=>{let A=p;if(u){let S=A.match(/\s*class="([^"]*)"/);S?A=A.replace(S[0],` class="${S[1]} nn-ts-${u}"`):A=` class="nn-ts-${u}"`+A}if(E){let S=A.match(/\s*class="([^"]*)"/);S?A=A.replace(S[0],` class="${S[1]}${E}"`):A=` class="${E.trim()}"`+A}return $+(q??"")+A+G}):x,w=[],v=s=>{let $=[];if(!s)return $;if(s.align&&$.push(`text-align:${s.align}`),s.valign&&$.push(`align-self:${s.valign}`),s.width!==void 0&&$.push(`max-width:${s.width}px`,"margin-inline:auto"),s.padSides){let p=s.padSides;$.push(`padding:${W(p.t)} ${W(p.r)} ${W(p.b)} ${W(p.l)}`)}else s.pad!==void 0&&$.push(`padding:${W(s.pad)}`);if(s.fontSize!==void 0&&$.push(`font-size:${s.fontSize}px`),s.fontWeight!==void 0&&$.push(`font-weight:${s.fontWeight}`),s.textColor&&$.push(`color:${s.textColor}`),s.bg&&$.push(`background:${s.bg}`),s.fontFamily&&$.push(`font-family:${s.fontFamily}`),s.borderSides){let p=s.borderSides;$.push(`border-width:${p.t??0}px ${p.r??0}px ${p.b??0}px ${p.l??0}px`),$.push(`border-style:${s.borderStyle??"solid"}`),$.push(`border-color:${s.borderColor??"currentColor"}`)}else s.borderWidth&&$.push(`border:${s.borderWidth}px solid ${s.borderColor??"currentColor"}`);if(s.radiusCorners){let p=s.radiusCorners;$.push(`border-radius:${p.tl??0}px ${p.tr??0}px ${p.br??0}px ${p.bl??0}px`)}else s.radius!==void 0&&$.push(`border-radius:${s.radius}px`);if(s.shadow){let p=s.shadow;$.push(`box-shadow:${p.x??0}px ${p.y??2}px ${p.blur??8}px ${p.spread??0}px ${p.color??"rgba(0,0,0,.16)"}`)}else s.shadowBlur&&$.push(`box-shadow:0 2px ${s.shadowBlur}px rgba(0,0,0,.16)`);if(s.lineHeight!==void 0&&$.push(`line-height:${s.lineHeight}`),s.letterSpacing!==void 0&&$.push(`letter-spacing:${s.letterSpacing}px`),s.textTransform&&$.push(`text-transform:${s.textTransform}`),s.opacity!==void 0&&$.push(`opacity:${s.opacity/100}`),s.z!==void 0&&$.push(`z-index:${s.z}`),s.marginSides){let p=s.marginSides;$.push(`margin:${W(p.t)} ${W(p.r)} ${W(p.b)} ${W(p.l)}`)}else s.margin!==void 0&&$.push(`margin-bottom:${W(s.margin)}`);return s.size?.w!==void 0&&$.push(`width:${s.size.w}px`,"margin-inline:auto"),s.size?.h!==void 0&&$.push(`height:${s.size.h}px`),s.pos&&$.push("position:relative",`left:${s.pos.x??0}px`,`top:${s.pos.y??0}px`),s.grid&&((s.grid.c!==void 0||s.grid.span!==void 0)&&$.push(`grid-column:${s.grid.c??"auto"} / span ${s.grid.span??12}`),(s.grid.r!==void 0||s.grid.rspan!==void 0)&&$.push(`grid-row:${s.grid.r??"auto"} / span ${s.grid.rspan??1}`)),$},g=(s,$)=>{let p=v(s);return p.length?`@media (max-width:${$}px){#${r.kind}-${f}{${p.join(";")}}}`:""};r.bp?.tablet&&w.push(g(r.bp.tablet,768)),r.bp?.mobile&&w.push(g(r.bp.mobile,390));let N=w.length?`<style>${w.join("")}</style>`:"";return`<!--nn-section:${r.kind}:${a}:id="${r.kind}-${f}"${b}${C}${T}${z}${_}${B}${O}${L}-->
${N}${l}
<!--/nn-section-->`}).filter(r=>r!==null).join(`
`)}function Rt(e,t){let n=e.theme??"beauty",i=Ct[n]??Ct.beauty,r=u=>Object.entries(u).map(([l,w])=>`--${l}:${w}`).join(";"),d=e.palette?Object.entries(e.palette).filter(([u,l])=>u in i.light&&l!==i.light[u]).map(([u,l])=>`--${u}:${l}`):[],a=e.design,f=a?.swatches?.length?a.swatches.map(u=>`--sw-${xe(u.name)}:${u.color}`).join(";"):"",b=Object.values(e.slots).flat(),C=new Set(b.map(u=>u.style?.fx?.entrance).filter(u=>!!u)),T=b.some(u=>u.style?.fx?.reveal),z={rise:"@keyframes nn-rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}",fade:"@keyframes nn-fade{from{opacity:0}to{opacity:1}}",zoom:"@keyframes nn-zoom{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}"},_=[...C].map(u=>`[class*=nn-fx-${u}]{animation:nn-${u} .7s ease-out both}`).join(""),B=C.size||T?`<style data-nn-fx>@media (prefers-reduced-motion: no-preference){${[...C].map(u=>z[u]??"").join("")}${_}}${T?"[data-nn-reveal]{will-change:opacity,transform}":""}</style>`:"",O=T?'<script data-nn-fx>(function(){var els=[].slice.call(document.querySelectorAll("[data-nn-reveal]"));if(!els.length)return;if(!("IntersectionObserver" in window))return;var hidden="nn-reveal-hidden";var css=document.createElement("style");css.textContent="."+hidden+"{opacity:0;transform:translateY(24px)}."+hidden+"[class*=nn-fx-]{animation:none}";document.head.appendChild(css);els.forEach(function(el){el.classList.add(hidden)});var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.remove(hidden);io.unobserve(en.target)}})},{threshold:.18});els.forEach(function(el){io.observe(el)})})();<\/script>':"",L=a?.textStyles?.length?"<style data-nn-ts>"+a.textStyles.map(u=>{let l=[];return u.fontFamily&&l.push(`font-family:${u.fontFamily}`),u.fontSize!==void 0&&l.push(`font-size:${u.fontSize}px`),u.fontWeight!==void 0&&l.push(`font-weight:${u.fontWeight}`),u.textColor&&l.push(`color:${u.textColor}`),u.lineHeight!==void 0&&l.push(`line-height:${u.lineHeight}`),l.length?`.nn-ts-${xe(u.name)}{${l.join(";")}}`:""}).filter(Boolean).join("")+"</style>":"",y=Object.entries(Q).map(([u,l],w)=>`@media (max-width:${l}px){.nn-page{--nn-pad:${18-w*2}px}}`).join(`
`),q=Tt[e.layout]??Tt.single,E=u=>{let l=qn(e.slots[u],t,e.collections);return l?`<!--nn-slot:${u}-->
<${Et(u)} class="nn-slot" data-slot="${u}">
${l}
</${Et(u)}>
<!--/nn-slot:${u}-->`:""},G=u=>(e.slots[u]?.length??0)>0,I=E("header"),j=[];G("sidebar-left")&&j.push(E("sidebar-left")),j.push(E("main")),G("sidebar-right")&&j.push(E("sidebar-right"));let m=e.layout==="single"?j.join(`
`):`<div class="nn-shell">
${j.join(`
`)}
</div>`,x=E("footer");return`<!DOCTYPE html>
<html lang="en" data-theme-domain="${ye(n)}" data-layout="${e.layout}"${a&&(a.textStyles?.length||a.swatches?.length)?` data-design="${encodeURIComponent(JSON.stringify(a))}"`:""}${e.collections?.length?` data-collections="${encodeURIComponent(JSON.stringify(e.collections))}"`:""}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${ye(e.title)}</title>
${e.custom?.head?`<!--nn-head-->
${e.custom.head}
<!--/nn-head-->`:""}
${e.description?`<meta name="description" content="${ye(e.description)}">
`:""}<meta name="theme-color" content="${i.light.paper}">
<style>
@layer nn-page {
  :root {
    color-scheme: light;
    ${r(i.light)}${d.length?";"+d.join(";"):""}${f?";"+f:""}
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
  .nn-shell { display: grid; grid-template-columns: ${q}; gap: 28px; align-items: start; }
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
  ${y}
  ${B}
}
</style>
</head>
<body>
<div class="nn-page">
${I}
${m}
${x}
</div>
${L}${O}${e.custom?.body?`
<!--nn-body-->
${e.custom.body}
<!--/nn-body-->`:""}
</body>
</html>
`}var re=class extends Error{constructor(t){super(t),this.name="ParseError"}};function Fn(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function D(e,t){if(!Fn(e))throw new re(`${t}: expected an object, got ${we(e)}`);return e}function we(e){return e===null?"null":Array.isArray(e)?"an array":typeof e}function P(e,t,n={}){if(typeof e!="string")throw new re(`${t}: expected a string, got ${we(e)}`);if(n.max!==void 0&&e.length>n.max)throw new re(`${t}: longer than ${n.max} characters`);if(n.pattern!==void 0&&!n.pattern.test(e))throw new re(`${t}: malformed`);return e}function se(e,t){if(!Array.isArray(e))throw new re(`${t}: expected an array, got ${we(e)}`);return e}function ke(e,t,n={}){return P(e[t],t,n)}function ve(e,t,n={}){return e[t]===void 0?void 0:P(e[t],t,n)}var At=["single","with-left-sidebar","with-right-sidebar","both-sidebars"],de=(e,t,n)=>{if(typeof e=="number"){if(!Number.isFinite(e)||e<0||e>n)throw new TypeError(`${t}: expected 0-${n}`);return e}let i=P(e,t,{max:24});if(!/^-?\d*\.?\d+(px|%|rem|em|vw|vh)$/.test(i))throw new TypeError(`${t}: expected a number or a CSS length (px/%/rem/em/vw/vh)`);return i},ae=(e,t,n,i=["t","r","b","l"])=>{let r=D(e,t),d={};for(let a of i)r[a]!==void 0&&(d[a]=de(r[a],`${t}.${a}`,n));return d},Mn=/^(#[0-9a-fA-F]{3,8}|var\(--[a-z0-9-]+\)|[a-z][a-z0-9 ,().%\/#-]*)$/i,$e=(e,t)=>{let n=P(e,t,{max:200});if(!Mn.test(n))throw new TypeError(`${t}: expected a color, a var, or a gradient`);return n},le=(e,t,n)=>{let i=P(e,t,{max:12});if(!n.includes(i))throw new TypeError(`${t}: expected ${n.join("|")}`);return i},It=(e,t)=>{let n=D(e,t),i={},r=(d,a,f)=>{let b=n[d];if(b!==void 0){if(typeof b!="number"||!Number.isFinite(b)||b<a||b>f)throw new TypeError(`${t}.${d}: expected ${a}-${f}`);i[d]=b}};return r("x",-200,200),r("y",-200,200),r("blur",0,300),r("spread",-100,200),n.color!==void 0&&(i.color=$e(n.color,`${t}.color`)),i};function Vn(e){let t=D(e,"slots");for(let i of Object.keys(t))if(!me.some(r=>r===i))throw new TypeError(`slots.${i}: unknown slot id (expected one of ${me.join(" | ")})`);let n={};for(let i of me){let r=t[i];r!==void 0&&(n[i]=se(r,`slots.${i}`).map((d,a)=>{let f=D(d,`slots.${i}[${a}]`),b=P(f.kind,`slots.${i}[${a}].kind`,{max:60}),C=f.variant===void 0?void 0:P(f.variant,`slots.${i}[${a}].variant`,{max:40}),T=D(f.props,`slots.${i}[${a}].props`),z={kind:b,props:T};C!==void 0&&(z.variant=C);let _=f.id===void 0?void 0:P(f.id,`slots.${i}[${a}].id`,{max:60});_!==void 0&&(z.id=_);let B=f.label===void 0?void 0:P(f.label,`slots.${i}[${a}].label`,{max:200});B!==void 0&&(z.label=B);let O=f.hidden;if(O!==void 0){if(O!==!0)throw new TypeError(`slots.${i}[${a}].hidden: expected true when present`);z.hidden=!0}let L=f.locked;if(L!==void 0){if(L!==!0)throw new TypeError(`slots.${i}[${a}].locked: expected true when present`);z.locked=!0}let y=f.size;if(y!==void 0){let m=D(y,`slots.${i}[${a}].size`),x={};for(let u of["w","h"]){let l=m[u];if(l!==void 0){if(typeof l!="number"||!Number.isFinite(l)||l<120||l>5e3)throw new TypeError(`slots.${i}[${a}].size.${u}: expected 120-5000`);x[u]=l}}Object.keys(x).length&&(z.size=x)}let q=f.pos;if(q!==void 0){let m=D(q,`slots.${i}[${a}].pos`),x=m.x,u=m.y,l=w=>typeof w=="number"&&Number.isFinite(w)&&Math.abs(w)<=4e3;if(!l(x)||!l(u))throw new TypeError(`slots.${i}[${a}].pos: expected x/y within \xB14000`);z.pos={x,y:u}}let E=f.grid;if(E!==void 0){let m=D(E,`slots.${i}[${a}].grid`),x={},u=(l,w,v,g)=>{if(l!==void 0){if(typeof l!="number"||!Number.isInteger(l)||l<w||l>v)throw new TypeError(`slots.${i}[${a}].grid.${g}: expected ${w}-${v}`);x[g]=l}};u(m.c,1,12,"c"),u(m.span,1,12,"span"),u(m.r,1,200,"r"),u(m.rspan,1,200,"rspan"),Object.keys(x).length&&(z.grid=x)}let G=f.style;if(G!==void 0){let m=D(G,`slots.${i}[${a}].style`),x={},u=["left","center","right"];if(m.align!==void 0){let g=P(m.align,`slots.${i}[${a}].style.align`,{max:6});if(!u.includes(g))throw new TypeError(`slots.${i}[${a}].style.align: expected left|center|right`);x.align=g}if(m.ts!==void 0&&(x.ts=P(m.ts,`slots.${i}[${a}].style.ts`,{max:60})),m.dock!==void 0){let g=P(m.dock,`slots.${i}[${a}].style.dock`,{max:6});if(!["left","center","right"].includes(g))throw new TypeError(`slots.${i}[${a}].style.dock: expected left|center|right`);x.dock=g}if(m.stretch!==void 0){if(m.stretch!==!0)throw new TypeError(`slots.${i}[${a}].style.stretch: expected true when present`);x.stretch=!0}if(m.absolutized!==void 0){if(m.absolutized!==!0)throw new TypeError(`slots.${i}[${a}].style.absolutized: expected true when present`);x.absolutized=!0}if(m.fx!==void 0){let g=D(m.fx,`slots.${i}[${a}].style.fx`),N={};if(g.entrance!==void 0){let s=P(g.entrance,`slots.${i}[${a}].style.fx.entrance`,{max:6});if(!["rise","fade","zoom"].includes(s))throw new TypeError(`slots.${i}[${a}].style.fx.entrance: expected rise|fade|zoom`);N.entrance=s}if(g.reveal!==void 0){if(g.reveal!==!0)throw new TypeError(`slots.${i}[${a}].style.fx.reveal: expected true when present`);N.reveal=!0}Object.keys(N).length&&(x.fx=N)}if(m.padSides!==void 0){let g=ae(m.padSides,`slots.${i}[${a}].style.padSides`,400);Object.keys(g).length&&(x.padSides=g)}for(let[g,N]of[["width",2e3],["fontSize",200],["fontWeight",900]]){let s=m[g];if(s!==void 0){if(typeof s!="number"||!Number.isFinite(s)||s<=0||s>N)throw new TypeError(`slots.${i}[${a}].style.${g}: expected a sane positive number`);x[g]=s}}m.pad!==void 0&&(x.pad=de(m.pad,`slots.${i}[${a}].style.pad`,400)),m.valign!==void 0&&(x.valign=le(m.valign,`slots.${i}[${a}].style.valign`,["top","center","bottom"]));for(let g of["textColor","bg","borderColor"]){let N=m[g];N!==void 0&&(x[g]=$e(N,`slots.${i}[${a}].style.${g}`))}let l=m.z;if(l!==void 0){if(typeof l!="number"||!Number.isInteger(l)||l<0||l>999)throw new TypeError(`slots.${i}[${a}].style.z: expected an integer 0-999`);x.z=l}if(m.margin!==void 0&&(x.margin=de(m.margin,`slots.${i}[${a}].style.margin`,400)),m.marginSides!==void 0){let g=ae(m.marginSides,`slots.${i}[${a}].style.marginSides`,400);Object.keys(g).length&&(x.marginSides=g)}for(let[g,N]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let s=m[g];if(s!==void 0){if(typeof s!="number"||!Number.isFinite(s)||s<0||s>N)throw new TypeError(`slots.${i}[${a}].style.${g}: expected a sane number`);x[g]=s}}if(m.borderSides!==void 0){let g=ae(m.borderSides,`slots.${i}[${a}].style.borderSides`,40);Object.keys(g).length&&(x.borderSides=g)}if(m.borderStyle!==void 0&&(x.borderStyle=le(m.borderStyle,`slots.${i}[${a}].style.borderStyle`,["solid","dashed","dotted","none"])),m.radiusCorners!==void 0){let g=ae(m.radiusCorners,`slots.${i}[${a}].style.radiusCorners`,200,["tl","tr","br","bl"]);Object.keys(g).length&&(x.radiusCorners=g)}if(m.shadow!==void 0){let g=It(m.shadow,`slots.${i}[${a}].style.shadow`);Object.keys(g).length&&(x.shadow=g)}if(m.lineHeight!==void 0){let g=m.lineHeight;if(typeof g!="number"||!Number.isFinite(g)||g<=0||g>4)throw new TypeError(`slots.${i}[${a}].style.lineHeight: expected 0-4`);x.lineHeight=g}if(m.letterSpacing!==void 0){let g=m.letterSpacing;if(typeof g!="number"||!Number.isFinite(g)||g<-20||g>60)throw new TypeError(`slots.${i}[${a}].style.letterSpacing: expected -20 to 60`);x.letterSpacing=g}m.textTransform!==void 0&&(x.textTransform=le(m.textTransform,`slots.${i}[${a}].style.textTransform`,["none","uppercase","lowercase","capitalize"]));let w=m.opacity;if(w!==void 0){if(typeof w!="number"||!Number.isFinite(w)||w<0||w>100)throw new TypeError(`slots.${i}[${a}].style.opacity: expected 0-100`);x.opacity=w}let v=m.fontFamily;if(v!==void 0){let g=P(v,`slots.${i}[${a}].style.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(g))throw new TypeError(`slots.${i}[${a}].style.fontFamily: expected a font family list`);x.fontFamily=g}Object.keys(x).length&&(z.style=x)}let I=f.bp;if(I!==void 0){let m=D(I,`slots.${i}[${a}].bp`),x={},u=(l,w)=>{let v={},g=["left","center","right"];if(l.align!==void 0){let p=P(l.align,`${w}.align`,{max:6});if(!g.includes(p))throw new TypeError(`${w}.align: expected left|center|right`);v.align=p}for(let[p,A]of[["width",2e3],["fontSize",200],["fontWeight",900]]){let S=l[p];if(S!==void 0){if(typeof S!="number"||!Number.isFinite(S)||S<=0||S>A)throw new TypeError(`${w}.${p}: expected a sane positive number`);v[p]=S}}if(l.pad!==void 0&&(v.pad=de(l.pad,`${w}.pad`,400)),l.padSides!==void 0){let p=ae(l.padSides,`${w}.padSides`,400);Object.keys(p).length&&(v.padSides=p)}l.valign!==void 0&&(v.valign=le(l.valign,`${w}.valign`,["top","center","bottom"]));for(let p of["textColor","bg","borderColor"]){let A=l[p];A!==void 0&&(v[p]=$e(A,`${w}.${p}`))}let N=l.z;if(N!==void 0){if(typeof N!="number"||!Number.isInteger(N)||N<0||N>999)throw new TypeError(`${w}.z: expected an integer 0-999`);v.z=N}if(l.margin!==void 0&&(v.margin=de(l.margin,`${w}.margin`,400)),l.marginSides!==void 0){let p=ae(l.marginSides,`${w}.marginSides`,400);Object.keys(p).length&&(v.marginSides=p)}for(let[p,A]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let S=l[p];if(S!==void 0){if(typeof S!="number"||!Number.isFinite(S)||S<0||S>A)throw new TypeError(`${w}.${p}: expected a sane number`);v[p]=S}}if(l.borderSides!==void 0){let p=ae(l.borderSides,`${w}.borderSides`,40);Object.keys(p).length&&(v.borderSides=p)}if(l.borderStyle!==void 0&&(v.borderStyle=le(l.borderStyle,`${w}.borderStyle`,["solid","dashed","dotted","none"])),l.radiusCorners!==void 0){let p=ae(l.radiusCorners,`${w}.radiusCorners`,200,["tl","tr","br","bl"]);Object.keys(p).length&&(v.radiusCorners=p)}if(l.shadow!==void 0){let p=It(l.shadow,`${w}.shadow`);Object.keys(p).length&&(v.shadow=p)}if(l.lineHeight!==void 0){let p=l.lineHeight;if(typeof p!="number"||!Number.isFinite(p)||p<=0||p>4)throw new TypeError(`${w}.lineHeight: expected 0-4`);v.lineHeight=p}if(l.letterSpacing!==void 0){let p=l.letterSpacing;if(typeof p!="number"||!Number.isFinite(p)||p<-20||p>60)throw new TypeError(`${w}.letterSpacing: expected -20 to 60`);v.letterSpacing=p}l.textTransform!==void 0&&(v.textTransform=le(l.textTransform,`${w}.textTransform`,["none","uppercase","lowercase","capitalize"]));let s=l.opacity;if(s!==void 0){if(typeof s!="number"||!Number.isFinite(s)||s<0||s>100)throw new TypeError(`${w}.opacity: expected 0-100`);v.opacity=s}let $=l.fontFamily;if($!==void 0){let p=P($,`${w}.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(p))throw new TypeError(`${w}.fontFamily: expected a font family list`);v.fontFamily=p}return Object.keys(v).length?v:{}};for(let l of["tablet","mobile"]){let w=m[l];if(w===void 0)continue;let v=D(w,`slots.${i}[${a}].bp.${l}`),g=u(v,`slots.${i}[${a}].bp.${l}`),N=v.size;if(N!==void 0){let p=D(N,`slots.${i}[${a}].bp.${l}.size`),A={};for(let S of["w","h"]){let F=p[S];if(F!==void 0){if(typeof F!="number"||!Number.isFinite(F)||F<120||F>5e3)throw new TypeError(`slots.${i}[${a}].bp.${l}.size.${S}: expected 120-5000`);A[S]=F}}Object.keys(A).length&&(g.size=A)}let s=v.pos;if(s!==void 0){let p=D(s,`slots.${i}[${a}].bp.${l}.pos`),A=p.x,S=p.y,F=ie=>typeof ie=="number"&&Number.isFinite(ie)&&Math.abs(ie)<=4e3;if(!F(A)||!F(S))throw new TypeError(`slots.${i}[${a}].bp.${l}.pos: expected x/y within \xB14000`);g.pos={x:A,y:S}}let $=v.grid;if($!==void 0){let p=D($,`slots.${i}[${a}].bp.${l}.grid`),A={},S=(F,ie,pe,ze)=>{if(F!==void 0){if(typeof F!="number"||!Number.isInteger(F)||F<ie||F>pe)throw new TypeError(`slots.${i}[${a}].bp.${l}.grid.${ze}: expected ${ie}-${pe}`);A[ze]=F}};S(p.c,1,12,"c"),S(p.span,1,12,"span"),S(p.r,1,200,"r"),S(p.rspan,1,200,"rspan"),Object.keys(A).length&&(g.grid=A)}Object.keys(g).length&&(x[l]=g)}Object.keys(x).length&&(z.bp=x)}let j=f.bind;if(j!==void 0){let m=D(j,`slots.${i}[${a}].bind`),x={};for(let[u,l]of Object.entries(m))x[P(u,`slots.${i}[${a}].bind key`,{max:60})]=P(l,`slots.${i}[${a}].bind.${u}`,{max:60});Object.keys(x).length&&(z.bind=x)}return z}))}return n}function Ot(e){try{let t=D(e,"page"),n=ke(t,"title",{max:200}),i=ve(t,"theme",{max:40});if(i!==void 0&&!Object.keys(oe).includes(i))throw new TypeError(`theme: "${i}" is not a known world`);let r=ke(t,"layout",{max:20}),d=At.find(O=>O===r);if(!d)throw new TypeError(`layout: "${r}" is not a known layout (expected one of ${At.join(" | ")})`);let a=ve(t,"description",{max:400}),f;if(t.palette!==void 0&&t.palette!==null){let O=D(t.palette,"palette");f={};for(let[L,y]of Object.entries(O)){if(typeof y!="string")throw new TypeError(`palette.${L}: expected a string, got ${typeof y}`);f[L]=y}}let b,C=t.collections;if(C!=null){let O=se(C,"collections"),L=new Set,y=O.map((q,E)=>{let G=D(q,`collections[${E}]`),I=P(G.name,`collections[${E}].name`,{max:60}),j=I.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(!j)throw new TypeError(`collections[${E}].name: expected a name with letters or digits`);if(L.has(j))throw new TypeError(`collections[${E}].name: "${I}" collides with another collection`);L.add(j);let m=se(G.fields??[],`collections[${E}].fields`).map((u,l)=>P(u,`collections[${E}].fields[${l}]`,{max:30}));if(m.length===0||m.length>12)throw new TypeError(`collections[${E}].fields: expected 1-12 fields`);let x=se(G.records??[],`collections[${E}].records`).slice(0,200).map((u,l)=>{let w=D(u,`collections[${E}].records[${l}]`),v={};for(let g of m){let N=w[g];v[g]=N===void 0?"":P(N,`collections[${E}].records[${l}].${g}`,{max:2e3})}return v});return{name:I,fields:m,records:x}});y.length&&(b=y)}let T,z=t.custom;if(z!=null){let O=D(z,"custom"),L={};for(let y of["head","body"]){let q=O[y];if(q!==void 0){let E=P(q,`custom.${y}`,{max:65536});E.trim()&&(L[y]=E)}}Object.keys(L).length&&(T=L)}let _,B=t.design;if(B!=null){let O=D(B,"design"),L={},y=new Set,q=E=>E.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(O.textStyles!==void 0){let E=se(O.textStyles,"design.textStyles");L.textStyles=E.map((G,I)=>{let j=D(G,`design.textStyles[${I}]`),m=P(j.name,`design.textStyles[${I}].name`,{max:60}),x=q(m);if(!x)throw new TypeError(`design.textStyles[${I}].name: expected a name with letters or digits`);if(y.has("ts:"+x))throw new TypeError(`design.textStyles[${I}].name: "${m}" collides with another token`);y.add("ts:"+x);let u={name:m};if(j.fontFamily!==void 0){let l=P(j.fontFamily,`design.textStyles[${I}].fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(l))throw new TypeError(`design.textStyles[${I}].fontFamily: expected a font family list`);u.fontFamily=l}for(let[l,w]of[["fontSize",200],["fontWeight",900]]){let v=j[l];if(v!==void 0){if(typeof v!="number"||!Number.isFinite(v)||v<=0||v>w)throw new TypeError(`design.textStyles[${I}].${l}: expected a sane positive number`);u[l]=v}}if(j.lineHeight!==void 0){let l=j.lineHeight;if(typeof l!="number"||!Number.isFinite(l)||l<.5||l>4)throw new TypeError(`design.textStyles[${I}].lineHeight: expected 0.5-4`);u.lineHeight=l}if(j.textColor!==void 0){let l=P(j.textColor,`design.textStyles[${I}].textColor`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$|^var\(--[a-z0-9-]+\)$/.test(l))throw new TypeError(`design.textStyles[${I}].textColor: expected a color, a role var, or a swatch var`);u.textColor=l}return u})}if(O.swatches!==void 0){let E=se(O.swatches,"design.swatches");L.swatches=E.map((G,I)=>{let j=D(G,`design.swatches[${I}]`),m=P(j.name,`design.swatches[${I}].name`,{max:60}),x=q(m);if(!x)throw new TypeError(`design.swatches[${I}].name: expected a name with letters or digits`);if(y.has("sw:"+x))throw new TypeError(`design.swatches[${I}].name: "${m}" collides with another token`);y.add("sw:"+x);let u=P(j.color,`design.swatches[${I}].color`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(u))throw new TypeError(`design.swatches[${I}].color: expected a literal color`);return{name:m,color:u}})}Object.keys(L).length&&(_=L)}return{title:n,theme:i,layout:d,slots:Vn(t.slots),...a!==void 0?{description:a}:{},...f!==void 0?{palette:f}:{},..._!==void 0?{design:_}:{},...T!==void 0?{custom:T}:{},...b!==void 0?{collections:b}:{}}}catch(t){throw t instanceof re?new TypeError(t.message):t}}var ne=(e,t)=>({law:e,message:t});function _n(e){let t=[],n=e.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]??"";if(!n)return t;let i=n.match(/<header[\s>]/i);if(!i)return t;let r=n.slice(0,i.index??0);r=r.replace(/<style[^>]*>[\s\S]*?<\/style>/gi,"").replace(/<!--[\s\S]*?-->/g,""),r=r.replace(/<a class="skip-link"[\s\S]*?<\/a>/i,"");let d=r.replace(/<[^>]+>/g,"").trim();d.length>0&&t.push(ne("header",`visible content precedes the header in the body: ${d.slice(0,60)}`));let a=n.slice(i.index??0).match(/<header[^>]*>/i)?.[0]??"";return/\sstyle="[^"]*(max-)?width\s*:/i.test(a)&&t.push(ne("header","the header carries an inline width constraint \u2014 its width is grammar, not style")),t}function Un(e){let t=[],n=e.replace(/<script[\s\S]*?<\/script>/gi,"");return/<h1[\s>]/i.test(n)||t.push(ne("document-king","no h1 in the static markup \u2014 the name of the page is injected by script")),/<a\s[^>]*href="#[^"]+"/i.test(n)||t.push(ne("document-king","no in-page link in the static markup \u2014 navigation depends on script")),(n.match(/<p[\s>]/gi)??[]).length===0&&t.push(ne("document-king","no prose in the static markup \u2014 the meaning is borrowed from script")),t}function Gn(e){let t=(e.match(/<h1[\s>]/gi)??[]).length;return t===1?[]:[ne("single-h1",`a page announces itself once; found ${t}`)]}function Jn(e,t){let n=[],r=(t??[...e.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(a=>a[1]??"").join(`
`)).replace(/@layer\s+[a-z0-9-]+\s*\{/gi,""),d=[...e.matchAll(/data-component="([a-z0-9-]+)"/gi)].map(a=>a[1]??"");for(let a of new Set(d)){let f=new RegExp(`<[^>]*data-component="${a}"[^>]*>`,"i"),b=e.match(f)?.[0]??"",C=b.match(/\bid="([^"]+)"/i)?.[1]??"",T=(b.match(/\bclass="([^"]+)"/i)?.[1]??"").split(/\s+/).filter(Boolean);if(!/container-type\s*:\s*inline-size/.test(r)){n.push(ne("container",`component "${a}" has no container-type: inline-size anywhere in the stylesheet`));continue}[...r.matchAll(/([^{}]+)\{[^}]*container-type[^}]*\}/g)].some(B=>{let O=B[1]??"";return O.includes(`data-component="${a}"`)||C&&O.includes(`#${C}`)||T.some(L=>O.includes(`.${L}`))})||n.push(ne("container",`component "${a}" is not covered by a container-type rule`))}return n}var Yn=["https://wa.me/","https://www.instagram.com/","https://instagram.com/"];function Kn(e){let t=[];for(let n of e.matchAll(/\b(?:src|href)="(https?:\/\/[^"]+)"/gi)){let i=n[1]??"",r=Math.max(e.lastIndexOf("<a ",n.index??0),e.lastIndexOf("<a	",n.index??0)),d=e.indexOf(">",n.index??0);r!==-1&&d!==-1&&e.slice(r,d).startsWith("<a ")||Yn.some(f=>i.startsWith(f))||t.push(ne("offline",`external subresource: ${i.slice(0,80)}`))}return t}function Qn(e,t,n){try{let i=t(e);return n(e,i)===e?[]:[ne("byte","apply(extract(html)) drifted from html \u2014 the incision is not surgical")]}catch(i){return[ne("byte",`the round trip threw: ${String(i).slice(0,90)}`)]}}var Se={header:{statute:{id:"header",name:"The Header Stands Full Width",statement:"The header, if present, stands at the top of the body and takes the full width of the screen; its height is free, its width is grammar.",severity:"reject"},validate:e=>_n(e),checks:2},"document-king":{statute:{id:"document-king",name:"The Document Stays King",statement:"No script is ever required for a page to render its meaning; the static markup carries the name, the voice, the way in.",severity:"reject"},validate:e=>Un(e),checks:3},byte:{statute:{id:"byte",name:"The Byte Law",statement:"An edit that changes nothing writes nothing, and every edit proves its own incision: apply(extract(html)) is html, byte for byte.",severity:"reject"},validate:(e,t)=>Qn(e,t.byte.extract,t.byte.apply),checks:1,when:e=>!!e.byte},"single-h1":{statute:{id:"single-h1",name:"One Announcement",statement:"A page announces itself exactly once \u2014 one h1, no more, no fewer.",severity:"reject"},validate:e=>Gn(e),checks:1},container:{statute:{id:"container",name:"Every Component Is a Container",statement:"Every declared component declares container-type: inline-size \u2014 the pot before the weather.",severity:"reject"},validate:(e,t)=>Jn(e,t.css),checks:1},offline:{statute:{id:"offline",name:"The Offline Law",statement:"No external subresources; a page's meaning survives an airplane. WhatsApp and Instagram profile links are channels, not subresources.",severity:"reject"},validate:e=>Kn(e),checks:2},"laws-over-taste":{statute:{id:"laws-over-taste",name:"Laws Override Taste",statement:"The laws reject; taste merely colors. Everything not forbidden is allowed, and the forbidden is small, argued, and tested.",severity:"reject"},validate:()=>[],checks:0}},Xn=Object.values(Se).map(e=>e.statute),ea=Object.values(Se).map(e=>({id:e.statute.id,name:e.statute.name,statement:e.statute.statement}));function Pt(e,t={}){let n=[],i=0;for(let r of Xn){let d=Se[r.id];d.when&&!d.when(t)||(i+=d.checks,n.push(...d.validate(e,t)))}return{ok:n.length===0,violations:n,checks:i}}function Lt(e){let t;try{t=Ot(e)}catch(r){if(r instanceof TypeError)return{ok:!1,error:r.message};throw r}let n=Rt(t,zt),i=Pt(n);return{ok:i.ok,html:n,violations:i.violations,checks:i.checks}}var ga=Object.fromEntries(Object.entries(oe).map(([e,t])=>[e,t.label]));window.StudioEngine={composeHandler:Lt};})();
