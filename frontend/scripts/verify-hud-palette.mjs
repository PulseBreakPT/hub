// Retain the existing CI entry point, now verifying the restored palette and shared navigation.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {navigationContext,playerDockTab,companionDockTab} from '../src/lib/navigationContext.mjs';
import {PAGES,canonicalPath} from '../src/lib/site.js';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const colors=read('../src/index.css');
for(const [token,value] of Object.entries({navy:'#0b0d1a',indigo:'#0f1020',plum:'#392943',pink:'#ffbfd0',cream:'#e2e2e7',muted:'#b9b0d0'})){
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

// Content colours are neutral; the fullscreen menu still uses its original tokens.
for (const [token,value] of Object.entries({'white-reading':'#FFFFFF','gray-reading':'#b7b7c2','ui-heading':'var(--white-reading)','ui-title':'var(--white-reading)','ui-text':'var(--white-reading)','ui-muted':'var(--gray-reading)'})) {
 assert.ok(colors.includes('--'+token+': '+value+';'),token+' is not mapped correctly');
}
const menuCss=read('../src/components/fullscreenMenu.css');
assert.ok(menuCss.includes('background:var(--indigo); color:var(--lav)'));
assert.ok(menuCss.includes('color:var(--muted)'));
const tailwind=read('../tailwind.config.js');
assert.ok(tailwind.includes("role('ui-text')") && tailwind.includes("role('ui-muted')"));
console.log('Neutral reading roles, original menu and Tailwind palette verified.');

// Guard the new neutral accent and its contrast on dark surfaces.
const lum=hex=>{const [r,g,b]=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b;};
for(const bg of ['#0f1020','#392943','#0b0d1a']) assert.ok((lum('#e2e2e7')+.05)/(lum(bg)+.05)>=7,'Pearl gray contrast '+bg);
for(const path of ['../src/index.css','../src/App.css','../src/pages/ProgressPage.jsx']) assert.doesNotMatch(read(path),/#(?:fff9cb|fff5ba|f5e7a0|ead59c)\b/i,path+' old yellow accent');

// Premium sources must stay connected to the actual product, not just configured.
for (const [file, component] of [['../src/pages/Home.jsx','BlurText'],['../src/pages/PersonalDashboard.jsx','NumberTicker'],['../src/pages/Workspace.jsx','AutosizeTextarea'],['../src/components/kit.jsx','<Button']]) assert.ok(read(file).includes(component),file+' missing premium adapter');

// Ensure the requested component set is available without a second UI runtime.
for (const name of ["accordion","alert","alert-dialog","aspect-ratio","attachment","avatar","badge","breadcrumb","bubble","button","button-group","calendar","card","carousel","chart","checkbox","code-block","collapsible","combobox","command","context-menu","data-table","date-picker","dialog","direction","drawer","dropdown-menu","empty","field","hover-card","input","input-group","input-otp","item","kbd","label","marker","menubar","message","message-scroller","native-select","navigation-menu","pagination","popover","progress","questionnaire","radio-group","resizable","scroll-area","select","separator","sheet","sidebar","skeleton","slider","spinner","switch","table","tabs","textarea","toast","toggle","toggle-group","tooltip","trace","typography"]) assert.ok(read('../src/components/ui/'+name+'.jsx').length>0,'Missing UI component '+name);

// React Bits adapters are connected, bounded and opt out via OS and site motion settings.
const rbMotion=read('../src/cinemaMotion.css');
for(const effect of ['rb-menu-in','rb-sheen','rb-title-in','rb-dossier-art','rb-animated-list']) assert.ok(rbMotion.includes(effect),'Missing motion effect '+effect);
assert.ok(rbMotion.includes('prefers-reduced-motion:reduce'));
assert.ok(read('../src/pages/Home.jsx').includes('<DecryptedText'));
assert.ok(read('../src/components/Chrome.jsx').includes('rb-staggered-menu'));
assert.ok(read('../src/components/premium/surfaceMotion.js').includes('cancelAnimationFrame'));

import { homeFeeds } from '../src/lib/homeFeed.mjs';
const home=read('../src/pages/Home.jsx');
for(const section of ['home-main-menu','home-jump','home-updates','home-recent','featured-progress-card'])assert.ok(home.includes(section),section+' missing');
for(const removed of ['home-regions','home-vehicles','home-characters','home-trophies','home-synopsis','Explore the catalogue'])assert.ok(!home.includes(removed),'Duplicate homepage section '+removed);
const mainLinks=home.slice(home.indexOf('const sections='),home.indexOf('function Feed'));
const quickLinks=home.slice(home.indexOf('const shortcuts='),home.indexOf('const scenes='));
assert.equal([...mainLinks.matchAll(/\['\//g)].length,7);
assert.equal([...quickLinks.matchAll(/\['\//g)].length,8);
for(const path of ['/map','/vehicles','/weapons','/characters','/missions','/trophies','/collectibles','/radio'])assert.ok(quickLinks.includes("'"+path+"'"),path);
const feedFixture=homeFeeds([{slug:'real',title:'New record',category:'personagens',added_at:'2026-12-01'},{slug:'checked',title:'Old reviewed',category:'personagens',checked_at:'2026-12-03'},{slug:'spoiler',title:'Hidden',category:'personagens',spoiler:true,added_at:'2026-12-03'},{slug:'n',title:'News',category:'noticias',date:'2026-12-02'}]);
assert.deepEqual(feedFixture.recent.map(x=>x.entry.slug),['real']);
assert.equal(feedFixture.recentTitle,'Recently added');
assert.deepEqual(feedFixture.news.map(x=>x.entry.slug),['n']);
assert.equal(homeFeeds([{slug:'r',title:'Reviewed',checked_at:'2026-12-03'}]).recentTitle,'Recently reviewed');
console.log('Compact homepage: seven menu entries, eight shortcuts and truthful dated feeds verified.');

const dock=chrome.slice(chrome.indexOf('const TABS=['),chrome.indexOf('export const MobileTabBar'));
assert.deepEqual([...dock.matchAll(/to:'([^']+)'/g)].map(x=>x[1]),['/','/map','/explore','/progress','/workspace']);
assert.ok(chrome.includes('companionDockTab(path,PAGES)'));
for(const [path,tab] of [['/map/3d','/map'],['/locations/vice-city','/map'],['/vehicles/car','/explore'],['/weapons/example','/explore'],['/missions/chapter-1','/explore'],['/progress','/progress'],['/checklist','/progress'],['/workspace','/workspace'],['/characters/a','/explore'],['/','/']])assert.equal(companionDockTab(path,PAGES),tab,path);
const dockCss=read('../src/components/unifiedNavigation.css');
assert.match(dockCss,/grid-template-columns:repeat\(5,minmax\(0,1fr\)\)/);
assert.match(colors,/--chrome-dock-space:96px/);
assert.match(dockCss,/font:800 clamp/);
assert.match(dockCss,/\.mobile-dock\.unified-dock a\s*\{[^}]*min-height:52px/);
console.log('Five player destinations, nested route selection, editorial type and dock clearance verified.');

// Primary reading roles and secondary text must remain legible on dark surfaces.
for(const bg of ['#0f1020','#392943','#0b0d1a']){
 assert.ok((lum('#ffffff')+.05)/(lum(bg)+.05)>=7,'Pure white reading contrast '+bg);
 assert.ok((lum('#b7b7c2')+.05)/(lum(bg)+.05)>=4.5,'Secondary text contrast '+bg);
}
assert.match(read('../src/guideSystem.css'),/\.directory-card-copy>p/);
assert.match(read('../src/components/fullscreenSearch.css'),/\.fs-search-count\{[^}]*color:#FFFFFF/);
console.log('Pure-white reading hierarchy and dark-surface contrast verified.');

// Evaluate the actual token values, including sRGB mix and alpha compositing.
const tokenMap=Object.fromEntries([...colors.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(m=>[m[1],m[2].trim()]));
const resolveColor=(value,depth=0)=>{
 assert.ok(depth<12,'Cyclic color token '+value);
 const v=value.trim(),ref=v.match(/^var\(--([\w-]+)\)$/);
 if(ref){assert.ok(tokenMap[ref[1]],ref[1]+' missing');return resolveColor(tokenMap[ref[1]],depth+1);}
 const mix=v.match(/^color-mix\(in srgb, (var\(--[\w-]+\)) (\d+)%, (var\(--[\w-]+\))\)$/);
 if(mix){const a=resolveColor(mix[1],depth+1),b=resolveColor(mix[3],depth+1),p=Number(mix[2])/100;return a.map((n,i)=>n*p+b[i]*(1-p));}
 assert.match(v,/^#[0-9a-f]{6}$/i);return v.slice(1).match(/../g).map(n=>parseInt(n,16)/255);
};
const luma=rgb=>rgb.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,n,i)=>sum+n*[.2126,.7152,.0722][i],0);
const ratio=(a,b)=>{const x=luma(a),y=luma(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
const pairs=[];
for(const bg of ['ui-bg','ui-panel','ui-raised','ui-hover','navy','violet']){
 for(const [fg,min] of [['ui-text',7],['ui-title',7],['ui-heading',7],['ui-muted',4.5],['ui-placeholder',4.5],['ui-disabled',4.5],['ui-icon',3],['ui-focus-ring',3],['ui-accent',4.5]]){
 const actual=ratio(resolveColor('var(--'+fg+')'),resolveColor('var(--'+bg+')'));assert.ok(actual>=min,fg+' on '+bg+': '+actual.toFixed(2)+' < '+min);pairs.push([fg,bg,actual.toFixed(2)]);
 }
}
for(const bg of ['ui-bg','ui-panel','ui-raised','ui-hover'])assert.ok(ratio(resolveColor('var(--ui-control-border)'),resolveColor('var(--'+bg+')'))>=3,'Control border on '+bg);
for(const bg of ['pink','peach','lime','coral'])assert.ok(ratio(resolveColor('var(--ui-on-accent)'),resolveColor('var(--'+bg+')'))>=4.5,'Accent foreground '+bg);
assert.ok(ratio(resolveColor('var(--ui-on-image)'),resolveColor('var(--ui-image-backplate)'))>=7);
assert.ok(read('../src/index.js').includes('visualContrast.css'));
console.table(pairs.map(([role,surface,contrast])=>({role,surface,contrast})));

import {initialScrollChrome,scrollChrome} from '../src/lib/scrollChrome.mjs';
let sc=scrollChrome(initialScrollChrome,0);assert.equal(sc.top,true);
sc=scrollChrome(sc,50);assert.equal(sc.top,false);assert.equal(sc.dock,false);
const stable=sc;sc=scrollChrome(sc,54);assert.equal(sc.top,stable.top);assert.equal(sc.dock,stable.dock);assert.equal(sc.anchor,stable.anchor);
sc=scrollChrome(sc,30);assert.equal(sc.top,false);assert.equal(sc.dock,true);
sc=scrollChrome(sc,80);assert.equal(sc.dock,false);
sc=scrollChrome(sc,0);assert.equal(sc.top,true);assert.equal(sc.dock,true);
assert.match(chrome,/data-testid="menu-open-btn"/);
assert.match(read("../src/cinematicRebuild.css"),/\.cr-app \.cr-header\{position:sticky/);
assert.match(read("../src/cinematicRebuild.css"),/\.cr-app \.cr-dock\{display:block/);
assert.match(dockCss,/data-scroll-chrome=compact/);
console.log('Legacy scroll thresholds and persistent navigation contracts verified.');

// Cinematic Glass 2.0: check complete semantic levels and shared adapter wiring.
const materialCss=read('../src/glassMaterials.css');
for(let level=0;level<=5;level++){
 for(const role of ['background','foreground','opacity','blur','saturation','border','highlight','shadow','elevation','radius','fallback']){
  assert.ok(colors.includes('--glass-g'+level+'-'+role+':'),'Missing glass token G'+level+' '+role);
 }
 assert.ok(materialCss.includes('[data-glass="g'+level+'"]'),'Missing material selector G'+level);
}
for(const [file,role] of Object.entries({select:'glass-dropdown',dialog:'glass-dialog','alert-dialog':'glass-dialog','dropdown-menu':'glass-dropdown','context-menu':'glass-dropdown',popover:'glass-popover','hover-card':'glass-popover',menubar:'glass-dropdown',button:'glass-button',card:'glass-card',input:'glass-input',textarea:'glass-input',tabs:'glass-tabs',tooltip:'glass-tooltip',sheet:'glass-sheet'})){
 assert.ok(read('../src/components/ui/'+file+'.jsx').includes(role),'Missing glass role on '+file);
}
for(const preference of ['prefers-reduced-motion','prefers-reduced-transparency','prefers-contrast','forced-colors']) assert.ok(materialCss.includes(preference));
console.log('Six cinematic glass token levels, shared component adapters and preference contracts verified.');
