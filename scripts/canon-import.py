#!/usr/bin/env python3
"""Build: python3 -I scripts/canon-import.py [--check]. No installs or network.

Read only numbered accepted canon/library trees. Copy triplets and provenance into deterministic
ZIPs before conversion. No extraction/evaluation of upstream source. Extra reads are restricted
to historical ledgers, local license records and individual referenced media. --check rebuilds
and byte-compares both output trees. Run canon-test.cjs separately for the browser mount gate.
Restore an original with unzip -p canon-snapshot/originals/NN.zip 'ID/component.ts' (likewise
component.html, component.css, ORIGIN.txt, meta.json). Filenames are stable, not display names.
"""
import argparse, collections, csv, hashlib, io, json, os, re, runpy, shutil, subprocess, sys, tempfile, zipfile
from pathlib import Path
HERE=Path(__file__).resolve().parent;REPO=HERE.parent;WS=REPO.parent
A=runpy.run_path(str(HERE/'canon-assets.py'));regular=A['regular'];sha=A['digest'];Resources=A['Resources'];Markup=A['Markup'];LIMIT=A['MAX_FILE']
SRC=WS/'canon/library';OUT=REPO/'public/studio/canon-data';PRIV=REPO/'canon-snapshot'
TRIPLET=('component.html','component.css','component.ts');FILES=(*TRIPLET,'meta.json','ORIGIN.txt');TARGET=512*1024
TIERS={'category-verified','agent-verified-parity','ledger-verified','minus-exclusions','fresh-parity-verified','full-minus-exclusions'}

def j(obj):return json.dumps(obj,ensure_ascii=False,separators=(',',':')).encode()
def dump(p,obj):p.write_bytes(j(obj)+b'\n')
def guard(path):
    if any(p.is_symlink() for p in (path,*path.parents)):raise RuntimeError('refusing symlink: '+str(path))
def folders(p):
    for q in sorted(p.iterdir()):
        if q.name.startswith('.'):continue
        guard(q)
        if q.is_dir():yield q

def discover():
    guard(SRC);cats=[p for p in sorted(SRC.iterdir()) if re.match(r'^\d\d ',p.name)]
    if [p.name[:2] for p in cats]!=[f'{i:02}' for i in range(1,13)]:raise RuntimeError('expected the twelve accepted numbered categories')
    found={}
    for cat in cats:
        for sub in folders(cat):
            for group in folders(sub):
                for p in folders(group):
                    if p.name in found or not re.fullmatch(r'[a-zA-Z0-9_-]+',p.name):raise ValueError('ambiguous or nonportable ID: '+str(p))
                    found[p.name]=p
    return found

def fingerprint(found):
    """Includes auxiliary files/screenshots for tamper detection, never exports them. Ignore private dot dirs."""
    h=hashlib.sha256();n=size=0
    for p in found.values():
        for root,dirs,files in os.walk(p,followlinks=False):
            dirs[:]=sorted(d for d in dirs if not d.startswith('.'))
            for d in dirs:guard(Path(root)/d)
            for name in sorted(f for f in files if not f.startswith('.')):
                q=Path(root)/name;b=regular(q);h.update(str(q.relative_to(SRC)).encode()+b'\0'+hashlib.sha256(b).digest());n+=1;size+=len(b)
    return {'files':n,'bytes':size,'sha256':h.hexdigest()}

def zip_put(z,k,b):
    i=zipfile.ZipInfo(k,(1980,1,1,0,0,0));i.compress_type=zipfile.ZIP_DEFLATED;i.create_system=3;i.external_attr=0o100644<<16;z.writestr(i,b,compresslevel=6)

def inventory(p):
    guard(p);ret={}
    if not p.exists():return ret
    for q in sorted(p.rglob('*')):
        guard(q)
        if not q.is_dir():
            if q.stat().st_nlink!=1:raise ValueError('refusing linked output '+str(q))
            ret[str(q.relative_to(p))]=hashlib.file_digest(q.open('rb'),'sha256').hexdigest()
    return ret

def check_caps(p):
    files=[f for f in p.rglob('*') if f.is_file()];maximum=max(f.stat().st_size for f in files);total=sum(f.stat().st_size for f in files)
    if maximum>LIMIT or total>400*1024*1024 or len(files)>8000:raise ValueError(f'snapshot exceeds budget: {maximum}, {total}, {len(files)}')
    return dict(files=len(files),bytes=total,maxFileBytes=maximum)

