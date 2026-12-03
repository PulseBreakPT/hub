export const CARD_ATTRIBUTE_LIMIT = 5;
export const WEAPON_ATTRIBUTE_LIMIT = 4;

const attributeText = value => {
 if(typeof value==='string')return value.trim();
 if(typeof value==='number'&&Number.isFinite(value))return String(value);
 if(typeof value==='boolean')return value?'Yes':'No';
 if(Array.isArray(value))return value.map(attributeText).filter(Boolean).join(' · ');
 return '';
};
export function cardAttributeRows(e, gear, spoilers) {
 const rows=new Map();
 const add=(label,value)=>{
  const name=String(label??'').trim(), display=attributeText(value);
  if(!name||!display||/^(unknown|not documented|not available|n\/a|—|-)$/i.test(display))return;
  if(!spoilers&&/spoiler|first mission|last mission|relationships|story outcome/i.test(name))return;
  const key=name.toLowerCase().replace(/[^a-z0-9]/g,'');
  if(!rows.has(key))rows.set(key,{label:name,display,value});
 };
 for(const [label,value] of Object.entries(e.stats||{}))add(label,value);
 if(gear){
  add(e.kind==='vehicles'?'Manufacturer':'Brand',e.manufacturer);
  add(e.kind==='vehicles'?'Class':'Type',e.sub_group);
  for(const pair of e.facts||[])if(Array.isArray(pair)&&pair.length>=2)add(pair[0],pair[1]);
 }
 const limit=e.kind==='weapons'?WEAPON_ATTRIBUTE_LIMIT:CARD_ATTRIBUTE_LIMIT;
 return [...rows.values()].slice(0,limit);
}
