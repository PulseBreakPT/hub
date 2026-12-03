import assert from 'node:assert/strict';
import { readdirSync,readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { CANONICAL_PAGES,groupLinks } from '../src/lib/site.js';
const source=new URL('../src/',import.meta.url);
function scan(folder){for(const item of readdirSync(folder,{withFileTypes:true})){const path=resolve(folder,item.name);if(item.isDirectory())scan(path);else if(/\.(jsx?|mjs|css)$/.test(item.name)){const text=readFileSync(path,'utf8');assert.ok(!/\bSectionNav\b|section-ribbon|data-testid="section-navigation"/.test(text),path+' still renders the removed horizontal section menu');}}}
scan(decodeURIComponent(source.pathname));
const accessible=new Set(CANONICAL_PAGES.flatMap(p=>groupLinks(p.group).map(x=>x.to)));
for(const page of CANONICAL_PAGES){if(page.type==='chapter'||page.path==='/sitemap')continue;assert.ok(accessible.has(page.path),page.path+' missing from side navigation or institutional directory');}
const css=readFileSync(new URL('../src/pageSystem.css',import.meta.url),'utf8');
assert.ok(css.includes('.hub-page-frame:not(.hub-page-home)'),'Homepage must stay outside the inner-page system');
console.log('Shared horizontal menus removed; routes remain accessible; inner-page styling is scoped away from homepage.');
