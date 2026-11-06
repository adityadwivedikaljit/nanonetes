(()=>{var k=class extends Error{};var V=e=>e.replaceAll("&#x27;","'").replaceAll("&#39;","'").replaceAll("&quot;",'"').replaceAll("&amp;","&"),A=e=>e.replaceAll("&","&amp;").replaceAll("'","&#x27;").replaceAll('"',"&quot;");function H(e,n,r){throw new k(`component "${e}" drifted in ${n}: ${r}`)}function Y(e,n,r,t){let i=e.match(new RegExp(n.source,n.flags.replace("g","")));return i||H(r,t,"region not found"),i[0]}var ce=["site","stack"],le=/<header class="site[^"]*">[\s\S]*?<\/header>/,We=/<span class="brand-mark">([^<]*)<\/span>/,Be=/<span><strong>([\s\S]*?)<\/strong><br>/,Me=/<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">([^<]*)<\/small>/,_e=/<a class="brand" href="([^"]*)">/,qe=/<nav class="site-nav" aria-label="([^"]*)">/,Ue=/<a href="([^"]*)">([^<]*)<\/a>/g;function de(e,n){return Y(e,le,"navbar",n)}function Ge(e,n){let r=le.test(e)&&e.match(/^<header/)?.index===0?e:de(e,n),t=(p,C)=>{let y=r.match(p);return(!y||y[1]===void 0)&&H("navbar",n,`field "${C}" not found`),y[1]},i=r.match(qe);i||H("navbar",n,'field "nav" not found');let s=i.index+i[0].length,o=r.indexOf("</nav>",s);o<0&&H("navbar",n,'field "nav" not closed');let d=[...r.slice(s,o).matchAll(Ue)].map(p=>({href:V(p[1]),label:V(p[2])}));return d.length||H("navbar",n,"nav has no links"),{brandHref:V(t(_e,"brand href")),mark:V(t(We,"mark")),name:V(t(Be,"name")),craftUpper:V(t(Me,"craft")),navLabel:V(i[1]),links:d}}function Je(e){let n=e.links.map(r=>`<a href="${A(r.href)}">${A(r.label)}</a>`).join("");return`<header class="site">
  <a class="brand" href="${A(e.brandHref)}"><span class="brand-mark">${A(e.mark)}</span>
    <span><strong>${A(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${A(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${A(e.navLabel)}">
    ${n}
  </nav>
</header>`}function Ye(e){let n=e.links.map(t=>`<a href="${A(t.href)}">${A(t.label)}</a>`).join("");return`<header class="site stack">
  <style>header.site.stack{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}header.site.stack .site-nav{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}</style>
  <a class="brand" href="${A(e.brandHref)}"><span class="brand-mark">${A(e.mark)}</span>
    <span><strong>${A(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${A(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${A(e.navLabel)}">
    ${n}
  </nav>
</header>`}function se(e,n="site"){return n==="site"?Je(e):n==="stack"?Ye(e):H("navbar","(render)",`unknown variant "${n}" (known: ${ce.join(", ")})`)}var pe={kind:"navbar",variants:ce,tokens:["--soft"],extract:Ge,render:se,apply(e,n,r,t="site"){let i=de(e,r),s=se(n,t);return i===s?e:e.replace(i,()=>s)}};var Ke=(e,n)=>`<style>[data-component="${e}"]{container-type:inline-size;display:block}</style>
<div data-component="${e}">
${n}
</div>`,K=(e,n,r,t,i,s,o)=>({kind:e,name:n,category:r,variants:t,propSpecs:i,defaults:s,render:(d,p)=>Ke(e,o.render(d,p)),extract:(d,p)=>o.extract(d,p??"catalog")});var Ze=`<style>
[data-component="navbar"]{border-bottom:1px solid var(--line,rgba(0,0,0,.15));padding:14px 20px;display:flex;align-items:baseline;gap:14px}
[data-component="navbar"] .brand{text-decoration:none;font-family:var(--display,Georgia,serif);font-size:1.05rem}
[data-component="navbar"] .brand strong{font-weight:650}
[data-component="navbar"] nav{margin-inline-start:auto;display:flex;gap:10px}
[data-component="navbar"] nav a{text-decoration:none;font-family:var(--label,system-ui,sans-serif);font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;color:var(--soft,rgba(0,0,0,.6))}
[data-component="navbar"] nav a:hover{color:var(--accent,currentColor)}
</style>`,fe=(()=>{let e=K("navbar","Navigation","Headers",["site","stack"],[{name:"name",tier:"recommended",type:"text",label:"Business name",description:"The business name the header opens every page with."},{name:"links",tier:"recommended",type:"list",label:"Nav items",item:{name:"link",tier:"recommended",type:"text",label:"Link",description:"One menu entry \u2014 the label shown in the nav and the anchor it opens."},description:"The menu across the top, in order \u2014 each entry's label and the section it scrolls to."},{name:"craftUpper",tier:"advanced",type:"text",label:"Craft line (small caps)",description:"The small-caps craft line beside the name \u2014 the trade, in capitals."}],()=>({brandHref:"#top",mark:"YM",name:"Your Business Name",craftUpper:"YOUR CRAFT LINE",navLabel:"Site",links:[{label:"Story",href:"#story"}]}),pe),n=e.render;return e.render=(r,t)=>Ze+n(r,t),e})();var J=["atelier","centered","split","editorial","ledger"],Qe={atelier:"section.hero.atelier{display:flex;flex-direction:column;gap:30px;max-width:760px}",centered:"section.hero.centered{display:flex;flex-direction:column;align-items:center;text-align:center}",split:"section.hero.split{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}",editorial:"section.hero.editorial{display:grid;gap:34px}",ledger:"section.hero.ledger{display:grid;gap:26px;border-left:3px solid var(--accent);padding-left:26px}"},Xe=/<section class="hero[^"]*">[\s\S]*?<\/section>/,et=/<p class="kicker">([\s\S]*?)<\/p>/,tt=/<h1>([\s\S]*?)<\/h1>/,nt=/<p class="lede">([\s\S]*?)<\/p>/,rt=/<div class="facts mono">\s*<span>([\s\S]*?)<\/span>/,ot=/<a class="(btn[^"]*)" href="([^"]*)">([^<]*)<\/a>/g;function me(e,n){return Y(e,Xe,"hero",n)}function ge(e,n){let r=/<section class="hero/.test(e)&&/^<section class="hero/.test(e.trim())?e:me(e,n),t=r.match(/<section class="(hero[^"]*)"/)?.[1];t||H("hero",n,"section class not found");let i=t.split(/\s+/);(i[0]!=="hero"||i.length!==2)&&H("hero",n,`class "${t}" is not "hero <variant>"`);let s=J.find(p=>p===i[1]);s||H("hero",n,`unknown variant "${i[1]}"`);let o=(p,C)=>{let y=r.match(p);return(!y||y[1]===void 0)&&H("hero",n,`field "${C}" not found`),y[1]},d=[...r.matchAll(ot)].map(p=>({cls:V(p[1]),href:p[2],label:V(p[3])}));return d.length||H("hero",n,"no actions found"),{variant:s,veil:r.includes('class="hero-veil"'),kicker:V(o(et,"kicker")),headline:V(o(tt,"headline")),lede:V(o(nt,"lede")),credentials:V(o(rt,"credentials")),actions:d}}function he(e){let n=e.actions.map(t=>`      <a class="${A(t.cls)}" href="${t.href}">${A(t.label)}</a>`).join(`
`),r=e.veil?`      <div class="hero-veil" aria-hidden="true"></div>
`:"";return`<section class="hero ${e.variant}">
`+r+`    <p class="kicker">${A(e.kicker)}</p>
    <h1>${A(e.headline)}</h1>
    <p class="lede">${A(e.lede)}</p>
    <div class="facts mono">
      <span>${A(e.credentials)}</span>
    </div>
    <div class="actions">
${n}
    </div>
  </section>`}function ue(e){let n=`<style>${Qe[e.variant]}</style>`;return he(e).replace(`<section class="hero ${e.variant}">
`,`<section class="hero ${e.variant}">
      ${n}
`)}function it(e,n){return ge(e,n).variant}function at(e,n,r,t){let i=t??n.variant;J.includes(i)||H("hero",r,`unknown variant "${i}" (known: ${J.join(", ")})`);let s=me(e,r);if(it(s,r)===i)return e;let o=ue({...n,variant:i});return s===o?e:e.replace(s,()=>o)}var ye={kind:"hero",variants:J,tokens:["--accent","--soft"],extract:ge,render:(e,n)=>{let r=n??e.variant;return J.includes(r)||H("hero","(render)",`unknown variant "${n}"`),ue({...e,variant:r})},apply:(e,n,r,t)=>at(e,n,r,t),renderShipped:he};var st={arch:'<svg viewBox="0 0 400 500" style="right:4%;top:12%;width:min(38%,340px);opacity:.9" aria-hidden="true"><path d="M200 40 C 90 40 40 140 40 250 L 40 460 L 360 460 L 360 250 C 360 140 310 40 200 40 Z" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".55"/><path d="M200 80 C 120 80 80 160 80 255 L 80 460" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".35"/><circle cx="200" cy="190" r="52" fill="var(--accent)" opacity=".12"/><circle cx="200" cy="190" r="26" fill="var(--accent)" opacity=".2"/></svg>',sun:'<svg viewBox="0 0 300 300" style="right:6%;top:8%;width:min(30%,260px)" aria-hidden="true"><circle cx="150" cy="150" r="70" fill="var(--accent)" opacity=".14"/><circle cx="150" cy="150" r="46" fill="var(--accent)" opacity=".2"/><line x1="150" y1="14" x2="150" y2="46" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="150" y1="254" x2="150" y2="286" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="14" y1="150" x2="46" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="254" y1="150" x2="286" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="54" y1="54" x2="77" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="223" y1="223" x2="246" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="246" y1="54" x2="223" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="77" y1="223" x2="54" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/></svg>',waves:'<svg viewBox="0 0 600 240" style="left:0;bottom:0;width:100%;opacity:.5" aria-hidden="true" preserveAspectRatio="none"><path d="M0 160 C 100 100 200 220 300 160 C 400 100 500 220 600 160 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".08"/><path d="M0 190 C 100 130 200 250 300 190 C 400 130 500 250 600 190 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".12"/><path d="M0 120 C 100 60 200 180 300 120 C 400 60 500 180 600 120" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".3"/></svg>',grid:'<svg viewBox="0 0 400 400" style="right:4%;top:10%;width:min(32%,300px);opacity:.5" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="70" y1="0" x2="70" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="140" y1="0" x2="140" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="210" y1="0" x2="210" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="280" y1="0" x2="280" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="350" y1="0" x2="350" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="70" x2="400" y2="70" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="140" x2="400" y2="140" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="210" x2="400" y2="210" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="280" x2="400" y2="280" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="350" x2="400" y2="350" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><circle cx="210" cy="210" r="90" fill="none" stroke="var(--accent)" stroke-width="1.4" opacity=".5"/><circle cx="210" cy="210" r="60" fill="var(--accent)" opacity=".08"/></svg>'},ct={atelier:"arch",centered:"sun",split:"grid",editorial:"waves",ledger:"grid"},be=(()=>{let e=K("hero","Hero Section","Sections",["atelier","centered","split","editorial","ledger"],[{name:"headline",tier:"recommended",type:"text",label:"Headline",description:"The page's opening line \u2014 the largest words on the site, set as the h1."},{name:"actions",tier:"recommended",type:"list",label:"Buttons",item:{name:"action",tier:"recommended",type:"text",label:"Button",description:"One call-to-action - the label on the button and where it points."},description:"The hero call-to-action buttons, in order."},{name:"lede",tier:"recommended",type:"longtext",label:"Lede",description:"The sentence under the headline \u2014 what you do, in one breath."},{name:"variant",tier:"recommended",type:"enum",label:"Chrome",options:["atelier","centered","split","editorial","ledger"],description:"Which chrome dresses the hero \u2014 the layout and ornament the headline sits in."},{name:"veil",tier:"advanced",type:"enum",label:"Veil",options:["on","off"],description:"A soft accent glow layered behind the headline \u2014 'off' keeps the background plain."}],()=>({variant:"atelier",veil:!1,kicker:"THE MAKING",headline:"Rooms that hold lives.",lede:"Measured, made, handed over.",credentials:"SINCE 2012",actions:[{cls:"btn primary",href:"#contact",label:"Begin with a plan"}]}),ye),n=e.render;return e.render=(r,t)=>{let i=n(r,t),s=t??r.variant??"atelier",o=st[ct[s]??"arch"]??"";return i.replace(/(<section class="hero [^"]*">)/,`$1
      <div class="hero-art">${o}</div>`)},e})();var F={xs:480,sm:768,md:1024,lg:1280,xl:1536};var m=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),xe=e=>e.replace(/\[([^\]]+)\]\((https?:[^\s)'"<>]+)\)/g,'<a href="$2" rel="noopener">$1</a>'),we=e=>e.replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g,"[$2]($1)"),z=e=>e.split("&quot;").join('"').split("&lt;").join("<").split("&gt;").join(">").split("&amp;").join("&"),ve=e=>String(e).replace(/\B(?=(\d{3})+(?!\d))/g,","),B=(e,n)=>`<style>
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
    @media (max-width: ${F.xs}px) { & { padding-inline: 2px; } }
  }
}
@layer nn-${e} {
${n}
}
</style>
<section class="nn-${e}" data-component="${e}">`,M=e=>"</section>";var lt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title, shown with the chapter marker."},{name:"stats",tier:"recommended",type:"enum",label:"Stat rows",options:["two","three"],description:"How many rows the strip carries \u2014 two for a quiet practice, three when the numbers earn the space."},{name:"numeralScale",tier:"advanced",type:"range",label:"Numeral size (rem)",range:[1.6,3.4],step:.1,unit:"rem",description:"How large the stat numerals render, in rem."}],$e={kind:"proof",name:"Stats",category:"Sections",variants:["rows"],propSpecs:lt,defaults:()=>({heading:"The practice",stats:[{value:"8,145",label:"people follow the work"},{value:"73",label:"reels published"}]}),render:(e,n)=>{if(n!==void 0&&n!=="rows")throw new k(`citizen "proof": unknown variant "${n}" (known: "rows")`);let r=e,t=(r.stats??[]).map(i=>`    <p class="proof-row"><strong>${m(i.value)}</strong><span>${m(i.label)}</span></p>`).join(`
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
  @media (max-width: ${F.xs}px) { & .proof-row { gap: 10px; } }
}`)+`
  <h2 class="band-title">${m(r.heading)}</h2>
${t}
${M("proof")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new k(`citizen "proof" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let n=z(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),r=[...e.matchAll(/<p class="proof-row"><strong>([^<]*)<\/strong><span>([^<]*)<\/span><\/p>/g)].map(t=>({value:z(t[1]??""),label:z(t[2]??"")}));return{heading:n,stats:r}}};var dt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The section's title, drawn above the chapters with the marker beneath it."},{name:"chapters",tier:"recommended",type:"longtext",label:"Chapters",description:"The chapter bodies \u2014 each heading in small caps, its lines of prose beneath."},{name:"chapterMarker",tier:"advanced",type:"enum",label:"Chapter marker",options:["tick","none"],description:"The short accent tick under the title \u2014 'none' hides it for a quieter section."}],ke={kind:"story",name:"Text Section",category:"Sections",variants:["chapters"],propSpecs:dt,defaults:()=>({heading:"How we work",chapters:[{heading:"The making",lines:["A measured survey first.","Nothing is bought before the plan is agreed on paper."]}]}),render:(e,n)=>{if(n!==void 0&&n!=="chapters")throw new k(`citizen "story": unknown variant "${n}" (known: "chapters")`);let r=e,t=r.chapterMarker==="none"?"display:none":'content:"";height:1px;flex:0 0 44px;background:var(--accent-soft,rgba(0,0,0,.15))',i=(r.chapters??[]).map(s=>`    <h3>${m(s.heading)}</h3>
${(s.lines??[]).map(o=>`    <p>${xe(m(o))}</p>`).join(`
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
  <h2 class="band-title">${m(r.heading)}</h2>
${i}
${M("story")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new k(`citizen "story" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let n=z(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),r=[...e.matchAll(/<h3>([^<]*)<\/h3>\n((?: {4}<p>[\s\S]*?<\/p>\n?)+)/g)].map(t=>({heading:z(t[1]??""),lines:[...(t[2]??"").matchAll(/<p>([\s\S]*?)<\/p>/g)].map(i=>z(we(i[1]??"")))}));return{heading:n,chapters:r}}};var pt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The promise line above the ledger \u2014 what the practice takes on."},{name:"items",tier:"recommended",type:"longtext",label:"Ledger entries",description:"Each entry is a name over a line: the service in small caps, its one-sentence description below."},{name:"accentEdge",tier:"advanced",type:"enum",label:"Entry edge",options:["bottom","left"],law:"laws-over-taste",description:"Where the accent rule sits \u2014 a hairline under each entry, or a bar down the name's left edge."}],Se={kind:"ledger",name:"Services List",category:"Sections",variants:["ledger"],propSpecs:pt,defaults:()=>({heading:"What we take on",items:[{name:"Full homes",line:"Concept to handover, one accountable team."}]}),render:(e,n)=>{if(n!==void 0&&n!=="ledger")throw new k(`citizen "ledger": unknown variant "${n}" (known: "ledger")`);let r=e,t=r.accentEdge==="left"?".nn-ledger dt{border-inline-start:3px solid var(--accent,currentColor);padding-inline-start:10px}":".nn-ledger dd{border-bottom:1px solid var(--line,rgba(0,0,0,.12));padding-bottom:16px}",i=(r.items??[]).map(s=>`      <dt>${m(s.name)}</dt>
      <dd>${m(s.line)}</dd>`).join(`
`);return B("ledger",`.nn-ledger {
  margin: 22px 0 0;
  display: grid;
  & dt { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); padding-top: 16px; transition: color .2s; }
  & dd { margin: 6px 0 0; }
  /* a real :has: hovering an entry returns its name to full ink */
  &:has(dd:hover) dt { color: var(--ink, currentColor); }
  ${t}
}`)+`
  <h2 class="band-title">${m(r.heading)}</h2>
    <dl class="ledger nn-ledger">
${i}
    </dl>
${M("ledger")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new k(`citizen "ledger" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let n=z(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),r=[...e.matchAll(/<dt>([^<]*)<\/dt>\n {6}<dd>([^<]*)<\/dd>/g)].map(t=>({name:z(t[1]??""),line:z(t[2]??"")}));return{heading:n,items:r}}};var X=["grid","masonry","carousel"],ft=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The gallery's title, set above the reel grid."},{name:"reels",tier:"recommended",type:"longtext",label:"Reel paths",description:"Reel paths from your media folder, one per line \u2014 each video shows 4:5 inside the grid."},{name:"quotes",tier:"recommended",type:"longtext",label:"Quotes",description:"Captions worth keeping \u2014 each shows its text, the like count, and the month posted."},{name:"columns",tier:"advanced",type:"number",label:"Grid columns",range:[1,3],description:"How many reels share a row \u2014 one stacked column up to three abreast; in the carousel, how many show per view."},{name:"autoplay",tier:"advanced",type:"enum",label:"Autoplay",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 the strip drifts a reel at a time until the visitor hovers or focuses it."},{name:"arrows",tier:"advanced",type:"enum",label:"Arrows",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 prev and next arrows ride the strip; without script it still scrolls by wheel or touch."}],ze="  & video { width: 100%; aspect-ratio: 4/5; object-fit: cover; display: block; border-radius: 4px; border: 1px solid var(--line, rgba(0,0,0,.12)); background: var(--card, transparent); }",Re="  & .reel-quote { margin: 22px 0 0; & blockquote { margin: 0 0 6px; font-style: italic; } & figcaption { font-family: var(--label, system-ui, sans-serif); font-size: 11.5px; letter-spacing: .12em; color: var(--soft, rgba(0,0,0,.55)); } }",Ee={kind:"feed",name:"Gallery",category:"Media",variants:[...X],propSpecs:ft,defaults:()=>({heading:"From the feed",reels:[],quotes:[{text:"A caption worth reading, from the real feed.",likes:12,when:"Jul 2026"}],autoplay:"off",arrows:"off"}),render:(e,n)=>{let r=n??"grid";if(!X.includes(r))throw new k(`citizen "feed": unknown layout "${n}" (known: ${X.join(", ")})`);let t=e,i=Math.min(Math.max(t.columns??2,1),3),s=R=>String(R??"off")==="on",o=s(t.autoplay),d=s(t.arrows),p=(t.reels??[]).map((R,g)=>`        <figure class="reel">
          <video controls muted playsinline preload="metadata" aria-label="${m(t.reelLabels?.[g]||`Reel ${g+1}`)}">
            <source src="${m(R)}" type="video/mp4">
          </video>
        </figure>`).join(`
`),C=(t.quotes??[]).map(R=>`      <figure class="reel-quote">
        <blockquote><p>${m(R.text)}</p></blockquote>
        <figcaption>&#9825; ${ve(R.likes)} &middot; ${m(R.when)}</figcaption>
      </figure>`).join(`
`),y="",u="";if(r==="grid")y=`  & .reel-grid {
    --nn-feed-cols: ${i};
    display: grid;
    gap: 18px;
    grid-template-columns: repeat(var(--nn-feed-cols), 1fr);
    @container (max-width: 559px) { & { grid-template-columns: 1fr; } }
    @media (max-width: ${F.xs}px) { & { gap: 12px; } }
  }
  & .reel { margin: 0; }`,u=`  <h2 class="band-title">${m(t.heading)}</h2>
  <div class="reel-grid">
${p}
  </div>
${C}`;else if(r==="masonry")y=`  & .reel-grid {
    --nn-feed-cols: ${i};
    column-count: var(--nn-feed-cols);
    column-gap: 18px;
    @container (max-width: 559px) { & { column-count: 1; } }
  }
  & .reel { margin: 0 0 18px; break-inside: avoid; }`,u=`  <h2 class="band-title">${m(t.heading)}</h2>
  <div class="reel-grid">
${p}
  </div>
${C}`;else{y=`  & .car { position: relative; }
  & .car-strip {
    --nn-feed-cols: ${i};
    display: flex;
    gap: 18px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-behavior: smooth;
    padding-bottom: 4px;
    @container (max-width: 559px) { & .reel { flex-basis: 86%; } }
  }
  & .car-strip .reel { flex: 0 0 calc((100% - (var(--nn-feed-cols) - 1) * 18px) / var(--nn-feed-cols)); scroll-snap-align: start; margin: 0; }
${d?`  & .car-arrow {
    position: absolute; top: 50%; transform: translateY(-50%); z-index: 2;
    width: 34px; height: 34px; border-radius: 50%; cursor: pointer;
    background: var(--card, #fff); border: 1px solid var(--line, rgba(0,0,0,.12));
    color: var(--ink, inherit); font-size: 18px; line-height: 1;
    display: flex; align-items: center; justify-content: center;
  }
  & .car-prev { left: -12px; }
  & .car-next { right: -12px; }
`:""}  & .reel { margin: 0; }`;let g=d?`  <button class="car-arrow car-prev" type="button" aria-label="Previous reels">\u2039</button>
  <button class="car-arrow car-next" type="button" aria-label="Next reels">\u203A</button>
`:"",T="";if(d||o){let P=[];d&&P.push('document.addEventListener("click",function(e){var b=e.target.closest?e.target.closest(".nn-feed .car-arrow"):null;if(!b)return;var st=b.closest(".nn-feed").querySelector(".car-strip");var t=st?st.querySelector(".reel"):null;if(t)st.scrollBy({left:(b.classList.contains("car-prev")?-1:1)*(t.getBoundingClientRect().width+18),behavior:"smooth"});});'),o&&P.push('setInterval(function(){if(s.matches(":hover")||s.matches(":focus-within"))return;var t=s.querySelector(".reel");if(!t)return;var m=s.scrollWidth-s.clientWidth;if(m<=0)return;var n=s.scrollLeft+t.getBoundingClientRect().width+18;s.scrollTo({left:n>m?0:n,behavior:"smooth"});},4000);'),T=`  <script>(function(){var f=document.currentScript.closest(".nn-feed");var s=f?f.querySelector(".car-strip"):null;if(!s)return;${P.join("")}})();<\/script>
`}return u=`  <h2 class="band-title">${m(t.heading)}</h2>
  <div class="car${o?" car-play":""}">
  <div class="car-strip">
${p}
  </div>
${g}</div>
${C}`,B("feed",`.nn-feed {
${y}
${ze}
${Re}
}`)+`
${u}
${T}${M("feed")}`}return B("feed",`.nn-feed {
${y}
${ze}
${Re}
}`)+`
${u}
${M("feed")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new k(`citizen "feed" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let n=z(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),r=[...e.matchAll(/<source src="([^"]+)" type="video\/mp4">/g)].map(p=>p[1]??""),t=[...e.matchAll(/<video [^>]*aria-label="([^"]*)">/g)].map(p=>z(p[1]??"")),i=[...e.matchAll(/<blockquote><p>([\s\S]*?)<\/p><\/blockquote>\s*<figcaption>&#9825; ([\d,]+) &middot; ([^<&]+)<\/figcaption>/g)].map(p=>({text:z((p[1]??"").replace(/<br\s*\/?>/g,`
`)),likes:Number((p[2]??"0").replace(/,/g,"")),when:(p[3]??"").trim()})),s=Number(e.match(/--nn-feed-cols:\s*(\d+)/)?.[1]??2),o=e.includes("car-play")?"on":"off",d=e.includes("car-arrow")?"on":"off";return{heading:n,reels:r,reelLabels:t,quotes:i,columns:s,autoplay:o,arrows:d}}};var mt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the booking form."},{name:"note",tier:"recommended",type:"longtext",label:"Intro note",description:"The one-line promise under the title \u2014 what writing in earns the visitor."},{name:"cta",tier:"recommended",type:"text",label:"Button text",description:"The submit button's text \u2014 the words the visitor presses to send the form."},{name:"whatsapp",tier:"recommended",type:"text",label:"WhatsApp digits",description:"The number the WhatsApp link dials \u2014 digits only."},{name:"fieldStyle",tier:"advanced",type:"enum",label:"Field style",options:["boxed","underline"],law:"laws-over-taste",description:"How the fields draw \u2014 a boxed outline the eye can rest on (the default), or the quiet underline for bands that want to disappear."}],Te={kind:"contact",name:"Contact Form",category:"Forms",variants:["form"],propSpecs:mt,defaults:()=>({heading:"Say hello",note:"Write two lines \u2014 the reply comes the same day.",cta:"Say hello",whatsapp:"919876543210"}),render:(e,n)=>{if(n!==void 0&&n!=="form")throw new k(`citizen "contact": unknown variant "${n}" (known: "form")`);let r=e;return B("contact",`.nn-contact {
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
  <h2 class="band-title">${m(r.heading)}</h2>
    <p>${m(r.note)}</p>
    <form class="book-form" novalidate>
      <label class="form-label" for="nn-contact-name">Your name</label>
      <input class="form-field ${r.fieldStyle==="underline"?"is-underline":"is-boxed"}" id="nn-contact-name" name="name" type="text" aria-describedby="nn-contact-error" required>
      <label class="form-label" for="nn-contact-need">What do you need</label>
      <input class="form-field ${r.fieldStyle==="underline"?"is-underline":"is-boxed"}" id="nn-contact-need" name="need" type="text" aria-describedby="nn-contact-error" required>
      <output class="form-error" id="nn-contact-error" role="alert"></output>
      <button class="form-submit" type="submit">${m(r.cta)}</button>
    </form>
    <p class="book-alt">Prefer to write directly? <a href="https://wa.me/${m(r.whatsapp)}">WhatsApp us</a>.</p>
${M("contact")}`},extract:e=>{if(!e.includes('class="book-form"'))throw new k(`citizen "contact" extract: the class="book-form" anchor is missing \u2014 this markup is not this citizen's render`);return{heading:z(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),note:z(e.match(/<\/h2>\s*<p>([^<]+)<\/p>/)?.[1]??""),cta:z(e.match(/<button class="form-submit"[^>]*>([^<]+)<\/button>/)?.[1]??""),whatsapp:e.match(/https:\/\/wa\.me\/(\d+)/)?.[1]??"",fieldStyle:e.match(/class="form-field is-(\w+)"/)?.[1]==="underline"?"underline":void 0}}};var gt=[{name:"mark",tier:"recommended",type:"text",label:"Footer mark",description:"The closing line of every page \u2014 the studio's name and city, in soft ink."},{name:"phone",tier:"recommended",type:"text",label:"Phone",description:"The number shown at the close, linked to WhatsApp with the same digits."},{name:"igHandle",tier:"advanced",type:"text",label:"Instagram handle",description:"The Instagram profile linked after the phone \u2014 the handle without the @."}],Ce={kind:"footer",name:"Footer",category:"Footer",variants:["closing"],propSpecs:gt,defaults:()=>({mark:"The Studio \xB7 The City",phone:"+91 98765 43210",igHandle:"thestudio"}),render:(e,n)=>{if(n!==void 0&&n!=="closing")throw new k(`citizen "footer": unknown variant "${n}" (known: "closing")`);let r=e,t=r.phone.replace(/\D/g,""),i=r.igHandle?` &middot; <a class="foot-ig" href="https://www.instagram.com/${m(r.igHandle)}/">@${m(r.igHandle)}</a>`:"";return`<style>
.nn-footer{container-type:inline-size;display:block;border-top:1px solid var(--line,rgba(0,0,0,.15));padding:34px 20px 52px;color:var(--soft,rgba(0,0,0,.55));font-size:13.5px}
.nn-footer p{margin:0 0 8px}
.nn-footer a{color:inherit}
</style>
<footer class="nn-footer" data-component="footer">
  <p class="foot-mark">${m(r.mark)}</p>
  <p class="foot-links">WhatsApp <a class="foot-tel" href="https://wa.me/${t}">${m(r.phone)}</a>${i}</p>
</footer>`},extract:e=>{if(!e.includes('class="foot-mark"'))throw new k(`citizen "footer" extract: the class="foot-mark" anchor is missing \u2014 this markup is not this citizen's render`);return{mark:z(e.match(/class="foot-mark">([^<]*)<\/p>/)?.[1]??""),phone:z(e.match(/class="foot-tel"[^>]*>([^<]+)<\/a>/)?.[1]??""),igHandle:e.match(/class="foot-ig" href="https:\/\/www\.instagram\.com\/([^"/]+)\/">/)?.[1]??""}}};var ee=["free","arch","circle"],ht=[{name:"src",tier:"recommended",type:"media",label:"Picture",accept:["image/jpeg","image/png","image/webp","image/gif"],description:"The picture: upload from your device (embedded, works everywhere), a site path (assets/studio/\u2026 or instagram/\u2026), or a data URL. No https:// links \u2014 the offline law keeps the page alive on a plane."},{name:"alt",tier:"recommended",type:"text",label:"Alt text",required:!0,description:"What the picture shows, in words \u2014 the honesty law. An unnamed picture does not enter the page; say what a visitor would see."},{name:"shape",tier:"recommended",type:"enum",label:"Shape",options:[...ee],description:"The frame the picture wears \u2014 free stands square, arch carries the house's rounded vault, circle rounds it to a coin."},{name:"focal",tier:"advanced",type:"text",label:"Focal point",description:"Where the picture's centre sits when the shape must crop it \u2014 'X% Y%'; '50% 30%' keeps a face high inside the arch."}],Ae={kind:"image",name:"Image",category:"Media",variants:["frame"],propSpecs:ht,defaults:()=>({src:"",alt:"The picture's name, in one honest line.",shape:"arch",focal:""}),render:(e,n)=>{if(n!==void 0&&n!=="frame")throw new k(`citizen "image": unknown variant "${n}" (known: "frame")`);let r=e,t=ee.includes(r.shape)?r.shape:void 0;if(!t)throw new k(`citizen "image": unknown shape "${String(r.shape)}" (known: ${ee.join(", ")})`);let i=String(r.alt??""),s=String(r.focal??"").trim(),o=s?` style="object-position: ${m(s)}"`:"",d=String(r.src??"").trim()===""?`  <figure class="pic shape-${t} pic-empty" role="img" aria-label="${m(i)}"></figure>`:`  <figure class="pic shape-${t}">
    <img src="${m(r.src)}" alt="${m(i)}" loading="lazy"${o}>
  </figure>`;return B("image",`.nn-image {
  & .pic { margin: 0; }
  & .pic img, & .pic.pic-empty { width: 100%; display: block; object-fit: cover; }
  & .shape-free img, & .shape-free.pic-empty { aspect-ratio: 4/3; border-radius: 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-arch img, & .shape-arch.pic-empty { aspect-ratio: 3/4; border-radius: 999px 999px 6px 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-circle img, & .shape-circle.pic-empty { aspect-ratio: 1/1; border-radius: 50%; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .pic-empty {
    background: repeating-linear-gradient(45deg, transparent 0 9px, var(--accent-soft, rgba(0,0,0,.05)) 9px 18px);
  }
  @media (max-width: ${F.xs}px) { & .pic { margin-inline: 2px; } }
}`)+`
${d}
${M("image")}`},extract:(e,n)=>{let r=n??"catalog";if(!e.includes('data-component="image"'))throw new k(`citizen "image" extract [${r}]: the data-component="image" anchor is missing \u2014 this markup is not this citizen's render`);let t=e.match(/<figure[^>]*class="pic shape-(free|arch|circle)/)?.[1];if(!t)throw new k(`citizen "image" extract [${r}]: no shape class found \u2014 this markup is not this citizen's render`);let i=e.match(/<img ([^>]*)>/)?.[1]??"",s=(C,y)=>C.match(new RegExp(`${y}="([^"]*)"`))?.[1],o=s(i,"alt")??e.match(/aria-label="([^"]*)"/)?.[1]??"",d=s(i,"src")??"",p=(e.match(/object-position:\s*([^"]+)/)?.[1]??"").trim();return{src:z(d),alt:z(o),shape:t,focal:z(p)}}};var Le=new Map([fe,be,$e,ke,Se,Ee,Te,Ce,Ae].map(e=>[e.kind,e]));function Oe(e){let n=Le.get(e);if(!n)throw new Error(`catalog: no citizen named "${e}" \u2014 the known kinds are: ${ut().join(", ")}`);return n}function ut(){return[...Le.keys()]}var G={beauty:{label:"Beauty & Bridal",light:{paper:"#faf6f1",ink:"#2b2420",soft:"#6f6259",accent:"#9c5a4c","accent-soft":"rgba(156,90,76,.14)",line:"rgba(43,36,32,.16)",card:"#fffdf9"},dark:{paper:"#191412",ink:"#ede4da",soft:"#a89a8e",accent:"#d29486","accent-soft":"rgba(210,148,134,.13)",line:"rgba(237,228,218,.18)",card:"#221b18"}},interiors:{label:"Interiors & Spaces",light:{paper:"#f4f1ea",ink:"#3b3126",soft:"#857b6e",accent:"#a98d5f","accent-soft":"rgba(169,141,95,.15)",line:"rgba(59,49,38,.18)",card:"#fffdf6"},dark:{paper:"#1c1915",ink:"#e4dcc8",soft:"#a39a8a",accent:"#c9ae7c","accent-soft":"rgba(201,174,124,.14)",line:"rgba(228,220,200,.2)",card:"#262119"}},wellness:{label:"Nutrition & Mind",light:{paper:"#f5f7f2",ink:"#26332b",soft:"#66756c",accent:"#4f7a5e","accent-soft":"rgba(79,122,94,.14)",line:"rgba(38,51,43,.17)",card:"#fdfefb"},dark:{paper:"#151b17",ink:"#e2e8df",soft:"#93a298",accent:"#8fb99e","accent-soft":"rgba(143,185,158,.13)",line:"rgba(226,232,223,.19)",card:"#1c2420"}},coaching:{label:"Coaching & Movement",light:{paper:"#faf7f0",ink:"#23211c",soft:"#6e6a60",accent:"#a07d22","accent-soft":"rgba(160,125,34,.15)",line:"rgba(35,33,28,.16)",card:"#fffdf7"},dark:{paper:"#181613",ink:"#ece7da",soft:"#a29b8c",accent:"#d3ac4e","accent-soft":"rgba(211,172,78,.14)",line:"rgba(236,231,218,.19)",card:"#201d18"}},bakes:{label:"Bakes & Cakes",light:{paper:"#fbf6ec",ink:"#35281e",soft:"#77664f",accent:"#b4763b","accent-soft":"rgba(180,118,59,.15)",line:"rgba(53,40,30,.17)",card:"#fffdf6"},dark:{paper:"#1a1410",ink:"#f0e6d6",soft:"#a8977f",accent:"#d19a5e","accent-soft":"rgba(209,154,94,.14)",line:"rgba(240,230,214,.19)",card:"#241b14"}},estates:{label:"Real Estate",light:{paper:"#f7f6f3",ink:"#262b31",soft:"#68707a",accent:"#8c7a54","accent-soft":"rgba(140,122,84,.15)",line:"rgba(38,43,49,.16)",card:"#fefdfb"},dark:{paper:"#16191c",ink:"#e5e7e4",soft:"#98a1a8",accent:"#c0aa78","accent-soft":"rgba(192,170,120,.14)",line:"rgba(229,231,228,.19)",card:"#1d2125"}},atelier:{label:"Fashion & Atelier",light:{paper:"#fbfaf8",ink:"#1e1c1a",soft:"#6c6862",accent:"#7a3b3b","accent-soft":"rgba(122,59,59,.13)",line:"rgba(30,28,26,.15)",card:"#ffffff"},dark:{paper:"#171514",ink:"#ece8e2",soft:"#a29c93",accent:"#c07a6f","accent-soft":"rgba(192,122,111,.13)",line:"rgba(236,232,226,.18)",card:"#201d1b"}},education:{label:"Tutors & Learning",light:{paper:"#f8f7f2",ink:"#2a2d33",soft:"#6a6f78",accent:"#46617a","accent-soft":"rgba(70,97,122,.14)",line:"rgba(42,45,51,.16)",card:"#fefdfb"},dark:{paper:"#16181b",ink:"#e4e6ea",soft:"#99a0ab",accent:"#8ba6c0","accent-soft":"rgba(139,166,192,.14)",line:"rgba(228,230,234,.19)",card:"#1d2024"}},pets:{label:"Pets & Care",light:{paper:"#f7f5ef",ink:"#2e2a22",soft:"#6f6a5c",accent:"#5a6b3f","accent-soft":"rgba(90,107,63,.14)",line:"rgba(46,42,34,.16)",card:"#fefcf7"},dark:{paper:"#171612",ink:"#eae6da",soft:"#a19a88",accent:"#a9ba80","accent-soft":"rgba(169,186,128,.13)",line:"rgba(234,230,218,.18)",card:"#201e18"}}};var Z=["header","sidebar-left","main","sidebar-right","footer"],ne=e=>e.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),Pe=G,te=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),Ne={single:"minmax(0, 1fr)","with-left-sidebar":"minmax(0, 280px) minmax(0, 1fr)","with-right-sidebar":"minmax(0, 1fr) minmax(0, 280px)","both-sidebars":"minmax(0, 240px) minmax(0, 1fr) minmax(0, 240px)"};function je(e){return e==="header"?"header":e==="main"?"main":e==="sidebar-left"||e==="sidebar-right"?"aside":"div"}function yt(e,n){let r=new Map;return(e??[]).map(t=>{if(t.hidden)return null;let i=n(t.kind),s=t.variant??i.variants[0]??"",o=(r.get(t.kind)??0)+1;r.set(t.kind,o);let d=t.label===void 0?"":` label="${encodeURIComponent(t.label)}"`,p=t.size?.w===void 0?"":` w="${t.size.w}"`,C=t.size?.h===void 0?"":` h="${t.size.h}"`,y=t.style===void 0?"":` style="${encodeURIComponent(JSON.stringify(t.style))}"`,u=t.pos===void 0?"":` pos="${encodeURIComponent(JSON.stringify(t.pos))}"`,R=t.bp===void 0?"":` bp="${encodeURIComponent(JSON.stringify(t.bp))}"`,g=[];t.size?.w!==void 0&&g.push(`width:${t.size.w}px`,"margin-inline:auto"),t.size?.h!==void 0&&g.push(`height:${t.size.h}px`),t.pos&&g.push("position:relative",`left:${t.pos.x}px`,`top:${t.pos.y}px`),t.style?.align&&g.push(`text-align:${t.style.align}`),t.style?.width!==void 0&&g.push(`max-width:${t.style.width}px`,"margin-inline:auto"),t.style?.pad!==void 0&&g.push(`padding:${t.style.pad}px`),t.style?.fontSize!==void 0&&g.push(`font-size:${t.style.fontSize}px`),t.style?.fontWeight!==void 0&&g.push(`font-weight:${t.style.fontWeight}`),t.style?.textColor&&g.push(`color:${t.style.textColor}`),t.style?.bg&&g.push(`background:${t.style.bg}`),t.style?.fontFamily&&g.push(`font-family:${t.style.fontFamily}`),t.style?.borderWidth&&g.push(`border:${t.style.borderWidth}px solid ${t.style.borderColor??"currentColor"}`),t.style?.radius!==void 0&&g.push(`border-radius:${t.style.radius}px`),t.style?.shadowBlur&&g.push(`box-shadow:0 2px ${t.style.shadowBlur}px rgba(0,0,0,.16)`),t.style?.opacity!==void 0&&g.push(`opacity:${t.style.opacity/100}`),t.style?.z!==void 0&&g.push(`z-index:${t.style.z}`),t.style?.margin!==void 0&&g.push(`margin-bottom:${t.style.margin}px`);let T=g.length?` style="${g.join(";")}"`:"",P=i.render(t.props,s),S=t.style?.ts?ne(String(t.style.ts)):null,l=T||S?P.replace(/(<(?:section|div|header|footer|nav|article|main|figure|aside|blockquote|p|h[1-6]|dl|ul|ol)\b)([^>]*)/,(c,a,x)=>{let w=x;if(S){let W=w.match(/\s*class="([^"]*)"/);W?w=w.replace(W[0],` class="${W[1]} nn-ts-${S}"`):w=` class="nn-ts-${S}"`+w}return a+(T??"")+w}):P,h=[],N=c=>{let a=[];return c&&(c.align&&a.push(`text-align:${c.align}`),c.width!==void 0&&a.push(`max-width:${c.width}px`,"margin-inline:auto"),c.pad!==void 0&&a.push(`padding:${c.pad}px`),c.fontSize!==void 0&&a.push(`font-size:${c.fontSize}px`),c.fontWeight!==void 0&&a.push(`font-weight:${c.fontWeight}`),c.textColor&&a.push(`color:${c.textColor}`),c.bg&&a.push(`background:${c.bg}`),c.fontFamily&&a.push(`font-family:${c.fontFamily}`),c.borderWidth&&a.push(`border:${c.borderWidth}px solid ${c.borderColor??"currentColor"}`),c.radius!==void 0&&a.push(`border-radius:${c.radius}px`),c.shadowBlur&&a.push(`box-shadow:0 2px ${c.shadowBlur}px rgba(0,0,0,.16)`),c.opacity!==void 0&&a.push(`opacity:${c.opacity/100}`),c.z!==void 0&&a.push(`z-index:${c.z}`),c.margin!==void 0&&a.push(`margin-bottom:${c.margin}px`),c.size?.w!==void 0&&a.push(`width:${c.size.w}px`,"margin-inline:auto"),c.size?.h!==void 0&&a.push(`height:${c.size.h}px`),c.pos&&a.push("position:relative",`left:${c.pos.x??0}px`,`top:${c.pos.y??0}px`)),a},b=(c,a)=>{let x=N(c);return x.length?`@media (max-width:${a}px){#${t.kind}-${o}{${x.join(";")}}}`:""};t.bp?.tablet&&h.push(b(t.bp.tablet,768)),t.bp?.mobile&&h.push(b(t.bp.mobile,390));let f=h.length?`<style>${h.join("")}</style>`:"";return`<!--nn-section:${t.kind}:${s}:id="${t.kind}-${o}"${d}${p}${C}${y}${u}${R}-->
${f}${l}
<!--/nn-section-->`}).filter(t=>t!==null).join(`
`)}function Ie(e,n){let r=e.theme??"beauty",t=Pe[r]??Pe.beauty,i=l=>Object.entries(l).map(([h,N])=>`--${h}:${N}`).join(";"),s=e.palette?Object.entries(e.palette).filter(([l,h])=>l in t.light&&h!==t.light[l]).map(([l,h])=>`--${l}:${h}`):[],o=e.design,d=o?.swatches?.length?o.swatches.map(l=>`--sw-${ne(l.name)}:${l.color}`).join(";"):"",p=o?.textStyles?.length?"<style data-nn-ts>"+o.textStyles.map(l=>{let h=[];return l.fontFamily&&h.push(`font-family:${l.fontFamily}`),l.fontSize!==void 0&&h.push(`font-size:${l.fontSize}px`),l.fontWeight!==void 0&&h.push(`font-weight:${l.fontWeight}`),l.textColor&&h.push(`color:${l.textColor}`),l.lineHeight!==void 0&&h.push(`line-height:${l.lineHeight}`),h.length?`.nn-ts-${ne(l.name)}{${h.join(";")}}`:""}).filter(Boolean).join("")+"</style>":"",C=Object.entries(F).map(([l,h],N)=>`@media (max-width:${h}px){.nn-page{--nn-pad:${18-N*2}px}}`).join(`
`),y=Ne[e.layout]??Ne.single,u=l=>{let h=yt(e.slots[l],n);return h?`<!--nn-slot:${l}-->
<${je(l)} class="nn-slot" data-slot="${l}">
${h}
</${je(l)}>
<!--/nn-slot:${l}-->`:""},R=l=>(e.slots[l]?.length??0)>0,g=u("header"),T=[];R("sidebar-left")&&T.push(u("sidebar-left")),T.push(u("main")),R("sidebar-right")&&T.push(u("sidebar-right"));let P=e.layout==="single"?T.join(`
`):`<div class="nn-shell">
${T.join(`
`)}
</div>`,S=u("footer");return`<!DOCTYPE html>
<html lang="en" data-theme-domain="${te(r)}" data-layout="${e.layout}"${o&&(o.textStyles?.length||o.swatches?.length)?` data-design="${encodeURIComponent(JSON.stringify(o))}"`:""}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${te(e.title)}</title>
${e.description?`<meta name="description" content="${te(e.description)}">
`:""}<meta name="theme-color" content="${t.light.paper}">
<style>
@layer nn-page {
  :root {
    color-scheme: light;
    ${i(t.light)}${s.length?";"+s.join(";"):""}${d?";"+d:""}
    --body: Georgia, "Iowan Old Style", serif;
    --display: Georgia, "Iowan Old Style", serif;
    --label: system-ui, "Segoe UI", sans-serif;
  }
  [data-theme="dark"] {
    color-scheme: dark;
    ${i(t.dark)}
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) { color-scheme: dark; ${i(t.dark)} }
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
  .nn-shell { display: grid; grid-template-columns: ${y}; gap: 28px; align-items: start; }
  .nn-slot { min-width: 0; }
  @media (max-width: ${F.sm}px) {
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
    @media (max-width: ${F.xs}px) { section.hero { grid-template-columns: 1fr; } }
  }
  ${C}
}
</style>
</head>
<body>
<div class="nn-page">
${g}
${P}
${S}
</div>
${p}
</body>
</html>
`}var U=class extends Error{constructor(n){super(n),this.name="ParseError"}};function bt(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function D(e,n){if(!bt(e))throw new U(`${n}: expected an object, got ${re(e)}`);return e}function re(e){return e===null?"null":Array.isArray(e)?"an array":typeof e}function O(e,n,r={}){if(typeof e!="string")throw new U(`${n}: expected a string, got ${re(e)}`);if(r.max!==void 0&&e.length>r.max)throw new U(`${n}: longer than ${r.max} characters`);if(r.pattern!==void 0&&!r.pattern.test(e))throw new U(`${n}: malformed`);return e}function Q(e,n){if(!Array.isArray(e))throw new U(`${n}: expected an array, got ${re(e)}`);return e}function oe(e,n,r={}){return O(e[n],n,r)}function ie(e,n,r={}){return e[n]===void 0?void 0:O(e[n],n,r)}var De=["single","with-left-sidebar","with-right-sidebar","both-sidebars"];function xt(e){let n=D(e,"slots");for(let t of Object.keys(n))if(!Z.some(i=>i===t))throw new TypeError(`slots.${t}: unknown slot id (expected one of ${Z.join(" | ")})`);let r={};for(let t of Z){let i=n[t];i!==void 0&&(r[t]=Q(i,`slots.${t}`).map((s,o)=>{let d=D(s,`slots.${t}[${o}]`),p=O(d.kind,`slots.${t}[${o}].kind`,{max:60}),C=d.variant===void 0?void 0:O(d.variant,`slots.${t}[${o}].variant`,{max:40}),y=D(d.props,`slots.${t}[${o}].props`),u={kind:p,props:y};C!==void 0&&(u.variant=C);let R=d.id===void 0?void 0:O(d.id,`slots.${t}[${o}].id`,{max:60});R!==void 0&&(u.id=R);let g=d.label===void 0?void 0:O(d.label,`slots.${t}[${o}].label`,{max:200});g!==void 0&&(u.label=g);let T=d.hidden;if(T!==void 0){if(T!==!0)throw new TypeError(`slots.${t}[${o}].hidden: expected true when present`);u.hidden=!0}let P=d.locked;if(P!==void 0){if(P!==!0)throw new TypeError(`slots.${t}[${o}].locked: expected true when present`);u.locked=!0}let S=d.size;if(S!==void 0){let b=D(S,`slots.${t}[${o}].size`),f={};for(let c of["w","h"]){let a=b[c];if(a!==void 0){if(typeof a!="number"||!Number.isFinite(a)||a<120||a>5e3)throw new TypeError(`slots.${t}[${o}].size.${c}: expected 120-5000`);f[c]=a}}Object.keys(f).length&&(u.size=f)}let l=d.pos;if(l!==void 0){let b=D(l,`slots.${t}[${o}].pos`),f=b.x,c=b.y,a=x=>typeof x=="number"&&Number.isFinite(x)&&Math.abs(x)<=4e3;if(!a(f)||!a(c))throw new TypeError(`slots.${t}[${o}].pos: expected x/y within \xB14000`);u.pos={x:f,y:c}}let h=d.style;if(h!==void 0){let b=D(h,`slots.${t}[${o}].style`),f={},c=["left","center","right"];if(b.align!==void 0){let v=O(b.align,`slots.${t}[${o}].style.align`,{max:6});if(!c.includes(v))throw new TypeError(`slots.${t}[${o}].style.align: expected left|center|right`);f.align=v}b.ts!==void 0&&(f.ts=O(b.ts,`slots.${t}[${o}].style.ts`,{max:60}));for(let[v,j]of[["width",2e3],["pad",400],["fontSize",200],["fontWeight",900]]){let $=b[v];if($!==void 0){if(typeof $!="number"||!Number.isFinite($)||$<=0||$>j)throw new TypeError(`slots.${t}[${o}].style.${v}: expected a sane positive number`);f[v]=$}}for(let v of["textColor","bg","borderColor"]){let j=b[v];if(j!==void 0){let $=O(j,`slots.${t}[${o}].style.${v}`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$|^var\(--[a-z0-9-]+\)$/.test($))throw new TypeError(`slots.${t}[${o}].style.${v}: expected a color, a role var, or a swatch var`);f[v]=$}}let a=b.z;if(a!==void 0){if(typeof a!="number"||!Number.isInteger(a)||a<0||a>999)throw new TypeError(`slots.${t}[${o}].style.z: expected an integer 0-999`);f.z=a}let x=b.margin;if(x!==void 0){if(typeof x!="number"||!Number.isFinite(x)||x<0||x>400)throw new TypeError(`slots.${t}[${o}].style.margin: expected 0-400`);f.margin=x}for(let[v,j]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let $=b[v];if($!==void 0){if(typeof $!="number"||!Number.isFinite($)||$<0||$>j)throw new TypeError(`slots.${t}[${o}].style.${v}: expected a sane number`);f[v]=$}}let w=b.opacity;if(w!==void 0){if(typeof w!="number"||!Number.isFinite(w)||w<0||w>100)throw new TypeError(`slots.${t}[${o}].style.opacity: expected 0-100`);f.opacity=w}let W=b.fontFamily;if(W!==void 0){let v=O(W,`slots.${t}[${o}].style.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(v))throw new TypeError(`slots.${t}[${o}].style.fontFamily: expected a font family list`);f.fontFamily=v}Object.keys(f).length&&(u.style=f)}let N=d.bp;if(N!==void 0){let b=D(N,`slots.${t}[${o}].bp`),f={},c=(a,x)=>{let w={},W=["left","center","right"];if(a.align!==void 0){let E=O(a.align,`${x}.align`,{max:6});if(!W.includes(E))throw new TypeError(`${x}.align: expected left|center|right`);w.align=E}for(let[E,I]of[["width",2e3],["pad",400],["fontSize",200],["fontWeight",900]]){let L=a[E];if(L!==void 0){if(typeof L!="number"||!Number.isFinite(L)||L<=0||L>I)throw new TypeError(`${x}.${E}: expected a sane positive number`);w[E]=L}}for(let E of["textColor","bg","borderColor"]){let I=a[E];if(I!==void 0){let L=O(I,`${x}.${E}`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(L))throw new TypeError(`${x}.${E}: expected a color`);w[E]=L}}let v=a.z;if(v!==void 0){if(typeof v!="number"||!Number.isInteger(v)||v<0||v>999)throw new TypeError(`${x}.z: expected an integer 0-999`);w.z=v}let j=a.margin;if(j!==void 0){if(typeof j!="number"||!Number.isFinite(j)||j<0||j>400)throw new TypeError(`${x}.margin: expected 0-400`);w.margin=j}for(let[E,I]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let L=a[E];if(L!==void 0){if(typeof L!="number"||!Number.isFinite(L)||L<0||L>I)throw new TypeError(`${x}.${E}: expected a sane number`);w[E]=L}}let $=a.opacity;if($!==void 0){if(typeof $!="number"||!Number.isFinite($)||$<0||$>100)throw new TypeError(`${x}.opacity: expected 0-100`);w.opacity=$}let q=a.fontFamily;if(q!==void 0){let E=O(q,`${x}.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(E))throw new TypeError(`${x}.fontFamily: expected a font family list`);w.fontFamily=E}return Object.keys(w).length?w:{}};for(let a of["tablet","mobile"]){let x=b[a];if(x===void 0)continue;let w=D(x,`slots.${t}[${o}].bp.${a}`),W=c(w,`slots.${t}[${o}].bp.${a}`),v=w.size;if(v!==void 0){let $=D(v,`slots.${t}[${o}].bp.${a}.size`),q={};for(let E of["w","h"]){let I=$[E];if(I!==void 0){if(typeof I!="number"||!Number.isFinite(I)||I<120||I>5e3)throw new TypeError(`slots.${t}[${o}].bp.${a}.size.${E}: expected 120-5000`);q[E]=I}}Object.keys(q).length&&(W.size=q)}let j=w.pos;if(j!==void 0){let $=D(j,`slots.${t}[${o}].bp.${a}.pos`),q=$.x,E=$.y,I=L=>typeof L=="number"&&Number.isFinite(L)&&Math.abs(L)<=4e3;if(!I(q)||!I(E))throw new TypeError(`slots.${t}[${o}].bp.${a}.pos: expected x/y within \xB14000`);W.pos={x:q,y:E}}Object.keys(W).length&&(f[a]=W)}Object.keys(f).length&&(u.bp=f)}return u}))}return r}function Ve(e){try{let n=D(e,"page"),r=oe(n,"title",{max:200}),t=ie(n,"theme",{max:40});if(t!==void 0&&!Object.keys(G).includes(t))throw new TypeError(`theme: "${t}" is not a known world`);let i=oe(n,"layout",{max:20}),s=De.find(y=>y===i);if(!s)throw new TypeError(`layout: "${i}" is not a known layout (expected one of ${De.join(" | ")})`);let o=ie(n,"description",{max:400}),d;if(n.palette!==void 0&&n.palette!==null){let y=D(n.palette,"palette");d={};for(let[u,R]of Object.entries(y)){if(typeof R!="string")throw new TypeError(`palette.${u}: expected a string, got ${typeof R}`);d[u]=R}}let p,C=n.design;if(C!=null){let y=D(C,"design"),u={},R=new Set,g=T=>T.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(y.textStyles!==void 0){let T=Q(y.textStyles,"design.textStyles");u.textStyles=T.map((P,S)=>{let l=D(P,`design.textStyles[${S}]`),h=O(l.name,`design.textStyles[${S}].name`,{max:60}),N=g(h);if(!N)throw new TypeError(`design.textStyles[${S}].name: expected a name with letters or digits`);if(R.has("ts:"+N))throw new TypeError(`design.textStyles[${S}].name: "${h}" collides with another token`);R.add("ts:"+N);let b={name:h};if(l.fontFamily!==void 0){let f=O(l.fontFamily,`design.textStyles[${S}].fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(f))throw new TypeError(`design.textStyles[${S}].fontFamily: expected a font family list`);b.fontFamily=f}for(let[f,c]of[["fontSize",200],["fontWeight",900]]){let a=l[f];if(a!==void 0){if(typeof a!="number"||!Number.isFinite(a)||a<=0||a>c)throw new TypeError(`design.textStyles[${S}].${f}: expected a sane positive number`);b[f]=a}}if(l.lineHeight!==void 0){let f=l.lineHeight;if(typeof f!="number"||!Number.isFinite(f)||f<.5||f>4)throw new TypeError(`design.textStyles[${S}].lineHeight: expected 0.5-4`);b.lineHeight=f}if(l.textColor!==void 0){let f=O(l.textColor,`design.textStyles[${S}].textColor`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$|^var\(--[a-z0-9-]+\)$/.test(f))throw new TypeError(`design.textStyles[${S}].textColor: expected a color, a role var, or a swatch var`);b.textColor=f}return b})}if(y.swatches!==void 0){let T=Q(y.swatches,"design.swatches");u.swatches=T.map((P,S)=>{let l=D(P,`design.swatches[${S}]`),h=O(l.name,`design.swatches[${S}].name`,{max:60}),N=g(h);if(!N)throw new TypeError(`design.swatches[${S}].name: expected a name with letters or digits`);if(R.has("sw:"+N))throw new TypeError(`design.swatches[${S}].name: "${h}" collides with another token`);R.add("sw:"+N);let b=O(l.color,`design.swatches[${S}].color`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(b))throw new TypeError(`design.swatches[${S}].color: expected a literal color`);return{name:h,color:b}})}Object.keys(u).length&&(p=u)}return{title:r,theme:t,layout:s,slots:xt(n.slots),...o!==void 0?{description:o}:{},...d!==void 0?{palette:d}:{},...p!==void 0?{design:p}:{}}}catch(n){throw n instanceof U?new TypeError(n.message):n}}var _=(e,n)=>({law:e,message:n});function wt(e){let n=[],r=e.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]??"";if(!r)return n;let t=r.match(/<header[\s>]/i);if(!t)return n;let i=r.slice(0,t.index??0);i=i.replace(/<style[^>]*>[\s\S]*?<\/style>/gi,"").replace(/<!--[\s\S]*?-->/g,""),i=i.replace(/<a class="skip-link"[\s\S]*?<\/a>/i,"");let s=i.replace(/<[^>]+>/g,"").trim();s.length>0&&n.push(_("header",`visible content precedes the header in the body: ${s.slice(0,60)}`));let o=r.slice(t.index??0).match(/<header[^>]*>/i)?.[0]??"";return/\sstyle="[^"]*(max-)?width\s*:/i.test(o)&&n.push(_("header","the header carries an inline width constraint \u2014 its width is grammar, not style")),n}function vt(e){let n=[],r=e.replace(/<script[\s\S]*?<\/script>/gi,"");return/<h1[\s>]/i.test(r)||n.push(_("document-king","no h1 in the static markup \u2014 the name of the page is injected by script")),/<a\s[^>]*href="#[^"]+"/i.test(r)||n.push(_("document-king","no in-page link in the static markup \u2014 navigation depends on script")),(r.match(/<p[\s>]/gi)??[]).length===0&&n.push(_("document-king","no prose in the static markup \u2014 the meaning is borrowed from script")),n}function $t(e){let n=(e.match(/<h1[\s>]/gi)??[]).length;return n===1?[]:[_("single-h1",`a page announces itself once; found ${n}`)]}function kt(e,n){let r=[],i=(n??[...e.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(o=>o[1]??"").join(`
`)).replace(/@layer\s+[a-z0-9-]+\s*\{/gi,""),s=[...e.matchAll(/data-component="([a-z0-9-]+)"/gi)].map(o=>o[1]??"");for(let o of new Set(s)){let d=new RegExp(`<[^>]*data-component="${o}"[^>]*>`,"i"),p=e.match(d)?.[0]??"",C=p.match(/\bid="([^"]+)"/i)?.[1]??"",y=(p.match(/\bclass="([^"]+)"/i)?.[1]??"").split(/\s+/).filter(Boolean);if(!/container-type\s*:\s*inline-size/.test(i)){r.push(_("container",`component "${o}" has no container-type: inline-size anywhere in the stylesheet`));continue}[...i.matchAll(/([^{}]+)\{[^}]*container-type[^}]*\}/g)].some(g=>{let T=g[1]??"";return T.includes(`data-component="${o}"`)||C&&T.includes(`#${C}`)||y.some(P=>T.includes(`.${P}`))})||r.push(_("container",`component "${o}" is not covered by a container-type rule`))}return r}var St=["https://wa.me/","https://www.instagram.com/","https://instagram.com/"];function zt(e){let n=[];for(let r of e.matchAll(/(?:src|href)="(https?:\/\/[^"]+)"/gi)){let t=r[1]??"";St.some(i=>t.startsWith(i))||n.push(_("offline",`external subresource: ${t.slice(0,80)}`))}return n}function Rt(e,n,r){try{let t=n(e);return r(e,t)===e?[]:[_("byte","apply(extract(html)) drifted from html \u2014 the incision is not surgical")]}catch(t){return[_("byte",`the round trip threw: ${String(t).slice(0,90)}`)]}}var ae={header:{statute:{id:"header",name:"The Header Stands Full Width",statement:"The header, if present, stands at the top of the body and takes the full width of the screen; its height is free, its width is grammar.",severity:"reject"},validate:e=>wt(e),checks:2},"document-king":{statute:{id:"document-king",name:"The Document Stays King",statement:"No script is ever required for a page to render its meaning; the static markup carries the name, the voice, the way in.",severity:"reject"},validate:e=>vt(e),checks:3},byte:{statute:{id:"byte",name:"The Byte Law",statement:"An edit that changes nothing writes nothing, and every edit proves its own incision: apply(extract(html)) is html, byte for byte.",severity:"reject"},validate:(e,n)=>Rt(e,n.byte.extract,n.byte.apply),checks:1,when:e=>!!e.byte},"single-h1":{statute:{id:"single-h1",name:"One Announcement",statement:"A page announces itself exactly once \u2014 one h1, no more, no fewer.",severity:"reject"},validate:e=>$t(e),checks:1},container:{statute:{id:"container",name:"Every Component Is a Container",statement:"Every declared component declares container-type: inline-size \u2014 the pot before the weather.",severity:"reject"},validate:(e,n)=>kt(e,n.css),checks:1},offline:{statute:{id:"offline",name:"The Offline Law",statement:"No external subresources; a page's meaning survives an airplane. WhatsApp and Instagram profile links are channels, not subresources.",severity:"reject"},validate:e=>zt(e),checks:2},"laws-over-taste":{statute:{id:"laws-over-taste",name:"Laws Override Taste",statement:"The laws reject; taste merely colors. Everything not forbidden is allowed, and the forbidden is small, argued, and tested.",severity:"reject"},validate:()=>[],checks:0}},Et=Object.values(ae).map(e=>e.statute),Gn=Object.values(ae).map(e=>({id:e.statute.id,name:e.statute.name,statement:e.statute.statement}));function He(e,n={}){let r=[],t=0;for(let i of Et){let s=ae[i.id];s.when&&!s.when(n)||(t+=s.checks,r.push(...s.validate(e,n)))}return{ok:r.length===0,violations:r,checks:t}}function Fe(e){let n;try{n=Ve(e)}catch(i){if(i instanceof TypeError)return{ok:!1,error:i.message};throw i}let r=Ie(n,Oe),t=He(r);return{ok:t.ok,html:r,violations:t.violations,checks:t.checks}}var lr=Object.fromEntries(Object.entries(G).map(([e,n])=>[e,n.label]));window.StudioEngine={composeHandler:Fe};})();