def reconcile(ids,stats):
    m=json.loads(regular(SRC.parent/'_library_manifest.json'));old={e['id'] for e in m['moved_to_library']};csv_ids={v['id'] for v in csv.DictReader(io.StringIO(regular(SRC/'INDEX.csv').decode()))}
    idmap=json.loads(regular(SRC.parent/'_idmap.json'));ids_set=set(ids)
    return {'policy':'Physical accepted numbered folders and recognized ORIGIN tier; historical ledgers are comparison only, not selection. Category acceptance is not new visual parity testing.',
            'historicalReadmeCount':int(re.search(r'\*\*([\d,]+) production-grade components',regular(SRC/'README.md').decode())[1].replace(',','')),'historicalReportCount':int(re.search(r'([\d,]+) components, each rebuilt',regular(SRC/'REPORT.md').decode())[1].replace(',','')),'historicalCatalogCount':int(re.search(rb'"counts":\{"components":(\d+)',regular(SRC/'catalog/data.js'))[1]),'agentStatsSumOfCategoryDone':sum(row['done'] for row in json.loads(regular(SRC.parent/'_reconstruct/agent_stats.json'))),
            'moveLedgerIds':len(old),'indexCsvIds':len(csv_ids),'ledgerOnly':sorted(old-ids_set),'csvOnly':sorted(csv_ids-ids_set),'physicalNotInMoveLedger':len(ids_set-old),'physicalNotInIndexCsv':len(ids_set-csv_ids),
            'additionalTiers':dict(collections.Counter(stats[i]['tier'] for i in sorted(ids_set-old))),
            'idmapPathDisagreements':[i for i,p in ids.items() if idmap.get(i)!=str(p.relative_to(SRC.parent))],
            'originNoId':sum(v['noOriginId'] for v in stats.values()),'originClassificationDisagreements':sum(v['staleClassification'] for v in stats.values()),
            'evidence':['canon/library/README.md','canon/library/REPORT.md','canon/library/PARITY_FLOOR.md','canon/library/INDEX.csv','canon/_library_manifest.json','canon/_idmap.json','canon/library/catalog/data.js','canon/_reconstruct/agent_stats.json','canon/tools_loader_promote.py','canon/tools_promote_icons.py']}

def license_info(p,meta,track):
    """Only a source declaration; do not turn the component license into a third-party media grant."""
    src=meta['source'];orig=meta.get('original_path') or '';m=re.match(r'^21st-dev/_sources/(\d+)/',orig)
    if m:
        q=WS/'21st-dev/_sources'/m[1]/'meta.json'
        if q.is_file():
            b=regular(q);track[str(q.relative_to(WS))]=sha(b);lic=json.loads(b).get('license');return {'declared':lic or 'not stated','record':str(q.relative_to(WS))}
    m=re.match(r'^open-ui-repos/_repos/([\w-]+)/',orig)
    if m:
        pr=WS/'open-ui-repos/_repos'/m[1];choices=[pr/'LICENSE',pr/'LICENSE.md',pr/'LICENSE.txt']
        if m[1]=='nvidia-elements':choices=[pr/'themes/package/NOTICE.md']
        for q in choices:
            if q.is_file():return {'record':str(q.relative_to(WS))}
    return {'declared':'not established by local metadata'}

