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
