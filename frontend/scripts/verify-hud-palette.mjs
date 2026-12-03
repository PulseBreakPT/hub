import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hudTone} from '../src/lib/hudPalette.mjs';
const cases={'/':'pink','/vehicles/car':'blue','/weapons/best/sniper':'red','/garage/collections':'lime','/locations/vice-dale/foo':'turquoise','/missions/chapter-1':'pink','/gangs/a':'yellow','/radio':'purple','/style/brands':'purple','/wildlife/birds':'green','/encounters':'orange','/characters/a':'lilac','/unknown':'neutral','/vehiclesx':'neutral','/map/3d?x=1':'turquoise'};
const css=readFileSync(new URL('../src/hudPalette.css',import.meta.url),'utf8');
for(const [path,tone] of Object.entries(cases)){assert.equal(hudTone(path),tone,path);assert.ok(css.includes('[data-hud-tone='+tone+']'),tone);}
assert.equal(hudTone('/new-guide','Guides'),'yellow');
assert.equal(hudTone('/new-about','About'),'neutral');
console.log('HUD palette route contracts passed');

// Every saturated accent must remain readable on the neutral surface.
const lum=hex=>{const c=hex.match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return c[0]*.2126+c[1]*.7152+c[2]*.0722};
for(const tone of ['pink','purple','blue','turquoise','green','yellow','orange','red','lime','lilac','neutral']){
 const match=css.match(new RegExp('--hud-'+tone+':#([0-9a-f]{6});'));
 assert.ok(match,tone);
 const ratio=(lum(match[1])+.05)/(lum('1d1b28')+.05);
 assert.ok(ratio>=4.5,tone+' contrast '+ratio.toFixed(2));
}
