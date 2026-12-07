import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { CHARACTER_EDITORIAL } from '../src/data/characterEditorial.mjs';

const file=new URL('../public/entries.json',import.meta.url);
const written=new Set();
for(const [slug,article] of Object.entries(CHARACTER_EDITORIAL)){
 const [deck,opening,followup,emphasis,source]=article;
 for(const [index,text] of [deck,opening,followup].entries()){
  assert(typeof text==='string'&&text.trim().length>=(index?60:10),slug+': short or missing editorial prose');
  const key=text.trim().toLowerCase().replace(/\s+/g,' ');
  assert(!written.has(key),slug+': duplicate editorial prose');
  written.add(key);
 }
 assert(emphasis&&emphasis.length<=52&&(opening.includes(emphasis)||followup.includes(emphasis)),slug+': invalid selective emphasis');
 if(source)assert.equal(new URL(source).protocol,'https:');
}
if(existsSync(file)){
 const entries=JSON.parse(readFileSync(file,'utf8'));
 const cast=entries.filter(e=>e.category==='personagens'&&e.published&&!e.retired);
 if(cast.length){
  const slugs=new Set(cast.map(e=>e.slug));
  assert(Object.keys(CHARACTER_EDITORIAL).every(slug=>slugs.has(slug)),'An editorial profile does not match a cast record');
  assert.equal(new Set(cast.map(e=>e.summary.trim())).size,cast.length,'Every underlying cast record needs its own text');
  console.log(`${cast.length} cast profiles with unique source records; ${Object.keys(CHARACTER_EDITORIAL).length} extended articles.`);
 }
}
