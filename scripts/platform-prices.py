#!/usr/bin/env python3
"""Refresh the indicative, non-billable local price book from public CLDR metadata and USD exchange rates."""
import datetime,json,urllib.request as u
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def public(url):
 with u.urlopen(u.Request(url,headers={'User-Agent':'Nanonetes-Pricebook/1'}),timeout=15) as r:
  b=r.read(2000000);assert len(b)<2000000;return json.loads(b)
fx=public('https://open.er-api.com/v6/latest/USD');assert fx['result']=='success' and fx['base_code']=='USD' and fx['rates']['USD']==1
cldr=public('https://raw.githubusercontent.com/unicode-org/cldr-json/main/cldr-json/cldr-core/supplemental/currencyData.json')['supplemental'];today=datetime.datetime.fromtimestamp(fx['time_last_update_unix'],datetime.timezone.utc).date().isoformat();countries={}
for region,rows in cldr['currencyData']['region'].items():
 if len(region)!=2:continue
 for row in rows:
  code,v=next(iter(row.items()));
  if v.get('_tender')!='false' and v.get('_from','0000')<=today and v.get('_to','9999')>=today and code in fx['rates']:
   countries[region]=code;break
assert countries['IN']=='INR' and countries['US']=='USD' and countries['GB']=='GBP'
book={'asOf':fx['time_last_update_utc'],'source':'https://www.exchangerate-api.com','territoryData':'Unicode CLDR '+str(cldr.get('version',{}).get('_cldrVersion','')),'countries':countries,'rates':{k:v for k,v in fx['rates'].items() if isinstance(v,(int,float)) and 0<v<1e9}};p=ROOT/'public/platform/data/currency.json';p.write_text(json.dumps(book,separators=(',',':'))+'\n');print(len(countries),'territories',len(book['rates']),'FX rates as of',today)