def build(pub,priv):
    for p in [pub/'packs',pub/'assets',priv/'originals']:p.mkdir(parents=True)
    ids=discover();before=fingerprint(ids);print('Read-only input fingerprint:',before,flush=True)
    # Resolve an explicitly content-addressed CDN reference only when the entire hash matches
    # a known local non-screenshot media file. Never infer identity from a shared basename.
    mirror={};media_roots=[WS/'canon/_assets/heroes',WS/'open-ui-repos/_repos/opensourceui/public',*ids.values()]
    for folder in media_roots:
        for root,dirs,files in os.walk(folder,followlinks=False):
            dirs[:]=sorted(d for d in dirs if not d.startswith('.'))
            for name in sorted(files):
                q=Path(root)/name
                if name.startswith(('.', 'render','reference')) or q.suffix.lower().lstrip('.') not in A['TYPES'] or q.is_symlink() or q.stat().st_size>LIMIT:continue
                mirror.setdefault(sha(regular(q)),q)
    ledger={};tracked={};stats={};items=[];categories=[];notes=collections.Counter();issues=collections.Counter();rights={};source_records=[];runtime_bytes=[];needed_notices=set()
    def flushpack(pairs):
        if not pairs:return
        b=b'{'+b','.join(v for i,v in pairs)+b'}\n';rel='packs/'+sha(b)+'.json';(pub/rel).write_bytes(b)
        for i,v in pairs:i['pack']=rel
    proc=subprocess.Popen(['node',str(HERE/'canon-compile.cjs')],cwd=REPO,stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,encoding='utf8')
    try:
        for category in sorted(set(p.relative_to(SRC).parts[0] for p in ids.values())):
            members=[p for p in ids.values() if p.relative_to(SRC).parts[0]==category];categories.append({'name':category,'count':len(members)});archive=priv/'originals'/(category[:2]+'.zip');pairs=[];length=0
            with zipfile.ZipFile(archive,'w') as z:
                for p in members:
                    for name in FILES:
                        b=regular(p/name);zip_put(z,p.name+'/'+name,b);source_records.append((str((p/name).relative_to(SRC)),sha(b)))
            with zipfile.ZipFile(archive) as z:
                for p in members:
                    id=p.name;files={n:z.read(id+'/'+n).decode('utf-8') for n in FILES};meta=json.loads(files['meta.json']);origin=dict((k.strip(),v.strip()) for line in files['ORIGIN.txt'].splitlines() if ':' in line for k,v in [line.split(':',1)])
                    tier=origin.get('verification_tier');sub,group=p.relative_to(SRC).parts[1:3];name=meta.get('name') or origin.get('name') or id
                    if meta.get('id')!=id or origin.get('id',id)!=id or tier not in TIERS or not isinstance(name,str):raise ValueError('inconsistent component provenance '+id)
                    r=Resources(WS,p,pub,tracked,ledger,mirror)
                    html=Markup(r,files['component.html']).run();css=r.css(files['component.css']);s=r.js_source(files['component.ts']);proc.stdin.write(json.dumps({'id':id,'source':s})+'\n');proc.stdin.flush();reply=proc.stdout.readline()
                    if not reply:raise RuntimeError('compiler stopped at '+id)
                    compiled=json.loads(reply);license=license_info(p,meta,tracked);rights[id]=license
                    if 'record' in license and license['record'].endswith(('LICENSE','LICENSE.md','NOTICE.md','LICENSE.txt')):needed_notices.add(license['record'])
                    item={'id':id,'name':name,'category':category,'subcategory':sub,'group':group};items.append(item)
                    entry={'html':html,'css':css,'js':compiled['js'],'assets':sorted(r.assets),'missing':[{'kind':kind,'reference':ref} for kind,ref in sorted(r.issues)],'notes':sorted(r.notes.union(compiled['notes'])),'source':meta['source'],'tier':tier}
                    entry['license']=license;entry['linkedMedia']=sorted(r.linked)
                    if r.linked:item['linkedMediaCount']=len(r.linked)
                    external={ref for k,ref in r.issues if k in ('linked passive HTTPS media; unavailable offline','remote resource disabled') or k=='stylesheet import unavailable offline' and ref.startswith(('https://','http://','//'))}
                    unavailable={ref for k,ref in r.issues if not k.startswith('live API disabled') and ref not in external}
                    if external:item['externalAssetCount']=len(external)
                    if unavailable:item['unavailableAssetCount']=len(unavailable)
                    stats[id]={'tier':tier,'noOriginId':'id' not in origin,'staleClassification':origin.get('classification')!=str(p.parent.relative_to(SRC))}
                    notes.update(entry['notes']);issues.update(i['kind'] for i in entry['missing']);runtime_bytes.append((len(j(entry)),id));v=j(id)+b':'+j(entry)
                    if pairs and (length+len(v)+3>TARGET or len(pairs)>=64):flushpack(pairs);pairs=[];length=0
                    pairs.append((item,v));length+=len(v)+1
            flushpack(pairs);print(category,len(members),flush=True)
    finally:
        proc.stdin.close();proc.wait()
    if proc.returncode:raise ValueError('TypeScript worker failed')
    dump(pub/'index.json',{'version':1,'categories':categories,'items':items});dump(priv/'component-rights.json',rights)
    notices={};
    if any('open-ui-repos/_repos/nvidia-elements/themes/package/dist/fonts/inter.woff2' in vs for vs in ledger.values()):needed_notices.add('open-ui-repos/_repos/nvidia-elements/themes/package/dist/fonts/LICENSE.md')
    for n in sorted(needed_notices):
        b=regular(WS/n);tracked[n]=sha(b);notices[n]=b.decode()
    # Public attribution file and the entry's license pointer let exporters retain evidence.
    # No individual media rights are inferred from a repository notice.
    dump(pub/'notices.json',{'assets':{k:sorted(v) for k,v in sorted(ledger.items())},'scope':'Upstream notices. A component/project code license is not a blanket license for third-party photos, video, fonts, logos, or brands. Review each asset before redistribution. No third-party media rights are inferred.','notices':notices})
    dump(priv/'asset-origins.json',{k:sorted(v) for k,v in sorted(ledger.items())});dump(priv/'additional-input-sha256.json',dict(sorted(tracked.items())))
    with (priv/'source-sha256.jsonl').open('wb') as f:
        for path,h in source_records:f.write(j([path,h])+b'\n')
    after=fingerprint(discover());
    if before!=after or any(sha(regular(WS/f))!=h for f,h in tracked.items()):raise ValueError('read-only source fingerprint changed; nothing published')
    public_size=check_caps(pub);sizes=sorted(runtime_bytes,reverse=True);report={'version':1,'compiler':'TypeScript 6.0.3 / ES2022 classic','shardTargetBytes':TARGET,'items':len(items),'categories':categories,'packCount':len(list((pub/'packs').iterdir())), 'public':public_size,'assets':len(ledger),'inputsBefore':before,'inputsAfter':after,'archiveFiles':len(source_records),'runtimeAdaptations':dict(sorted(notes.items())),'missingReferenceCounts':dict(sorted(issues.items())),'entriesOver2MiB':[{'id':id,'bytes':n} for n,id in sizes if n>2*1024**2], 'duplicateDisplayNames':sum(n>1 for n in collections.Counter(i['name'] for i in items).values()),'historicalComparison':reconcile(ids,stats)}
    dump(priv/'build.json',report);print('Verified source fingerprint; public footprint:',public_size,'packs:',report['packCount'],'assets:',len(ledger),flush=True)

