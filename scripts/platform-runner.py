#!/usr/bin/env python3
"""Dedicated consented runner: same scoring modules, instrument only the response arrays (never stimulus plans)."""
from pathlib import Path
import json,re
ROOT=Path(__file__).resolve().parents[1];PUBLIC=ROOT/'public';out=PUBLIC/'platform/run';(out/'mod').mkdir(parents=True,exist_ok=True)
ids=[x['id'] for x in json.loads((PUBLIC/'platform/data/instruments.json').read_text())];src=PUBLIC/'assets/battery';scales=[];direct=[]
for name in [*ids,'_scale']:
 text=(src/'tests'/(name+'.js')).read_text()
 if 'from "./_scale.js"' in text:scales.append(name)
 else:
  dest='scored' if name=='sdmt' else 'results' if re.search(r'\bresults\.push\(',text) else 'trials';pattern='const '+dest+' = [];';assert text.count(pattern)==1 and dest+'.push(' in text,name;text=text.replace(pattern,'const '+dest+' = T.observations();');direct.append(name)
 if name=='sdmt':
  # This task scores the grid only after its timer. Capture real numeric item changes now, not the entire keyboard or unanswered cells.
  text=text.replace('const scored = T.observations();','const scored = [];').replace('    inputs.forEach((inp, i) => {', '    const observed = T.observations();\n    inputs.forEach((inp, i) => {').replace('        if (inp.value && i + 1', '        if (inp.value) observed.push({item:i+1,value:Number(inp.value),correct:Number(inp.value===bySym[items[i].textContent])});\n        if (inp.value && i + 1')
 (out/'mod'/(('scale-common' if name=='_scale' else name)+'.js')).write_text(text.replace('./_scale.js','./scale-common.js'))
(out.parent/'original-engine.js').write_bytes((src/'engine.js').read_bytes());(out.parent/'instrument-guide.js').write_bytes((PUBLIC/'assets/instruments/render.js').read_bytes())
engine=(src/'engine.js').read_text().replace('/assets/battery/tests/','/platform/run/mod/')
needle='results = await meta.mount(stage, { el, wait,';assert needle in engine
engine=engine.replace(needle,"if(!window.invitedRun || !window.invitedRun.begin(id)) { show('brief'); return; }\n    results = await meta.mount(stage, { observations: window.invitedRun.observations, el, wait,")
engine=engine.replace('  renderResults(id, meta, results);',"  window.invitedRun.end(results);\n  renderResults(id, meta, results);");engine=engine.replace('export function storeHistory(id, record) {','export function storeHistory(id, record) {\n  if (window.invitedRun) return;');engine=engine.replace('export function readHistory(id) {','export function readHistory(id) {\n  if (window.invitedRun) return [];');(out/'engine.js').write_text(engine)
h=(PUBLIC/'instruments/run/index.html').read_text();h=re.sub(r'<link[^>]*https://fonts\.[^>]+>', '',h);h=re.sub(r'<script[^>]*src="(?:/assets/brand/[^"?]+|/assets/battery/experiences\.js)(?:\?[^"<>]*)?"[^>]*></script>','',h);h=h.replace('/assets/battery/engine.js?v=@@V@@','/platform/run/engine.js');h=h.replace('<body>', '<body><section aria-label="Sharing controls" id="share-controls"><p id="sharing-state" role="status">Loading sharing controls…</p><button type="button" id="stop-sharing">Stop sharing</button> <button type="button" id="withdraw">Delete my shared run</button></section>') if '<body>' in h else re.sub(r'(<body\b[^>]*>)',r'\1<section id="share-controls" aria-label="Sharing controls"><p id="sharing-state" role="status"></p><button type="button" id="stop-sharing">Stop sharing</button> <button type="button" id="withdraw">Delete my shared run</button></section>',h,count=1);h=h.replace('<script type="module" src="/platform/run/engine.js', '<script src="/platform/recording.js"></script>\n<script type="module" src="/platform/run/engine.js');(out/'index.html').write_text(h);print('Instrumented real response lists:',len(direct)-1,'direct plus',len(scales),'via one shared scale runner;',len(ids),'total.')
