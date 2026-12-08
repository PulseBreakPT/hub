import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { entryPath } from '../lib/api';
import { useStore } from '../lib/store';
import { ROCKSTAR_SCREENSHOTS } from '../data/officialStills.mjs';
import { MAP_CREDITS, MAP_LICENSE, MAP_ORIGINAL } from '../lib/dossierMapArt.mjs';
import './creditsOrientation.css';

const OFFICIAL_CREDITS = 'https://www.rockstargames.com/VI/credits';
const CAST_SOURCE = OFFICIAL_CREDITS+'#cast';
const CAST_SAMPLE = ['jason-duval', 'lucia-caminos', 'cal-hampton'];

const groups = [
  { id: 'credit-performances', number: '01', title: 'Performances', description: 'A sample of voice credits matched to the publisher’s cast listing.' },
  { id: 'credit-artwork', number: '02', title: 'Artwork & interface', description: 'Game imagery, community map tiles and the components of this interface.' },
  { id: 'credit-research', number: '03', title: 'Research & data', description: 'Where this companion checks facts and where it uses attributed community references.' },
];

function CreditSource({ name, href, note, testId }) {
  return <li className="sg-credit-row">
    <a href={href} target="_blank" rel="noreferrer" data-testid={testId}>{name}<ArrowUpRight size={16} aria-hidden="true"/></a>
    {note&&<p>{note}</p>}
  </li>;
}

function CreditJump({ id, children }) {
  const { hash }=useLocation();
  const to='#'+id;
  return <Link to={to} onClick={event=>{
    if(hash!==to||event.button!==0||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    const target=document.getElementById(id);
    if(target){
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'start',behavior:'instant'});
    }
  }}>{children}</Link>;
}

export default function CreditsOrientation({ entries }) {
  const { spoilers }=useStore();
  const { hash }=useLocation();
  useEffect(()=>{
    const id=hash.slice(1);
    if(!groups.some(group=>group.id===id))return undefined;
    const frame=requestAnimationFrame(()=>document.getElementById(id)?.focus({preventScroll:true}));
    return ()=>cancelAnimationFrame(frame);
  },[hash]);
  const actors=CAST_SAMPLE.flatMap(slug=>{
    const record=entries.find(e=>e.slug===slug&&e.published&&!e.retired&&(!e.spoiler||spoilers));
    if(!record?.sources?.includes(CAST_SOURCE))return [];
    const name=record.facts?.find(([key])=>key==='Voice actor')?.[1];
    return typeof name==='string'&&name.trim()&&!/unknown|not documented|uncredited/i.test(name)?[{record,name}]:[];
  });
  const panels=[
    <div key="performances" className="sg-credit-roles">
      <div>
        <h3>Voice cast</h3>
        {actors.length>0&&<ul>{actors.map(({record,name})=><li className="sg-credit-row" key={record.slug}>
          <Link to={entryPath(record)}>{name}<ArrowUpRight size={16} aria-hidden="true"/></Link>
          <p>{record.title}</p>
        </li>)}</ul>}
      </div>
      <div>
        <h3>Complete listings</h3>
        <ul>
          <CreditSource name="Rockstar Games cast credits" href={CAST_SOURCE} note="The publisher’s credits are the primary reference."/>
          <li className="sg-credit-row"><Link to="/cast">Search the Hub’s cast directory<ArrowUpRight size={16} aria-hidden="true"/></Link><p>Browse credited roles with the current spoiler preference.</p></li>
        </ul>
      </div>
    </div>,
    <div key="artwork" className="sg-credit-roles">
      <div><h3>Game photography</h3><ul>
        <CreditSource name="Rockstar Games art credits" href={OFFICIAL_CREDITS+'#art'} />
        <CreditSource name="Rockstar Games media credits" href={OFFICIAL_CREDITS+'#gta-media'} />
        <CreditSource name="Rockstar Games screenshot gallery" href={ROCKSTAR_SCREENSHOTS} note="Images used in the companion retain their individual captions and source links."/>
      </ul></div>
      <div><h3>Community cartography & interface</h3><ul>
        <CreditSource name="GTA VI Mapping Community" href={MAP_ORIGINAL} note="Original map attribution for the community tiles used on individual place records."/>
        <CreditSource name="GTA Town map credits" href={MAP_CREDITS}/>
        <CreditSource name="Creative Commons Attribution 4.0" href={MAP_LICENSE} note="License for the credited community map tiles, not for Rockstar artwork."/>
        <CreditSource name="Lucide" href="https://lucide.dev/" note="Interface icon library."/>
        <li className="sg-credit-row"><h4>Typography</h4><p>Barlow Condensed, Plus Jakarta Sans, Yellowtail and Space Grotesk appear across the companion’s interface.</p></li>
      </ul></div>
    </div>,
    <div key="research" className="sg-credit-roles">
      <div><h3>Publisher & platform</h3><ul>
        <CreditSource name="Rockstar Games" href="https://www.rockstargames.com/VI" note="Official game, platform and media references." testId="info-rockstar"/>
        <CreditSource name="Rockstar Games writing credits" href={OFFICIAL_CREDITS+'#writing'} />
        <CreditSource name="Rockstar Games audio credits" href={OFFICIAL_CREDITS+'#audio'} />
        <CreditSource name="PlayStation" href="https://www.playstation.com/en-us/games/grand-theft-auto-vi/" note="Platform, product and edition reference." testId="info-playstation"/>
      </ul></div>
      <div><h3>Community references</h3><ul>
        <CreditSource name="GTA Town" href="https://gtatown.com" note="Community catalogue and source-linked game references." testId="info-gtatown"/>
        <CreditSource name="GTABase" href="https://www.gtabase.com/gta-6/vehicles" note="Community vehicle references." testId="info-gtabase"/>
      </ul></div>
    </div>,
  ];
  return <article className="sg-credits-desk" data-testid="info-page">
    <div className="sg-credits-intro">
      <div>
        <p className="sg-credits-kicker">The source desk</p>
        <p>The Hub is an independent fan companion. Grand Theft Auto and associated marks belong to their owners. A credit or link does not imply affiliation or endorsement.</p>
        <div className="sg-credits-policies">
          <Link to="/editorial-policy" data-testid="info-editorial-link">Editorial policy<ArrowUpRight size={16} aria-hidden="true"/></Link>
          <Link to="/corrections" data-testid="info-corrections-link">Prepare a correction<ArrowUpRight size={16} aria-hidden="true"/></Link>
        </div>
      </div>
      <nav className="sg-credit-index" aria-label="Credit sections">
        {groups.map(group=><CreditJump key={group.id} id={group.id}><span aria-hidden="true">{group.number}</span>{group.title}<ArrowDown size={16} aria-hidden="true"/></CreditJump>)}
      </nav>
    </div>
    {groups.map((group,index)=><section className={`sg-credit-group${index===0?' sg-credit-group--opening':''}`} key={group.id} data-testid={`info-section-${index}`} aria-labelledby={group.id}>
      <div className="sg-credit-heading">
        <span aria-hidden="true">{group.number}</span>
        <div><h2 id={group.id} tabIndex={-1}>{group.title}</h2><p>{group.description}</p></div>
      </div>
      {panels[index]}
      {groups[index+1]&&<div className="sg-credit-next"><CreditJump id={groups[index+1].id}>Next section: {groups[index+1].title}<ArrowDown size={16} aria-hidden="true"/></CreditJump></div>}
    </section>)}
  </article>;
}
