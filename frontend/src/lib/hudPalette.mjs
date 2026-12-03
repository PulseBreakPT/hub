// Route-specific accent only; global brand and functional states stay independent.
const routeTones = [
 ['turquoise', ['/explore','/map','/locations','/properties','/pins','/search']],
 ['blue', ['/vehicles','/garage','/tier-lists/vehicles']],
 ['red', ['/weapons','/tier-lists/weapons']],
 ['pink', ['/missions','/style','/style/clothes']],
 ['lilac', ['/characters','/cast','/side-missions','/strangers-and-freaks','/tier-lists/characters','/story','/style/outfits','/style/creators']],
 ['yellow', ['/gangs','/collectibles','/shops','/guides','/tools','/answers','/editions']],
 ['lime', ['/progress','/checklist','/trophies','/challenges','/robberies','/garage/collections']],
 ['green', ['/money','/wildlife','/workspace','/notes']],
 ['orange', ['/encounters','/activities','/easter-eggs','/news','/patches','/fixes','/reviews','/sales','/online','/pc','/status']],
 ['purple', ['/radio','/brands','/secrets','/cheats','/media','/style/brands','/tier-lists']],
 ['pink', ['/favorites']],
 ['neutral', ['/sitemap']],
];
const rules=routeTones.flatMap(([tone,paths])=>paths.map(path=>({path,tone}))).sort((a,b)=>b.path.length-a.path.length);
const groupTones={Explore:'turquoise',Garage:'blue',Story:'lilac',Style:'pink',Progress:'lime',Guides:'yellow',News:'orange',Media:'purple',You:'green',About:'neutral'};
export function hudTone(path,group){
 const clean=String(path||'/').split(/[?#]/)[0].replace(/\/+$/,'')||'/';
 if(clean==='/')return 'pink';
 return rules.find(r=>clean===r.path||clean.startsWith(r.path+'/'))?.tone||groupTones[group]||'neutral';
}

// Mixed lists (home, search, favourites) must use the destination's identity.
export function recordHudTone(record, path){
 if(record?.kind==='vehicles')return 'blue';
 if(record?.kind==='weapons')return 'red';
 if(record?.category==='personagens')return 'lilac';
 return hudTone(path);
}
