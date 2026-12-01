#!/usr/bin/env python3
"""Build a fresh, non-deployed candidate. No Cloudflare login, traffic changes or billing activation."""
from pathlib import Path
import argparse,json,re,subprocess,sys
ROOT=Path(__file__).resolve().parents[1]
def run(*args):subprocess.run(list(args),cwd=ROOT,check=True)
if __name__=='__main__':
 ap=argparse.ArgumentParser();ap.add_argument('name',help='unique candidate label');ap.add_argument('--refresh-fx',action='store_true');ap.add_argument('--member-publishing',action='store_true',help='only enable after verifying the reserved wildcard route, DNS and TLS');a=ap.parse_args();assert re.fullmatch(r'[a-z0-9][a-z0-9-]{0,60}',a.name)
 releases=ROOT/'.studio-local/releases';releases.mkdir(mode=0o700,parents=True,exist_ok=True);base=releases/(a.name+'-base');out=releases/a.name
 if base.exists() or out.exists():raise SystemExit('Candidate already exists; choose a new name.')
 run(sys.executable,'-I','scripts/platform-knowledge.py');run(sys.executable,'-I','scripts/platform-runner.py');
 run(sys.executable,'-I','scripts/platform-marketing.py')
 if a.refresh_fx:run(sys.executable,'-I','scripts/platform-prices.py')
 run('deno','run','--cached-only','--allow-read=.','--allow-write=.studio-local/releases','scripts/studio-release-pack.ts','--out',str(base));run(sys.executable,'-I','scripts/platform-pack.py',str(base),str(out));cfg=json.loads((ROOT/'workers/studio/wrangler.jsonc').read_text());cfg['main']=str(ROOT/'workers/studio/worker.ts');cfg['assets']['directory']=str(out/'assets');cfg['vars']={'PUBLIC_PLATFORM':'1','MEMBER_PUBLISHING':'1' if a.member_publishing else '0'};cfg['ratelimits']=[{'name':'PUBLIC_LIMIT','namespace_id':'5401','simple':{'limit':120,'period':60}}];(out/'wrangler.json').write_text(json.dumps(cfg,indent=2)+'\n');print('Candidate config:',out/'wrangler.json')
