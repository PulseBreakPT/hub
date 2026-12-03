// Shared dossier data rules. Never infer a price, spawn or stat from the vehicle name.
const norm=v=>String(v??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
export const fact=(e,...labels)=>labels.map(label=>e.facts?.find(([k])=>norm(k)===norm(label))?.[1]).find(v=>v!==undefined&&v!==null&&String(v).trim()&&!/^(unknown|not documented|unclassified|n\/?a)$/i.test(String(v).trim()));
export const rating=(e,label)=>{const n=e.stats?.[label+' rating / 10'];return typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=10?n:null;};
export const safeExternal=v=>{try{const u=new URL(v);return u.protocol==='https:'?u.href:null;}catch{return null;}};
export function vehicleDossierData(e,entries,spoilers=false){
 const peers=entries.filter(x=>x.kind==='vehicles'&&x.slug!==e.slug&&x.published!==false&&!x.retired&&(!x.spoiler||spoilers));
 const locations=[...new Map((e.vehicle_locations||[]).filter(p=>p?.description).map(p=>[norm(p.description)+'|'+Boolean(p.spoiler),p])).values()];
 const shown=locations.filter(p=>!p.spoiler||spoilers);
 const maps=[...new Set(shown.map(p=>safeExternal(p.map)).filter(Boolean))];
 const sameClass=peers.filter(x=>x.sub_group===e.sub_group);
 const sameMaker=e.manufacturer?peers.filter(x=>norm(x.manufacturer)===norm(e.manufacturer)):[];
 const base=fact(e,'Base vehicle','Base model','Variant of','Original model');
 const variants=peers.filter(x=>{const b=fact(x,'Base vehicle','Base model','Variant of','Original model');return (b&&norm(b)===norm(e.title))||(base&&norm(x.title)===norm(base))||(base&&b&&norm(base)===norm(b));});
 const gangLoot=entries.filter(x=>x.category==='gangues'&&x.published!==false&&(!x.spoiler||spoilers)).flatMap(g=>(g.gang_loot||[]).filter(row=>norm(row[2]).replace(/ \(reported\)$/,'')===norm(e.title)).map(row=>({name:row[0],gang:g.title,path:g.path,map:safeExternal(g.gang_operation_intel?.[row[0]]?.map_url),bonus:row[4]===true})));
 const ranks=['Speed','Acceleration','Handling','Off-road','Strength'].flatMap(label=>{const value=rating(e,label);if(value===null)return [];const values=sameClass.map(x=>rating(x,label)).filter(n=>n!==null);return [{label,value,rank:1+values.filter(n=>n>value).length,total:values.length+1}];});
 return {locations,shown,maps,sameClass,sameMaker,variants,gangLoot,ranks};
}
