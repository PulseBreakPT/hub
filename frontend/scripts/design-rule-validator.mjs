import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../../',import.meta.url));
const policy=JSON.parse(fs.readFileSync(path.join(root,'design/rules.json'),'utf8'));
const src=path.join(root,'frontend/src');
const findings=[],add=(severity,rule,file,detail)=>findings.push({severity,rule,file,detail});
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);
const css=walk(src).filter(p=>p.endsWith('.css'));
const postcss=(await import('postcss')).default;
const tokens=new Map(),refs=new Map();
for(const file of css){
 const s=fs.readFileSync(file,'utf8'),rel=path.relative(root,file);
 for(const m of s.matchAll(/--([\w-]+)\s*:\s*([^;{}]+)[; }]/g)){if(!tokens.has(m[1]))tokens.set(m[1],new Set());tokens.get(m[1]).add(m[2].trim());}
 for(const m of s.matchAll(/var\(--([\w-]+)(\s*,)?/g)){if(!m[2]){if(!refs.has(m[1]))refs.set(m[1],new Set());refs.get(m[1]).add(rel);}}
 const ast=postcss.parse(s,{from:file});
 ast.walkRules(rule=>{const seen=new Map();rule.walkDecls(decl=>{const key=decl.prop+'='+decl.value;if(seen.has(key))add('Suggestion','17',rel,'Repeated declaration '+key+' in '+rule.selector);seen.set(key,true);});});
 const literals=[...s.matchAll(/(?:^|[;{])\s*(color|background-color|border-color)\s*:\s*(#[0-9a-f]{3,8})\b/gi)];
 for(const m of literals)add('Warning','05',rel,'Literal '+m[1]+': '+m[2]+'; review approved palette/exception');
 for(const m of s.matchAll(/(?:^|[;{])\s*(gap|padding|margin)\s*:\s*(\d+)px\s*(?=[;}])/g))if(Number(m[2])%4!==0&&Number(m[2])!==6)add('Suggestion','03',rel,'Non-rhythm '+m[1]+': '+m[2]+'px');
}
for(const [token,files] of refs)if(!tokens.has(token)&&!token.startsWith('radix-')&&!token.startsWith('rb-'))add('Warning','17',[...files].join(', '),'Unresolved static token --'+token+'; may be supplied by runtime or vendor');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const index=read('frontend/src/index.css');
for(const [name,value] of Object.entries({navy:'#0b0d1a',indigo:'#0f1020',plum:'#392943',pink:'#ffbfd0','white-reading':'#FFFFFF'}))if(!index.includes('--'+name+': '+value+';'))add('Critical','29','frontend/src/index.css','Protected palette token '+name+' changed');
for(const name of ['ui-text','ui-muted','ui-title','ui-control-border','motion-press','motion-control','motion-panel','motion-scene','control-touch','reading-measure','hub-overlay-width','chrome-dock-space','z-header','z-search'])if(!tokens.has(name))add('Critical','17','frontend/src/index.css','Missing token '+name);
if(policy.rules.length!==30||new Set(policy.rules.map(r=>r.id)).size!==30||policy.categories.reduce((n,x)=>n+x.weight,0)!==100)add('Critical','26','design/rules.json','Invalid rule or score registry');
for(const file of ['DESIGN_CONSTITUTION.md','AGENTS.md'])if(!fs.existsSync(path.join(root,file)))add('Critical','26',file,'Required constitution/agent instructions missing');
const chrome=read('frontend/src/components/Chrome.jsx');
for(const id of ['site-header','mobile-tab-bar','menu-open-btn','search-open-btn'])if(!chrome.includes('data-testid="'+id+'"'))add('Critical','14','frontend/src/components/Chrome.jsx','Missing '+id);
const report={schema:1,cssFiles:css.length,tokenCount:tokens.size,ruleCount:policy.rules.length,findings};
const out=path.join(root,'design-evidence');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'source.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify({cssFiles:css.length,tokens:tokens.size,rules:policy.rules.length,counts:Object.fromEntries(['Critical','Error','Warning','Suggestion'].map(s=>[s,findings.filter(f=>f.severity===s).length]))},null,2));
for(const f of findings.filter(f=>['Critical','Error'].includes(f.severity)))console.error(f);
assert.ok(!findings.some(f=>['Critical','Error'].includes(f.severity)),'Design rule source gate failed');
