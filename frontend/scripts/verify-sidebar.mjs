import assert from 'node:assert/strict';
import { GROUPS,PAGES,CANONICAL_PAGES,SIDEBAR_NAV,groupLinks,canonicalPath,PAGE_BY_PATH,selectEntries } from '../src/lib/site.js';
import { sidebarOrder } from '../src/lib/sidebarOrder.mjs';
import { REDIRECTS,routeProfile,HUB_DESTINATIONS,documentedFree } from '../src/lib/routeProfiles.mjs';
assert.equal(PAGES.length,new Set(PAGES.map(p=>p.path)).size);
assert.deepEqual(SIDEBAR_NAV.map(row=>row.label),['Home','Explore','Story','Garage','Progress','Guides','Style','News','Media','You','All pages']);
assert.deepEqual([...Object.keys(sidebarOrder)].sort(),[...GROUPS].sort());
for(const group of GROUPS){assert.deepEqual(groupLinks(group).map(x=>x.to),sidebarOrder[group],group);for(const path of sidebarOrder[group])assert.ok(PAGE_BY_PATH[path]);}
for(const p of PAGES){assert.ok(routeProfile(p).format,p.path);assert.ok(PAGE_BY_PATH[canonicalPath(p.path)],p.path);}
for(const [path,target] of Object.entries(REDIRECTS)){assert.equal(canonicalPath(path),target);assert.ok(!CANONICAL_PAGES.some(p=>p.path===path));}
for(const paths of Object.values(HUB_DESTINATIONS)){assert.equal(paths.length,new Set(paths).size);for(const path of paths)assert.ok(PAGE_BY_PATH[path],path);}
assert.equal(selectEntries([{slug:'a',category:'personagens'},{slug:'a',category:'personagens'}],PAGE_BY_PATH['/characters']).length,1);
assert.equal(documentedFree({vehicle_locations:[{description:'Unknown location'}]}),false);
assert.equal(documentedFree({facts:[['Price','$0']]}),true);
assert.equal(PAGE_BY_PATH['/trophies'].presentation.locked,true);
console.log('Route contracts, curated navigation, redirects, duplicate IDs and free acquisition evidence verified.');

import { buildMenuCounts } from '../src/lib/menuCounts.mjs';
import { readFileSync } from 'node:fs';
const fixture=[
 {slug:'v1',category:'veiculos-armas',kind:'vehicles',published:true},
 {slug:'v1',category:'veiculos-armas',kind:'vehicles',published:true},
 {slug:'w1',category:'veiculos-armas',kind:'weapons',published:true},
 {slug:'archived',category:'veiculos-armas',kind:'vehicles',published:false},
 {slug:'g1',category:'gangues',published:true},
 {slug:'g2',category:'gangues',published:true},
 {slug:'c1',category:'personagens',published:true,facts:[['Voice actor','Actor']]},
 {slug:'c2',category:'personagens',published:true,spoiler:true,facts:[['Voice actor','Actor']]},
 {slug:'region',category:'mapa',published:true},
];
const counts=buildMenuCounts(SIDEBAR_NAV,fixture,{spoilers:false});
assert.equal(counts.pageCounts.get('/vehicles'),1);
assert.equal(counts.pageCounts.get('/gangs'),2);
assert.equal(counts.pageCounts.get('/characters'),1);
assert.equal(counts.pageCounts.get('/cast'),1);
assert.equal(counts.groupCounts.get('Garage'),2,'Overlapping vehicle catalogues must not be summed');
assert.equal(counts.pageCounts.get('/map'),1);
assert.equal(buildMenuCounts(SIDEBAR_NAV,null,{}).pageCounts.has('/vehicles'),false);
const css=readFileSync(new URL('../src/components/fullscreenMenu.css',import.meta.url),'utf8');
assert.match(css,/inset:0; width:100%/);
assert.match(css,/height:100dvh/);
assert.match(css,/overflow-y:auto/);
console.log('Fullscreen menu and deduplicated record counts verified.');
