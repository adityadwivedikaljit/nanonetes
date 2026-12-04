#!/usr/bin/env python3
"""Extend a verified private Studio bundle only with the explicitly public product artifacts."""
from pathlib import Path
import argparse,hashlib,json,os,shutil
ROOT=Path(__file__).resolve().parents[1]
def build(base,out):
 if out.exists() or not out.parent.is_dir():raise ValueError('Use a fresh release directory')
 src=ROOT/'public/platform'; manifest=next(base.glob('release-*.json'));d=json.loads(manifest.read_text());assert manifest.stem=='release-'+hashlib.sha256(manifest.read_bytes()).hexdigest();assert d['routing']=='worker-first';out.mkdir(mode=0o700);dest=out/'assets';shutil.copytree(base/'assets',dest)
 # No directory-level copy of the workspace, private databases, archived books or personal records.
 fixed='home.html site.css menu.js member.html workspace.js connect.html connect.js recovery.js insert.js invite.html invite.js assignments.html assignments.js recording.js original-engine.js instrument-guide.js agent-bridge.mjs skills/webnetes/SKILL.md skills/mindlink/SKILL.md run/index.html run/engine.js data/counts.json data/instruments.json data/currency.json data/entity-index.json data/source-index.json'.split();ids=[x['id'] for x in json.loads((src/'data/instruments.json').read_text())];fixed+=['run/mod/'+id+'.js' for id in ids+['scale-common']]
 sdk={'firebase-app':'08b83f02859328aabb9acea9370d600ffe739d9e2c251b6668b6f6ff56a2e1d1','firebase-auth':'9b2ebba6ffced4657e12300f4187d53c8fc1762e98188e5e2005407a86e926b6'}
 for module,digest in sdk.items():
  rel='sdk/10.12.2/'+module+'.js';assert hashlib.sha256((src/rel).read_bytes()).hexdigest()==digest;fixed.append(rel)
 fixed += ['guide.css','explore.css','explore.js','surface.js','plates/surface.bin','theme.js','sdk/10.12.2/LICENSE.txt'] + ['guides/'+k+'.html' for k in ['instruments','regions','brain','mindlink','studio','agents','pricing']] + ['plates/'+v+'.png' for v in ['lateral','superior','anterior']]
 for kind in ['entity','source']:
  index=json.loads((src/('data/'+kind+'-index.json')).read_text());ids2={r[0] for r in index};seen=set()
  for bin in sorted({hashlib.sha256(i.encode()).hexdigest()[:2] for i in ids2}):
   path='data/'+kind+'/'+bin+'.json';rows=json.loads((src/path).read_text());assert set(rows).isdisjoint(seen);seen.update(rows)
   for k,v in rows.items():assert k==v['id'] and set(v)<=set('id kind name parent links targets passages locator reference'.split())
   fixed.append(path)
  assert ids2==seen
 files=[]
 for rel in sorted(set(fixed)):
  p=src/rel;assert not any(x.is_symlink() for x in (p,*p.parents));b=p.read_bytes();assert 0<len(b)<10*1024*1024;q=dest/'platform'/rel;q.parent.mkdir(parents=True,exist_ok=True);q.write_bytes(b);files.append({'path':'/platform/'+rel,'sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b)})
 for f in d['files']:
  b=(dest/f['path'][1:]).read_bytes();assert hashlib.sha256(b).hexdigest()==f['sha256']
 result={'privateRelease':manifest.stem[8:],'allowedPublicAssets':files,'files':len(d['files'])+len(files),'publicBytes':sum(f['bytes'] for f in files)};b=json.dumps(result,separators=(',',':')).encode();(out/'platform-manifest.json').write_bytes(b);print('Package:',out,'assets:',result['files'],'public projection:',len(files),'manifest SHA-256:',hashlib.sha256(b).hexdigest())
if __name__=='__main__':
 ap=argparse.ArgumentParser();ap.add_argument('base',type=Path);ap.add_argument('out',type=Path);v=ap.parse_args();build(v.base.resolve(),v.out.resolve())
