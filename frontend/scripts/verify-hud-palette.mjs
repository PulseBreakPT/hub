import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hudTone} from '../src/lib/hudPalette.mjs';
const cases={'/':'pink','/vehicles/car':'blue','/weapons/best/sniper':'red','/garage/collections':'lime','/locations/vice-dale/foo':'turquoise','/missions/chapter-1':'pink','/gangs/a':'yellow','/radio':'purple','/style/brands':'purple','/wildlife/birds':'green','/encounters':'orange','/characters/a':'lilac','/unknown':'neutral','/vehiclesx':'neutral','/map/3d?x=1':'turquoise'};
const css=readFileSync(new URL('../src/hudPalette.css',import.meta.url),'utf8');
for(const [path,tone] of Object.entries(cases)){assert.equal(hudTone(path),tone,path);assert.ok(css.includes('[data-hud-tone='+tone+']'),tone);}
assert.equal(hudTone('/new-guide','Guides'),'yellow');
assert.equal(hudTone('/new-about','About'),'neutral');
console.log('HUD palette route contracts passed');
