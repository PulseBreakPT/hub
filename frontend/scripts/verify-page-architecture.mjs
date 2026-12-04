import assert from 'node:assert/strict';
import { CANONICAL_PAGES, PAGE_BY_PATH } from '../src/lib/site.js';
import { ARCHITECTURE, HUB_SECTIONS, relatedRoutes, specializedFacets, matchesRankingClass, completionState } from '../src/lib/pageArchitecture.mjs';
for(const p of CANONICAL_PAGES)assert.ok(ARCHITECTURE[p.path],p.path+' missing architecture');
for(const [path,sections] of Object.entries(HUB_SECTIONS)){assert.ok(PAGE_BY_PATH[path]);for(const [,paths] of sections)for(const p of paths)assert.ok(PAGE_BY_PATH[p],p);}
for(const p of CANONICAL_PAGES)for(const path of relatedRoutes(p.path))assert.ok(PAGE_BY_PATH[path],path);
assert.equal(matchesRankingClass({sub_group:'Assault Rifle'},'firearm'),true);
assert.equal(matchesRankingClass({sub_group:'Melee'},'firearm'),false);
assert.equal(matchesRankingClass({sub_group:'Sniper Rifle'},'sniper'),true);
assert.equal(matchesRankingClass({sub_group:'Motorcycles'},'motorcycle'),true);
const rows=[{facts:[['Protagonist','Jason']]},{spoiler:true,facts:[['Protagonist','Lucia']]}];
assert.deepEqual(specializedFacets('/missions/all',rows,false).find(f=>f.key==='protagonist').options,['All','Jason']);
assert.equal(completionState({slug:'a',total:3},{counts:{a:2},checks:{a:true}}),false);
console.log('Route architecture, contextual destinations, spoiler-safe facets and ranking classes verified.');
