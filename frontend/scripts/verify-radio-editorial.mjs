import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { RADIO_EDITORIAL } from '../src/data/radioEditorial.mjs';

const entriesPath=new URL('../public/entries.json',import.meta.url);
const written=new Set();
for(const [slug,article] of Object.entries(RADIO_EDITORIAL)){
 assert.equal(article.length,3,slug+': headline and two paragraphs required');
 for(const [index,text] of article.entries()){
  assert(typeof text==='string'&&text.trim().length>=(index?65:10),slug+': incomplete editorial copy');
  const key=text.trim().toLowerCase().replace(/\s+/g,' ');
  assert(!written.has(key),slug+': reused editorial copy');
  written.add(key);
 }
}
if(existsSync(entriesPath)){
 const entries=JSON.parse(readFileSync(entriesPath,'utf8'));
 const stations=entries.filter(e=>e.category==='radio'&&e.radio_source&&e.published&&!e.retired);
 if(stations.length){
  assert.deepEqual(stations.map(x=>x.slug).sort(),Object.keys(RADIO_EDITORIAL).sort(),'Every published radio entry needs original copy');
 }
}
console.log(`${Object.keys(RADIO_EDITORIAL).length} radio articles with unique headlines and prose.`);
