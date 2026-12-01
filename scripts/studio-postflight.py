#!/usr/bin/env python3
"""Read-only production verification. Never signs in, modifies a draft or publishes a client page."""
import argparse, concurrent.futures, hashlib, json, pathlib, re, time, urllib.request as http, urllib.error as errors
ROOT=pathlib.Path(__file__).resolve().parents[1]; STUDIO='https://studio.nanonetes.com'
AGENT='Webnetes-Deployment-Preflight/1'
class NoRedirect(http.HTTPRedirectHandler):
    def redirect_request(self,*args):return None

def get(url,accept='application/json'):
    req=http.Request(url,headers={'User-Agent':AGENT,'Accept':accept,'Accept-Encoding':'identity','Cache-Control':'no-cache'});
    try:r=http.build_opener(NoRedirect).open(req,timeout=15)
    except errors.HTTPError as e:r=e
    with r:return r.status,r.headers,r.read(2*1024*1024+1)

def main():
    ap=argparse.ArgumentParser();ap.add_argument('--candidate',action='store_true');ap.add_argument('--community',action='store_true',help='Expect the member entrance at Studio root; private admin APIs must still deny access.');ap.add_argument('--receipt',type=pathlib.Path,required=True);args=ap.parse_args();prefix='/__webnetes-release' if args.candidate else ''
    root=ROOT/'.studio-rollout';pack=json.loads((root/'final-pack.json').read_text()); catalog=json.loads((pathlib.Path(pack['assets'])/'studio/canon-data/index.json').read_text());file=catalog['items'][0]['pack'];targets=json.loads((ROOT/'workers/studio/publish-targets.json').read_text());
    cases=[('/__webnetes-release/ready',204,'ready'),('/__webnetes-release/bindings',204,'bindings'),(prefix+'/studio/login.html',200,'login'),(prefix+'/studio/js/login.js',200,'loginjs'),(prefix+'/api/client-projects',401,'admin'),(prefix+'/api/client-page?id=portfolio-bombay-bake-house',401,'admin'),(prefix+'/studio/canon-data/index.json',401,'admin'),(prefix+'/studio/canon-data/'+file,401,'admin'),(prefix+'/__studio-private/client-library/index.json',404,'absent')]
    if not args.candidate:cases += [('/',303,'navigation'),('https://nanonetes.com/studio',308,'canonical'),('https://nanonetes.com/studio/',308,'canonical'),('https://www.nanonetes.com/studio/',308,'canonical')]
    rows=[]
    for path,expected,kind in cases:
        url=path if path.startswith('https:') else STUDIO+path
        for attempt in range(5):
            try:
                code,h,b=get(url,'text/html' if kind in ('navigation','login') else 'application/json');loc=h.get('location'); ok=code==expected
                if kind=='ready':ok &= h.get('x-webnetes-gate')=='worker-first-v1'
                if kind=='bindings':ok &= h.get('x-webnetes-bindings')=='ready'
                if kind=='login':ok &= b'password-form' in b and 'no-store' in h.get('cache-control','')
                if kind=='loginjs':ok &= b'signInWithPassword' in b
                if kind=='admin':ok &= b'invalid_session' in b and 'no-store' in h.get('cache-control','')
                if kind=='canonical':ok &= loc==STUDIO+'/'
                if kind=='navigation':ok &= loc==STUDIO+('/member/' if args.community else '/studio/login.html')
                result={'path':path,'status':code,'ok':bool(ok),'location':loc,'ray':h.get('cf-ray')}
            except OSError as exc:result={'path':path,'ok':False,'error':str(exc)[:140]}
            if result['ok']:break
            time.sleep(2)
        rows.append(result)
    clients=[]
    if not args.candidate:
        before=json.loads((root/'live-source-check.json').read_text()); rowsToTest=[x for x in before if x['match'] and ((x['kind']=='hosts' and x['key'] in targets['hosts']) or (x['kind']=='mounts' and x['key'] in targets['mounts']))];
        beacon=re.compile(rb'''<script\b(?=[^>]*\bsrc=["']https://static\.cloudflareinsights\.com/beacon\.min\.js(?:/[^"']*)?["'])(?=[^>]*\bdata-cf-beacon=)[^>]*>\s*</script>\r?\n?''',re.I)
        def verify(x):
            for attempt in range(3):
                try:
                    code,h,b=get(x['url']+'?__studio_check='+str(time.time_ns()),'text/html');match=any(hashlib.sha256(v).hexdigest()==x['baselineSha256'] for v in (b,beacon.sub(b'',b)));ok=code==200 and match and h.get('x-webnetes-delivery')=='origin';v={'url':x['url'],'status':code,'sourceMatch':match,'delivery':h.get('x-webnetes-delivery'),'ok':ok}
                except OSError as exc:v={'url':x['url'],'ok':False,'error':str(exc)[:140]}
                if v['ok']:return v
                time.sleep(1)
            return v
        with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:clients=list(ex.map(verify,rowsToTest))
    result={'mode':'candidate' if args.candidate else 'production','checks':rows,'publicOrigins':clients,'passed':all(r['ok'] for r in rows+clients)};args.receipt.write_text(json.dumps(result,indent=2)+'\n');print(json.dumps({'passed':result['passed'],'edgeChecks':sum(r['ok'] for r in rows),'publicOriginsVerified':sum(r['ok'] for r in clients),'exceptions':[r for r in rows+clients if not r['ok']][:8]}));return 0 if result['passed'] else 1
if __name__=='__main__':raise SystemExit(main())
