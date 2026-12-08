import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowUpRight, Bookmark, ChevronLeft, ChevronRight, Crop, Image as ImageIcon, Map, Monitor, Printer, RectangleVertical, Square } from 'lucide-react';
import { Link } from 'react-router-dom';
import './artworkFormatExplorer.css';

const official = 'https://www.rockstargames.com';
const artworkSource = official + '/VI/media/artwork-wallpapers';
const assetBase = official + '/VI/_next/static/media/';
const savedKey = 'hub-artwork-favorites-v1';
const screenQueries = ['(max-width: 700px) and (orientation: portrait)', '(min-aspect-ratio: 21/9)'];
const labels = {
 landscape:'Desktop',square:'Square',portrait:'Portrait',phone:'Phone',tablet:'Tablet',ultrawide:'Ultrawide',
 map:'Map image',cover_art:'Cover image',map_printable:'Print map',cover_art_printable:'Print cover',
};
const lanes = [
 ['wallpaper','Wallpapers','Character art for your screen',Monitor],
 ['postcard','Postcards','Six views across Leonida',ImageIcon],
 ['poster','Print & map','The map and cover with print files',Printer],
];
const dimensions = ([,width,height]) => width + ' × ' + height + ' px';
const fullAsset = ([,,,file]) => assetBase + file;
const thumbAsset = (asset, width) => fullAsset(asset) + '?akim=1&imdensity=1&imwidth=' + width;
const variantKey = asset => asset[0] + ':' + asset[3];
const keyOf = (item, asset) => item.id + ':' + variantKey(asset);
function useDeviceRecommendation(){
 return useSyncExternalStore(subscribeToDevice,deviceFormat,()=> 'landscape');
}
function deviceFormat(){
 if(window.matchMedia(screenQueries[0]).matches)return 'phone';
 if(window.matchMedia(screenQueries[1]).matches)return 'ultrawide';
 return 'landscape';
}
function subscribeToDevice(notify){
 const items=screenQueries.map(query=>window.matchMedia(query));
 items.forEach(item=>item.addEventListener('change',notify));
 return()=>items.forEach(item=>item.removeEventListener('change',notify));
}
function readSaved(){
 try{
  const value=JSON.parse(window.localStorage.getItem(savedKey)||'[]');
  return Array.isArray(value)?value.filter(id=>typeof id==='string').slice(0,100):[];
 }catch{return [];}
}
function VariantPreview({asset, fitted}){
 const [failed,setFailed]=useState(false);
 const [type,width,height]=asset;
 return <div className="sg-artwork-stage" data-fitted={fitted} data-format={type}>
  <div className="sg-artwork-frame" style={{'--art-ratio':fitted?'16 / 9':width+' / '+height}}>
   {!failed?<img src={thumbAsset(asset,900)} alt={labels[type]+' preview of the selected Rockstar artwork'} onError={()=>setFailed(true)} decoding="async"/>:<p>Preview unavailable. The official file is linked below.</p>}
  </div>
 </div>;
}
export default function ArtworkFormatExplorer({startPrint=false}){
 const recommendation=useDeviceRecommendation();
 const [lane,setLane]=useState(startPrint?'poster':'wallpaper');
 const [itemId,setItemId]=useState(startPrint?'print':'rooftop');
 const [logo,setLogo]=useState(false);
 const [chosen,setChosen]=useState(null);
 const [fitted,setFitted]=useState(false);
 const [saved,setSaved]=useState(readSaved);
 const titleRef=useRef(null);
 useEffect(()=>{
  if(!startPrint)return;
  const frame=requestAnimationFrame(()=>{
    titleRef.current?.focus({preventScroll:true});
    titleRef.current?.scrollIntoView({block:'start'});
  });
  return ()=>cancelAnimationFrame(frame);
 },[startPrint]);
 const entries=artworks.filter(item=>item.lane===lane);
 const item=entries.find(entry=>entry.id===itemId)||entries[0];
 const itemIndex=entries.indexOf(item);
 const variants=logo&&item.logo?item.logo:item.assets;
 const recommended=variants.find(asset=>asset[0]===recommendation)||variants.find(asset=>asset[0]==='portrait'&&recommendation==='phone')||variants[0];
 const asset=variants.find(option=>variantKey(option)===chosen)||recommended;
 const key=keyOf(item,asset);
 const isSaved=saved.includes(key);
 const switchLane=value=>{setLane(value);setItemId('');setLogo(false);setChosen(null);setFitted(false);};
 const switchItem=id=>{
  const next=entries.find(entry=>entry.id===id);
  if(!next||next===item)return;
  // Browse one collection in the format already under comparison, if published.
  const nextLogo=logo&&Boolean(next.logo?.length);
  const nextOptions=nextLogo?next.logo:next.assets;
  const previousType=nextOptions.find(option=>option[0]===asset[0]&&option[1]===asset[1]&&option[2]===asset[2])||
    nextOptions.find(option=>option[0]===asset[0]);
  setItemId(next.id);
  setLogo(nextLogo);
  setChosen(chosen&&previousType?variantKey(previousType):null);
 };
 const moveItem=step=>{
  const next=entries[itemIndex+step];
  if(next)switchItem(next.id);
 };
 const saveVariation=()=>{
  const next=isSaved?saved.filter(value=>value!==key):[...saved,key].slice(-100);
  setSaved(next);
  try{window.localStorage.setItem(savedKey,JSON.stringify(next));}catch{/* The session state remains available. */}
 };
 const savedEntries=saved.flatMap(value=>{
  const matching=artworks.find(record=>(record.assets.concat(record.logo||[])).some(option=>keyOf(record,option)===value));
  if(!matching)return [];
  const option=matching.assets.concat(matching.logo||[]).find(candidate=>keyOf(matching,candidate)===value);
  return [{matching,option,value}];
 });
 const openSaved=(record,option)=>{
  setLane(record.lane);setItemId(record.id);setLogo(!!record.logo?.includes(option));setChosen(variantKey(option));setFitted(false);
 };
 return <section id="artwork-formats" className="sg-artwork-explorer" aria-labelledby="sg-artwork-title" data-testid="artwork-explorer">
  <header className="sg-artwork-intro">
   <p className="sg-label">The image archive</p>
   <h2 id="sg-artwork-title" ref={titleRef} tabIndex={-1}>Make Leonida your backdrop</h2>
   <p>Pick a piece of official artwork, compare the published formats, or open a print pack on Rockstar’s site.</p>
  </header>
  <div className="sg-artwork-lanes" role="group" aria-label="Artwork collections">
   {lanes.map(([value,name,note,Icon])=><button type="button" key={value} aria-pressed={lane===value} onClick={()=>switchLane(value)}>
    <Icon size={20} aria-hidden="true"/><strong>{name}</strong><small>{note}</small>
   </button>)}
  </div>
  <div className="sg-artwork-workspace">
   <div className="sg-artwork-display">
    <figure>
     <VariantPreview key={key} asset={asset} fitted={fitted}/>
     <figcaption>{item.title} · {labels[asset[0]]} · {dimensions(asset)} source image</figcaption>
     {entries.length>1&&<div className="sg-artwork-pager" role="group" aria-label="Browse this artwork collection" data-testid="artwork-collection-pager">
      <button type="button" aria-label="Previous artwork" aria-disabled={itemIndex===0} onClick={()=>moveItem(-1)}><ChevronLeft size={22} aria-hidden="true"/></button>
      <span role="status" aria-live="polite" aria-atomic="true">
       <strong>{itemIndex+1} / {entries.length}</strong><span className="sr-only"> · {item.title} · {labels[asset[0]]}</span>
      </span>
      <button type="button" aria-label="Next artwork" aria-disabled={itemIndex===entries.length-1} onClick={()=>moveItem(1)}><ChevronRight size={22} aria-hidden="true"/></button>
     </div>}
    </figure>
    {lane==='poster'&&<div className="sg-artwork-map-caption">
     <Map size={19} aria-hidden="true"/><p>The print uses Rockstar’s place-name grid. The Hub’s live map and the printed label index are separate.</p>
     <Link to="/locations/official-map">Open the map label index <ArrowUpRight size={14} aria-hidden="true"/></Link>
    </div>}
   </div>
   <div className="sg-artwork-options">
    <h3>{item.title}</h3>
    {entries.length>1&&<details className="sg-artwork-other">
     <summary>Pick another image <span>{entries.length}</span></summary>
     <div role="group" aria-label="Choose artwork">{entries.map(record=><button type="button" key={record.id} aria-pressed={record.id===item.id} onClick={event=>{
      switchItem(record.id);const list=event.currentTarget.closest('details'); if(list){list.open=false;list.querySelector('summary')?.focus();}
     }}>{record.title}</button>)}</div>
    </details>}
    {item.logo&&<div className="sg-artwork-toggles" role="group" aria-label="Artwork logo">
     <button type="button" aria-pressed={!logo} onClick={()=>{setLogo(false);setChosen(null);}}>Without logo</button>
     <button type="button" aria-pressed={logo} onClick={()=>{setLogo(true);setChosen(null);}}>With logo</button>
    </div>}
    <div className="sg-artwork-formats" role="group" aria-label="Available official formats">
     {variants.map(option=>{
      const [type,width,height,file]=option;
      const Icon=type.includes('printable')?Printer:width<height?RectangleVertical:width===height?Square:Monitor;
      return <button type="button" key={file+type} aria-pressed={option===asset} onClick={()=>setChosen(variantKey(option))}>
       <span className="sg-artwork-format-icon"><Icon size={18} aria-hidden="true"/></span>
       <span><strong>{labels[type]}</strong><small>{dimensions(option)}</small></span>
       <span className="sg-artwork-format-outline" style={{'--art-ratio':width+' / '+height}} aria-hidden="true"/>
      </button>;
     })}
    </div>
    {lane!=='poster'&&<p className="sg-artwork-suggested">Suggested for this screen: <strong>{labels[recommended[0]]}</strong>. You can use any format above.</p>}
    <div className="sg-artwork-actions">
     <button type="button" aria-pressed={fitted} onClick={()=>setFitted(value=>!value)}><Crop size={17} aria-hidden="true"/> Simulate wide crop</button>
     <button type="button" aria-pressed={isSaved} onClick={saveVariation}><Bookmark size={17} aria-hidden="true"/> {isSaved?'Saved':'Save this format'}</button>
    </div>
    <a className="sg-artwork-source" href={asset[4]||fullAsset(asset)} target="_blank" rel="noreferrer">
     {asset[4]?'Open official print ZIP':'Open original on Rockstar'} <ArrowUpRight size={17} aria-hidden="true"/>
    </a>
    <p className="sg-artwork-provenance">
     Artwork: <a href={artworkSource} target="_blank" rel="noreferrer">Rockstar Games</a>. {asset[4]?'The print pack is hosted by Rockstar (19.25 × 26.33 in).':fitted?'This crop only affects the preview. The original keeps its published dimensions.':'The preview is scaled. The original file is not changed.'}
    </p>
   </div>
  </div>
  <details className="sg-artwork-saved">
   <summary>Saved artwork <span>{savedEntries.length}</span></summary>
   <p>This selection stays in this browser.</p>
   {savedEntries.length>0?<ul>{savedEntries.map(({matching,option,value})=><li key={value}>
    <button type="button" onClick={()=>openSaved(matching,option)}>{matching.title} · {labels[option[0]]} · {dimensions(option)}</button>
   </li>)}</ul>:<p>No artwork saved yet.</p>}
  </details>
 </section>;
}

