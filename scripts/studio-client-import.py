#!/usr/bin/env python3
"""Copy published site files and their referenced local assets into the private Studio library."""
import hashlib
import html
from html.parser import HTMLParser
import json
import os
from pathlib import Path, PurePosixPath
import re
import tempfile
from urllib.parse import unquote, urlsplit

REPO = Path(__file__).resolve().parents[1]
WORK = REPO.parent
OUT = REPO / '.studio-local' / 'client-library'
MEDIA = {'.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif', '.svg', '.ico', '.mp4', '.webm', '.mp3', '.wav', '.woff2', '.woff', '.ttf', '.otf', '.pdf', '.vtt'}
TYPES = MEDIA | {'.html', '.htm', '.css', '.js', '.mjs', '.webmanifest'}
FAMILIES = {'portfolio': REPO / 'public/clients', 'practice': REPO / 'public/therapists', 'multipage': WORK / 'lead-sites'}

def digest(b): return hashlib.sha256(b).hexdigest()

def regular(path):
    if any(p.is_symlink() for p in (path, *path.parents)): raise ValueError('Symlink not accepted: '+str(path))
    if not path.is_file() or path.stat().st_size > 100 * 1024**2: raise ValueError('Invalid site asset: '+str(path))
    return path.read_bytes()

def safe(rel):
    parts = str(rel).split('/')
    return bool(parts) and all(p and not p.startswith('.') and not any(c in p for c in '\\:\x00') for p in parts) and not any(p.lower() in {'screenshots','_work','node_modules'} for p in parts)

def install(path, data):
    if any(p.is_symlink() for p in (path,*path.parents)): raise ValueError('Linked output refused')
    if path.exists() and regular(path)==data: return
    path.parent.mkdir(parents=True,exist_ok=True,mode=0o700)
    with tempfile.NamedTemporaryFile(dir=path.parent,delete=False) as f: f.write(data); tmp=f.name
    os.replace(tmp,path)

class Markup(HTMLParser):
    def __init__(self): super().__init__(convert_charrefs=True);self.title=[];self.refs=[];self.in_title=False;self.in_style=False
    def handle_starttag(self,tag,attrs):
        a=dict(attrs);self.in_title |= tag=='title';self.in_style |= tag=='style'
        for k in ('src','poster','href','data-src','data-poster'):
            if a.get(k):self.refs.append(a[k])
        for k in ('srcset','data-srcset'):
            if a.get(k) and not a[k].startswith('data:'):self.refs.extend(v.strip().split()[0] for v in a[k].split(',') if v.strip())
        if a.get('style'): self.refs.extend(css_refs(a['style']))
    def handle_endtag(self,tag):
        if tag=='title':self.in_title=False
        if tag=='style':self.in_style=False
    def handle_data(self,data):
        if self.in_title:self.title.append(data)
        if self.in_style:self.refs.extend(css_refs(data))

def css_refs(s):
    return [m[1] for m in re.finditer(r'''(?:url\(\s*|@import\s+)["']?([^\s"'()]+)''',s,re.I)]

def source_sets():
    roster={x['slug']:x for x in json.loads(regular(REPO/'roster/sites.json'))['therapists']}
    pinned_src=regular(REPO/'scripts/aside-catalog/generate.ts').decode()
    pinned=set(re.findall(r'"([a-z0-9-]+)"', re.search(r'const PINNED = new Set\(\[(.*?)\]\)',pinned_src,re.S)[1]))
    for family,area in FAMILIES.items():
        for entry in sorted(area.glob('*/index.html')):
            root=entry.parent; slug=root.name
            if family=='practice' and (slug not in roster or roster[slug].get('tier')=='demo'): continue
            staged=REPO/'aside-sites/public'/slug/'index.html'
            variants=[(root,'')]
            if family=='portfolio' and staged.exists() and digest(regular(staged))!=digest(regular(entry)):
                variants=[(staged.parent,'')] if slug in pinned else [(root,''),(staged.parent,'-alternate')]
            for selected,suffix in variants:
                yield family,slug,selected,suffix,(roster[slug]['name'] if family=='practice' else None)

