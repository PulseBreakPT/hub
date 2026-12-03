// Route-specific accent only; global brand and functional states stay independent.
const routeTones = [
 ['turquoise', ['/explore','/map','/locations','/properties','/pins','/search']],
 ['blue', ['/vehicles','/garage','/tier-lists/vehicles']],
 ['red', ['/weapons','/tier-lists/weapons']],
 ['pink', ['/missions','/style']],
 ['lilac', ['/characters','/cast','/side-missions','/strangers-and-freaks','/tier-lists/characters','/story']],
 ['yellow', ['/gangs','/collectibles','/shops','/guides','/tools','/answers','/editions']],
 ['lime', ['/progress','/checklist','/trophies','/challenges','/robberies','/garage/collections']],
 ['green', ['/money','/wildlife','/workspace']],
 ['orange', ['/encounters','/activities','/easter-eggs','/news','/patches','/fixes','/reviews','/sales','/online','/pc','/status']],
 ['purple', ['/radio','/brands','/secrets','/cheats','/media','/style/brands','/tier-lists']],
 ['pink', ['/favorites']],
];
const rules=routeTones.flatMap(([tone,paths])=>paths.map(path=>({path,tone}))).sort((a,b)=>b.path.length-a.path.length);
const groupTones={Explore:'turquoise',Garage:'blue',Story:'lilac',Style:'pink',Progress:'lime',Guides:'yellow',News:'orange',Media:'purple',You:'green',About:'neutral'};
export function hudTone(path,group){
 const clean=String(path||'/').split(/[?#]/)[0].replace(/\/+$/,'')||'/';
 if(clean==='/')return 'pink';
 return rules.find(r=>clean===r.path||clean.startsWith(r.path+'/'))?.tone||groupTones[group]||'neutral';
}
