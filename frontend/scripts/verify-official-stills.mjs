import assert from 'node:assert/strict';
import { existsSync,readdirSync,readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { OFFICIAL_STILLS, ROCKSTAR_SCREENSHOTS } from '../src/data/officialStills.mjs';

assert.equal(new URL(ROCKSTAR_SCREENSHOTS).hostname,'www.rockstargames.com');
const required=['hero','crew','duo','property','guide','car','map','boat','wild','style','weapons','garage','music','shops','tattoos'];
const values=Object.values(OFFICIAL_STILLS);
assert(required.every(key=>OFFICIAL_STILLS[key]),'A website section lost its official cover');
assert(values.every(record=>record.title&&record.alt&&/^\/VI\/_next\/static\/media\/[\w.~-]+\.(?:jpg|jpeg|webp|png)$/i.test(record.file)),'Unreviewed editorial image');
assert.equal(new Set(values.map(record=>record.file)).size,values.length,'Duplicate asset in editorial selection');
const assets=fileURLToPath(new URL('../public/gta-vi-stills/',import.meta.url));
for(const [key,still] of Object.entries(OFFICIAL_STILLS)){
 assert(still.local.length>0,`No local variant for ${key}`);
 for(const variant of still.local)assert(existsSync(join(assets,variant.name)),`Missing image file: ${variant.name}`);
}
const src=fileURLToPath(new URL('../src',import.meta.url));
function check(directory){
 for(const entry of readdirSync(directory,{withFileTypes:true})){
  const file=join(directory,entry.name);
  if(entry.isDirectory())check(file);
  else if(/\.(?:jsx?|mjs|css)$/.test(file))
   assert(!readFileSync(file,'utf8').includes('static.prod-images.emergentagent.com'),`Old generated cover source: ${file}`);
 }
}
check(src);
console.log(values.length+' official GTA VI editorial images, with no remaining generated-cover host.');
