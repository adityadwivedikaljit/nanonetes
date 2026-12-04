// Marketing-only viewer. The anatomical geometry is exported from the native atlas.
const surface=document.querySelector('[data-surface]');
if(surface) void mount(surface);

async function mount(figure){
  const canvas=figure.querySelector('canvas'), still=figure.querySelector('img'), status=figure.querySelector('[data-surface-status]');
  const turn=figure.querySelector('[data-turn]'), modes=[...figure.querySelectorAll('[data-angle]')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'), views={lateral:[Math.PI/2,.05],front:[Math.PI,0],top:[0,Math.PI/2]};
  const names={lateral:['Lateral view','Left side of the cortical surface.'],front:['Anterior view','Both hemispheres from the front.'],top:['Superior view','Both hemispheres from above.']};
  let gl, draw, active=true, orbit=false, frame=0, last=0, pointers=null, target=views.lateral.slice(), pose=target.slice(), intro=0, mode='lateral';
  const request=()=>{if(draw&&active&&!document.hidden&&!frame)frame=requestAnimationFrame(tick);};
  const stop=()=>{orbit=false;intro=0;turn.setAttribute('aria-pressed','false');turn.textContent='Rotate';};
  function select(key){
    mode=key; for(const m of modes)m.setAttribute('aria-pressed',String(m.dataset.angle===key));
    if(!draw){const file={front:'anterior',top:'superior',lateral:'lateral'}[key];if(file){still.src='/platform/plates/'+file+'.png';still.alt=names[key][1];}}
    status.textContent=names[key]?.[0]||'Free rotation';
  }
  function assign(key){stop();target=views[key].slice();select(key);if(reduced.matches)pose=target.slice();request();}
  function move(x,y){
    stop();target=[target[0]+x,Math.max(-1.58,Math.min(1.58,target[1]+y))];
    if(mode!=='free')select('free');if(reduced.matches)pose=target.slice();request();
  }
  function tick(now){
    frame=0;if(!draw||!active||document.hidden)return;
    const dt=Math.min(30,now-(last||now));last=now;
    if(orbit)target[0]+=dt*.00043;
    if(intro){const remain=Math.max(0,intro-dt);target[0]=views.lateral[0]-.56*(remain/2100)**2;intro=remain;}
    const ease=reduced.matches?1:1-Math.exp(-Math.max(12,dt)/64);
    pose=pose.map((v,i)=>v+(target[i]-v)*ease);draw(pose);
    if(orbit||intro||Math.abs(target[0]-pose[0])+Math.abs(target[1]-pose[1])>.001)request();else last=0;
  }
  for(const m of modes)m.addEventListener('click',()=>assign(m.dataset.angle));
  figure.querySelector('.surface-views').hidden=false;
  turn.addEventListener('click',()=>{if(orbit){stop();return;}intro=0;orbit=true;turn.setAttribute('aria-pressed','true');turn.textContent='Pause rotation';select('free');request();});
  canvas.addEventListener('pointerdown',e=>{if(!draw||!e.isPrimary||e.button!==0)return;stop();pointers=[e.pointerId,e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener('pointermove',e=>{if(!pointers||pointers[0]!==e.pointerId)return;move((e.clientX-pointers[1])*.009,(e.clientY-pointers[2])*.009);pointers=[e.pointerId,e.clientX,e.clientY];});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{pointers=null;});
  canvas.addEventListener('keydown',e=>{
    const delta={ArrowLeft:[-.23,0],ArrowRight:[.23,0],ArrowUp:[0,.18],ArrowDown:[0,-.18]}[e.key];
    if(delta){e.preventDefault();move(...delta);}else if(e.key==='Home'){e.preventDefault();assign('lateral');}
  });
  reduced.addEventListener('change',()=>{stop();pose=target.slice();request();});
  document.addEventListener('visibilitychange',()=>{last=0;if(!document.hidden)request();});
  new IntersectionObserver(([entry])=>{active=entry.isIntersecting;last=0;if(active)request();},{threshold:.02}).observe(figure);
  const fallback=()=>{draw=null;stop();canvas.hidden=true;still.hidden=false;turn.hidden=true;figure.querySelector('[data-drag-help]').hidden=true;select(names[mode]?mode:'lateral');};
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback();});
  try{
    gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:false});
    if(!gl||!('DecompressionStream' in window)){fallback();return;}
    const r=await fetch('/platform/plates/surface.bin',{signal:AbortSignal.timeout(8000)});
    if(!r.ok||!r.body)throw Error('Surface not available');
    const mesh=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    if(gl.isContextLost())return;
    draw=renderer(gl,canvas,mesh);
    if(!reduced.matches&&mode==='lateral'){target=[views.lateral[0]-.56,views.lateral[1]];pose=target.slice();intro=2100;}
    canvas.hidden=false;turn.hidden=false;figure.querySelector('[data-drag-help]').hidden=false;
    draw(pose);still.hidden=true;
    new ResizeObserver(request).observe(canvas);request();
  }catch{fallback();}
}

function renderer(gl,canvas,mesh){
  if(mesh.byteLength<12||String.fromCharCode(...new Uint8Array(mesh,0,4))!=='NNS1')throw Error('Invalid surface header');
  const header=new DataView(mesh), n=header.getUint32(4,true), count=header.getUint32(8,true), off=12+n*12;
  if(!n||n>65535||!count||count%3||off+count*2!==mesh.byteLength)throw Error('Invalid surface length');
  const vs=`attribute vec3 p; attribute vec3 n; uniform mat3 orbit; uniform vec2 scale; varying vec3 normal; varying vec3 pos;
    void main(){pos=orbit*p; normal=orbit*n;gl_Position=vec4(pos.xy*scale,-pos.z*.3,1.0);}`;
  const fs=`precision mediump float; varying vec3 normal; varying vec3 pos;
    void main(){vec3 n=normalize(normal); if(!gl_FrontFacing)n=-n;
      float key=max(0.0,dot(n,normalize(vec3(-.65,.85,.9))));
      float fill=max(0.0,dot(n,normalize(vec3(.8,-.4,.25))));
      float rim=pow(1.0-abs(n.z),2.3);
      float contour=smoothstep(-.78,.65,pos.y);
      float light=.17+.57*key+.16*fill+.16*rim+.09*contour;
      gl_FragColor=vec4(clamp(light*vec3(.90,.95,1.03),0.0,1.0),1.0);}`;
  function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('Surface shader unavailable');return s;}
  const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Surface renderer unavailable');
  gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Int16Array(mesh,12,n*6),gl.STATIC_DRAW);
  for(const [name,offset] of [['p',0],['n',6]]){const id=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,3,gl.SHORT,true,12,offset);}
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(mesh,off,count),gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
  const matrix=gl.getUniformLocation(program,'orbit'), scale=gl.getUniformLocation(program,'scale');
  const rotation=new Float32Array(9);
  return ([yaw,pitch])=>{
    const dpr=Math.min(1.6,devicePixelRatio||1),w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr);
    if(!w||!h)return;
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}
    const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(pitch),b=Math.sin(pitch);
    rotation.set([c,b*s,-a*s,0,a,b,s,-b*c,a*c]);
    gl.uniformMatrix3fv(matrix,false,rotation);gl.uniform2f(scale,Math.min(1,.98*h/w),Math.min(1,.98*w/h));
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
  };
}
