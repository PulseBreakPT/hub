// Retain the existing CI entry point, now verifying the restored palette and shared navigation.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {navigationContext} from '../src/lib/navigationContext.mjs';
import {PAGES,canonicalPath} from '../src/lib/site.js';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const colors=read('../src/index.css');
for(const [token,value] of Object.entries({navy:'#0b0d1a',indigo:'#0f1020',plum:'#392943',pink:'#ffbfd0',cream:'#fff9cb',muted:'#b9b0d0'})){
 assert.ok(colors.includes('--'+token+': '+value+';'),token+' original colour changed');
}
assert.ok(!read('../src/index.js').includes('hudPalette.css'));
const chrome=read('../src/components/Chrome.jsx');
assert.ok(!chrome.includes('weaponDetailPath'));
assert.equal((chrome.match(/data-testid="mobile-tab-bar"/g)||[]).length,1);
assert.equal((chrome.match(/data-testid="site-header"/g)||[]).length,1);
for(const [path,label,tab] of [['/','Home',null],['/weapons/island-poacher-ff-50','Garage','/garage'],['/vehicles/car','Garage','/garage'],['/locations/vice-city','Explore','/map'],['/map/3d','Explore','/map'],['/track','Progress','/progress'],['/style/clothes','Style','/style'],['/guides','Guides','/guides'],['/characters/a','Story',null],['/workspace','You',null]]){
 const context=navigationContext(canonicalPath(path),PAGES);
 assert.equal(context.label,label,path);
 assert.equal(context.tab,tab,path);
}
console.log('Original palette, shared chrome and canonical navigation contracts verified.');
