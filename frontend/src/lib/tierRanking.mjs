// Runtime-only, source-attributed in-game ratings. No generated scores in the catalogue.
export const TIERS=['SSS','SS','S','A','B','C','D','F','Unranked'];
export const tierFor=n=>!Number.isFinite(n)?'Unranked':n>=97?'SSS':n>=90?'SS':n>=80?'S':n>=70?'A':n>=60?'B':n>=50?'C':n>=40?'D':'F';
export const isGear=e=>['vehicles','weapons'].includes(e?.kind);
const vehicleProfiles={
 Road:{Speed:25,Acceleration:25,Handling:25,Strength:15,'Off-road':10},
 Sports:{Speed:35,Acceleration:30,Handling:30,Strength:5},
 Motorcycle:{Speed:25,Acceleration:30,Handling:35,Strength:10},
 Utility:{Speed:10,Acceleration:15,Handling:20,Strength:40,'Off-road':15},
 Offroad:{Speed:10,Acceleration:20,Handling:25,Strength:15,'Off-road':30},
 Watercraft:{Speed:35,Acceleration:25,Handling:30,Strength:10},
 Aircraft:{Speed:35,Acceleration:25,Handling:30,Strength:10},
};
const weaponProfiles={
 General:{Damage:30,Accuracy:25,Range:20,'Fire rate':15,Handling:10},
 Pistol:{Damage:30,Accuracy:20,Range:10,'Fire rate':20,Handling:20},
 Sniper:{Damage:35,Accuracy:30,Range:30,Handling:5},
 Shotgun:{Damage:40,Accuracy:10,Range:5,'Fire rate':20,Handling:25},
 SMG:{Damage:20,Accuracy:20,Range:10,'Fire rate':30,Handling:20},
 Heavy:{Damage:30,Accuracy:20,Range:25,'Fire rate':20,Handling:5},
 Melee:{Damage:65,Handling:35},
};
const vehiclePurposes={
 Racing:{Speed:40,Acceleration:35,Handling:25},
 Escape:{Speed:25,Acceleration:30,Handling:30,Strength:15},
 'Off-road':{'Off-road':50,Handling:25,Strength:15,Acceleration:10},
 Protection:{Strength:70,Handling:15,Acceleration:15},
 Transport:{Strength:30,Handling:20,Seats:50},
};
const weaponPurposes={
 'Close range':{Damage:35,'Fire rate':25,Handling:25,Accuracy:15},
 'Medium range':{Damage:30,Accuracy:35,Range:20,'Fire rate':15},
 'Long range':{Damage:30,Accuracy:35,Range:35},
};
const classText=e=>String(e?.sub_group||'').toLowerCase();
const vehicleClass=e=>{const c=classText(e)+' '+String(e.vehicle_type||'').toLowerCase();return /boat|watercraft|jet ski/.test(c)?'Watercraft':/aircraft|plane|helicopter/.test(c)?'Aircraft':/off.road|atv|quad/.test(c)?'Offroad':/motorcycle|\bbikes?\b/.test(c)?'Motorcycle':/truck|commercial|industrial|utility|service|emergency|military|armored|armoured|van/.test(c)?'Utility':/super|sport|race|muscle/.test(c)?'Sports':'Road';};
const weaponClass=e=>{const c=classText(e);return /melee|unarmed/.test(c)?'Melee':/sniper/.test(c)?'Sniper':/shotgun/.test(c)?'Shotgun':/pistol|revolver/.test(c)?'Pistol':/smg|submachine/.test(c)?'SMG':/machine gun|heavy|launcher/.test(c)?'Heavy':'General';};
export const purposes=kind=>['Overall',...Object.keys(kind==='vehicles'?vehiclePurposes:weaponPurposes)];
const sourceFor=e=>[e.vehicle_source,e.weapon_source,e.gtatown_source,...(Array.isArray(e.sources)?e.sources:[])].find(s=>typeof s==='string'&&/^https:\/\//.test(s));
function readMetric(e,key){
 if(key==='Seats'){
  const raw=e.facts?.find(pair=>Array.isArray(pair)&&pair[0]==='Seats')?.[1];
  if(!/^\d+$/.test(String(raw??''))||Number(raw)<1)return null;
  return {value:Math.min(10,Number(raw)*10/8),raw:Number(raw),normalization:'8 seats = 10 (capped)'};
 }
 const n=e.stats?.[key+' rating / 10'];
 return typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=10?{value:n,raw:n,normalization:'Reported rating / 10'}:null;
}
function weightsFor(e,purpose){
 if(!isGear(e))return null;
 const v=e.kind==='vehicles',profile=v?vehicleClass(e):weaponClass(e);
 if(purpose==='Overall')return (v?vehicleProfiles:weaponProfiles)[profile];
 if(v&&['Aircraft','Watercraft'].includes(profile)&&['Racing','Escape','Off-road','Protection'].includes(purpose))return null;
 if(v&&purpose==='Off-road'&&profile==='Motorcycle'&&!/off.road|dirt/.test(classText(e)))return null;
 if(!v&&profile==='Melee')return null;
 return (v?vehiclePurposes:weaponPurposes)[purpose]||null;
}
export function rankGear(e,purpose='Overall'){
 const weights=weightsFor(e,purpose),source=sourceFor(e);
 const metrics=Object.entries(weights||{}).map(([name,weight])=>{const m=source?readMetric(e,name):null;return {name,weight,...m,status:m?(e.verified==='official'?'official-source':'community-reported'):'unknown'};});
 const available=metrics.filter(m=>m.status!=='unknown'),total=metrics.reduce((n,m)=>n+m.weight,0),known=available.reduce((n,m)=>n+m.weight,0);
 const coverage=total?known/total:0;
 // Do not rank protection or transport without their defining evidence.
 const essential=purpose==='Protection'?'Strength':purpose==='Transport'?'Seats':purpose==='Off-road'?'Off-road':null;
 const sufficient=!!source&&coverage>=0.6&&available.length>=2&&(!essential||available.some(m=>m.name===essential));
 const score=sufficient?Math.round(available.reduce((n,m)=>n+m.value*m.weight,0)/known*10):null;
 const provisional=sufficient&&(coverage<1||e.verified!=='official');
 const confidence=!sufficient?'Insufficient':coverage>=0.85?(e.verified==='official'?'High':'Moderate'):'Low';
 return {score,tier:tierFor(score),coverage,confidence,provisional,metrics,source,applicable:!!weights,profile:isGear(e)?(e.kind==='vehicles'?vehicleClass(e):weaponClass(e)):null,
 strengths:available.filter(m=>m.value>=7).map(m=>m.name),weaknesses:available.filter(m=>m.value<4).map(m=>m.name)};
}
export function compareRanks(a,b,purpose='Overall'){
 const x=rankGear(a,purpose),y=rankGear(b,purpose);
 return (y.score??-1)-(x.score??-1)||y.coverage-x.coverage||String(a.title).localeCompare(String(b.title),'en')||String(a.slug).localeCompare(String(b.slug),'en');
}
export function rankedPool(entries,kind,purpose='Overall'){
 return [...new Map((entries||[]).filter(e=>e.kind===kind&&e.published!==false&&!e.retired).map(e=>[e.slug,e])).values()].sort((a,b)=>compareRanks(a,b,purpose));
}
export function rankPosition(e,entries,purpose='Overall'){
 const rows=rankedPool(entries,e.kind,purpose).filter(x=>x.sub_group===e.sub_group&&rankGear(x,purpose).score!==null);
 const i=rows.findIndex(x=>x.slug===e.slug);
 return i<0?null:{position:i+1,total:rows.length};
}
