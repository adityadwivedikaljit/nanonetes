#!/usr/bin/env python3
"""Install the new exact product routes only. Leave existing client/admin/mail routes untouched."""
import argparse,json,os,re,subprocess,time,urllib.request as u,urllib.error as e
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];ZONE='295c60d741d85526055460881b2d77e0';ACCOUNT='87126963bd48f158786778253ca7c398';SCRIPT='webnetes-studio';BASE='https://api.cloudflare.com/client/v4'
PATTERNS=['*-wn.nanonetes.com/*']+[host+path for host in ['nanonetes.com','www.nanonetes.com'] for path in ['/platform/*','/assets/instruments/render.js*','/assets/battery/engine.js*','/']]
class StopRedirect(u.HTTPRedirectHandler):
 def redirect_request(self,*args):return None

def save(path,obj):
 q=path.with_suffix('.tmp');q.write_text(json.dumps(obj,indent=2)+'\n');os.replace(q,path)
def run():
 ap=argparse.ArgumentParser();ap.add_argument('action',choices=['check','install','rollback']);ap.add_argument('--wrangler',required=True);ap.add_argument('--receipt',type=Path,required=True);ap.add_argument('--version',required=True);a=ap.parse_args();token=json.loads(subprocess.check_output(['node',a.wrangler,'auth','token','--json']))['token']
 def api(method,path,body=None):
  rq=u.Request(BASE+path,method=method,headers={'Authorization':'Bearer '+token,'Content-Type':'application/json','User-Agent':'Nanonetes-Platform-Release/1'},data=json.dumps(body).encode() if body is not None else None)
  try:
   with u.build_opener(StopRedirect).open(rq,timeout=25) as r:d=json.load(r)
  except e.HTTPError as ex:
   try:err=json.load(ex).get('errors',[])
   except Exception:err=[]
   raise RuntimeError(f'{method} {path}: {ex.code} {err}') from None
  if not d.get('success'):raise RuntimeError('Cloudflare operation failed');
  return d
 pr='/zones/'+ZONE+'/workers/routes';old=api('GET',pr)['result'];current={r['pattern']:r for r in old}
 def rollback(rec):
  routes={r['id']:r for r in api('GET',pr)['result']}
  for r in reversed(rec['new']):
   actual=routes.get(r['id']);
   if not actual:continue
   if actual['pattern']!=r['pattern'] or actual.get('script')!=SCRIPT:raise ValueError('Route no longer ours; refusing rollback: '+r['pattern'])
   api('DELETE',pr+'/'+r['id'])
  rec['rollback']=time.time();save(a.receipt,rec)
 if a.action=='rollback':
  rec=json.loads(a.receipt.read_text());assert rec['zone']==ZONE and rec['worker']==SCRIPT;rollback(rec);return
 for r in old:
  if r['pattern'] in PATTERNS:raise ValueError('Do not replace an existing route: '+r['pattern'])
  if r['script']not in [SCRIPT,'nn-mail']:raise ValueError('Unreviewed route owner: '+r['pattern'])
 domains=[];pg=1
 while True:
  listing=api('GET','/accounts/'+ACCOUNT+'/pages/projects/nanonetes/domains?page='+str(pg));domains+=listing['result'];
  if pg>=listing.get('result_info',{}).get('total_pages',1):break
  pg+=1
 assert not any(x['name'].endswith('-wn.nanonetes.com') for x in domains)
 deploy=api('GET','/accounts/'+ACCOUNT+'/workers/scripts/'+SCRIPT+'/deployments')['result'];records=deploy if isinstance(deploy,list) else deploy['deployments'];latest=max(records,key=lambda x:x['created_on']);assert any(v['version_id']==a.version and v['percentage']==100 for v in latest['versions']),'Unexpected active Worker'
 print('Verified existing deployment,',len(old),'routes and',len(domains),'Pages domains. Proposed routes:',PATTERNS,flush=True)
 if a.action=='check':return
 if a.receipt.exists():raise ValueError('Do not overwrite the route receipt')
 rec={'zone':ZONE,'worker':SCRIPT,'versionBefore':a.version,'before':old,'new':[]};save(a.receipt,rec)
 try:
  for pattern in PATTERNS:
   result=api('POST',pr,{'pattern':pattern,'script':SCRIPT})['result'];rec['new'].append({'pattern':pattern,'id':result['id']});save(a.receipt,rec)
  routeMap={r['pattern']:r for r in api('GET',pr)['result']};assert all(routeMap[p]['script']==SCRIPT for p in PATTERNS);assert all(routeMap[r['pattern']]['id']==r['id'] for r in old);print('Installed',len(rec['new']),'and verified all prior routes.',flush=True)
 except BaseException:rollback(rec);raise
if __name__=='__main__':run()
