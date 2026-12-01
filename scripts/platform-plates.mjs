// Orthographic plates from the atlas's own mesh. No remote renderer or clinical images.
import {readFileSync, mkdirSync, writeFileSync} from 'node:fs';
import {deflateSync} from 'node:zlib';
import {MeshoptDecoder} from '../public/assets/brain/vendor/three/addons/libs/meshopt_decoder.module.js';
await MeshoptDecoder.ready;
const root = new URL('../public/', import.meta.url), out = new URL('platform/plates/',root);
mkdirSync(out,{recursive:true});
const glb=readFileSync(new URL('assets/brain/models/brain.glb',root)), length=glb.readUInt32LE(12), doc=JSON.parse(glb.subarray(20,20+length)), bin=glb.subarray(28+length), views=new Map();
function accessor(id) {
  const a=doc.accessors[id], v=doc.bufferViews[a.bufferView], e=v.extensions.EXT_meshopt_compression;
  if(!views.has(v)){const bytes=new Uint8Array(v.byteLength); MeshoptDecoder.decodeGltfBuffer(bytes,e.count,e.byteStride,bin.subarray(e.byteOffset,e.byteOffset+e.byteLength),e.mode,e.filter);views.set(v,new DataView(bytes.buffer));}
  const d=views.get(v), size={5122:2,5123:2,5125:4}[a.componentType], get={5122:'getInt16',5123:'getUint16',5125:'getUint32'}[a.componentType];
  if(!size)throw Error('Unknown atlas accessor');return (i,k=0)=>d[get]((a.byteOffset||0)+i*(v.byteStride||size)+k*size,true)/(a.normalized?32767:1);
}
const verts=[],faces=[];
for(const nd of doc.nodes.filter(n=>['Cortex_L','Cortex_R'].includes(n.name))){const p=doc.meshes[nd.mesh].primitives[0],pos=accessor(p.attributes.POSITION),idx=accessor(p.indices),base=verts.length;
  for(let i=0;i<doc.accessors[p.attributes.POSITION].count;i++)verts.push([0,1,2].map(k=>pos(i,k)*nd.scale[k]+nd.translation[k]));
  for(let i=0;i<doc.accessors[p.indices].count;i+=3)faces.push([idx(i)+base,idx(i+1)+base,idx(i+2)+base]);
}
const W=720,H=560;
function png(pixels){const hdr=Buffer.alloc(13);hdr.writeUInt32BE(W);hdr.writeUInt32BE(H,4);hdr[8]=8;hdr[9]=4;
  function chunk(key,data){const body=Buffer.concat([Buffer.from(key),data]),b=Buffer.alloc(12+data.length);b.writeUInt32BE(data.length);body.copy(b,4);let crc=-1;for(const v of body){crc^=v;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}b.writeUInt32BE((~crc)>>>0,b.length-4);return b;}
  const rows=Buffer.alloc((1+W*2)*H);for(let y=0;y<H;y++)pixels.copy(rows,y*(W*2+1)+1,y*W*2,(y+1)*W*2);
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',hdr),chunk('IDAT',deflateSync(rows)),chunk('IEND',Buffer.alloc(0))]);}
for(const [name,axes] of Object.entries({lateral:[[0,0,1],[0,-1,0],[-1,0,0]],superior:[[1,0,0],[0,0,1],[0,1,0]],anterior:[[-1,0,0],[0,-1,0],[0,0,-1]]})){const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),pts=verts.map(p=>axes.map(a=>dot(p,a)));let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;
  for(const [x,y] of pts){xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);ymin=Math.min(ymin,y);ymax=Math.max(ymax,y);}const scale=Math.min((W-34)/(xmax-xmin),(H-30)/(ymax-ymin));for(const p of pts){p[0]=(p[0]-(xmin+xmax)/2)*scale+W/2;p[1]=(p[1]-(ymin+ymax)/2)*scale+H/2;}
  const zbuf=new Float32Array(W*H).fill(-Infinity),pixels=Buffer.alloc(W*H*2);
  for(const f of faces){const [a,b,c]=f.map(i=>pts[i]),dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],det=dx*ey-dy*ex;if(Math.abs(det)<.00001)continue;
    for(let y=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1])));y<=Math.min(H-1,Math.max(a[1],b[1],c[1]));y++)for(let x=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0])));x<=Math.min(W-1,Math.max(a[0],b[0],c[0]));x++){const u=((x-a[0])*ey-(y-a[1])*ex)/det,v=(dx*(y-a[1])-dy*(x-a[0]))/det;if(u<0||v<0||u+v>1)continue;const i=y*W+x,z=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]);if(z>zbuf[i])zbuf[i]=z;}}
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x,z=zbuf[i];if(!Number.isFinite(z))continue;const slope=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)?(a-b)*scale*.5:0,nx=slope(zbuf[i-1],zbuf[i+1]),ny=slope(zbuf[i-W],zbuf[i+W]);const light=Math.max(0,(-.38*nx-.64*ny+.66)/Math.hypot(nx,ny,1));let occlusion=0;for(const n of [-6,6,-6*W,6*W])if(zbuf[i+n]>z+.018)occlusion+=.08;pixels[2*i]=Math.round(48+183*Math.max(0,light-occlusion));pixels[2*i+1]=255;}
  writeFileSync(new URL(name+'.png',out),png(pixels));console.log(name,faces.length,'triangles');}
