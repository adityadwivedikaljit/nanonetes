#!/usr/bin/env python3
"""Install or remove only recorded Studio routes. Does not touch DNS, Pages, or client records."""
import argparse, json, os, pathlib, subprocess, time, hashlib, re, urllib.request as http, urllib.error as errors
ROOT=pathlib.Path(__file__).resolve().parents[1]
ZONE='295c60d741d85526055460881b2d77e0'; ACCOUNT='87126963bd48f158786778253ca7c398'; SCRIPT='webnetes-studio'; CANON='studio.nanonetes.com'; API='https://api.cloudflare.com/client/v4'
class NoRedirect(http.HTTPRedirectHandler):
    def redirect_request(self,*args):return None

def persist(file,data):
    tmp=file.with_suffix('.tmp');tmp.write_text(json.dumps(data,indent=2)+'\n');os.replace(tmp,file)

def main():
    p=argparse.ArgumentParser();p.add_argument('action',choices=['plan','cutover','rollback']);p.add_argument('--wrangler',type=pathlib.Path,required=True);p.add_argument('--receipt',type=pathlib.Path,required=True);p.add_argument('--version');args=p.parse_args()
    credential=json.loads(subprocess.check_output(['node',str(args.wrangler),'auth','token','--json'],text=True));bearer=credential.get('token');
    if not bearer:raise ValueError('An authorized Wrangler OAuth login is required')
    def api(method,path,payload=None):
        req=http.Request(API+path,method=method,headers={'Authorization':'Bearer '+bearer,'Content-Type':'application/json','User-Agent':'Webnetes-Release/1'},data=json.dumps(payload).encode() if payload is not None else None)
        try:
            with http.build_opener(NoRedirect).open(req,timeout=25) as r:d=json.load(r)
        except errors.HTTPError as e:
            try:detail=json.load(e).get('errors',[])
            except Exception:detail=[]
            raise RuntimeError(f'Cloudflare {method} {path} returned {e.code}: {detail}') from None
        if not d.get('success'):raise RuntimeError('Cloudflare request refused: '+str(d.get('errors')))
        return d['result']
    routes='/zones/'+ZONE+'/workers/routes';before=api('GET',routes)
    def rollback(receipt):
        byid={x['id']:x for x in api('GET',routes)}
        for r in reversed(receipt['installed']):
            live=byid.get(r['id']);
            if not live:continue
            if live['pattern']!=r['pattern'] or live.get('script')!=SCRIPT:raise RuntimeError('Route no longer belongs to this release: '+r['pattern'])
            api('DELETE',routes+'/'+r['id']);print('Restored prior origin:',r['pattern'],flush=True)
        receipt['rolledBackAt']=time.time();persist(args.receipt,receipt)
    if args.action=='rollback':
        receipt=json.loads(args.receipt.read_text());assert receipt['zone']==ZONE and receipt['script']==SCRIPT
        rollback(receipt);return
    targets=json.loads((ROOT/'workers/studio/publish-targets.json').read_text());hosts=sorted(targets['hosts']);mounts=sorted(targets['mounts']);
    if not hosts or not mounts or any(not h.endswith('.nanonetes.com') or h in [CANON,'auth.nanonetes.com','www.nanonetes.com'] for h in hosts):raise ValueError('Invalid public destination inventory')
    # A Worker route sits on the existing proxied origin. These are not Custom Domains or DNS records.
    # Limit shared-host traffic to the two client families and our collision-proof new-site namespace.
    patterns=[h+'/*' for h in hosts]+['nanonetes.com/clients/*','nanonetes.com/therapists/*','nanonetes.com/site/_studio/*',CANON+'/*','nanonetes.com/studio','nanonetes.com/studio/*','www.nanonetes.com/studio','www.nanonetes.com/studio/*']
    gate=CANON+'/__webnetes-release/*'
    existing={r['pattern']:r for r in before}
    if existing.get(gate,{}).get('script')!=SCRIPT:raise ValueError('Validated gate route missing; refusing cutover')
    for r in before:
        if r['pattern'] in patterns:raise ValueError('Route already owned; refusing to replace it: '+r['pattern'])
        if r['pattern'] not in [gate,'nanonetes.com/mail','nanonetes.com/mail/*']:raise ValueError('Route inventory changed; inspect before cutover: '+r['pattern'])
    deployments=api('GET','/accounts/'+ACCOUNT+'/workers/scripts/'+SCRIPT+'/deployments'); deployments=deployments if isinstance(deployments,list) else deployments.get('deployments',[])
    newest=max(deployments,key=lambda x:x.get('created_on','')); active=newest.get('versions',[])
    if not args.version or not any(v.get('version_id')==args.version and v.get('percentage')==100 for v in active):raise ValueError('Worker version not active at 100%: '+str(active))
    print('Verified version:',args.version,'; reserved route changes:',len(patterns),'; Pages unchanged.',flush=True)
    if args.action=='plan':return
    if args.receipt.exists():raise ValueError('Receipt already exists; do not overwrite it')
    receipt={'zone':ZONE,'script':SCRIPT,'version':args.version,'before':before,'installed':[],'createdAt':time.time()};persist(args.receipt,receipt)
    baselines={v['url']:v for v in json.loads((ROOT/'.studio-rollout/live-source-check.json').read_text()) if v['match']}
    beacon=re.compile(rb'''<script\b(?=[^>]*\bsrc=["']https://static\.cloudflareinsights\.com/beacon\.min\.js(?:/[^"']*)?["'])(?=[^>]*\bdata-cf-beacon=)[^>]*>\s*</script>\r?\n?''',re.I)
    def check_origin(url):
        deadline=time.monotonic()+70;last='no response'
        while time.monotonic()<deadline:
            try:
                rq=http.Request(url+'?__studio_check='+str(time.time_ns()),headers={'User-Agent':'Webnetes-Deployment-Preflight/1','Accept-Encoding':'identity','Cache-Control':'no-cache'});
                with http.build_opener(NoRedirect).open(rq,timeout=8) as r:
                    src=r.read(2*1024*1024+1); marker=r.headers.get('x-webnetes-delivery');code=r.status
                expected=baselines[url]['baselineSha256'];ok=any(hashlib.sha256(buf).hexdigest()==expected for buf in (src,beacon.sub(b'',src)));last=f'HTTP {code}, marker {marker}, source match {ok}'
                if marker=='origin' and ok:print('Unchanged live page verified:',url,flush=True);return
                if marker=='origin' and not ok:raise ValueError('Live client body changed on origin handoff: '+url)
            except (OSError,errors.HTTPError) as e:last=str(e)
            time.sleep(2)
        raise RuntimeError('Cannot verify client origin handoff at '+url+': '+last)
    try:
        for i,pattern in enumerate(patterns):
            result=api('POST',routes,{'pattern':pattern,'script':SCRIPT});receipt['installed'].append({'id':result['id'],'pattern':pattern});persist(args.receipt,receipt)
            if i==0:check_origin('https://'+hosts[0]+'/')
            elif pattern in ['nanonetes.com/clients/*','nanonetes.com/therapists/*']:
                prefix=pattern.split('.com')[1][:-1]; candidate=next(m for m in mounts if m.startswith(prefix));check_origin('https://nanonetes.com'+candidate)
        after={r['pattern']:r.get('script') for r in api('GET',routes)}
        if not all(after.get(k)==SCRIPT for k in patterns):raise ValueError('Not all routes installed')
    except BaseException:
        rollback(receipt);raise
    print('Installed and read back',len(patterns),'routes; rollback receipt:',args.receipt,flush=True)
if __name__=='__main__':main()
