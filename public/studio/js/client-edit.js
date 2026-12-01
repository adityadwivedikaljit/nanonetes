(() => {
  'use strict';
  const $ = id => document.getElementById(id), C = window.ClientSource, S = window.Studio;
  const entry = new URL(location.href), id = entry.searchParams.get('id');
  const frame = $('preview'), status = text => { $('status').textContent = text; };
  const option = (text, value) => new Option(text, value);
  let project, path, revision, original = '', parsed, selected = -1, scroll = 0, key = '', tab = 'elements', mode = 'inspect';
  let previous = [], next = [], sheets = new Map(), pending, busy = false, linked;
  let recovery, captured, oldRecovery, autoSaving=false;
  function checkpoint(){if(!recovery||!parsed||busy||conflict||!dirty())return;const snap={html:parsed.html,revision,styles:Object.fromEntries([...sheets].map(([p,s])=>[p,{css:s.css,revision:s.revision}]))};try{captured=snap;if(pending)pending();const ci=S.peekCanonDraft?.($('component-fields'));if(ci&&active()&&C.isCanon(active()))snap.html=C.place(parsed,ci,C.value(active(),'data-client-placement'),'replace',active());}finally{captured=null;}void recovery.write(snap).catch(()=>status('Device recovery unavailable. Keep this tab open until the server confirms the draft.'));}
  async function recover(){if(!memberSpace||!window.StudioRecovery)return;try{recovery=await window.StudioRecovery.open(id,path);const old=await recovery.latest();if(!old)return;const v=old.value;if(typeof v.html!=='string'||!v.styles)return;const compatible=revision===v.revision&&Object.entries(v.styles).every(([p,s])=>sheets.get(p)?.revision===s.revision);if(!compatible){const a=document.createElement('button');a.textContent='Download unsynced recovery copy';a.onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(v)],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download='webnetes-unsynced-draft.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);};$('session-notice')?.parentElement?.append(a);return;}if(parsed.html===v.html&&Object.entries(v.styles).every(([p,s])=>sheets.get(p)?.css===s.css)){await old.remove();return;}if(confirm('Restore an unsynced draft for this site from this device?')){parsed=C.page(v.html);for(const [p,s] of Object.entries(v.styles))sheets.get(p).css=s.css;oldRecovery=old;}}catch{status('Server autosave available; device recovery could not start.');}}
  const {production, request} = window.StudioClientAPI;
  let sessionBlocked = false, conflict = null, compared = null, previewJob = null;
  const memberSpace=!!document.querySelector('meta[name="studio-scope"][content="member"]');
  const siteRoot = () => location.origin + (memberSpace?'/member/preview/':'/client-sites/') + encodeURIComponent(id) + '/';
  const fileURL = p => siteRoot() + p.split('/').map(encodeURIComponent).join('/');
  const api = (p, css = false) => '/api/client-' + (css ? 'style' : 'page') + '?' + new URLSearchParams({ id, [css ? 'path' : 'page']:p });
  const dirty = () => Boolean(pending || S.canonDraftPending($('component-fields')) || (parsed && (parsed.html !== original || [...sheets.values()].some(s=>s.css!==s.saved))));
  const savedWord = production ? 'Draft saved' : 'Saved locally';
  $('save').textContent = production ? 'Save draft' : 'Save locally';
  $('release-open').hidden = !production;
  if (production) {
    $('home').href = memberSpace?'/member/':'/';
    if(memberSpace)document.querySelector('#session-notice a').href='/member/signin';
    const signout=document.querySelector('[data-studio-signout]');signout.hidden=false;
    signout.addEventListener('click',e=>{if(dirty() && !confirm('Sign out and discard unsaved changes in this tab?')){e.preventDefault();e.stopPropagation();}});
  }
  function controls() {
    const changed = dirty();
    $('undo').disabled = busy || (!previous.length && !changed); $('redo').disabled = busy || !next.length;
    $('save').disabled = busy || autoSaving || sessionBlocked || !!conflict || !changed;
    $('reload').disabled = busy || sessionBlocked;
    $('review-conflict').hidden = !conflict; $('review-conflict').disabled = busy || sessionBlocked;
    $('release-open').disabled = busy || !parsed || sessionBlocked;
    $('catalogue-open').disabled = busy || !parsed; $('element').disabled = busy || !parsed;
    $('client').disabled = busy || !project; $('page').disabled = busy || !project;
    document.querySelector('.panel-scroll').inert = busy || !parsed;
    document.querySelector('.canvas-tools').inert = busy || !parsed;
    $('draft-state').hidden = !production || !parsed;
    $('draft-state').dataset.dirty = String(changed || !!conflict);
    $('draft-state').textContent = conflict ? 'Draft conflict' : changed ? 'Unsaved changes' : 'No unsaved changes';
    if (project) document.title = (changed || conflict ? 'Unsaved · ' : '') + project.name + ' · Webnetes Studio';
  }
  S.onCanonDraftChange = ()=>{controls();if(production&&parsed&&dirty())scheduleAuto();};
  function stage(fn) { pending=fn; status('Unapplied edit · unsaved changes'); controls(); scheduleAuto(); }
  function apply() {
    S.applyCanonDraft($('component-fields'));
    if(!pending)return; const fn=pending; pending=null; try{fn();}catch(e){pending=fn;throw e;}
  }
  const state = () => ({html:parsed.html, selected, styles:[...sheets].map(([p,s])=>[p,s.css])});
  function history() { previous.push(state()); if(previous.length>35)previous.shift();next=[]; }
  function commit(text, cssEdit) {
    if(captured){captured.html=text;if(cssEdit&&captured.styles[cssEdit.path])captured.styles[cssEdit.path].css=cssEdit.css;return;}
    if(text!==parsed.html || (cssEdit && sheets.get(cssEdit.path).css!==cssEdit.css)) {
      history(); if(cssEdit)sheets.get(cssEdit.path).css=cssEdit.css; parsed=C.page(text);
    }
    if(mode==='saved') mode='inspect'; pending=null;draw();status(dirty()?'Unsaved changes':'No changes');scheduleAuto();
  }
  function restore(s) { parsed=C.page(s.html);selected=s.selected;for(const [p,v] of s.styles)if(sheets.has(p))sheets.get(p).css=v;pending=null;draw();status(dirty()?'Unsaved changes':savedWord); }
  function preview() {
    for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
    key=crypto.randomUUID();$('linked-page').hidden=true;
    if(mode==='saved' && !production) {frame.removeAttribute('srcdoc');frame.src=fileURL(path);$('canvas-note').textContent='Saved working copy · local only';return;}
    const saved=mode==='saved', styles=new Map([...sheets].map(([p,s])=>[fileURL(p),saved?s.saved:s.css]));
    const doc=window.ClientPreview.build(saved?C.page(original):parsed,{pageURL:fileURL(path),root:siteRoot(),key,selected,inspect:mode==='inspect',styles:production?new Map():styles,scrollY:scroll});
    const note=saved?'Last loaded or saved draft · not the live site':mode==='inspect'?'Click an element to edit it.':'Try the page in Studio. Forms and external links stay offline.';
    if(!production){frame.srcdoc=doc;$('canvas-note').textContent=note;return;}
    // Never leak a stale render from a slower hydration job into a new page,
    // edit or comparison. No credentials or privileged origin in the iframe.
    previewJob?.abort(); const job=previewJob=new AbortController(), generation=key;
    frame.srcdoc='';$('canvas-note').textContent='Preparing private preview…';
    Promise.resolve().then(()=>window.PrivatePreview.prepare(doc,{project,path,styles,signal:job.signal})).then(result=>{
      if(job.signal.aborted || key!==generation || sessionBlocked)return;
      frame.srcdoc=result.html; $('canvas-note').textContent=[note,...result.warnings].join(' ');
    }).catch(error=>{if(!job.signal.aborted && key===generation){$('canvas-note').textContent='Preview unavailable. '+(error.message||'Try reloading the saved draft.');if(error.auth||error.status===401||error.status===403)showError(Object.assign(new Error('Administrator session required.'),{auth:true}));}});
  }
  function field(text, value, multiline, onInput) {
    const l=document.createElement('label');l.className='field';l.append(text);
    const input=document.createElement(multiline?'textarea':'input');input.value=value??'';input.setAttribute('aria-label',text);if(multiline)input.rows=3;
    input.oninput=onInput;l.append(input);return {l,input};
  }
  const active=()=>parsed?.elements[selected];
  const getInstance=()=>{const n=active();return n&&C.isCanon(n)?C.instance(n):null;};
  function elementEditor() {
    const box=$('element-fields'), inspector=$('component-fields'), n=active();box.replaceChildren();
    S.state.selectedId=n&&C.isCanon(n)?C.value(n,'data-client-placement'):null;
    if(!n){inspector.replaceChildren();return;}
    if(C.isCanon(n)){S.renderCanonInspector(inspector,getInstance());return;}
    inspector.replaceChildren(); const rows=[], texts=C.texts(n); const record=()=>stage(renderEdit);
    for(const [i,t] of texts.entries()) {const {l,input}=field(texts.length===1?'Element text':'Text part '+(i+1),t.value,true,record);box.append(l);rows.push(()=>input.value===t.value?null:C.range(t,C.esc(input.value)));}
    const attrs=new Set(['id','class','aria-label',...n.attrs.filter(a=>!a.name.startsWith('on')&&!a.name.startsWith('data-')).map(a=>a.name)]);
    if(n.tagName==='a')attrs.add('href');if(n.tagName==='img'){attrs.add('src');attrs.add('alt');}
    const details=document.createElement('details'), summary=document.createElement('summary');summary.textContent='Element attributes';details.append(summary);
    for(const a of attrs){const v=C.value(n,a)??'';const {l,input}=field(a,v,false,record);details.append(l);rows.push(()=>input.value===v?null:C.attrPatch(parsed.html,n,a,input.value||null));}box.append(details);
    function renderEdit(){const patches=rows.map(f=>f()).filter(Boolean);commit(patches.length?C.edits(parsed.html,patches):parsed.html);}
    const btn=document.createElement('button');btn.id='apply-element';btn.textContent='Apply element changes';btn.onclick=guard(()=>apply());box.append(btn);
  }
  function editCSS() {
    const p=$('sheet').value; $('css-input').value=p?sheets.get(p).css:C.styleText(parsed);
    $('sheet-note').textContent=p?'Working stylesheet · affects pages sharing this file.':'Page overrides are appended after the original styles.';
  }
  function draw() {
    selected=Math.min(Math.max(0,selected),parsed.elements.length-1);
    $('element').replaceChildren(...parsed.elements.map((n,i)=>{const name=(C.texts(n)[0]?.value || C.value(n,'aria-label') || C.value(n,'id') || '').trim();return option(n.tagName+(name?' · '+name.slice(0,72):''),i);}));
    $('element').value=String(selected);elementEditor();$('html-input').value=parsed.html;editCSS();preview();controls();
  }
  function switchTab(value) {apply();tab=value;for(const b of document.querySelectorAll('[data-tab]')){const on=b.dataset.tab===tab;b.setAttribute('aria-pressed',String(on));$(b.dataset.tab).hidden=!on;}}
  function showError(e) {
    if(e.auth) {
      sessionBlocked=true;previewJob?.abort();frame.srcdoc='';key='';
      for(const modal of document.querySelectorAll('dialog[open]'))modal.close();
      document.body.dataset.sessionLocked=''; $('session-notice').hidden=false;
      $('session-reason').textContent=e.message+(dirty()?' Your edits are held in this tab.':'');
      $('reconnect').focus();
    }
    status(e.auth && dirty() ? e.message+' Your edits are still in this tab.' : e.message||String(e)); controls();
  }
  window.addEventListener('studio-session-expired',event=>{if(production&&dirty()){event.preventDefault();showError({auth:true,message:'Your session expired. Sign in again to save.'});}});
  function guard(fn){return async(...args)=>{try{await fn(...args);}catch(e){showError(e);}};}
  function navigate(newID,newPath){const u=new URL(memberSpace?'/member/editor':'/studio/client-edit',location.origin);u.searchParams.set('id',newID);u.searchParams.set('page',newPath);location.assign(u);}
  async function readFile(p, css) {
    const field=css?'css':'html', data=await request(api(p,css));
    if(data.id!==id || data.path!==p || typeof data[field]!=='string' || typeof data.revision!=='string' || !data.revision) throw Error('Studio returned an incomplete file. Reload before editing.');
    return data;
  }
  async function load() {
    if(busy)return;
    busy=true;controls();
    try {
      const d=await request('/api/client-projects'),record=d.projects?.find(p=>p.id===id);
      if(!record)throw Error('This website is not in the client directory.');
      const page=entry.searchParams.get('page')||record.entry;if(!record.pages.some(p=>p.path===page))throw Error('Page is not in this website.');
      const src=await readFile(page,false), doc=C.page(src.html);
      const files=new Map(await Promise.all(src.styles.map(async p=>{const s=await readFile(p,true);return [p,{...s,saved:s.css}];})));
      // Swap editor state only after all reads succeed. A failed reload must
      // never destroy text, revisions, or an in-progress conflict resolution.
      project=record;path=page;parsed=doc;original=src.html;revision=src.revision;sheets=files;conflict=null;
      $('client').replaceChildren(...d.projects.map(p=>option(p.name,p.id)));$('client').value=id;
      $('page').replaceChildren(...project.pages.map(p=>option((p.title||p.path)+' · '+p.path,p.path)));$('page').value=path;
      $('sheet').replaceChildren(option('This page · CSS overrides',''),...[...sheets.keys()].map(p=>option(p,p)));
      $('component-fields').replaceChildren();
      selected=parsed.elements.findIndex(n=>n.tagName==='h1');scroll=0;previous=[];next=[];pending=null;
      $('client').onchange=()=>{const to=d.projects.find(p=>p.id===$('client').value);$('client').value=id;if(to)navigate(to.id,to.entry);};
      await recover();draw();if(dirty())setTimeout(scheduleAuto,0);status(production?'Draft loaded · not a live preview':src.edited?'Local working copy':'Imported site · original preserved');
    }finally{busy=false;controls();}
  }
  $('reconnect').onclick=guard(async()=>{
    const button=$('reconnect');button.disabled=true;
    try {
      const directory=await request('/api/client-projects');
      if(!directory.projects?.some(p=>p.id===id))throw Error('This session does not have access to this site.');
      sessionBlocked=false; delete document.body.dataset.sessionLocked; $('session-notice').hidden=true;
      if(!parsed)await load();else {preview();status('Session restored. Your edits were not reloaded.');controls();if(compared)$('conflict-dialog').showModal();}
    }finally{button.disabled=false;}
  });
  $('page').onchange=()=>{const to=$('page').value;$('page').value=path;navigate(id,to);};$('width').onchange=()=>{frame.style.width=$('width').value;};
  $('element').onchange=guard(()=>{const i=Number($('element').value);apply();selected=i;elementEditor();$('element').value=String(i);frame.contentWindow.postMessage({studioClient:key,type:'mark',index:i,scroll:true},'*');});
  for(const b of document.querySelectorAll('[data-tab]'))b.onclick=guard(()=>switchTab(b.dataset.tab));
  for(const b of document.querySelectorAll('[data-mode]'))b.onclick=guard(()=>{apply();mode=b.dataset.mode;preview();});
  $('html-input').oninput=()=>stage(()=>commit($('html-input').value));$('apply-html').onclick=guard(apply);
  $('sheet').onchange=guard(()=>{const p=$('sheet').value;apply();$('sheet').value=p;editCSS();});
  $('css-input').oninput=()=>{const p=$('sheet').value,v=$('css-input').value;stage(()=>p?commit(parsed.html,{path:p,css:v}):commit(C.overrideCSS(parsed,v)));};$('apply-css').onclick=guard(apply);
  $('undo').onclick=guard(()=>{apply();if(previous.length){next.push(state());restore(previous.pop());}});$('redo').onclick=guard(()=>{apply();if(next.length){previous.push(state());restore(next.pop());}});
  async function putFile(p,css,text,base) {
    try {
      const large=production && new Blob([text]).size>1024*1024;
      const data=await request(api(p,css),large?{method:'PUT',source:text,contentType:css?'text/css; charset=utf-8':'text/html; charset=utf-8',revision:base}:{method:'PUT',data:{[css?'css':'html']:text,revision:base}});
      if(data.ok!==true || typeof data.revision!=='string' || !data.revision)throw Error('Studio did not confirm the saved revision. Check the draft before retrying.');
      return data.revision;
    }catch(e){
      if(e.status===409 || e.status===412) {conflict={p,css};throw Error(`Save conflict in ${p}. Your text is here. Review both versions before saving.`);}
      throw e;
    }
  }
  let autoTimer=0;
  function scheduleAuto(){if(!production||busy||sessionBlocked||conflict||!parsed)return;checkpoint();clearTimeout(autoTimer);autoTimer=setTimeout(()=>{if(dirty()&&!busy&&!sessionBlocked&&!conflict)void saveCurrent(true);},1000);}
  async function saveCurrent(automatic=false){
    const focus=document.activeElement, label=focus?.getAttribute('aria-label'), ident=focus?.id;const cursor=focus instanceof HTMLTextAreaElement||focus instanceof HTMLInputElement?[focus.selectionStart,focus.selectionEnd]:null;
    try{
    if(busy||autoSaving||sessionBlocked||conflict)return;
    apply();busy=!automatic;autoSaving=automatic;controls();if(automatic&&cursor){const t=ident?$(ident):label?document.querySelector('[aria-label="'+CSS.escape(label)+'"]'):null;if(t){t.focus({preventScroll:true});try{t.setSelectionRange(cursor[0],cursor[1]);}catch{}}}status(production?'Saving draft…':'Saving locally…');let saved=0;
    try {
      for(const [p,s] of sheets)if(s.css!==s.saved){const sent=s.css;s.revision=await putFile(p,true,sent,s.revision);s.saved=sent;saved++;}
      if(parsed.html!==original){const sent=parsed.html;revision=await putFile(path,false,sent,revision);original=sent;saved++;}
      if(recovery&&!dirty()){await recovery.clear();if(oldRecovery){await oldRecovery.remove();oldRecovery=null;}}
      status(dirty()?'New edits pending.':production?'Draft saved. The live site was not changed.':savedWord);if(mode==='saved')preview();if(automatic&&dirty())setTimeout(scheduleAuto,0);
    }catch(e){if(saved)e.message+=` ${saved} ${saved===1?'file was':'files were'} already saved.`;throw e;}
    finally{busy=false;autoSaving=false;controls();}
    }catch(e){showError(e);}finally{if(automatic&&cursor&&(!document.activeElement||document.activeElement===document.body||document.activeElement===focus)){const target=ident?$(ident):label?document.querySelector('[aria-label="'+CSS.escape(label)+'"]'):null;if(target&&target.isConnected){target.focus({preventScroll:true});try{target.setSelectionRange(cursor[0],cursor[1]);}catch{}}}}
  }
  $('save').onclick=()=>saveCurrent(false);
  window.addEventListener('pagehide',checkpoint);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&production&&dirty()&&!busy&&!conflict&&!sessionBlocked)void saveCurrent(true);});
  window.addEventListener('nn-insert-instrument',guard(e=>{const i=e.detail;if(!parsed||!i||!/^[a-z0-9-]{1,55}$/.test(i.id))return;apply();const at=C.bodyEnd(parsed);const href='https://nanonetes.com/platform/embed/'+i.id;const markup='\n<section aria-label="'+C.attr(i.name)+'"><iframe title="'+C.attr(i.name)+'" loading="lazy" src="'+href+'" referrerpolicy="no-referrer" style="width:100%;height:16rem;border:0"></iframe><p><a href="https://nanonetes.com/instruments/run/#'+i.id+'" target="_blank" rel="noopener noreferrer">Open '+C.esc(i.name)+'</a></p></section>\n';commit(C.edits(parsed.html,[[at,at,markup]]));}));
  const review=$('conflict-dialog');
  $('review-conflict').onclick=guard(async()=>{
    if(!conflict || busy || sessionBlocked)return;
    apply();busy=true;controls();
    try {
      const {p,css}=conflict, latest=await readFile(p,css);
      const mine=css?sheets.get(p).css:parsed.html;
      compared={p,css,mine,latest};
      $('conflict-file').textContent=p; $('conflict-server').value=latest[css?'css':'html']; $('conflict-mine').value=mine;
      review.showModal();
    }finally{busy=false;controls();}
  });
  function resolveConflict(keepMine) {
    if(!compared)return;
    const {p,css,latest}=compared, base=latest[css?'css':'html'];
    const text=keepMine?$('conflict-mine').value:base;
    if(!keepMine && text!==$('conflict-mine').value && !confirm('Replace your version of '+p+' with the saved file? Other files will not change.'))return;
    if(css){const s=sheets.get(p);s.revision=latest.revision;s.saved=base;s.css=text;}
    else {const doc=C.page(text);original=base;revision=latest.revision;parsed=doc;}
    conflict=null;compared=null;previous=[];next=[];review.close();draw();
    status(dirty()?'Conflict resolved in this tab. Save to write your changes.':'Using the saved version. Nothing was overwritten.');
  }
  function closeReview(){if(!compared || $('conflict-mine').value===compared.mine || confirm('Discard the merge edits made in this dialog? Your original unsaved version will remain.')){compared=null;review.close();}}
  review.oncancel=e=>{e.preventDefault();closeReview();};
  $('conflict-cancel').onclick=closeReview; $('conflict-keep').onclick=guard(()=>resolveConflict(true)); $('conflict-use').onclick=guard(()=>resolveConflict(false));
  $('reload').onclick=guard(async()=>{if((!dirty()&&!conflict)||confirm('Discard unsaved changes in this tab and reopen the saved files?'))await load();});
  window.addEventListener('beforeunload',e=>{if(dirty()){e.preventDefault();e.returnValue='';}});
  window.addEventListener('message',guard(e=>{
    if(busy || e.source!==frame.contentWindow||e.origin!=='null'||e.data?.studioClient!==key)return;
    if(e.data.type==='pick'&&mode==='inspect'&&Number.isInteger(e.data.detail)&&parsed.elements[e.data.detail]){apply();selected=e.data.detail;$('element').value=String(selected);switchTab('elements');elementEditor();frame.contentWindow.postMessage({studioClient:key,type:'mark',index:selected},'*');}
    if(e.data.type==='scroll'&&Number.isFinite(e.data.detail))scroll=Math.max(0,e.data.detail);
    if(e.data.type==='notice')$('canvas-note').textContent=String(e.data.detail).slice(0,160);
    if(e.data.type==='page-link'){const dest=new URL(String(e.data.detail),location.origin);linked=project.pages.find(p=>new URL(fileURL(p.path)).pathname===dest.pathname);$('linked-page').hidden=!linked;if(linked)$('canvas-note').textContent=linked.title;}
  }));$('linked-page').onclick=()=>{if(linked)navigate(id,linked.path);};
  const picker=$('picker');$('catalogue-open').onclick=guard(()=>{apply();picker.showModal();S.canonLibrary.show($('lib-host'),$('lib-search').value);$('lib-search').focus();});
  $('lib-search').oninput=()=>S.canonLibrary.search($('lib-search').value);$('close-picker').onclick=()=>picker.close();picker.onclose=()=>S.canonLibrary.hide();
  S.selectedCanon=getInstance;S.findSection=()=>null;
  S.insertCanon=data=>{const placement=crypto.randomUUID();commit(C.place(parsed,data,placement,$('position').value,active()));selected=parsed.elements.findIndex(n=>C.value(n,'data-client-placement')===placement);picker.close();switchTab('elements');draw();return placement;};
  S.updateCanon=data=>{const n=active();if(!n||!C.isCanon(n))return false;commit(C.place(parsed,data,C.value(n,'data-client-placement'),'replace',n));return true;};
  window.setupClientRelease({id, siteName:()=>project.name, dirty:()=>dirty()||!!conflict, onAuth:showError, onStatus:status});
  guard(load)();
})();
