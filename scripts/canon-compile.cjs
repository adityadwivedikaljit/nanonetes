// Offline NDJSON compiler worker. No source is evaluated in Node. Invoked by canon-import.py.
'use strict';
const {createRequire}=require('node:module'), {join}=require('node:path'), {Script}=require('node:vm');
const loaders=[require,createRequire(join(require('node:os').homedir(),'.npm-global/lib/node_modules/openclaw/package.json'))];
let ts; for(const load of loaders){try{ts=load(process.env.CANON_TYPESCRIPT || 'typescript');if(ts.version==='6.0.3')break;}catch{}}
if(ts?.version!=='6.0.3')throw Error('Set CANON_TYPESCRIPT to the local TypeScript 6.0.3 module; no network installation is performed.');
const sf=s=>ts.createSourceFile('component.ts',s,ts.ScriptTarget.ES2022,true);
function compile({id,source}){
  const notes=[];
  // Only repair three known generator syntax errors. Byte-exact TS remains in the private archive.
  if(sf(source).parseDiagnostics.length){
    for(const [label,re,replace] of [
      ['escaped AbortSignal braces',/\{\{ signal \}\}/g,'{ signal }'],
      ['nested selector quotes',/"\[data-state-label\], button, \[role="tab"\], a"/g,"'[data-state-label], button, [role=\"tab\"], a'"],
      ['statements emitted inside token object',/setTokens\(root, \{\s*((?:root\.style\.setProperty\([^\n]+\);\s*)+)\}\);/g,'$1']]){
      const fixed=source.replace(re,replace);if(fixed!==source){notes.push(label);source=fixed;}
    }
  }
  if(id==='21st-dev__ui__feedback-slider__2564'){
    const decl='const stage = root.closest<HTMLElement>(".c-stage") ?? root;';
    if(source.split(decl).length===3){source=source.slice(0,source.lastIndexOf(decl))+source.slice(source.lastIndexOf(decl)+decl.length);notes.push('deduplicated identical stage constant');}
  }
  let tree=sf(source);if(tree.parseDiagnostics.length)throw Error(id+': '+ts.flattenDiagnosticMessageText(tree.parseDiagnostics[0].messageText,' '));
  // HTML permits IDs beginning with digits; CSS '#8bit-…' is not a valid selector. Limit
  // repair to actual selector-call literal arguments, before inference as well as emit.
  const idFixes=[];function numeric(n){if(ts.isCallExpression(n)&&ts.isPropertyAccessExpression(n.expression)&&['querySelector','querySelectorAll','matches','closest'].includes(n.expression.name.text)){
    const a=n.arguments[0];if(a&&ts.isStringLiteral(a)&&/^#[0-9][\w-]*$/.test(a.text))idFixes.push([a.getStart(tree),a.end,JSON.stringify('[id="'+a.text.slice(1)+'"]')]);
  }ts.forEachChild(n,numeric);}numeric(tree);
  if(idFixes.length){for(const [a,b,v] of idFixes.reverse())source=source.slice(0,a)+v+source.slice(b);tree=sf(source);notes.push('escaped digit-leading DOM ID selectors');}
  const patches=[],seen=new Set();let mount;
  function omit(n){patches.push([n.getStart(tree),n.end,'']);}
  for(const n of tree.statements){
    if(ts.isImportDeclaration(n)||ts.isImportEqualsDeclaration(n)||ts.isExportDeclaration(n)&&n.moduleSpecifier)throw Error(id+': unsupported imported dependency');
    if(ts.isExportAssignment(n)||ts.isExportDeclaration(n)){omit(n);continue;}
    if(ts.isFunctionDeclaration(n)&&n.body){let name=n.name.text;if(seen.has(name)){
      if(!['21st-dev__ui__controls__15594','21st-dev__ui__cobe-globe-flights__7690'].includes(id))throw Error(id+': unexpected duplicate function '+name);
      notes.push('kept first component-specific implementation of '+name);omit(n);continue;
    }seen.add(name);if(name==='mountComponent')mount=n;}
    if(ts.isIfStatement(n)&&/\b(?:mountComponent|mountAll|autoMount|boot)\b/.test(n.getText(tree))){omit(n);notes.push('removed standalone auto-boot');continue;}
    for(const m of n.modifiers||[]){if([ts.SyntaxKind.ExportKeyword,ts.SyntaxKind.DefaultKeyword].includes(m.kind))omit(m);}
  }
  if(!mount||!mount.parameters.length||mount.parameters.slice(1).some(q=>!q.questionToken&&!q.initializer))throw Error(id+': unrecognized required mount arguments');
  const param=mount.parameters[0],name=param.name.getText(tree);
  const stage=name!=='root'||param.getText(tree).includes('.c-stage')||source.includes('const stage = root ?? document.querySelector')||source.includes('const scope = resolveRoot(root)');
  const selectors=new Set();
  function visit(n){if(ts.isCallExpression(n)&&ts.isPropertyAccessExpression(n.expression)&&n.expression.expression.getText(tree)===name&&['querySelector','querySelectorAll'].includes(n.expression.name.text)){
    const arg=n.arguments[0];if(arg&&ts.isStringLiteral(arg)&&!arg.text.includes(':scope'))selectors.add(arg.text);
  }ts.forEachChild(n,visit);}visit(mount.body);
  for(const [a,b,v] of patches.sort((x,y)=>y[0]-x[0]))source=source.slice(0,a)+v+source.slice(b);
  const result=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,removeComments:true},reportDiagnostics:true});
  if(result.diagnostics?.length)throw Error(id+': '+ts.flattenDiagnosticMessageText(result.diagnostics[0].messageText,' '));
  // Most originals use .c-root. Some query for the root itself as a descendant (including
  // by class other than c-root), while others explicitly take stage/host/target.
  const rootChoice=stage?'stage':`component && !${JSON.stringify([...selectors])}.some(s => component.matches(s) && !component.querySelector(s)) ? component : stage`;
  const js=`function mountComponent(root) {\n"use strict";\nconst stage = root.matches('.c-stage') ? root : root.querySelector('.c-stage') || root;\nconst component = stage.matches('.c-root') ? stage : stage.querySelector('.c-root');\nconst target = ${rootChoice};\nconst value = (() => {\n${result.outputText}\nreturn mountComponent;\n})()(target);\nlet live = true;\nreturn function teardown() { if (!live) return; live = false; if (typeof value === 'function') return value(); for (const key of ['destroy','teardown','dispose','unmount','cleanup','disconnect']) if (typeof value?.[key] === 'function') return value[key](); };\n}`;
  new Script(js,{filename:id});return {js,notes};
}
module.exports={compile};
if(require.main===module)require('node:readline').createInterface({input:process.stdin,crlfDelay:Infinity}).on('line',line=>{try{process.stdout.write(JSON.stringify(compile(JSON.parse(line)))+'\n');}catch(e){console.error(e.stack);process.exit(1);}});
