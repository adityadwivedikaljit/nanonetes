// Export a portable, compressed WebGL mesh from the atlas LOD; no runtime decoder needed.
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {MeshoptDecoder} from '../public/assets/brain/vendor/three/addons/libs/meshopt_decoder.module.js';
await MeshoptDecoder.ready;
const root=new URL('../public/',import.meta.url), glb=readFileSync(new URL('assets/brain/models/brain-lod.glb',root));
const n=glb.readUInt32LE(12),doc=JSON.parse(glb.subarray(20,20+n)),bin=glb.subarray(n+28);
function open(id){
  const a=doc.accessors[id],e=doc.bufferViews[a.bufferView].extensions.EXT_meshopt_compression;
  const data=new Uint8Array(e.count*e.byteStride);
  MeshoptDecoder.decodeGltfBuffer(data,e.count,e.byteStride,bin.subarray(e.byteOffset,e.byteOffset+e.byteLength),e.mode,e.filter);
  const view=new DataView(data.buffer),get=a.componentType===5122?'getInt16':'getUint16';
  return (i,k=0)=>view[get]((a.byteOffset||0)+i*e.byteStride+2*k,true);
}
const points=[],triangles=[];
for(const node of doc.nodes.filter(n=>n.name==='Cortex_L'||n.name==='Cortex_R')){
  const mesh=doc.meshes[node.mesh].primitives[0], pos=open(mesh.attributes.POSITION), ix=open(mesh.indices), base=points.length;
  for(let i=0;i<doc.accessors[mesh.attributes.POSITION].count;i++)points.push([0,1,2].map(k=>pos(i,k)/32767*node.scale[k]+node.translation[k]));
  const seen=new Set();
  for(let i=0;i<doc.accessors[mesh.indices].count;i+=3){const f=[ix(i),ix(i+1),ix(i+2)];if(new Set(f).size!==3)continue;const key=f.slice().sort((a,b)=>a-b).join(',');if(seen.has(key))continue;seen.add(key);triangles.push(...f.map(i=>i+base));}
}
const extent=[0,1,2].map(k=>points.reduce(([lo,hi],p)=>[Math.min(lo,p[k]),Math.max(hi,p[k])],[Infinity,-Infinity]));
const mid=extent.map(([lo,hi])=>(lo+hi)/2),radius=Math.max(...points.map(p=>Math.hypot(...p.map((v,k)=>v-mid[k]))));
const normals=points.map(()=>[0,0,0]);
for(let i=0;i<triangles.length;i+=3){const ids=triangles.slice(i,i+3),[a,b,c]=ids.map(j=>points[j]);const u=b.map((v,k)=>v-a[k]),v=c.map((v,k)=>v-a[k]);const f=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];for(const j of ids)for(let k=0;k<3;k++)normals[j][k]+=f[k];}
if(points.length>65535||!Number.isFinite(radius)||radius<=0)throw Error('Unexpected atlas geometry');
// NNS1, vertex count, index count, six signed normalized int16s per vertex, uint16 indices.
const out=Buffer.alloc(12+12*points.length+2*triangles.length);out.write('NNS1');out.writeUInt32LE(points.length,4);out.writeUInt32LE(triangles.length,8);
for(const [i,p] of points.entries()){
  const norm=normals[i],mag=Math.hypot(...norm)||1;
  for(let k=0;k<3;k++){out.writeInt16LE(Math.round((p[k]-mid[k])/radius*32767),12+12*i+2*k);out.writeInt16LE(Math.round(norm[k]/mag*32767),18+12*i+2*k);}
}
triangles.forEach((idx,i)=>out.writeUInt16LE(idx,12+12*points.length+2*i));
const compressed=gzipSync(out,{level:9});writeFileSync(new URL('platform/plates/surface.bin',root),compressed);
console.log(points.length+' vertices · '+triangles.length/3+' triangles · '+compressed.length+' compressed bytes');
