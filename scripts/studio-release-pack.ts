// Local assembly only. No network, credentials, shell, Wrangler or changes to source trees.
// deno run --allow-read=. --allow-write=.studio-release scripts/studio-release-pack.ts
// For another copy: grant read/write to the fresh destination and append --out <directory>.
import { createHash } from 'node:crypto';
import { basename, dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { citizenManifest, templatesHandler } from '../shared/webnetes/studio/handlers.ts';

const REPO = fileURLToPath(new URL('../', import.meta.url));
export const PRIVATE = '/__studio-private/client-library';
const CANON = '/studio/canon-data';
export const LOGIN = ['/studio/login.html', '/studio/login.css', '/studio/js/login.js', '/assets/brand/firebase-config.js'];
const ENTRY = ['/studio/projects.html', '/studio/client-edit.html', '/studio/private-visitor.html'];
const REQUIRED = ['/studio/js/engine.js', '/studio/js/session.js', '/studio/js/client-api.js', '/studio/js/client-release.js', '/studio/js/private-preview.js', '/studio/js/private-visitor.js'];
const CONFIG = 'workers/studio/wrangler.jsonc';
const FILE_LIMIT = 25 * 1024 ** 2, COUNT_LIMIT = 20_000, URL_LIMIT = 16 * 1024;
const sha = (bytes: Uint8Array | string) => createHash('sha256').update(bytes).digest('hex');
const encode = (obj: unknown) => new TextEncoder().encode(JSON.stringify(obj) + '\n');
const decode = (bytes: Uint8Array) => new TextDecoder('utf-8', { fatal: true }).decode(bytes);
const byteSort = (a: string, b: string) => a < b ? -1 : a > b ? 1 : 0;
function check(test: unknown, message: string): asserts test { if (!test) throw new Error(message); }
const dictionary = <T>(): Record<string,T> => Object.create(null);
function obj(v: unknown): Record<string,unknown> { check(v && typeof v === 'object' && !Array.isArray(v), 'Expected object'); return v as Record<string,unknown>; }
function arr(v: unknown): unknown[] { check(Array.isArray(v), 'Expected array'); return v; }
function str(v: unknown): string { check(typeof v === 'string' && v.length, 'Expected nonempty string'); return v; }
function list(v: unknown): string[] { return arr(v).map(str); }
const parse = (b: Uint8Array) => obj(JSON.parse(decode(b)));
const HEX = /^[a-f0-9]{64}$/;
const SLUG = /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/;
const DNS = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const FILE = /\.(?:html?|css|m?js|jpe?g|png|webp|gif|avif|svg|ico|mp4|webm|mp3|wav|woff2?|ttf|otf|pdf|webmanifest|vtt)$/i;
const BLOCK = /(?:^|\/)(?:instagram)(?:\/|$)/i;
const EXCLUDED = /(?:^|[\/._-])(?:overrides?|research|tests?|testing|fixtures?|screenshots?|node_modules|secrets?|credentials?|client-edits|verification|_work|private[-_]key|service[-_]account)(?:[\/._-]|$)/i;
function safe(rel: string): string {
  const segment = BLOCK.test(rel) ? /^[A-Za-z0-9_][A-Za-z0-9._ -]*$/ : /^[A-Za-z0-9][A-Za-z0-9._ -]*$/;
  check(rel.split('/').every(s => segment.test(s) && !s.endsWith('.') && !s.endsWith(' ')) && !EXCLUDED.test(rel), `Disallowed release path: ${rel}`);
  return rel;
}
function guard(root: string, rel: string): string {
  // lstat each component; neither an intermediate link nor a hard-linked external file is input.
  const parts = rel.split('/'); check(parts.every(s => s && s !== '.' && s !== '..' && !/[\\\x00]/.test(s)), `Invalid input path: ${rel}`);
  let path = root;
  for (const [i,s] of parts.entries()) {
    path = join(path,s); const st = Deno.lstatSync(path);
    check(!st.isSymlink && (i === parts.length-1 ? st.isFile && st.nlink === 1 : st.isDirectory), `Not an ordinary local file: ${rel}`);
  }
  return path;
}
function read(root: string, rel: string): Uint8Array {
  const f = guard(root,rel); check(Deno.statSync(f).size <= FILE_LIMIT, `File exceeds 25 MiB: ${rel}`); return Deno.readFileSync(f);
}
function optional(root: string, rel: string) { try { return read(root,rel); } catch (e) { if (e instanceof Deno.errors.NotFound) return null; throw e; } }
function jsonc(text: string) {
  // Remove comments and trailing commas only outside JSON strings, including strings containing URLs.
  const string = '"(?:\\\\.|[^"\\\\])*"';
  text = text.replace(new RegExp(`${string}|//[^\\n]*|/\\*[\\s\\S]*?\\*/`, 'g'), s => s.startsWith('/') ? ' ' : s);
  return obj(JSON.parse(text.replace(new RegExp(`${string}|,(?=\\s*[}\\]])`, 'g'), s => s === ',' ? '' : s)));
}
export function checkConfig(root: string, raw: string) {
  const c = jsonc(raw), dir = join(root,'workers/studio');
  check(resolve(dir,str(c.main)) === join(dir,'worker.ts') && !c.pages_build_output_dir, 'Release must use the separate Studio Worker');
  function assets(v: unknown) {
    const a = obj(v);
    check(a.run_worker_first === true && a.binding === 'ASSETS' && a.html_handling === 'none' && a.not_found_handling === 'none', 'ASSETS must be worker-first for every path, with no HTML or 404 fallback');
    check(resolve(dir,str(a.directory)) === join(root,'.studio-release/assets'), 'Only the private Studio staging assets directory is allowed');
  }
  assets(c.assets);
  for (const env of Object.values(obj(c.env ?? {}))) { const e=obj(env); if ('assets' in e) assets(e.assets); check(!e.main || resolve(dir,str(e.main)) === join(dir,'worker.ts'), 'Alternate Worker entry not allowed'); }
}
export interface FileMeta { path: string; bytes: number; sha256: string }
interface Asset extends FileMeta { access: 'admin'|'internal'|'login' }
class Stage {
  readonly files = new Map<string, Asset>();
  constructor(readonly root: string, readonly out: string) {}
  put(path: string, bytes: Uint8Array, hash?: string) {
    check(path.startsWith('/') && !path.startsWith('//'), 'Expected absolute object key');
    // The only reserved/underscore prefix admitted is our own literal internal namespace.
    safe(path.startsWith(PRIVATE+'/') ? path.slice(PRIVATE.length+1) : path.slice(1));
    check(!BLOCK.test(path) && !this.files.has(path), `Blocked or duplicate key: ${path}`);
    check(bytes.length > 0 && bytes.length <= FILE_LIMIT && this.files.size < COUNT_LIMIT, `Static Assets capacity exceeded or empty file: ${path}`);
    const access = path.startsWith(PRIVATE+'/') ? 'internal' : LOGIN.includes(path) ? 'login' : 'admin';
    const item: Asset = { path, bytes: bytes.length, sha256: sha(bytes), access };
    if(hash !== undefined) check(item.sha256 === hash, `Checksum mismatch: ${path}`);
    // Budget the entire encoded HTTPS URL, including a maximum-size DNS hostname, not filesystem characters.
    check(wireBytes(path) <= URL_LIMIT, `Request URL too long: ${path}`);
    const file = join(this.out,'assets',path.slice(1)); Deno.mkdirSync(dirname(file), {recursive:true,mode:0o700});
    Deno.writeFileSync(file,bytes,{createNew:true,mode:0o400}); this.files.set(path,item); return item;
  }
  public(path: string, hash?:string) { const b=read(this.root,'public'+path); this.put(path,b,hash); return b; }
}
const wireBytes = (key:string) => new TextEncoder().encode('https://'+'x'.repeat(253)+key.split('/').map(encodeURIComponent).join('/')).length;

// HTML tags and CSS references only. Do not interpret imported JS, execute pages, or follow external hosts.
function resourceRefs(text:string, ext:string):string[] {
  const refs:string[]=[];
  const css=(s:string)=>{for(const m of s.matchAll(/(?:url\(\s*|@import\s+)(?:"([^"]*)"|'([^']*)'|([^\s'";)]+))/gi)) refs.push(m[1]??m[2]??m[3]!);};
  if(ext==='.css'){css(text);return refs;}
  if(ext==='.js'||ext==='.mjs') {
    // The bundled parse5 runtime retains its entry source in a leading license comment.
    for(const m of text.replace(/\/\*[\s\S]*?\*\//g,'').matchAll(/(?:\b(?:import|export)\s+(?:[^;\n]*?\sfrom\s+)?|\bimport\(\s*)["']([^"']+)["']/g)) refs.push(m[1]!);
    return refs;
  }
  for(const m of text.matchAll(/<!--[\s\S]*?-->|<(script|style)\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/\1\s*>|<([\w:-]+)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi)) {
    if(m[0].startsWith('<!--')) continue;
    const tag=(m[1]??m[4]!).toLowerCase(), at=dictionary<string>();
    for(const a of (m[2]??m[5]??'').matchAll(/\s+([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) at[a[1]!.toLowerCase()]=(a[2]??a[3]??a[4]!).replaceAll('&amp;','&');
    if(tag==='style') css(m[3]??''); if(at.style) css(at.style);
    for(const k of ['src','data-src','poster','data-poster',...(tag==='object'?['data']:[]),...(tag==='link'&&!/(?:^|\s)(?:canonical|alternate|preconnect|dns-prefetch)(?:\s|$)/i.test(at.rel??'')?['href']:[])]) if(at[k]) refs.push(at[k]);
    for(const k of ['srcset','data-srcset']) if(at[k]&&!at[k].startsWith('data:')) for(const src of at[k].split(',')) refs.push(src.trim().split(/\s+/)[0]!);
  }
  return refs;
}
function localRef(ref:string, from:string):string|null {
  ref=ref.trim(); if(!ref || ref.startsWith('#') || ref.startsWith('//') || /^[a-z][\w+.-]*:/i.test(ref)) return null;
  const base='https://studio.invalid', u=new URL(ref,base+from); check(u.origin===base, `Invalid local reference in ${from}`);
  return decodeURIComponent(u.pathname);
}
function frontend(s:Stage) {
  const queue=new Set([...ENTRY,...REQUIRED,...LOGIN]);
  for(const path of queue) {
    check(/^\/studio\/(?:js\/)?[a-z0-9-]+\.(?:js|html|css|json)$/.test(path)||LOGIN.includes(path), `Non-Studio frontend dependency: ${path}`);
    const bytes=s.public(path), ext=extname(path);
    if(['.html','.css','.js'].includes(ext)) for(const ref of resourceRefs(decode(bytes),ext)) {
      const url=localRef(ref,path); if(url) queue.add(url);
    }
  }
  for(const [file,current] of [['citizens',citizenManifest()],['templates',templatesHandler()]] as const) {
    const bytes=s.public('/assets/studio/'+file+'.json'); check(decode(bytes)===JSON.stringify(current),`Stale native boot asset: ${file}`);
  }
}
function catalogue(s:Stage) {
  const indexBytes=s.public(CANON+'/index.json'), index=parse(indexBytes), proof=parse(read(s.root,'canon-snapshot/browser-verification.json'));
  const report=parse(read(s.root,'canon-snapshot/build.json')), items=arr(index.items), ids=new Set<string>(), groups=new Map<string,Set<string>>(), assets=new Set<string>();
  check(index.version===1 && items.length && proof.indexSha256===sha(indexBytes) && proof.entries===items.length && proof.passes===items.length && arr(proof.failures).length===0,'Catalogue index is not the browser-verified revision');
  const categoryCounts=new Map<string,number>();
  for(const value of items) {
    const it=obj(value), id=str(it.id), pack=str(it.pack), cat=str(it.category); check(!ids.has(id)&&/^packs\/[0-9a-f]{64}\.json$/.test(pack),`Invalid or duplicate catalogue item: ${id}`);
    ids.add(id);categoryCounts.set(cat,(categoryCounts.get(cat)??0)+1);if(!groups.has(pack))groups.set(pack,new Set());groups.get(pack)!.add(id);
  }
  for(const row of arr(index.categories)){const c=obj(row);check(categoryCounts.get(str(c.name))===c.count,'Catalogue category count mismatch');categoryCounts.delete(str(c.name));}
  check(!categoryCounts.size,'Unlisted catalogue category');
  const missing=dictionary<number>();
  for(const [pack,members] of groups) {
    const entries=parse(s.public(CANON+'/'+pack,basename(pack,'.json')));check(Object.keys(entries).length===members.size,'Pack includes unindexed entries');
    for(const id of members){const e=obj(entries[id]);const declared=list(e.assets);for(const a of declared){check(/^assets\/[0-9a-f]{64}\.(?:png|jpe?g|webp|avif|gif|svg|ico|woff2?|ttf|otf|mp[34]|webm|wav|vtt)$/i.test(a),`Invalid content-addressed media: ${a}`);assets.add(a);}
      for(const field of ['html','css','js']) {check(typeof e[field]==='string',`Invalid component runtime: ${id}`);for(const m of (e[field] as string).matchAll(/\/studio\/canon-data\/(assets\/[a-f0-9]{64}\.[a-z0-9]+)/g))check(declared.includes(m[1]!),`Undeclared runtime asset: ${id}/${m[1]}`);}
      for(const issue of arr(e.missing)){const k=str(obj(issue).kind);missing[k]=(missing[k]??0)+1;}
    }
  }
  for(const a of assets)s.public(CANON+'/'+a,basename(a,extname(a)));
  const notices=parse(s.public(CANON+'/notices.json')), noticeAssets=Object.keys(obj(notices.assets));check(assets.size===noticeAssets.length&&noticeAssets.every(a=>assets.has(a)),'Catalogue attribution and asset set differ');
  const keys=[...s.files.values()].filter(x=>x.path.startsWith(CANON+'/')), actual={files:keys.length,bytes:keys.reduce((n,x)=>n+x.bytes,0),maxFileBytes:Math.max(...keys.map(x=>x.bytes))};
  check(report.items===ids.size&&report.packCount===groups.size&&report.assets===assets.size&&proof.verifiedAssetHashes===assets.size&&Object.entries(actual).every(([k,v])=>obj(report.public)[k]===v),'Actual catalogue differs from verified build footprint');
  return {indexSha256:sha(indexBytes),items:ids.size,packs:groups.size,assets:assets.size,...actual,upstreamLimitations:missing};
}

interface Route { slug:string; sub:string; demo:boolean }
function roster(s:Stage,file:string,field:string,router:string) {
  const roster=parse(read(s.root,file));check(roster.apex==='nanonetes.com','Unexpected apex');
  const routes=arr(roster[field]).map(v=>{const a=obj(v); return {slug:str(a.slug),sub:str(a.sub),demo:a.tier==='demo'};});
  const src=decode(read(s.root,router)), binding=src.match(/\bconst SITES\s*=\s*(\{[^;]*\});/);
  check(binding && /\bconst APEX\s*=\s*"nanonetes\.com";/.test(src),'Missing authoritative Worker routing map');
  const map=jsonc(binding[1]!);check(Object.keys(map).length===routes.length && new Set(routes.map(r=>r.slug)).size===routes.length && new Set(routes.map(r=>r.sub)).size===routes.length && routes.every(r=>DNS.test(r.sub)&&SLUG.test(r.slug)&&map[r.sub]===r.slug),'Roster and existing Worker routes disagree');
  return routes;
}
function putMapping(map:Record<string,string>,key:string,id:string){check(!Object.hasOwn(map,key),`Ambiguous public route: ${key}`);map[key]=id;}
function library(s:Stage) {
  const dir='.studio-local/client-library/', index=parse(read(s.root,dir+'index.json')), rows=arr(index.projects);
  const ledger=obj(JSON.parse(decode(read(s.root,dir+'source-files.json')))), receipt=parse(read(s.root,dir+'import-summary.json'));
  check(index.version===1 && rows.length && receipt.sourceFiles===Object.keys(ledger).length && !arr(receipt.missing).length,'Incomplete baseline import (missing references or fingerprints)');
  const practices=roster(s,'roster/sites.json','therapists','roster/site-map.js'), asides=roster(s,'aside/aside-subs.json','sites','aside-sites/public/_worker.js');
  check(asides.every(a=>!practices.some(p=>p.sub===a.sub)),'Ambiguous fleet host');
  const sites=new Set([...decode(read(s.root,'public/sitemap.xml')).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]!));
  const projects=[], used=new Set<string>(), ids=new Set<string>(), coverage=new Set<string>();
  const hosts=dictionary<string>(), paths=dictionary<string>(), unmappedPaths:string[]=[];
  let pageCount=0, admitted=0, excluded=0;
  for(const value of rows){
    const p=obj(value), id=str(p.id), kind=str(p.kind), clientId=str(p.clientId), source=str(p.source), variant=p.variant;
    check(['portfolio','practice','multipage'].includes(kind)&&clientId.startsWith(kind+'-')&&SLUG.test(clientId)&&!ids.has(id)&&typeof variant==='string'&&id===clientId+(variant?'-alternate':''),`Invalid project identity: ${id}`);
    ids.add(id);const slug=clientId.slice(kind.length+1);check(SLUG.test(slug),'Invalid client slug');
    const primary=kind==='practice'?'nanonetes/public/therapists/':kind==='portfolio'?'nanonetes/public/clients/':'lead-sites/';
    check(source===primary+slug || (kind==='portfolio'&&source==='nanonetes/aside-sites/public/'+slug),`Invalid source family: ${source}`);
    const pages=arr(p.pages).map(v=>{const page=obj(v),path=safe(str(page.path));check(/\.html?$/i.test(path),`Non-HTML page: ${path}`);return {path,title:str(page.title)};});
    const pageSet=new Set(pages.map(v=>v.path)), entry=str(p.entry);check(pageSet.size===pages.length&&pageSet.has(entry)&&entry==='index.html',`Invalid page manifest: ${id}`);
    const files=new Map<string,FileMeta>(), blocked=new Set<string>(), prefix=`${PRIVATE}/sites/${id}/`, refs=new Set(pageSet);
    // Admission = both reachable from this manifest's pages AND fingerprinted for this project.
    // Never walk sites/, the original workspace, client-edits/, or arbitrary ledger filenames.
    for(const rel of refs){
      safe(rel);check(FILE.test(rel),`Unsupported local asset ${id}/${rel}`);
      if(BLOCK.test(rel)){blocked.add(rel);} else {
        check(!/\.html?$/i.test(rel)||pageSet.has(rel),`HTML not admitted by index: ${id}/${rel}`);
      }
      const sourceKey=[source+'/'+rel,...(kind==='portfolio'?['nanonetes/aside/'+slug+'/'+rel]:[])].find(k=>Object.hasOwn(ledger,k));
      check(sourceKey&&typeof ledger[sourceKey]==='string'&&HEX.test(ledger[sourceKey] as string),`Missing admitted fingerprint: ${id}/${rel}`);
      used.add(sourceKey);if(BLOCK.test(rel))continue; // never even read internal-only media bytes
      const b=read(s.root,dir+'sites/'+id+'/'+rel), meta=s.put(prefix+rel,b,ledger[sourceKey] as string); files.set(rel,{path:rel,bytes:meta.bytes,sha256:meta.sha256});
      const ext=extname(rel).toLowerCase();if(['.html','.htm','.css','.js','.mjs'].includes(ext)) for(const ref of resourceRefs(decode(b),ext)) {
        const path=localRef(ref,'/'+rel); if(!path)continue;
        const dep=path.slice(1); check(FILE.test(dep),`Unexpected local dependency ${id}/${rel}: ${ref}`);refs.add(dep);
      }
    }
    check(refs.size===p.files,`Baseline files do not reconcile for ${id}: ${refs.size} of ${p.files}`);
    const assets=[...files.values()].sort((a,b)=>byteSort(a.path,b.path)), blockedMedia=[...blocked].sort(byteSort);
    const matches=(rel:string)=>{const b=optional(s.root,rel);return !!b&&sha(b)===files.get(entry)!.sha256;};
    let host:Route|undefined, mount:string|undefined;
    if(kind==='practice'){
      const r=practices.find(r=>r.slug===slug);check(r&&!r.demo,`Practice absent from non-demo roster: ${slug}`);
      if(!variant && matches('public/therapists/'+slug+'/'+entry)){host=r;mount='/therapists/'+slug+'/';}
    } else if(kind==='portfolio'){
      const r=asides.find(r=>r.slug===slug);
      if(r&&matches('aside-sites/public/'+slug+'/'+entry))host=r;
      const base='/clients/'+slug+'/';if(sites.has('https://nanonetes.com'+base)){
        if(matches('public'+base+entry))mount=base;else unmappedPaths.push(base);
      }
    }
    if(host)putMapping(hosts,host.sub+'.nanonetes.com',id);if(mount)putMapping(paths,mount,id);
    if(!variant)coverage.add(clientId);
    const publicBase=host?'https://'+host.sub+'.nanonetes.com/':mount?'https://nanonetes.com'+mount:null;
    projects.push({id,clientId,kind,name:str(p.name),title:str(p.title),variant,entry,pages,files:assets.length,assetPaths:assets.map(a=>a.path),assets,blockedMedia,publicBase});
    pageCount+=pages.length;admitted+=files.size;excluded+=blocked.size;
  }
  // A missing directory record is a hard failure, never a reason to silently drop that site.
  const expected=[...practices.filter(p=>!p.demo).map(p=>'practice-'+p.slug),...asides.map(p=>'portfolio-'+p.slug)];
  for(const u of sites){const m=u.match(/^https:\/\/nanonetes\.com\/clients\/([a-z0-9_-]+)\/$/);if(m)expected.push('portfolio-'+m[1]);}
  check(expected.every(c=>coverage.has(c)),'Missing in-scope roster/sitemap project');
  check(used.size===Object.keys(ledger).length&&admitted+excluded===receipt.copiedFiles,'Baseline project/file manifest does not reconcile with import receipt');
  const baselineVersion=sha(encode({version:1,projects,hosts,paths}));
  s.put(PRIVATE+'/index.json',encode({version:1,baselineVersion,projects}));s.put(PRIVATE+'/hosts.json',encode(hosts));s.put(PRIVATE+'/paths.json',encode(paths));
  return {projects:projects.length,pages:pageCount,files:admitted,sourceFiles:used.size,blockedMedia:excluded,projectsWithBlockedMedia:projects.filter(p=>p.blockedMedia.length).length,hosts:Object.keys(hosts).length,apexMounts:Object.keys(paths).length,withoutKnownPublicBase:projects.filter(p=>!p.publicBase).length,unmatchedApexMounts:[...new Set(unmappedPaths)].filter(p=>!Object.hasOwn(paths,p)).sort(byteSort)};
}

export function pack(root:string,out:string) {
  root=resolve(root);out=resolve(out);check(Deno.realPathSync(root)===root && Deno.realPathSync(dirname(out))===dirname(out),'Linked roots not permitted');
  const within=relative(root,out); check(out!==root&&(within.startsWith('../')||within==='.studio-release'||within.startsWith('.studio-local/releases/')), 'Use .studio-release or a fresh private destination outside the source tree');
  const config=read(root,CONFIG);checkConfig(root,decode(config));
  Deno.mkdirSync(out,{mode:0o700}); // exclusive claim; never reuse, erase or overwrite another build
  try {
    const s=new Stage(root,out);frontend(s);const canon=catalogue(s),clients=library(s);
    const files=[...s.files.values()].sort((a,b)=>byteSort(a.path,b.path));
    // Verify bytes actually written and enumerate the exact staged directory, not just the planned list.
    const seen=new Set<string>();function verify(rel:string){for(const e of Deno.readDirSync(join(out,'assets',rel))){const key=rel+'/'+e.name;check(!e.isSymlink,'Linked staged object');if(e.isDirectory)verify(key);else{const meta=s.files.get(key), b=read(out,'assets'+key);check(meta&&meta.bytes===b.length&&meta.sha256===sha(b),`Staged object mismatch: ${key}`);seen.add(key);}}} verify('');check(seen.size===files.length,'Missing staged object');
    const totals={files:files.length,bytes:files.reduce((n,f)=>n+f.bytes,0),maxFileBytes:Math.max(...files.map(f=>f.bytes)),maxEncodedUrlBytes:Math.max(...files.map(f=>wireBytes(f.path)))};
    const manifest={schema:1,workerConfigSha256:sha(config),routing:'worker-first',limits:{files:COUNT_LIMIT,fileBytes:FILE_LIMIT,urlBytes:URL_LIMIT},totals,catalogue:canon,library:clients,files};
    const bytes=encode(manifest), version=sha(bytes), manifestPath=join(out,'release-'+version+'.json');
    Deno.writeFileSync(manifestPath,bytes,{createNew:true,mode:0o400});
    return {version,manifest:manifestPath,assets:join(out,'assets'),...totals,catalogue:canon,library:clients};
  }catch(err){Deno.removeSync(out,{recursive:true});throw err;}
}
if(import.meta.main){const args=Deno.args;check(!args.length || args.length===2&&args[0]==='--out'&&args[1], 'Usage: studio-release-pack.ts [--out <fresh private directory>]');console.log(JSON.stringify(pack(REPO,args[1]??join(REPO,'.studio-release')),null,2));}
