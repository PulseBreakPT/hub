import { OFFICIAL_STILLS, ROCKSTAR_SCREENSHOTS } from '../data/officialStills.mjs';
import { OFFICIAL_SUBJECTS } from '../data/officialSubjects.mjs';
import { stillProps } from './images.js';

const ROCKSTAR='https://www.rockstargames.com';
const ROCKSTAR_MEDIA='https://media-rockstargames-com.akamaized.net';
const XBOX_WIRE_MEDIA='https://xboxwire.thesourcemediaassets.com';
export const hasOfficialSubject=e=>Object.hasOwn(OFFICIAL_SUBJECTS,e.dossier_subject_still)||Object.hasOwn(OFFICIAL_STILLS,e.dossier_subject_still);

// One exact assignment, regardless of which surface requests the artwork.
export function officialSubject(e,sizes) {
 const key=e.dossier_subject_still;
 if(Object.hasOwn(OFFICIAL_SUBJECTS,key)){
  const source=OFFICIAL_SUBJECTS[key];
  const url=width=>source.newswire?ROCKSTAR_MEDIA+source.newswire+`?im=Resize,width=${width}`:ROCKSTAR+source.file+`?akim=1&imdensity=1&imwidth=${width}`;
  const props=source.xboxWire?{src:XBOX_WIRE_MEDIA+source.xboxWire}:source.logo?{src:ROCKSTAR+source.logo+(source.logo.endsWith('.png')?'?akim=1&imdensity=1&imwidth=360':'')}:{src:url(640),srcSet:[360,640,1280].map(w=>url(w)+' '+w+'w').join(', '),sizes};
  if(source.focal)props.style={objectPosition:source.focal};
  return {props,alt:source.alt,factionInsignia:source.factionInsignia===true,
   source:source.source||ROCKSTAR_SCREENSHOTS,credit:source.xboxWire?'Xbox Wire':'Rockstar Games',mode:'official-subject',stationLogo:!!source.logo,logoBackplate:source.backplate};
 }
 if(Object.hasOwn(OFFICIAL_STILLS,key))return {props:stillProps(key,sizes),alt:OFFICIAL_STILLS[key].alt,
  source:ROCKSTAR_SCREENSHOTS,credit:'Rockstar Games',mode:'official-subject'};
 return null;
}
