// Fixed trusted navigation shell. No source HTML, names or messages are inserted
// into the outer document as markup. Only a human click can open another page.
(async () => {
  'use strict';
  const get=id=>document.getElementById(id), frame=get('visitor'), notice=get('notice'), follow=get('follow');
  const controller=new AbortController();addEventListener('pagehide',()=>controller.abort(),{once:true});
  function status(text){notice.textContent=text;notice.parentElement.hidden=!text && follow.hidden;}
  try {
    const memberSpace=!!document.querySelector('meta[name="studio-scope"][content="member"]');
    const prefix=memberSpace?'/member/preview/':'/client-sites/';
    const route=location.pathname.startsWith(prefix)&&/^([a-z0-9][a-z0-9_-]{0,79})(?:\/(.*))?$/.exec(location.pathname.slice(prefix.length));
    if(!route || /%(?:2f|5c|25|00)/i.test(route[2]||''))throw Error('Invalid private preview address.');
    const id=route[1], request=window.StudioClientAPI.request;
    const directory=await request('/api/client-projects');const project=directory.projects?.find(p=>p.id===id);
    if(!project)throw Error('This site is not in the private directory.');
    const relative=decodeURIComponent(route[2]||'');
    const path=!relative?project.entry:relative.endsWith('/')?relative+'index.html':relative;
    if(!project.pages.some(p=>p.path===path))throw Error('This page is not in the private site.');
    const src=await request('/api/client-page?'+new URLSearchParams({id,page:path}));
    if(src.id!==id || src.path!==path || typeof src.html!=='string')throw Error('Private page source is unavailable.');
    const root=location.origin+prefix+id+'/', address=p=>root+p.split('/').map(encodeURIComponent).join('/');
    const key=crypto.randomUUID(), doc=window.ClientPreview.build(window.ClientSource.page(src.html),{pageURL:address(path),root,key,inspect:false,styles:new Map(),selected:-1,scrollY:0});
    const result=await window.PrivatePreview.prepare(doc,{project,path,signal:controller.signal});
    const caption=result.warnings.join(' ');
    addEventListener('message',e=>{
      if(e.origin!=='null' || e.source!==frame.contentWindow || e.data?.studioClient!==key)return;
      if(e.data.type==='notice'){follow.hidden=true;status(String(e.data.detail).slice(0,180));}
      if(e.data.type==='page-link'){
        const dest=project.pages.find(p=>new URL(address(p.path)).pathname===e.data.detail);
        if(!dest){follow.hidden=true;status('That page is not in this private site.');return;}
        follow.href=address(dest.path);follow.textContent='Open '+(dest.title||dest.path);follow.hidden=false;status('Private preview link:');
      }
    });
    document.title=(project.name||id)+' · Private preview';frame.srcdoc=result.html;status(caption);
  } catch(error){if(controller.signal.aborted)return;follow.hidden=true;status(error.message || 'Private preview is unavailable.');}
})();
