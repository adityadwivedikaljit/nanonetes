#!/usr/bin/env python3
"""Read only the declared public routes; never grant publication from a DNS guess or a redirect."""
import argparse, concurrent.futures, hashlib, json, re, urllib.request, urllib.error
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
DEFAULT=ROOT/'.studio-release/assets/__studio-private/client-library'
BEACON=re.compile(rb'''<script\b(?=[^>]*\bsrc=["']https://static\.cloudflareinsights\.com/beacon\.min\.js(?:/[^"']*)?["'])(?=[^>]*\bdata-cf-beacon=)[^>]*>\s*</script>\r?\n?''',re.I)
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args):return None

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--library',type=Path,default=DEFAULT);ap.add_argument('--out',type=Path,required=True);ap.add_argument('--evidence',type=Path,required=True);args=ap.parse_args();base=args.library
    data=json.loads((base/'index.json').read_text());projects={p['id']:p for p in data['projects']};hosts=json.loads((base/'hosts.json').read_text());mounts=json.loads((base/'paths.json').read_text());
    jobs=[('hosts',h,i,'https://'+h+'/') for h,i in hosts.items()]+[('mounts',m,i,'https://nanonetes.com'+m) for m,i in mounts.items()]
    def check(job):
        kind,key,id,url=job;p=projects[id];expected=(base/'sites'/id/p['entry']).read_bytes();r={'kind':kind,'key':key,'id':id,'url':url,'baselineSha256':hashlib.sha256(expected).hexdigest(),'match':False}
        for attempt in range(2):
            try:
                req=urllib.request.Request(url,headers={'User-Agent':'Webnetes-Deployment-Preflight/1','Accept-Encoding':'identity','Accept':'text/html'});
                with urllib.request.build_opener(NoRedirect).open(req,timeout=10) as resp:
                    v=resp.read(2*1024*1024+1);r.update(status=resp.status,bytes=len(v),html=resp.headers.get_content_type()=='text/html');normalized=BEACON.sub(b'',v);r['match']=r['html'] and resp.status==200 and (v==expected or normalized==expected);r['servedSha256']=hashlib.sha256(v).hexdigest();break
            except urllib.error.HTTPError as ex:r['status']=ex.code;r['error']='HTTP '+str(ex.code);break
            except OSError as ex:r['error']=str(ex)[:150]
        return r
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:results=list(ex.map(check,jobs))
    approved={'baselineVersion':data['baselineVersion'],'hosts':{},'mounts':{}}
    for row in results:
        if row['match']:approved[row['kind']][row['key']]=row['id']
    args.evidence.write_text(json.dumps(results,indent=2)+'\n');args.out.write_text(json.dumps(approved,sort_keys=True,indent=2)+'\n');print('Exact authored homepage or CDN-beacon-only match:',len(approved['hosts']),'hosts and',len(approved['mounts']),'apex mounts;',len(set(approved['hosts'].values())|set(approved['mounts'].values())),'distinct projects. Not automatically mapped:',len(results)-sum(r['match'] for r in results))
if __name__=='__main__':main()
