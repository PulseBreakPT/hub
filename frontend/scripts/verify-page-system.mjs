import assert from 'node:assert/strict';
import { readdirSync,readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { CANONICAL_PAGES,groupLinks,PAGE_BY_PATH } from '../src/lib/site.js';
import { COLLECTION_FAMILIES, featuredSections, markerUrl, missionChapter, recordSurface } from '../src/lib/catalogueSurfaces.mjs';
const source=new URL('../src/',import.meta.url);
function scan(folder){for(const item of readdirSync(folder,{withFileTypes:true})){const path=resolve(folder,item.name);if(item.isDirectory())scan(path);else if(/\.(jsx?|mjs|css)$/.test(item.name)){const text=readFileSync(path,'utf8');assert.ok(!/\bSectionNav\b|section-ribbon|data-testid="section-navigation"/.test(text),path+' still renders the removed horizontal section menu');}}}
scan(decodeURIComponent(source.pathname));
const accessible=new Set(CANONICAL_PAGES.flatMap(p=>groupLinks(p.group).map(x=>x.to)));
for(const page of CANONICAL_PAGES){if(page.type==='chapter'||page.path==='/sitemap')continue;assert.ok(accessible.has(page.path),page.path+' missing from side navigation or institutional directory');}
const app=readFileSync(new URL('../src/App.js',import.meta.url),'utf8');
assert.ok(!app.includes('pageSystem.css'),'Do not load the global inner-page override that regressed Locations and specialized layouts');
console.log('Shared horizontal menus removed; routes remain accessible; original page-specific styles preserved.');

const gangs=PAGE_BY_PATH['/gangs'];
assert.equal(gangs.presentation.view,'grid','Faction overview is a visual directory; its operations remain compact.');
for(const path of ['/vehicles','/weapons','/characters','/activities','/garage/free-cars','/garage/collections','/vehicles/scans','/wildlife/study','/style/clothes'])assert.equal(PAGE_BY_PATH[path].presentation.view,'grid',path);
for(const path of ['/missions/all','/side-missions','/encounters','/trophies','/challenges','/collectibles/flamingos','/collectibles/playlists','/activities/racing','/guides','/collectibles/cards/sets','/shops','/properties','/style/stores','/patches','/fixes'])assert.equal(PAGE_BY_PATH[path].presentation.view,'list',path);
for(const path of ['/vehicles','/weapons','/characters','/wildlife','/garage/free-cars'])assert.equal(PAGE_BY_PATH[path].presentation.columns,2,path);
assert.equal(recordSurface('/guides',{category:'guias'},'list').media,'none');
assert.equal(recordSurface('/collectibles/diving',{category:'collectibles',diving_kind:'Kenton sets'},'list').media,'none');
assert.ok(CANONICAL_PAGES.filter(p=>p.type==='catalogue').every(p=>p.presentation.locked===true));
const categorySource=readFileSync(new URL('../src/pages/Category.jsx',import.meta.url),'utf8');
const vehicleSource=readFileSync(new URL('../src/pages/VehicleCatalogue.jsx',import.meta.url),'utf8');
for(const component of [categorySource,vehicleSource])assert.doesNotMatch(component,/catalogue-grid|catalogue-list|params\.get\(['"]view['"]\)/);
assert.equal(PAGE_BY_PATH['/style/tattoos'].presentation.view,'list');
assert.equal(recordSurface('/style/tattoos',{category:'style',sub_group:'Tattoos'},'list').action,'inline');
assert.equal(recordSurface('/characters',{category:'personagens'},'grid').media,'verified');
const mission={category:'story-missions',chapter:2};
assert.deepEqual(recordSurface('/missions/all',mission,'list'),{media:'none',action:'static'});
assert.equal(missionChapter(mission),'Chapter 2');
assert.equal(recordSurface('/trophies',{category:'trofeus'},'list').action,'inline');
assert.equal(recordSurface('/challenges',{category:'challenges'},'list').action,'inline');
assert.equal(recordSurface('/challenges',{category:'challenges',items:['Verified step']},'list').action,'guide');
assert.equal(recordSurface('/collectibles/diving',{category:'collectibles',diving_kind:'Kenton sets'},'list').action,'detail');
assert.equal(recordSurface('/collectibles/flamingos',{category:'collectibles',flamingo_slot:3},'list').action,'inline');
assert.equal(recordSurface('/locations',{category:'locations'},'list').action,'map');
assert.equal(recordSurface('/locations',{category:'mapa'},'grid').action,'detail');
assert.equal(markerUrl({source_id:'example',source_map:{url:'https://gtatown.com/locations/example',x:'24000',y:'39000'}}),'https://gtatown.com/map?m=example');
assert.equal(markerUrl({source_id:'example',source_map:{url:'https://example.com/locations/example',x:1,y:2}}),null);
assert.equal(recordSurface('/encounters',{category:'encounters'},'list').action,'inline');
assert.equal(recordSurface('/side-missions',{category:'side-missions'},'list').action,'static');
assert.equal(recordSurface('/properties',{category:'propriedades'},'list').mapShortcut,true);
assert.equal(recordSurface('/brands',{category:'brands',sub_group:'Fashion'},'list').action,'static');
assert.equal(recordSurface('/brands',{category:'brands',sub_group:'Automotive'},'list').action,'detail');
assert.deepEqual(featuredSections('/characters',[{sub_group:'Minor characters'},{sub_group:'Protagonists'},{sub_group:'Main cast'}],'grid').map(x=>x.label),['Protagonists','Main cast','Minor characters']);
assert.equal(featuredSections('/gangs',[{sub_group:'Street gang',gang_standard_operations:3}],'grid')[0].label,'Gangs with tracked operations');
const pin='https://gtatown.com/locations/shop-one';
assert.equal(markerUrl({source_map:{url:pin,x:1000,y:500},sources:[pin]}),'https://gtatown.com/map?m=shop-one');
assert.equal(markerUrl({source_map:{url:pin,x:1000,y:500},sources:[]}),null);
assert.ok(COLLECTION_FAMILIES.every(path=>PAGE_BY_PATH[path]));
console.log('Catalogue surface contracts verified: visual browse, compact checklists, no mission or trophy click-through.');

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

await import("./verify-radio-editorial.mjs");

await import("./verify-character-editorial.mjs");
