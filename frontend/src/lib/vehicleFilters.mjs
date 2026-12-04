const collator=new Intl.Collator('en',{sensitivity:'base',numeric:true});
export const publicText=value=>String(value??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const validText=value=>typeof value==='string'&&value.trim()&&!/^(?:not documented|unknown|unclassified|n\/?a)$/i.test(value.trim());
const getFact=(e,key)=>e.facts?.find(([label])=>publicText(label)===publicText(key))?.[1];
export const METRICS=['Speed','Acceleration','Handling','Off-road','Strength'];
const validRating=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=10;
const metric=(e,key)=>{const n=e.stats?.[key+' rating / 10'];return validRating(n)?n:null;};
const price=(e,key)=>{const value=getFact(e,key);return /^\$[\d,]+$/.test(value||'')?Number(value.replace(/[^\d]/g,'')):null;};
const drive=e=>{const v=getFact(e,'Drivetrain');const a=publicText(v).toUpperCase().trim();return /^(AWD|RWD|FWD|4WD)$/.test(a)?a:'';};
const seats=e=>{const v=String(getFact(e,'Seats')||'');return /^\d+$/.test(v)&&Number(v)>0?String(Number(v)):'';};
const type=e=>getFact(e,'Vehicle type')||e.vehicle_type||'';
const variants=e=>/^standout\b/i.test(e.sub_group||'')||e.sub_group==='Lowriders';
const locations=e=>e.vehicle_locations?.some(spot=>!spot.spoiler&&spot.description&&!spot.guide)===true;
const maps=e=>e.vehicle_locations?.some(spot=>!spot.spoiler&&spot.map)===true;
const featured=(a,b)=>(a.order??0)-(b.order??0)||collator.compare(a.title,b.title);
const all={value:'All',label:'All'};
const item=(value,label)=>({value,label});
const withAll=(items,label)=>[item('All',label),...items];
const choices=(rows,get)=>[...new Set(rows.map(get).filter(validText))].sort(collator.compare).map(v=>item(v,v));
export const SORTS=['Featured','A–Z','Z–A','Newest',...METRICS,'Lowest registration','Highest resale'];
export const FILTER_KEYS=['q','group','maker','type','drive','seats','speedMin','accelMin','handlingMin','strengthMin','purchase','variant','acquisition','photo','registration','status','region'];
export function vehicleFacets(rows) {
 return {
  group:withAll(choices(rows,e=>e.sub_group),'All classes'),
  maker:withAll(choices(rows,e=>e.manufacturer),'All manufacturers'),
  type:withAll(choices(rows,type),'All vehicle types'),
  drive:withAll(choices(rows,drive),'Any drivetrain'),
  seats:withAll(choices(rows,seats),'Any seat count'),
  speedMin:withAll([4,5,6,7,8,9].map(v=>item(String(v),v+'+ / 10')),'Any speed'),
  accelMin:withAll([4,5,6,7,8,9].map(v=>item(String(v),v+'+ / 10')),'Any acceleration'),
  handlingMin:withAll([4,5,6,7,8,9].map(v=>item(String(v),v+'+ / 10')),'Any handling'),
  strengthMin:withAll([4,5,6,7,8,9].map(v=>item(String(v),v+'+ / 10')),'Any strength rating'),
  purchase:withAll([item('known','Documented purchase price'),item('free','Documented $0 price'),item('under50000','Up to $50,000'),item('under100000','Up to $100,000')],'Any purchase price'),
  variant:withAll([item('standout','Standout only')],'All variants'),
  acquisition:withAll([item('map','With map reference'),item('documented','With acquisition notes'),item('missing','Without acquisition notes')],'Any acquisition status'),
  photo:withAll([item('with','With a photo'),item('without','Without a photo')],'Any photo status'),
  registration:withAll([item('known','With registration fee'),item('fee10000','Up to $10,000'),item('fee25000','Up to $25,000'),item('fee50000','Up to $50,000')],'Any registration fee'),
  status:[all,item('official','Official sources'),item('community','Community sources'),item('editorial','Companion guides'),item('Saved','Saved')],
  region:[all,...choices(rows,e=>e.region).map(o=>item(o.value,o.label.replace(/-/g,' ')))],
 };
}
export function readVehicleFilters(params,facets) {
 return Object.fromEntries(Object.entries(facets).map(([key,options])=>{
  const value=params.get(key);return [key,options.some(option=>option.value===value)?value:'All'];
 }));
}
export function filterVehicleRows(rows,filters,query,sort,favorites=[]) {
 const f=filters;
 const saved=new Set(favorites);
 const terms=publicText(query).trim().split(/\s+/).filter(Boolean);
 const result=rows.filter(e=>{
  if(f.group!=='All'&&e.sub_group!==f.group||f.maker!=='All'&&e.manufacturer!==f.maker||
     f.type!=='All'&&type(e)!==f.type||f.drive!=='All'&&drive(e)!==f.drive||
     f.seats!=='All'&&seats(e)!==f.seats||f.region!=='All'&&e.region!==f.region)return false;
  if(f.status!=='All'&&(f.status==='Saved'?!saved.has(e.slug):e.verified!==f.status))return false;
  if(f.variant==='standout'&&!variants(e))return false;
  if(f.photo!=='All'&&Boolean(e.vehicle_photo?.path)!==(f.photo==='with'))return false;
  if(f.acquisition==='map'&&!maps(e)||f.acquisition==='documented'&&!locations(e)||f.acquisition==='missing'&&locations(e))return false;
  if(f.speedMin!=='All'&&(metric(e,'Speed')===null||metric(e,'Speed')<Number(f.speedMin)))return false;
  for(const [key,name] of [['accelMin','Acceleration'],['handlingMin','Handling'],['strengthMin','Strength']])if(f[key]&&f[key]!=='All'&&(metric(e,name)===null||metric(e,name)<Number(f[key])))return false;
  if(f.purchase&&f.purchase!=='All'){const cost=price(e,'Purchase price')??price(e,'Price');if(cost===null||f.purchase==='free'&&cost!==0||f.purchase.startsWith('under')&&cost>Number(f.purchase.slice(5)))return false;}
  if(f.registration!=='All'){
   const fee=price(e,'Registration cost');
   if(fee===null||f.registration.startsWith('fee')&&fee>Number(f.registration.slice(3)))return false;
  }
  if(!terms.length)return true;
  const text=publicText([e.title,e.manufacturer,e.sub_group,e.summary,type(e),drive(e)].join(' '));
  return terms.every(term=>text.includes(term));
 });
 return result.sort((a,b)=>{
  if(sort==='A–Z'||sort==='Z–A')return (sort==='A–Z'?1:-1)*collator.compare(a.title,b.title)||featured(a,b);
  if(sort==='Newest')return (b.date||'').localeCompare(a.date||'')||featured(a,b);
  const number=METRICS.includes(sort)?e=>metric(e,sort):sort==='Lowest registration'?e=>price(e,'Registration cost'):sort==='Highest resale'?e=>price(e,'Sell value'):null;
  if(!number)return featured(a,b);
  const x=number(a), y=number(b);
  if(x===null&&y===null)return featured(a,b);
  if(x===null)return 1;
  if(y===null)return -1;
  return (sort==='Lowest registration'?x-y:y-x)||featured(a,b);
 });
}
