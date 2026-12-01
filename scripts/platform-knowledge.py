#!/usr/bin/env python3
"""Build a metadata-only public discovery index. No source text, PDFs, vectors, notes or participant records."""
from pathlib import Path
import sqlite3,json,re,hashlib,collections,html
ROOT=Path(__file__).resolve().parents[1]; DATA=ROOT/'public/platform/data'; RAG=ROOT.parent/'resources/rag'
def db(name):return sqlite3.connect('file:'+str(RAG/name)+'?mode=ro',uri=True)
def put(name,obj):
 p=DATA/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':'))+'\n')
def plain(s):return ' '.join(html.unescape(re.sub(r'<[^>]+>',' ',s or '')).split())
def generate():
 a=db('brain_facts.db');b=db('index.db');engine=(ROOT/'public/assets/battery/engine.js').read_text(); ids=re.findall(r'\b([a-z0-9]+)\s*:\s*\{\s*mod:\s*"/assets/battery/tests/',engine); assert ids and len(ids)==len(set(ids))
 meta=json.loads((ROOT/'public/assets/brain/data/instruments-meta.json').read_text())['instruments'];tools=[]
 for key in ids:
  v=meta.get(key) or next((v for v in meta.values() if v.get('moduleKey')==key),{});guide=next((k for k in [key,v.get('id')] if k and (ROOT/'public/instruments'/k/'index.html').is_file()),None);assert guide,key
  tools.append({'id':key,'name':plain(v.get('name',key)),'group':plain(v.get('group','Instrument')),'measures':plain(v.get('measures','')),'minutes':v.get('minutes'),'mode':v.get('mode'),'url':'/instruments/'+guide+'/','run':'/instruments/run/#'+key})
 byid={};xwalk={};linked=collections.defaultdict(list)
 for src,e in a.execute("select source_id,entity_id from registry_crosswalks where source='viewer.regions' and predicate='exact'"):
  if (ROOT/'public/regions'/src/'index.html').is_file():xwalk[src]=e;linked[e].append('/regions/'+src+'/')
 for id,kind,name,parent in a.execute('select id,kind,canonical_name,parent_id from registry_entities order by id'):
  if not re.fullmatch('[a-zA-Z0-9_-]+',id):continue
  byid[id]={'id':id,'kind':kind.lower(),'name':name,'parent':parent,'links':linked[id]}
 for t,e in a.execute('select distinct instrument_id,entity_id from registry_instrument_targets'):
  if e in byid and t in byid:byid[t].setdefault('targets',[]).append(e)
 doi={re.sub(r'[/]','_',d.lower()):[d,plain(t)] for d,t in a.execute("select doi,title from source_records where doi is not null and title is not null") if re.fullmatch(r'10\.\d{4,9}/[^\s<>"\x27]+',d or '',re.I)}
 sources=[]
 for source,kind,count,first,last in b.execute('select source,source_type,count(*),min(page),max(page) from chunks where is_bib=0 group by source,source_type order by source'):
  base=Path(source).name;stem=re.sub(r'\.(?:xml|pdf|txt|md|json)$','',base,flags=re.I);pmc=re.fullmatch(r'(?:epmc-)?(PMC\d+)',stem,re.I); citation=doi.get(stem.lower());link='';label=stem.replace('-',' ')[:160]
  if pmc:label=pmc[1].upper();link='https://pmc.ncbi.nlm.nih.gov/articles/'+label+'/'
  elif citation:link='https://doi.org/'+citation[0];label=citation[1]
  elif re.match(r'^10\.\d{4,9}_',stem) and re.fullmatch('[a-zA-Z0-9_().;:/+-]+',stem):identifier=stem.replace('_','/',1);label=identifier;link='https://doi.org/'+identifier
  sources.append({'id':hashlib.sha256((kind+'\0'+source).encode()).hexdigest()[:22],'kind':kind,'name':label,'passages':count,'locator':[first,last],'reference':link})
 # Shards enable individual pages without publishing the original texts or full databases.
 for prefix,rows in [('entity',list(byid.values())),('source',sources)]:
  shards=collections.defaultdict(dict)
  for r in rows:shards[hashlib.sha256(r['id'].encode()).hexdigest()[:2]][r['id']]=r
  for key,items in shards.items():put(prefix+'/'+key+'.json',items)
  put(prefix+'-index.json',[[r['id'],r['name'],r['kind']] for r in rows]);
 counts={'entities':len(byid),'sources':len(sources),'indexedPassages':b.execute('select count(*) from chunks').fetchone()[0],'contentPassages':sum(r['passages'] for r in sources),'instruments':len(tools),'regionPages':sum(len(v) for v in linked.values()),'sourceTypes':dict(collections.Counter(v['kind'] for v in sources))};put('counts.json',counts);put('instruments.json',tools);print(counts)
if __name__=='__main__':generate()
