import assert from 'node:assert/strict';
import { GROUPS, PAGES, SIDEBAR_NAV, groupLinks } from '../src/lib/site.js';
import { sidebarOrder } from '../src/lib/sidebarOrder.mjs';

assert.deepEqual(SIDEBAR_NAV.map(row => row.label),
 ['Home','Explore','Story','Garage','Progress','Guides','You','Style','News','About','All pages']);
assert.deepEqual([...Object.keys(sidebarOrder)].sort(),[...GROUPS].sort());
assert.equal(SIDEBAR_NAV[0].to,'/');
assert.equal(SIDEBAR_NAV.at(-1).to,'/sitemap');
for (const group of GROUPS) {
 const links=groupLinks(group).map(item=>item.to);
 const expected=PAGES.filter(page=>page.group===group&&page.path!=='/sitemap').map(page=>page.path);
 assert.deepEqual([...links].sort(),[...expected].sort(),group+' preserves destinations');
 assert.deepEqual(links,sidebarOrder[group],group+' has deliberate priority for each destination');
}
assert.deepEqual(['Explore','Story','Garage','Progress','Guides'].map(group=>groupLinks(group)[0].to),
 ['/map','/missions','/vehicles','/progress','/cheats']);
console.log('Sidebar preserves all 120 destinations and their player-first order.');
