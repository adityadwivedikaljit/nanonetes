// The same document runs in the shelf, the canvas and the published page.
// Callers embed it in an iframe with sandbox="allow-scripts", never allow-same-origin.
export interface CanonDocumentInput {
  name: string;
  html: string;
  css: string;
  js: string;
  tokens?: Record<string, string>;
  allowLinkedMedia?: boolean;
}

const escapeText = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const scriptLiteral = (value: unknown) => JSON.stringify(value).replaceAll("<", "\\u003c").replaceAll("\u2028", "\\u2028").replaceAll("\u2029", "\\u2029");
const sizeMessage = "webnetes:canon-height";

/** Plain JS included once in a host page, not part of a component's editable code. */
export const canonFrameSizingScript = `addEventListener('message',function(e){
  var d=e.data;if(!d||d.type!=='${sizeMessage}'||!Number.isFinite(d.height)||e.origin!=='null')return;
  for(var f of document.querySelectorAll('iframe[data-canon-frame]')){
    if(f.contentWindow!==e.source)continue;
    var h=Math.min(8192,Math.max(24,Math.ceil(d.height)))+'px';
    if(f.style.height!==h)f.style.height=h;
    break;
  }
});`;

export function canonDocument(instance: CanonDocumentInput): string {
  // External passive media can be used if explicitly present in the authored content.
  // Scripts, fetch, embedded browsing contexts, posts, workers and plugins get no network.
  const policy = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data: blob: https: http:; media-src 'self' data: blob: https: http:; font-src 'self' data: https: http:; connect-src 'none'; object-src 'none'; frame-src 'none'; worker-src 'none'; form-action 'none'; base-uri 'none'";
  const boot = `var mount=document.getElementById('mount');
  var media="data: blob:";
  try{var base=new URL(document.baseURI);if(base.protocol==='http:'||base.protocol==='https:')media+=' '+base.origin+'/studio/canon-data/assets/';}catch{}
  ${instance.allowLinkedMedia === true ? "media+=' https:';" : ""}
  var gate=document.createElement('meta');gate.httpEquiv='Content-Security-Policy';gate.content='img-src '+media+'; media-src '+media+'; font-src '+media;document.head.append(gate);
  var data=${scriptLiteral({ html: instance.html, css: instance.css, js: instance.js, tokens: instance.tokens ?? {} })};
  var style=document.createElement('style');style.textContent=data.css;document.head.append(style);
  mount.innerHTML=data.html;
  if(Object.keys(data.tokens).length){
    var overrides=document.createElement('style');document.head.append(overrides);
    var sheet=overrides.sheet;sheet.insertRule(':root,#mount,#mount *,#mount *::before,#mount *::after{}');
    for(var [key,value] of Object.entries(data.tokens))if(key.startsWith('--c-')&&typeof value==='string')sheet.cssRules[0].style.setProperty(key,value,'important');
  }
  var last=-1,queued=false;
  function measure(){queued=false;var h=Math.ceil(mount.getBoundingClientRect().height);if(h!==last){last=h;parent.postMessage({type:'${sizeMessage}',height:h},'*')}}
  function queue(){if(!queued){queued=true;requestAnimationFrame(measure)}}
  new ResizeObserver(queue).observe(mount);addEventListener('load',queue);queue();
  var behavior=document.createElement('script');behavior.textContent='(function(){\\n'+data.js+'\\n;if(typeof mountComponent==="function"){var stop=mountComponent(document.getElementById("mount"));if(typeof stop==="function")addEventListener("pagehide",stop,{once:true})}\\n})();';document.body.append(behavior);`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeText(instance.name)}</title><style>:root{color-scheme:light dark}body{margin:0}#mount{display:flow-root;min-inline-size:0}</style></head><body><main id="mount"></main><script>(function(){${boot}})();</script></body></html>`;
}
