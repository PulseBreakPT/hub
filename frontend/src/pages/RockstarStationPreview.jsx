import { useId, useState } from 'react';
import { ArrowUpRight, Headphones } from 'lucide-react';

// These station IDs were offered by Rockstar's public Share → Embed → Simple Player menu.
// There is deliberately no fuzzy match or fallback to another station.
const SKINS=Object.freeze({
 'circoloco-records-radio':'circoloco',
 'cocoteo-fm':'cocoteo-fm',
 'back-country-radio':'back-country-radio',
 'afrobank-fm':'afrobank',
 'radio-the-chamber-106-6':'the-chamber',
 'flash-fm':'flash-fm',
 'dirty-south-classics':'dirty-south-classics',
});
const MUSIC='https://www.rockstargames.com/VI/music';

export default function RockstarStationPreview({entry}){
 const [open,setOpen]=useState(false);
 const id=useId();
 const skin=Object.hasOwn(SKINS,entry.slug)?SKINS[entry.slug]:null;
 if(!skin)return null;

 return <section className="radio-story-section radio-official-preview" aria-labelledby={id+'-heading'} data-testid="rockstar-radio-preview">
  <h2 id={id+'-heading'}>Listen to this station</h2>
  <p>This short sample comes from Rockstar Games. No player connects until you load it.</p>
  <div className="radio-preview-actions">
   <button className="btn btn-ghost" type="button" aria-controls={id+'-player'} aria-expanded={open} onClick={()=>setOpen(value=>!value)}>
    <Headphones size={17} aria-hidden="true"/>{open?'Close Rockstar player':'Load Rockstar preview'}
   </button>
   <a href={MUSIC} target="_blank" rel="noopener noreferrer">Open Rockstar’s music page <ArrowUpRight size={14} aria-hidden="true"/></a>
  </div>
  <div id={id+'-player'} hidden={!open}>
   {open&&<iframe className="radio-preview-iframe" title={'Official Rockstar preview: '+entry.title}
    src={MUSIC+'/embed/'+skin+'/simple'} referrerPolicy="strict-origin-when-cross-origin" allow="encrypted-media" />}
  </div>
 </section>;
}
