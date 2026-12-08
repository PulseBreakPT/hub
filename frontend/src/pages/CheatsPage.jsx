import { InputGroup,InputGroupInput,InputGroupAddon } from '../components/ui/input-group';
import { Kbd,KbdGroup } from '../components/ui/kbd';
import { Search } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
import { SiteSelectField } from '../components/SiteSelect';
import { useState } from 'react';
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
 const platform=preferredPlatform==='xbox'?'xbox':'ps5';
 const setPlatform=value=>update('platform',value);
 const [category, setCategory] = useState('');
 const [params,setParams]=useSearchParams();
 const query=params.get('q')||'';
 const setQuery=value=>setParams(previous=>{const next=new URLSearchParams(previous);if(value)next.set('q',value);else next.delete('q');return next;},{replace:true});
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

  </div>
  <aside className="content-notice"><Info size={18} aria-hidden="true"/><p><strong>Save first.</strong> Activating a cheat prevents saving and earning {selected.award} in that session. Quit and reload your clean save to resume normal progress.</p></aside>
  <div className="catalogue-toolbar cheat-toolbar">
   <label className="field search-field">Find a cheat<InputGroup><InputGroupAddon><Search size={16} aria-hidden="true"/></InputGroupAddon><InputGroupInput type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Money, weather, tank…"/></InputGroup></label>
   <SiteSelectField label="Category" testId="cheat-category" value={category} onValueChange={setCategory} options={[{value:'',label:'All categories'},...groups.map(group=>({value:group.id,label:group.title}))]}/>
   <fieldset className="cheat-platform">
    <legend>Choose console</legend>
    <RadioGroup className="cheat-platform-options" aria-label="Choose console" value={platform} onValueChange={setPlatform}>
     {Object.entries(platforms).map(([id, value]) => <label key={id} htmlFor={`cheat-console-${id}`}><RadioGroupItem id={`cheat-console-${id}`} value={id}/><span>{value.title}</span></label>)}
    </RadioGroup>
   </fieldset>
   <p role="status" className="result-total">{count} of {total} cheats</p>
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