def build():
    projects=[]; fingerprints={}; missing=[]; externals=set(); copied=0
    for family,slug,root,suffix,display in source_sets():
        id=family+'-'+slug+suffix; site=OUT/'sites'/id
        if not re.fullmatch('[a-z0-9][a-z0-9_-]*',id):raise ValueError('Invalid site ID: '+id)
        pages=[]; seen={};queue=[p.relative_to(root).as_posix() for p in sorted(root.glob('*.html')) if p.name!='404.html']; queue.sort(key=lambda p:(p!='index.html',p))
        while queue:
            rel=queue.pop(0)
            if rel in seen or not safe(rel):continue
            source=root/rel
            # Only individual media visibly referenced by a finished local site. Never ingest a social feed, metadata file or an entire harvest.
            if not source.is_file() and family=='portfolio' and Path(rel).suffix.lower() in MEDIA: source=REPO/'aside'/slug/rel
            if not source.is_file():missing.append({'id':id,'path':rel});seen[rel]=None;continue
            data=regular(source); h=digest(data);seen[rel]=h;fingerprints[str(source.relative_to(WORK))]=h
            ext=source.suffix.lower(); refs=[]
            if ext in ('.html','.htm'):
                m=Markup();m.feed(data.decode('utf-8-sig'));refs=m.refs
                pages.append({'path':rel,'title':' '.join(''.join(m.title).split()) or Path(rel).stem})
            elif ext=='.css':refs=css_refs(data.decode('utf-8-sig'))
            for ref in refs:
                if not ref or ref.startswith(('#','data:','blob:','mailto:','tel:','javascript:')):continue
                try:u=urlsplit(ref.strip())
                except ValueError:continue
                if u.scheme or u.netloc:
                    if u.hostname:externals.add(u.hostname)
                    continue
                raw=unquote(u.path); path=PurePosixPath(rel).parent / raw if not raw.startswith('/') else PurePosixPath(raw.lstrip('/'))
                key=os.path.normpath(str(path))
                if safe(key) and Path(key).suffix.lower() in TYPES and key not in seen:queue.append(key)
            install(site/rel,data);copied+=1
        if not pages:raise ValueError('No pages for '+id)
        title=next(p['title'] for p in pages if p['path']=='index.html'); name=display or re.split(r'\s+(?:—|–|\||·)\s+',title,maxsplit=1)[0].strip() or slug
        projects.append({'id':id,'name':name,'title':title,'entry':'index.html','pages':pages,'kind':family,'source':str(root.relative_to(WORK)),'clientId':family+'-'+slug,'variant':'Alternate design' if suffix else '', 'files':len([h for h in seen.values() if h])})
    if len({p['id'] for p in projects})!=len(projects):raise ValueError('Duplicate site IDs')
    for source,h in fingerprints.items():
        if digest(regular(WORK/source))!=h:raise ValueError('Source changed during import: '+source)
    projects.sort(key=lambda p:(p['name'].casefold(),p['id']))
    encode=lambda x:(json.dumps(x,ensure_ascii=False,indent=2)+'\n').encode()
    install(OUT/'source-files.json',encode(fingerprints));install(OUT/'import-summary.json',encode({'missing':missing,'externalHosts':sorted(externals),'sourceFiles':len(fingerprints),'copiedFiles':copied}));install(OUT/'index.json',encode({'version':1,'projects':projects}))
    print(json.dumps({'projects':len(projects),'pages':sum(len(p['pages']) for p in projects),'families':{k:sum(p['kind']==k for p in projects) for k in FAMILIES},'copiedFiles':copied,'sourcesVerifiedUnchanged':len(fingerprints),'missingLocalReferences':len(missing),'directory':str(OUT)}))

if __name__=='__main__':build()
