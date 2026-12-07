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

const {OFFICIAL_SUBJECTS}=await import('../src/data/officialSubjects.mjs');
const stationMarks = {
 'circoloco-radio-logo':['circoloco','circoloco','svg','circoloco-records-radio'],
 'afrobank-publisher-logo':['afrobank','afrobank','png','afrobank-fm'],
 'back-country-radio-publisher-logo':['back-country-radio','country','png','back-country-radio'],
 'cocoteo-fm-publisher-logo':['cocoteo-fm','cocoteo','png','cocoteo-fm'],
 'dirty-south-classics-publisher-logo':['dirty-south-classics','dirty-south','png','dirty-south-classics'],
 'flash-fm-publisher-logo':['flash-fm','flash','png','flash-fm'],
 'the-chamber-publisher-logo':['the-chamber','chamber','png','radio-the-chamber-106-6'],
};
const pressAssignments={
 'vice-city-dreamin-official':['o3953831k8932o','circoloco-records-presents-vice-city-dreamin'],
 'justice-score-press-art':['39ak8a12395591','grand-theft-auto-vi-original-score-by-justice'],
 'gta-vi-album-deluxe-press-art':['178ok8411a55o5','grand-theft-auto-vi-the-album-deluxe-edition'],
};
for(const [id,subject] of Object.entries(OFFICIAL_SUBJECTS)){
 const forms=[subject.file,subject.logo,subject.newswire,subject.xboxWire].filter(Boolean);
 assert.equal(forms.length,1,`Single reviewed artwork source required for ${id}`);
 assert.ok(subject.alt,`Missing artwork description for ${id}`);
 if(subject.file)assert.match(subject.file,/^\/VI\/_next\/static\/media\/[\w.~-]+\.jpg$/,'Unreviewed named screenshot');
 if(subject.logo){
  assert.ok(Object.hasOwn(stationMarks,id),'Only visually reviewed station marks are registered');
  const [key,prefix,ext]=stationMarks[id];
  assert.match(subject.logo,/^\/VI\/_next\/static\/media\/[\w.~-]+\.(png|svg)$/);
  assert(subject.logo.startsWith('/VI/_next/static/media/'+prefix+'-logo.')&&subject.logo.endsWith('.'+ext),id);
  assert.equal(subject.source,'https://www.rockstargames.com/VI/music/'+key);
 }
 if(subject.xboxWire){
  assert.equal(id,'gta-vi-cloud-xbox-wire');
  assert.equal(subject.xboxWire,'/sites/2/2026/11/image-cefeee2ea6d9116d6da5.jpeg');
  assert.equal(subject.source,'https://news.xbox.com/en-us/2026/11/23/grand-theft-auto-vi-xbox-cloud-and-remote-play/');
 }
 if(subject.newswire){
  assert.ok(Object.hasOwn(pressAssignments,id),'Only visually reviewed Newswire assets are registered');
  const [post,slug]=pressAssignments[id];
  assert.match(subject.newswire,/^\/tina-uploads\/posts\/[a-z0-9]+\/[a-f0-9]+\.jpg$/);
  assert(subject.newswire.startsWith('/tina-uploads/posts/'+post+'/'));
  assert.equal(subject.source,'https://www.rockstargames.com/newswire/article/'+post+'/'+slug);
 }
}
const { hasOfficialSubject, officialSubject }=await import('../src/lib/officialSubject.mjs');
const portrait={dossier_subject_still:'bae-luxe-rockstar',dossier_cover:'duo'};
const portraitCard=officialSubject(portrait,'52vw'), portraitDossier=officialSubject(portrait,'100vw');
assert.equal(portraitCard.props.src,portraitDossier.props.src);
assert.notEqual(portraitCard.props.sizes,portraitDossier.props.sizes);
assert.equal(portraitCard.credit,'Rockstar Games');
assert.equal(officialSubject({dossier_cover:'duo'},'100vw'),null,'Context does not become an exact match');
assert.equal(hasOfficialSubject({dossier_subject_still:'does-not-exist'}),false);
assert.match(officialSubject({dossier_subject_still:'mount-kalaga'},'52vw').props.src,/mount-kalaga-420\.webp$/);
const coverKey={dossier_subject_still:'vice-city-dreamin-official'};
const press=officialSubject(coverKey,'52vw');
assert.equal(new URL(press.props.src).hostname,'media-rockstargames-com.akamaized.net');
assert.equal(press.props.src,officialSubject(coverKey,'100vw').props.src);
assert.match(press.props.srcSet,/Resize,width=360/);
const cloud=officialSubject({dossier_subject_still:'gta-vi-cloud-xbox-wire'},'52vw');
assert.equal(new URL(cloud.props.src).hostname,'xboxwire.thesourcemediaassets.com');
assert.equal(cloud.credit,'Xbox Wire');
const logoKey={dossier_subject_still:'circoloco-radio-logo'};
const logo=officialSubject(logoKey,'112px');
assert.equal(new URL(logo.props.src).hostname,'www.rockstargames.com');
assert.equal(logo.props.src,officialSubject(logoKey,'100vw').props.src);
assert.equal(logo.props.srcSet,undefined,'Vector logos do not need raster presets');
const exported=new URL('../public/entries.json',import.meta.url);
if(existsSync(exported)){
 const entries=JSON.parse(readFileSync(exported,'utf8'));
 if(entries.some(entry=>entry.dossier_subject_still==='circoloco-radio-logo')){
  for(const [id,[key,prefix,ext,slug]] of Object.entries(stationMarks)){
   const row=entries.find(e=>e.slug===slug&&e.category==='radio');
   assert.equal(row?.dossier_subject_still,id,slug);
   const card=officialSubject(row,'112px'),detail=officialSubject(row,'100vw');
   assert.equal(card.props.src,detail.props.src);
   assert.equal(card.stationLogo,true);
   if(ext==='png')assert.equal(new URL(card.props.src).searchParams.get('imwidth'),'360');
  }
 }
 for(const [slug,asset] of [['san4san','Vice_City_19'],['m7','Vice_City_21']]){
  const row=entries.find(e=>e.slug===slug&&e.category==='gangues');
  assert.equal(row?.dossier_subject_still,slug+'-rockstar');
  const card=officialSubject(row,'52vw'),detail=officialSubject(row,'100vw');
  assert.equal(card.props.src,detail.props.src);
  assert.notEqual(card.props.sizes,detail.props.sizes);
  assert.ok(new URL(card.props.src).pathname.includes('/'+asset+'.'));
  assert.equal(card.source,'https://www.rockstargames.com/VI/launch-gallery');
  assert.ok(row.sources.includes(card.source));
  assert.equal(card.credit,'Rockstar Games');
  assert.equal(detail.factionInsignia,true);
  assert.equal(card.props.style.objectPosition,detail.props.style.objectPosition);
  assert.ok(!row.spoiler);
 }
 if(entries.some(entry=>entry.dossier_cover)){
  assert(entries.every(entry=>Object.hasOwn(OFFICIAL_STILLS,entry.dossier_cover)),'A published dossier is missing an artwork assignment');
  assert(entries.filter(entry=>entry.dossier_subject_still).every(entry=>Object.hasOwn(OFFICIAL_STILLS,entry.dossier_subject_still)||Object.hasOwn(OFFICIAL_SUBJECTS,entry.dossier_subject_still)),'A subject references an unknown screenshot');
  console.log(entries.length+' public dossiers have valid contextual artwork assignments.');
 }
}


const {dossierMapPlan,MAP_TILES}=await import('../src/lib/dossierMapArt.mjs');
const example={x:"16818",y:"33764",coordinate_system:"GTA Town native map coordinates",url:"https://gtatown.com/locations/cocaine-flamingo-lighthouse"};
const map=dossierMapPlan(example);
assert(map?.tiles.some(tile=>tile.src===MAP_TILES+"/detailed/7/65/32.webp"));
assert(map.tiles.length<=4&&map.tiles.every(tile=>Number.isFinite(tile.left)&&Number.isFinite(tile.top)));
assert(map.map.endsWith("?m=cocaine-flamingo-lighthouse"));
for(const record of [{...example,x:""},{...example,x:"70000"},{...example,coordinate_system:"GPS"},{...example,url:"https://example.net/locations/no"}])assert.equal(dossierMapPlan(record),null);
if(existsSync(exported)){
 const entries=JSON.parse(readFileSync(exported,'utf8'));
 console.log(entries.filter(e=>dossierMapPlan(e.source_map)).length+' public records support a licensed, source-position map preview.');
}