// Source: Rockstar's Artwork & Wallpapers inventory. Entries describe public images
// and original dimensions; thumbnails are streamed from the publisher, never mirrored.
const artworks = [
 {id:"rooftop",lane:"wallpaper",title:"Jason and Lucia Rooftop",assets:
  [["landscape",3840,2160,"Jason_Lucia_Rooftop_landscape.0c6p5do~-8~7..jpg"],
   ["square",2160,2160,"Jason_Lucia_Rooftop_square.0yf02qi.qi6~2.jpg"],
   ["portrait",2160,3840,"Jason_Lucia_Rooftop_portrait.0zqtzhla4_kel.jpg"],
   ["phone",2160,4800,"Jason_Lucia_Rooftop_phone.0xvj_ahfbhpyd.jpg"],
   ["tablet",2160,2160,"Jason_Lucia_Rooftop_tablet.12~ssnz5l78-h.jpg"],
   ["ultrawide",5120,2160,"Jason_Lucia_Rooftop_ultrawide.16ihdjb5jjs.w.jpg"]]
  ,logo:[["landscape",3840,2160,"Jason_Lucia_Rooftop_With_Logos_landscape.04l3xybfa4~6m.jpg"],["square",2160,2160,"Jason_Lucia_Rooftop_With_Logos_square.0flo0g9hzc1~..jpg"],["portrait",2160,3840,"Jason_Lucia_Rooftop_With_Logos_portrait.0ayp8w65o9rg..jpg"]]
 },
 {id:"lock-and-load",lane:"wallpaper",title:"Jason and Lucia Lock and Load",assets:
  [["landscape",3840,2160,"Jason_Lucia_Lock_And_Load_landscape.0l9s5w7ih9p~3.jpg"],
   ["square",2160,2160,"Jason_Lucia_Lock_And_Load_square.04ut.a_s8vsi_.jpg"],
   ["portrait",1080,1920,"Jason_Lucia_Lock_And_Load_portrait.05rn1s.i1yaqj.jpg"],
   ["phone",2160,4800,"Jason_Lucia_Lock_And_Load_phone.0ie39e_.q3v2a.jpg"],
   ["tablet",3840,3840,"Jason_Lucia_Lock_And_Load_tablet.0wvpvig400.um.jpg"],
   ["ultrawide",5120,2160,"Jason_Lucia_Lock_And_Load_ultrawide.03-p3fc2s8owz.jpg"]]
  ,logo:[["landscape",3840,2160,"Jason_Lucia_Lock_And_Load_With_Logos_landscape.13z.1pzvhq5dn.jpg"],["square",2160,2160,"Jason_Lucia_Lock_And_Load_With_Logos_square.0h1j~ci-z.zh-.jpg"],["portrait",1080,1920,"Jason_Lucia_Lock_And_Load_With_Logos_portrait.145tqj0sldkk4.jpg"]]
 },
 {id:"robbery",lane:"wallpaper",title:"Jason and Lucia Robbery",assets:
  [["landscape",3840,2160,"Jason_and_Lucia_Robbery_landscape.09c8a~do21h4p.jpg"],
   ["square",2160,2160,"Jason_and_Lucia_Robbery_square.0rt_3glri3.u-.jpg"],
   ["portrait",1080,1920,"Jason_and_Lucia_Robbery_portrait.0fb~e1-td8xog.jpg"],
   ["phone",2160,4800,"Jason_and_Lucia_Robbery_phone.17u-34gj0wjex.jpg"],
   ["tablet",3840,3840,"Jason_and_Lucia_Robbery_tablet.06d7zvwzu78d6.jpg"],
   ["ultrawide",5120,2160,"Jason_and_Lucia_Robbery_ultrawide.0myxdwh7wkbwy.jpg"]]
  ,logo:[["landscape",3840,2160,"Jason_and_Lucia_Robbery_With_Logo_landscape.0sjdgaq91u2yn.jpg"],["square",2160,2160,"Jason_and_Lucia_Robbery_With_Logo_square.0-qe329xj-bk9.jpg"],["portrait",2160,3840,"Jason_and_Lucia_Robbery_With_Logo_portrait.07xz-k91yttg7.jpg"]]
 },
 {id:"beach",lane:"wallpaper",title:"Jason and Lucia Beach",assets:
  [["landscape",3840,2160,"Jason_and_Lucia_Beach_landscape.0419q._86ukpt.jpg"],
   ["square",2160,2160,"Jason_and_Lucia_Beach_square.0nnxubu7dxqky.jpg"],
   ["portrait",1080,1920,"Jason_and_Lucia_Beach_portrait.18bejba1ja2jn.jpg"],
   ["phone",2160,4800,"Jason_and_Lucia_Beach_phone.0_stuhzopjvgo.jpg"],
   ["tablet",3840,3840,"Jason_and_Lucia_Beach_tablet.0e8_56rl_k5mh.jpg"],
   ["ultrawide",5120,2160,"Jason_and_Lucia_Beach_ultrawide.0n9063mlg7f.u.jpg"]]
  ,logo:[["landscape",3840,2160,"Jason_Lucia_Beach_With_Logos_landscape.0-pt.f1zv6g5j.jpg"],["square",2160,2160,"Jason_Lucia_Beach_With_Logos_square.0vwkmzh7x-kg4.jpg"],["portrait",1080,1920,"Jason_Lucia_Beach_With_Logos_portrait.12dxajhj.u5j..jpg"]]
 },
 {id:"duo-02",lane:"wallpaper",title:"Jason and Lucia 02",assets:
  [["landscape",3840,2160,"Jason_and_Lucia_02_landscape.0cosv-uzbpt91.jpg"],
   ["square",2160,2160,"Jason_and_Lucia_02_square.0jnnm~4~.3cbg.jpg"],
   ["portrait",2160,3840,"Jason_and_Lucia_02_portrait.0r8ouy1g~z3k6.jpg"],
   ["phone",2160,4800,"Jason_and_Lucia_02_phone_A.078v57qolbs71.jpg"],
   ["phone",2160,4800,"Jason_and_Lucia_02_phone_B.05ardai.7063o.jpg"],
   ["tablet",3840,3840,"Jason_and_Lucia_02_tablet.12tzh7wsyxe1w.jpg"],
   ["ultrawide",5120,2160,"Jason_and_Lucia_02_ultrawide.09dke7w7_v~z_.jpg"]]
  ,logo:[["landscape",3840,2160,"Jason_and_Lucia_02_With_Logos_landscape.06dxl36hnr3~4.jpg"],["square",2160,2160,"Jason_and_Lucia_02_With_Logos_square.14n4iph89gk.d.jpg"],["portrait",2160,3840,"Jason_and_Lucia_02_With_Logos_portrait.0g~l2f4wy~yuv.jpg"]]
 },
 {id:"duo-01",lane:"wallpaper",title:"Jason and Lucia 01",assets:
  [["landscape",3840,2160,"Jason_and_Lucia_01_landscape.12x2gvspcm_3m.jpg"],
   ["square",2160,2160,"Jason_and_Lucia_01_square.07ts01r5ebl3a.jpg"],
   ["portrait",2160,3840,"Jason_and_Lucia_01_portrait.0dd7dov3hrtjv.jpg"],
   ["phone",2160,4800,"Jason_and_Lucia_01_phone.16wvfdwd_p8f0.jpg"],
   ["tablet",3840,3840,"Jason_and_Lucia_01_tablet.0xit1v.q7fhg6.jpg"],
   ["ultrawide",5120,2160,"Jason_and_Lucia_01_ultrawide.0j~2r5~usn86h.jpg"]]
  ,logo:[["landscape",3840,2160,"Jason_and_Lucia_01_With_Logos_landscape.04a3h9o2l4tmn.jpg"],["square",2160,2160,"Jason_and_Lucia_01_With_Logos_square.0dj1osv-4xscd.jpg"],["portrait",2160,3840,"Jason_and_Lucia_01_With_Logos_portrait.0vi8bs0-64ds3.jpg"]]
 },
 {id:"cover",lane:"wallpaper",title:"Official Cover Art",assets:
  [["landscape",3840,2160,"Official_Cover_Art_landscape.12.uu2irr.2_a.jpg"],
   ["square",2160,2160,"Official_Cover_Art_square.10.vgeiw52wkr.jpg"],
   ["portrait",1080,1920,"Official_Cover_Art_portrait.0_q101pt77mgu.jpg"],
   ["phone",2160,4800,"Official_Cover_Art_phone.0ufu1o6l.ijdb.jpg"],
   ["tablet",3840,3840,"Official_Cover_Art_tablet.02g1-9rnvku2p.jpg"],
   ["ultrawide",5120,2160,"Official_Cover_Art_ultrawide.0a2d50ynm-0ci.jpg"]]
 },
 {id:"album",lane:"wallpaper",title:"The Album Cover Art",assets:
  [["landscape",3840,2160,"The_Album_Cover_Art_landscape.000ifb9a.j-gp.jpg"],
   ["square",2160,2160,"The_Album_Cover_Art_square.0s5-7fm8xnns8.jpg"],
   ["portrait",1080,1920,"The_Album_Cover_Art_portrait.10ymqbh.qytj7.jpg"]]
 },
 {id:"jason-lucia-motel",lane:"wallpaper",title:"Jason and Lucia Motel",assets:
  [["landscape",3840,2160,"Jason_and_Lucia_Motel_landscape.08edvuwtm-20v.jpg"],
   ["square",2160,2160,"Jason_and_Lucia_Motel_square.0ztmsiw5le8zb.jpg"],
   ["portrait",2160,3840,"Jason_and_Lucia_Motel_portrait.0fvo.5bm7t9je.jpg"],
   ["phone",2160,4800,"Jason_and_Lucia_Motel_phone.06-dpvw7ja6mj.jpg"],
   ["tablet",3840,3840,"Jason_and_Lucia_Motel_tablet.136ka--mg58hu.jpg"],
   ["ultrawide",5120,2160,"Jason_and_Lucia_Motel_ultrawide.0k163y-hd~wc5.jpg"]]
 },
 {id:"cal-hampton",lane:"wallpaper",title:"Cal Hampton",assets:
  [["landscape",3840,2160,"Cal_Hampton_landscape.17k7bnt3myg.2.jpg"],
   ["square",2160,2160,"Cal_Hampton_square.0hbw81skaifx~.jpg"],
   ["portrait",2160,3840,"Cal_Hampton_portrait.179.1dxrk8_d5.jpg"],
   ["phone",2160,4800,"Cal_Hampton_phone.0phbjn0pxhjdv.jpg"],
   ["tablet",3840,3840,"Cal_Hampton_tablet.05w1ag6o8oxzw.jpg"],
   ["ultrawide",5120,2160,"Cal_Hampton_ultrawide.0.cj_8_gahigx.jpg"]]
 },
 {id:"boobie-ike",lane:"wallpaper",title:"Boobie Ike",assets:
  [["landscape",3840,2160,"Boobie_Ike_landscape.0ldnbn87k-8mq.jpg"],
   ["square",2160,2160,"Boobie_Ike_square.0xca-z2.qvb7k.jpg"],
   ["portrait",2160,3840,"Boobie_Ike_portrait.0b-b3v7-sqc-7.jpg"],
   ["phone",2160,4800,"Boobie_Ike_phone.03yyy23tn2-z~.jpg"],
   ["tablet",3840,3840,"Boobie_Ike_tablet.0w.idj_zbh-5y.jpg"],
   ["ultrawide",5120,2160,"Boobie_Ike_ultrawide.06t0i5qi2qgoc.jpg"]]
 },
 {id:"drequan-priest",lane:"wallpaper",title:"Dre'Quan Priest",assets:
  [["landscape",3840,2160,"DreQuan_Priest_landscape.0_b7hszyze6cy.jpg"],
   ["square",2160,2160,"DreQuan_Priest_square.0mgt9jj1o9~s0.jpg"],
   ["portrait",2160,3840,"DreQuan_Priest_portrait.06zwxhaq3-ul3.jpg"],
   ["phone",2160,4800,"DreQuan_Priest_phone.003sj-0bd6.ug.jpg"],
   ["tablet",3840,3840,"DreQuan_Priest_tablet.0kjm_v913yw~~.jpg"],
   ["ultrawide",5120,2160,"DreQuan_Priest_ultrawide.0psz5mjf9.vpl.jpg"]]
 },
 {id:"real-dimez",lane:"wallpaper",title:"Real Dimez",assets:
  [["landscape",3840,2160,"Real_Dimez_landscape.0637akp_a5a_q.jpg"],
   ["square",2160,2160,"Real_Dimez_square.14-hvwx83wy7f.jpg"],
   ["portrait",2160,3840,"Real_Dimez_portrait.08x5fz2k.zqrd.jpg"],
   ["phone",2160,4800,"Real_Dimez_phone.12tkoe_bos_9m.jpg"],
   ["tablet",3840,3840,"Real_Dimez_tablet.12ptkhdiqmcum.jpg"],
   ["ultrawide",5120,2160,"Real_Dimez_ultrawide.0ewb5gyk1t6xw.jpg"]]
 },
 {id:"raul-bautista",lane:"wallpaper",title:"Raul Bautista",assets:
  [["landscape",3840,2160,"Raul_Bautista_landscape.11_3hd0fr69~j.jpg"],
   ["square",2160,2160,"Raul_Bautista_square.15-q432d71h5h.jpg"],
   ["portrait",2160,3840,"Raul_Bautista_portrait.01w3r6er0z2t9.jpg"],
   ["phone",2160,4800,"Raul_Bautista_phone.00y6zluvo8x5t.jpg"],
   ["tablet",3840,3840,"Raul_Bautista_tablet.0tbnh-tn_5v4b.jpg"],
   ["ultrawide",5120,2160,"Raul_Bautista_ultrawide.00phboz4iceqo.jpg"]]
 },
 {id:"brian-heder",lane:"wallpaper",title:"Brian Heder",assets:
  [["landscape",3840,2160,"Brian_Heder_landscape.0a-egj5b8yo1q.jpg"],
   ["square",2160,2160,"Brian_Heder_square.0~z44pvycylnf.jpg"],
   ["portrait",2160,3840,"Brian_Heder_portrait.0v7u682b~2ih1.jpg"],
   ["phone",2160,4800,"Brian_Heder_phone.01h8mp2helcq..jpg"],
   ["tablet",3840,3840,"Brian_Heder_tablet.1463hiklnaw8b.jpg"],
   ["ultrawide",5120,2160,"Brian_Heder_ultrawide.04e4.7xllj7sp.jpg"]]
 },
 {id:"vice-city-postcard",lane:"postcard",title:"Vice City Postcard",assets:
  [["landscape",3840,2160,"Vice_City_Postcard_landscape.0v2njmlk2n-qm.jpg"],
   ["square",2160,2160,"Vice_City_Postcard_square.0-3vs90osir2l.jpg"],
   ["portrait",2160,3840,"Vice_City_Postcard_portrait.0k63actg~87yd.jpg"],
   ["phone",2160,4800,"Vice_City_Postcard_phone.0s0gk7s4jw1l7.jpg"],
   ["tablet",3840,3840,"Vice_City_Postcard_tablet.12oyphnnrf79_.jpg"],
   ["ultrawide",5120,2160,"Vice_City_Postcard_ultrawide.139b_8_c8jx~6.jpg"]]
 },
 {id:"leonida-keys-postcard",lane:"postcard",title:"Leonida Keys Postcard",assets:
  [["landscape",3840,2160,"Leonida_Keys_Postcard_landscape.05oezf2h--~ed.jpg"],
   ["square",2160,2160,"Leonida_Keys_Postcard_square.158dqyq9lkt0o.jpg"],
   ["portrait",2160,3840,"Leonida_Keys_Postcard_portrait.11srv9iz6mz07.jpg"],
   ["phone",2160,4800,"Leonida_Keys_Postcard_phone.0v9d~fcsd78is.jpg"],
   ["tablet",3840,3840,"Leonida_Keys_Postcard_tablet.11vqxj7-wanbo.jpg"],
   ["ultrawide",5120,2160,"Leonida_Keys_Postcard_ultrawide.0u0z4n70wv_dp.jpg"]]
 },
 {id:"port-gellhorn-postcard",lane:"postcard",title:"Port Gellhorn Postcard",assets:
  [["landscape",3840,2160,"Port_Gellhorn_Postcard_landscape.176c2o75nmcr8.jpg"],
   ["square",2160,2160,"Port_Gellhorn_Postcard_square.0ny4jkvlcoj-8.jpg"],
   ["portrait",2160,3840,"Port_Gellhorn_Postcard_portrait.08g112k4tmg-z.jpg"],
   ["phone",2160,4800,"Port_Gellhorn_Postcard_phone.0tu6jtext22g2.jpg"],
   ["tablet",3840,3840,"Port_Gellhorn_Postcard_tablet.12l8fy_uf42kx.jpg"],
   ["ultrawide",5120,2160,"Port_Gellhorn_Postcard_ultrawide.0lezxe.xi__-j.jpg"]]
 },
 {id:"ambrosia-postcard",lane:"postcard",title:"Ambrosia Postcard",assets:
  [["landscape",3840,2160,"Ambrosia_Postcard_landscape.0gd~9a41ia-rt.jpg"],
   ["square",2160,2160,"Ambrosia_Postcard_square.0yf~yp33c496i.jpg"],
   ["portrait",2160,3840,"Ambrosia_Postcard_portrait.07yax-_66b7av.jpg"],
   ["phone",2160,4800,"Ambrosia_Postcard_phone.0mfggo2i8ch~q.jpg"],
   ["tablet",3840,3840,"Ambrosia_Postcard_tablet.0g0aj3hwfo-p1.jpg"],
   ["ultrawide",5120,2160,"Ambrosia_Postcard_ultrawide.16ngops~7ctsq.jpg"]]
 },
 {id:"grassrivers-postcard",lane:"postcard",title:"Grassrivers Postcard",assets:
  [["landscape",3840,2160,"Grassrivers_Postcard_landscape.15-10i39nhex2.jpg"],
   ["square",2160,2160,"Grassrivers_Postcard_square.02j6zj2p57ref.jpg"],
   ["portrait",2160,3840,"Grassrivers_Postcard_portrait.06q3yep8a2zp8.jpg"],
   ["phone",2160,4800,"Grassrivers_Postcard_phone.0atno.f2ul8v2.jpg"],
   ["tablet",3840,3840,"Grassrivers_Postcard_tablet.0wam~2sdvvaje.jpg"],
   ["ultrawide",5120,2160,"Grassrivers_Postcard_ultrawide.044.2~5usdnmn.jpg"]]
 },
 {id:"mt-kalaga-postcard",lane:"postcard",title:"Mount Kalaga National Park Postcard",assets:
  [["landscape",3840,2160,"Mount_Kalaga_National_Park_Postcard_landscape.0c1cb4ocq16n3.jpg"],
   ["square",2160,2160,"Mount_Kalaga_National_Park_Postcard_square.0pup22ov32ke..jpg"],
   ["portrait",2160,3840,"Mount_Kalaga_National_Park_Postcard_portrait.0u0nh0~qdm5ln.jpg"],
   ["phone",2160,4800,"Mount_Kalaga_National_Park_Postcard_phone.0ptlsg7.zmd5f.jpg"],
   ["tablet",3840,3840,"Mount_Kalaga_National_Park_Postcard_tablet.0_10ty8mgw7fn.jpg"],
   ["ultrawide",5120,2160,"Mount_Kalaga_National_Park_Postcard_ultrawide.0n~imnw0pqxpc.jpg"]]
 },
 {id:"print",lane:"poster",title:"Leonida Map & Cover Art Poster",assets:
  [["map",2805,3840,"Leonida_Map_Poster.08ir77j-.26ny.jpg"],
   ["cover_art",2805,3840,"Cover_Art_Poster.05g75soif2t00.jpg"],
   ["map_printable",2805,3840,"Leonida_Map_Poster.08ir77j-.26ny.jpg","https://media-rockstargames-com.akamaized.net/VI/downloads/artwork_wallpapers/Leonida_Map_Poster_Printable.zip"],
   ["cover_art_printable",2805,3840,"Cover_Art_Poster.05g75soif2t00.jpg","https://media-rockstargames-com.akamaized.net/VI/downloads/artwork_wallpapers/Cover_Art_Poster_Printable.zip"]]
 },
];
