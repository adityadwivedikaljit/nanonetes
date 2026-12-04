#!/usr/bin/env python3
"""Anonymous, read-only production checks: never creates accounts, sends responses, or edits a real site."""
import argparse,concurrent.futures,json,secrets,time,urllib.request as u,urllib.error as e
from pathlib import Path
class NoRedirect(u.HTTPRedirectHandler):
 def redirect_request(self,*args):return None
UA='Nanonetes-Platform-Verification/1'
def probe(name,url,code,needle=None,method='GET',body=None,headers=None,location=None,marker=None):
 req=u.Request(url,method=method,data=json.dumps(body).encode() if body is not None else None,headers={'User-Agent':UA,'Accept':'text/html','Cache-Control':'no-cache',**({'Content-Type':'application/json'} if body is not None else {}),**(headers or {})});last={}
 for attempt in range(4):
  try:
   try:r=u.build_opener(NoRedirect).open(req,timeout=12)
   except e.HTTPError as err:r=err
   with r:status=r.status;h=r.headers;data=r.read(1500000).decode(errors='replace');ok=(status==code and (needle is None or needle in data) and (not location or h.get('location','').startswith(location)) and (not marker or h.get(marker[0])==marker[1]));last={'name':name,'status':status,'location':(h.get('location') or '').split('?')[0],'ray':h.get('cf-ray'),'ok':ok}
  except OSError as err:last={'name':name,'error':str(err)[:120],'ok':False}
  if last['ok']:return last
  time.sleep(2)
 return last

def main():
 ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);args=ap.parse_args();apex='https://nanonetes.com';studio='https://studio.nanonetes.com';www='https://www.nanonetes.com';rows=[]
 for name,url,status,text in [('submitted homepage',www+'/',200,'built for the clinic.'),('apex landing',apex+'/',200,'Neurotech &amp; psytech'),('proposed pricing',www+'/platform/pricing/',200,'Subscribe to Institution'),('layered navigation',apex+'/platform/instruments/',200,'Find an instrument'),('atlas plate',apex+'/platform/plates/lateral.png',200,None),('member console requires sign-in',studio+'/member/api/client-projects',401,'Sign in'),('admin client portfolio still private',studio+'/api/client-projects',401,'invalid_session'),('private baseline blocked',studio+'/__studio-private/client-library/index.json',404,None),('catalogue guarded',studio+'/studio/canon-data/index.json',401,None),('consent page publicly readable',apex+'/platform/invite/',200,'Start and share this run'),('one company sign-in enters the member Studio',studio+'/member/signin',302,'',None,'GET',None,None,studio+'/studio/login.html'),('sender console',apex+'/platform/assignments/',200,'Instrument invitations'),('research entity',apex+'/platform/knowledge/entity/hippocampus',200,'Hippocampus'),('source metadata',apex+'/platform/knowledge/source/5c8239d0336275051617f9',200,'PMC10008602'),('instrument sharing hook',apex+'/assets/instruments/render.js?platform-check=1',200,'Create a research invitation'),('ordinary run privacy',apex+'/assets/battery/engine.js?platform-check=1',200,'guestHistory'),('opt-in runner',apex+'/platform/run/',200,'stop-sharing'),('agent skills',apex+'/platform/skills/webnetes/SKILL.md',200,'read_site_draft'),('research skill',www+'/platform/skills/mindlink/SKILL.md',200,'search_knowledge'),('public instrument embed',apex+'/platform/embed/flanker',200,'Open instrument')]:rows.append((name,url,status,text))
 cases=[lambda x=x:probe(*x) for x in rows];cases+=[lambda:probe('public Studio entrance',studio+'/',303,location=studio+'/member/'),lambda:probe('studio federation',studio+'/member/signin',303,location=studio+'/studio/login.html'),lambda:probe('unclaimed member address has no site','https://probe-'+secrets.token_hex(5)+'-wn.nanonetes.com/',404,'Site not published.',marker=('x-webnetes-member','unpublished')),lambda:probe('private invitation results',apex+'/platform/api/invitations/list',401,method='POST',body={},headers={'Origin':apex}),lambda:probe('MCP public tools',apex+'/platform/mcp',200,'search_knowledge','POST',{'jsonrpc':'2.0','id':1,'method':'tools/list','params':{}},{'Accept':'application/json, text/event-stream','Origin':apex}),lambda:probe('MCP rejects foreign browser origin',apex+'/platform/mcp',403,method='POST',body={'jsonrpc':'2.0','id':1,'method':'tools/list'},headers={'Accept':'application/json, text/event-stream','Origin':'https://other.example'})];
 with concurrent.futures.ThreadPoolExecutor(max_workers=3) as ex:results=list(ex.map(lambda f:f(),cases))
 args.out.write_text(json.dumps(results,indent=2)+'\n');print(json.dumps({'passed':sum(r['ok'] for r in results),'total':len(results),'failures':[r for r in results if not r['ok']]}));return 0 if all(r['ok'] for r in results) else 1
if __name__=='__main__':raise SystemExit(main())
