import { OFFICIAL_STILLS } from '../data/officialStills.mjs';

export const OFFICIAL_VIDEOS=[
 {id:'rz1B4B2yBZY',title:'Launch Trailer',art:'duo',duration:'1:29',date:'October 15, 2026',url:'https://www.rockstargames.com/VI/launch-trailer'},
 {id:'tJbzMqJGH4k',title:'An Extended Look',art:'vice-city',duration:'26:48',date:'August 27, 2026'},
 {id:'VQRLujxTm3c',title:'Trailer 2',art:'guide',duration:'2:47',date:'May 6, 2025'},
 {id:'QdBZY2fkU-0',title:'Trailer 1',art:'hero',duration:'1:31',date:'December 4, 2023'},
];
export const RELEASE_VIDEO={
 id:'55kss26g',title:'Grand Theft Auto VI: Out Now',duration:'0:30',date:'November 19, 2026',
 url:'https://www.rockstargames.com/VI/out-now',
 player:'https://www.rockstargames.com/videoplayer?autoplay=false&embed=&id=55kss26g&locale=en_us',
 poster:'https://www.rockstargames.com/VI/_next/static/media/pre-load.0zuzm7cd1f3h1.jpg?akim=1&imdensity=1&imwidth=1440',
};

export const OFFICIAL_VIDEO_PAGE='https://www.rockstargames.com/VI/media/videos';
const CDN='https://media-rockstargames-com.akamaized.net/VI/downloads';
const RS='https://www.rockstargames.com';
export const MEDIA_ARCHIVES={
 clips:`${CDN}/videos/GTAVI_Videos.zip`,
 gallery:`${CDN}/screenshots/GTAVI_Screenshots.zip`,
 ultimate:`${CDN}/screenshots/GTAVI_Ultimate_Edition_Benefits.zip`,
 vintage:`${CDN}/screenshots/GTAVI_Vintage_Vice_City_Pack.zip`,
};
const img=(stem)=>`${RS}/VI/_next/static/media/${stem}.jpg?akim=1&imdensity=1&imwidth=640`;
const movie=stem=>`${RS}/VI/_next/static/media/${stem}.mp4`;

// These nine clips, posters and archive links are paired by the official Videos collection.
export const OFFICIAL_CLIPS=[
 {id:'cover-animation',title:'Animated cover art',poster:img('GTAVI_Official_Cover_Art_Landscape.03y6bcce9e2jr'),video:`${CDN}/videos/GTAVI_Official_Cover_Art_Landscape/GTAVI_Official_Cover_Art_Landscape.mp4`},
 {id:'jason-duval',title:'Jason Duval',poster:img('Jason_Duval_Video_Clip.024oe-y640yxp'),video:movie('Jason_Duval_Video_Clip.10.gc09c9y-j9'),path:'/characters/jason-duval'},
 {id:'lucia-caminos',title:'Lucia Caminos',poster:img('Lucia_Caminos_Video_Clip.0uqwkm_u_fu_9'),video:movie('Lucia_Caminos_Video_Clip.0g8.3fx84ixw.'),path:'/characters/lucia-caminos'},
 {id:'cal-hampton',title:'Cal Hampton',poster:img('Cal_Hampton_Video_Clip.127phn-5fdl9r'),video:movie('Cal_Hampton_Video_Clip.13-520tpb1vbq'),path:'/characters/cal-hampton'},
 {id:'boobie-ike',title:'Boobie Ike',poster:img('Boobie_Ike_Video_Clip.06_gu6y13hufm'),video:movie('Boobie_Ike_Video_Clip.0yf7eprhr68rj'),path:'/characters/boobie-ike'},
 {id:'dre-quan-priest',title:'Dre’Quan Priest',poster:img('DreQuan_Priest_Video_Clip.0p5nv9luhe2va'),video:movie('DreQuan_Priest_Video_Clip.0g~ify.ccqpkj'),path:'/characters/dre-quan-priest'},
 {id:'real-dimez',title:'Real Dimez',poster:img('Real_Dimez_Video_Clip.05f8p4_2sk82a'),video:movie('Real_Dimez_Video_Clip.0.cgr_26mspvm'),path:'/characters/real-dimez'},
 {id:'raul-bautista',title:'Raul Bautista',poster:img('Raul_Bautista_Video_Clip.07g3eeo2bgg2k'),video:movie('Raul_Bautista_Video_Clip.0vg4g-gyqaksg'),path:'/characters/raul-bautista'},
 {id:'brian-heder',title:'Brian Heder',poster:img('Brian_Heder_Video_Clip.0wbjj2r2i_2~c'),video:movie('Brian_Heder_Video_Clip.0yy.ets6sso8~'),path:'/characters/brian-heder'},
];

