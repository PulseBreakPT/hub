import { SIGNAL } from '../signal/mode';
import { DossierSectionIndex, DossierSectionsReturn } from '../signal/DossierSections';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Copy, FilePenLine } from 'lucide-react';
import { toast } from 'sonner';
import { DossierArtwork } from '../components/DossierArtwork';
import { CharacterEditorialNote, CharacterEditorialScene, CharacterClipLink, CharacterRelationshipPortraits, CharacterRegionPostcard } from '../components/RegionEditorial';
import { SpoilerGate } from '../components/Directory';
import GuideHeading from '../components/GuideHeading';
import { FavButton, Sources } from '../components/kit';
import { CHARACTER_EDITORIAL } from '../data/characterEditorial.mjs';
import { entryPath, formatDate } from '../lib/api';
import { hasOfficialSubject } from '../lib/officialSubject.mjs';
import { useStore } from '../lib/store';
import './characterStory.css';

const CREDITS='https://www.rockstargames.com/VI/credits#cast';
const editorialNotes={
 'jason-duval':'Leaving the Keys behind is harder when the work that keeps you there also pays for a place to live.',
 'lucia-caminos':'Lucia has her own idea of a way out; the hope that Jason shares it is not the same as a guarantee.',
 'cal-hampton':'Cal’s friendship with Jason is one of the ways the story connects a quiet room in the Keys to the jobs outside it.',
 'brian-heder':'For Jason, the rent and the work are two parts of the same deal.',
};
const fact=(entry,key)=>(entry.facts||[]).find(([name])=>name===key)?.[1];
const normalize=value=>String(value??'').normalize('NFKD').replace(/\p{Diacritic}/gu,'').replace(/[^a-z0-9]/gi,'').toLowerCase();
const sentence=value=>/[.!?]$/.test(value)?value:value+'.';
const phrase=(text,emphasis)=>{
 const at=emphasis?text.indexOf(emphasis):-1;
 return at<0?text:<>{text.slice(0,at)}<strong>{emphasis}</strong>{text.slice(at+emphasis.length)}</>;
};
const asList=items=>items.map((item,i)=><span key={item.key}>{i>0&&(i===items.length-1?(items.length===2?' and ':', and '):', ')}{item.element}</span>);
const trimmedPerformer = value=>value?.replace(/\s*\(.*?\)\s*$/,'').trim();

