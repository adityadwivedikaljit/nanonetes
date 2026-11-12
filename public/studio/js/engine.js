(()=>{var p=class extends Error{};var ne=e=>e.replaceAll("&#x27;","'").replaceAll("&#39;","'").replaceAll("&quot;",'"').replaceAll("&amp;","&"),U=e=>e.replaceAll("&","&amp;").replaceAll("'","&#x27;").replaceAll('"',"&quot;"),Q=e=>e.replace(/\[([^\]]+)\]\((https?:[^\s)'"<>]+)\)/g,'<a href="$2" rel="noopener">$1</a>'),de=e=>e.replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g,"[$2]($1)");function re(e,t,n){throw new p(`component "${e}" drifted in ${t}: ${n}`)}function Ae(e,t,n,r){let i=e.match(new RegExp(t.source,t.flags.replace("g","")));return i||re(n,r,"region not found"),i[0]}var nt=["site","stack"],rt=/<header class="site[^"]*">[\s\S]*?<\/header>/,$n=/<span class="brand-mark">([^<]*)<\/span>/,Sn=/<span><strong>([\s\S]*?)<\/strong><br>/,Tn=/<small class="mono" style="font-size:11px;color:var\(--soft\);letter-spacing:\.1em">([^<]*)<\/small>/,zn=/<a class="brand" href="([^"]*)">/,Cn=/<nav class="site-nav" aria-label="([^"]*)">/,En=/<a href="([^"]*)">([^<]*)<\/a>/g;function it(e,t){return Ae(e,rt,"navbar",t)}function Rn(e,t){let n=rt.test(e)&&e.match(/^<header/)?.index===0?e:it(e,t),r=(s,O)=>{let z=n.match(s);return(!z||z[1]===void 0)&&re("navbar",t,`field "${O}" not found`),z[1]},i=n.match(Cn);i||re("navbar",t,'field "nav" not found');let o=i.index+i[0].length,c=n.indexOf("</nav>",o);c<0&&re("navbar",t,'field "nav" not closed');let d=[...n.slice(o,c).matchAll(En)].map(s=>({href:ne(s[1]),label:ne(s[2])}));return d.length||re("navbar",t,"nav has no links"),{brandHref:ne(r(zn,"brand href")),mark:ne(r($n,"mark")),name:ne(r(Sn,"name")),craftUpper:ne(r(Tn,"craft")),navLabel:ne(i[1]),links:d}}function An(e){let t=e.links.map(n=>`<a href="${U(n.href)}">${U(n.label)}</a>`).join("");return`<header class="site">
  <a class="brand" href="${U(e.brandHref)}"><span class="brand-mark">${U(e.mark)}</span>
    <span><strong>${U(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${U(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${U(e.navLabel)}">
    ${t}
  </nav>
</header>`}function On(e){let t=e.links.map(r=>`<a href="${U(r.href)}">${U(r.label)}</a>`).join("");return`<header class="site stack">
  <style>header.site.stack{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}header.site.stack .site-nav{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}</style>
  <a class="brand" href="${U(e.brandHref)}"><span class="brand-mark">${U(e.mark)}</span>
    <span><strong>${U(e.name)}</strong><br><small class="mono" style="font-size:11px;color:var(--soft);letter-spacing:.1em">${U(e.craftUpper)}</small></span></a>
  <nav class="site-nav" aria-label="${U(e.navLabel)}">
    ${t}
  </nav>
</header>`}function tt(e,t="site"){return t==="site"?An(e):t==="stack"?On(e):re("navbar","(render)",`unknown variant "${t}" (known: ${nt.join(", ")})`)}var ot={kind:"navbar",variants:nt,tokens:["--soft"],extract:Rn,render:tt,apply(e,t,n,r="site"){let i=it(e,n),o=tt(t,r);return i===o?e:e.replace(i,()=>o)}};var In=(e,t)=>`<style>[data-component="${e}"]{container-type:inline-size;display:block}</style>
<div data-component="${e}">
${t}
</div>`,Oe=(e,t,n,r,i,o,c)=>({kind:e,name:t,category:n,variants:r,propSpecs:i,defaults:o,render:(d,s)=>In(e,c.render(d,s)),extract:(d,s)=>c.extract(d,s??"catalog")});var Ln=`<style>
[data-component="navbar"]{border-bottom:1px solid var(--line,rgba(0,0,0,.15));padding:14px 20px;display:flex;align-items:baseline;gap:14px}
[data-component="navbar"] .brand{text-decoration:none;font-family:var(--display,Georgia,serif);font-size:1.05rem}
[data-component="navbar"] .brand strong{font-weight:650}
[data-component="navbar"] nav{margin-inline-start:auto;display:flex;gap:10px}
[data-component="navbar"] nav a{text-decoration:none;font-family:var(--label,system-ui,sans-serif);font-size:.75rem;letter-spacing:.08em;text-transform:uppercase;color:var(--soft,rgba(0,0,0,.6))}
[data-component="navbar"] nav a:hover{color:var(--accent,currentColor)}
</style>`,at=(()=>{let e=Oe("navbar","Navigation","Headers",["site","stack"],[{name:"name",tier:"recommended",type:"text",label:"Business name",description:"The business name the header opens every page with."},{name:"links",tier:"recommended",type:"list",label:"Nav items",item:{name:"link",tier:"recommended",type:"text",label:"Link",description:"One menu entry \u2014 the label shown in the nav and the anchor it opens."},description:"The menu across the top, in order \u2014 each entry's label and the section it scrolls to."},{name:"craftUpper",tier:"advanced",type:"text",label:"Craft line (small caps)",description:"The small-caps craft line beside the name \u2014 the trade, in capitals."}],()=>({brandHref:"#top",mark:"YM",name:"Your Business Name",craftUpper:"YOUR CRAFT LINE",navLabel:"Site",links:[{label:"Story",href:"#story"}]}),ot),t=e.render;return e.render=(n,r)=>Ln+t(n,r),e})();var Te=["atelier","centered","split","editorial","ledger"],Pn={atelier:"section.hero.atelier{display:flex;flex-direction:column;gap:30px;max-width:760px}",centered:"section.hero.centered{display:flex;flex-direction:column;align-items:center;text-align:center}",split:"section.hero.split{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}",editorial:"section.hero.editorial{display:grid;gap:34px}",ledger:"section.hero.ledger{display:grid;gap:26px;border-left:3px solid var(--accent);padding-left:26px}"},Dn=/<section class="hero[^"]*">[\s\S]*?<\/section>/,Nn=/<p class="kicker">([\s\S]*?)<\/p>/,Bn=/<h1>([\s\S]*?)<\/h1>/,Vn=/<p class="lede">([\s\S]*?)<\/p>/,Hn=/<div class="facts mono">\s*<span>([\s\S]*?)<\/span>/,jn=/<a class="(btn[^"]*)" href="([^"]*)">([^<]*)<\/a>/g;function st(e,t){return Ae(e,Dn,"hero",t)}function lt(e,t){let n=/<section class="hero/.test(e)&&/^<section class="hero/.test(e.trim())?e:st(e,t),r=n.match(/<section class="(hero[^"]*)"/)?.[1];r||re("hero",t,"section class not found");let i=r.split(/\s+/);(i[0]!=="hero"||i.length!==2)&&re("hero",t,`class "${r}" is not "hero <variant>"`);let o=Te.find(s=>s===i[1]);o||re("hero",t,`unknown variant "${i[1]}"`);let c=(s,O)=>{let z=n.match(s);return(!z||z[1]===void 0)&&re("hero",t,`field "${O}" not found`),z[1]},d=[...n.matchAll(jn)].map(s=>({cls:ne(s[1]),href:s[2],label:ne(s[3])}));return d.length||re("hero",t,"no actions found"),{variant:o,veil:n.includes('class="hero-veil"'),kicker:ne(c(Nn,"kicker")),headline:ne(c(Bn,"headline")),lede:ne(de(c(Vn,"lede"))),credentials:ne(c(Hn,"credentials")),actions:d}}function ct(e){let t=e.actions.map(r=>`      <a class="${U(r.cls)}" href="${r.href}">${U(r.label)}</a>`).join(`
`),n=e.veil?`      <div class="hero-veil" aria-hidden="true"></div>
`:"";return`<section class="hero ${e.variant}">
`+n+`    <p class="kicker">${U(e.kicker)}</p>
    <h1>${U(e.headline)}</h1>
    <p class="lede">${Q(U(e.lede))}</p>
    <div class="facts mono">
      <span>${U(e.credentials)}</span>
    </div>
    <div class="actions">
${t}
    </div>
  </section>`}function dt(e){let t=`<style>${Pn[e.variant]}</style>`;return ct(e).replace(`<section class="hero ${e.variant}">
`,`<section class="hero ${e.variant}">
      ${t}
`)}function Fn(e,t){return lt(e,t).variant}function Wn(e,t,n,r){let i=r??t.variant;Te.includes(i)||re("hero",n,`unknown variant "${i}" (known: ${Te.join(", ")})`);let o=st(e,n);if(Fn(o,n)===i)return e;let c=dt({...t,variant:i});return o===c?e:e.replace(o,()=>c)}var pt={kind:"hero",variants:Te,tokens:["--accent","--soft"],extract:lt,render:(e,t)=>{let n=t??e.variant;return Te.includes(n)||re("hero","(render)",`unknown variant "${t}"`),dt({...e,variant:n})},apply:(e,t,n,r)=>Wn(e,t,n,r),renderShipped:ct};var Mn={arch:'<svg viewBox="0 0 400 500" style="right:4%;top:12%;width:min(38%,340px);opacity:.9" aria-hidden="true"><path d="M200 40 C 90 40 40 140 40 250 L 40 460 L 360 460 L 360 250 C 360 140 310 40 200 40 Z" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".55"/><path d="M200 80 C 120 80 80 160 80 255 L 80 460" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".35"/><circle cx="200" cy="190" r="52" fill="var(--accent)" opacity=".12"/><circle cx="200" cy="190" r="26" fill="var(--accent)" opacity=".2"/></svg>',sun:'<svg viewBox="0 0 300 300" style="right:6%;top:8%;width:min(30%,260px)" aria-hidden="true"><circle cx="150" cy="150" r="70" fill="var(--accent)" opacity=".14"/><circle cx="150" cy="150" r="46" fill="var(--accent)" opacity=".2"/><line x1="150" y1="14" x2="150" y2="46" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="150" y1="254" x2="150" y2="286" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="14" y1="150" x2="46" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="254" y1="150" x2="286" y2="150" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="54" y1="54" x2="77" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="223" y1="223" x2="246" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="246" y1="54" x2="223" y2="77" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/><line x1="77" y1="223" x2="54" y2="246" stroke="var(--accent)" stroke-width="1.2" opacity=".4"/></svg>',waves:'<svg viewBox="0 0 600 240" style="left:0;bottom:0;width:100%;opacity:.5" aria-hidden="true" preserveAspectRatio="none"><path d="M0 160 C 100 100 200 220 300 160 C 400 100 500 220 600 160 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".08"/><path d="M0 190 C 100 130 200 250 300 190 C 400 130 500 250 600 190 L 600 240 L 0 240 Z" fill="var(--accent)" opacity=".12"/><path d="M0 120 C 100 60 200 180 300 120 C 400 60 500 180 600 120" fill="none" stroke="var(--accent)" stroke-width="1" opacity=".3"/></svg>',grid:'<svg viewBox="0 0 400 400" style="right:4%;top:10%;width:min(32%,300px);opacity:.5" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="70" y1="0" x2="70" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="140" y1="0" x2="140" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="210" y1="0" x2="210" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="280" y1="0" x2="280" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="350" y1="0" x2="350" y2="400" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="70" x2="400" y2="70" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="140" x2="400" y2="140" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="210" x2="400" y2="210" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="280" x2="400" y2="280" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><line x1="0" y1="350" x2="400" y2="350" stroke="var(--accent)" stroke-width=".6" opacity=".25"/><circle cx="210" cy="210" r="90" fill="none" stroke="var(--accent)" stroke-width="1.4" opacity=".5"/><circle cx="210" cy="210" r="60" fill="var(--accent)" opacity=".08"/></svg>'},qn={atelier:"arch",centered:"sun",split:"grid",editorial:"waves",ledger:"grid"},ut=(()=>{let e=Oe("hero","Hero Section","Sections",["atelier","centered","split","editorial","ledger"],[{name:"headline",tier:"recommended",type:"text",label:"Headline",description:"The page's opening line \u2014 the largest words on the site, set as the h1."},{name:"actions",tier:"recommended",type:"list",label:"Buttons",item:{name:"action",tier:"recommended",type:"text",label:"Button",description:"One call-to-action - the label on the button and where it points."},description:"The hero call-to-action buttons, in order."},{name:"lede",tier:"recommended",type:"longtext",label:"Lede",description:"The sentence under the headline \u2014 what you do, in one breath."},{name:"variant",tier:"recommended",type:"enum",label:"Chrome",options:["atelier","centered","split","editorial","ledger"],description:"Which chrome dresses the hero \u2014 the layout and ornament the headline sits in."},{name:"veil",tier:"advanced",type:"enum",label:"Veil",options:["on","off"],description:"A soft accent glow layered behind the headline \u2014 'off' keeps the background plain."}],()=>({variant:"atelier",veil:!1,kicker:"THE MAKING",headline:"Rooms that hold lives.",lede:"Measured, made, handed over.",credentials:"SINCE 2012",actions:[{cls:"btn primary",href:"#contact",label:"Begin with a plan"}]}),pt),t=e.render;return e.render=(n,r)=>{let i=t(n,r),o=r??n.variant??"atelier",c=Mn[qn[o]??"arch"]??"";return i.replace(/(<section class="hero [^"]*">)/,`$1
      <div class="hero-art">${c}</div>`)},e})();var se={xs:480,sm:768,md:1024,lg:1280,xl:1536};var a=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),u=e=>e.split("&quot;").join('"').split("&lt;").join("<").split("&gt;").join(">").split("&amp;").join("&"),mt=e=>String(e).replace(/\B(?=(\d{3})+(?!\d))/g,","),A=(e,t)=>`<style>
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
    @media (max-width: ${se.xs}px) { & { padding-inline: 2px; } }
  }
}
@layer nn-${e} {
${t}
}
</style>
<section class="nn-${e}" data-component="${e}">`,w=e=>"</section>";var _n=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title, shown with the chapter marker."},{name:"stats",tier:"recommended",type:"enum",label:"Stat rows",options:["two","three"],description:"How many rows the strip carries \u2014 two for a quiet practice, three when the numbers earn the space."},{name:"numeralScale",tier:"advanced",type:"range",label:"Numeral size (rem)",range:[1.6,3.4],step:.1,unit:"rem",description:"How large the stat numerals render, in rem."}],ht={kind:"proof",name:"Stats",category:"Sections",variants:["rows"],propSpecs:_n,defaults:()=>({heading:"The practice",stats:[{value:"8,145",label:"people follow the work"},{value:"73",label:"reels published"}]}),render:(e,t)=>{if(t!==void 0&&t!=="rows")throw new p(`citizen "proof": unknown variant "${t}" (known: "rows")`);let n=e,r=(n.stats??[]).map(i=>`    <p class="proof-row"><strong>${a(i.value)}</strong><span>${a(i.label)}</span></p>`).join(`
`);return A("proof",`.nn-proof {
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
  @media (max-width: ${se.xs}px) { & .proof-row { gap: 10px; } }
}`)+`
  <h2 class="band-title">${a(n.heading)}</h2>
${r}
${w("proof")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new p(`citizen "proof" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=u(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<p class="proof-row"><strong>([^<]*)<\/strong><span>([^<]*)<\/span><\/p>/g)].map(r=>({value:u(r[1]??""),label:u(r[2]??"")}));return{heading:t,stats:n}}};var Gn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The section's title, drawn above the chapters with the marker beneath it."},{name:"chapters",tier:"recommended",type:"longtext",label:"Chapters",description:"The chapter bodies \u2014 each heading in small caps, its lines of prose beneath."},{name:"chapterMarker",tier:"advanced",type:"enum",label:"Chapter marker",options:["tick","none"],description:"The short accent tick under the title \u2014 'none' hides it for a quieter section."}],ft={kind:"story",name:"Text Section",category:"Sections",variants:["chapters"],propSpecs:Gn,defaults:()=>({heading:"How we work",chapters:[{heading:"The making",lines:["A measured survey first.","Nothing is bought before the plan is agreed on paper."]}]}),render:(e,t)=>{if(t!==void 0&&t!=="chapters")throw new p(`citizen "story": unknown variant "${t}" (known: "chapters")`);let n=e,r=n.chapterMarker==="none"?"display:none":'content:"";height:1px;flex:0 0 44px;background:var(--accent-soft,rgba(0,0,0,.15))',i=(n.chapters??[]).map(o=>`    <h3>${a(o.heading)}</h3>
${(o.lines??[]).map(c=>`    <p>${Q(a(c))}</p>`).join(`
`)}`).join(`
`);return A("story",`.nn-story {
  & .band-title {
    &::after { ${r} }
    /* a real :has: a chapter heading directly after the title tightens the gap */
    &:has(+ h3) { margin-block-end: 12px; }
  }
  & h3 { font-family: var(--label, system-ui, sans-serif); font-size: .78rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); margin: 26px 0 8px; }
  & h3:first-of-type { margin-top: 0; }
  & p { margin: 0 0 14px; line-height: 1.72; }
}`)+`
  <h2 class="band-title">${a(n.heading)}</h2>
${i}
${w("story")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new p(`citizen "story" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=u(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<h3>([^<]*)<\/h3>\n((?: {4}<p>[\s\S]*?<\/p>\n?)+)/g)].map(r=>({heading:u(r[1]??""),lines:[...(r[2]??"").matchAll(/<p>([\s\S]*?)<\/p>/g)].map(i=>u(de(i[1]??"")))}));return{heading:t,chapters:n}}};var Un=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The promise line above the ledger \u2014 what the practice takes on."},{name:"items",tier:"recommended",type:"longtext",label:"Ledger entries",description:"Each entry is a name over a line: the service in small caps, its one-sentence description below."},{name:"accentEdge",tier:"advanced",type:"enum",label:"Entry edge",options:["bottom","left"],law:"laws-over-taste",description:"Where the accent rule sits \u2014 a hairline under each entry, or a bar down the name's left edge."}],gt={kind:"ledger",name:"Services List",category:"Sections",variants:["ledger"],propSpecs:Un,defaults:()=>({heading:"What we take on",items:[{name:"Full homes",line:"Concept to handover, one accountable team."}]}),render:(e,t)=>{if(t!==void 0&&t!=="ledger")throw new p(`citizen "ledger": unknown variant "${t}" (known: "ledger")`);let n=e,r=n.accentEdge==="left"?".nn-ledger dt{border-inline-start:3px solid var(--accent,currentColor);padding-inline-start:10px}":".nn-ledger dd{border-bottom:1px solid var(--line,rgba(0,0,0,.12));padding-bottom:16px}",i=(n.items??[]).map(o=>`      <dt>${a(o.name)}</dt>
      <dd>${a(o.line)}</dd>`).join(`
`);return A("ledger",`.nn-ledger {
  margin: 22px 0 0;
  display: grid;
  & dt { font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .2em; text-transform: uppercase; color: var(--accent, inherit); padding-top: 16px; transition: color .2s; }
  & dd { margin: 6px 0 0; }
  /* a real :has: hovering an entry returns its name to full ink */
  &:has(dd:hover) dt { color: var(--ink, currentColor); }
  ${r}
}`)+`
  <h2 class="band-title">${a(n.heading)}</h2>
    <dl class="ledger nn-ledger">
${i}
    </dl>
${w("ledger")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new p(`citizen "ledger" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=u(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<dt>([^<]*)<\/dt>\n {6}<dd>([^<]*)<\/dd>/g)].map(r=>({name:u(r[1]??""),line:u(r[2]??"")}));return{heading:t,items:n}}};var Yn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The line above the questions \u2014 usually 'Questions', or 'Before you book'."},{name:"items",tier:"recommended",type:"longtext",label:"Questions & answers",description:"Each entry is a question over its answer; the answer stays hidden until the question is opened."}],bt={kind:"faq",name:"FAQ",category:"Sections",variants:["accordion"],propSpecs:Yn,defaults:()=>({heading:"Questions",items:[{q:"What happens in the first session?",a:"We talk \u2014 you set the pace, and nothing is decided for you."},{q:"Is everything confidential?",a:"Yes. What you say stays in the room, within the limits we agree on day one."}]}),render:(e,t)=>{if(t!==void 0&&t!=="accordion")throw new p(`citizen "faq": unknown variant "${t}" (known: "accordion")`);let n=e,r=(n.items??[]).map(i=>`      <details class="faq-item">
        <summary>${a(i.q)}</summary>
        <p>${a(i.a)}</p>
      </details>`).join(`
`);return A("faq",`.faq-box {
  margin: 22px 0 0;
  max-width: 66ch;
  & .faq-item { border-bottom: 1px solid var(--line, rgba(0,0,0,.12)); }
  & summary { cursor: pointer; list-style: none; padding: 16px 28px 16px 0; position: relative; font-family: var(--display, Georgia, serif); font-size: 1.05rem; }
  & summary::-webkit-details-marker { display: none; }
  & summary::after { content: "+"; position: absolute; right: 2px; top: 13px; color: var(--accent, currentColor); font-size: 1.2rem; line-height: 1; }
  & details[open] summary::after { content: "\\2212"; }
  & .faq-item p { margin: 0 0 18px; }
}`)+`
  <h2 class="band-title">${a(n.heading)}</h2>
    <div class="faq-box">
${r}
    </div>
${w("faq")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new p(`citizen "faq" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=u(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<details class="faq-item">\s*<summary>([^<]*)<\/summary>\s*<p>([^<]*)<\/p>\s*<\/details>/g)].map(r=>({q:u(r[1]??""),a:u(r[2]??"")}));return{heading:t,items:n}}};var Jn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The line above the quotes \u2014 usually 'In their words'."},{name:"items",tier:"recommended",type:"longtext",label:"Quotes",description:"Each entry is a quote, the name of the person who said it, and a short line about them."}],yt={kind:"testimonials",name:"Testimonials",category:"Sections",variants:["quotes"],propSpecs:Jn,defaults:()=>({heading:"In their words",items:[{quote:"I came in exhausted and left with a plan I could actually keep.",name:"A. Sharma",role:"twelve weeks in"},{quote:"The first session made more sense than a year of reading on my own.",name:"R. Iyer",role:"parent"}]}),render:(e,t)=>{if(t!==void 0&&t!=="quotes")throw new p(`citizen "testimonials": unknown variant "${t}" (known: "quotes")`);let n=e,r=(n.items??[]).map(i=>`      <figure class="testi">
        <blockquote>${a(i.quote)}</blockquote>
        <figcaption><span class="testi-name">${a(i.name)}</span><span class="testi-role">${a(i.role)}</span></figcaption>
      </figure>`).join(`
`);return A("testimonials",`.testi-grid {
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
  <h2 class="band-title">${a(n.heading)}</h2>
    <div class="testi-grid">
${r}
    </div>
${w("testimonials")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new p(`citizen "testimonials" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=u(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<figure class="testi">\s*<blockquote>(.*?)<\/blockquote>\s*<figcaption><span class="testi-name">([^<]*)<\/span><span class="testi-role">([^<]*)<\/span><\/figcaption>\s*<\/figure>/g)].map(r=>({quote:u(Xn(r[1]??"")),name:u(r[2]??""),role:u(r[3]??"")}));return{heading:t,items:n}}};function Xn(e){return e.replace(/^\u201C/,"").replace(/\u201D$/,"")}var Kn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The line above the tiers \u2014 usually 'Fees' or 'Ways to work together'."},{name:"items",tier:"recommended",type:"longtext",label:"Tiers",description:"Each tier is a name, a price, a period, and the features listed under it, one per line."}],xt={kind:"pricing",name:"Pricing",category:"Sections",variants:["tiers"],propSpecs:Kn,defaults:()=>({heading:"Ways to work together",items:[{name:"Single session",price:"\u20B92,500",period:"50 minutes",features:["One focused hour","A written summary","A next step you can start"]},{name:"Six sessions",price:"\u20B913,500",period:"six weeks",features:["Weekly, same time","Between-session notes","A plan reviewed at the end"]}]}),render:(e,t)=>{if(t!==void 0&&t!=="tiers")throw new p(`citizen "pricing": unknown variant "${t}" (known: "tiers")`);let n=e,r=(n.items??[]).map(i=>`      <article class="tier">
        <h3>${a(i.name)}</h3>
        <p class="tier-price">${a(i.price)}<span class="tier-period">${a(i.period)}</span></p>
        <ul class="tier-feats">${(i.features??[]).map(o=>`<li>${a(o)}</li>`).join("")}</ul>
      </article>`).join(`
`);return A("pricing",`.tier-grid {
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
  <h2 class="band-title">${a(n.heading)}</h2>
    <div class="tier-grid">
${r}
    </div>
${w("pricing")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new p(`citizen "pricing" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=u(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<article class="tier">\s*<h3>([^<]*)<\/h3>\s*<p class="tier-price">([^<]*)<span class="tier-period">([^<]*)<\/span><\/p>\s*<ul class="tier-feats">([\s\S]*?)<\/ul>\s*<\/article>/g)].map(r=>({name:u(r[1]??""),price:u(r[2]??""),period:u(r[3]??""),features:[...(r[4]??"").matchAll(/<li>([^<]*)<\/li>/g)].map(i=>u(i[1]??""))}));return{heading:t,items:n}}};var Zn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The line above the cards \u2014 usually 'What I help with'."},{name:"items",tier:"recommended",type:"longtext",label:"Cards",description:"Each card is a short kicker, a title, and one line describing the service."}],wt={kind:"cards",name:"Service Cards",category:"Sections",variants:["grid"],propSpecs:Zn,defaults:()=>({heading:"What I help with",items:[{kicker:"01",title:"Anxiety & stress",line:"Tools you can use the same week, not someday."},{kicker:"02",title:"Relationships",line:"Understanding the pattern before changing it."},{kicker:"03",title:"Burnout",line:"Rebuilding a week that does not run you down."}]}),render:(e,t)=>{if(t!==void 0&&t!=="grid")throw new p(`citizen "cards": unknown variant "${t}" (known: "grid")`);let n=e,r=(n.items??[]).map(i=>`      <article class="card">
        <span class="card-kicker">${a(i.kicker)}</span>
        <h3>${a(i.title)}</h3>
        <p>${a(i.line)}</p>
      </article>`).join(`
`);return A("cards",`.card-grid {
  margin: 22px 0 0;
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  & .card { border-top: 2px solid var(--accent, currentColor); padding-top: 14px; }
  & .card-kicker { font-family: var(--label, system-ui, sans-serif); font-size: 11px; letter-spacing: .16em; color: var(--soft, rgba(0,0,0,.55)); }
  & h3 { margin: 8px 0 6px; font-family: var(--display, Georgia, serif); font-size: 1.2rem; font-weight: 400; }
  & p { margin: 0; }
}`)+`
  <h2 class="band-title">${a(n.heading)}</h2>
    <div class="card-grid">
${r}
    </div>
${w("cards")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new p(`citizen "cards" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=u(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<article class="card">\s*<span class="card-kicker">([^<]*)<\/span>\s*<h3>([^<]*)<\/h3>\s*<p>([^<]*)<\/p>\s*<\/article>/g)].map(r=>({kicker:u(r[1]??""),title:u(r[2]??""),line:u(r[3]??"")}));return{heading:t,items:n}}};var Qn=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The line the band leads with \u2014 a short, direct invitation."},{name:"note",tier:"recommended",type:"text",label:"Supporting line",description:"One sentence under the title \u2014 the reassurance that lowers the ask."},{name:"cta",tier:"recommended",type:"text",label:"Button label",description:"The words on the button \u2014 an action, not a noun."},{name:"href",tier:"advanced",type:"url",label:"Button link",description:"Where the button goes \u2014 usually the contact section's anchor."}],vt={kind:"cta",name:"Call to Action",category:"Sections",variants:["banner"],propSpecs:Qn,defaults:()=>({heading:"The first step is a conversation.",note:"No commitment, no cost \u2014 just a few minutes to see if this is right for you.",cta:"Start with a call",href:"#contact"}),render:(e,t)=>{if(t!==void 0&&t!=="banner")throw new p(`citizen "cta": unknown variant "${t}" (known: "banner")`);let n=e;return A("cta",`.cta-box {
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
  <h2 class="band-title">${a(n.heading)}</h2>
    <div class="cta-box">
      <p class="cta-note">${a(n.note)}</p>
      <a class="btn primary" href="${a(n.href||"#contact")}">${a(n.cta)}</a>
    </div>
${w("cta")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new p(`citizen "cta" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=u(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=u(e.match(/<p class="cta-note">([^<]*)<\/p>/)?.[1]??""),r=e.match(/<a class="btn primary" href="([^"]*)"/)?.[1]??"",i=u(e.match(/<a class="btn primary" href="[^"]*">([^<]*)<\/a>/)?.[1]??"");return{heading:t,note:n,cta:i,href:u(r)}}};var Ve=["grid","masonry","carousel"],er=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The gallery's title, set above the reel grid."},{name:"reels",tier:"recommended",type:"longtext",label:"Reel paths",description:"Reel paths from your media folder, one per line \u2014 each video shows 4:5 inside the grid."},{name:"quotes",tier:"recommended",type:"longtext",label:"Quotes",description:"Captions worth keeping \u2014 each shows its text, the like count, and the month posted."},{name:"columns",tier:"advanced",type:"number",label:"Grid columns",range:[1,3],description:"How many reels share a row \u2014 one stacked column up to three abreast; in the carousel, how many show per view."},{name:"autoplay",tier:"advanced",type:"enum",label:"Autoplay",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 the strip drifts a reel at a time until the visitor hovers or focuses it."},{name:"arrows",tier:"advanced",type:"enum",label:"Arrows",options:["off","on"],whenVariant:"carousel",description:"Carousel only \u2014 prev and next arrows ride the strip; without script it still scrolls by wheel or touch."}],kt="  & video { width: 100%; aspect-ratio: 4/5; object-fit: cover; display: block; border-radius: 4px; border: 1px solid var(--line, rgba(0,0,0,.12)); background: var(--card, transparent); }",$t="  & .reel-quote { margin: 22px 0 0; & blockquote { margin: 0 0 6px; font-style: italic; } & figcaption { font-family: var(--label, system-ui, sans-serif); font-size: 11.5px; letter-spacing: .12em; color: var(--soft, rgba(0,0,0,.55)); } }",St={kind:"feed",name:"Gallery",category:"Media",variants:[...Ve],propSpecs:er,defaults:()=>({heading:"From the feed",reels:[],quotes:[{text:"A caption worth reading, from the real feed.",likes:12,when:"Jul 2026"}],autoplay:"off",arrows:"off"}),render:(e,t)=>{let n=t??"grid";if(!Ve.includes(n))throw new p(`citizen "feed": unknown layout "${t}" (known: ${Ve.join(", ")})`);let r=e,i=Math.min(Math.max(r.columns??2,1),3),o=B=>String(B??"off")==="on",c=o(r.autoplay),d=o(r.arrows),s=(r.reels??[]).map((B,C)=>`        <figure class="reel">
          <video controls muted playsinline preload="metadata" aria-label="${a(r.reelLabels?.[C]||`Reel ${C+1}`)}">
            <source src="${a(B)}" type="video/mp4">
          </video>
        </figure>`).join(`
`),O=(r.quotes??[]).map(B=>`      <figure class="reel-quote">
        <blockquote><p>${a(B.text)}</p></blockquote>
        <figcaption>&#9825; ${mt(B.likes)} &middot; ${a(B.when)}</figcaption>
      </figure>`).join(`
`),z=s?`  <div class="reel-grid">
${s}
  </div>
`:"",L="",P="";if(n==="grid")L=`  & .reel-grid {
    --nn-feed-cols: ${i};
    display: grid;
    gap: 18px;
    grid-template-columns: repeat(var(--nn-feed-cols), 1fr);
    @container (max-width: 559px) { & { grid-template-columns: 1fr; } }
    @media (max-width: ${se.xs}px) { & { gap: 12px; } }
  }
  & .reel { margin: 0; }`,P=`  <h2 class="band-title">${a(r.heading)}</h2>
${z}${O}`;else if(n==="masonry")L=`  & .reel-grid {
    --nn-feed-cols: ${i};
    column-count: var(--nn-feed-cols);
    column-gap: 18px;
    @container (max-width: 559px) { & { column-count: 1; } }
  }
  & .reel { margin: 0 0 18px; break-inside: avoid; }`,P=`  <h2 class="band-title">${a(r.heading)}</h2>
${z}${O}`;else{L=`  & .car { position: relative; }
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
`:""}  & .reel { margin: 0; }`;let C=d&&s?`  <button class="car-arrow car-prev" type="button" aria-label="Previous reels">\u2039</button>
  <button class="car-arrow car-next" type="button" aria-label="Next reels">\u203A</button>
`:"",E="";if(s&&(d||c)){let b=[];d&&b.push('document.addEventListener("click",function(e){var b=e.target.closest?e.target.closest(".nn-feed .car-arrow"):null;if(!b)return;var st=b.closest(".nn-feed").querySelector(".car-strip");var t=st?st.querySelector(".reel"):null;if(t)st.scrollBy({left:(b.classList.contains("car-prev")?-1:1)*(t.getBoundingClientRect().width+18),behavior:"smooth"});});'),c&&b.push('setInterval(function(){if(s.matches(":hover")||s.matches(":focus-within"))return;var t=s.querySelector(".reel");if(!t)return;var m=s.scrollWidth-s.clientWidth;if(m<=0)return;var n=s.scrollLeft+t.getBoundingClientRect().width+18;s.scrollTo({left:n>m?0:n,behavior:"smooth"});},4000);'),E=`  <script>(function(){var f=document.currentScript.closest(".nn-feed");var s=f?f.querySelector(".car-strip"):null;if(!s)return;${b.join("")}})();<\/script>
`}let V=s?`  <div class="car${c?" car-play":""}">
  <div class="car-strip">
${s}
  </div>
${C}</div>
`:"";return P=`  <h2 class="band-title">${a(r.heading)}</h2>
${V}${O}`,A("feed",`.nn-feed {
${L}
${kt}
${$t}
}`)+`
${P}
${E}${w("feed")}`}return A("feed",`.nn-feed {
${L}
${kt}
${$t}
}`)+`
${P}
${w("feed")}`},extract:e=>{if(!e.includes('<h2 class="band-title">'))throw new p(`citizen "feed" extract: the <h2 class="band-title"> anchor is missing \u2014 this markup is not this citizen's render`);let t=u(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),n=[...e.matchAll(/<source src="([^"]+)" type="video\/mp4">/g)].map(s=>s[1]??""),r=[...e.matchAll(/<video [^>]*aria-label="([^"]*)">/g)].map(s=>u(s[1]??"")),i=[...e.matchAll(/<blockquote><p>([\s\S]*?)<\/p><\/blockquote>\s*<figcaption>&#9825; ([\d,]+) &middot; ([^<&]+)<\/figcaption>/g)].map(s=>({text:u((s[1]??"").replace(/<br\s*\/?>/g,`
`)),likes:Number((s[2]??"0").replace(/,/g,"")),when:(s[3]??"").trim()})),o=Number(e.match(/--nn-feed-cols:\s*(\d+)/)?.[1]??2),c=e.includes("car-play")?"on":"off",d=e.includes("car-arrow")?"on":"off";return{heading:t,reels:n,reelLabels:r,quotes:i,columns:o,autoplay:c,arrows:d}}};var tr=`<script data-nn-contact>(function(){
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
})();<\/script>`,nr=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the booking form."},{name:"note",tier:"recommended",type:"longtext",label:"Intro note",description:"The one-line promise under the title \u2014 what writing in earns the visitor."},{name:"cta",tier:"recommended",type:"text",label:"Button text",description:"The submit button's text \u2014 the words the visitor presses to send the form."},{name:"whatsapp",tier:"recommended",type:"text",label:"WhatsApp digits",description:"The number the WhatsApp link dials \u2014 digits only."},{name:"fieldStyle",tier:"advanced",type:"enum",label:"Field style",options:["boxed","underline"],law:"laws-over-taste",description:"How the fields draw \u2014 a boxed outline the eye can rest on (the default), or the quiet underline for bands that want to disappear."}],Tt={kind:"contact",name:"Contact Form",category:"Forms",variants:["form"],propSpecs:nr,defaults:()=>({heading:"Say hello",note:"Write two lines \u2014 the reply comes the same day.",cta:"Say hello",whatsapp:"919876543210"}),render:(e,t)=>{if(t!==void 0&&t!=="form")throw new p(`citizen "contact": unknown variant "${t}" (known: "form")`);let n=e,r=n.fieldStyle==="underline"?"is-underline":"is-boxed";return A("contact",`.nn-contact {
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
  <h2 class="band-title">${a(n.heading)}</h2>
    <p>${Q(a(n.note))}</p>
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
      <button class="form-submit" type="submit">${a(n.cta)}</button>
    </form>
${tr}
    <p class="book-alt">Prefer to write directly? <a href="https://wa.me/${a(n.whatsapp)}">WhatsApp us</a>.</p>
${w("contact")}`},extract:e=>{if(!e.includes('class="book-form"'))throw new p(`citizen "contact" extract: the class="book-form" anchor is missing \u2014 this markup is not this citizen's render`);return{heading:u(e.match(/<h2 class="band-title">([^<]*)<\/h2>/)?.[1]??""),note:u(de(e.match(/<\/h2>\s*<p>([\s\S]*?)<\/p>/)?.[1]??"")),cta:u(e.match(/<button class="form-submit"[^>]*>([^<]+)<\/button>/)?.[1]??""),whatsapp:e.match(/https:\/\/wa\.me\/(\d+)/)?.[1]??"",fieldStyle:e.match(/class="form-field is-(\w+)"/)?.[1]==="underline"?"underline":void 0}}};var rr=[{name:"mark",tier:"recommended",type:"text",label:"Footer mark",description:"The closing line of every page \u2014 the studio's name and city, in soft ink."},{name:"phone",tier:"recommended",type:"text",label:"Phone",description:"The number shown at the close, linked to WhatsApp with the same digits."},{name:"igHandle",tier:"advanced",type:"text",label:"Instagram handle",description:"The Instagram profile linked after the phone \u2014 the handle without the @."}],zt={kind:"footer",name:"Footer",category:"Footer",variants:["closing"],propSpecs:rr,defaults:()=>({mark:"The Studio \xB7 The City",phone:"+91 98765 43210",igHandle:"thestudio"}),render:(e,t)=>{if(t!==void 0&&t!=="closing")throw new p(`citizen "footer": unknown variant "${t}" (known: "closing")`);let n=e,r=n.phone.replace(/\D/g,""),i=n.igHandle?` &middot; <a class="foot-ig" href="https://www.instagram.com/${a(n.igHandle)}/">@${a(n.igHandle)}</a>`:"";return`<style>
.nn-footer{container-type:inline-size;display:block;border-top:1px solid var(--line,rgba(0,0,0,.15));padding:34px 20px 52px;color:var(--soft,rgba(0,0,0,.55));font-size:13.5px}
.nn-footer p{margin:0 0 8px}
.nn-footer a{color:inherit}
</style>
<footer class="nn-footer" data-component="footer">
  <p class="foot-mark">${a(n.mark)}</p>
  <p class="foot-links">WhatsApp <a class="foot-tel" href="https://wa.me/${r}">${a(n.phone)}</a>${i}</p>
</footer>`},extract:e=>{if(!e.includes('class="foot-mark"'))throw new p(`citizen "footer" extract: the class="foot-mark" anchor is missing \u2014 this markup is not this citizen's render`);return{mark:u(e.match(/class="foot-mark">([^<]*)<\/p>/)?.[1]??""),phone:u(e.match(/class="foot-tel"[^>]*>([^<]+)<\/a>/)?.[1]??""),igHandle:e.match(/class="foot-ig" href="https:\/\/www\.instagram\.com\/([^"/]+)\/">/)?.[1]??""}}};var He=["free","arch","circle"],ir=[{name:"src",tier:"recommended",type:"media",label:"Picture",accept:["image/jpeg","image/png","image/webp","image/gif"],description:"The picture: upload from your device (embedded, works everywhere), a site path (assets/studio/\u2026 or instagram/\u2026), or a data URL. No https:// links \u2014 the offline law keeps the page alive on a plane."},{name:"alt",tier:"recommended",type:"text",label:"Alt text",required:!0,description:"What the picture shows, in words \u2014 the honesty law. An unnamed picture does not enter the page; say what a visitor would see."},{name:"shape",tier:"recommended",type:"enum",label:"Shape",options:[...He],description:"The frame the picture wears \u2014 free stands square, arch carries the house's rounded vault, circle rounds it to a coin."},{name:"focal",tier:"advanced",type:"text",label:"Focal point",description:"Where the picture's centre sits when the shape must crop it \u2014 'X% Y%'; '50% 30%' keeps a face high inside the arch."}],Ct={kind:"image",name:"Image",category:"Media",variants:["frame"],propSpecs:ir,defaults:()=>({src:"",alt:"The picture's name, in one honest line.",shape:"arch",focal:""}),render:(e,t)=>{if(t!==void 0&&t!=="frame")throw new p(`citizen "image": unknown variant "${t}" (known: "frame")`);let n=e,r=He.includes(n.shape)?n.shape:void 0;if(!r)throw new p(`citizen "image": unknown shape "${String(n.shape)}" (known: ${He.join(", ")})`);let i=String(n.alt??""),o=String(n.focal??"").trim(),c=o?` style="object-position: ${a(o)}"`:"",d=String(n.src??"").trim()===""?`  <figure class="pic shape-${r} pic-empty" role="img" aria-label="${a(i)}"></figure>`:`  <figure class="pic shape-${r}">
    <img src="${a(n.src)}" alt="${a(i)}" loading="lazy"${c}>
  </figure>`;return A("image",`.nn-image {
  & .pic { margin: 0; }
  & .pic img, & .pic.pic-empty { width: 100%; display: block; object-fit: cover; }
  & .shape-free img, & .shape-free.pic-empty { aspect-ratio: 4/3; border-radius: 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-arch img, & .shape-arch.pic-empty { aspect-ratio: 3/4; border-radius: 999px 999px 6px 6px; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .shape-circle img, & .shape-circle.pic-empty { aspect-ratio: 1/1; border-radius: 50%; border: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .pic-empty {
    background: repeating-linear-gradient(45deg, transparent 0 9px, var(--accent-soft, rgba(0,0,0,.05)) 9px 18px);
  }
  @media (max-width: ${se.xs}px) { & .pic { margin-inline: 2px; } }
}`)+`
${d}
${w("image")}`},extract:(e,t)=>{let n=t??"catalog";if(!e.includes('data-component="image"'))throw new p(`citizen "image" extract [${n}]: the data-component="image" anchor is missing \u2014 this markup is not this citizen's render`);let r=e.match(/<figure[^>]*class="pic shape-(free|arch|circle)/)?.[1];if(!r)throw new p(`citizen "image" extract [${n}]: no shape class found \u2014 this markup is not this citizen's render`);let i=e.match(/<img ([^>]*)>/)?.[1]??"",o=(O,z)=>O.match(new RegExp(`${z}="([^"]*)"`))?.[1],c=o(i,"alt")??e.match(/aria-label="([^"]*)"/)?.[1]??"",d=o(i,"src")??"",s=(e.match(/object-position:\s*([^"]+)/)?.[1]??"").trim();return{src:u(d),alt:u(c),shape:r,focal:u(s)}}};var je=["p","h2","h3","h4"],or=[{name:"text",tier:"recommended",type:"longtext",label:"Text",description:"The paragraph itself \u2014 [label](https://url) makes a link, the DESIGN group sets its type."},{name:"tag",tier:"advanced",type:"enum",label:"Tag",options:[...je],description:"Which element carries it \u2014 p for prose, h2/h3/h4 for a heading (the page's one h1 stays the hero's)."}],Et={kind:"text",name:"Text",category:"Basics",variants:["block"],propSpecs:or,defaults:()=>({text:"Write here \u2014 one honest paragraph.",tag:"p"}),render:(e,t)=>{if(t!==void 0&&t!=="block")throw new p(`citizen "text": unknown variant "${t}" (known: "block")`);let n=e,r=je.includes(n.tag)?n.tag:"p";return A("text",`& .nn-text-body { margin: 0; }
`)+`
  <div class="nn-text"><${r} class="nn-text-body">${Q(a(n.text))}</${r}></div>
${w("text")}`},extract:e=>{let t=e.match(/<div[^>]*class="[^"]*nn-text[^"]*"[^>]*><(p|h2|h3|h4)[^>]*>([\s\S]*?)<\/\1><\/div>/);if(!t)throw new p(`citizen "text" extract: the class="nn-text" anchor is missing \u2014 this markup is not this citizen's render`);return{text:u(de(t[2]??"")),tag:je.includes(t[1]??"")?t[1]:"p"}}},ar=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The words on the button."},{name:"href",tier:"recommended",type:"text",label:"Points to",description:"Where it opens \u2014 an anchor (#section) or a path (/page)."}],Rt={kind:"button",name:"Button",category:"Basics",variants:["cta"],propSpecs:ar,defaults:()=>({label:"Say hello",href:"#contact"}),render:(e,t)=>{if(t!==void 0&&t!=="cta")throw new p(`citizen "button": unknown variant "${t}" (known: "cta")`);let n=e;return A("button",`& .btn { display: inline-block; margin: 0; }
`)+`
  <div class="nn-button"><a class="btn" href="${a(n.href)}">${a(n.label)}</a></div>
${w("button")}`},extract:e=>{let t=e.match(/<div[^>]*class="[^"]*nn-button[^"]*"[^>]*>\s*<a[^>]*class="[^"]*\bbtn\b[^"]*"\s+href="([^"]*)">([^<]*)<\/a>\s*<\/div>/);if(!t)throw new p(`citizen "button" extract: the class="nn-button" anchor is missing \u2014 this markup is not this citizen's render`);return{href:u(t[1]??""),label:u(t[2]??"")}}},At={kind:"box",name:"Box",category:"Basics",variants:["area"],propSpecs:[],defaults:()=>({}),render:(e,t)=>{if(t!==void 0&&t!=="area")throw new p(`citizen "box": unknown variant "${t}" (known: "area")`);return A("box",`& { min-height: 120px; }
`)+w("box")},extract:e=>{if(!/<section[^>]*class="[^"]*\bnn-box\b/.test(e))throw new p(`citizen "box" extract: the class="nn-box" anchor is missing \u2014 this markup is not this citizen's render`);return{}}};var ue=e=>[{name:"label",tier:"recommended",type:"text",label:"Label",description:`The ${e}'s label, above the field.`},{name:"placeholder",tier:"recommended",type:"text",label:"Placeholder",description:"The hint inside the empty field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],K=(e,t)=>A("ui-"+e,t),Z=`& .ui-label { display: block; font-family: var(--label, system-ui, sans-serif); font-size: .72rem; letter-spacing: .14em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.55)); margin-bottom: 8px; }
  & .ui-field { width: 100%; box-sizing: border-box; font: inherit; color: inherit; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; padding: 10px 12px; }
  & .ui-field:focus { outline: none; border-color: var(--accent, currentColor); box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent, currentColor) 18%, transparent); }
  & .ui-help { font-size: .8rem; color: var(--soft, rgba(0,0,0,.5)); margin-top: 6px; }
  & .ui-row { display: flex; align-items: center; gap: 10px; }
  & .ui-row .ui-label { margin: 0; text-transform: none; font-size: .95rem; letter-spacing: 0; }
  & .ui-row .ui-field { width: auto; } /* a checkbox must not stretch across the row */`,sr=[...ue("input"),{name:"required",tier:"advanced",type:"enum",label:"Required",options:["off","on"],description:"Marks the field required \u2014 the browser enforces it when a Submit pairs."}],ee=(e,t)=>{let n=e.indexOf('class="nn-'+t+'"');if(n===-1)return"";let r=e.indexOf("<div",n),i=0,o=r;for(;o<e.length;){let c=e.indexOf("<div",o),d=e.indexOf("</div>",o);if(d===-1)break;if(c!==-1&&c<d){i++,o=c+4;continue}if(i--,o=d+6,i===0)return e.slice(r,d+6)}return e.slice(r)},le=e=>u((e.match(/<label[^>]*>([\s\S]*?)<\/label>/)??["",""])[1]??""),ie=e=>u((e.match(/<div class="ui-help">([\s\S]*?)<\/div>/)??["",""])[1]??""),Ot={kind:"ui-input",name:"Text Input",category:"UI Components",variants:["field"],propSpecs:sr,defaults:()=>({label:"Your name",placeholder:"Type here\u2026",help:"",required:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new p(`citizen "ui-input": unknown variant "${t}" (known: "field")`);let n=e;return K("input",Z)+`
  <div class="nn-ui-input">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="text" placeholder="${a(n.placeholder)}"${n.required==="on"?" required":""}>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${w("ui-input")}`},extract:e=>{let t=ee(e,"ui-input");if(!t)throw new p(`citizen "ui-input" extract: the class="nn-ui-input" anchor is missing \u2014 this markup is not this citizen's render`);return{label:le(t),placeholder:u((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),required:/\srequired[\s>]/.test(t)?"on":"off",help:ie(t)}}},lr=[...ue("dropdown"),{name:"options",tier:"recommended",type:"list",label:"Options",item:{name:"option",tier:"recommended",type:"text",label:"Option",description:"One choice in the dropdown."},description:"The choices, in order."}],It={kind:"ui-dropdown",name:"Dropdown",category:"UI Components",variants:["select"],propSpecs:lr,defaults:()=>({label:"What do you need",placeholder:"Choose one\u2026",help:"",options:["Option one","Option two","Option three"]}),render:(e,t)=>{if(t!==void 0&&t!=="select")throw new p(`citizen "ui-dropdown": unknown variant "${t}" (known: "select")`);let n=e,r=(n.options??[]).map(i=>`      <option>${a(i)}</option>`).join(`
`);return K("dropdown",Z)+`
  <div class="nn-ui-dropdown">
    <label class="ui-label">${a(n.label)}</label>
    <select class="ui-field">
      <option disabled selected>${a(n.placeholder)}</option>
${r}
    </select>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${w("ui-dropdown")}`},extract:e=>{let t=ee(e,"ui-dropdown");if(!t)throw new p(`citizen "ui-dropdown" extract: the class="nn-ui-dropdown" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<option>([\s\S]*?)<\/option>/g)].map(r=>u(r[1]??""));return{label:le(t),placeholder:u((t.match(/<option disabled selected>([\s\S]*?)<\/option>/)??["",""])[1]??""),options:n,help:ie(t)}}},cr=[...ue("slider"),{name:"min",tier:"recommended",type:"number",label:"Min",range:[0,1e3],description:"The lowest value the slider reaches."},{name:"max",tier:"recommended",type:"number",label:"Max",range:[1,1e3],description:"The highest value the slider reaches."},{name:"value",tier:"recommended",type:"number",label:"Start at",range:[0,1e3],description:"The value the handle starts at."}],Lt={kind:"ui-slider",name:"Slider",category:"UI Components",variants:["range"],propSpecs:cr,defaults:()=>({label:"Budget",placeholder:"",help:"",min:0,max:100,value:40}),render:(e,t)=>{if(t!==void 0&&t!=="range")throw new p(`citizen "ui-slider": unknown variant "${t}" (known: "range")`);let n=e;return K("slider",Z)+`
  <div class="nn-ui-slider">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="range" min="${n.min??0}" max="${n.max??100}" value="${n.value??0}">
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${w("ui-slider")}`},extract:e=>{let t=ee(e,"ui-slider");if(!t)throw new p(`citizen "ui-slider" extract: the class="nn-ui-slider" anchor is missing \u2014 this markup is not this citizen's render`);let n=r=>Number((t.match(new RegExp(r+'="([\\d.-]+)"'))??["","0"])[1]??0);return{label:le(t),min:n("min"),max:n("max"),value:n("value"),help:ie(t)}}},dr=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The toggle's label, beside the switch."},{name:"on",tier:"recommended",type:"enum",label:"Starts",options:["off","on"],description:"Whether the switch starts on."}],Pt={kind:"ui-toggle",name:"Toggle",category:"UI Components",variants:["switch"],propSpecs:dr,defaults:()=>({label:"Email me updates",on:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="switch")throw new p(`citizen "ui-toggle": unknown variant "${t}" (known: "switch")`);let n=e,r=n.on==="on";return K("toggle",Z+`& .ui-switch { appearance: none; width: 44px; height: 24px; border-radius: 999px; background: var(--line, rgba(0,0,0,.2)); position: relative; cursor: pointer; transition: background .2s; }
  & .ui-switch:checked { background: var(--accent, currentColor); }
  & .ui-switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: left .2s; }
  & .ui-switch:checked::after { left: 23px; }
`)+`
  <div class="nn-ui-toggle">
    <div class="ui-row">
      <input class="ui-switch" type="checkbox"${r?" checked":""}>
      <label class="ui-label">${a(n.label)}</label>
    </div>
  </div>
${w("ui-toggle")}`},extract:e=>{let t=ee(e,"ui-toggle");if(!t)throw new p(`citizen "ui-toggle" extract: the class="nn-ui-toggle" anchor is missing \u2014 this markup is not this citizen's render`);return{label:le(t),on:/\schecked[\s>]/.test(t)?"on":"off"}}},pr=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The checkbox's label, beside it."},{name:"checked",tier:"advanced",type:"enum",label:"Starts",options:["off","on"],description:"Whether it starts checked."}],Dt={kind:"ui-check",name:"Checkbox",category:"UI Components",variants:["check"],propSpecs:pr,defaults:()=>({label:"I agree to the terms",checked:"off"}),render:(e,t)=>{if(t!==void 0&&t!=="check")throw new p(`citizen "ui-check": unknown variant "${t}" (known: "check")`);let n=e;return K("check",Z)+`
  <div class="nn-ui-check">
    <div class="ui-row">
      <input class="ui-field" type="checkbox"${n.checked==="on"?" checked":""}>
      <label class="ui-label">${a(n.label)}</label>
    </div>
  </div>
${w("ui-check")}`},extract:e=>{let t=ee(e,"ui-check");if(!t)throw new p(`citizen "ui-check" extract: the class="nn-ui-check" anchor is missing \u2014 this markup is not this citizen's render`);return{label:le(t),checked:/\schecked[\s>]/.test(t)?"on":"off"}}},ur=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The rating's label, above the stars."},{name:"max",tier:"recommended",type:"number",label:"Stars",range:[3,10],description:"How many stars the rating shows."},{name:"value",tier:"advanced",type:"number",label:"Filled",range:[0,10],description:"How many start filled."}],Nt={kind:"ui-rating",name:"Rating",category:"UI Components",variants:["stars"],propSpecs:ur,defaults:()=>({label:"Rate the work",max:5,value:0}),render:(e,t)=>{if(t!==void 0&&t!=="stars")throw new p(`citizen "ui-rating": unknown variant "${t}" (known: "stars")`);let n=e,r=Math.max(3,Math.min(10,n.max??5)),i=Math.max(0,Math.min(r,n.value??0)),o="";for(let c=1;c<=r;c++)o+=`<span class="ui-star${c<=i?" filled":""}">\u2605</span>`;return K("rating",Z+`& .ui-stars { font-size: 22px; letter-spacing: 4px; color: var(--line, rgba(0,0,0,.2)); }
  & .ui-star.filled { color: var(--accent, currentColor); }
`)+`
  <div class="nn-ui-rating">
    <label class="ui-label">${a(n.label)}</label>
    <div class="ui-stars">${o}</div>
  </div>
${w("ui-rating")}`},extract:e=>{if(e.indexOf('class="nn-ui-rating"')===-1)throw new p(`citizen "ui-rating" extract: the class="nn-ui-rating" anchor is missing \u2014 this markup is not this citizen's render`);let t=e.indexOf("<label",e.indexOf('class="nn-ui-rating"')),n=u((e.slice(t,e.indexOf("</label>",t)).match(/>([\s\S]*)$/)??["",""])[1]??""),r=e.indexOf('class="ui-stars"',t),i=e.slice(e.indexOf(">",r)+1,e.indexOf("</div>",r));if(!i)throw new p(`citizen "ui-rating" extract: the class="nn-ui-rating" anchor is missing \u2014 this markup is not this citizen's render`);let o=(i.match(/ui-star/g)??[]).length,c=(i.match(/ui-star filled/g)??[]).length;return{label:n,max:o,value:c}}},mr=[...ue("text area"),{name:"rows",tier:"advanced",type:"number",label:"Rows",range:[2,20],description:"How tall the field starts."}],Bt={kind:"ui-textarea",name:"Text Area",category:"UI Components",variants:["long"],propSpecs:mr,defaults:()=>({label:"Tell us more",placeholder:"A few lines\u2026",help:"",rows:5}),render:(e,t)=>{if(t!==void 0&&t!=="long")throw new p(`citizen "ui-textarea": unknown variant "${t}" (known: "long")`);let n=e,r=Math.max(2,Math.min(20,n.rows??5));return K("textarea",Z)+`
  <div class="nn-ui-textarea">
    <label class="ui-label">${a(n.label)}</label>
    <textarea class="ui-field" rows="${r}" placeholder="${a(n.placeholder)}"></textarea>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${w("ui-textarea")}`},extract:e=>{let t=ee(e,"ui-textarea");if(!t)throw new p(`citizen "ui-textarea" extract: the class="nn-ui-textarea" anchor is missing \u2014 this markup is not this citizen's render`);return{label:le(t),placeholder:u((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),rows:Number((t.match(/rows="(\d+)"/)??["","5"])[1]??5),help:ie(t)}}},hr=[...ue("number input"),{name:"min",tier:"recommended",type:"number",label:"Min",range:[-1e4,1e4],description:"The lowest value accepted."},{name:"max",tier:"recommended",type:"number",label:"Max",range:[-1e4,1e4],description:"The highest value accepted."},{name:"step",tier:"advanced",type:"number",label:"Step",range:[1,1e3],description:"How much one arrow-click moves."}],Vt={kind:"ui-number",name:"Number Input",category:"UI Components",variants:["field"],propSpecs:hr,defaults:()=>({label:"Guests",placeholder:"How many?",help:"",min:1,max:20,step:1}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new p(`citizen "ui-number": unknown variant "${t}" (known: "field")`);let n=e;return K("number",Z)+`
  <div class="nn-ui-number">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="number" min="${n.min??0}" max="${n.max??100}" step="${n.step??1}" placeholder="${a(n.placeholder)}">
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${w("ui-number")}`},extract:e=>{let t=ee(e,"ui-number");if(!t)throw new p(`citizen "ui-number" extract: the class="nn-ui-number" anchor is missing \u2014 this markup is not this citizen's render`);let n=(r,i)=>Number((t.match(new RegExp("\\s"+r+'="(-?[\\d.]+)"'))??["",String(i)])[1]??i);return{label:le(t),placeholder:u((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),min:n("min",0),max:n("max",100),step:n("step",1),help:ie(t)}}},fr=[...ue("radio group"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the group."},description:"The choices, in order \u2014 one carries the check."},{name:"picked",tier:"advanced",type:"number",label:"Checked choice",range:[1,30],description:"Which choice starts checked (1-based)."}],Ht={kind:"ui-radio",name:"Radio Group",category:"UI Components",variants:["one"],propSpecs:fr,defaults:()=>({label:"The occasion",placeholder:"",help:"",options:["Bridal","Party","Everyday"],picked:1}),render:(e,t)=>{if(t!==void 0&&t!=="one")throw new p(`citizen "ui-radio": unknown variant "${t}" (known: "one")`);let n=e,r=Math.max(1,Math.min((n.options??[]).length,n.picked??1)),i=(n.options??[]).map((o,c)=>`    <div class="ui-row">
      <input class="ui-field" type="radio"${c+1===r?" checked":""}>
      <label class="ui-label">${a(o)}</label>
    </div>`).join(`
`);return K("radio",Z)+`
  <div class="nn-ui-radio">
    <label class="ui-label">${a(n.label)}</label>
${i}
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${w("ui-radio")}`},extract:e=>{let t=ee(e,"ui-radio");if(!t)throw new p(`citizen "ui-radio" extract: the class="nn-ui-radio" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(i=>u(i[1]??"")),r=[...t.matchAll(/<input class="ui-field" type="radio"(\s+checked)?>/g)].findIndex(i=>i[1])+1||1;return{label:n[0]??"",options:n.slice(1),picked:r,help:ie(t)}}},gr=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The date's label, above the field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],jt={kind:"ui-date",name:"Date",category:"UI Components",variants:["day"],propSpecs:gr,defaults:()=>({label:"The date",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="day")throw new p(`citizen "ui-date": unknown variant "${t}" (known: "day")`);let n=e;return K("date",Z)+`
  <div class="nn-ui-date">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="date">
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${w("ui-date")}`},extract:e=>{let t=ee(e,"ui-date");if(!t)throw new p(`citizen "ui-date" extract: the class="nn-ui-date" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="date"/.test(t))throw new p('citizen "ui-date" extract: the date field is missing from the anchor slice');return{label:le(t),help:ie(t)}}},br=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The upload's label, above the picker."},{name:"accept",tier:"advanced",type:"text",label:"Accept",description:"The file types the picker allows \u2014 e.g. .pdf,.jpg"},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the picker."}],Ft={kind:"ui-file",name:"File Upload",category:"UI Components",variants:["pick"],propSpecs:br,defaults:()=>({label:"Send a reference",accept:"",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="pick")throw new p(`citizen "ui-file": unknown variant "${t}" (known: "pick")`);let n=e,r=(n.accept??"").trim();return K("file",Z+`& .ui-filefield { padding: 8px 10px; }
`)+`
  <div class="nn-ui-file">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field ui-filefield" type="file"${r?` accept="${a(r)}"`:""}>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${w("ui-file")}`},extract:e=>{let t=ee(e,"ui-file");if(!t)throw new p(`citizen "ui-file" extract: the class="nn-ui-file" anchor is missing \u2014 this markup is not this citizen's render`);return{label:le(t),accept:u((t.match(/accept="([^"]*)"/)??["",""])[1]??""),help:ie(t)}}},yr=[...ue("search field")],Wt={kind:"ui-search",name:"Search",category:"UI Components",variants:["field"],propSpecs:yr,defaults:()=>({label:"Search the site",placeholder:"What are you looking for\u2026",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="field")throw new p(`citizen "ui-search": unknown variant "${t}" (known: "field")`);let n=e;return K("search",Z)+`
  <div class="nn-ui-search">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="search" placeholder="${a(n.placeholder)}">
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${w("ui-search")}`},extract:e=>{let t=ee(e,"ui-search");if(!t)throw new p(`citizen "ui-search" extract: the class="nn-ui-search" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="search"/.test(t))throw new p('citizen "ui-search" extract: the search field is missing from the anchor slice');return{label:le(t),placeholder:u((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),help:ie(t)}}},xr=[...ue("checkbox group"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the group."},description:"The choices, in order \u2014 any number carry checks."},{name:"checked",tier:"advanced",type:"text",label:"Checked choices",description:'Which choices start checked, comma-separated positions \u2014 e.g. "1,3" (1-based).'}],Mt={kind:"ui-checks",name:"Checkbox Group",category:"UI Components",variants:["many"],propSpecs:xr,defaults:()=>({label:"The services",placeholder:"",help:"",options:["Bridal","Party","Everyday"],checked:"1"}),render:(e,t)=>{if(t!==void 0&&t!=="many")throw new p(`citizen "ui-checks": unknown variant "${t}" (known: "many")`);let n=e,r=new Set((n.checked??"").split(",").map(o=>parseInt(o.trim(),10)).filter(o=>Number.isFinite(o)&&o>=1)),i=(n.options??[]).map((o,c)=>`    <div class="ui-row">
      <input class="ui-field" type="checkbox"${r.has(c+1)?" checked":""}>
      <label class="ui-label">${a(o)}</label>
    </div>`).join(`
`);return K("checks",Z)+`
  <div class="nn-ui-checks">
    <label class="ui-label">${a(n.label)}</label>
${i}
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${w("ui-checks")}`},extract:e=>{let t=ee(e,"ui-checks");if(!t)throw new p(`citizen "ui-checks" extract: the class="nn-ui-checks" anchor is missing \u2014 this markup is not this citizen's render`);let n=[...t.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(i=>u(i[1]??"")),r=[...t.matchAll(/<input class="ui-field" type="checkbox"(\s+checked)?>/g)].map((i,o)=>i[1]?o+1:0).filter(Boolean);return{label:n[0]??"",options:n.slice(1),checked:r.join(","),help:ie(t)}}},wr=[{name:"label",tier:"recommended",type:"text",label:"Label",description:"The time's label, above the field."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the field."}],qt={kind:"ui-time",name:"Time",category:"UI Components",variants:["hour"],propSpecs:wr,defaults:()=>({label:"The time",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="hour")throw new p(`citizen "ui-time": unknown variant "${t}" (known: "hour")`);let n=e;return K("time",Z)+`
  <div class="nn-ui-time">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="time">
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${w("ui-time")}`},extract:e=>{let t=ee(e,"ui-time");if(!t)throw new p(`citizen "ui-time" extract: the class="nn-ui-time" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="time"/.test(t))throw new p('citizen "ui-time" extract: the time field is missing from the anchor slice');return{label:le(t),help:ie(t)}}},vr=[...ue("multi-select"),{name:"options",tier:"recommended",type:"list",label:"Choices",item:{name:"option",tier:"recommended",type:"text",label:"Choice",description:"One choice in the list."},description:"The choices, in order \u2014 the visitor picks any number."},{name:"size",tier:"advanced",type:"number",label:"Rows shown",range:[2,12],description:"How many choices the list shows at once."}],_t={kind:"ui-multi",name:"Multi-Select",category:"UI Components",variants:["list"],propSpecs:vr,defaults:()=>({label:"The days",placeholder:"",help:"",options:["Monday","Wednesday","Friday"],size:3}),render:(e,t)=>{if(t!==void 0&&t!=="list")throw new p(`citizen "ui-multi": unknown variant "${t}" (known: "list")`);let n=e,r=Math.max(2,Math.min(12,n.size??3)),i=(n.options??[]).map(o=>`      <option>${a(o)}</option>`).join(`
`);return K("multi",Z+`& select.ui-field[multiple] { padding: 6px; }
`)+`
  <div class="nn-ui-multi">
    <label class="ui-label">${a(n.label)}</label>
    <select class="ui-field" multiple size="${r}">
${i}
    </select>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${w("ui-multi")}`},extract:e=>{let t=ee(e,"ui-multi");if(!t)throw new p(`citizen "ui-multi" extract: the class="nn-ui-multi" anchor is missing \u2014 this markup is not this citizen's render`);return{label:le(t),options:[...t.matchAll(/<option>([\s\S]*?)<\/option>/g)].map(n=>u(n[1]??"")),size:Number((t.match(/size="(\d+)"/)??["","3"])[1]??3),help:ie(t)}}},kr=[...ue("tags field"),{name:"tags",tier:"recommended",type:"list",label:"Tags",item:{name:"tag",tier:"recommended",type:"text",label:"Tag",description:"One tag chip."},description:"The chips, in order."}],Gt={kind:"ui-tags",name:"Tags",category:"UI Components",variants:["chips"],propSpecs:kr,defaults:()=>({label:"The interests",placeholder:"",help:"",tags:["Henna","Bridal","Minimal"]}),render:(e,t)=>{if(t!==void 0&&t!=="chips")throw new p(`citizen "ui-tags": unknown variant "${t}" (known: "chips")`);let n=e,r=(n.tags??[]).map(i=>`<span class="ui-tag">${a(i)}</span>`).join("");return K("tags",Z+`& .ui-tags { display: flex; flex-wrap: wrap; gap: 8px; }
  & .ui-tag { font-family: var(--label, system-ui, sans-serif); font-size: .8rem; padding: 4px 12px; border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 999px; background: color-mix(in srgb, var(--paper, #fff) 60%, transparent); }
`)+`
  <div class="nn-ui-tags">
    <label class="ui-label">${a(n.label)}</label>
    <div class="ui-tags">${r}</div>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${w("ui-tags")}`},extract:e=>{let t=ee(e,"ui-tags");if(!t)throw new p(`citizen "ui-tags" extract: the class="nn-ui-tags" anchor is missing \u2014 this markup is not this citizen's render`);return{label:le(t),tags:[...t.matchAll(/<span class="ui-tag">([^<]*)<\/span>/g)].map(n=>u(n[1]??"")),help:ie(t)}}},$r=[{name:"label",tier:"recommended",type:"text",label:"Line",description:"The line beside the bot-check box."},{name:"help",tier:"advanced",type:"text",label:"Help text",description:"The small line under the box."}],Ut={kind:"ui-captcha",name:"Captcha",category:"UI Components",variants:["bot"],propSpecs:$r,defaults:()=>({label:"I'm not a robot",help:""}),render:(e,t)=>{if(t!==void 0&&t!=="bot")throw new p(`citizen "ui-captcha": unknown variant "${t}" (known: "bot")`);let n=e;return K("captcha",Z+`& .ui-captcha { display: inline-flex; flex-direction: column; gap: 8px; border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 6px; background: color-mix(in srgb, var(--paper, #fff) 75%, transparent); padding: 14px 16px; max-width: 320px; }
`)+`
  <div class="nn-ui-captcha">
    <div class="ui-captcha">
      <div class="ui-row">
        <input class="ui-field" type="checkbox">
        <label class="ui-label">${a(n.label)}</label>
      </div>
    </div>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${w("ui-captcha")}`},extract:e=>{let t=ee(e,"ui-captcha");if(!t)throw new p(`citizen "ui-captcha" extract: the class="nn-ui-captcha" anchor is missing \u2014 this markup is not this citizen's render`);if(!/type="checkbox"/.test(t))throw new p('citizen "ui-captcha" extract: the bot-check box is missing from the anchor slice');return{label:[...t.matchAll(/<label class="ui-label">([^<]*)<\/label>/g)].map(r=>u(r[1]??""))[0]??"",help:ie(t)}}},Sr=[...ue("autocomplete"),{name:"suggestions",tier:"recommended",type:"list",label:"Suggestions",item:{name:"suggestion",tier:"recommended",type:"text",label:"Suggestion",description:"One suggestion as the visitor types."},description:"The suggestions the field offers."}],Yt={kind:"ui-complete",name:"Autocomplete",category:"UI Components",variants:["suggest"],propSpecs:Sr,defaults:()=>({label:"The city",placeholder:"Start typing\u2026",help:"",suggestions:["Mumbai","Delhi","Bengaluru"]}),render:(e,t)=>{if(t!==void 0&&t!=="suggest")throw new p(`citizen "ui-complete": unknown variant "${t}" (known: "suggest")`);let n=e,r=(n.suggestions??[]).map(i=>`      <option value="${a(i)}"></option>`).join(`
`);return K("complete",Z)+`
  <div class="nn-ui-complete">
    <label class="ui-label">${a(n.label)}</label>
    <input class="ui-field" type="text" list="nn-dl-ui-complete" placeholder="${a(n.placeholder)}">
    <datalist id="nn-dl-ui-complete">
${r}
    </datalist>
    ${n.help?`<div class="ui-help">${a(n.help)}</div>`:""}
  </div>
${w("ui-complete")}`},extract:e=>{let t=ee(e,"ui-complete");if(!t)throw new p(`citizen "ui-complete" extract: the class="nn-ui-complete" anchor is missing \u2014 this markup is not this citizen's render`);return{label:le(t),placeholder:u((t.match(/placeholder="([^"]*)"/)??["",""])[1]??""),suggestions:[...t.matchAll(/<option value="([^"]*)"><\/option>/g)].map(n=>u(n[1]??"")),help:ie(t)}}};var Tr=[{name:"stats",tier:"recommended",type:"list",label:"Cards (unbound)",item:{name:"item",tier:"recommended",type:"text",label:"Card",description:"One card's raw data \u2014 the keys the card renders."},description:"The cards when the repeater is NOT bound to a collection."},{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the cards."},{name:"titleField",tier:"recommended",type:"text",label:"Title field",description:"The collection's field the card titles come from."},{name:"textField",tier:"recommended",type:"text",label:"Text field",description:"The collection's field the card texts come from."},{name:"columns",tier:"advanced",type:"enum",label:"Columns",options:["two","three","four"],description:"How many cards a row carries."}],Jt={kind:"repeater",name:"Repeater",category:"CMS",variants:["cards"],propSpecs:Tr,defaults:()=>({heading:"What we offer",titleField:"title",textField:"text",columns:"three"}),render:(e,t)=>{if(t!==void 0&&t!=="cards")throw new p(`citizen "repeater": unknown variant "${t}" (known: "cards")`);let n=e,r=n.columns==="two"?2:n.columns==="four"?4:3,o=(n.stats??[]).map(c=>{let d=c[n.titleField??"title"]??"",s=c[n.textField??"text"]??"";return`      <div class="rp-card">
        <div class="rp-title">${a(d)}</div>
        <div class="rp-text">${Q(a(s))}</div>
      </div>`}).join(`
`);return A("repeater",`& .rp-grid { display: grid; grid-template-columns: repeat(${r}, 1fr); gap: 20px; max-width: 960px; margin-top: 24px; }
  & .rp-card { background: color-mix(in srgb, var(--paper, #fff) 55%, transparent); border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 10px; padding: 18px 20px; }
  & .rp-title { font-family: var(--display, Georgia, serif); font-size: 1.05rem; margin-bottom: 8px; }
  & .rp-text { font-size: .95rem; color: var(--soft, rgba(0,0,0,.6)); line-height: 1.6; }
  @media (max-width: 768px) { & .rp-grid { grid-template-columns: 1fr; } }
`)+`
  <h2 class="band-title">${a(n.heading)}</h2>
    <div class="rp-grid">
${o}
    </div>
${w("repeater")}`},extract:e=>{if(!e.includes('class="nn-repeater"')&&!e.includes("rp-grid"))throw new p(`citizen "repeater" extract: the class="nn-repeater" anchor is missing \u2014 this markup is not this citizen's render`);let t=u((e.match(/<h2 class="band-title">([^<]*)<\/h2>/)??["",""])[1]??""),n=(e.match(/repeat\((\d)/)??[])[1],r=[...e.matchAll(/<div class="rp-card">\s*<div class="rp-title">([^<]*)<\/div>\s*<div class="rp-text">([\s\S]*?)<\/div>\s*<\/div>/g)].map(i=>({title:u(i[1]??""),text:de(u((i[2]??"").trim()))}));return{heading:t,columns:n==="2"?"two":n==="4"?"four":"three",...r.length?{stats:r,titleField:"title",textField:"text"}:{}}}};var zr=/^(auto|\d+(\.\d+)?fr|\d+px|minmax\(\d+px,\s*auto\))$/i,Xt=e=>{let t=[],n=0,r="";for(let i of e)i==="("?n++:i===")"&&n--,i===","&&n===0?(t.push(r),r=""):r+=i;return t.push(r),t.map(i=>i.trim()).filter(Boolean)},Kt=(e,t)=>{let n=Xt(e??"");return(n.length?n:Xt(t)).map(i=>zr.test(i)?i.toLowerCase().replace(/\s*,\s*/g,","):"1fr")},Cr=[{name:"heading",tier:"recommended",type:"text",label:"Band title",description:"The band's title above the grid."},{name:"cols",tier:"recommended",type:"text",label:"Column tracks",description:"The fr template, comma-separated \u2014 e.g. 1fr,9fr. The canvas ruler reads these off the selected section."},{name:"rows",tier:"recommended",type:"text",label:"Row tracks",description:"The row template, comma-separated \u2014 e.g. minmax(240px,Auto),minmax(180px,Auto). The left ladder reads these."},{name:"cells",tier:"recommended",type:"list",label:"Cells",item:{name:"cell",tier:"recommended",type:"text",label:"Cell",description:"One cell \u2014 Title | The cell's text."},description:"The cells flow into the tracks in order."},{name:"gap",tier:"advanced",type:"text",label:"Gap",description:"The gutter between tracks, px \u2014 e.g. 24px."}],Zt={kind:"grid",name:"Grid",category:"Sections",variants:["tracks"],propSpecs:Cr,defaults:()=>({heading:"Built on the grid",cols:"1fr,1fr",rows:"minmax(220px,Auto)",gap:"24px",cells:[{cell:"Measured first | Every track is named before a single pixel is placed."},{cell:"Honest reflow | The same tracks collapse to one column on a phone."}]}),render:(e,t)=>{if(t!==void 0&&t!=="tracks")throw new p(`citizen "grid": unknown variant "${t}" (known: "tracks")`);let n=e,r=Kt(n.cols,"1fr,1fr"),i=Kt(n.rows,"minmax(220px,auto)"),o=/^\d+px$/.test((n.gap??"").trim())?(n.gap??"").trim():"24px",c=(n.cells??[]).map(d=>{let s=d?.cell??"",O=s.indexOf("|"),z=(O>=0?s.slice(0,O):s).trim(),L=O>=0?s.slice(O+1).trim():"";return`      <div class="nn-cell">
        <div class="nn-cell-title">${a(z)}</div>
        <div class="nn-cell-text">${Q(a(L))}</div>
      </div>`}).join(`
`);return A("grid",`& .nn-grid-canvas { display: grid; grid-template-columns: ${r.join(" ")}; grid-template-rows: ${i.join(" ")}; gap: ${o}; max-width: 1080px; margin-top: 24px; }
  & .nn-cell { background: color-mix(in srgb, var(--paper, #fff) 55%, transparent); border: 1px solid var(--line, rgba(0,0,0,.15)); border-radius: 10px; padding: 18px 20px; }
  & .nn-cell-title { font-family: var(--display, Georgia, serif); font-size: 1.05rem; margin-bottom: 8px; }
  & .nn-cell-text { font-size: .95rem; color: var(--soft, rgba(0,0,0,.6)); line-height: 1.6; }
  @media (max-width: 768px) { & .nn-grid-canvas { grid-template-columns: 1fr; grid-template-rows: auto; } }
`)+`
  <h2 class="band-title">${a(n.heading??"")}</h2>
    <div class="nn-grid-canvas">
${c}
    </div>
${w("grid")}`},extract:e=>{if(!e.includes("nn-grid-canvas"))throw new p(`citizen "grid" extract: the class="nn-grid-canvas" anchor is missing \u2014 this markup is not this citizen's render`);let t=u((e.match(/<h2 class="band-title">([^<]*)<\/h2>/)??["",""])[1]??""),n=d=>{let s=[],O=0,z="";for(let L of d)L==="("?O++:L===")"&&O--,L===" "&&O===0?(s.push(z),z=""):z+=L;return s.push(z),s.map(L=>L.trim()).filter(Boolean)},r=n((e.match(/grid-template-columns:\s*([^;]+);/)??["",""])[1]?.trim()??""),i=n((e.match(/grid-template-rows:\s*([^;]+);/)??["",""])[1]?.trim()??""),o=(e.match(/\.nn-grid-canvas \{[^}]*?gap:\s*(\d+px)/)??[])[1]??"24px",c=[...e.matchAll(/<div class="nn-cell">\s*<div class="nn-cell-title">([^<]*)<\/div>\s*<div class="nn-cell-text">([\s\S]*?)<\/div>\s*<\/div>/g)].map(d=>({cell:[u(d[1]??""),de(u((d[2]??"").trim()))].filter(Boolean).join(" | ")}));return{heading:t,cols:r.join(","),rows:i.join(","),gap:o,cells:c}}};var W=(e,t="")=>e==null?t:String(e),oe=e=>String(e)==="on"?"on":"off",Er=(e,t,n,r)=>{let i=typeof e=="number"?e:Number(e);return Number.isFinite(i)?Math.min(Math.max(i,n),r):t},Y=(e,t,n,r)=>Math.round(Er(e,t,n,r));function j(e,t,n){return t.includes(e)?e:n}var Rr=/^(#[0-9a-fA-F]{3,8}|var\(--[a-z0-9-]+\)|[a-z][a-z0-9 ,().%/#-]*)$/i,pe=(e,t)=>{let n=W(e,t).trim();return Rr.test(n)?n:t},Ie=e=>{let t=2166136261;for(let n=0;n<e.length;n++)t^=e.charCodeAt(n),t=Math.imul(t,16777619);return(t>>>0).toString(36)},fe=e=>a(JSON.stringify(e));function ge(e,t){let n=e.match(/data-nn-settings="([^"]*)"/);if(!n)throw new p(`citizen "${t}" extract: the data-nn-settings anchor is missing \u2014 this markup is not this citizen's render`);let r;try{r=JSON.parse(u(n[1]??""))}catch{throw new p(`citizen "${t}" extract: the settings envelope is not valid JSON \u2014 this markup is not this citizen's render`)}if(!r||typeof r!="object"||Array.isArray(r))throw new p(`citizen "${t}" extract: the settings envelope is not an object \u2014 this markup is not this citizen's render`);return r}var ze=e=>W(e).split(/\r?\n/).map(t=>t.trim()).filter(t=>t.length>0);var Fe=["single","videobox","transparent"],Ar=new Set(["src","title","poster","autoplay","loop","showTitle","playButtonSize","controlsShow","fillColor","fillOpacity","borderWidth","shadow","textColor"]),Or=new Set(["src","title","poster","start","loopBehavior","playback","focal","patternOverlay","mask","borderWidth","contour","shadow","textColor"]),Ir=new Set(["src","title","autoplay","loop","showTitle","playButtonSize","controlsShow","shadow","textColor"]),Lr=[{name:"src",tier:"recommended",type:"media",label:"Change video",accept:["video/*"],description:"The video file \u2014 a site path (assets/studio/...) or a data URL; the offline law keeps the page alive on a plane."},{name:"title",tier:"recommended",type:"text",label:"Video title",description:"The title the player can show above the frame; leave it empty for a silent player."},{name:"poster",tier:"advanced",type:"media",label:"Cover image",accept:["image/*"],description:"The still shown before playback starts \u2014 the VideoBox cover image; a site path or data URL."},{name:"autoplay",tier:"recommended",type:"enum",label:"Autoplay",options:["off","on"],whenVariant:"single",description:"Single player only \u2014 starts with the page. Browsers block autoplay with sound, so the player starts muted."},{name:"loop",tier:"recommended",type:"enum",label:"Plays in a loop",options:["off","on"],whenVariant:"single",description:"Single player only \u2014 restarts when it ends; Wix notes not every external source allows it."},{name:"showTitle",tier:"advanced",type:"enum",label:"Show video title",options:["off","on"],whenVariant:"single",description:"Single player only \u2014 the title line sits above the frame while the video plays."},{name:"playButtonSize",tier:"advanced",type:"range",label:"Play-button size",range:[32,96],step:4,unit:"px",whenVariant:"single",description:"Single player only \u2014 the round play button's diameter in pixels."},{name:"controlsShow",tier:"advanced",type:"enum",label:"When playing, controls show",options:["hover","never"],whenVariant:"single",description:"Single player only \u2014 controls appear while the pointer is over the frame, or never."},{name:"fillColor",tier:"advanced",type:"color",label:"Fill color",whenVariant:"single",description:"The player's backdrop color behind the picture."},{name:"fillOpacity",tier:"advanced",type:"range",label:"Fill opacity",range:[0,100],step:5,unit:"%",whenVariant:"single",description:"How solid the fill color sits \u2014 0 lets the page's paper show through."},{name:"borderWidth",tier:"advanced",type:"number",label:"Border width",range:[0,12],step:1,unit:"px",description:"The frame's border weight in pixels; 0 removes the border."},{name:"contour",tier:"advanced",type:"enum",label:"Contour",options:["off","on"],whenVariant:"videobox",description:"VideoBox only \u2014 a fine outline inside the frame; unavailable while a video mask is on."},{name:"shadow",tier:"advanced",type:"enum",label:"Enable shadow",options:["off","on"],description:"A soft drop shadow under the player, for lift off the page."},{name:"textColor",tier:"advanced",type:"color",label:"Text color",description:"The title and control text color over the video."},{name:"start",tier:"recommended",type:"enum",label:"Behavior",options:["click","hover","automatic"],whenVariant:"videobox",description:"VideoBox only \u2014 whether playback starts on click, on hover, or automatically."},{name:"loopBehavior",tier:"recommended",type:"enum",label:"At the end",options:["loop","replay","stop"],whenVariant:"videobox",description:"VideoBox only \u2014 loop continuously, replay on click, or stop once it ends."},{name:"playback",tier:"advanced",type:"enum",label:"Slow motion or sound",options:["normal","slow-motion","sound"],whenVariant:"videobox",description:"VideoBox only \u2014 slow motion or sound, offered only when the recording supports it."},{name:"focal",tier:"advanced",type:"text",label:"Focal point",whenVariant:"videobox",description:"VideoBox only \u2014 the crop centre, 'X% Y%'; set it per breakpoint to keep a face in frame."},{name:"patternOverlay",tier:"advanced",type:"enum",label:"Apply pattern overlay",options:["off","on"],whenVariant:"videobox",description:"VideoBox only \u2014 a fine pattern sits over the cover image for texture."},{name:"mask",tier:"advanced",type:"enum",label:"Video mask",options:["none","shape","svg"],whenVariant:"videobox",description:"VideoBox only \u2014 no mask, the house shape, or the silhouette of the SVG you uploaded."}],Pr=e=>({src:W(e.src),title:W(e.title,"Untitled video"),poster:W(e.poster),autoplay:oe(e.autoplay),loop:oe(e.loop),showTitle:oe(e.showTitle),playButtonSize:Y(e.playButtonSize,56,32,96),controlsShow:j(e.controlsShow,["hover","never"],"hover"),fillColor:pe(e.fillColor,"#111111"),fillOpacity:Y(e.fillOpacity,60,0,100),borderWidth:Y(e.borderWidth,1,0,12),contour:oe(e.contour),shadow:oe(e.shadow),textColor:pe(e.textColor,"#f7f4ef"),start:j(e.start,["click","hover","automatic"],"click"),loopBehavior:j(e.loopBehavior,["loop","replay","stop"],"loop"),playback:j(e.playback,["normal","slow-motion","sound"],"normal"),focal:W(e.focal),patternOverlay:oe(e.patternOverlay),mask:j(e.mask,["none","shape","svg"],"none")}),Dr=e=>e==="single"?Ar:e==="videobox"?Or:Ir,Nr=e=>/\.webm$/i.test(e)?"video/webm":/\.og[gv]$/i.test(e)?"video/ogg":"video/mp4",Br=e=>{let t=e.trim();return/^-?\d+(\.\d+)?%\s+-?\d+(\.\d+)?%$/.test(t)?`;object-position:${t}`:""},Qt={kind:"video",name:"Video",category:"Media",variants:[...Fe],propSpecs:Lr,defaults:()=>({src:"",title:"A film from the house",poster:"",autoplay:"off",loop:"off",showTitle:"on",playButtonSize:56,controlsShow:"hover",fillColor:"#111111",fillOpacity:60,borderWidth:1,contour:"off",shadow:"off",textColor:"#f7f4ef",start:"click",loopBehavior:"loop",playback:"normal",focal:"",patternOverlay:"off",mask:"none"}),render:(e,t)=>{let n=t??"single";if(!Fe.includes(n))throw new p(`citizen "video": unknown variant "${t}" (known: ${Fe.join(", ")})`);let r=Pr(e),i=Dr(n),o=n==="videobox",c=Object.entries(r).filter(([$])=>i.has($)),d=o&&r.mask!=="none",s=Object.fromEntries(c.filter(([$])=>!(d&&($==="borderWidth"||$==="contour")))),O=fe(s),z=s.src??"",L=s.title??"",P=!o&&s.autoplay==="on",B=!o&&s.loop==="on"||o&&s.loopBehavior==="loop"?" loop":"",C=P||o&&s.start==="automatic"?" autoplay muted":"",E=s.poster?` poster="${a(s.poster)}"`:"",b=(o||s.showTitle==="on")&&L.length>0?`
  <p class="vd-title">${a(L)}</p>`:"",I=o?Br(s.focal??""):"",G=o&&s.mask!=="none"?` vd-masked vd-mask-${s.mask}`:"",D=o&&s.patternOverlay==="on"?`
    <span class="vd-pattern" aria-hidden="true"></span>`:"",h=!o&&s.controlsShow==="hover",T=(h||o&&s.start!=="automatic")&&z?`
    <button class="vd-play" type="button" aria-label="Play video">Play</button>`:"",f=z?`<video class="vd-el"${E}${C}${B} playsinline preload="metadata" style="width:100%;display:block;${o&&s.poster?"object-fit:cover;":""}${I}">
      <source src="${a(z)}" type="${Nr(z)}">
    </video>`:`<div class="vd-empty" role="img" aria-label="${a(L||"A video, not yet added")}"><span class="vd-empty-mark" aria-hidden="true">&#9654;</span></div>`,y=`vd-frame vd-frame-${n}${G}${s.contour==="on"&&!d?" vd-contour":""}${s.shadow==="on"?" vd-shadow":""}`,R=n==="transparent"?"":o?` style="border-width:${s.borderWidth??0}px;color:${s.textColor}"`:` style="background:color-mix(in srgb, ${s.fillColor} ${s.fillOpacity}%, transparent);border-width:${s.borderWidth}px;color:${s.textColor}"`,m=o?`color:${s.textColor}`:`--vd-play:${s.playButtonSize}px;color:${s.textColor}`,S="";if(z){let $=[];(h||o&&s.start!=="automatic")&&$.push('if(b)b.addEventListener("click",function(){if(v.paused){v.play().catch(function(){})}else{v.pause()}});function set(){if(b)b.textContent=v.paused?"Play":"Pause"}v.addEventListener("play",set);v.addEventListener("pause",set);'),o&&s.start==="hover"&&$.push('r.addEventListener("mouseenter",function(){if(v.paused)v.play().catch(function(){})});r.addEventListener("mouseleave",function(){v.pause()});'),o&&s.start==="automatic"&&$.push("v.play().catch(function(){});"),o&&s.loopBehavior==="replay"&&$.push('v.addEventListener("ended",function(){v.currentTime=0;v.play().catch(function(){})});'),o&&s.playback==="slow-motion"&&$.push("v.playbackRate=0.5;"),o&&s.playback==="sound"&&$.push('r.addEventListener("click",function(){v.muted=false});'),$.length&&(S=`
  <script>(function(){var r=document.currentScript.closest(".nn-video");if(!r)return;var v=r.querySelector("video");if(!v)return;var b=r.querySelector(".vd-play");${$.join("")}})();<\/script>`)}return A("video",`.nn-video {
  & .vd { margin: 0; }
  & .vd-title { margin: 0 0 10px; font-family: var(--display, Georgia, serif); font-size: 1.05rem; color: var(--vd-text, inherit); }
  & .vd-frame { position: relative; border-style: solid; border-color: var(--line, rgba(0,0,0,.14)); border-radius: 6px; overflow: hidden; }
  & .vd-frame-transparent { background: transparent; border: 0; }
  & .vd-el { aspect-ratio: 16 / 9; background: transparent; }
  & .vd-empty { aspect-ratio: 16 / 9; display: flex; align-items: center; justify-content: center; background: repeating-linear-gradient(45deg, transparent 0 10px, var(--accent-soft, rgba(0,0,0,.05)) 10px 20px); }
  & .vd-empty-mark { font-size: 1.4rem; opacity: .55; }
  & .vd-shadow { box-shadow: 0 14px 34px -18px rgba(0,0,0,.5); }
  & .vd-contour::after { content: ""; position: absolute; inset: 5px; border: 1px solid currentColor; border-radius: inherit; pointer-events: none; opacity: .55; }
  & .vd-masked.vd-mask-shape { border-radius: 999px; }
  & .vd-masked.vd-mask-svg { border-radius: 0; clip-path: polygon(50% 0, 100% 38%, 82% 100%, 18% 100%, 0 38%); }
  & .vd-pattern { position: absolute; inset: 0; pointer-events: none; background-image: repeating-linear-gradient(45deg, rgba(255,255,255,.08) 0 2px, transparent 2px 9px); }
  & .vd-play { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: var(--vd-play, 56px); height: var(--vd-play, 56px); border-radius: 50%; border: 1px solid currentColor; background: rgba(0,0,0,.45); color: inherit; font: .72rem/1 var(--label, system-ui, sans-serif); letter-spacing: .08em; cursor: pointer; opacity: 0; transition: opacity .2s; }
  & .vd-frame:hover .vd-play, & .vd-play:focus-visible { opacity: 1; }
  & .vd-frame-transparent .vd-play { position: static; transform: none; margin-top: 12px; opacity: 1; width: auto; height: auto; padding: 8px 16px; border-radius: 999px; }
}`)+`${b}
  <div class="vd" data-nn-settings="${O}" style="${a(m)}">
    <div class="${y}"${R}>${D}
    ${f}${T}
    </div>
  </div>${S}
${w("video")}`},extract:e=>{if(!e.includes('data-component="video"'))throw new p(`citizen "video" extract: the data-component="video" anchor is missing \u2014 this markup is not this citizen's render`);return ge(e,"video")}};var We=["map","full-width"],Vr=[{name:"manage",tier:"recommended",type:"enum",label:"Manage locations",options:["one","multiple"],description:"One address, or several \u2014 multiple adds a location list beside the map."},{name:"title",tier:"recommended",type:"text",label:"Location title",description:"The place's name, set above the address on the map card."},{name:"address",tier:"recommended",type:"text",label:"Address",description:"The street address the pin marks; it is also the Directions destination."},{name:"description",tier:"advanced",type:"longtext",label:"Description",description:"A short note about the place \u2014 opening hours, the door to use, parking."},{name:"link",tier:"advanced",type:"text",label:"Link",description:"An optional destination URL for the location. Wix forbids anchors, lightboxes and page top/bottom here."},{name:"linkText",tier:"advanced",type:"text",label:"Link text",description:"The words that carry the location link, when a destination is set."},{name:"moreLocations",tier:"advanced",type:"longtext",label:"More locations",whenVariant:"map",description:"Additional pins when Manage locations is Multiple \u2014 one per line: Title | Address | Description | Link | Link text."},{name:"zoom",tier:"recommended",type:"range",label:"Zoom",range:[1,20],step:1,unit:"\xD7",description:"How far the map is zoomed in \u2014 higher numbers show a smaller area."},{name:"showViews",tier:"advanced",type:"enum",label:"Map and satellite views",options:["off","on"],description:"Shows the Map / Satellite view switch beside the canvas."},{name:"showZoom",tier:"advanced",type:"enum",label:"Zoom control",options:["off","on"],description:"Shows the plus and minus zoom control on the canvas."},{name:"showStreetView",tier:"advanced",type:"enum",label:"Street View control",options:["off","on"],description:"Shows the Street View affordance with the other map controls."},{name:"showDirections",tier:"advanced",type:"enum",label:"Directions link",options:["off","on"],description:"Shows the Directions link; it opens Google Maps in a new tab."},{name:"allowDrag",tier:"advanced",type:"enum",label:"Allow dragging",options:["off","on"],description:"Lets the visitor drag the canvas; off keeps the pin still."},{name:"design",tier:"advanced",type:"enum",label:"Map design",options:["paper","slate","terrain"],description:"The map's palette: warm paper, slate, or a green terrain wash."},{name:"pinShape",tier:"advanced",type:"enum",label:"Pin shape",options:["teardrop","dot","square"],description:"The preset pin's silhouette \u2014 teardrop, dot, or square."},{name:"pinColor",tier:"advanced",type:"color",label:"Pin color",description:"The pin's colour, when the preset allows a colour."},{name:"pinImage",tier:"advanced",type:"media",label:"Upload a pin",accept:["image/*"],description:"Your own pin graphic replaces the preset shape; a site path or data URL, never an external link."}],Hr=e=>({manage:j(e.manage,["one","multiple"],"one"),title:W(e.title,"The studio"),address:W(e.address,"12 Example Street, Gurgaon"),description:W(e.description),link:W(e.link),linkText:W(e.linkText,"Open the listing"),moreLocations:W(e.moreLocations),zoom:Y(e.zoom,12,1,20),showViews:oe(e.showViews),showZoom:oe(e.showZoom),showStreetView:oe(e.showStreetView),showDirections:oe(e.showDirections),allowDrag:oe(e.allowDrag),design:j(e.design,["paper","slate","terrain"],"paper"),pinShape:j(e.pinShape,["teardrop","dot","square"],"teardrop"),pinColor:pe(e.pinColor,"#8c3b2e"),pinImage:W(e.pinImage)}),en=e=>{let t=e.trim();return!t||t.startsWith("#")||t.toLowerCase().startsWith("javascript:")?"":t},jr=e=>ze(e).map(t=>{let[n="",r="",i="",o="",c=""]=t.split("|").map(d=>d.trim());return{title:n,address:r,description:i,link:o,linkText:c}}),tn=(e,t,n="")=>n?`<img class="mp-pin-img" src="${a(n)}" alt="" aria-hidden="true">`:`<span class="mp-pin mp-pin-${e}" style="--mp-pin:${a(t)}" aria-hidden="true"></span>`,Fr=(e,t,n="")=>{let r=en(e.link),i=r?`<a class="mp-link" href="${a(r)}" target="_blank" rel="noopener">${a(e.linkText||e.title||"Open")}</a>`:"";return`    <li class="mp-loc">
      ${tn("dot","var(--mp-pin, #8c3b2e)",n)}
      <span class="mp-loc-body">
        <span class="mp-loc-title">${a(e.title||`Location ${t+1}`)}</span>
        <span class="mp-loc-address">${a(e.address)}</span>
        ${e.description?`<span class="mp-loc-desc">${a(e.description)}</span>`:""}
        ${i}
      </span>
    </li>`},nn={kind:"map",name:"Map",category:"Contact & Forms",variants:[...We],propSpecs:Vr,defaults:()=>({manage:"one",title:"The studio",address:"12 Example Street, Gurgaon",description:"Ring the second bell; parking is behind the building.",link:"",linkText:"Open the listing",moreLocations:"",zoom:12,showViews:"on",showZoom:"on",showStreetView:"off",showDirections:"on",allowDrag:"on",design:"paper",pinShape:"teardrop",pinColor:"#8c3b2e"}),render:(e,t)=>{let n=t??"map";if(!We.includes(n))throw new p(`citizen "map": unknown variant "${t}" (known: ${We.join(", ")})`);let r=Hr(e),i=fe(r),o=en(r.link),c=o?`
    <a class="mp-link" href="${a(o)}" target="_blank" rel="noopener">${a(r.linkText)}</a>`:"",d=r.showDirections==="on"&&r.address?`
      <a class="mp-dir" href="https://www.google.com/maps/dir/?api=1&amp;destination=${a(encodeURIComponent(r.address))}" target="_blank" rel="noopener">Directions</a>`:"",s=r.showViews==="on"?`
      <span class="mp-toggle" aria-hidden="true"><b>Map</b> \xB7 Satellite</span>`:"",O=r.showZoom==="on"?`
      <span class="mp-zoom" aria-hidden="true"><b>+</b><b>\u2212</b></span>`:"",z=r.showStreetView==="on"?`
      <span class="mp-street" aria-hidden="true">Street View</span>`:"",L=r.manage==="multiple"&&r.moreLocations.trim().length>0,P={title:r.title,address:r.address,description:r.description,link:r.link,linkText:r.linkText},B=L?jr(r.moreLocations):[],C=L?`
  <ul class="mp-locs">
${[P,...B].map((V,b)=>Fr(V,b,r.pinImage)).join(`
`)}
  </ul>`:"",E=r.allowDrag==="on"?" mp-drag":"";return A("map",`.nn-map {
  & .mp { --mp-pin: ${r.pinColor}; --mp-zoom: ${r.zoom}; }
  & .mp-head { margin: 0 0 12px; }
  & .mp-title { margin: 0; font-family: var(--display, Georgia, serif); font-size: 1.12rem; }
  & .mp-address { margin: 3px 0 0; font-size: .92rem; color: var(--soft, rgba(0,0,0,.6)); }
  & .mp-canvas { position: relative; min-height: 220px; border: 1px solid var(--line, rgba(0,0,0,.16)); border-radius: 8px; overflow: hidden; background-color: var(--paper, #fff); background-image: linear-gradient(var(--line, rgba(0,0,0,.10)) 1px, transparent 1px), linear-gradient(90deg, var(--line, rgba(0,0,0,.10)) 1px, transparent 1px); background-size: calc(18px * var(--mp-zoom)) calc(18px * var(--mp-zoom)); display: flex; align-items: center; justify-content: center; }
  & .mp-design-slate { background-color: #20242b; color: #f2f0ea; border-color: rgba(255,255,255,.2); }
  & .mp-design-terrain { background-color: #e9eddc; background-image: linear-gradient(rgba(84,110,64,.16) 1px, transparent 1px), linear-gradient(90deg, rgba(84,110,64,.16) 1px, transparent 1px); }
  & .mp-pin { display: inline-block; width: 16px; height: 16px; background: var(--mp-pin, #8c3b2e); }
  & .mp-pin-teardrop { border-radius: 50% 50% 50% 0; transform: rotate(-45deg); }
  & .mp-pin-dot { border-radius: 50%; }
  & .mp-pin-square { border-radius: 2px; }
  & .mp-canvas .mp-pin { position: absolute; left: 50%; top: 44%; transform: translate(-50%, -50%) rotate(-45deg); box-shadow: 0 6px 14px -6px rgba(0,0,0,.5); }
  & .mp-canvas .mp-pin-dot, & .mp-canvas .mp-pin-square { transform: translate(-50%, -50%); }
  & .mp-pin-img { display: block; width: 22px; height: auto; }
  & .mp-canvas .mp-pin-img { position: absolute; left: 50%; top: 44%; transform: translate(-50%, -100%); filter: drop-shadow(0 6px 10px rgba(0,0,0,.35)); }
  & .mp-loc .mp-pin-img { margin-top: 3px; flex: 0 0 auto; }
  & .mp-controls { position: absolute; left: 10px; bottom: 10px; display: flex; align-items: center; gap: 10px; font-family: var(--label, system-ui, sans-serif); font-size: .68rem; letter-spacing: .08em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.66)); }
  & .mp-zoom { display: inline-flex; gap: 6px; }
  & .mp-zoom b { border: 1px solid currentColor; width: 18px; height: 18px; display: inline-flex; align-items: center; justify-content: center; font-weight: 400; }
  & .mp-dir { position: absolute; right: 10px; bottom: 10px; font-family: var(--label, system-ui, sans-serif); font-size: .7rem; letter-spacing: .08em; text-transform: uppercase; color: inherit; }
  & .mp-drag .mp-canvas { cursor: grab; }
  & .mp-desc { margin: 12px 0 0; font-size: .94rem; color: var(--soft, rgba(0,0,0,.66)); line-height: 1.6; }
  & .mp-locs { list-style: none; margin: 16px 0 0; padding: 0; display: grid; gap: 12px; }
  & .mp-loc { display: flex; gap: 10px; align-items: flex-start; padding-top: 12px; border-top: 1px solid var(--line, rgba(0,0,0,.12)); }
  & .mp-loc .mp-pin { margin-top: 4px; flex: 0 0 auto; }
  & .mp-loc-body { display: grid; gap: 2px; }
  & .mp-loc-title { font-family: var(--display, Georgia, serif); }
  & .mp-loc-address, & .mp-loc-desc { font-size: .9rem; color: var(--soft, rgba(0,0,0,.62)); }
  & .mp-link { font-size: .85rem; }
  @media (max-width: 559px) { & .mp-canvas { min-height: 180px; } }
}`)+`
  <div class="mp mp-design-${r.design}${E}" data-nn-settings="${i}">
    <div class="mp-head">
      <p class="mp-title">${a(r.title)}</p>
      <p class="mp-address">${a(r.address)}</p>${c}
    </div>
    <div class="mp-canvas">${tn(r.pinShape,r.pinColor,r.pinImage)}
      <span class="mp-controls">${s}${O}${z}</span>${d}
    </div>
    ${r.description?`<p class="mp-desc">${a(r.description)}</p>`:""}${C}
  </div>
${w("map")}`},extract:e=>{if(!e.includes('data-component="map"'))throw new p(`citizen "map" extract: the data-component="map" anchor is missing \u2014 this markup is not this citizen's render`);return ge(e,"map")}};var Me=["table"],an=["YYYY-MM-DD","DD/MM/YYYY","MM/DD/YYYY","D MMM YYYY"],Wr=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],Mr=[{name:"caption",tier:"recommended",type:"text",label:"Caption",description:"The table's caption line \u2014 what the grid holds, said once above it."},{name:"columns",tier:"recommended",type:"longtext",label:"Columns",description:"One header label per line; the first line is the first column."},{name:"rows",tier:"recommended",type:"longtext",label:"Rows",description:"One row per line, cells split by ' | '; a cell may use [label](https://url) for a link."},{name:"selectMode",tier:"recommended",type:"enum",label:"Clicking selects",options:["nothing","rows","cells"],description:"What a click selects \u2014 nothing at all, a whole row, or one cell."},{name:"linkTarget",tier:"advanced",type:"enum",label:"Links open in",options:["new","current"],description:"Whether a link in a cell opens a new window or the current one."},{name:"dateFormat",tier:"advanced",type:"enum",label:"Date format",options:[...an],description:"How ISO dates read \u2014 2026-11-12 becomes 12/11/2026, 11/12/2026, or 12 Nov 2026."},{name:"tableHeight",tier:"advanced",type:"number",label:"Table height",range:[0,2e3],step:10,unit:"px",description:"The scroll viewport's height in pixels; 0 lets the table take its natural height."},{name:"columnWidth",tier:"advanced",type:"enum",label:"Column width",options:["equal","custom"],description:"Equal shares the width evenly; custom reads the width value below."},{name:"columnWidthValue",tier:"advanced",type:"text",label:"Set column width",description:"A custom width in px or %, or 'auto' \u2014 applied when Column width is Custom."},{name:"showHeader",tier:"advanced",type:"enum",label:"Show header",options:["off","on"],description:"Shows the header row built from the Columns lines."},{name:"headerHeight",tier:"advanced",type:"number",label:"Header height",range:[24,120],step:2,unit:"px",description:"The header row's height in pixels."},{name:"rowHeight",tier:"advanced",type:"number",label:"Row height",range:[24,200],step:2,unit:"px",description:"Each body row's height in pixels."},{name:"direction",tier:"advanced",type:"enum",label:"Direction",options:["ltr","rtl"],description:"The reading direction \u2014 left-to-right, or right-to-left for RTL scripts."},{name:"align",tier:"advanced",type:"enum",label:"Alignment",options:["left","center","right"],description:"How cell text sits inside its column."}],rn=(e,t)=>Array.isArray(e)?e.map(n=>n&&typeof n=="object"?Object.values(n).map(r=>String(r??"")).join(" | "):String(n??"")).join(`
`):W(e,t),qr=e=>({caption:W(e.caption,"Hours and fees"),columns:rn(e.columns,`Service
Length
Fee`),rows:rn(e.rows,`First visit | 50 min | Rs 1,800
Follow-up | 40 min | Rs 1,400`),selectMode:j(e.selectMode,["nothing","rows","cells"],"nothing"),linkTarget:j(e.linkTarget,["new","current"],"new"),dateFormat:j(e.dateFormat,an,"YYYY-MM-DD"),tableHeight:Y(e.tableHeight,0,0,2e3),columnWidth:j(e.columnWidth,["equal","custom"],"equal"),columnWidthValue:W(e.columnWidthValue,"auto"),showHeader:oe(e.showHeader),headerHeight:Y(e.headerHeight,40,24,120),rowHeight:Y(e.rowHeight,36,24,200),direction:j(e.direction,["ltr","rtl"],"ltr"),align:j(e.align,["left","center","right"],"left")}),_r=(e,t)=>{let n=e.match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!n)return e;let r=n[1]??"",i=n[2]??"",o=n[3]??"",c=Number(i);return c<1||c>12?e:t==="DD/MM/YYYY"?`${o}/${i}/${r}`:t==="MM/DD/YYYY"?`${i}/${o}/${r}`:t==="D MMM YYYY"?`${Number(o)} ${Wr[c-1]} ${r}`:e},Gr=e=>/^(\d+(\.\d+)?(px|%|rem|em)?|auto)$/i.test(e.trim())?e.trim():"auto",on=(e,t)=>{let n=_r(e,t.dateFormat),r=Q(a(n));return t.linkTarget==="new"&&(r=r.replace(/<a /g,'<a target="_blank" ')),r},sn={kind:"table",name:"Table",category:"Layout Tools",variants:[...Me],propSpecs:Mr,defaults:()=>({caption:"Hours and fees",columns:`Service
Length
Fee`,rows:`First visit | 50 min | Rs 1,800
Follow-up | 40 min | Rs 1,400`,selectMode:"nothing",linkTarget:"new",dateFormat:"YYYY-MM-DD",tableHeight:0,columnWidth:"equal",columnWidthValue:"auto",showHeader:"on",headerHeight:40,rowHeight:36,direction:"ltr",align:"left"}),render:(e,t)=>{let n=t??"table";if(!Me.includes(n))throw new p(`citizen "table": unknown variant "${t}" (known: ${Me.join(", ")})`);let r=qr(e),i=fe(r),o=ze(r.columns),c=ze(r.rows).map(C=>C.split("|").map(E=>E.trim())),d=r.showHeader==="on"&&o.length?`
      <thead><tr>${o.map(C=>`<th scope="col">${on(C,r)}</th>`).join("")}</tr></thead>`:"",s=c.length?`
      <tbody>${c.map(C=>`
        <tr>${C.map(E=>`<td>${on(E,r)}</td>`).join("")}</tr>`).join("")}
      </tbody>`:"",O=c.length?"":`
    <p class="tb-empty">No rows yet \u2014 add one per line in the Inspector.</p>`,z=r.caption.trim()?`
      <caption class="tb-caption">${a(r.caption)}</caption>`:"",L=r.tableHeight>0?` style="max-height:${r.tableHeight}px;overflow:auto"`:"",P=`--tb-row:${r.rowHeight}px;--tb-head:${r.headerHeight}px;${r.columnWidth==="custom"?`--tb-col:${Gr(r.columnWidthValue)};`:""}`,B=r.columnWidth==="custom"?"  & .tb-table th { width: var(--tb-col, auto); }":"  & .tb-table { table-layout: fixed; }";return A("table",`.nn-table {
  & .tb { margin: 0; }
  & .tb-scroll { width: 100%; }
  & .tb-table { width: 100%; border-collapse: collapse; font-size: .95rem; }
  & .tb-caption { caption-side: top; text-align: ${r.align}; font-family: var(--display, Georgia, serif); font-size: 1.02rem; padding: 0 0 8px; }
  & .tb-table th, & .tb-table td { text-align: ${r.align}; padding: 0 12px; height: var(--tb-row, 36px); border-bottom: 1px solid var(--line, rgba(0,0,0,.12)); vertical-align: middle; }
  & .tb-table th { height: var(--tb-head, 40px); font-family: var(--label, system-ui, sans-serif); font-size: .7rem; letter-spacing: .12em; text-transform: uppercase; color: var(--soft, rgba(0,0,0,.62)); border-bottom-color: var(--line, rgba(0,0,0,.2)); }
  ${B}
  & .tb-select-rows tbody tr { cursor: pointer; }
  & .tb-select-cells td { cursor: cell; }
  & .tb-select-nothing th, & .tb-select-nothing td { user-select: none; }
  & .tb-select-rows tbody tr:hover, & .tb-select-cells td:hover { background: var(--accent-soft, rgba(0,0,0,.04)); }
  & .tb-empty { margin: 10px 0 0; font-size: .9rem; color: var(--soft, rgba(0,0,0,.55)); }
  @media (max-width: 559px) { & .tb-table { font-size: .88rem; } & .tb-table th, & .tb-table td { padding: 0 8px; } }
}`)+`
  <div class="tb" data-nn-settings="${i}">
    <div class="tb-scroll"${L}>
      <table class="tb-table tb-select-${r.selectMode}" dir="${r.direction}" style="${a(P)}">${z}${d}${s}
      </table>
    </div>${O}
  </div>
${w("table")}`},extract:e=>{if(!e.includes('data-component="table"'))throw new p(`citizen "table" extract: the data-component="table" anchor is missing \u2014 this markup is not this citizen's render`);return ge(e,"table")}};var qe=["tabs"],Ur=[{name:"labels",tier:"recommended",type:"longtext",label:"Tab labels",description:"One tab label per line, in order; add, rename or delete by editing the lines."},{name:"bodies",tier:"recommended",type:"longtext",label:"Tab panels",description:"The panel for each tab, in order; separate panels with a line containing only ---."},{name:"defaultTab",tier:"recommended",type:"number",label:"Default tab",range:[0,30],step:1,description:"Which tab opens first \u2014 0 is the first tab, 1 the second, and so on."},{name:"transition",tier:"advanced",type:"enum",label:"Transition",options:["crossfade","float"],description:"How the next panel arrives \u2014 a crossfade, or a float from below/above."},{name:"duration",tier:"advanced",type:"range",label:"Transition duration",range:[100,2e3],step:50,unit:"ms",description:"How long the crossfade or float takes, in milliseconds."},{name:"floatDirection",tier:"advanced",type:"enum",label:"Float direction",options:["below","above"],whenVariant:"tabs",description:"When the transition is Float \u2014 the panel rises from below or settles from above."},{name:"distribution",tier:"advanced",type:"enum",label:"Tab distribution",options:["default","stretch-left","stretch-center","stretch-right"],description:"Natural tab widths, or tabs stretched to fill and aligned left, centre or right."},{name:"tabGap",tier:"advanced",type:"number",label:"Space between tabs",range:[0,60],step:2,unit:"px",description:"The gap between neighbouring tab labels, in pixels."},{name:"containerGap",tier:"advanced",type:"number",label:"Space to panels",range:[0,60],step:2,unit:"px",description:"The gap between the tab row and the panel below it, in pixels."},{name:"padH",tier:"advanced",type:"number",label:"Horizontal padding",range:[0,60],step:2,unit:"px",description:"The padding inside each tab, left and right."},{name:"padV",tier:"advanced",type:"number",label:"Vertical padding",range:[0,60],step:2,unit:"px",description:"The padding inside each tab, top and bottom."},{name:"overflow",tier:"advanced",type:"enum",label:"Overflow tabs",options:["scroll","wrap"],description:"Many tabs scroll sideways, or wrap onto a second row."},{name:"direction",tier:"advanced",type:"enum",label:"Direction",options:["horizontal","vertical"],description:"The tab row runs across the page, or down its side."},{name:"align",tier:"advanced",type:"enum",label:"Alignment",options:["left","center","right"],description:"Where the tab row sits when it does not fill the width."},{name:"tabBg",tier:"advanced",type:"color",label:"Tab background",description:"The resting fill behind each tab label."},{name:"hoverBg",tier:"advanced",type:"color",label:"Hover background",description:"The fill a tab takes while the pointer is over it."},{name:"selectedBg",tier:"advanced",type:"color",label:"Selected background",description:"The fill of the open tab \u2014 the one whose panel is showing."},{name:"textColor",tier:"advanced",type:"color",label:"Text color",description:"The colour of the tab labels in every state."},{name:"borderWidth",tier:"advanced",type:"number",label:"Border width",range:[0,8],step:1,unit:"px",description:"The weight of each tab's border; 0 removes it."},{name:"radius",tier:"advanced",type:"number",label:"Corners",range:[0,24],step:1,unit:"px",description:"The corner radius of each tab, in pixels."},{name:"shadow",tier:"advanced",type:"enum",label:"Shadow",options:["off","on"],description:"A soft shadow under each tab, for lift off the page."}],Yr=e=>({labels:W(e.labels,`Story
Offer
Contact`),bodies:W(e.bodies,`The first panel speaks here.
---
The second panel speaks here.
---
The third panel speaks here.`),defaultTab:Y(e.defaultTab,0,0,30),transition:j(e.transition,["crossfade","float"],"crossfade"),duration:Y(e.duration,300,100,2e3),floatDirection:j(e.floatDirection,["below","above"],"below"),distribution:j(e.distribution,["default","stretch-left","stretch-center","stretch-right"],"default"),tabGap:Y(e.tabGap,6,0,60),containerGap:Y(e.containerGap,16,0,60),padH:Y(e.padH,14,0,60),padV:Y(e.padV,8,0,60),overflow:j(e.overflow,["scroll","wrap"],"wrap"),direction:j(e.direction,["horizontal","vertical"],"horizontal"),align:j(e.align,["left","center","right"],"left"),tabBg:pe(e.tabBg,"transparent"),hoverBg:pe(e.hoverBg,"rgba(0,0,0,.06)"),selectedBg:pe(e.selectedBg,"rgba(0,0,0,.10)"),textColor:pe(e.textColor,"inherit"),borderWidth:Y(e.borderWidth,1,0,8),radius:Y(e.radius,999,0,24),shadow:j(e.shadow,["on","off"],"off")}),Jr=e=>e.split(/\r?\n/).map(t=>t.trim()).filter(Boolean).map(t=>`<p>${Q(a(t))}</p>`).join(""),ln={kind:"tabs",name:"Tabs",category:"Layout Tools",variants:[...qe],propSpecs:Ur,defaults:()=>({labels:`Story
Offer
Contact`,bodies:`The first panel speaks here.
---
The second panel speaks here.
---
The third panel speaks here.`,defaultTab:0,transition:"crossfade",duration:300,floatDirection:"below",distribution:"default",tabGap:6,containerGap:16,padH:14,padV:8,overflow:"wrap",direction:"horizontal",align:"left",tabBg:"transparent",hoverBg:"rgba(0,0,0,.06)",selectedBg:"rgba(0,0,0,.10)",textColor:"inherit",borderWidth:1,radius:6,shadow:"off"}),render:(e,t)=>{let n=t??"tabs";if(!qe.includes(n))throw new p(`citizen "tabs": unknown variant "${t}" (known: ${qe.join(", ")})`);let r=Yr(e),i=fe(r),o=r.labels.split(/\r?\n/).map(h=>h.trim()).filter(Boolean),c=r.bodies.split(/\r?\n---\r?\n/),d="Add a tab label per line in the Inspector.",s=o.length===0,O="nn-tabs-"+Ie(i),z=o.length?Math.min(r.defaultTab,o.length-1):0,L=r.transition==="float"?`tbs-${r.floatDirection}`:"tbs-fade",P=r.align==="center"?"center":r.align==="right"?"flex-end":"flex-start",B=o.map((h,T)=>`      <label class="tbs-tab" role="tab"><input type="radio" name="${O}"${T===z?" checked":""}><span>${a(h)}</span></label>`).join(`
`),C=o.map((h,T)=>`      <section class="tbs-panel" role="tabpanel">${Jr((c[T]??"").trim())}</section>`).join(`
`),E=o.map((h,T)=>`  & .tbs:has(.tbs-tab:nth-of-type(${T+1}) input:checked) .tbs-panel:nth-of-type(${T+1}) { display: block; animation: ${L} var(--tbs-dur) ease both; }`).join(`
`),V=r.direction==="vertical"?`  & .tbs-tabs { flex-direction: column; align-items: ${r.align==="right"?"flex-end":r.align==="center"?"center":"flex-start"}; }`:`  & .tbs-tabs { flex-direction: row; justify-content: ${P}; }`,b=r.overflow==="scroll"?"  & .tbs-tabs { flex-wrap: nowrap; overflow-x: auto; }":"  & .tbs-tabs { flex-wrap: wrap; }",I=r.distribution==="default"?"":`  & .tbs-tabs .tbs-tab { flex: 1 1 0; text-align: ${r.distribution.slice(8)}; }`,G=r.shadow==="on"?"box-shadow: 0 8px 18px -12px rgba(0,0,0,.4);":"",D=`--tbs-gap:${r.tabGap}px;--tbs-cgap:${r.containerGap}px;--tbs-padh:${r.padH}px;--tbs-padv:${r.padV}px;--tbs-bg:${r.tabBg};--tbs-hover:${r.hoverBg};--tbs-sel:${r.selectedBg};--tbs-text:${r.textColor};--tbs-border:${r.borderWidth}px;--tbs-radius:${r.radius}px;--tbs-dur:${r.duration}ms;`;return A("tabs",`@keyframes tbs-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes tbs-below { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
@keyframes tbs-above { from { opacity: 0; transform: translateY(-12px); } to { opacity: 1; transform: none; } }
.nn-tabs {
  & .tbs-tabs { display: flex; gap: var(--tbs-gap); border-bottom: 1px solid var(--line, rgba(0,0,0,.12)); padding-bottom: 2px; }
  & .tbs-tab { display: inline-flex; align-items: center; gap: 6px; padding: var(--tbs-padv) var(--tbs-padh); background: var(--tbs-bg); color: var(--tbs-text); border: var(--tbs-border) solid var(--line, rgba(0,0,0,.15)); border-radius: var(--tbs-radius); cursor: pointer; font-family: var(--label, system-ui, sans-serif); font-size: .76rem; letter-spacing: .08em; text-transform: uppercase; ${G} }
  & .tbs-tab input { position: absolute; opacity: 0; width: 0; height: 0; pointer-events: none; }
  & .tbs-tab:hover { background: var(--tbs-hover); }
  & .tbs-tab:has(input:checked) { background: var(--tbs-sel); }
  & .tbs-tab:focus-within { outline: 2px solid var(--accent, currentColor); outline-offset: 2px; }
  & .tbs-panels { margin-top: var(--tbs-cgap); }
  & .tbs-panel { display: none; }
  & .tbs-panel p { margin: 0 0 10px; line-height: 1.7; }
  & .tbs-panel p:last-child { margin-bottom: 0; }
  & .tbs-empty { margin: 0; font-size: .92rem; color: var(--soft, rgba(0,0,0,.55)); }
${V}
${b}
${I}
${E}
  @media (prefers-reduced-motion: reduce) { & .tbs-panel { animation: none !important; } }
}`)+`
  <div class="tbs" data-nn-settings="${i}" style="${a(D)}">
    ${s?`<p class="tbs-empty">${d}</p>`:`<div class="tbs-tabs" role="tablist" aria-label="Tabs">
${B}
    </div>
    <div class="tbs-panels">
${C}
    </div>`}
  </div>
${w("tabs")}`},extract:e=>{if(!e.includes('data-component="tabs"'))throw new p(`citizen "tabs" extract: the data-component="tabs" anchor is missing \u2014 this markup is not this citizen's render`);return ge(e,"tabs")}};var _e=["modal"],Xr=[{name:"heading",tier:"recommended",type:"text",label:"Popup title",description:"The one line the popup opens with \u2014 the reason it appeared."},{name:"body",tier:"recommended",type:"longtext",label:"Popup text",description:"The message inside the popup; a blank line starts a new paragraph."},{name:"autoDisplay",tier:"recommended",type:"enum",label:"Automatically display",options:["no","yes"],description:"No keeps a trigger button on the page; Yes opens the popup by itself."},{name:"delay",tier:"advanced",type:"range",label:"Delay",range:[0,30],step:1,unit:"s",whenVariant:"modal",description:"Automatic popups only \u2014 how many seconds pass before the popup appears."},{name:"schedule",tier:"advanced",type:"enum",label:"Set schedule",options:["off","on"],description:"Automatic popups only \u2014 show the popup between a start and an end."},{name:"scheduleStart",tier:"advanced",type:"text",label:"Start",description:"The schedule's start, as 2026-11-12T09:00 \u2014 the popup waits until then."},{name:"scheduleEnd",tier:"advanced",type:"text",label:"End",description:"The schedule's end, as 2026-11-19T18:00 \u2014 after it the popup stops appearing."},{name:"closeX",tier:"recommended",type:"enum",label:"X icon",options:["on","off"],description:"Shows the X in the corner; with the Close button off too, clicking outside closes."},{name:"closeButton",tier:"recommended",type:"enum",label:"Close button",options:["on","off"],description:"Shows a labelled Close button under the message."},{name:"overlayClose",tier:"advanced",type:"enum",label:"Set overlay",options:["on","off"],description:"Turns the dim overlay into a close target \u2014 a click on it closes the popup."},{name:"overlayColor",tier:"advanced",type:"color",label:"Overlay color",description:"The colour of the dim layer behind the popup; black by default."},{name:"overlayOpacity",tier:"advanced",type:"range",label:"Overlay opacity",range:[0,100],step:5,unit:"%",description:"How dark the overlay sits; 0% removes the overlay entirely."},{name:"openLabel",tier:"advanced",type:"text",label:"Trigger label",description:"The words on the page that open a manual popup."}],Kr=e=>({heading:W(e.heading,"A word before you go"),body:W(e.body,"One honest note, kept short. It displays once per visitor, then leaves the page in peace."),autoDisplay:j(e.autoDisplay,["no","yes"],"no"),delay:Y(e.delay,2,0,30),schedule:j(e.schedule,["off","on"],"off"),scheduleStart:W(e.scheduleStart),scheduleEnd:W(e.scheduleEnd),closeX:j(e.closeX,["on","off"],"on"),closeButton:j(e.closeButton,["on","off"],"on"),overlayClose:j(e.overlayClose,["on","off"],"on"),overlayColor:pe(e.overlayColor,"#000000"),overlayOpacity:Y(e.overlayOpacity,60,0,100),openLabel:W(e.openLabel,"Open the note")}),Zr=new Set(["heading","body","autoDisplay","delay","schedule","scheduleStart","scheduleEnd","closeX","closeButton","overlayClose","overlayColor","overlayOpacity"]),Qr=new Set(["heading","body","autoDisplay","closeX","closeButton","overlayClose","overlayColor","overlayOpacity","openLabel"]),ei=e=>e.split(/\r?\n\s*\r?\n/).map(t=>t.trim()).filter(Boolean).map(t=>`<p>${a(t)}</p>`).join(`
        `),cn={kind:"popup",name:"Popup",category:"Layout Tools",variants:[..._e],propSpecs:Xr,defaults:()=>({heading:"A word before you go",body:"One honest note, kept short. It displays once per visitor, then leaves the page in peace.",autoDisplay:"no",delay:2,schedule:"off",scheduleStart:"",scheduleEnd:"",closeX:"on",closeButton:"on",overlayClose:"on",overlayColor:"#000000",overlayOpacity:60,openLabel:"Open the note"}),render:(e,t)=>{let n=t??"modal";if(!_e.includes(n))throw new p(`citizen "popup": unknown variant "${t}" (known: ${_e.join(", ")})`);let r=Kr(e),i=r.autoDisplay==="yes",o=i?Zr:Qr,c=Object.fromEntries(Object.entries(r).filter(([b])=>o.has(b))),d=fe(c),s="nn-popup-"+Ie(d),O=c.overlayClose==="on"||c.closeX==="off"&&c.closeButton==="off",z=c.closeX==="on"?`
        <form method="dialog" class="pp-x-form"><button class="pp-x" type="submit" aria-label="Close popup">&times;</button></form>`:"",L=c.closeButton==="on"?`
        <form method="dialog" class="pp-close-form"><button class="pp-close" type="submit">Close</button></form>`:"",P=i?"":`
  <button class="pp-open" type="button">${a(c.openLabel??"Open")}</button>`,B=i&&c.schedule==="on",C=B?String(c.scheduleStart??"").trim():"",E=B?String(c.scheduleEnd??"").trim():"",V="";{let b=[];i?(b.push(`var t=setTimeout(open,${c.delay??0}*1000);`),B&&b.push(`var st=${C?`Date.parse(${JSON.stringify(C)})`:"0"},en=${E?`Date.parse(${JSON.stringify(E)})`:"0"},now=Date.now();if((st&&now<st)||(en&&now>en))clearTimeout(t);`)):b.push('if(o)o.addEventListener("click",open);'),V=`
  <script>(function(){var r=document.currentScript.closest(".nn-popup");if(!r)return;var d=r.querySelector("dialog");if(!d)return;var o=r.querySelector(".pp-open");var key=${JSON.stringify(s)},seen=false;try{seen=localStorage.getItem(key)==="1"}catch(e){}function remember(){try{localStorage.setItem(key,"1")}catch(e){}}function open(){${i?"if(seen)return;":""}try{d.showModal()}catch(e){d.setAttribute("open","")}${i?"remember();":""}}${b.join("")}d.addEventListener("click",function(e){if(e.target===d&&${O?"true":"false"})d.close()});})();<\/script>`}return A("popup",`.nn-popup {
  & { --pp-ov: ${c.overlayColor??"#000000"}; --pp-ov-op: ${c.overlayOpacity??60}%; }
  & .pp-open { display: inline-block; margin: 0; padding: 0 0 2px; border: 0; border-bottom: 1px solid currentColor; background: none; color: inherit; font: inherit; cursor: pointer; }
  & .pp-open:hover { color: var(--accent, currentColor); }
  & .pp-dialog { width: min(560px, calc(100vw - 32px)); margin: auto; padding: 0; border: 1px solid var(--line, rgba(0,0,0,.16)); border-radius: 10px; background: var(--paper, #fff); color: var(--ink, #161616); box-shadow: 0 30px 80px -30px rgba(0,0,0,.5); }
  & .pp-dialog::backdrop { background: color-mix(in srgb, var(--pp-ov, #000) var(--pp-ov-op, 60%), transparent); }
  & .pp-box { position: relative; padding: 30px 30px 26px; }
  & .pp-title { margin: 0 0 10px; font-family: var(--display, Georgia, serif); font-weight: 400; font-size: 1.4rem; line-height: 1.15; }
  & .pp-body p { margin: 0 0 10px; line-height: 1.7; font-size: .97rem; color: var(--soft, rgba(0,0,0,.72)); }
  & .pp-body p:last-child { margin-bottom: 0; }
  & .pp-x-form { position: absolute; top: 10px; right: 10px; margin: 0; }
  & .pp-x { width: 30px; height: 30px; border: 0; border-radius: 50%; background: none; color: inherit; font-size: 1.2rem; line-height: 1; cursor: pointer; }
  & .pp-x:hover { background: var(--accent-soft, rgba(0,0,0,.06)); }
  & .pp-close-form { margin: 18px 0 0; }
  & .pp-close { padding: 9px 20px; border: 1px solid var(--line, rgba(0,0,0,.2)); border-radius: 999px; background: none; color: inherit; font: .82rem var(--label, system-ui, sans-serif); letter-spacing: .06em; cursor: pointer; }
  & .pp-close:hover { border-color: var(--accent, currentColor); color: var(--accent, currentColor); }
  @media (max-width: 559px) { & .pp-box { padding: 24px 20px 20px; } }
}`)+`${P}
  <dialog class="pp-dialog" data-nn-settings="${d}" aria-label="${a(String(c.heading??"Popup"))}">
    <div class="pp-box">${z}
        <h2 class="pp-title">${a(String(c.heading??""))}</h2>
        <div class="pp-body">
        ${ei(String(c.body??""))}
        </div>${L}
    </div>
  </dialog>${V}
${w("popup")}`},extract:e=>{if(!e.includes('data-component="popup"'))throw new p(`citizen "popup" extract: the data-component="popup" anchor is missing \u2014 this markup is not this citizen's render`);return ge(e,"popup")}};var dn=new Map([at,ut,ht,ft,gt,bt,yt,xt,wt,vt,St,Tt,zt,Ct,Et,Rt,At,Ot,It,Lt,Pt,Dt,Nt,Bt,Vt,Ht,jt,Ft,Wt,Mt,qt,_t,Gt,Ut,Yt,Jt,Zt,Qt,nn,sn,ln,cn].map(e=>[e.kind,e]));function pn(e){let t=dn.get(e);if(!t)throw new Error(`catalog: no citizen named "${e}" \u2014 the known kinds are: ${ti().join(", ")}`);return t}function ti(){return[...dn.keys()]}var ke={beauty:{label:"Beauty & Bridal",light:{paper:"#faf6f1",ink:"#2b2420",soft:"#6f6259",accent:"#9c5a4c","accent-soft":"rgba(156,90,76,.14)",line:"rgba(43,36,32,.16)",card:"#fffdf9"},dark:{paper:"#191412",ink:"#ede4da",soft:"#a89a8e",accent:"#d29486","accent-soft":"rgba(210,148,134,.13)",line:"rgba(237,228,218,.18)",card:"#221b18"}},interiors:{label:"Interiors & Spaces",light:{paper:"#f4f1ea",ink:"#3b3126",soft:"#857b6e",accent:"#a98d5f","accent-soft":"rgba(169,141,95,.15)",line:"rgba(59,49,38,.18)",card:"#fffdf6"},dark:{paper:"#1c1915",ink:"#e4dcc8",soft:"#a39a8a",accent:"#c9ae7c","accent-soft":"rgba(201,174,124,.14)",line:"rgba(228,220,200,.2)",card:"#262119"}},wellness:{label:"Nutrition & Mind",light:{paper:"#f5f7f2",ink:"#26332b",soft:"#66756c",accent:"#4f7a5e","accent-soft":"rgba(79,122,94,.14)",line:"rgba(38,51,43,.17)",card:"#fdfefb"},dark:{paper:"#151b17",ink:"#e2e8df",soft:"#93a298",accent:"#8fb99e","accent-soft":"rgba(143,185,158,.13)",line:"rgba(226,232,223,.19)",card:"#1c2420"}},coaching:{label:"Coaching & Movement",light:{paper:"#faf7f0",ink:"#23211c",soft:"#6e6a60",accent:"#a07d22","accent-soft":"rgba(160,125,34,.15)",line:"rgba(35,33,28,.16)",card:"#fffdf7"},dark:{paper:"#181613",ink:"#ece7da",soft:"#a29b8c",accent:"#d3ac4e","accent-soft":"rgba(211,172,78,.14)",line:"rgba(236,231,218,.19)",card:"#201d18"}},bakes:{label:"Bakes & Cakes",light:{paper:"#fbf6ec",ink:"#35281e",soft:"#77664f",accent:"#b4763b","accent-soft":"rgba(180,118,59,.15)",line:"rgba(53,40,30,.17)",card:"#fffdf6"},dark:{paper:"#1a1410",ink:"#f0e6d6",soft:"#a8977f",accent:"#d19a5e","accent-soft":"rgba(209,154,94,.14)",line:"rgba(240,230,214,.19)",card:"#241b14"}},estates:{label:"Real Estate",light:{paper:"#f7f6f3",ink:"#262b31",soft:"#68707a",accent:"#8c7a54","accent-soft":"rgba(140,122,84,.15)",line:"rgba(38,43,49,.16)",card:"#fefdfb"},dark:{paper:"#16191c",ink:"#e5e7e4",soft:"#98a1a8",accent:"#c0aa78","accent-soft":"rgba(192,170,120,.14)",line:"rgba(229,231,228,.19)",card:"#1d2125"}},atelier:{label:"Fashion & Atelier",light:{paper:"#fbfaf8",ink:"#1e1c1a",soft:"#6c6862",accent:"#7a3b3b","accent-soft":"rgba(122,59,59,.13)",line:"rgba(30,28,26,.15)",card:"#ffffff"},dark:{paper:"#171514",ink:"#ece8e2",soft:"#a29c93",accent:"#c07a6f","accent-soft":"rgba(192,122,111,.13)",line:"rgba(236,232,226,.18)",card:"#201d1b"}},education:{label:"Tutors & Learning",light:{paper:"#f8f7f2",ink:"#2a2d33",soft:"#6a6f78",accent:"#46617a","accent-soft":"rgba(70,97,122,.14)",line:"rgba(42,45,51,.16)",card:"#fefdfb"},dark:{paper:"#16181b",ink:"#e4e6ea",soft:"#99a0ab",accent:"#8ba6c0","accent-soft":"rgba(139,166,192,.14)",line:"rgba(228,230,234,.19)",card:"#1d2024"}},pets:{label:"Pets & Care",light:{paper:"#f7f5ef",ink:"#2e2a22",soft:"#6f6a5c",accent:"#5a6b3f","accent-soft":"rgba(90,107,63,.14)",line:"rgba(46,42,34,.16)",card:"#fefcf7"},dark:{paper:"#171612",ink:"#eae6da",soft:"#a19a88",accent:"#a9ba80","accent-soft":"rgba(169,186,128,.13)",line:"rgba(234,230,218,.18)",card:"#201e18"}},therapy:{label:"Psychologists",light:{paper:"#f6f7f5",ink:"#242a2b",soft:"#5f6b6b",accent:"#3f6b63","accent-soft":"rgba(63,107,99,.14)",line:"rgba(36,42,43,.16)",card:"#fdfefd"},dark:{paper:"#151a1a",ink:"#e3e9e8",soft:"#93a3a1",accent:"#7fb0a6","accent-soft":"rgba(127,176,166,.13)",line:"rgba(227,233,232,.19)",card:"#1b2222"}}};var X=e=>e===void 0?"0":typeof e=="number"?`${e}px`:e,Le=["header","sidebar-left","main","sidebar-right","footer"],Ue=e=>e.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),un=ke,Ge=e=>e.split("&").join("&amp;").split("<").join("&lt;").split(">").join("&gt;").split('"').join("&quot;"),mn={single:"minmax(0, 1fr)","with-left-sidebar":"minmax(0, 280px) minmax(0, 1fr)","with-right-sidebar":"minmax(0, 1fr) minmax(0, 280px)","both-sidebars":"minmax(0, 240px) minmax(0, 1fr) minmax(0, 240px)"};function hn(e){return e==="header"?"header":e==="main"?"main":e==="sidebar-left"||e==="sidebar-right"?"aside":"div"}var ni=e=>{let t=e?.entrance;if(t!==void 0)return typeof t=="string"?{preset:t}:t},ri=e=>{let t=e.target;return t&&t!=="self"?t:""};function ii(e,t){switch(e.preset){case"expand":return`transform:scale(var(--nn-${t}-scale,1.05))`;case"shrink":return`transform:scale(var(--nn-${t}-scale,.95))`;case"skew":return`transform:skewX(var(--nn-${t}-angle,8deg))`;case"rotate":return`transform:rotate(var(--nn-${t}-angle,8deg))`;case"move":return`transform:translate(calc(cos(var(--nn-${t}-dir,0deg)) * var(--nn-${t}-dist,16px)), calc(sin(var(--nn-${t}-dir,0deg)) * var(--nn-${t}-dist,16px)))`;case"twist":return`transform:rotate(var(--nn-${t}-angle,8deg)) scale(var(--nn-${t}-scale,1.04))`;case"fade":return"opacity:.35";case"appear":return"opacity:1";case"color":return"background-color:var(--accent,currentColor)"}}var oi={rise:"@keyframes nn-ent-rise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}",fade:"@keyframes nn-ent-fade{from{opacity:0}to{opacity:1}}",zoom:"@keyframes nn-ent-zoom{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}",slide:"@keyframes nn-ent-slide{from{opacity:0;transform:translateX(-28px)}to{opacity:1;transform:none}}",spin:"@keyframes nn-ent-spin{from{opacity:0;transform:rotate(var(--nn-ent-dir,180deg)) scale(.92)}to{opacity:1;transform:none}}",flip:"@keyframes nn-ent-flip{from{opacity:0;transform:perspective(600px) rotateY(var(--nn-ent-dir,90deg))}to{opacity:1;transform:none}}",expand:"@keyframes nn-ent-expand{from{opacity:0;transform:scale(.9)}to{opacity:1;transform:none}}",shrink:"@keyframes nn-ent-shrink{from{opacity:0;transform:scale(1.08)}to{opacity:1;transform:none}}"};function ai(e,t,n,r="main"){let i=new Map;return(e??[]).map(o=>{if(o.hidden)return null;let c=t(o.kind),d=o.variant??c.variants[0]??"",s=(i.get(o.kind)??0)+1;i.set(o.kind,s);let O=o.label===void 0?"":` label="${encodeURIComponent(o.label)}"`,z=o.size?.w===void 0?"":` w="${o.size.w}"`,L=o.size?.h===void 0?"":` h="${o.size.h}"`,P=o.style===void 0?"":` style="${encodeURIComponent(JSON.stringify(o.style))}"`,B=o.pos===void 0?"":` pos="${encodeURIComponent(JSON.stringify(o.pos))}"`,C=o.grid===void 0?"":` grid="${encodeURIComponent(JSON.stringify(o.grid))}"`,E=o.bp===void 0?"":` bp="${encodeURIComponent(JSON.stringify(o.bp))}"`,V=o.bind===void 0||Object.keys(o.bind).length===0?"":` bind="${encodeURIComponent(JSON.stringify(o.bind))}"`,b=[];if(o.size?.w!==void 0&&b.push(`width:${o.size.w}px`,"margin-inline:auto"),o.size?.h!==void 0&&b.push(`height:${o.size.h}px`),o.pos?b.push(o.style?.absolutized?"position:absolute":"position:relative",`left:${o.pos.x}px`,`top:${o.pos.y}px`):o.style?.absolutized&&b.push("position:absolute","left:0px","top:0px"),o.grid&&((o.grid.c!==void 0||o.grid.span!==void 0)&&b.push(`grid-column:${o.grid.c??"auto"} / span ${o.grid.span??12}`),(o.grid.r!==void 0||o.grid.rspan!==void 0)&&b.push(`grid-row:${o.grid.r??"auto"} / span ${o.grid.rspan??1}`)),o.style?.align&&b.push(`text-align:${o.style.align}`),o.style?.valign&&b.push(`align-self:${o.style.valign}`),o.style?.width!==void 0?b.push(`max-width:${o.style.width}px`,"margin-inline:auto"):o.style?.stretch&&b.push("max-width:100%","margin-inline:auto"),o.style?.padSides){let l=o.style.padSides;b.push(`padding:${X(l.t)} ${X(l.r)} ${X(l.b)} ${X(l.l)}`)}else o.style?.pad!==void 0&&b.push(`padding:${X(o.style.pad)}`);if(o.style?.dock==="left"&&(o.style.width!==void 0||o.style.stretch)?b.push("margin-left:0","margin-right:auto"):o.style?.dock==="right"&&(o.style.width!==void 0||o.style.stretch)?b.push("margin-left:auto","margin-right:0"):o.style?.dock==="center"&&(o.style.width!==void 0||o.style.stretch)&&b.push("margin-inline:auto"),o.style?.fontSize!==void 0&&b.push(`font-size:${o.style.fontSize}px`),o.style?.fontWeight!==void 0&&b.push(`font-weight:${o.style.fontWeight}`),o.style?.textColor&&b.push(`color:${o.style.textColor}`),o.style?.bg&&b.push(`background:${o.style.bg}`),o.style?.fontFamily&&b.push(`font-family:${o.style.fontFamily}`),o.style?.opacity!==void 0&&b.push(`opacity:${o.style.opacity/100}`),o.style?.z!==void 0&&b.push(`z-index:${o.style.z}`),o.style?.lineHeight!==void 0&&b.push(`line-height:${o.style.lineHeight}`),o.style?.letterSpacing!==void 0&&b.push(`letter-spacing:${o.style.letterSpacing}px`),o.style?.textTransform&&b.push(`text-transform:${o.style.textTransform}`),o.style?.radiusCorners){let l=o.style.radiusCorners;b.push(`border-radius:${l.tl??0}px ${l.tr??0}px ${l.br??0}px ${l.bl??0}px`)}else o.style?.radius!==void 0&&b.push(`border-radius:${o.style.radius}px`);if(o.style?.borderSides){let l=o.style.borderSides;b.push(`border-width:${l.t??0}px ${l.r??0}px ${l.b??0}px ${l.l??0}px`),b.push(`border-style:${o.style.borderStyle??"solid"}`),b.push(`border-color:${o.style.borderColor??"currentColor"}`)}else o.style?.borderWidth&&b.push(`border:${o.style.borderWidth}px solid ${o.style.borderColor??"currentColor"}`);if(o.style?.shadow){let l=o.style.shadow;b.push(`box-shadow:${l.x??0}px ${l.y??2}px ${l.blur??8}px ${l.spread??0}px ${l.color??"rgba(0,0,0,.16)"}`)}else o.style?.shadowBlur&&b.push(`box-shadow:0 2px ${o.style.shadowBlur}px rgba(0,0,0,.16)`);if(o.style?.marginSides){let l=o.style.marginSides;b.push(`margin:${X(l.t)} ${X(l.r)} ${X(l.b)} ${X(l.l)}`)}else o.style?.margin!==void 0&&b.push(`margin-bottom:${X(o.style.margin)}`);let I=o.style?.fx,G=`${r}-${o.kind}-${s}`,D=[],h=[],T=[];if(I){T.push(`data-nn-fx-scope="${G}"`);let l=ni(I);if(l){let x=l.duration??.7,v=l.delay??0,N=l.easing??"ease-out",ce=l.direction??(l.preset==="flip"?90:l.preset==="spin"?180:0);D.push(`--nn-ent-d:${x}s`,`--nn-ent-delay:${v}s`,`--nn-ent-ease:${N}`,`--nn-ent-dir:${ce}deg`),h.push(`@media (prefers-reduced-motion: no-preference){${oi[l.preset]}[data-nn-fx-scope="${G}"]{animation:nn-ent-${l.preset} var(--nn-ent-d,.7s) var(--nn-ent-ease,ease-out) var(--nn-ent-delay,0s) both}}`)}for(let[x,v]of[["hover",I.hover],["click",I.click]]){if(!v)continue;let N=x==="hover"?"hv":"cl",ce=v.duration??.3,ve=v.delay??0,$e=v.easing??"ease-out",Se=v.scale!==void 0?v.scale/100:v.preset==="shrink"?.95:v.preset==="expand"?1.05:1.04,Pe=v.angle??8,De=v.distance??16,Ee=v.direction??0;D.push(`--nn-${N}-d:${ce}s`,`--nn-${N}-delay:${ve}s`,`--nn-${N}-ease:${$e}`,`--nn-${N}-scale:${Se}`,`--nn-${N}-angle:${Pe}deg`,`--nn-${N}-dist:${De}px`,`--nn-${N}-dir:${Ee}deg`);let Re=ri(v),ye=Re?`[data-nn-fx-scope="${G}"] ${Re}`:`[data-nn-fx-scope="${G}"]`,Ne=ii(v,N),Be=`transition:transform var(--nn-${N}-d,.3s) var(--nn-${N}-ease,ease-out) var(--nn-${N}-delay,0s),opacity var(--nn-${N}-d,.3s) var(--nn-${N}-ease,ease-out) var(--nn-${N}-delay,0s),background-color var(--nn-${N}-d,.3s) var(--nn-${N}-ease,ease-out) var(--nn-${N}-delay,0s)`;if(x==="hover")(v.trigger??"start")==="reset"?(h.push(`${ye}{${Be};${Ne}}`),h.push(`${ye}:hover{transform:none;opacity:1;background-color:inherit}`)):(v.preset==="appear"&&h.push(`${ye}{opacity:.3}`),h.push(`${ye}{${Be}}`),h.push(`${ye}:hover{${Ne}}`));else{let et=v.trigger??"toggle";T.push(`data-nn-click="${et}"`),Re&&T.push(`data-nn-click-target="${Re}"`),v.preset==="appear"&&h.push(`${ye}:not(.nn-fx-on){opacity:.3}`),h.push(`${ye}{${Be}}`),h.push(`${ye}.nn-fx-on{${Ne}}`)}}if(I.reveal){let x=I.reveal===!0?{}:I.reveal,v=x.type??"in",N=x.preset??"rise",ce=x.duration??.7,ve=x.delay??0,$e=x.easing??"ease-out",Se=x.distance??(N==="fade"?0:N==="slide"?32:24),Pe=x.scale!==void 0?x.scale/100:N==="zoom"?.92:1,De=x.direction??90,Ee=x.area??[0,50];D.push(`--nn-rev-d:${ce}s`,`--nn-rev-delay:${ve}s`,`--nn-rev-ease:${$e}`,`--nn-rev-dist:${Se}px`,`--nn-rev-scale:${Pe}`,`--nn-rev-dir:${De}deg`),T.push("data-nn-reveal",`data-nn-rev-type="${v}"`,`data-nn-rev-area-a="${Ee[0]}"`,`data-nn-rev-area-b="${Ee[1]}"`),h.push(`@media (prefers-reduced-motion: no-preference){[data-nn-fx-scope="${G}"]{transition:opacity var(--nn-rev-d,.7s) var(--nn-rev-ease,ease-out) var(--nn-rev-delay,0s),transform var(--nn-rev-d,.7s) var(--nn-rev-ease,ease-out) var(--nn-rev-delay,0s)}.nn-rev-hidden[data-nn-fx-scope="${G}"]{opacity:0;animation:none;transform:translate(calc(cos(var(--nn-rev-dir,90deg)) * var(--nn-rev-dist,24px)), calc(sin(var(--nn-rev-dir,90deg)) * var(--nn-rev-dist,24px))) scale(var(--nn-rev-scale,.92))}}`)}}let f=b.length||D.length?` style="${b.concat(D).join(";")}"`:"",y=T.length?" "+T.join(" "):"",R=h.length?`<style data-nn-fx>${h.join("")}</style>`:"",m=c,$={...typeof m.defaults=="function"?m.defaults():m.defaults??{},...o.props??{}};if(o.bind&&n){let l={...o.props};for(let[x,v]of Object.entries(o.bind)){let N=n.find(ce=>ce.name===v);N&&(l[x]=N.records.map(ce=>{let ve={};for(let[$e,Se]of Object.entries(ce))ve[$e]=String(Se??"");return ve}))}$=l}let g=c.render($,d),F=o.style?.ts?Ue(String(o.style.ts)):null,H=f||F||y?g.replace(/(<(?:section|div|header|footer|nav|article|main|figure|aside|blockquote|p|h[1-6]|dl|ul|ol)\b)([^>]*)/,(l,x,v)=>{let N=v;if(F){let ce=N.match(/\s*class="([^"]*)"/);ce?N=N.replace(ce[0],` class="${ce[1]} nn-ts-${F}"`):N=` class="nn-ts-${F}"`+N}return x+(f??"")+N+y}):g,he=[],k=l=>{let x=[];if(!l)return x;if(l.align&&x.push(`text-align:${l.align}`),l.valign&&x.push(`align-self:${l.valign}`),l.width!==void 0&&x.push(`max-width:${l.width}px`,"margin-inline:auto"),l.padSides){let v=l.padSides;x.push(`padding:${X(v.t)} ${X(v.r)} ${X(v.b)} ${X(v.l)}`)}else l.pad!==void 0&&x.push(`padding:${X(l.pad)}`);if(l.fontSize!==void 0&&x.push(`font-size:${l.fontSize}px`),l.fontWeight!==void 0&&x.push(`font-weight:${l.fontWeight}`),l.textColor&&x.push(`color:${l.textColor}`),l.bg&&x.push(`background:${l.bg}`),l.fontFamily&&x.push(`font-family:${l.fontFamily}`),l.borderSides){let v=l.borderSides;x.push(`border-width:${v.t??0}px ${v.r??0}px ${v.b??0}px ${v.l??0}px`),x.push(`border-style:${l.borderStyle??"solid"}`),x.push(`border-color:${l.borderColor??"currentColor"}`)}else l.borderWidth&&x.push(`border:${l.borderWidth}px solid ${l.borderColor??"currentColor"}`);if(l.radiusCorners){let v=l.radiusCorners;x.push(`border-radius:${v.tl??0}px ${v.tr??0}px ${v.br??0}px ${v.bl??0}px`)}else l.radius!==void 0&&x.push(`border-radius:${l.radius}px`);if(l.shadow){let v=l.shadow;x.push(`box-shadow:${v.x??0}px ${v.y??2}px ${v.blur??8}px ${v.spread??0}px ${v.color??"rgba(0,0,0,.16)"}`)}else l.shadowBlur&&x.push(`box-shadow:0 2px ${l.shadowBlur}px rgba(0,0,0,.16)`);if(l.lineHeight!==void 0&&x.push(`line-height:${l.lineHeight}`),l.letterSpacing!==void 0&&x.push(`letter-spacing:${l.letterSpacing}px`),l.textTransform&&x.push(`text-transform:${l.textTransform}`),l.opacity!==void 0&&x.push(`opacity:${l.opacity/100}`),l.z!==void 0&&x.push(`z-index:${l.z}`),l.marginSides){let v=l.marginSides;x.push(`margin:${X(v.t)} ${X(v.r)} ${X(v.b)} ${X(v.l)}`)}else l.margin!==void 0&&x.push(`margin-bottom:${X(l.margin)}`);return l.size?.w!==void 0&&x.push(`width:${l.size.w}px`,"margin-inline:auto"),l.size?.h!==void 0&&x.push(`height:${l.size.h}px`),l.pos&&x.push("position:relative",`left:${l.pos.x??0}px`,`top:${l.pos.y??0}px`),l.grid&&((l.grid.c!==void 0||l.grid.span!==void 0)&&x.push(`grid-column:${l.grid.c??"auto"} / span ${l.grid.span??12}`),(l.grid.r!==void 0||l.grid.rspan!==void 0)&&x.push(`grid-row:${l.grid.r??"auto"} / span ${l.grid.rspan??1}`)),x},J=(l,x)=>{let v=k(l);return v.length?`@media (max-width:${x}px){#${o.kind}-${s}{${v.join(";")}}}`:""};o.bp?.tablet&&he.push(J(o.bp.tablet,768)),o.bp?.mobile&&he.push(J(o.bp.mobile,390));let _=he.length?`<style>${he.join("")}</style>`:"";return`<!--nn-section:${o.kind}:${d}:id="${o.kind}-${s}"${O}${z}${L}${P}${B}${C}${E}${V}-->
${_}${R}${H}
<!--/nn-section-->`}).filter(o=>o!==null).join(`
`)}function fn(e,t){let n=e.theme??"beauty",r=un[n]??un.beauty,i=h=>Object.entries(h).map(([T,f])=>`--${T}:${f}`).join(";"),o=e.palette?Object.entries(e.palette).filter(([h,T])=>h in r.light&&T!==r.light[h]).map(([h,T])=>`--${h}:${T}`):[],c=e.design,d=c?.swatches?.length?c.swatches.map(h=>`--sw-${Ue(h.name)}:${h.color}`).join(";"):"",s=Object.values(e.slots).flat(),O=s.some(h=>h.style?.fx?.click!==void 0),z=s.some(h=>h.style?.fx?.reveal!==void 0),L=O||z?"<script data-nn-fx>(function(){"+(z?'var els=[].slice.call(document.querySelectorAll("[data-nn-reveal]"));if(els.length&&("IntersectionObserver" in window)){els.forEach(function(el){el.classList.add("nn-rev-hidden");var type=el.getAttribute("data-nn-rev-type")||"in";var a=parseFloat(el.getAttribute("data-nn-rev-area-a")||"0")||0;var b=parseFloat(el.getAttribute("data-nn-rev-area-b")||"50");b=(b===b)?b:50;var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.remove("nn-rev-hidden")}else if(type==="out"){en.target.classList.add("nn-rev-hidden")}})},{rootMargin:"-"+(100-b)+"% 0px -"+a+"% 0px",threshold:0});io.observe(el)})}':"")+(O?'document.addEventListener("click",function(e){var root=e.target&&e.target.closest?e.target.closest("[data-nn-click]"):null;if(!root)return;var mode=root.getAttribute("data-nn-click");var sel=root.getAttribute("data-nn-click-target")||"";var target=sel?root.querySelector(sel):root;if(!target)return;if(mode==="toggle")target.classList.toggle("nn-fx-on");else if(mode==="start")target.classList.add("nn-fx-on");else if(mode==="reset")target.classList.remove("nn-fx-on")});':"")+"})();<\/script>":"",P=c?.textStyles?.length?"<style data-nn-ts>"+c.textStyles.map(h=>{let T=[];return h.fontFamily&&T.push(`font-family:${h.fontFamily}`),h.fontSize!==void 0&&T.push(`font-size:${h.fontSize}px`),h.fontWeight!==void 0&&T.push(`font-weight:${h.fontWeight}`),h.textColor&&T.push(`color:${h.textColor}`),h.lineHeight!==void 0&&T.push(`line-height:${h.lineHeight}`),T.length?`.nn-ts-${Ue(h.name)}{${T.join(";")}}`:""}).filter(Boolean).join("")+"</style>":"",B=Object.entries(se).map(([h,T],f)=>`@media (max-width:${T}px){.nn-page{--nn-pad:${18-f*2}px}}`).join(`
`),C=mn[e.layout]??mn.single,E=h=>{let T=ai(e.slots[h],t,e.collections,h);return T?`<!--nn-slot:${h}-->
<${hn(h)} class="nn-slot" data-slot="${h}">
${T}
</${hn(h)}>
<!--/nn-slot:${h}-->`:""},V=h=>(e.slots[h]?.length??0)>0,b=E("header"),I=[];V("sidebar-left")&&I.push(E("sidebar-left")),I.push(E("main")),V("sidebar-right")&&I.push(E("sidebar-right"));let G=e.layout==="single"?I.join(`
`):`<div class="nn-shell">
${I.join(`
`)}
</div>`,D=E("footer");return`<!DOCTYPE html>
<html lang="en" data-theme-domain="${Ge(n)}" data-layout="${e.layout}"${c&&(c.textStyles?.length||c.swatches?.length)?` data-design="${encodeURIComponent(JSON.stringify(c))}"`:""}${e.collections?.length?` data-collections="${encodeURIComponent(JSON.stringify(e.collections))}"`:""}>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${Ge(e.title)}</title>
${e.custom?.head?`<!--nn-head-->
${e.custom.head}
<!--/nn-head-->`:""}
${e.description?`<meta name="description" content="${Ge(e.description)}">
`:""}<meta name="theme-color" content="${r.light.paper}">
<style>
@layer nn-page {
  :root {
    color-scheme: light;
    ${i(r.light)}${o.length?";"+o.join(";"):""}${d?";"+d:""}
    --body: Georgia, "Iowan Old Style", serif;
    --display: Georgia, "Iowan Old Style", serif;
    --label: system-ui, "Segoe UI", sans-serif;
  }
  [data-theme="dark"] {
    color-scheme: dark;
    ${i(r.dark)}
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) { color-scheme: dark; ${i(r.dark)} }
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
  .nn-shell { display: grid; grid-template-columns: ${C}; gap: 28px; align-items: start; }
  .nn-slot { min-width: 0; position: relative; display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); } /* ISSUE-38: the containing block for the absolutized. B-2: the slot IS the 12-track canvas. */
  .nn-slot > * { grid-column: 1 / -1; min-width: 0; } /* B-2: a section spans all 12 tracks unless it carries a grid placement (an inline grid-column beats this rule) */
  @media (max-width: ${se.sm}px) {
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
    @media (max-width: ${se.xs}px) { section.hero { grid-template-columns: 1fr; } }
  }
  ${B}
}
</style>
</head>
<body>
<div class="nn-page">
${b}
${G}
${D}
</div>
${P}${L}${e.custom?.body?`
<!--nn-body-->
${e.custom.body}
<!--/nn-body-->`:""}
</body>
</html>
`}var be=class extends Error{constructor(t){super(t),this.name="ParseError"}};function si(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function M(e,t){if(!si(e))throw new be(`${t}: expected an object, got ${Ye(e)}`);return e}function Ye(e){return e===null?"null":Array.isArray(e)?"an array":typeof e}function q(e,t,n={}){if(typeof e!="string")throw new be(`${t}: expected a string, got ${Ye(e)}`);if(n.max!==void 0&&e.length>n.max)throw new be(`${t}: longer than ${n.max} characters`);if(n.pattern!==void 0&&!n.pattern.test(e))throw new be(`${t}: malformed`);return e}function xe(e,t){if(!Array.isArray(e))throw new be(`${t}: expected an array, got ${Ye(e)}`);return e}function Je(e,t,n={}){return q(e[t],t,n)}function Xe(e,t,n={}){return e[t]===void 0?void 0:q(e[t],t,n)}var gn=["single","with-left-sidebar","with-right-sidebar","both-sidebars"],Ce=(e,t,n)=>{if(typeof e=="number"){if(!Number.isFinite(e)||e<0||e>n)throw new TypeError(`${t}: expected 0-${n}`);return e}let r=q(e,t,{max:24});if(!/^-?\d*\.?\d+(px|%|rem|em|vw|vh)$/.test(r))throw new TypeError(`${t}: expected a number or a CSS length (px/%/rem/em/vw/vh)`);return r},we=(e,t,n,r=["t","r","b","l"])=>{let i=M(e,t),o={};for(let c of r)i[c]!==void 0&&(o[c]=Ce(i[c],`${t}.${c}`,n));return o},li=/^(#[0-9a-fA-F]{3,8}|var\(--[a-z0-9-]+\)|[a-z][a-z0-9 ,().%\/#-]*)$/i,Ke=(e,t)=>{let n=q(e,t,{max:200});if(!li.test(n))throw new TypeError(`${t}: expected a color, a var, or a gradient`);return n},ae=(e,t,n)=>{let r=q(e,t,{max:12});if(!n.includes(r))throw new TypeError(`${t}: expected ${n.join("|")}`);return r},Ze=["linear","ease","ease-in","ease-out","ease-in-out"],bn=["rise","fade","zoom","slide","spin","flip","expand","shrink"],ci=["expand","shrink","skew","rotate","move","twist","fade","appear","color"],di=["rise","fade","zoom","slide"],te=(e,t,n,r)=>{if(typeof e!="number"||!Number.isFinite(e)||e<n||e>r)throw new TypeError(`${t}: expected ${n}-${r}`);return e},pi=(e,t)=>{let n=q(e,t,{max:60});if(n!=="self"&&!/^\.[A-Za-z][A-Za-z0-9_-]*$/.test(n))throw new TypeError(`${t}: expected "self" or a single class selector (.name)`);return n},yn=(e,t,n)=>{let r=M(e,t),i={preset:ae(r.preset,`${t}.preset`,ci)};return r.trigger!==void 0&&(i.trigger=ae(r.trigger,`${t}.trigger`,n?["start","reset","toggle"]:["start","reset"])),r.target!==void 0&&(i.target=pi(r.target,`${t}.target`)),r.direction!==void 0&&(i.direction=te(r.direction,`${t}.direction`,-360,360)),r.duration!==void 0&&(i.duration=te(r.duration,`${t}.duration`,0,20)),r.delay!==void 0&&(i.delay=te(r.delay,`${t}.delay`,0,20)),r.easing!==void 0&&(i.easing=ae(r.easing,`${t}.easing`,Ze)),r.scale!==void 0&&(i.scale=te(r.scale,`${t}.scale`,0,400)),r.angle!==void 0&&(i.angle=te(r.angle,`${t}.angle`,-360,360)),r.distance!==void 0&&(i.distance=te(r.distance,`${t}.distance`,0,2e3)),i},ui=(e,t)=>{if(typeof e=="string")return{preset:ae(e,t,bn)};let n=M(e,t),r={preset:ae(n.preset,`${t}.preset`,bn)};return n.direction!==void 0&&(r.direction=te(n.direction,`${t}.direction`,-360,360)),n.duration!==void 0&&(r.duration=te(n.duration,`${t}.duration`,0,20)),n.delay!==void 0&&(r.delay=te(n.delay,`${t}.delay`,0,20)),n.easing!==void 0&&(r.easing=ae(n.easing,`${t}.easing`,Ze)),r},mi=(e,t)=>{if(e===!0)return!0;let n=M(e,t),r={};if(n.type!==void 0&&(r.type=ae(n.type,`${t}.type`,["in","out"])),n.preset!==void 0&&(r.preset=ae(n.preset,`${t}.preset`,di)),n.direction!==void 0&&(r.direction=te(n.direction,`${t}.direction`,-360,360)),n.scale!==void 0&&(r.scale=te(n.scale,`${t}.scale`,0,400)),n.distance!==void 0&&(r.distance=te(n.distance,`${t}.distance`,0,2e3)),n.duration!==void 0&&(r.duration=te(n.duration,`${t}.duration`,0,20)),n.delay!==void 0&&(r.delay=te(n.delay,`${t}.delay`,0,20)),n.easing!==void 0&&(r.easing=ae(n.easing,`${t}.easing`,Ze)),n.area!==void 0){let i=xe(n.area,`${t}.area`);if(i.length!==2)throw new TypeError(`${t}.area: expected [from, to]`);let o=te(i[0],`${t}.area[0]`,0,100),c=te(i[1],`${t}.area[1]`,0,100);if(o>c)throw new TypeError(`${t}.area: expected from \u2264 to`);r.area=[o,c]}return r},xn=(e,t)=>{let n=M(e,t),r={},i=(o,c,d)=>{let s=n[o];if(s!==void 0){if(typeof s!="number"||!Number.isFinite(s)||s<c||s>d)throw new TypeError(`${t}.${o}: expected ${c}-${d}`);r[o]=s}};return i("x",-200,200),i("y",-200,200),i("blur",0,300),i("spread",-100,200),n.color!==void 0&&(r.color=Ke(n.color,`${t}.color`)),r};function hi(e){let t=M(e,"slots");for(let i of Object.keys(t))if(!Le.some(o=>o===i))throw new TypeError(`slots.${i}: unknown slot id (expected one of ${Le.join(" | ")})`);let n={};for(let i of Le){let o=t[i];o!==void 0&&(n[i]=xe(o,`slots.${i}`).map((c,d)=>{let s=M(c,`slots.${i}[${d}]`),O=q(s.kind,`slots.${i}[${d}].kind`,{max:60}),z=s.variant===void 0?void 0:q(s.variant,`slots.${i}[${d}].variant`,{max:40}),L=M(s.props,`slots.${i}[${d}].props`),P={kind:O,props:L};z!==void 0&&(P.variant=z);let B=s.id===void 0?void 0:q(s.id,`slots.${i}[${d}].id`,{max:60});B!==void 0&&(P.id=B);let C=s.label===void 0?void 0:q(s.label,`slots.${i}[${d}].label`,{max:200});C!==void 0&&(P.label=C);let E=s.hidden;if(E!==void 0){if(E!==!0)throw new TypeError(`slots.${i}[${d}].hidden: expected true when present`);P.hidden=!0}let V=s.locked;if(V!==void 0){if(V!==!0)throw new TypeError(`slots.${i}[${d}].locked: expected true when present`);P.locked=!0}let b=s.size;if(b!==void 0){let f=M(b,`slots.${i}[${d}].size`),y={};for(let R of["w","h"]){let m=f[R];if(m!==void 0){if(typeof m!="number"||!Number.isFinite(m)||m<120||m>5e3)throw new TypeError(`slots.${i}[${d}].size.${R}: expected 120-5000`);y[R]=m}}Object.keys(y).length&&(P.size=y)}let I=s.pos;if(I!==void 0){let f=M(I,`slots.${i}[${d}].pos`),y=f.x,R=f.y,m=S=>typeof S=="number"&&Number.isFinite(S)&&Math.abs(S)<=4e3;if(!m(y)||!m(R))throw new TypeError(`slots.${i}[${d}].pos: expected x/y within \xB14000`);P.pos={x:y,y:R}}let G=s.grid;if(G!==void 0){let f=M(G,`slots.${i}[${d}].grid`),y={},R=(m,S,$,g)=>{if(m!==void 0){if(typeof m!="number"||!Number.isInteger(m)||m<S||m>$)throw new TypeError(`slots.${i}[${d}].grid.${g}: expected ${S}-${$}`);y[g]=m}};R(f.c,1,12,"c"),R(f.span,1,12,"span"),R(f.r,1,200,"r"),R(f.rspan,1,200,"rspan"),Object.keys(y).length&&(P.grid=y)}let D=s.style;if(D!==void 0){let f=M(D,`slots.${i}[${d}].style`),y={},R=["left","center","right"];if(f.align!==void 0){let g=q(f.align,`slots.${i}[${d}].style.align`,{max:6});if(!R.includes(g))throw new TypeError(`slots.${i}[${d}].style.align: expected left|center|right`);y.align=g}if(f.ts!==void 0&&(y.ts=q(f.ts,`slots.${i}[${d}].style.ts`,{max:60})),f.dock!==void 0){let g=q(f.dock,`slots.${i}[${d}].style.dock`,{max:6});if(!["left","center","right"].includes(g))throw new TypeError(`slots.${i}[${d}].style.dock: expected left|center|right`);y.dock=g}if(f.stretch!==void 0){if(f.stretch!==!0)throw new TypeError(`slots.${i}[${d}].style.stretch: expected true when present`);y.stretch=!0}if(f.absolutized!==void 0){if(f.absolutized!==!0)throw new TypeError(`slots.${i}[${d}].style.absolutized: expected true when present`);y.absolutized=!0}if(f.fx!==void 0){let g=`slots.${i}[${d}].style.fx`,F=M(f.fx,g),H={};F.entrance!==void 0&&(H.entrance=ui(F.entrance,`${g}.entrance`)),F.hover!==void 0&&(H.hover=yn(F.hover,`${g}.hover`,!1)),F.click!==void 0&&(H.click=yn(F.click,`${g}.click`,!0)),F.reveal!==void 0&&(H.reveal=mi(F.reveal,`${g}.reveal`)),Object.keys(H).length&&(y.fx=H)}if(f.padSides!==void 0){let g=we(f.padSides,`slots.${i}[${d}].style.padSides`,400);Object.keys(g).length&&(y.padSides=g)}for(let[g,F]of[["width",2e3],["fontSize",200],["fontWeight",900]]){let H=f[g];if(H!==void 0){if(typeof H!="number"||!Number.isFinite(H)||H<=0||H>F)throw new TypeError(`slots.${i}[${d}].style.${g}: expected a sane positive number`);y[g]=H}}f.pad!==void 0&&(y.pad=Ce(f.pad,`slots.${i}[${d}].style.pad`,400)),f.valign!==void 0&&(y.valign=ae(f.valign,`slots.${i}[${d}].style.valign`,["top","center","bottom"]));for(let g of["textColor","bg","borderColor"]){let F=f[g];F!==void 0&&(y[g]=Ke(F,`slots.${i}[${d}].style.${g}`))}let m=f.z;if(m!==void 0){if(typeof m!="number"||!Number.isInteger(m)||m<0||m>999)throw new TypeError(`slots.${i}[${d}].style.z: expected an integer 0-999`);y.z=m}if(f.margin!==void 0&&(y.margin=Ce(f.margin,`slots.${i}[${d}].style.margin`,400)),f.marginSides!==void 0){let g=we(f.marginSides,`slots.${i}[${d}].style.marginSides`,400);Object.keys(g).length&&(y.marginSides=g)}for(let[g,F]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let H=f[g];if(H!==void 0){if(typeof H!="number"||!Number.isFinite(H)||H<0||H>F)throw new TypeError(`slots.${i}[${d}].style.${g}: expected a sane number`);y[g]=H}}if(f.borderSides!==void 0){let g=we(f.borderSides,`slots.${i}[${d}].style.borderSides`,40);Object.keys(g).length&&(y.borderSides=g)}if(f.borderStyle!==void 0&&(y.borderStyle=ae(f.borderStyle,`slots.${i}[${d}].style.borderStyle`,["solid","dashed","dotted","none"])),f.radiusCorners!==void 0){let g=we(f.radiusCorners,`slots.${i}[${d}].style.radiusCorners`,200,["tl","tr","br","bl"]);Object.keys(g).length&&(y.radiusCorners=g)}if(f.shadow!==void 0){let g=xn(f.shadow,`slots.${i}[${d}].style.shadow`);Object.keys(g).length&&(y.shadow=g)}if(f.lineHeight!==void 0){let g=f.lineHeight;if(typeof g!="number"||!Number.isFinite(g)||g<=0||g>4)throw new TypeError(`slots.${i}[${d}].style.lineHeight: expected 0-4`);y.lineHeight=g}if(f.letterSpacing!==void 0){let g=f.letterSpacing;if(typeof g!="number"||!Number.isFinite(g)||g<-20||g>60)throw new TypeError(`slots.${i}[${d}].style.letterSpacing: expected -20 to 60`);y.letterSpacing=g}f.textTransform!==void 0&&(y.textTransform=ae(f.textTransform,`slots.${i}[${d}].style.textTransform`,["none","uppercase","lowercase","capitalize"]));let S=f.opacity;if(S!==void 0){if(typeof S!="number"||!Number.isFinite(S)||S<0||S>100)throw new TypeError(`slots.${i}[${d}].style.opacity: expected 0-100`);y.opacity=S}let $=f.fontFamily;if($!==void 0){let g=q($,`slots.${i}[${d}].style.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(g))throw new TypeError(`slots.${i}[${d}].style.fontFamily: expected a font family list`);y.fontFamily=g}Object.keys(y).length&&(P.style=y)}let h=s.bp;if(h!==void 0){let f=M(h,`slots.${i}[${d}].bp`),y={},R=(m,S)=>{let $={},g=["left","center","right"];if(m.align!==void 0){let k=q(m.align,`${S}.align`,{max:6});if(!g.includes(k))throw new TypeError(`${S}.align: expected left|center|right`);$.align=k}for(let[k,J]of[["width",2e3],["fontSize",200],["fontWeight",900]]){let _=m[k];if(_!==void 0){if(typeof _!="number"||!Number.isFinite(_)||_<=0||_>J)throw new TypeError(`${S}.${k}: expected a sane positive number`);$[k]=_}}if(m.pad!==void 0&&($.pad=Ce(m.pad,`${S}.pad`,400)),m.padSides!==void 0){let k=we(m.padSides,`${S}.padSides`,400);Object.keys(k).length&&($.padSides=k)}m.valign!==void 0&&($.valign=ae(m.valign,`${S}.valign`,["top","center","bottom"]));for(let k of["textColor","bg","borderColor"]){let J=m[k];J!==void 0&&($[k]=Ke(J,`${S}.${k}`))}let F=m.z;if(F!==void 0){if(typeof F!="number"||!Number.isInteger(F)||F<0||F>999)throw new TypeError(`${S}.z: expected an integer 0-999`);$.z=F}if(m.margin!==void 0&&($.margin=Ce(m.margin,`${S}.margin`,400)),m.marginSides!==void 0){let k=we(m.marginSides,`${S}.marginSides`,400);Object.keys(k).length&&($.marginSides=k)}for(let[k,J]of[["borderWidth",40],["radius",200],["shadowBlur",100]]){let _=m[k];if(_!==void 0){if(typeof _!="number"||!Number.isFinite(_)||_<0||_>J)throw new TypeError(`${S}.${k}: expected a sane number`);$[k]=_}}if(m.borderSides!==void 0){let k=we(m.borderSides,`${S}.borderSides`,40);Object.keys(k).length&&($.borderSides=k)}if(m.borderStyle!==void 0&&($.borderStyle=ae(m.borderStyle,`${S}.borderStyle`,["solid","dashed","dotted","none"])),m.radiusCorners!==void 0){let k=we(m.radiusCorners,`${S}.radiusCorners`,200,["tl","tr","br","bl"]);Object.keys(k).length&&($.radiusCorners=k)}if(m.shadow!==void 0){let k=xn(m.shadow,`${S}.shadow`);Object.keys(k).length&&($.shadow=k)}if(m.lineHeight!==void 0){let k=m.lineHeight;if(typeof k!="number"||!Number.isFinite(k)||k<=0||k>4)throw new TypeError(`${S}.lineHeight: expected 0-4`);$.lineHeight=k}if(m.letterSpacing!==void 0){let k=m.letterSpacing;if(typeof k!="number"||!Number.isFinite(k)||k<-20||k>60)throw new TypeError(`${S}.letterSpacing: expected -20 to 60`);$.letterSpacing=k}m.textTransform!==void 0&&($.textTransform=ae(m.textTransform,`${S}.textTransform`,["none","uppercase","lowercase","capitalize"]));let H=m.opacity;if(H!==void 0){if(typeof H!="number"||!Number.isFinite(H)||H<0||H>100)throw new TypeError(`${S}.opacity: expected 0-100`);$.opacity=H}let he=m.fontFamily;if(he!==void 0){let k=q(he,`${S}.fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(k))throw new TypeError(`${S}.fontFamily: expected a font family list`);$.fontFamily=k}return Object.keys($).length?$:{}};for(let m of["tablet","mobile"]){let S=f[m];if(S===void 0)continue;let $=M(S,`slots.${i}[${d}].bp.${m}`),g=R($,`slots.${i}[${d}].bp.${m}`),F=$.size;if(F!==void 0){let k=M(F,`slots.${i}[${d}].bp.${m}.size`),J={};for(let _ of["w","h"]){let l=k[_];if(l!==void 0){if(typeof l!="number"||!Number.isFinite(l)||l<120||l>5e3)throw new TypeError(`slots.${i}[${d}].bp.${m}.size.${_}: expected 120-5000`);J[_]=l}}Object.keys(J).length&&(g.size=J)}let H=$.pos;if(H!==void 0){let k=M(H,`slots.${i}[${d}].bp.${m}.pos`),J=k.x,_=k.y,l=x=>typeof x=="number"&&Number.isFinite(x)&&Math.abs(x)<=4e3;if(!l(J)||!l(_))throw new TypeError(`slots.${i}[${d}].bp.${m}.pos: expected x/y within \xB14000`);g.pos={x:J,y:_}}let he=$.grid;if(he!==void 0){let k=M(he,`slots.${i}[${d}].bp.${m}.grid`),J={},_=(l,x,v,N)=>{if(l!==void 0){if(typeof l!="number"||!Number.isInteger(l)||l<x||l>v)throw new TypeError(`slots.${i}[${d}].bp.${m}.grid.${N}: expected ${x}-${v}`);J[N]=l}};_(k.c,1,12,"c"),_(k.span,1,12,"span"),_(k.r,1,200,"r"),_(k.rspan,1,200,"rspan"),Object.keys(J).length&&(g.grid=J)}Object.keys(g).length&&(y[m]=g)}Object.keys(y).length&&(P.bp=y)}let T=s.bind;if(T!==void 0){let f=M(T,`slots.${i}[${d}].bind`),y={};for(let[R,m]of Object.entries(f))y[q(R,`slots.${i}[${d}].bind key`,{max:60})]=q(m,`slots.${i}[${d}].bind.${R}`,{max:60});Object.keys(y).length&&(P.bind=y)}return P}))}let r=Object.values(n).flat().filter(i=>i!==void 0&&i.kind==="popup").length;if(r>1)throw new TypeError(`slots: a page carries at most one popup \u2014 found ${r}`);return n}function wn(e){try{let t=M(e,"page"),n=Je(t,"title",{max:200}),r=Xe(t,"theme",{max:40});if(r!==void 0&&!Object.keys(ke).includes(r))throw new TypeError(`theme: "${r}" is not a known world`);let i=Je(t,"layout",{max:20}),o=gn.find(C=>C===i);if(!o)throw new TypeError(`layout: "${i}" is not a known layout (expected one of ${gn.join(" | ")})`);let c=Xe(t,"description",{max:400}),d;if(t.palette!==void 0&&t.palette!==null){let C=M(t.palette,"palette");d={};for(let[E,V]of Object.entries(C)){if(typeof V!="string")throw new TypeError(`palette.${E}: expected a string, got ${typeof V}`);d[E]=V}}let s,O=t.collections;if(O!=null){let C=xe(O,"collections"),E=new Set,V=C.map((b,I)=>{let G=M(b,`collections[${I}]`),D=q(G.name,`collections[${I}].name`,{max:60}),h=D.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(!h)throw new TypeError(`collections[${I}].name: expected a name with letters or digits`);if(E.has(h))throw new TypeError(`collections[${I}].name: "${D}" collides with another collection`);E.add(h);let T=xe(G.fields??[],`collections[${I}].fields`).map((y,R)=>q(y,`collections[${I}].fields[${R}]`,{max:30}));if(T.length===0||T.length>12)throw new TypeError(`collections[${I}].fields: expected 1-12 fields`);let f=xe(G.records??[],`collections[${I}].records`).slice(0,200).map((y,R)=>{let m=M(y,`collections[${I}].records[${R}]`),S={};for(let $ of T){let g=m[$];S[$]=g===void 0?"":q(g,`collections[${I}].records[${R}].${$}`,{max:2e3})}return S});return{name:D,fields:T,records:f}});V.length&&(s=V)}let z,L=t.custom;if(L!=null){let C=M(L,"custom"),E={};for(let V of["head","body"]){let b=C[V];if(b!==void 0){let I=q(b,`custom.${V}`,{max:65536});I.trim()&&(E[V]=I)}}Object.keys(E).length&&(z=E)}let P,B=t.design;if(B!=null){let C=M(B,"design"),E={},V=new Set,b=I=>I.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");if(C.textStyles!==void 0){let I=xe(C.textStyles,"design.textStyles");E.textStyles=I.map((G,D)=>{let h=M(G,`design.textStyles[${D}]`),T=q(h.name,`design.textStyles[${D}].name`,{max:60}),f=b(T);if(!f)throw new TypeError(`design.textStyles[${D}].name: expected a name with letters or digits`);if(V.has("ts:"+f))throw new TypeError(`design.textStyles[${D}].name: "${T}" collides with another token`);V.add("ts:"+f);let y={name:T};if(h.fontFamily!==void 0){let R=q(h.fontFamily,`design.textStyles[${D}].fontFamily`,{max:80});if(!/^[\w ,'-]+$/.test(R))throw new TypeError(`design.textStyles[${D}].fontFamily: expected a font family list`);y.fontFamily=R}for(let[R,m]of[["fontSize",200],["fontWeight",900]]){let S=h[R];if(S!==void 0){if(typeof S!="number"||!Number.isFinite(S)||S<=0||S>m)throw new TypeError(`design.textStyles[${D}].${R}: expected a sane positive number`);y[R]=S}}if(h.lineHeight!==void 0){let R=h.lineHeight;if(typeof R!="number"||!Number.isFinite(R)||R<.5||R>4)throw new TypeError(`design.textStyles[${D}].lineHeight: expected 0.5-4`);y.lineHeight=R}if(h.textColor!==void 0){let R=q(h.textColor,`design.textStyles[${D}].textColor`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$|^var\(--[a-z0-9-]+\)$/.test(R))throw new TypeError(`design.textStyles[${D}].textColor: expected a color, a role var, or a swatch var`);y.textColor=R}return y})}if(C.swatches!==void 0){let I=xe(C.swatches,"design.swatches");E.swatches=I.map((G,D)=>{let h=M(G,`design.swatches[${D}]`),T=q(h.name,`design.swatches[${D}].name`,{max:60}),f=b(T);if(!f)throw new TypeError(`design.swatches[${D}].name: expected a name with letters or digits`);if(V.has("sw:"+f))throw new TypeError(`design.swatches[${D}].name: "${T}" collides with another token`);V.add("sw:"+f);let y=q(h.color,`design.swatches[${D}].color`,{max:60});if(!/^#[0-9a-fA-F]{3,8}$|^[a-z][a-z ]*$/.test(y))throw new TypeError(`design.swatches[${D}].color: expected a literal color`);return{name:T,color:y}})}Object.keys(E).length&&(P=E)}return{title:n,theme:r,layout:o,slots:hi(t.slots),...c!==void 0?{description:c}:{},...d!==void 0?{palette:d}:{},...P!==void 0?{design:P}:{},...z!==void 0?{custom:z}:{},...s!==void 0?{collections:s}:{}}}catch(t){throw t instanceof be?new TypeError(t.message):t}}var me=(e,t)=>({law:e,message:t});function fi(e){let t=[],n=e.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]??"";if(!n)return t;let r=n.match(/<header[\s>]/i);if(!r)return t;let i=n.slice(0,r.index??0);i=i.replace(/<style[^>]*>[\s\S]*?<\/style>/gi,"").replace(/<!--[\s\S]*?-->/g,""),i=i.replace(/<a class="skip-link"[\s\S]*?<\/a>/i,"");let o=i.replace(/<[^>]+>/g,"").trim();o.length>0&&t.push(me("header",`visible content precedes the header in the body: ${o.slice(0,60)}`));let c=n.slice(r.index??0).match(/<header[^>]*>/i)?.[0]??"";return/\sstyle="[^"]*(max-)?width\s*:/i.test(c)&&t.push(me("header","the header carries an inline width constraint \u2014 its width is grammar, not style")),t}function gi(e){let t=[],n=e.replace(/<script[\s\S]*?<\/script>/gi,"");return/<h1[\s>]/i.test(n)||t.push(me("document-king","no h1 in the static markup \u2014 the name of the page is injected by script")),/<a\s[^>]*href="#[^"]+"/i.test(n)||t.push(me("document-king","no in-page link in the static markup \u2014 navigation depends on script")),(n.match(/<p[\s>]/gi)??[]).length===0&&t.push(me("document-king","no prose in the static markup \u2014 the meaning is borrowed from script")),t}function bi(e){let t=(e.match(/<h1[\s>]/gi)??[]).length;return t===1?[]:[me("single-h1",`a page announces itself once; found ${t}`)]}function yi(e,t){let n=[],i=(t??[...e.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(c=>c[1]??"").join(`
`)).replace(/@layer\s+[a-z0-9-]+\s*\{/gi,""),o=[...e.matchAll(/data-component="([a-z0-9-]+)"/gi)].map(c=>c[1]??"");for(let c of new Set(o)){let d=new RegExp(`<[^>]*data-component="${c}"[^>]*>`,"i"),s=e.match(d)?.[0]??"",O=s.match(/\bid="([^"]+)"/i)?.[1]??"",z=(s.match(/\bclass="([^"]+)"/i)?.[1]??"").split(/\s+/).filter(Boolean);if(!/container-type\s*:\s*inline-size/.test(i)){n.push(me("container",`component "${c}" has no container-type: inline-size anywhere in the stylesheet`));continue}[...i.matchAll(/([^{}]+)\{[^}]*container-type[^}]*\}/g)].some(B=>{let C=B[1]??"";return C.includes(`data-component="${c}"`)||O&&C.includes(`#${O}`)||z.some(E=>C.includes(`.${E}`))})||n.push(me("container",`component "${c}" is not covered by a container-type rule`))}return n}var xi=["https://wa.me/","https://www.instagram.com/","https://instagram.com/"];function wi(e){let t=[];for(let n of e.matchAll(/\b(?:src|href)="(https?:\/\/[^"]+)"/gi)){let r=n[1]??"",i=Math.max(e.lastIndexOf("<a ",n.index??0),e.lastIndexOf("<a	",n.index??0)),o=e.indexOf(">",n.index??0);i!==-1&&o!==-1&&e.slice(i,o).startsWith("<a ")||xi.some(d=>r.startsWith(d))||t.push(me("offline",`external subresource: ${r.slice(0,80)}`))}return t}function vi(e,t,n){try{let r=t(e);return n(e,r)===e?[]:[me("byte","apply(extract(html)) drifted from html \u2014 the incision is not surgical")]}catch(r){return[me("byte",`the round trip threw: ${String(r).slice(0,90)}`)]}}var Qe={header:{statute:{id:"header",name:"The Header Stands Full Width",statement:"The header, if present, stands at the top of the body and takes the full width of the screen; its height is free, its width is grammar.",severity:"reject"},validate:e=>fi(e),checks:2},"document-king":{statute:{id:"document-king",name:"The Document Stays King",statement:"No script is ever required for a page to render its meaning; the static markup carries the name, the voice, the way in.",severity:"reject"},validate:e=>gi(e),checks:3},byte:{statute:{id:"byte",name:"The Byte Law",statement:"An edit that changes nothing writes nothing, and every edit proves its own incision: apply(extract(html)) is html, byte for byte.",severity:"reject"},validate:(e,t)=>vi(e,t.byte.extract,t.byte.apply),checks:1,when:e=>!!e.byte},"single-h1":{statute:{id:"single-h1",name:"One Announcement",statement:"A page announces itself exactly once \u2014 one h1, no more, no fewer.",severity:"reject"},validate:e=>bi(e),checks:1},container:{statute:{id:"container",name:"Every Component Is a Container",statement:"Every declared component declares container-type: inline-size \u2014 the pot before the weather.",severity:"reject"},validate:(e,t)=>yi(e,t.css),checks:1},offline:{statute:{id:"offline",name:"The Offline Law",statement:"No external subresources; a page's meaning survives an airplane. WhatsApp and Instagram profile links are channels, not subresources.",severity:"reject"},validate:e=>wi(e),checks:2},"laws-over-taste":{statute:{id:"laws-over-taste",name:"Laws Override Taste",statement:"The laws reject; taste merely colors. Everything not forbidden is allowed, and the forbidden is small, argued, and tested.",severity:"reject"},validate:()=>[],checks:0}},ki=Object.values(Qe).map(e=>e.statute),ts=Object.values(Qe).map(e=>({id:e.statute.id,name:e.statute.name,statement:e.statute.statement}));function vn(e,t={}){let n=[],r=0;for(let i of ki){let o=Qe[i.id];o.when&&!o.when(t)||(r+=o.checks,n.push(...o.validate(e,t)))}return{ok:n.length===0,violations:n,checks:r}}function kn(e){let t;try{t=wn(e)}catch(i){if(i instanceof TypeError)return{ok:!1,error:i.message};throw i}let n=fn(t,pn),r=vn(n);return{ok:r.ok,html:n,violations:r.violations,checks:r.checks}}var bs=Object.fromEntries(Object.entries(ke).map(([e,t])=>[e,t.label]));window.StudioEngine={composeHandler:kn};})();