export const MEDIA_COLLECTIONS=[
 ['all','All images'],['story','Characters'],['places','Places'],
 ['ultimate','Ultimate Edition'],['vintage','Vintage Vice City'],
];
export const MEDIA_DECKS={
 story:[
  ['duo','Jason and Lucia',[['/characters/jason-duval','Jason Duval'],['/characters/lucia-caminos','Lucia Caminos']]],
  ['guide','Jason Duval',[['/characters/jason-duval','Jason Duval']]],
  ['crew','Boobie Ike',[['/characters/boobie-ike','Boobie Ike']]],
 ],
 places:[
  ['music','Vice City',[['/locations/vice-city','Vice City']]],
  ['vice-city','Vice City',[['/locations/vice-city','Vice City']]],
  ['hero','Vice City',[['/locations/vice-city','Vice City']]],
  ['wild','Leonida Keys',[['/locations/leonida-keys','Leonida Keys']]],
  ['map','Leonida Keys',[['/locations/leonida-keys','Leonida Keys']]],
  ['west-coast','Port Gellhorn',[['/locations/port-gellhorn','Port Gellhorn']]],
  ['ambrosia','Ambrosia',[['/locations/ambrosia','Ambrosia']]],
  ['grassrivers','Grassrivers',[['/locations/grassrivers','Grassrivers']]],
  ['mount-kalaga','Mount Kalaga',[['/locations/mount-kalaga','Mount Kalaga']]],
 ],
 ultimate:[
  ['car','Vehicles',[['/vehicles/95-grotti-cheetah','’95 Grotti Cheetah']]],
  ['weapons','Equipment',[['/guides/ultimate-personalized-variants-guide','Personalized variants']]],
  ['style','Style',[['/guides/ultimate-vice-city-style-guide','Vice City Style']]],
  ['property','Vehicles',[['/guides/ultimate-safehouse-vehicles-guide','Safehouse vehicles']]],
  ['garage','Locations',[['/locations/rideout-customs','Rideout Customs']]],
  ['boat','Vehicles',[['/vehicles/shitzu-squalo','Shitzu Squalo']]],
  ['shops','Locations',[['/style/stores/stock-305','Stock 305']]],
  ['tattoos','Locations',[['/locations/electric-fang-tattoo','Electric Fang']]],
  ['outfits','Style',[['/guides/goodtime-gear-edition-guide','Goodtime Gear']]],
 ],
 vintage:[
  ['vintage-vice','Pack artwork',[]],
  ['vintage-stanier','Vehicles',[['/guides/vintage-stanier-and-garage-guide','Stanier and garage']]],
  ['vintage-looks','Style',[['/guides/vintage-outfits-and-hairstyles-guide','Outfits and hairstyles']]],
  ['vintage-pattern','Equipment',[['/guides/vintage-weapon-pattern-guide','Cosmetic pattern']]],
 ],
};
// Non-local artwork is referenced at the publisher, never mirrored. Only exact
// subject matches receive Hub links; unknown links and spoiler status default off.
const vintage={
 'vintage-vice':{title:'Vintage Vice City Pack 01',alt:'Neon motel signage over characters in the Vintage Vice City Pack',file:'/VI/_next/static/media/VINTAGE_VICE_CITY_PACK_01.05zaof7o1uz.3.jpg'},
 'vintage-stanier':{title:'’55 Vapid Stanier 01',alt:'The Vintage Vice City Pack’s 1955 Vapid Stanier sedan',file:'/VI/_next/static/media/VINTAGE_VICE_CITY_PACK_VAPID_STANIER_01.004m_8d1~qngy.jpg'},
 'vintage-looks':{title:'Vintage Vice City outfits',alt:'Jason and Lucia wearing outfits from the Vintage Vice City Pack',file:'/VI/_next/static/media/VINTAGE_VICE_CITY_PACK_EXCLUSIVE_LOOKS_01.15zo0h-xdm91b.jpg'},
 'vintage-pattern':{title:'Vintage Vice City cosmetic pattern',alt:'The cosmetic pattern shown in the Vintage Vice City Pack gallery',file:'/VI/_next/static/media/VINTAGE_VICE_CITY_WEAPON_PATTERN_01.0gybtumgwdcoi.jpg'},
};
export const MEDIA_INDEX=Object.fromEntries(Object.entries(MEDIA_DECKS).flatMap(([collection,records])=>
 records.map(([key,group,links])=>[key,{...(OFFICIAL_STILLS[key]||vintage[key]),collection,group,links}])));
export const MEDIA_KEYS=Object.keys(MEDIA_INDEX);
export const mediaStill=key=>MEDIA_INDEX[key];
export function galleryKeys(scope) {
 if(scope==='all')return ['hero',...MEDIA_KEYS.filter(key=>key!=='hero')];
 return MEDIA_DECKS[scope]?.map(([key])=>key)||[];
}
export function archiveUrl(scope) {
 return MEDIA_ARCHIVES[scope]|| (scope==='all' || scope==='places' || scope==='story' ? MEDIA_ARCHIVES.gallery : null);
}
