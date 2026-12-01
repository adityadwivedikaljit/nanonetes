const nav = document.querySelector('#domain-nav');
const mobile = matchMedia('(max-width: 1100px)'), railMobile = matchMedia('(max-width: 760px)');
const trigger = document.querySelector('.nav-switch'), rail = document.querySelector('.rail details');
const collapse = d => { d.open = false; for (const child of d.querySelectorAll('details[open]')) child.open = false; };
function closeMenu() { nav.querySelectorAll('.domain[open]').forEach(collapse); nav.classList.remove('open'); trigger.setAttribute('aria-expanded','false'); }
function openOnly(d) { for (const s of d.parentElement.children) if (s !== d && s.matches('details[open]')) collapse(s); d.open = true; }
if (nav) {
  const timers = new Map();
  for (const d of nav.querySelectorAll('details')) {
    d.addEventListener('pointerenter', e => { if (!mobile.matches && e.pointerType === 'mouse') { clearTimeout(timers.get(d)); openOnly(d); } });
    d.addEventListener('pointerleave', e => { if (!mobile.matches && e.pointerType === 'mouse') timers.set(d,setTimeout(() => { if (!d.matches(':hover,:focus-within')) collapse(d); },220)); });
    const s = d.querySelector(':scope > summary');
    s.addEventListener('click', e => { e.preventDefault(); if (!mobile.matches && e.detail && d.matches(':hover') && matchMedia('(hover:hover)').matches) openOnly(d); else if (d.open) collapse(d); else openOnly(d); });
  }
  trigger.addEventListener('click', () => { if (nav.classList.contains('open')) closeMenu(); else { nav.classList.add('open'); trigger.setAttribute('aria-expanded','true'); } });
  nav.addEventListener('keydown', e => {
    const d=e.target.closest('details'); if (!d) return;
    if (e.key==='ArrowDown' && e.target.tagName==='SUMMARY') { e.preventDefault(); openOnly(d); d.querySelector(':scope > div a')?.focus(); }
    if (e.key==='ArrowRight' && d.matches('.layer')) { e.preventDefault(); openOnly(d); d.querySelector('.subfly a').focus(); }
    if (e.key==='ArrowLeft' && d.matches('.layer') && d.open) { e.preventDefault(); collapse(d); d.querySelector('summary').focus(); }
  });
  document.addEventListener('keydown', e => { if(e.key!=='Escape')return; const account=document.querySelector('.auth-account[open]'); if(account){collapse(account);account.querySelector('summary').focus();return;}const d=e.target.closest('details[open]');if(d && nav.contains(d)){collapse(d);d.querySelector('summary').focus();return;} if(nav.classList.contains('open')){closeMenu();trigger.focus();}else closeMenu(); });
  document.addEventListener('pointerdown', e => { if(!nav.contains(e.target)&&!trigger.contains(e.target))closeMenu();const account=document.querySelector('.auth-account[open]');if(account&&!account.contains(e.target))collapse(account); });
  nav.addEventListener('focusout', e => { if(e.relatedTarget && !nav.contains(e.relatedTarget))closeMenu(); });
  nav.addEventListener('click', e => { if(e.target.closest('a'))closeMenu(); });
  mobile.addEventListener('change',closeMenu);
  const sizeRail=()=>{rail.open=!railMobile.matches;};sizeRail();railMobile.addEventListener('change',sizeRail);
  rail.addEventListener('click',e=>{if(railMobile.matches&&e.target.closest('a'))rail.open=false;});
  const anchors=new Map([...rail.querySelectorAll('a[href^="#"]')].map(a=>[a.hash.slice(1),a]));
  function mark(){let current=null;for(const id of anchors.keys())if(document.getElementById(id).getBoundingClientRect().top<innerHeight*.42)current=id;for(const [id,a] of anchors)if(id===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');}
  let queued=false;addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(()=>{mark();queued=false;});}},{passive:true});mark();
}
document.querySelector('#theme-toggle')?.addEventListener('click',()=>{const root=document.documentElement;const next=root.dataset.theme==='dark'?'light':'dark';root.dataset.theme=next;try{localStorage.setItem('nanonetes-theme',next);}catch{}});
for(const plate of document.querySelectorAll('[data-plate]'))for(const btn of plate.querySelectorAll('[data-view]'))btn.addEventListener('click',()=>{const img=plate.querySelector('img');img.src='/platform/plates/'+btn.dataset.view+'.png';img.alt=({lateral:'Left lateral',anterior:'Anterior',superior:'Superior'})[btn.dataset.view]+' projection of the atlas cortical surface';for(const b of plate.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===btn));});
for(const trial of document.querySelectorAll('[data-trial]')){let index=0;const patterns=['←←→←←','→→←→→','→→→→→','←←←←←'];const stimulus=trial.querySelector('.stimulus');for(const button of trial.querySelectorAll('[data-direction]'))button.addEventListener('click',()=>{const actual=patterns[index][2]==='←'?'left':'right';trial.querySelector('output').textContent=(actual===button.dataset.direction?'Correct.':'The centre pointed '+actual+'.')+' Next practice trial shown. No response is saved.';index=(index+1)%patterns.length;stimulus.replaceChildren(...[...patterns[index]].map((v,i)=>i===2?Object.assign(document.createElement('b'),{textContent:v+' '}):document.createTextNode(v+' ')));stimulus.setAttribute('aria-label','Five arrows: '+[...patterns[index]].map(v=>v==='←'?'left':'right').join(', '));});}
for(const catalog of document.querySelectorAll('[data-catalog]')){const filter=catalog.querySelector('[data-filter]');if(!filter)continue;const groups=[...catalog.querySelectorAll('details')];let previous=null;filter.addEventListener('input',()=>{const q=filter.value.trim().toLowerCase();if(q&&!previous)previous=groups.map(d=>d.open);let count=0;groups.forEach((g,i)=>{const family=g.querySelector('summary').textContent.toLowerCase();let n=0;for(const li of g.querySelectorAll('[data-item]')){li.hidden=!((li.textContent+' '+family).toLowerCase().includes(q));if(!li.hidden)n++;}g.hidden=!n;g.open=q?Boolean(n):Boolean(previous?.[i]);count+=n;});if(!q)previous=null;catalog.querySelector('[data-found]').textContent=q?count+' matching instrument'+(count===1?'':'s'):'';});}
for(const example of document.querySelectorAll('[data-draft-example]')){const input=example.querySelector('[data-draft-title]');input.addEventListener('input',()=>{example.querySelector('[data-example-preview]').textContent=input.value||'Untitled';});}
for(const example of document.querySelectorAll('[data-estimate]')){
  const plans=[...document.querySelectorAll('.plan[data-currency]')],plan=example.querySelector('[data-plan]'),months=example.querySelector('[data-months]'),output=example.querySelector('output');
  for(const [i,p] of plans.entries())plan.add(new Option(p.querySelector('h3').textContent,String(i)));
  const show=()=>{const p=plans[Number(plan.value)],n=Number(months.value);if(!p)return;const fmt=new Intl.NumberFormat('en',{style:'currency',currency:p.dataset.currency,maximumFractionDigits:0,minimumFractionDigits:0});output.textContent=fmt.format(Number(p.dataset.monthly)*n)+' for '+n+' month'+(n===1?'':'s');};plan.addEventListener('change',show);months.addEventListener('change',show);show();
}
for(const rpc of document.querySelectorAll('.rpc'))for(const btn of rpc.querySelectorAll('[data-rpc]'))btn.addEventListener('click',async()=>{const output=rpc.querySelector('output'),buttons=rpc.querySelectorAll('button');buttons.forEach(b=>b.disabled=true);output.textContent='Reading public metadata…';try{const name=btn.dataset.rpc;const r=await fetch('/platform/mcp',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json, text/event-stream'},credentials:'omit',signal:AbortSignal.timeout(10000),body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:name==='list_instruments'?{query:'flanker'}:{collection:'entity',id:'hippocampus'}}})});if(!r.ok)throw Error();const res=(await r.json()).result;if(!res||res.isError)throw Error();output.textContent=JSON.stringify(JSON.parse(res.content[0].text),null,2);}catch{output.textContent='The catalogue request did not complete. Retry or open the knowledge library directly.';}finally{buttons.forEach(b=>b.disabled=false);}});
