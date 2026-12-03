import assert from 'node:assert/strict';
import { readdirSync,readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { CANONICAL_PAGES,groupLinks } from '../src/lib/site.js';
const source=new URL('../src/',import.meta.url);
function scan(folder){for(const item of readdirSync(folder,{withFileTypes:true})){const path=resolve(folder,item.name);if(item.isDirectory())scan(path);else if(/\.(jsx?|mjs|css)$/.test(item.name)){const text=readFileSync(path,'utf8');assert.ok(!/\bSectionNav\b|section-ribbon|data-testid="section-navigation"/.test(text),path+' still renders the removed horizontal section menu');}}}
scan(decodeURIComponent(source.pathname));
const accessible=new Set(CANONICAL_PAGES.flatMap(p=>groupLinks(p.group).map(x=>x.to)));
for(const page of CANONICAL_PAGES){if(page.type==='chapter'||page.path==='/sitemap')continue;assert.ok(accessible.has(page.path),page.path+' missing from side navigation or institutional directory');}
const app=readFileSync(new URL('../src/App.js',import.meta.url),'utf8');
assert.ok(!app.includes('pageSystem.css'),'Do not load the global inner-page override that regressed Locations and specialized layouts');
console.log('Shared horizontal menus removed; routes remain accessible; original page-specific styles preserved.');

const gangs=CANONICAL_PAGES.find(page=>page.path==='/gangs');
assert.ok(gangs,'Gangs catalogue route missing');
assert.deepEqual(gangs.presentation,{format:'list',view:'list',locked:true,compact:true,columns:1},'Gangs must stay in compact list mode on all devices');

const searchCss=readFileSync(new URL('../src/components/fullscreenSearch.css',import.meta.url),'utf8');
const searchOverlay=readFileSync(new URL('../src/components/SearchOverlay.jsx',import.meta.url),'utf8');
assert.match(searchCss,/\.hub-fullscreen-search\{position:fixed;inset:0/);
assert.match(searchCss,/height:100dvh/);
assert.match(searchCss,/\.fs-search-scroll\{[^}]*overflow-y:auto/);
assert.match(searchOverlay,/aria-label="Jump to"/);
assert.match(searchOverlay,/aria-label="Recent visits"/);
assert.match(searchOverlay,/aria-label="Suggested searches"/);
assert.match(searchOverlay,/aria-label="Recent searches"/);
assert.match(searchOverlay,/aria-label="Best match"/);
assert.match(searchCss,/\.fs-search-count\{[^}]*color:#FFFFFF/);
assert.match(searchOverlay,/clearVisits\(\)/);
assert.match(searchOverlay,/data-testid="search-input"/);
assert.match(searchOverlay,/data-testid="search-overlay-close"/);
console.log('Fullscreen search navigation, history and viewport contracts verified.');

import { searchScore,ranked,recordGroup } from '../src/lib/searchRank.mjs';
assert.equal(searchScore('Banshee','Banshee'),120);
assert.ok(searchScore('banshe','Banshee')>0);
assert.ok(searchScore('banshee','Banshee')>searchScore('banshee','Other car','Banshee'));
assert.ok(searchScore('bansheee','Banshee')>0);
assert.ok(searchScore('banshee','Banshee')>searchScore('bansheee','Banshee'));
assert.equal(searchScore('zzzz','Banshee'),0);
assert.equal(searchScore('cafe','Café'),120);
assert.deepEqual(ranked([{title:'Other',summary:'Banshee'},{title:'Banshee'}],'banshee',e=>e.title,e=>e.summary).map(x=>x.row.title),['Banshee','Other']);
assert.equal(recordGroup({kind:'vehicles',category:'veiculos-armas'}),'Vehicles');
assert.equal(recordGroup({kind:'weapons',category:'veiculos-armas'}),'Weapons');
console.log('Ranked search exact/prefix/typo, category split and count styling verified.');

// The mounted search overlay must not shadow native collection constructors with Lucide icons.
assert.match(searchOverlay,/Map as MapIcon/);
assert.doesNotMatch(searchOverlay,/import\s*\{[^}]*\bMap\s*[,}][^\n]*from ['"]lucide-react/);
assert.match(searchOverlay,/const groups=new Map\(\)/);
console.log('Native Map constructor remains available to the global search overlay.');
