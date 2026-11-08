(()=>{var l=class extends Error{};var q=e=>e.replaceAll("&#x27;","'").replaceAll("&#39;","'").replaceAll("&quot;",'"').replaceAll("&amp;","&"),j=e=>e.replaceAll("&","&amp;").replaceAll("'","&#x27;").replaceAll('"',"&quot;"),X=e=>e.replace(/\[([^\]]+)\]\((https?:[^\s)'"<>]+)\)/g,'<a href="$2" rel="noopener">$1</a>'),Z=e=>e.replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g,"[$2]($1)");function G(e,t,n){throw new l(`component "${e}" drifted in ${t}: ${n}`)}function oe(e,t,n,i){let r=e.match(new RegExp(t.source,t.flags.replace("g","")));return r||G(n,i,"region not found"),r[0]}var ye=["site","stack"],xe=/<header class="site[^"]*">[\s\S]*?<\/header>/,wt=/<span class="brand-mark">([^<]*)<\/span>/,kt=/<span><strong>([\s\S]*?)<\/strong><br>/,vt=/<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">([^<]*)<\/small>/,$t=/<a class="brand" href="([^"]*)">/,St=/<nav class="site-nav" aria-label="([^"]*)">/,zt=/<a href="([^"]*)">([^<]*)<\/a>/g;function we(e,t){return oe(e,xe,"navbar",t)}function Ct(e,t){let n=xe.test(e)&&e.match(/^<header/)?.index===0?e:we(e,t),i=(g,S)=>{let k=n.match(g);return(!k||k[1]===void 0)&&G("navbar",t,`field "${S}" not found`),k[1]},r=n.match(St);r||G("navbar",t,'field "nav" not found');let c=r.index+r[0].length,o=n.indexOf("</nav>",c);o<0&&G("navbar",t,'field "nav" not closed');let u=[...n.slice(c,o).matchAll(zt)].map(g=>({href:q(g[1]),label:q(g[2])}));return u.length||G("navbar",t,"nav has no links"),{brandHref:q(i($t,"brand href")),mark:q(i(wt,"mark")),name:q(i(kt,"name")),craftUpper:q(i(vt,"craft")),navLabel:q(r[1]),links:u}}function Tt(e){let t=e.links.map(n=>`<a href="${j(n.href)}">${j(n.label)}</a>`).join("");return`<header class="site">
  <a class="brand" href="${j(e.brandHref)}"><span class="brand-mark">${j(e.mark)}</span>
    <span><strong>${j(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${j(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${j(e.navLabel)}">
    ${t}
  </nav>
</header>`}function Rt(e){let t=e.links.map(i=>`<a href="${j(i.href)}">${j(i.label)}</a>`).join("");return`<header class="site stack">
  <style>header.site.stack{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}header.site.stack .site-nav{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}</style>
  <a class="brand" href="${j(e.brandHref)}"><span class="brand-mark">${j(e.mark)}</span>
    <span><strong>${j(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${j(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${j(e.navLabel)}">
    ${t}
  </nav>
</header>`}function be(e,t="site"){return t==="site"?Tt(e):t==="stack"?Rt(e):G("navbar","(render)",`unknown variant "${t}" (known: ${ye.join(", ")})`)}var ke={kind:"navbar",variants:ye,tokens:["--soft"],extract:Ct,render:be,apply(e,t,n,i="site"){let r=we(e,n),c=be(t,i);return r===c?e:e.replace(r,()=>c)}};var Et=(e,t)=>`<style>[data-component="${e}"]{container-type:inline-size;display:block}</style>
<div data-component="${e}">
${t}
</div>`,ae=(e,t,n,i,r,c,o)=>({kind:e,name:t,category:n,variants:i,propSpecs:r,defaults:c,render:(u,g)=>Et(e,o.render(u,g)),extract:(u,g)=>o.extract(u,g??"catalog")});var At=`<style>
[data-component="navbar"]{border-bottom:1px solid var(--line,rgba(0,0,0,.15));padding:14px 20px;display:flex;align-items:baseline;gap:14px}
[data-component="navbar"] .brand{text-decoration:none;font-family:var(--display,Georgia,serif);font-size:1.05rem}
[data-component="navbar"] .brand strong{font-weight:650}
[data-component="navbar"] nav{margin-inline-start:auto;display:flex;gap:10px}
[data-component="navbar"] nav a{text-decoration:none;font-family:var(--label,system-ui,sans-serif);font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;color:var(--soft,rgba(0,0,0,.6))}
[data-component="navbar"] nav a:hover{color:var(--accent,currentColor)}
</style>`,ve=(()=>{let e=ae("navbar","Navigation","Headers",["site","stack"],[{name:"name",tier:"recommended",type:"text",label:"Business name",description:"The business name the header opens every page with."},{name:"links",tier:"recommended",type:"list",label:"Nav items",item:{name:"link",tier:"recommended",type:"text",label:"Link",description:"One menu entry \u2014 the label shown in the nav and the anchor it opens."},description:"The menu across the top, in order \u2014 each entry's label and the section it scrolls to."},{name:"craftUpper",tier:"advanced",type:"text",label:"Craft line (small caps)",description:"The small-caps craft line beside the name \u2014 the trade, in capitals."}],()=>({brandHref:"#top",mark:"YM",name:"Your Business Name",craftUpper:"YOUR CRAFT LINE",navLabel:"Site",links:[{label:"Story",href:"#story"}]}),ke),t=e.render;return e.render=(n,i)=>At+t(n,i),e})();var ie=["atelier","centered","split","editorial","ledger"],Ot={atelier:"section.hero.atelier{display:flex;flex-direction:column;gap:30px;max-width:760px}",centered:"section.hero.centered{display:flex;flex-direction:column;align-items:center;text-align:center}",split:"section.hero.split{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}",editorial:"section.hero.editorial{display:grid;gap:34px}",ledger:"section.hero.ledger{display:grid;gap:26px;border-left:3px solid var(--accent);padding-left:26px}"},Lt=/<section class="hero[^"]*">[\s\S]*?<\/section>/,Pt=/<p class="kicker">([\s\S]*?)<\/p>/,It=/<h1>([\s\S]*?)<\/h1>/,Nt=/<p class="lede">([\s\S]*?)<\/p>/,jt=/<div class="facts mono">\s*<span>([\s\S]*?)<\/span>/,Dt=/<a class="(btn[^"]*)" href="([^"]*)">([^<]*)<\/a>/g;function $e(e,t){return oe(e,Lt,"hero",t)}function Se(e,t){let n=/<section class="hero/.test(e)&&/^<section class="hero/.test(e.trim())?e:$e(e,t),i=n.match(/<section class="(hero[^"]*)"/)?.[1];i||G("hero",t,"section class not found");let r=i.split(/\s+/);(r[0]!=="hero"||r.length!==2)&&G("hero",t,`class "${i}" is not "hero <variant>"`);let c=ie.find(g=>g===r[1]);c||G("hero",t,`unknown variant "${r[1]}"`);let o=(g,S)=>{let k=n.match(g);return(!k||k[1]===void 0)&&G("hero",t,`field "${S}" not found`),k[1]},u=[...n.matchAll(Dt)].map(g=>({cls:q(g[1]),href:g[2],label:q(g[3])}));return u.length||G("hero",t,"no actions found"),{variant:c,veil:n.includes('class="hero-veil"'),kicker:q(o(Pt,"kicker")),headline:q(o(It,"headline")),lede:q(Z(o(Nt,"lede"))),credentials:q(o(jt,"credentials")),actions:u}}function ze(e){let t=e.actions.map(i=>`      <a class="${j(i.cls)}" href="${i.href}">${j(i.label)}</a>`).join(`
`),n=e.veil?`      <div class="hero-veil" aria-hidden="true"></div>
`:"";return`<section class="hero ${e.variant}">
`+n+`    <p class="kicker">${j(e.kicker)}</p>
    <h1>${j(e.headline)}</h1>
    <p class="lede">${X(j(e.lede))}</p>
    <div class="facts mono">
      <span>${j(e.credentials)}</span>
    </div>
    <div class="actions">
${t}
    </div>
  </section>`}function Ce(e){let t=`<style>${Ot[e.variant]}</style>`;return ze(e).replace(`<section class="hero ${e.variant}">
`,`<section class="hero ${e.variant}">
      ${t}
`)}function Ht(e,t){return Se(e,t).variant}function Ft(e,t,n,i){let r=i??t.variant;ie.includes(r)||G("hero",n,`unknown variant "${r}" (known: ${ie.join(", ")})`);let c=$e(e,n);if(Ht(c,n)===r)return e;let o=Ce({...t,variant:r});return c===o?e:e.replace(c,()=>o)}var Te={kind:"hero",variants:ie,tokens:["--accent","--soft"],extract:Se,render:(e,t)=>{let n=t??e.variant;return ie.includes(n)||G("hero","(render)",`unknown variant "${t}"`),Ce({...e,variant:n})},apply:(e,t,n,i)=>Ft(e,t,n,i),renderShipped:ze};var Mt={arch:'<svg viewBox="0 0 400 500" style="right:4%;top:12%;width:min(38%,340px);opacity:.9" aria-hidden="true"><path d="M200 40 C 90 40 40 140 40 250 L 40 460 L 360 460 L 360 250 C 360 140 310 40 200 40 Z" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".55"/><path d="M200 80 C 120 80 80 160 80 255 L 80 460" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".35"/><circle cx="200" cy="190" r="52" fill="var(--accent)" opacity=".12"/><circle cx="200" cy="190" r="26" fill="var(--accent)" opacity=".2"/></svg>',sun:'<svg viewBox="0 0 300 300" style="right:6%;top:8%;width:min(30%,260px)" aria-hidden="true"><circle cx="150" cy="150" r="70" fill="var(--accent)" opacity=".14"/><circle cx="150" cy="150" r="46" fill="var(--accent)" opacity=".2"/><line x1="150" y1="14" x2="150" y2="46" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="150" y1="254" x2="150" y2="286" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="14" y1="150" x2="46" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="254" y1="150" x2="286" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="54" y1="54" x2="77" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="223" y1="223" x2="246" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="246" y1="54" x2="223" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="77" y1="223" x2="54" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/></svg>',waves:'<svg viewBox="0 0 600 240" style="left:0;bottom:0;width:100%;opacity:.5" aria-hidden="true" preserveAspectRatio="none"><path d="M0 160 C 100 100 200 220 300 160 C 400 100 500 220 600 160 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".08"/><path d="M0 190 C 100 130 200 250 300 190 C 400 130 500 250 600 190 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".12"/><path d="M0 120 C 100 60 200 180 300 120 C 400 60 500 180 600 120" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".3"/></svg>',grid:'<svg viewBox="0 0 400 400" style="right:4%;top:10%;width:min(32%,300px);opacity:.5" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="70" y1="0" x2="70" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="140" y1="0" x2="140" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="210" y1="0" x2="210" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="280" y1="0" x2="280" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="350" y1="0" x2="350" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="70" x2="400" y2="70" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="140" x2="400" y2="140" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="210" x2="400" y2="210" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="280" x2="400" y2="280" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="350" x2="400" y2="350" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><circle cx="210" cy="210" r="90" fill="none" stroke="var(--accent)" stroke-width="1.4" opacity=".5"/><circle cx="210" cy="210" r="60" fill="var(--accent)" opacity=".08"/></svg>'},Bt={atelier:"arch",centered:"sun",split:"grid",editorial:"waves",ledger:"grid"},Re=(()=>{let e=ae("hero","Hero Section","Sections",["atelier","centered","split","editorial","ledger"],[{name:"headline",tier:"recommended",type:"text",label:"Headline",description:"The page's opening line \u2014 the largest words on the site, set as the h1."},{name:"actions",tier:"recommended",type:"list",label:"Buttons",item:{name:"action",tier:"recommended",type:"text",label:"Button",description:"One call-to-action - the label on the button and where it points."},description:"The hero call-to-action buttons, in order."},{name:"lede",tier:"recommended",type:"longtext",label:"Lede",description:"The sentence under the headline \u2014 what you do, in one breath."},{name:"variant",tier:"recommended",type:"enum",label:"Chrome",options:["atelier","centered","split","editorial","ledger"],description:"Which chrome dresses the hero \u2014 the layout and ornament the headline sits in."},{name:"veil",tier:"advanced",type:"enum",label:"Veil",options:["on","off"],description:"A soft accent glow layered behind the headline \u2014 'off' keeps the background plain."}],()=>({variant:"atelier",veil:!1,kicker:"THE MAKING",headline:"Rooms that hold lives.",lede:"Measured, made, handed over.",credentials:"SINCE 2012",actions:[{cls:"btn primary",href:"#contact",label:"Begin with a plan"}]}),Te),t=e.render;return e.render=(n,i)=>{let r=t(n,i),c=i??n.variant??"atelier",o=Mt[Bt[c]??"arch"]??"";return r.replace(/(<section class="hero [^"]*">)/,`$1
      <div class="hero-art">${o}</div>`)},e})();var Y={xs:480,sm:768,md:1024,lg:1280,xl:1536};var s=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),m=e=>e.split("&quot;").join('"').split("&lt;").join("<").split("&gt;").join(">").split("&amp;").join("&"),Ee=e=>String(e).replace(/\B(?=(\d{3})+(?!\d))/g,","),I=(e,t)=>`<style>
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
    @media (max-width: ${Y.xs}px) { & { padding-inline: 2px; } }
  }
}
@layer nn-${e} {
${t}
}
</style>
<section class="nn-${e}" data-component="${e}">`,w=e=>"</section>";var Wt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title, shown with the chapter marker."},{name:"stats",tier:"recommended",type:"enum",label:"Stat rows",options:["two","three"],description:"How many rows the strip carries \u2014 two for a quiet practice, three when the numbers earn the space."},{name:"numeralScale",tier:"advanced",type:"range",label:"Numeral size (rem)",range:[1.6,3.4],step:.1,unit:"rem",description:"How large the stat numerals render, in rem."}],Ae={kind:"proof",name:"Stats",category:"Sections",variants:["rows"],propSpecs:Wt,defaults:()=>({heading:"The practice",stats:[{value:"8,145",label:"people follow the work"},{value:"73",label:"reels published"}]}),render:(e,t)=>{if(t!==void 0&&t!=="rows")throw new l(`citizen "proof": unknown variant "${t}" (known: "rows")`);let n=e,i=(n.stats??[]).map(r=>`    <p class="proof-row"><strong>${s(r.value)}</strong><span>${s(r.label)}</span></p>`).join(`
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
  @media (max-width: ${Y.xs}px) { & .proof-row { gap: 10px; } }
}`)+`
  <h2 class="band-title">${s(n.heading)}</h2>
${i}
${w("proof")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new l(`citizen "proof" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<p class="proof-row"><strong>([^<]*)<\/strong><span>([^<]*)<\/span><\/p>/g)].map(i=>({value:m(i[1]??""),label:m(i[2]??"")}));return{heading:t,stats:n}}};var Vt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The section's title, drawn above the chapters with the marker beneath it."},{name:"chapters",tier:"recommended",type:"longtext",label:"Chapters",description:"The chapter bodies \u2014 each heading in small caps, its lines of prose beneath."},{name:"chapterMarker",tier:"advanced",type:"enum",label:"Chapter marker",options:["tick","none"],description:"The short accent tick under the title \u2014 'none' hides it for a quieter section."}],Oe={kind:"story",name:"Text Section",category:"Sections",variants:["chapters"],propSpecs:Vt,defaults:()=>({heading:"How we work",chapters:[{heading:"The making",lines:["A measured survey first.","Nothing is bought before the plan is agreed on paper."]}]}),render:(e,t)=>{if(t!==void 0&&t!=="chapters")throw new l(`citizen "story": unknown variant "${t}" (known: "chapters")`);let n=e,i=n.chapterMarker==="none"?"display:none":'content:"";height:1px;flex:0 0 44px;background:var(--accent-soft,rgba(0,0,0,.15))',r=(n.chapters??[]).map(c=>`    <h3>${s(c.heading)}</h3>
${(c.lines??[]).map(o=>`    <p>${X(s(o))}</p>`).join(`
`)}`).join(`
`);return I("story",`.nn-story {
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
${w("story")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new l(`citizen "story" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<h3>([^<]*)<\/h3>\n((?: {4}<p>[\s\S]*?<\/p>\n?)+)/g)].map(i=>({heading:m(i[1]??""),lines:[...(i[2]??"").matchAll(/<p>([\s\S]*?)<\/p>/g)].map(r=>m(Z(r[1]??"")))}));return{heading:t,chapters:n}}};var Ut=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The promise line above the ledger \u2014 what the practice takes on."},{name:"items",tier:"recommended",type:"longtext",label:"Ledger entries",description:"Each entry is a name over a line: the service in small caps, its one-sentence description below."},{name:"accentEdge",tier:"advanced",type:"enum",label:"Entry edge",options:["bottom","left"],law:"laws-over-taste",description:"Where the accent rule sits \u2014 a hairline under each entry, or a bar down the name's left edge."}],Le={kind:"ledger",name:"Services List",category:"Sections",variants:["ledger"],propSpecs:Ut,defaults:()=>({heading:"What we take on",items:[{name:"Full homes",line:"Concept to handover, one accountable team."}]}),render:(e,t)=>{if(t!==void 0&&t!=="ledger")throw new l(`citizen "ledger": unknown variant "${t}" (known: "ledger")`);let n=e,i=n.accentEdge==="left"?".nn-ledger dt{border-inline-start:3px solid var(--accent,currentColor);padding-inline-start:10px}":".nn-ledger dd{border-bottom:1px solid var(--line,rgba(0,0,0,.12));padding-bottom:16px}",r=(n.items??[]).map(c=>`      <dt>${s(c.name)}</dt>
      <dd>${s(c.line)}</dd>`).join(`
`);return I("ledger",`.nn-ledger {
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
${w("ledger")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new l(`citizen "ledger" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<dt>([^<]*)<\/dt>\n {6}<dd>([^<]*)<\/dd>/g)].map(i=>({name:m(i[1]??""),line:m(i[2]??"")}));return{heading:t,items:n}}};var ce=["grid","masonry","carousel"],_t=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The gallery's title, set above the reel grid."},{name:"reels",tier:"recommended",type:"longtext",label:"Reel paths",description:"Reel paths from your media folder, one per line \u2014 each video shows 4:5 inside the grid."},{name:"quotes",tier:"recommended",type:"longtext",label:"Quotes",description:"Captions worth keeping \u2014 each shows its text, the like count, and the month posted."},{name:"columns",tier:"advanced",type:"number",label:"Grid columns",range:[1,3],description:"How many reels share a row \u2014 one stacked column up to three abreast; in the carousel, how many show per view."},{name:"autoplay",tier:"advanced",type:"enum",label:"Autoplay",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 the strip drifts a reel at a time until the visitor hovers or focuses it."},{name:"arrows",tier:"advanced",type:"enum",label:"Arrows",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 prev and next arrows ride the strip; without script it still scrolls by wheel or touch."}],Pe="  & video { width: 100%; aspect-ratio: 4/5; object-fit: cover; display: block; border-radius: 4px; border: 1px solid var(--line, rgba(0,0,0,.12)); background: var(--card, transparent); }",Ie="  & .reel-quote { margin: 22px 0 0; & blockquote { margin: 0 0 6px; font-style: italic; } & figcaption { font-family: var(--label, system-ui, sans-serif); font-size: 11.5px; letter-spacing: .12em; color: var(--soft, rgba(0,0,0,.55)); } }",Ne={kind:"feed",name:"Gallery",category:"Media",variants:[...ce],propSpecs:_t,defaults:()=>({heading:"From the feed",reels:[],quotes:[{text:"A caption worth reading, from the real feed.",likes:12,when:"Jul 2026"}],autoplay:"off",arrows:"off"}),render:(e,t)=>{let n=t??"grid";if(!ce.includes(n))throw new l(`citizen "feed": unknown layout "${t}" (known: ${ce.join(", ")})`);let i=e,r=Math.min(Math.max(i.columns??2,1),3),c=H=>String(H??"off")==="on",o=c(i.autoplay),u=c(i.arrows),g=(i.reels??[]).map((H,W)=>`        <figure class="reel">
          <video controls muted playsinline preload="metadata" aria-label="${s(i.reelLabels?.[W]||`Reel ${W+1}`)}">
            <source src="${s(H)}" type="video/mp4">
          </video>
        </figure>`).join(`
`),S=(i.quotes??[]).map(H=>`      <figure class="reel-quote">
        <blockquote><p>${s(H.text)}</p></blockquote>
        <figcaption>&#9825; ${Ee(H.likes)} &middot; ${s(H.when)}</figcaption>
      </figure>`).join(`
`),k="",v="";if(n==="grid")k=`  & .reel-grid {
    --nn-feed-cols: ${r};
    display: grid;
    gap: 18px;
    grid-template-columns: repeat(var(--nn-feed-cols), 1fr);
    @container (max-width: 559px) { & { grid-template-columns: 1fr; } }
    @media (max-width: ${Y.xs}px) { & { gap: 12px; } }
  }
  & .reel { margin: 0; }`,v=`  <h2 class="band-title">${s(i.heading)}</h2>
  <div class="reel-grid">
${g}
  </div>
${S}`;else if(n==="masonry")k=`  & .reel-grid {
    --nn-feed-cols: ${r};
    column-count: var(--nn-feed-cols);
    column-gap: 18px;
    @container (max-width: 559px) { & { column-count: 1; } }
  }
  & .reel { margin: 0 0 18px; break-inside: avoid; }`,v=`  <h2 class="band-title">${s(i.heading)}</h2>
  <div class="reel-grid">
${g}
  </div>
${S}`;else{k=`  & .car { position: relative; }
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
`:""}  & .reel { margin: 0; }`;let W=u?`  <button class="car-arrow car-prev" type="button" aria-label="Previous reels">\u2039</button>
  <button class="car-arrow car-next" type="button" aria-label="Next reels">\u203A</button>
`:"",L="";if(u||o){let b=[];u&&b.push('document.addEventListener("click",function(e){var b=e.target.closest?e.target.closest(".nn-feed .car-arrow"):null;if(!b)return;var st=b.closest(".nn-feed").querySelector(".car-strip");var t=st?st.querySelector(".reel"):null;if(t)st.scrollBy({left:(b.classList.contains("car-prev")?-1:1)*(t.getBoundingClientRect().width+18),behavior:"smooth"});});'),o&&b.push('setInterval(function(){if(s.matches(":hover")||s.matches(":focus-within"))return;var t=s.querySelector(".reel");if(!t)return;var m=s.scrollWidth-s.clientWidth;if(m<=0)return;var n=s.scrollLeft+t.getBoundingClientRect().width+18;s.scrollTo({left:n>m?0:n,behavior:"smooth"});},4000);'),L=`  <script>(function(){var f=document.currentScript.closest(".nn-feed");var s=f?f.querySelector(".car-strip"):null;if(!s)return;${b.join("")}})();<\/script>
`}return v=`  <h2 class="band-title">${s(i.heading)}</h2>
  <div class="car${o?" car-play":""}">
  <div class="car-strip">
${g}
  </div>
${W}</div>
${S}`,I("feed",`.nn-feed {
${k}
${Pe}
${Ie}
}`)+`
${v}
${L}${w("feed")}`}return I("feed",`.nn-feed {
${k}
${Pe}
${Ie}
}`)+`
${v}
${w("feed")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new l(`citizen "feed" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<source src="([^"]+)" type="video\/mp4">/g)].map(g=>g[1]??""),i=[...e.matchAll(/<video [^>]*aria-label="([^"]*)">/g)].map(g=>m(g[1]??"")),r=[...e.matchAll(/<blockquote><p>([\s\S]*?)<\/p><\/blockquote>\s*<figcaption>&#9825; ([\d,]+) &middot; ([^<&]+)<\/figcaption>/g)].map(g=>({text:m((g[1]??"").replace(/<br\s*\/?>/g,`
`)),likes:Number((g[2]??"0").replace(/,/g,"")),when:(g[3]??"").trim()})),c=Number(e.match(/--nn-feed-cols:\s*(\d+)/)?.[1]??2),o=e.includes("car-play")?"on":"off",u=e.includes("car-arrow")?"on":"off";return{heading:t,reels:n,reelLabels:i,quotes:r,columns:c,autoplay:o,arrows:u}}};var qt=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the booking form."},{name:"note",tier:"recommended",type:"longtext",label:"Intro note",description:"The one-line promise under the title \u2014 what writing in earns the visitor."},{name:"cta",tier:"recommended",type:"text",label:"Button text",description:"The submit button's text \u2014 the words the visitor presses to send the form."},{name:"whatsapp",tier:"recommended",type:"text",label:"WhatsApp digits",description:"The number the WhatsApp link dials \u2014 digits only."},{name:"fieldStyle",tier:"advanced",type:"enum",label:"Field style",options:["boxed","underline"],law:"laws-over-taste",description:"How the fields draw \u2014 a boxed outline the eye can rest on (the default), or the quiet underline for bands that want to disappear."}],je={kind:"contact",name:"Contact Form",category:"Forms",variants:["form"],propSpecs:qt,defaults:()=>({heading:"Say hello",note:"Write two lines \u2014 the reply comes the same day.",cta:"Say hello",whatsapp:"919876543210"}),render:(e,t)=>{if(t!==void 0&&t!=="form")throw new l(`citizen "contact": unknown variant "${t}" (known: "form")`);let n=e;return I("contact",`.nn-contact {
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
    <p>${X(s(n.note))}</p>
    <form class="book-form" novalidate>
      <label class="form-label" for="nn-contact-name">Your name</label>
      <input class="form-field ${n.fieldStyle==="underline"?"is-underline":"is-boxed"}" id="nn-contact-name" name="name" type="text" aria-describedby="nn-contact-error" required>
      <label class="form-label" for="nn-contact-need">What do you need</label>
      <input class="form-field ${n.fieldStyle==="underline"?"is-underline":"is-boxed"}" id="nn-contact-need" name="need" type="text" aria-describedby="nn-contact-error" required>
      <output class="form-error" id="nn-contact-error" role="alert"></output>
      <button class="form-submit" type="submit">${s(n.cta)}</button>
    </form>
    <p class="book-alt">Prefer to write directly? <a href="https://wa.me/${s(n.whatsapp)}">WhatsApp us</a>.</p>
${w("contact")}`},extract:e=>{if(!e.includes('class="book-form"'))throw new l(`citizen "contact" extract: the class="book-form" anchor is missing \u2014 this markup is not this citizen's render`);return{heading:m(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),note:m(Z(e.match(/<\/h2>\s*<p>([\s\S]*?)<\/p>/)?.[1]??"")),cta:m(e.match(/<button class="form-submit"[^>]*>([^<]+)<\/button>/)?.[1]??""),whatsapp:e.match(/https:\/\/wa\.me\/(\d+)/)?.[1]??"",fieldStyle:e.match(/class="form-field is-(\w+)"/)?.[1]==="underline"?"underline":void 0}}};var Gt=[{name:"mark",tier:"recommended",type:"text",label:"Footer mark",description:"The closing line of every page \u2014 the studio's name and city, in soft ink."},{name:"phone",tier:"recommended",type:"text",label:"Phone",description:"The number shown at the close, linked to WhatsApp with the same digits."},{name:"igHandle",tier:"advanced",type:"text",label:"Instagram handle",description:"The Instagram profile linked after the phone \u2014 the handle without the @."}],De={kind:"footer",name:"Footer",category:"Footer",variants:["closing"],propSpecs:Gt,defaults:()=>({mark:"The Studio \xB7 The City",phone:"+91 98765 43210",igHandle:"thestudio"}),render:(e,t)=>{if(t!==void 0&&t!=="closing")throw new l(`citizen "footer": unknown variant "${t}" (known: "closing")`);let n=e,i=n.phone.replace(/\D/g,""),r=n.igHandle?` &middot; <a class="foot-ig" href="https://www.instagram.com/${s(n.igHandle)}/">@${s(n.igHandle)}</a>`:"";return`<style>
.nn-footer{container-type:inline-size;display:block;border-top:1px solid var(--line,rgba(0,0,0,.15));padding:34px 20px 52px;color:var(--soft,rgba(0,0,0,.55));font-size:13.5px}
.nn-footer p{margin:0 0 8px}
.nn-footer a{color:inherit}
</style>
<footer class="nn-footer" data-component="footer">
  <p class="foot-mark">${s(n.mark)}</p>
  <p class="foot-links">WhatsApp <a class="foot-tel" href="https://wa.me/${i}">${s(n.phone)}</a>${r}</p>
</footer>`},extract:e=>{if(!e.includes('class="foot-mark"'))throw new l(`citizen "footer" extract: the class="foot-mark" anchor is missing \u2014 this markup is not this citizen's render`);return{mark:m(e.match(/class="foot-mark">([^<]*)<\/p>/)?.[1]??""),phone:m(e.match(/class="foot-tel"[^>]*>([^<]+)<\/a>/)?.[1]??""),igHandle:e.match(/class="foot-ig" href="https:\/\/www\.instagram\.com\/([^"/]+)\/">/)?.[1]??""}}};var le=["free","arch","circle"],Jt=[{name:"src",tier:"recommended",type:"media",label:"Picture",accept:["image/jpeg","image/png","image/webp","image/gif"],description:"The picture: upload from your device (embedded, works everywhere), a site path (assets/studio/\u2026 or instagram/\u2026), or a data URL. No https:// links \u2014 the offline law keeps the page alive on a plane."},{name:"alt",tier:"recommended",type:"text",label:"Alt text",required:!0,description:"What the picture shows, in words \u2014 the honesty law. An unnamed picture does not enter the page; say what a visitor would see."},{name:"shape",tier:"recommended",type:"enum",label:"Shape",options:[...le],description:"The frame the picture wears \u2014 free stands square, arch carries the house's rounded vault, circle rounds it to a coin."},{name:"focal",tier:"advanced",type:"text",label:"Focal point",description:"Where the picture's centre sits when the shape must crop it \u2014 'X% Y%'; '50% 30%' keeps a face high inside the arch."}],He={kind:"image",name:"Image",category:"Media",variants:["frame"],propSpecs:Jt,defaults:()=>({src:"",alt:"The picture's name, in one honest line.",shape:"arch",focal:""}),render:(e,t)=>{if(t!==void 0&&t!=="frame")throw new l(`citizen "image": unknown variant "${t}" (known: "frame")`);let n=e,i=le.includes(n.shape)?n.shape:void 0;if(!i)throw new l(`citizen "image": unknown shape "${String(n.shape)}" (known: ${le.join(", ")})`);let r=String(n.alt??""),c=String(n.focal??"").trim(),o=c?` style="object-position: ${s(c)}"`:"",u=String(n.src??"").trim()===""?`  <figure class="pic shape-${i} pic-empty" role="img" aria-label="${s(r)}"></figure>`:`  <figure class="pic shape-${i}">
    <img src="${s(n.src)}" alt="${s(r)}" loading="lazy"${o}>
  </figure>`;return I("image",`.nn-image {
  & .pic { margin: 0; }
  & .pic img, & .pic.pic-empty { width: 100%; display: block; object-fit: cover; }
  & .shape-free img, & .shape-free.pic-empty { aspect-ratio: 4/3; border-radius: 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-arch img, & .shape-arch.pic-empty { aspect-ratio: 3/4; border-radius: 999px 999px 6px 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-circle img, & .shape-circle.pic-empty { aspect-ratio: 1/1; border-radius: 50%; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .pic-empty {
    background: repeating-linear-gradient(45deg, transparent 0 9px, var(--accent-soft, rgba(0,0,0,.05)) 9px 18px);
  }
  @media (max-width: ${Y.xs}px) { & .pic { margin-inline: 2px; } }
}`)+`
${u}
${w("image")}`},extract:(e,t)=>{let n=t??"catalog";if(!e.includes('data-component="image"'))throw new l(`citizen "image" extract [${n}]: the data-component="image" anchor is missing \u2014 this markup is not this citizen's render`);let i=e.match(/<figure[^>]*class="pic shape-(free|arch|circle)/)?.[1];if(!i)throw new l(`citizen "image" extract [${n}]: no shape class found \u2014 this markup is not this citizen's render`);let r=e.match(/<img ([^>]*)>/)?.[1]??"",c=(S,k)=>S.match(new RegExp(`${k}="([^"]*)"`))?.[1],o=c(r,"alt")??e.match(/aria-label="([^"]*)"/)?.[1]??"",u=c(r,"src")??"",g=(e.match(/object-position:\s*([^"]+)/)?.[1]??"").trim();return{src:m(u),alt:m(o),shape:i,focal:m(g)}}};var de=["p","h2","h3","h4"],Yt=[{name:"text",tier:"recommended",type:"longtext",label:"Text",description:"The paragraph itself \u2014 [label](https://url) makes a link, the DESIGN group sets its type."},{name:"tag",tier:"advanced",type:"enum",label:"Tag",options:[...de],description:"Which element carries it \u2014 p for prose, h2/h3/h4 for a heading (the page's one h1 stays the hero's)."}],Fe={kind:"text",name:"Text",category:"Basics",variants:["block"],propSpecs:Yt,defaults:()=>({text:"Write here \u2014 one honest paragraph.",tag:"p"}),render:(e,t)=>{if(t!==void 0&&t!=="block")throw new l(`citizen "text": unknown variant "${t}" (known: "block")`);let n=e,i=de.includes(n.tag)?n.tag:"p";return I("text",`& .nn-text-body { margin: 0; }
`)+`
  <div class="nn-text"><${i} class="nn-text-body">${X(s(n.text))}</${i}></div>
${w("text")}`},extract:e=>{let t=e.match(/<div[^>]*class="[^"]*nn-text[^"]*"[^>]*><(p|h2|h3|h4)[^>]*>([\s\S]*?)<\/\1><\/div>/);if(!t)throw new l(`citizen "text" extract: the class="nn-text" anchor is missing \u2014 this markup is not this citizen's render`);return{text:m(Z(t[2]??"")),tag:de.includes(t[1]??"")?t[1]:"p"}}},Kt=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The words on the button."},{name:"href",tier:"recommended",type:"text",label:"Points to",description:"Where it opens \u2014 an anchor (#section) or a path (/page)."}],Me={kind:"button",name:"Button",category:"Basics",variants:["cta"],propSpecs:Kt,defaults:()=>({label:"Say hello",href:"#contact"}),render:(e,t)=>{if(t!==void 0&&t!=="cta")throw new l(`citizen "button": unknown variant "${t}" (known: "cta")`);let n=e;return I("button",`& .btn { display: inline-block; margin: 0; }
`)+`
  <div class="nn-button"><a class="btn" href="${s(n.href)}">${s(n.label)}</a></div>
${w("button")}`},extract:e=>{let t=e.match(/<div[^>]*class="[^"]*nn-button[^"]*"[^>]*>\s*<a[^>]*class="[^"]*\bbtn\b[^"]*"\s+href="([^"]*)">([^<]*)<\/a>\s*<\/div>/);if(!t)throw new l(`citizen "button" extract: the class="nn-button" anchor is missing \u2014 this markup is not this citizen's render`);return{href:m(t[1]??""),label:m(t[2]??"")}}},Be={kind:"box",name:"Box",category:"Basics",variants:["area"],propSpecs:[],defaults:()=>({}),render:(e,t)=>{if(t!==void 0&&t!=="area")throw new l(`citizen "box": unknown variant "${t}" (known: "area")`);return I("box",`& { min-height: 120px; }
`)+w("box")},extract:e=>{if(!/<section[^>]*class="[^"]*\bnn-box\b/.test(e))throw new l(`citizen "box" extract: the class="nn-box" anchor is missing \u2014 this markup is not this citizen's render`);return{}}};var Q=e=>[{name:"label",tier:"recommended",type:"text",label:"Label",description:`The ${e}'s label, above the field.`},{name:"placeholder",tier:"recommended",type:"text",label:"Placeholder",description:"The hint inside the empty field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],M=(e,t)=>I("ui-"+e,t),B=`& .ui-label { display: block; font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); margin-bottom: 8px; }
  & .ui-field { width: 100%; box-sizing: border-box; font: inherit; color: inherit; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; padding: 10px 12px; }
  & .ui-field:focus { outline: none; border-color: var(--accent, currentColor); box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent, currentColor) 18%, transparent); }
  & .ui-help { font-size: .8rem; color: var(--soft, rgba(0,0,0,.5)); margin-top: 6px; }
  & .ui-row { display: flex; align-items: center; gap: 10px; }
  & .ui-row .ui-label { margin: 0; text-transform: none; font-size: .95rem; letter-spacing: 0; }
  & .ui-row .ui-field { width: auto; } /* a checkbox must not stretch across the row */`,Xt=[...Q("input"),{name:"required",tier:"advanced",type:"enum",label:"Required",options:["off","on"],description:"Marks the field required \u2014 the browser enforces it when a Submit pairs."}],U=(e,t)=>{let n=e.indexOf('class="nn-'+t+'"'),i=e.indexOf("<div",n),r=0,c=i;for(;c<e.length;){let o=e.indexOf("<div",c),u=e.indexOf("</div>",c);if(u===-1)break;if(o!==-1&&o<u){r++,c=o+4;continue}if(r--,c=u+6,r===0)return e.slice(i,u+6)}return e.slice(i)},K=e=>m((e.match(/<label[^>]*>([\s\S]*?)<\/label>/)??["",""])[1]??""),J=e=>m((e.match(/<div class="ui-help">([\s\S]*?)<\/div>/)??["",""])[1]??""),We={kind:"ui-input",name:"Text Input",category:"UI Components",variants:["field"],propSpecs:Xt,defaults:()=>({label:"Your name",placeholder:"Type here\u2026",help:"",required:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new l(`citizen "ui-input": unknown variant "${t}" (known: "field")`);let n=e;return M("input",B)+`
  <div class="nn-ui-input">
    <label class="ui-label">${s(n.label)}</label>
    <input class="ui-field" type="text" placeholder="${s(n.placeholder)}"${n.required==="on"?" required":""}>
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${w("ui-input")}`},extract:e=>{let t=U(e,"ui-input");if(!t)throw new l(`citizen "ui-input" extract: the class="nn-ui-input" anchor is missing \u2014 this markup is not this citizen's render`);return{label:K(t),placeholder:m((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),required:/\srequired[\s>]/.test(t)?"on":"off",help:J(t)}}},Zt=[...Q("dropdown"),{name:"options",tier:"recommended",type:"list",label:"Options",item:{name:"option",tier:"recommended",type:"text",label:"Option",description:"One choice in the dropdown."},description:"The choices, in order."}],Ve={kind:"ui-dropdown",name:"Dropdown",category:"UI Components",variants:["select"],propSpecs:Zt,defaults:()=>({label:"What do you need",placeholder:"Choose one\u2026",help:"",options:["Option one","Option two","Option three"]}),render:(e,t)=>{if(t!==void 0&&t!=="select")throw new l(`citizen "ui-dropdown": unknown variant "${t}" (known: "select")`);let n=e,i=(n.options??[]).map(r=>`      <option>${s(r)}</option>`).join(`
`);return M("dropdown",B)+`
  <div class="nn-ui-dropdown">
    <label class="ui-label">${s(n.label)}</label>
    <select class="ui-field">
      <option disabled selected>${s(n.placeholder)}</option>
${i}
    </select>
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${w("ui-dropdown")}`},extract:e=>{let t=U(e,"ui-dropdown");if(!t)throw new l(`citizen "ui-dropdown" extract: the class="nn-ui-dropdown" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<option>([\s\S]*?)<\/option>/g)].map(i=>m(i[1]??""));return{label:K(t),placeholder:m((t.match(/<option disabled selected>([\s\S]*?)<\/option>/)??["",""])[1]??""),options:n,help:J(t)}}},Qt=[...Q("slider"),{name:"min",tier:"recommended",type:"number",label:"Min",range:[0,1e3]},{name:"max",tier:"recommended",type:"number",label:"Max",range:[1,1e3]},{name:"value",tier:"recommended",type:"number",label:"Start at",range:[0,1e3]}],Ue={kind:"ui-slider",name:"Slider",category:"UI Components",variants:["range"],propSpecs:Qt,defaults:()=>({label:"Budget",placeholder:"",help:"",min:0,max:100,value:40}),render:(e,t)=>{if(t!==void 0&&t!=="range")throw new l(`citizen "ui-slider": unknown variant "${t}" (known: "range")`);let n=e;return M("slider",B)+`
  <div class="nn-ui-slider">
    <label class="ui-label">${s(n.label)}</label>
    <input class="ui-field" type="range" min="${n.min??0}" max="${n.max??100}" value="${n.value??0}">
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${w("ui-slider")}`},extract:e=>{let t=U(e,"ui-slider");if(!t)throw new l(`citizen "ui-slider" extract: the class="nn-ui-slider" anchor is missing \u2014 this markup is not this citizen's render`);let n=i=>Number((t.match(new RegExp(i+'="([\\d.-]+)"'))??["","0"])[1]??0);return{label:K(t),min:n("min"),max:n("max"),value:n("value"),help:J(t)}}},en=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The toggle's label, beside the switch."},{name:"on",tier:"recommended",type:"enum",label:"Starts",options:["off","on"],description:"Whether the switch starts on."}],_e={kind:"ui-toggle",name:"Toggle",category:"UI Components",variants:["switch"],propSpecs:en,defaults:()=>({label:"Email me updates",on:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="switch")throw new l(`citizen "ui-toggle": unknown variant "${t}" (known: "switch")`);let n=e,i=n.on==="on";return M("toggle",B+`& .ui-switch { appearance: none; width: 44px; height: 24px; border-radius: 999px; background: var(--line, rgba(0,0,0,.2)); position: relative; cursor: pointer; transition: background .2s; }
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
${w("ui-toggle")}`},extract:e=>{let t=U(e,"ui-toggle");if(!t)throw new l(`citizen "ui-toggle" extract: the class="nn-ui-toggle" anchor is missing \u2014 this markup is not this citizen's render`);return{label:K(t),on:/\schecked[\s>]/.test(t)?"on":"off"}}},tn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The checkbox's label, beside it."},{name:"checked",tier:"advanced",type:"enum",label:"Starts",options:["off","on"],description:"Whether it starts checked."}],qe={kind:"ui-check",name:"Checkbox",category:"UI Components",variants:["check"],propSpecs:tn,defaults:()=>({label:"I agree to the terms",checked:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="check")throw new l(`citizen "ui-check": unknown variant "${t}" (known: "check")`);let n=e;return M("check",B)+`
  <div class="nn-ui-check">
    <div class="ui-row">
      <input class="ui-field" type="checkbox"${n.checked==="on"?" checked":""}>
      <label class="ui-label">${s(n.label)}</label>
    </div>
  </div>
${w("ui-check")}`},extract:e=>{let t=U(e,"ui-check");if(!t)throw new l(`citizen "ui-check" extract: the class="nn-ui-check" anchor is missing \u2014 this markup is not this citizen's render`);return{label:K(t),checked:/\schecked[\s>]/.test(t)?"on":"off"}}},nn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The rating's label, above the stars."},{name:"max",tier:"recommended",type:"number",label:"Stars",range:[3,10],description:"How many stars the rating shows."},{name:"value",tier:"advanced",type:"number",label:"Filled",range:[0,10],description:"How many start filled."}],Ge={kind:"ui-rating",name:"Rating",category:"UI Components",variants:["stars"],propSpecs:nn,defaults:()=>({label:"Rate the work",max:5,value:0}),render:(e,t)=>{if(t!==void 0&&t!=="stars")throw new l(`citizen "ui-rating": unknown variant "${t}" (known: "stars")`);let n=e,i=Math.max(3,Math.min(10,n.max??5)),r=Math.max(0,Math.min(i,n.value??0)),c="";for(let o=1;o<=i;o++)c+=`<span class="ui-star${o<=r?" filled":""}">\u2605</span>`;return M("rating",B+`& .ui-stars { font-size: 22px; letter-spacing: 4px; color: var(--line, rgba(0,0,0,.2)); }
  & .ui-star.filled { color: var(--accent, currentColor); }
`)+`
  <div class="nn-ui-rating">
    <label class="ui-label">${s(n.label)}</label>
    <div class="ui-stars">${c}</div>
  </div>
${w("ui-rating")}`},extract:e=>{let t=e.indexOf("<label",e.indexOf('class="nn-ui-rating"')),n=m((e.slice(t,e.indexOf("</label>",t)).match(/>([\s\S]*)$/)??["",""])[1]??""),i=e.indexOf('class="ui-stars"',t),r=e.slice(e.indexOf(">",i)+1,e.indexOf("</div>",i));if(!r)throw new l(`citizen "ui-rating" extract: the class="nn-ui-rating" anchor is missing \u2014 this markup is not this citizen's render`);let c=(r.match(/ui-star/g)??[]).length,o=(r.match(/ui-star filled/g)??[]).length;return{label:n,max:c,value:o}}},rn=[...Q("text area"),{name:"rows",tier:"advanced",type:"number",label:"Rows",range:[2,20],description:"How tall the field starts."}],Je={kind:"ui-textarea",name:"Text Area",category:"UI Components",variants:["long"],propSpecs:rn,defaults:()=>({label:"Tell us more",placeholder:"A few lines\u2026",help:"",rows:5}),render:(e,t)=>{if(t!==void 0&&t!=="long")throw new l(`citizen "ui-textarea": unknown variant "${t}" (known: "long")`);let n=e,i=Math.max(2,Math.min(20,n.rows??5));return M("textarea",B)+`
  <div class="nn-ui-textarea">
    <label class="ui-label">${s(n.label)}</label>
    <textarea class="ui-field" rows="${i}" placeholder="${s(n.placeholder)}"></textarea>
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${w("ui-textarea")}`},extract:e=>{let t=U(e,"ui-textarea");if(!t)throw new l(`citizen "ui-textarea" extract: the class="nn-ui-textarea" anchor is missing \u2014 this markup is not this citizen's render`);return{label:K(t),placeholder:m((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),rows:Number((t.match(/rows="(\d+)"/)??["","5"])[1]??5),help:J(t)}}},on=[...Q("number input"),{name:"min",tier:"recommended",type:"number",label:"Min",range:[-1e4,1e4]},{name:"max",tier:"recommended",type:"number",label:"Max",range:[-1e4,1e4]},{name:"step",tier:"advanced",type:"number",label:"Step",range:[1,1e3],description:"How much one arrow-click moves."}],Ye={kind:"ui-number",name:"Number Input",category:"UI Components",variants:["field"],propSpecs:on,defaults:()=>({label:"Guests",placeholder:"How many?",help:"",min:1,max:20,step:1}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new l(`citizen "ui-number": unknown variant "${t}" (known: "field")`);let n=e;return M("number",B)+`
  <div class="nn-ui-number">
    <label class="ui-label">${s(n.label)}</label>
    <input class="ui-field" type="number" min="${n.min??0}" max="${n.max??100}" step="${n.step??1}" placeholder="${s(n.placeholder)}">
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${w("ui-number")}`},extract:e=>{let t=U(e,"ui-number");if(!t)throw new l(`citizen "ui-number" extract: the class="nn-ui-number" anchor is missing \u2014 this markup is not this citizen's render`);let n=(i,r)=>Number((t.match(new RegExp("\\s"+i+'="(-?[\\d.]+)"'))??["",String(r)])[1]??r);return{label:K(t),placeholder:m((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),min:n("min",0),max:n("max",100),step:n("step",1),help:J(t)}}},an=[...Q("radio group"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the group."},description:"The choices, in order \u2014 one carries the check."},{name:"picked",tier:"advanced",type:"number",label:"Checked choice",range:[1,30],description:"Which choice starts checked (1-based)."}],Ke={kind:"ui-radio",name:"Radio Group",category:"UI Components",variants:["one"],propSpecs:an,defaults:()=>({label:"The occasion",placeholder:"",help:"",options:["Bridal","Party","Everyday"],picked:1}),render:(e,t)=>{if(t!==void 0&&t!=="one")throw new l(`citizen "ui-radio": unknown variant "${t}" (known: "one")`);let n=e,i=Math.max(1,Math.min((n.options??[]).length,n.picked??1)),r=(n.options??[]).map((c,o)=>`    <div class="ui-row">
      <input class="ui-field" type="radio"${o+1===i?" checked":""}>
      <label class="ui-label">${s(c)}</label>
    </div>`).join(`
`);return M("radio",B)+`
  <div class="nn-ui-radio">
    <label class="ui-label">${s(n.label)}</label>
${r}
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${w("ui-radio")}`},extract:e=>{let t=U(e,"ui-radio");if(!t)throw new l(`citizen "ui-radio" extract: the class="nn-ui-radio" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(r=>m(r[1]??"")),i=[...t.matchAll(/<input class="ui-field" type="radio"(\s+checked)?>/g)].findIndex(r=>r[1])+1||1;return{label:n[0]??"",options:n.slice(1),picked:i,help:J(t)}}},sn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The date's label, above the field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],Xe={kind:"ui-date",name:"Date",category:"UI Components",variants:["day"],propSpecs:sn,defaults:()=>({label:"The date",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="day")throw new l(`citizen "ui-date": unknown variant "${t}" (known: "day")`);let n=e;return M("date",B)+`
  <div class="nn-ui-date">
    <label class="ui-label">${s(n.label)}</label>
    <input class="ui-field" type="date">
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${w("ui-date")}`},extract:e=>{let t=U(e,"ui-date");if(!t)throw new l(`citizen "ui-date" extract: the class="nn-ui-date" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="date"/.test(t))throw new l('citizen "ui-date" extract: the date field is missing from the anchor slice');return{label:K(t),help:J(t)}}},cn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The upload's label, above the picker."},{name:"accept",tier:"advanced",type:"text",label:"Accept",description:"The file types the picker allows \u2014 e.g. .pdf,.jpg"},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the picker."}],Ze={kind:"ui-file",name:"File Upload",category:"UI Components",variants:["pick"],propSpecs:cn,defaults:()=>({label:"Send a reference",accept:"",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="pick")throw new l(`citizen "ui-file": unknown variant "${t}" (known: "pick")`);let n=e,i=(n.accept??"").trim();return M("file",B+`& .ui-filefield { padding: 8px 10px; }
`)+`
  <div class="nn-ui-file">
    <label class="ui-label">${s(n.label)}</label>
    <input class="ui-field ui-filefield" type="file"${i?` accept="${s(i)}"`:""}>
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${w("ui-file")}`},extract:e=>{let t=U(e,"ui-file");if(!t)throw new l(`citizen "ui-file" extract: the class="nn-ui-file" anchor is missing \u2014 this markup is not this citizen's render`);return{label:K(t),accept:m((t.match(/accept="([^"]*)"/)??["",""])[1]??""),help:J(t)}}},ln=[...Q("search field")],Qe={kind:"ui-search",name:"Search",category:"UI Components",variants:["field"],propSpecs:ln,defaults:()=>({label:"Search the site",placeholder:"What are you looking for\u2026",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new l(`citizen "ui-search": unknown variant "${t}" (known: "field")`);let n=e;return M("search",B)+`
  <div class="nn-ui-search">
    <label class="ui-label">${s(n.label)}</label>
    <input class="ui-field" type="search" placeholder="${s(n.placeholder)}">
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${w("ui-search")}`},extract:e=>{let t=U(e,"ui-search");if(!t)throw new l(`citizen "ui-search" extract: the class="nn-ui-search" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="search"/.test(t))throw new l('citizen "ui-search" extract: the search field is missing from the anchor slice');return{label:K(t),placeholder:m((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),help:J(t)}}},dn=[...Q("checkbox group"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the group."},description:"The choices, in order \u2014 any number carry checks."},{name:"checked",tier:"advanced",type:"text",label:"Checked choices",description:'Which choices start checked, comma-separated positions \u2014 e.g. "1,3" (1-based).'}],et={kind:"ui-checks",name:"Checkbox Group",category:"UI Components",variants:["many"],propSpecs:dn,defaults:()=>({label:"The services",placeholder:"",help:"",options:["Bridal","Party","Everyday"],checked:"1"}),render:(e,t)=>{if(t!==void 0&&t!=="many")throw new l(`citizen "ui-checks": unknown variant "${t}" (known: "many")`);let n=e,i=new Set((n.checked??"").split(",").map(c=>parseInt(c.trim(),10)).filter(c=>Number.isFinite(c)&&c>=1)),r=(n.options??[]).map((c,o)=>`    <div class="ui-row">
      <input class="ui-field" type="checkbox"${i.has(o+1)?" checked":""}>
      <label class="ui-label">${s(c)}</label>
    </div>`).join(`
`);return M("checks",B)+`
  <div class="nn-ui-checks">
    <label class="ui-label">${s(n.label)}</label>
${r}
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${w("ui-checks")}`},extract:e=>{let t=U(e,"ui-checks");if(!t)throw new l(`citizen "ui-checks" extract: the class="nn-ui-checks" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(r=>m(r[1]??"")),i=[...t.matchAll(/<input class="ui-field" type="checkbox"(\s+checked)?>/g)].map((r,c)=>r[1]?c+1:0).filter(Boolean);return{label:n[0]??"",options:n.slice(1),checked:i.join(","),help:J(t)}}},pn=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The time's label, above the field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],tt={kind:"ui-time",name:"Time",category:"UI Components",variants:["hour"],propSpecs:pn,defaults:()=>({label:"The time",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="hour")throw new l(`citizen "ui-time": unknown variant "${t}" (known: "hour")`);let n=e;return M("time",B)+`
  <div class="nn-ui-time">
    <label class="ui-label">${s(n.label)}</label>
    <input class="ui-field" type="time">
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${w("ui-time")}`},extract:e=>{let t=U(e,"ui-time");if(!t)throw new l(`citizen "ui-time" extract: the class="nn-ui-time" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="time"/.test(t))throw new l('citizen "ui-time" extract: the time field is missing from the anchor slice');return{label:K(t),help:J(t)}}},fn=[...Q("multi-select"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the list."},description:"The choices, in order \u2014 the visitor picks any number."},{name:"size",tier:"advanced",type:"number",label:"Rows shown",range:[2,12],description:"How many choices the list shows at once."}],nt={kind:"ui-multi",name:"Multi-Select",category:"UI Components",variants:["list"],propSpecs:fn,defaults:()=>({label:"The days",placeholder:"",help:"",options:["Monday","Wednesday","Friday"],size:3}),render:(e,t)=>{if(t!==void 0&&t!=="list")throw new l(`citizen "ui-multi": unknown variant "${t}" (known: "list")`);let n=e,i=Math.max(2,Math.min(12,n.size??3)),r=(n.options??[]).map(c=>`      <option>${s(c)}</option>`).join(`
`);return M("multi",B+`& select.ui-field[multiple] { padding: 6px; }
`)+`
  <div class="nn-ui-multi">
    <label class="ui-label">${s(n.label)}</label>
    <select class="ui-field" multiple size="${i}">
${r}
    </select>
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${w("ui-multi")}`},extract:e=>{let t=U(e,"ui-multi");if(!t)throw new l(`citizen "ui-multi" extract: the class="nn-ui-multi" anchor is missing \u2014 this markup is not this citizen's render`);return{label:K(t),options:[...t.matchAll(/<option>([\s\S]*?)<\/option>/g)].map(n=>m(n[1]??"")),size:Number((t.match(/size="(\d+)"/)??["","3"])[1]??3),help:J(t)}}},un=[...Q("tags field"),{name:"tags",tier:"recommended",type:"list",label:"Tags",item:{name:"tag",tier:"recommended",type:"text",label:"Tag",description:"One tag chip."},description:"The chips, in order."}],rt={kind:"ui-tags",name:"Tags",category:"UI Components",variants:["chips"],propSpecs:un,defaults:()=>({label:"The interests",placeholder:"",help:"",tags:["Henna","Bridal","Minimal"]}),render:(e,t)=>{if(t!==void 0&&t!=="chips")throw new l(`citizen "ui-tags": unknown variant "${t}" (known: "chips")`);let n=e,i=(n.tags??[]).map(r=>`<span class="ui-tag">${s(r)}</span>`).join("");return M("tags",B+`& .ui-tags { display: flex; flex-wrap: wrap; gap: 8px; }
  & .ui-tag { font-family: var(--label, system-ui, sans-serif); font-size: .8rem; padding: 4px 12px; border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 999px; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); }
`)+`
  <div class="nn-ui-tags">
    <label class="ui-label">${s(n.label)}</label>
    <div class="ui-tags">${i}</div>
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${w("ui-tags")}`},extract:e=>{let t=U(e,"ui-tags");if(!t)throw new l(`citizen "ui-tags" extract: the class="nn-ui-tags" anchor is missing \u2014 this markup is not this citizen's render`);return{label:K(t),tags:[...t.matchAll(/<span class="ui-tag">([^<]*)<\/span>/g)].map(n=>m(n[1]??"")),help:J(t)}}},hn=[{name:"label",tier:"recommended",type:"text",label:"Line",description:"The line beside the bot-check box."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the box."}],it={kind:"ui-captcha",name:"Captcha",category:"UI Components",variants:["bot"],propSpecs:hn,defaults:()=>({label:"I'm not a robot",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="bot")throw new l(`citizen "ui-captcha": unknown variant "${t}" (known: "bot")`);let n=e;return M("captcha",B+`& .ui-captcha { display: inline-flex; flex-direction: column; gap: 8px; border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; background: color-mix(in srgb, var(--paper, #fff) 75%, transparent); padding: 14px 16px; max-width: 320px; }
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
${w("ui-captcha")}`},extract:e=>{let t=U(e,"ui-captcha");if(!t)throw new l(`citizen "ui-captcha" extract: the class="nn-ui-captcha" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="checkbox"/.test(t))throw new l('citizen "ui-captcha" extract: the bot-check box is missing from the anchor slice');return{label:[...t.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(i=>m(i[1]??""))[0]??"",help:J(t)}}},mn=[...Q("autocomplete"),{name:"suggestions",tier:"recommended",type:"list",label:"Suggestions",item:{name:"suggestion",tier:"recommended",type:"text",label:"Suggestion",description:"One suggestion as the visitor types."},description:"The suggestions the field offers."}],ot={kind:"ui-complete",name:"Autocomplete",category:"UI Components",variants:["suggest"],propSpecs:mn,defaults:()=>({label:"The city",placeholder:"Start typing\u2026",help:"",suggestions:["Mumbai","Delhi","Bengaluru"]}),render:(e,t)=>{if(t!==void 0&&t!=="suggest")throw new l(`citizen "ui-complete": unknown variant "${t}" (known: "suggest")`);let n=e,i=(n.suggestions??[]).map(r=>`      <option value="${s(r)}"></option>`).join(`
`);return M("complete",B)+`
  <div class="nn-ui-complete">
    <label class="ui-label">${s(n.label)}</label>
    <input class="ui-field" type="text" list="nn-dl-ui-complete" placeholder="${s(n.placeholder)}">
    <datalist id="nn-dl-ui-complete">
${i}
    </datalist>
    ${n.help?`<div class="ui-help">${s(n.help)}</div>`:""}
  </div>
${w("ui-complete")}`},extract:e=>{let t=U(e,"ui-complete");if(!t)throw new l(`citizen "ui-complete" extract: the class="nn-ui-complete" anchor is missing \u2014 this markup is not this citizen's render`);return{label:K(t),placeholder:m((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),suggestions:[...t.matchAll(/<option value="([^"]*)"><\/option>/g)].map(n=>m(n[1]??"")),help:J(t)}}};var gn=[{name:"stats",tier:"recommended",type:"list",label:"Cards (unbound)",item:{name:"item",tier:"recommended",type:"text",label:"Card",description:"One card's raw data \u2014 the keys the card renders."},description:"The cards when the repeater is NOT bound to a collection."},{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the cards."},{name:"titleField",tier:"recommended",type:"text",label:"Title field",description:"The collection's field the card titles come from."},{name:"textField",tier:"recommended",type:"text",label:"Text field",description:"The collection's field the card texts come from."},{name:"columns",tier:"advanced",type:"enum",label:"Columns",options:["two","three","four"],description:"How many cards a row carries."}],at={kind:"repeater",name:"Repeater",category:"CMS",variants:["cards"],propSpecs:gn,defaults:()=>({heading:"What we offer",titleField:"title",textField:"text",columns:"three"}),render:(e,t)=>{if(t!==void 0&&t!=="cards")throw new l(`citizen "repeater": unknown variant "${t}" (known: "cards")`);let n=e,i=n.columns==="two"?2:n.columns==="four"?4:3,c=(n.stats??[]).map(o=>{let u=o[n.titleField??"title"]??"",g=o[n.textField??"text"]??"";return`      <div class="rp-card">
        <div class="rp-title">${s(u)}</div>
        <div class="rp-text">${X(s(g))}</div>
      </div>`}).join(`
`);return I("repeater",`& .rp-grid { display: grid; grid-template-columns: repeat(${i}, 1fr); gap: 20px; max-width: 960px; margin-top: 24px; }
  & .rp-card { background: color-mix(in srgb, var(--paper, #fff) 55%, transparent); border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 10px; padding: 18px 20px; }
  & .rp-title { font-family: var(--display, Georgia, serif); font-size: 1.05rem; margin-bottom: 8px; }
  & .rp-text { font-size: .95rem; color: var(--soft, rgba(0,0,0,.6)); line-height: 1.6; }
  @media (max-width: 768px) { & .rp-grid { grid-template-columns: 1fr; } }
`)+`
  <h2 class="band-title">${s(n.heading)}</h2>
    <div class="rp-grid">
${c}
    </div>
${w("repeater")}`},extract:e=>{if(!e.includes('class="nn-repeater"')&&!e.includes("rp-grid"))throw new l(`citizen "repeater" extract: the class="nn-repeater" anchor is missing \u2014 this markup is not this citizen's render`);let t=m((e.match(/<h2 class="band-title">([^<]*)<\/h2>/)??["",""])[1]??""),n=(e.match(/repeat\((\d)/)??[])[1],i=[...e.matchAll(/<div class="rp-card">\s*<div class="rp-title">([^<]*)<\/div>\s*<div class="rp-text">([\s\S]*?)<\/div>\s*<\/div>/g)].map(r=>({title:m(r[1]??""),text:Z(m((r[2]??"").trim()))}));return{heading:t,columns:n==="2"?"two":n==="4"?"four":"three",...i.length?{stats:i,titleField:"title",textField:"text"}:{}}}};var bn=/^(auto|\d+(\.\d+)?fr|\d+px|minmax\(\d+px,\s*auto\))$/i,st=e=>{let t=[],n=0,i="";for(let r of e)r==="("?n++:r===")"&&n--,r===","&&n===0?(t.push(i),i=""):i+=r;return t.push(i),t.map(r=>r.trim()).filter(Boolean)},ct=(e,t)=>{let n=st(e??"");return(n.length?n:st(t)).map(r=>bn.test(r)?r.toLowerCase().replace(/\s*,\s*/g,","):"1fr")},yn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the grid."},{name:"cols",tier:"recommended",type:"text",label:"Column tracks",description:"The fr template, comma-separated \u2014 e.g. 1fr,9fr. The canvas ruler reads these off the selected section."},{name:"rows",tier:"recommended",type:"text",label:"Row tracks",description:"The row template, comma-separated \u2014 e.g. minmax(240px,Auto),minmax(180px,Auto). The left ladder reads these."},{name:"cells",tier:"recommended",type:"list",label:"Cells",item:{name:"cell",tier:"recommended",type:"text",label:"Cell",description:"One cell \u2014 Title | The cell's text."},description:"The cells flow into the tracks in order."},{name:"gap",tier:"advanced",type:"text",label:"Gap",description:"The gutter between tracks, px \u2014 e.g. 24px."}],lt={kind:"grid",name:"Grid",category:"Sections",variants:["tracks"],propSpecs:yn,defaults:()=>({heading:"Built on the grid",cols:"1fr,1fr",rows:"minmax(220px,Auto)",gap:"24px",cells:[{cell:"Measured first | Every track is named before a single pixel is placed."},{cell:"Honest reflow | The same tracks collapse to one column on a phone."}]}),render:(e,t)=>{if(t!==void 0&&t!=="tracks")throw new l(`citizen "grid": unknown variant "${t}" (known: "tracks")`);let n=e,i=ct(n.cols,"1fr,1fr"),r=ct(n.rows,"minmax(220px,auto)"),c=/^\d+px$/.test((n.gap??"").trim())?(n.gap??"").trim():"24px",o=(n.cells??[]).map(u=>{let g=u?.cell??"",S=g.indexOf("|"),k=(S>=0?g.slice(0,S):g).trim(),v=S>=0?g.slice(S+1).trim():"";return`      <div class="nn-cell">
        <div class="nn-cell-title">${s(k)}</div>
        <div class="nn-cell-text">${X(s(v))}</div>
      </div>`}).join(`
`);return I("grid",`& .nn-grid-canvas { display: grid; grid-template-columns: ${i.join(" ")}; grid-template-rows: ${r.join(" ")}; gap: ${c}; max-width: 1080px; margin-top: 24px; }
  & .nn-cell { background: color-mix(in srgb, var(--paper, #fff) 55%, transparent); border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 10px; padding: 18px 20px; }
  & .nn-cell-title { font-family: var(--display, Georgia, serif); font-size: 1.05rem; margin-bottom: 8px; }
  & .nn-cell-text { font-size: .95rem; color: var(--soft, rgba(0,0,0,.6)); line-height: 1.6; }
  @media (max-width: 768px) { & .nn-grid-canvas { grid-template-columns: 1fr; grid-template-rows: auto; } }
`)+`
  <h2 class="band-title">${s(n.heading??"")}</h2>
    <div class="nn-grid-canvas">
${o}
    </div>
${w("grid")}`},extract:e=>{if(!e.includes("nn-grid-canvas"))throw new l(`citizen "grid" extract: the class="nn-grid-canvas" anchor is missing \u2014 this markup is not this citizen's render`);let t=m((e.match(/<h2 class="band-title">([^<]*)<\/h2>/)??["",""])[1]??""),n=u=>{let g=[],S=0,k="";for(let v of u)v==="("?S++:v===")"&&S--,v===" "&&S===0?(g.push(k),k=""):k+=v;return g.push(k),g.map(v=>v.trim()).filter(Boolean)},i=n((e.match(/grid-template-columns:\s*([^;]+);/)??["",""])[1]?.trim()??""),r=n((e.match(/grid-template-rows:\s*([^;]+);/)??["",""])[1]?.trim()??""),c=(e.match(/\.nn-grid-canvas \{[^}]*?gap:\s*(\d+px)/)??[])[1]??"24px",o=[...e.matchAll(/<div class="nn-cell">\s*<div class="nn-cell-title">([^<]*)<\/div>\s*<div class="nn-cell-text">([\s\S]*?)<\/div>\s*<\/div>/g)].map(u=>({cell:[m(u[1]??""),Z(m((u[2]??"").trim()))].filter(Boolean).join(" | ")}));return{heading:t,cols:i.join(","),rows:r.join(","),gap:c,cells:o}}};var dt=new Map([ve,Re,Ae,Oe,Le,Ne,je,De,He,Fe,Me,Be,We,Ve,Ue,_e,qe,Ge,Je,Ye,Ke,Xe,Ze,Qe,et,tt,nt,rt,it,ot,at,lt].map(e=>[e.kind,e]));function pt(e){let t=dt.get(e);if(!t)throw new Error(`catalog: no citizen named "${e}" \u2014 the known kinds are: ${xn().join(", ")}`);return t}function xn(){return[...dt.keys()]}var re={beauty:{label:"Beauty & Bridal",light:{paper:"#faf6f1",ink:"#2b2420",soft:"#6f6259",accent:"#9c5a4c","accent-soft":"rgba(156,90,76,.14)",line:"rgba(43,36,32,.16)",card:"#fffdf9"},dark:{paper:"#191412",ink:"#ede4da",soft:"#a89a8e",accent:"#d29486","accent-soft":"rgba(210,148,134,.13)",line:"rgba(237,228,218,.18)",card:"#221b18"}},interiors:{label:"Interiors & Spaces",light:{paper:"#f4f1ea",ink:"#3b3126",soft:"#857b6e",accent:"#a98d5f","accent-soft":"rgba(169,141,95,.15)",line:"rgba(59,49,38,.18)",card:"#fffdf6"},dark:{paper:"#1c1915",ink:"#e4dcc8",soft:"#a39a8a",accent:"#c9ae7c","accent-soft":"rgba(201,174,124,.14)",line:"rgba(228,220,200,.2)",card:"#262119"}},wellness:{label:"Nutrition & Mind",light:{paper:"#f5f7f2",ink:"#26332b",soft:"#66756c",accent:"#4f7a5e","accent-soft":"rgba(79,122,94,.14)",line:"rgba(38,51,43,.17)",card:"#fdfefb"},dark:{paper:"#151b17",ink:"#e2e8df",soft:"#93a298",accent:"#8fb99e","accent-soft":"rgba(143,185,158,.13)",line:"rgba(226,232,223,.19)",card:"#1c2420"}},coaching:{label:"Coaching & Movement",light:{paper:"#faf7f0",ink:"#23211c",soft:"#6e6a60",accent:"#a07d22","accent-soft":"rgba(160,125,34,.15)",line:"rgba(35,33,28,.16)",card:"#fffdf7"},dark:{paper:"#181613",ink:"#ece7da",soft:"#a29b8c",accent:"#d3ac4e","accent-soft":"rgba(211,172,78,.14)",line:"rgba(236,231,218,.19)",card:"#201d18"}},bakes:{label:"Bakes & Cakes",light:{paper:"#fbf6ec",ink:"#35281e",soft:"#77664f",accent:"#b4763b","accent-soft":"rgba(180,118,59,.15)",line:"rgba(53,40,30,.17)",card:"#fffdf6"},dark:{paper:"#1a1410",ink:"#f0e6d6",soft:"#a8977f",accent:"#d19a5e","accent-soft":"rgba(209,154,94,.14)",line:"rgba(240,230,214,.19)",card:"#241b14"}},estates:{label:"Real Estate",light:{paper:"#f7f6f3",ink:"#262b31",soft:"#68707a",accent:"#8c7a54","accent-soft":"rgba(140,122,84,.15)",line:"rgba(38,43,49,.16)",card:"#fefdfb"},dark:{paper:"#16191c",ink:"#e5e7e4",soft:"#98a1a8",accent:"#c0aa78","accent-soft":"rgba(192,170,120,.14)",line:"rgba(229,231,228,.19)",card:"#1d2125"}},atelier:{label:"Fashion & Atelier",light:{paper:"#fbfaf8",ink:"#1e1c1a",soft:"#6c6862",accent:"#7a3b3b","accent-soft":"rgba(122,59,59,.13)",line:"rgba(30,28,26,.15)",card:"#ffffff"},dark:{paper:"#171514",ink:"#ece8e2",soft:"#a29c93",accent:"#c07a6f","accent-soft":"rgba(192,122,111,.13)",line:"rgba(236,232,226,.18)",card:"#201d1b"}},education:{label:"Tutors & Learning",light:{paper:"#f8f7f2",ink:"#2a2d33",soft:"#6a6f78",accent:"#46617a","accent-soft":"rgba(70,97,122,.14)",line:"rgba(42,45,51,.16)",card:"#fefdfb"},dark:{paper:"#16181b",ink:"#e4e6ea",soft:"#99a0ab",accent:"#8ba6c0","accent-soft":"rgba(139,166,192,.14)",line:"rgba(228,230,234,.19)",card:"#1d2024"}},pets:{label:"Pets & Care",light:{paper:"#f7f5ef",ink:"#2e2a22",soft:"#6f6a5c",accent:"#5a6b3f","accent-soft":"rgba(90,107,63,.14)",line:"rgba(46,42,34,.16)",card:"#fefcf7"},dark:{paper:"#171612",ink:"#eae6da",soft:"#a19a88",accent:"#a9ba80","accent-soft":"rgba(169,186,128,.13)",line:"rgba(234,230,218,.18)",card:"#201e18"}}};var se=["header","sidebar-left","main","sidebar-right","footer"],fe=e=>e.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),ft=re,pe=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),ut={single:"minmax(0, 1fr)","with-left-sidebar":"minmax(0, 280px) minmax(0, 1fr)","with-right-sidebar":"minmax(0, 1fr) minmax(0, 280px)","both-sidebars":"minmax(0, 240px) minmax(0, 1fr) minmax(0, 240px)"};function ht(e){return e==="header"?"header":e==="main"?"main":e==="sidebar-left"||e==="sidebar-right"?"aside":"div"}function wn(e,t,n){let i=new Map;return(e??[]).map(r=>{if(r.hidden)return null;let c=t(r.kind),o=r.variant??c.variants[0]??"",u=(i.get(r.kind)??0)+1;i.set(r.kind,u);let g=r.label===void 0?"":` label="${encodeURIComponent(r.label)}"`,S=r.size?.w===void 0?"":` w="${r.size.w}"`,k=r.size?.h===void 0?"":` h="${r.size.h}"`,v=r.style===void 0?"":` style="${encodeURIComponent(JSON.stringify(r.style))}"`,H=r.pos===void 0?"":` pos="${encodeURIComponent(JSON.stringify(r.pos))}"`,W=r.bp===void 0?"":` bp="${encodeURIComponent(JSON.stringify(r.bp))}"`,L=r.bind===void 0||Object.keys(r.bind).length===0?"":` bind="${encodeURIComponent(JSON.stringify(r.bind))}"`,b=[];if(r.size?.w!==void 0&&b.push(`width:${r.size.w}px`,"margin-inline:auto"),r.size?.h!==void 0&&b.push(`height:${r.size.h}px`),r.pos?b.push(r.style?.absolutized?"position:absolute":"position:relative",`left:${r.pos.x}px`,`top:${r.pos.y}px`):r.style?.absolutized&&b.push("position:absolute","left:0px","top:0px"),r.style?.align&&b.push(`text-align:${r.style.align}`),r.style?.width!==void 0?b.push(`max-width:${r.style.width}px`,"margin-inline:auto"):r.style?.stretch&&b.push("max-width:100%","margin-inline:auto"),r.style?.padSides){let p=r.style.padSides;b.push(`padding:${p.t??0}px ${p.r??0}px ${p.b??0}px ${p.l??0}px`)}else r.style?.pad!==void 0&&b.push(`padding:${r.style.pad}px`);r.style?.dock==="left"&&(r.style.width!==void 0||r.style.stretch)?b.push("margin-left:0","margin-right:auto"):r.style?.dock==="right"&&(r.style.width!==void 0||r.style.stretch)?b.push("margin-left:auto","margin-right:0"):r.style?.dock==="center"&&(r.style.width!==void 0||r.style.stretch)&&b.push("margin-inline:auto"),r.style?.fontSize!==void 0&&b.push(`font-size:${r.style.fontSize}px`),r.style?.fontWeight!==void 0&&b.push(`font-weight:${r.style.fontWeight}`),r.style?.textColor&&b.push(`color:${r.style.textColor}`),r.style?.bg&&b.push(`background:${r.style.bg}`),r.style?.fontFamily&&b.push(`font-family:${r.style.fontFamily}`),r.style?.borderWidth&&b.push(`border:${r.style.borderWidth}px solid ${r.style.borderColor??"currentColor"}`),r.style?.radius!==void 0&&b.push(`border-radius:${r.style.radius}px`),r.style?.shadowBlur&&b.push(`box-shadow:0 2px ${r.style.shadowBlur}px rgba(0,0,0,.16)`),r.style?.opacity!==void 0&&b.push(`opacity:${r.style.opacity/100}`),r.style?.z!==void 0&&b.push(`z-index:${r.style.z}`),r.style?.margin!==void 0&&b.push(`margin-bottom:${r.style.margin}px`);let P=b.length?` style="${b.join(";")}"`:"",V=r.style?.fx?.entrance?` nn-fx-${r.style.fx.entrance}`:"",C=r.style?.fx?.reveal?" data-nn-reveal":"",_=r.props;if(r.bind&&n){let p={...r.props};for(let[f,$]of Object.entries(r.bind)){let y=n.find(E=>E.name===$);y&&(p[f]=y.records.map(E=>{let A={};for(let[F,N]of Object.entries(E))A[F]=String(N??"");return A}))}_=p}let R=c.render(_,o),h=r.style?.ts?fe(String(r.style.ts)):null,x=P||h||V||C?R.replace(/(<(?:section|div|header|footer|nav|article|main|figure|aside|blockquote|p|h[1-6]|dl|ul|ol)\b)([^>]*)/,(p,f,$)=>{let y=$;if(h){let E=y.match(/\s*class="([^"]*)"/);E?y=y.replace(E[0],` class="${E[1]} nn-ts-${h}"`):y=` class="nn-ts-${h}"`+y}if(V){let E=y.match(/\s*class="([^"]*)"/);E?y=y.replace(E[0],` class="${E[1]}${V}"`):y=` class="${V.trim()}"`+y}return f+(P??"")+y+C}):R,T=[],a=p=>{let f=[];return p&&(p.align&&f.push(`text-align:${p.align}`),p.width!==void 0&&f.push(`max-width:${p.width}px`,"margin-inline:auto"),p.pad!==void 0&&f.push(`padding:${p.pad}px`),p.fontSize!==void 0&&f.push(`font-size:${p.fontSize}px`),p.fontWeight!==void 0&&f.push(`font-weight:${p.fontWeight}`),p.textColor&&f.push(`color:${p.textColor}`),p.bg&&f.push(`background:${p.bg}`),p.fontFamily&&f.push(`font-family:${p.fontFamily}`),p.borderWidth&&f.push(`border:${p.borderWidth}px solid ${p.borderColor??"currentColor"}`),p.radius!==void 0&&f.push(`border-radius:${p.radius}px`),p.shadowBlur&&f.push(`box-shadow:0 2px ${p.shadowBlur}px rgba(0,0,0,.16)`),p.opacity!==void 0&&f.push(`opacity:${p.opacity/100}`),p.z!==void 0&&f.push(`z-index:${p.z}`),p.margin!==void 0&&f.push(`margin-bottom:${p.margin}px`),p.size?.w!==void 0&&f.push(`width:${p.size.w}px`,"margin-inline:auto"),p.size?.h!==void 0&&f.push(`height:${p.size.h}px`),p.pos&&f.push("position:relative",`left:${p.pos.x??0}px`,`top:${p.pos.y??0}px`)),f},d=(p,f)=>{let $=a(p);return $.length?`@media (max-width:${f}px){#${r.kind}-${u}{${$.join(";")}}}`:""};r.bp?.tablet&&T.push(d(r.bp.tablet,768)),r.bp?.mobile&&T.push(d(r.bp.mobile,390));let z=T.length?`<style>${T.join("")}</style>`:"";return`<!--nn-section:${r.kind}:${o}:id="${r.kind}-${u}"${g}${S}${k}${v}${H}${W}${L}-->
${z}${x}
<!--/nn-section-->`}).filter(r=>r!==null).join(`
`)}function mt(e,t){let n=e.theme??"beauty",i=ft[n]??ft.beauty,r=a=>Object.entries(a).map(([d,z])=>`--${d}:${z}`).join(";"),c=e.palette?Object.entries(e.palette).filter(([a,d])=>a in i.light&&d!==i.light[a]).map(([a,d])=>`--${a}:${d}`):[],o=e.design,u=o?.swatches?.length?o.swatches.map(a=>`--sw-${fe(a.name)}:${a.color}`).join(";"):"",g=Object.values(e.slots).flat(),S=new Set(g.map(a=>a.style?.fx?.entrance).filter(a=>!!a)),k=g.some(a=>a.style?.fx?.reveal),v={rise:"@keyframes nn-rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}",fade:"@keyframes nn-fade{from{opacity:0}to{opacity:1}}",zoom:"@keyframes nn-zoom{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}"},H=[...S].map(a=>`[class*=nn-fx-${a}]{animation:nn-${a} .7s ease-out both}`).join(""),W=S.size||k?`<style data-nn-fx>@media (prefers-reduced-motion: no-preference){${[...S].map(a=>v[a]??"").join("")}${H}}${k?"[data-nn-reveal]{will-change:opacity,transform}":""}</style>`:"",L=k?'<script data-nn-fx>(function(){var els=[].slice.call(document.querySelectorAll("[data-nn-reveal]"));if(!els.length)return;if(!("IntersectionObserver" in window))return;var hidden="nn-reveal-hidden";var css=document.createElement("style");css.textContent="."+hidden+"{opacity:0;transform:translateY(24px)}."+hidden+"[class*=nn-fx-]{animation:none}";document.head.appendChild(css);els.forEach(function(el){el.classList.add(hidden)});var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.remove(hidden);io.unobserve(en.target)}})},{threshold:.18});els.forEach(function(el){io.observe(el)})})();<\/script>':"",b=o?.textStyles?.length?"<style data-nn-ts>"+o.textStyles.map(a=>{let d=[];return a.fontFamily&&d.push(`font-family:${a.fontFamily}`),a.fontSize!==void 0&&d.push(`font-size:${a.fontSize}px`),a.fontWeight!==void 0&&d.push(`font-weight:${a.fontWeight}`),a.textColor&&d.push(`color:${a.textColor}`),a.lineHeight!==void 0&&d.push(`line-height:${a.lineHeight}`),d.length?`.nn-ts-${fe(a.name)}{${d.join(";")}}`:""}).filter(Boolean).join("")+"</style>":"",P=Object.entries(Y).map(([a,d],z)=>`@media (max-width:${d}px){.nn-page{--nn-pad:${18-z*2}px}}`).join(`
`),V=ut[e.layout]??ut.single,C=a=>{let d=wn(e.slots[a],t,e.collections);return d?`<!--nn-slot:${a}-->
<${ht(a)} class="nn-slot" data-slot="${a}">
${d}
</${ht(a)}>
<!--/nn-slot:${a}-->`:""},_=a=>(e.slots[a]?.length??0)>0,R=C("header"),h=[];_("sidebar-left")&&h.push(C("sidebar-left")),h.push(C("main")),_("sidebar-right")&&h.push(C("sidebar-right"));let x=e.layout==="single"?h.join(`
`):`<div class="nn-shell">
${h.join(`
`)}
</div>`,T=C("footer");return`<!DOCTYPE html>
<html lang="en" data-theme-domain="${pe(n)}" data-layout="${e.layout}"${o&&(o.textStyles?.length||o.swatches?.length)?` data-design="${encodeURIComponent(JSON.stringify(o))}"`:""}${e.collections?.length?` data-collections="${encodeURIComponent(JSON.stringify(e.collections))}"`:""}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${pe(e.title)}</title>
${e.custom?.head?`<!--nn-head-->
${e.custom.head}
<!--/nn-head-->`:""}
${e.description?`<meta name="description" content="${pe(e.description)}">
`:""}<meta name="theme-color" content="${i.light.paper}">
<style>
@layer nn-page {
  :root {
    color-scheme: light;
    ${r(i.light)}${c.length?";"+c.join(";"):""}${u?";"+u:""}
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
  .nn-shell { display: grid; grid-template-columns: ${V}; gap: 28px; align-items: start; }
  .nn-slot { min-width: 0; position: relative; } /* ISSUE-38: the containing block for the absolutized */
  @media (max-width: ${Y.sm}px) {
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
    @media (max-width: ${Y.xs}px) { section.hero { grid-template-columns: 1fr; } }
  }
  ${P}
  ${W}
}
</style>
</head>
<body>
<div class="nn-page">
${R}
${x}
${T}
</div>
${b}${L}${e.custom?.body?`
<!--nn-body-->
${e.custom.body}
<!--/nn-body-->`:""}
</body>
</html>
`}var te=class extends Error{constructor(t){super(t),this.name="ParseError"}};function kn(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function D(e,t){if(!kn(e))throw new te(`${t}: expected an object, got ${ue(e)}`);return e}function ue(e){return e===null?"null":Array.isArray(e)?"an array":typeof e}function O(e,t,n={}){if(typeof e!="string")throw new te(`${t}: expected a string, got ${ue(e)}`);if(n.max!==void 0&&e.length>n.max)throw new te(`${t}: longer than ${n.max} characters`);if(n.pattern!==void 0&&!n.pattern.test(e))throw new te(`${t}: malformed`);return e}function ne(e,t){if(!Array.isArray(e))throw new te(`${t}: expected an array, got ${ue(e)}`);return e}function he(e,t,n={}){return O(e[t],t,n)}function me(e,t,n={}){return e[t]===void 0?void 0:O(e[t],t,n)}var gt=["single","with-left-sidebar","with-right-sidebar","both-sidebars"];function vn(e){let t=D(e,"slots");for(let i of Object.keys(t))if(!se.some(r=>r===i))throw new TypeError(`slots.${i}: unknown slot id (expected one of ${se.join(" | ")})`);let n={};for(let i of se){let r=t[i];r!==void 0&&(n[i]=ne(r,`slots.${i}`).map((c,o)=>{let u=D(c,`slots.${i}[${o}]`),g=O(u.kind,`slots.${i}[${o}].kind`,{max:60}),S=u.variant===void 0?void 0:O(u.variant,`slots.${i}[${o}].variant`,{max:40}),k=D(u.props,`slots.${i}[${o}].props`),v={kind:g,props:k};S!==void 0&&(v.variant=S);let H=u.id===void 0?void 0:O(u.id,`slots.${i}[${o}].id`,{max:60});H!==void 0&&(v.id=H);let W=u.label===void 0?void 0:O(u.label,`slots.${i}[${o}].label`,{max:200});W!==void 0&&(v.label=W);let L=u.hidden;if(L!==void 0){if(L!==!0)throw new TypeError(`slots.${i}[${o}].hidden: expected true when present`);v.hidden=!0}let b=u.locked;if(b!==void 0){if(b!==!0)throw new TypeError(`slots.${i}[${o}].locked: expected true when present`);v.locked=!0}let P=u.size;if(P!==void 0){let h=D(P,`slots.${i}[${o}].size`),x={};for(let T of["w","h"]){let a=h[T];if(a!==void 0){if(typeof a!="number"||!Number.isFinite(a)||a<120||a>5e3)throw new TypeError(`slots.${i}[${o}].size.${T}: expected 120-5000`);x[T]=a}}Object.keys(x).length&&(v.size=x)}let V=u.pos;if(V!==void 0){let h=D(V,`slots.${i}[${o}].pos`),x=h.x,T=h.y,a=d=>typeof d=="number"&&Number.isFinite(d)&&Math.abs(d)<=4e3;if(!a(x)||!a(T))throw new TypeError(`slots.${i}[${o}].pos: expected x/y within \xB14000`);v.pos={x,y:T}}let C=u.style;if(C!==void 0){let h=D(C,`slots.${i}[${o}].style`),x={},T=["left","center","right"];if(h.align!==void 0){let f=O(h.align,`slots.${i}[${o}].style.align`,{max:6});if(!T.includes(f))throw new TypeError(`slots.${i}[${o}].style.align: expected left|center|right`);x.align=f}if(h.ts!==void 0&&(x.ts=O(h.ts,`slots.${i}[${o}].style.ts`,{max:60})),h.dock!==void 0){let f=O(h.dock,`slots.${i}[${o}].style.dock`,{max:6});if(!["left","center","right"].includes(f))throw new TypeError(`slots.${i}[${o}].style.dock: expected left|center|right`);x.dock=f}if(h.stretch!==void 0){if(h.stretch!==!0)throw new TypeError(`slots.${i}[${o}].style.stretch: expected true when present`);x.stretch=!0}if(h.absolutized!==void 0){if(h.absolutized!==!0)throw new TypeError(`slots.${i}[${o}].style.absolutized: expected true when present`);x.absolutized=!0}if(h.fx!==void 0){let f=D(h.fx,`slots.${i}[${o}].style.fx`),$={};if(f.entrance!==void 0){let y=O(f.entrance,`slots.${i}[${o}].style.fx.entrance`,{max:6});if(!["rise","fade","zoom"].includes(y))throw new TypeError(`slots.${i}[${o}].style.fx.entrance: expected rise|fade|zoom`);$.entrance=y}if(f.reveal!==void 0){if(f.reveal!==!0)throw new TypeError(`slots.${i}[${o}].style.fx.reveal: expected true when present`);$.reveal=!0}Object.keys($).length&&(x.fx=$)}if(h.padSides!==void 0){let f=D(h.padSides,`slots.${i}[${o}].style.padSides`),$={};for(let y of["t","r","b","l"]){let E=f[y];if(E!==void 0){if(typeof E!="number"||!Number.isFinite(E)||E<0||E>400)throw new TypeError(`slots.${i}[${o}].style.padSides.${y}: expected 0-400`);$[y]=E}}Object.keys($).length&&(x.padSides=$)}for(let[f,$]of[["width",2e3],["pad",400],["fontSize",200],["fontWeight",900]]){let y=h[f];if(y!==void 0){if(typeof y!="number"||!Number.isFinite(y)||y<=0||y>$)throw new TypeError(`slots.${i}[${o}].style.${f}: expected a sane positive number`);x[f]=y}}for(let f of["textColor","bg","borderColor"]){let $=h[f];if($!==void 0){let y=O($,`slots.${i}[${o}].style.${f}`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$|^var\(--[a-z0-9-]+\)$/.test(y))throw new TypeError(`slots.${i}[${o}].style.${f}: expected a color, a role var, or a swatch var`);x[f]=y}}let a=h.z;if(a!==void 0){if(typeof a!="number"||!Number.isInteger(a)||a<0||a>999)throw new TypeError(`slots.${i}[${o}].style.z: expected an integer 0-999`);x.z=a}let d=h.margin;if(d!==void 0){if(typeof d!="number"||!Number.isFinite(d)||d<0||d>400)throw new TypeError(`slots.${i}[${o}].style.margin: expected 0-400`);x.margin=d}for(let[f,$]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let y=h[f];if(y!==void 0){if(typeof y!="number"||!Number.isFinite(y)||y<0||y>$)throw new TypeError(`slots.${i}[${o}].style.${f}: expected a sane number`);x[f]=y}}let z=h.opacity;if(z!==void 0){if(typeof z!="number"||!Number.isFinite(z)||z<0||z>100)throw new TypeError(`slots.${i}[${o}].style.opacity: expected 0-100`);x.opacity=z}let p=h.fontFamily;if(p!==void 0){let f=O(p,`slots.${i}[${o}].style.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(f))throw new TypeError(`slots.${i}[${o}].style.fontFamily: expected a font family list`);x.fontFamily=f}Object.keys(x).length&&(v.style=x)}let _=u.bp;if(_!==void 0){let h=D(_,`slots.${i}[${o}].bp`),x={},T=(a,d)=>{let z={},p=["left","center","right"];if(a.align!==void 0){let A=O(a.align,`${d}.align`,{max:6});if(!p.includes(A))throw new TypeError(`${d}.align: expected left|center|right`);z.align=A}for(let[A,F]of[["width",2e3],["pad",400],["fontSize",200],["fontWeight",900]]){let N=a[A];if(N!==void 0){if(typeof N!="number"||!Number.isFinite(N)||N<=0||N>F)throw new TypeError(`${d}.${A}: expected a sane positive number`);z[A]=N}}for(let A of["textColor","bg","borderColor"]){let F=a[A];if(F!==void 0){let N=O(F,`${d}.${A}`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(N))throw new TypeError(`${d}.${A}: expected a color`);z[A]=N}}let f=a.z;if(f!==void 0){if(typeof f!="number"||!Number.isInteger(f)||f<0||f>999)throw new TypeError(`${d}.z: expected an integer 0-999`);z.z=f}let $=a.margin;if($!==void 0){if(typeof $!="number"||!Number.isFinite($)||$<0||$>400)throw new TypeError(`${d}.margin: expected 0-400`);z.margin=$}for(let[A,F]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let N=a[A];if(N!==void 0){if(typeof N!="number"||!Number.isFinite(N)||N<0||N>F)throw new TypeError(`${d}.${A}: expected a sane number`);z[A]=N}}let y=a.opacity;if(y!==void 0){if(typeof y!="number"||!Number.isFinite(y)||y<0||y>100)throw new TypeError(`${d}.opacity: expected 0-100`);z.opacity=y}let E=a.fontFamily;if(E!==void 0){let A=O(E,`${d}.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(A))throw new TypeError(`${d}.fontFamily: expected a font family list`);z.fontFamily=A}return Object.keys(z).length?z:{}};for(let a of["tablet","mobile"]){let d=h[a];if(d===void 0)continue;let z=D(d,`slots.${i}[${o}].bp.${a}`),p=T(z,`slots.${i}[${o}].bp.${a}`),f=z.size;if(f!==void 0){let y=D(f,`slots.${i}[${o}].bp.${a}.size`),E={};for(let A of["w","h"]){let F=y[A];if(F!==void 0){if(typeof F!="number"||!Number.isFinite(F)||F<120||F>5e3)throw new TypeError(`slots.${i}[${o}].bp.${a}.size.${A}: expected 120-5000`);E[A]=F}}Object.keys(E).length&&(p.size=E)}let $=z.pos;if($!==void 0){let y=D($,`slots.${i}[${o}].bp.${a}.pos`),E=y.x,A=y.y,F=N=>typeof N=="number"&&Number.isFinite(N)&&Math.abs(N)<=4e3;if(!F(E)||!F(A))throw new TypeError(`slots.${i}[${o}].bp.${a}.pos: expected x/y within \xB14000`);p.pos={x:E,y:A}}Object.keys(p).length&&(x[a]=p)}Object.keys(x).length&&(v.bp=x)}let R=u.bind;if(R!==void 0){let h=D(R,`slots.${i}[${o}].bind`),x={};for(let[T,a]of Object.entries(h))x[O(T,`slots.${i}[${o}].bind key`,{max:60})]=O(a,`slots.${i}[${o}].bind.${T}`,{max:60});Object.keys(x).length&&(v.bind=x)}return v}))}return n}function bt(e){try{let t=D(e,"page"),n=he(t,"title",{max:200}),i=me(t,"theme",{max:40});if(i!==void 0&&!Object.keys(re).includes(i))throw new TypeError(`theme: "${i}" is not a known world`);let r=he(t,"layout",{max:20}),c=gt.find(L=>L===r);if(!c)throw new TypeError(`layout: "${r}" is not a known layout (expected one of ${gt.join(" | ")})`);let o=me(t,"description",{max:400}),u;if(t.palette!==void 0&&t.palette!==null){let L=D(t.palette,"palette");u={};for(let[b,P]of Object.entries(L)){if(typeof P!="string")throw new TypeError(`palette.${b}: expected a string, got ${typeof P}`);u[b]=P}}let g,S=t.collections;if(S!=null){let L=ne(S,"collections"),b=new Set,P=L.map((V,C)=>{let _=D(V,`collections[${C}]`),R=O(_.name,`collections[${C}].name`,{max:60}),h=R.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(!h)throw new TypeError(`collections[${C}].name: expected a name with letters or digits`);if(b.has(h))throw new TypeError(`collections[${C}].name: "${R}" collides with another collection`);b.add(h);let x=ne(_.fields??[],`collections[${C}].fields`).map((a,d)=>O(a,`collections[${C}].fields[${d}]`,{max:30}));if(x.length===0||x.length>12)throw new TypeError(`collections[${C}].fields: expected 1-12 fields`);let T=ne(_.records??[],`collections[${C}].records`).slice(0,200).map((a,d)=>{let z=D(a,`collections[${C}].records[${d}]`),p={};for(let f of x){let $=z[f];p[f]=$===void 0?"":O($,`collections[${C}].records[${d}].${f}`,{max:2e3})}return p});return{name:R,fields:x,records:T}});P.length&&(g=P)}let k,v=t.custom;if(v!=null){let L=D(v,"custom"),b={};for(let P of["head","body"]){let V=L[P];if(V!==void 0){let C=O(V,`custom.${P}`,{max:65536});C.trim()&&(b[P]=C)}}Object.keys(b).length&&(k=b)}let H,W=t.design;if(W!=null){let L=D(W,"design"),b={},P=new Set,V=C=>C.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(L.textStyles!==void 0){let C=ne(L.textStyles,"design.textStyles");b.textStyles=C.map((_,R)=>{let h=D(_,`design.textStyles[${R}]`),x=O(h.name,`design.textStyles[${R}].name`,{max:60}),T=V(x);if(!T)throw new TypeError(`design.textStyles[${R}].name: expected a name with letters or digits`);if(P.has("ts:"+T))throw new TypeError(`design.textStyles[${R}].name: "${x}" collides with another token`);P.add("ts:"+T);let a={name:x};if(h.fontFamily!==void 0){let d=O(h.fontFamily,`design.textStyles[${R}].fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(d))throw new TypeError(`design.textStyles[${R}].fontFamily: expected a font family list`);a.fontFamily=d}for(let[d,z]of[["fontSize",200],["fontWeight",900]]){let p=h[d];if(p!==void 0){if(typeof p!="number"||!Number.isFinite(p)||p<=0||p>z)throw new TypeError(`design.textStyles[${R}].${d}: expected a sane positive number`);a[d]=p}}if(h.lineHeight!==void 0){let d=h.lineHeight;if(typeof d!="number"||!Number.isFinite(d)||d<.5||d>4)throw new TypeError(`design.textStyles[${R}].lineHeight: expected 0.5-4`);a.lineHeight=d}if(h.textColor!==void 0){let d=O(h.textColor,`design.textStyles[${R}].textColor`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$|^var\(--[a-z0-9-]+\)$/.test(d))throw new TypeError(`design.textStyles[${R}].textColor: expected a color, a role var, or a swatch var`);a.textColor=d}return a})}if(L.swatches!==void 0){let C=ne(L.swatches,"design.swatches");b.swatches=C.map((_,R)=>{let h=D(_,`design.swatches[${R}]`),x=O(h.name,`design.swatches[${R}].name`,{max:60}),T=V(x);if(!T)throw new TypeError(`design.swatches[${R}].name: expected a name with letters or digits`);if(P.has("sw:"+T))throw new TypeError(`design.swatches[${R}].name: "${x}" collides with another token`);P.add("sw:"+T);let a=O(h.color,`design.swatches[${R}].color`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(a))throw new TypeError(`design.swatches[${R}].color: expected a literal color`);return{name:x,color:a}})}Object.keys(b).length&&(H=b)}return{title:n,theme:i,layout:c,slots:vn(t.slots),...o!==void 0?{description:o}:{},...u!==void 0?{palette:u}:{},...H!==void 0?{design:H}:{},...k!==void 0?{custom:k}:{},...g!==void 0?{collections:g}:{}}}catch(t){throw t instanceof te?new TypeError(t.message):t}}var ee=(e,t)=>({law:e,message:t});function $n(e){let t=[],n=e.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]??"";if(!n)return t;let i=n.match(/<header[\s>]/i);if(!i)return t;let r=n.slice(0,i.index??0);r=r.replace(/<style[^>]*>[\s\S]*?<\/style>/gi,"").replace(/<!--[\s\S]*?-->/g,""),r=r.replace(/<a class="skip-link"[\s\S]*?<\/a>/i,"");let c=r.replace(/<[^>]+>/g,"").trim();c.length>0&&t.push(ee("header",`visible content precedes the header in the body: ${c.slice(0,60)}`));let o=n.slice(i.index??0).match(/<header[^>]*>/i)?.[0]??"";return/\sstyle="[^"]*(max-)?width\s*:/i.test(o)&&t.push(ee("header","the header carries an inline width constraint \u2014 its width is grammar, not style")),t}function Sn(e){let t=[],n=e.replace(/<script[\s\S]*?<\/script>/gi,"");return/<h1[\s>]/i.test(n)||t.push(ee("document-king","no h1 in the static markup \u2014 the name of the page is injected by script")),/<a\s[^>]*href="#[^"]+"/i.test(n)||t.push(ee("document-king","no in-page link in the static markup \u2014 navigation depends on script")),(n.match(/<p[\s>]/gi)??[]).length===0&&t.push(ee("document-king","no prose in the static markup \u2014 the meaning is borrowed from script")),t}function zn(e){let t=(e.match(/<h1[\s>]/gi)??[]).length;return t===1?[]:[ee("single-h1",`a page announces itself once; found ${t}`)]}function Cn(e,t){let n=[],r=(t??[...e.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(o=>o[1]??"").join(`
`)).replace(/@layer\s+[a-z0-9-]+\s*\{/gi,""),c=[...e.matchAll(/data-component="([a-z0-9-]+)"/gi)].map(o=>o[1]??"");for(let o of new Set(c)){let u=new RegExp(`<[^>]*data-component="${o}"[^>]*>`,"i"),g=e.match(u)?.[0]??"",S=g.match(/\bid="([^"]+)"/i)?.[1]??"",k=(g.match(/\bclass="([^"]+)"/i)?.[1]??"").split(/\s+/).filter(Boolean);if(!/container-type\s*:\s*inline-size/.test(r)){n.push(ee("container",`component "${o}" has no container-type: inline-size anywhere in the stylesheet`));continue}[...r.matchAll(/([^{}]+)\{[^}]*container-type[^}]*\}/g)].some(W=>{let L=W[1]??"";return L.includes(`data-component="${o}"`)||S&&L.includes(`#${S}`)||k.some(b=>L.includes(`.${b}`))})||n.push(ee("container",`component "${o}" is not covered by a container-type rule`))}return n}var Tn=["https://wa.me/","https://www.instagram.com/","https://instagram.com/"];function Rn(e){let t=[];for(let n of e.matchAll(/\b(?:src|href)="(https?:\/\/[^"]+)"/gi)){let i=n[1]??"",r=Math.max(e.lastIndexOf("<a ",n.index??0),e.lastIndexOf("<a	",n.index??0)),c=e.indexOf(">",n.index??0);r!==-1&&c!==-1&&e.slice(r,c).startsWith("<a ")||Tn.some(u=>i.startsWith(u))||t.push(ee("offline",`external subresource: ${i.slice(0,80)}`))}return t}function En(e,t,n){try{let i=t(e);return n(e,i)===e?[]:[ee("byte","apply(extract(html)) drifted from html \u2014 the incision is not surgical")]}catch(i){return[ee("byte",`the round trip threw: ${String(i).slice(0,90)}`)]}}var ge={header:{statute:{id:"header",name:"The Header Stands Full Width",statement:"The header, if present, stands at the top of the body and takes the full width of the screen; its height is free, its width is grammar.",severity:"reject"},validate:e=>$n(e),checks:2},"document-king":{statute:{id:"document-king",name:"The Document Stays King",statement:"No script is ever required for a page to render its meaning; the static markup carries the name, the voice, the way in.",severity:"reject"},validate:e=>Sn(e),checks:3},byte:{statute:{id:"byte",name:"The Byte Law",statement:"An edit that changes nothing writes nothing, and every edit proves its own incision: apply(extract(html)) is html, byte for byte.",severity:"reject"},validate:(e,t)=>En(e,t.byte.extract,t.byte.apply),checks:1,when:e=>!!e.byte},"single-h1":{statute:{id:"single-h1",name:"One Announcement",statement:"A page announces itself exactly once \u2014 one h1, no more, no fewer.",severity:"reject"},validate:e=>zn(e),checks:1},container:{statute:{id:"container",name:"Every Component Is a Container",statement:"Every declared component declares container-type: inline-size \u2014 the pot before the weather.",severity:"reject"},validate:(e,t)=>Cn(e,t.css),checks:1},offline:{statute:{id:"offline",name:"The Offline Law",statement:"No external subresources; a page's meaning survives an airplane. WhatsApp and Instagram profile links are channels, not subresources.",severity:"reject"},validate:e=>Rn(e),checks:2},"laws-over-taste":{statute:{id:"laws-over-taste",name:"Laws Override Taste",statement:"The laws reject; taste merely colors. Everything not forbidden is allowed, and the forbidden is small, argued, and tested.",severity:"reject"},validate:()=>[],checks:0}},An=Object.values(ge).map(e=>e.statute),fi=Object.values(ge).map(e=>({id:e.statute.id,name:e.statute.name,statement:e.statute.statement}));function yt(e,t={}){let n=[],i=0;for(let r of An){let c=ge[r.id];c.when&&!c.when(t)||(i+=c.checks,n.push(...c.validate(e,t)))}return{ok:n.length===0,violations:n,checks:i}}function xt(e){let t;try{t=bt(e)}catch(r){if(r instanceof TypeError)return{ok:!1,error:r.message};throw r}let n=mt(t,pt),i=yt(n);return{ok:i.ok,html:n,violations:i.violations,checks:i.checks}}var Ri=Object.fromEntries(Object.entries(re).map(([e,t])=>[e,t.label]));window.StudioEngine={composeHandler:xt};})();