def main():
    args=argparse.ArgumentParser(description=__doc__);args.add_argument('--check',action='store_true');opt=args.parse_args()
    for dest in (PRIV,OUT):guard(dest);inventory(dest)
    # Stage exclusively in our private directory. Never cd to a source tree, modify a canon file,
    # or follow a symlink. Immutable objects are installed before the discovery index.
    PRIV.mkdir(exist_ok=True);old_private={k:v for k,v in inventory(PRIV).items() if not k.startswith('browser-')}
    with tempfile.TemporaryDirectory(dir=PRIV,prefix='.import-') as tmp:
        stage=Path(tmp);pub=stage/'public';priv=stage/'private';build(pub,priv)
        for src,dst,old in [(priv,PRIV,old_private),(pub,OUT,inventory(OUT))]:
            new=inventory(src)
            # A previous index (or an already saved page) can still refer to immutable objects.
            # Check their filenames against their bytes. This importer never prunes a snapshot.
            retained=old.keys()-new.keys()
            if dst==OUT:
                for name in retained:
                    if not re.fullmatch(r'(?:assets|packs)/[a-f0-9]{64}\.[a-z0-9]+',name) or Path(name).stem!=old[name]:
                        raise ValueError('unexpected public file; leaving it untouched: '+name)
            if opt.check:
                changed=[k for k in new if new[k]!=old.get(k)]
                if changed:raise ValueError('rebuild differs at '+str(dst)+': '+repr(sorted(changed)[:12]))
            else:
                for name in sorted(new,key=lambda n:(n=='index.json',n)):
                    if new[name]==old.get(name):continue
                    target=dst/name;guard(target);target.parent.mkdir(parents=True,exist_ok=True);os.replace(src/name,target)
    print('Byte-identical rebuild confirmed.' if opt.check else 'Snapshot installed.',flush=True)
if __name__=='__main__':main()
