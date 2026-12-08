import { InputGroup,InputGroupInput,InputGroupAddon } from '../components/ui/input-group';
import { Kbd,KbdGroup } from '../components/ui/kbd';
import { Search, Link2, X } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
import { SiteSelectField } from '../components/SiteSelect';
import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore } from '../lib/store';
import { Info } from 'lucide-react';
import groups from '../data/cheats.json';
import './cheats.css';

const total = groups.reduce((count, group) => count + group.records.length, 0);
const names = { '↑': 'Up', '→': 'Right', '↓': 'Down', '←': 'Left' };
const platforms = {
 ps5: { title: 'PS5', keys: 'L1 + R1', award: 'trophies' },
 xbox: { title: 'Xbox Series X|S', keys: 'LB + RB', award: 'achievements' },
};

export default function CheatsPage() {
 const {platform:preferredPlatform,update}=useStore();
 const [params,setParams]=useSearchParams();
 const searchInput=useRef(null);
 const [share,setShare]=useState('');
 const platformParam=params.get('platform');
 const platform=Object.hasOwn(platforms,platformParam)?platformParam:preferredPlatform==='xbox'?'xbox':'ps5';
 const categoryParam=params.get('category');
 const category=groups.some(group=>group.id===categoryParam)?categoryParam:'';
 const query=params.get('q')||'';
 const setFilter=(key,value)=>{setShare('');setParams(previous=>{const next=new URLSearchParams(previous);if(value)next.set(key,value);else next.delete(key);return next;},{replace:true});};
 const setPlatform=value=>{if(!Object.hasOwn(platforms,value))return;update('platform',value);setFilter('platform',value);};
 const clear=()=>{setShare('');setParams(previous=>{const next=new URLSearchParams(previous);next.delete('q');next.delete('category');return next;},{replace:true});searchInput.current?.focus();};
 const shareView=async()=>{
  const url=new URL(window.location.href);
  url.searchParams.set('platform',platform);
  try{await navigator.clipboard.writeText(url.href);setShare('Link copied. It keeps this console and your filters.');}
  catch{setFilter('platform',platform);setShare('Copy the link from the address bar to share this view.');}
 };
 const selected = platforms[platform];
 const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
 const visible = groups.filter(group => !category || group.id === category).map(group => ({
  ...group,
  records: group.records.filter(record => {
   const text = `${group.title} ${record.name} ${record.effect} ${record.requirement}`.toLowerCase();
   return terms.every(term => text.includes(term));
  }),
 })).filter(group => group.records.length);
 const count = visible.reduce((n, group) => n + group.records.length, 0);

 return <section className="cheat-guide" aria-label="Story Mode cheat list">
  <div className="cheat-start card-glass">
   <div>
    <p className="eyebrow cheat-kicker">STORY MODE ONLY</p>
    <h2>Before entering a code</h2>
    <p>Finish the main story, then open <strong>Progress → Cheats</strong> to check individual unlocks. Open the in-game phone with D-pad Up. Hold <strong>{selected.keys}</strong> and enter the arrows in order. The directional sequence is the same on both consoles.</p>
   </div>
   <fieldset className="cheat-platform">
    <legend>Choose console</legend>
    <RadioGroup className="cheat-platform-options" aria-label="Choose console" value={platform} onValueChange={setPlatform}>
     {Object.entries(platforms).map(([id, value]) => <label key={id} htmlFor={`cheat-console-${id}`}><RadioGroupItem id={`cheat-console-${id}`} value={id}/><span>{value.title}</span></label>)}
    </RadioGroup>
   </fieldset>
  </div>
  <aside className="content-notice"><Info size={18} aria-hidden="true"/><p><strong>Save first.</strong> Activating a cheat prevents saving and earning {selected.award} in that session. Quit and reload your clean save to resume normal progress.</p></aside>
  <div className="catalogue-toolbar cheat-toolbar">
   <label className="field search-field">Find a cheat<InputGroup><InputGroupAddon><Search size={16} aria-hidden="true"/></InputGroupAddon><InputGroupInput ref={searchInput} type="search" value={query} onChange={event => setFilter('q',event.target.value)} placeholder="Money, weather, tank…"/></InputGroup></label>
   <SiteSelectField label="Category" testId="cheat-category" value={category} onValueChange={value=>setFilter('category',value)} options={[{value:'',label:'All categories'},...groups.map(group=>({value:group.id,label:group.title}))]}/>
   <p role="status" className="result-total">{count} of {total} cheats</p>
   <div className="cheat-view-actions">
    {(query||category)&&<button type="button" className="btn btn-ghost" onClick={clear}><X size={15} aria-hidden="true"/>Clear filters</button>}
    <button type="button" className="btn btn-ghost" onClick={shareView}><Link2 size={15} aria-hidden="true"/>Share this view</button>
   </div>
   <span role="status" className="cheat-share-status">{share}</span>
  </div>
  {!count && <p className="card-glass cheat-empty">No cheats match. Try another search or category.</p>}
  {visible.map(group => <section key={group.id} className="cheat-group" aria-labelledby={`cheat-group-${group.id}`}>
   <div className="section-heading"><h2 id={`cheat-group-${group.id}`}>{group.title}</h2><span>{group.records.length}</span></div>
   <ul className="cheat-rows">
    {group.records.map(record => <li key={record.id} id={record.id} className="cheat-row card-glass" data-testid="cheat-row">
     <div><h3>{record.name}</h3><p className="cheat-effect">{record.effect}</p>
     <p className="cheat-unlock"><strong>How to unlock</strong> {record.requirement}</p>
     {record.note && <p className="cheat-note">{record.note}</p>}{record.source&&<p className="cheat-note"><a href={record.source} target="_blank" rel="noreferrer">Data: GTA Town</a> · {record.codeSource} · {record.disablesSaving?'Disables saving':'Saving restriction not reported'} · {record.disablesTrophies?'Disables trophies':'Trophy restriction not reported'}</p>}</div>
     <div className="cheat-sequence">
      <p className="eyebrow cheat-kicker">{selected.title} · {selected.keys}</p>
      <span className="sr-only">D-pad sequence: {Array.from(record.code, direction => names[direction]).join(', ')}</span>
      <KbdGroup className="cheat-keys" aria-hidden="true">{Array.from(record.code, (direction, index) => <Kbd key={index}>{direction}</Kbd>)}</KbdGroup>
     </div>
    </li>)}
   </ul>
  </section>)}
  <p className="cheat-sources">Source-reported inputs, not tested by Leonida Companion. If guides disagree, use the code shown in your game. Checked against GTA Base’s <a href="https://www.gtabase.com/gta-6/gta-6-cheats-ps5-cheat-codes">PS5 guide</a> and <a href="https://www.gtabase.com/gta-6/gta-6-cheats-xbox-series-xs-cheat-codes">Xbox guide</a>, with <a href="https://www.pcgamer.com/games/grand-theft-auto/gta-6-cheats-list/">PC Gamer</a> and <a href="https://gtatown.com/cheats">GTA Town</a> for comparison.</p>
 </section>;
}