export default function CharacterStory({entry,entries}) {
 const st=useStore();
 const picked=CHARACTER_EDITORIAL[entry.slug];
 const credit=fact(entry,'Voice actor');
 const creditedName=fact(entry,'Rockstar credit');
 const primary=entry.sources?.some(url=>url.includes('rockstargames.com/VI/credits'));
 const creditOnly=/^Rockstar lists .+? in the game.s (?:full|main|additional) cast\./i.test(entry.summary||'')||Boolean(creditedName&&entry.facts?.every(([k])=>['Voice actor','Rockstar credit'].includes(k)));
 const fallback=entry.summary||'';
 const original=picked&&(!picked[5]||st.spoilers)?picked:null;
 const heading=original?.[0]||null;
 const opening=original?.[1]||(!creditOnly?fallback:null);
 const followup=original?.[2];
 const focus=original?.[3];
 const artwork=hasOfficialSubject(entry)||entry.character_photo||entry.character_photo_candidates?.length;
 const visible=e=>e.published&&!e.retired&&(!e.spoiler||st.spoilers);
 const connections=[];
 for(const row of entry.character_relationships||[]){
  const target=entries.find(x=>x.category==='personagens'&&x.character_source===row.url);
  // A named hidden character must not be introduced through another article.
  if(!target||target.slug===entry.slug||!visible(target)||connections.some(x=>x.key===target.slug))continue;
  const note=row.name?.startsWith(target.title)?row.name.slice(target.title.length).replace(/^\s*[-–·:]?\s*/, ''):null;
  connections.push({key:target.slug,record:target,element:<Link to={entryPath(target)}>{target.title}</Link>,note});
 }
 const places=[];
 for(const row of entry.character_locations||[]){
  const target=entries.find(x=>['locations','mapa'].includes(x.category)&&
    (x.source_map?.url===row.url||normalize(x.title)===normalize(row.name)));
  if(target&&!visible(target))continue;
  if(!row.name||places.some(x=>x.key===row.name))continue;
  places.push({key:row.name,element:target?<Link to={entryPath(target)}>{target.title}</Link>:row.name});
 }
 const missionRows=(entry.character_missions||[]).filter(row=>row.name);
 const linkedGuides=(entry.diving_refs||[]).map(slug=>entries.find(record=>record.slug===slug)).filter(record=>record&&visible(record));
 const television=(entry.television_refs||[]).map(slug=>entries.find(record=>record.slug===slug)).filter(record=>record&&visible(record));
 const sources=[...new Set([...(entry.sources||[]),original?.[4],entry.character_source].filter(Boolean))];
 const where=fact(entry,'Location')||fact(entry,'Region')||fact(entry,'First documented location');
 const alias=fact(entry,'Full name');
 const actorIsSelf=/\(self\)$/i.test(credit||'');
 const actorText=trimmedPerformer(credit);
 const regionalRecord=SIGNAL&&entry.region?entries.find(record=>record.category==='mapa'&&record.slug===entry.region&&visible(record)):null;
 const copy=async()=>{try{await navigator.clipboard.writeText(window.location.href);toast.success('Link copied');}catch{toast.error('Copy the link from your address bar.');}};
 const deckRole=entry.sub_group==='Protagonists'?'The leads':entry.sub_group==='Main cast'?'The main cast':creditOnly&&!original?'Cast notes':'People of Leonida';
 const chapterLead=SIGNAL&&artwork&&opening&&!entry.spoiler&&['jason-duval','lucia-caminos'].includes(entry.slug);
 const lede=opening?<p className="character-story-lede" data-testid="entry-summary">{phrase(opening,focus)}</p>:<p className="character-story-lede" data-testid="entry-summary">{credit?<>
     The <a href={primary?CREDITS:entry.character_source||sources[0]} target="_blank" rel="noreferrer">cast listing</a> credits {actorIsSelf&&normalize(actorText)===normalize(entry.title)?<><strong>{entry.title}</strong> as themself</>:<><strong>{actorText}</strong> as {creditedName||entry.title}</>}.
    </>:sentence(fallback||entry.title)}</p>;
 return <article className="character-story" data-testid={`entry-page-${entry.slug}`} data-layout="character-editorial" data-portrait={SIGNAL?(artwork?'documented':'type'):undefined}>
  <GuideHeading catalogueReturn composition={chapterLead?'chapter-lead':artwork?'portrait-feature':'compact-record'} crumbs={[{label:'Home',to:'/'},{label:'Characters',to:'/characters'}]}
    title={entry.title} description={heading} meta={<span>{deckRole}</span>}
    media={artwork?<DossierArtwork entry={entry} allowContext={!SIGNAL} sizes={chapterLead?'(max-width: 700px) 94vw, 88vw':'(max-width: 700px) 100vw, 38vw'}/>:null}>
   {chapterLead&&lede}
   <p className="character-story-byline">Leonida Companion <span>· Character desk</span></p>
   {SIGNAL&&artwork&&<CharacterClipLink entry={entry}/>}
  </GuideHeading>
  <div className="character-story-body">
   <DossierSectionIndex id="dossier-sections" className="character-story-tools" aria-label="Profile navigation" tabIndex={-1}>
    <a href="#dossier-overview">Read the profile</a>
    {(connections.length>0||places.length>0||missionRows.length>0||linkedGuides.length>0)&&<a href="#dossier-connections">In the story</a>}
    {television.length>0&&<a href="#dossier-television">Television</a>}
    <a href="#dossier-sources">Sources</a><FavButton slug={entry.slug}/>
   </DossierSectionIndex>
   <div id="dossier-overview" tabIndex={-1} className="character-story-copy">
    {!chapterLead&&lede}
    {followup&&<p>{phrase(followup,opening.includes(focus)?null:focus)}</p>}
    {SIGNAL&&original?.[5]!==true&&<CharacterEditorialNote text={editorialNotes[entry.slug]}/>}
    {picked?.[5]&&!st.spoilers&&<SpoilerGate label={`Story context for ${entry.title} may contain spoilers.`}>
     <div className="character-story-spoiler"><h2>{picked[0]}</h2>
      <p>{phrase(picked[1],picked[3])}</p><p>{picked[2]}</p>
      <p><a href={picked[4]} target="_blank" rel="noreferrer">Read the character reference</a>.</p>
     </div>
    </SpoilerGate>}
    <div id="dossier-facts" tabIndex={-1} className="character-story-context">
     {alias&&normalize(alias)!==normalize(entry.title)&&!normalize(opening).includes(normalize(alias))&&<p>The recorded full name is <strong>{alias}</strong>.</p>}
     {opening&&credit&&!normalize(opening+' '+(followup||'')).includes(normalize(actorText))&&<p>{primary?'Rockstar’s cast credits':'The character reference'} name <strong>{actorText}</strong>{actorIsSelf?' as themself':` for ${entry.title}`}.</p>}
     {where&&places.length===0&&opening&&!normalize(opening+' '+(followup||'')).includes(normalize(where))&&<p>The available location reference for {entry.title} points to {where}.</p>}
    </div>
   </div>
   {SIGNAL&&!entry.spoiler&&<CharacterEditorialScene entry={entry}/>}
   {(connections.length>0||places.length>0||missionRows.length>0||linkedGuides.length>0)&&<section id="dossier-connections" tabIndex={-1} className="character-story-section">
    <h2>In the story</h2>
    {SIGNAL&&<CharacterRelationshipPortraits records={connections.map(connection=>connection.record)}/>}
    {connections.some(x=>!x.note)&&<p>{entry.title} is linked in the character sources to {asList(connections.filter(x=>!x.note))}.</p>}
    {connections.some(x=>x.note)&&<ul className="character-story-relations">{connections.filter(x=>x.note).map(x=><li key={x.key}>{x.element}: {sentence(x.note)}</li>)}</ul>}
    {places.length>0&&<p>Documented locations for {entry.title} include {asList(places)}.</p>}
    {linkedGuides.length>0&&<p>Follow {entry.title}’s part in the diving thread in {asList(linkedGuides.map(x=>({key:x.slug,element:<Link to={entryPath(x)}>{x.title}</Link>})))}.</p>}
    {missionRows.length>0&&<SpoilerGate label={`Mission appearances for ${entry.title} may reveal story details.`}>
     <p>The character sources list {asList(missionRows.map(x=>({key:x.name,element:x.name})))} among {entry.title}’s appearances.</p>
    </SpoilerGate>}
   </section>}
   {television.length>0&&<section id="dossier-television" tabIndex={-1} className="character-story-section" data-testid="television-references">
    <h2>On Leonida’s screens</h2>
    <p>For more of the voices behind GTA VI’s shows, read {asList(television.map(row=>({key:row.slug,element:<Link to={entryPath(row)}>{row.title}</Link>})))}.</p>
   </section>}
   <section id="dossier-sources" tabIndex={-1} className="character-story-section">
    <h2>Sources and credits</h2>
    {sources.length>0&&<Sources list={sources}/>}
    {entry.checked_at&&<p className="character-story-byline" data-testid="source-checked-date">Sources reviewed {formatDate(entry.checked_at)}</p>}
   </section>
   {SIGNAL&&<CharacterRegionPostcard entry={regionalRecord}/>}
   <footer className="character-story-tools character-story-footer" aria-label="Profile tools">
    <Link to="/characters">← Browse the cast</Link>
    <button type="button" className="btn btn-ghost" data-testid="detail-complete" aria-pressed={!!st.checks[entry.slug]} onClick={()=>st.toggleCheck(entry.slug)}><Check size={16}/>{st.checks[entry.slug]?'Marked complete':'Mark complete'}</button>
    <Link to={`/notes?entry=${encodeURIComponent(entry.slug)}`} data-testid="detail-note"><FilePenLine size={16}/>Write a linked note</Link>
    <button type="button" onClick={copy} data-testid="detail-copy-link"><Copy size={16}/>Copy article link</button>
    <Link to={`/corrections?page=${encodeURIComponent(entryPath(entry))}`} data-testid="detail-correction">Suggest a correction <ArrowUpRight size={14} aria-hidden="true"/></Link>
   </footer>
  </div>
  <DossierSectionsReturn/>
 </article>;
}
