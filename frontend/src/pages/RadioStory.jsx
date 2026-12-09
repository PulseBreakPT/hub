import { DossierSectionIndex, DossierSectionsReturn } from '../signal/DossierSections';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Copy, FilePenLine } from 'lucide-react';
import { toast } from 'sonner';
import { DossierArtwork } from '../components/DossierArtwork';
import DossierEditorial from '../components/DossierEditorial';
import GuideHeading from '../components/GuideHeading';
import { FavButton } from '../components/kit';
import { RADIO_EDITORIAL } from '../data/radioEditorial.mjs';
import { entryPath, formatDate } from '../lib/api';
import { officialSubject } from '../lib/officialSubject.mjs';
import { useStore } from '../lib/store';
import { RadioTracklist } from './RadioPage';
import { SIGNAL } from '../signal/mode';
import { MusicReleaseFormats, StationMetadata, stationTone } from './MusicCreditsEnhancements';
import './radioStory.css';

const CREDITS='https://www.rockstargames.com/VI/credits';
const MUSIC='https://www.rockstargames.com/VI/music';
const BYLINE={
 Stations:'On the dial','Unlockable playlists':'Off the dial','Talk radio':'Talk radio',
 Podcasts:'The podcast desk','More music':'Beyond the stations',
};
function readWithEmphasis(text, emphasis) {
 if(!emphasis)return text;
 const index=text.indexOf(emphasis);
 if(index<0)return text;
 return <>{text.slice(0,index)}<strong>{emphasis}</strong>{text.slice(index+emphasis.length)}</>;
}
export default function RadioStory({entry,entries}) {
 const st=useStore();
 const mark=officialSubject(entry,'320px');
 const [deck,opening,followup,emphasis]=RADIO_EDITORIAL[entry.slug]??[null,entry.summary,null];
 const trackCount=entry.radio_tracks?.length||0;
 const commercial=entry.radio_commercial_release;
 const thisRelease=entry.slug==='circoloco-records-radio';
 const source=entry.radio_source;
 const related=entries.filter(e=>e.category==='radio'&&e.slug!==entry.slug&&e.radio_source&&e.published&&!e.retired&&(!e.spoiler||st.spoilers));
 const musicScene=(entry.music_scene_refs||[]).flatMap(slug=>{
  const record=entries.find(e=>e.slug===slug&&e.published&&!e.retired&&(!e.spoiler||st.spoilers));
  return record?[record]:[];
 });
 const editorial=entry.editorial_article;
 const relatedMusic=editorial?(entry.setup_refs||[]).flatMap(slug=>{
  const record=entries.find(e=>e.slug===slug&&e.published&&!e.retired&&(!e.spoiler||st.spoilers));
  return record?[record]:[];
 }):[];
 const editorialSources=(entry.radio_editorial_sources||[]).filter(([,url])=>url.startsWith('https://')&&entry.sources.includes(url));
 const sameGenre=related.filter(e=>e.radio_filter===entry.radio_filter&&e.radio_group===entry.radio_group);
 const next=[...new Map([...sameGenre,...related.filter(e=>e.radio_group===entry.radio_group)].map(e=>[e.slug,e])).values()].slice(0,3);
 const copy=async()=>{try{await navigator.clipboard.writeText(window.location.href);toast.success('Link copied');}catch{toast.error('Copy the link from your address bar.');}};
 return <article className="radio-story" data-testid={`entry-page-${entry.slug}`} data-layout="radio-editorial" data-music-tone={SIGNAL?stationTone(entry):undefined}>
  <GuideHeading catalogueReturn crumbs={[{label:'Home',to:'/'},{label:'Radio & Music',to:'/radio'}]}
    composition={commercial?'release-feature':undefined} title={entry.title} description={deck} meta={<span>{BYLINE[entry.radio_group]||'Radio & Music'}</span>}
    media={mark&&(mark.stationLogo||commercial)?<DossierArtwork entry={entry} allowContext={!commercial} sizes={commercial?'(max-width: 700px) 90vw, 545px':undefined}/>:null}>
   {SIGNAL&&!commercial&&<StationMetadata entry={entry}/>}
   <p className="radio-story-byline">Leonida Companion <span>· Radio & Music</span></p>
  </GuideHeading>
  <div className="radio-story-body">
   <DossierSectionIndex id="dossier-sections" className="radio-story-links" aria-label="Article navigation" tabIndex={-1}>
    <a href="#dossier-overview">Overview</a>
    {(trackCount>0||commercial)&&<a href={commercial?'#release-tracklist':'#dossier-tracklist'}>{commercial&&entry.slug==='radio-original-score-justice'?'Singles':'Tracklist'} <ArrowUpRight size={14} aria-hidden="true"/></a>}
    <a href="#dossier-sources">Sources</a><FavButton slug={entry.slug}/>
   </DossierSectionIndex>
   <div id="dossier-overview" tabIndex={-1} className={editorial?undefined:'radio-story-copy'}>
    {editorial?<DossierEditorial article={editorial}/>:<>
     <p className="radio-story-lede" data-testid="entry-summary">{readWithEmphasis(opening,emphasis)}</p>
     {followup&&<p id="dossier-facts" tabIndex={-1}>{readWithEmphasis(followup,opening.includes(emphasis)?null:emphasis)}</p>}
    </>}
   </div>
   {relatedMusic.length>0&&<section className="radio-story-section" data-testid="setup-cross-references">
    <h2>Related music releases</h2>
    <ul className="radio-story-related">{relatedMusic.map(record=><li key={record.slug}><Link to={entryPath(record)}>{record.title}<ArrowUpRight size={14} aria-hidden="true"/></Link></li>)}</ul>
   </section>}
   {entry.radio_group==='Unlockable playlists'&&<section className="radio-story-section"><h2>Finding it in the game</h2><p>{entry.slug==='radio-the-vault-radio'?<>Looking for The Vault rather than another house station? Check its entry in the <Link to="/collectibles/playlists">unlockable playlist guide</Link>.</>:<>The <Link to="/collectibles/playlists">playlist guide</Link> puts The Sniper of La Perle alongside the other unlock without treating either one as a standard frequency.</>}</p></section>}
   {!editorial&&thisRelease&&entry.radio_release_path&&<section className="radio-story-section">
    <h2>From the radio to a record</h2>
    <p>Rockstar announced Vice City Dreamin’ for March 2027, with “Addicted” by Larry Latenight as the first named single. <Link to={entry.radio_release_path}>Read what the announcement confirmed</Link>, including what it didn’t say about the album tracklist.</p>
   </section>}
   {musicScene.length>0&&<section className="radio-story-section" data-testid="music-scene-references">
    <h2>The label in Vice City</h2>
    <ul className="radio-story-related">{musicScene.map(record=><li key={record.slug}><Link to={entryPath(record)}>{record.title}<ArrowUpRight size={14} aria-hidden="true"/></Link></li>)}</ul>
   </section>}
   {trackCount>0&&<RadioTracklist entry={entry} editorial/>}
   {SIGNAL&&commercial&&<MusicReleaseFormats entry={entry}/>}
   <section id="dossier-sources" tabIndex={-1} className="radio-story-section radio-story-sources">
    <h2>Sources and credits</h2>
    <p><a href={source} target="_blank" rel="noreferrer">GTA Town’s entry</a> is the community reference.
     {trackCount>0||entry.radio_official_hosts?.length>0?<> For performer and host credits, see the <a href={CREDITS} target="_blank" rel="noreferrer">official game credits</a>.</>:<> For publisher material, start at <a href={MUSIC} target="_blank" rel="noreferrer">Rockstar’s music guide</a>.</>}
     {mark?.stationLogo&&<> The station mark is from <a href={mark.source} target="_blank" rel="noreferrer">Rockstar’s radio pages</a>.</>}
    </p>
    {commercial&&<p><a href={commercial.source} target="_blank" rel="noreferrer">Rockstar’s release announcement</a> · <a href={MUSIC} target="_blank" rel="noreferrer">Current official music listing</a>.</p>}
    {editorialSources.length>0&&<ul className="radio-story-related" aria-label="Broadcast sources">{editorialSources.map(([label,url])=><li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{label}<ArrowUpRight size={14} aria-hidden="true"/></a></li>)}</ul>}
    {entry.radio_release_path&&!thisRelease&&<p><Link to={entry.radio_release_path}>Vice City Dreamin’</Link> is covered separately.</p>}
    {entry.checked_at&&<p className="radio-story-byline" data-testid="source-checked-date">Sources reviewed {formatDate(entry.checked_at)}</p>}
   </section>
   {next.length>0&&<section id="dossier-related" tabIndex={-1} className="radio-story-section"><h2>More from this part of the dial</h2>
    <ul className="radio-story-related">{next.map(e=><li key={e.slug}><Link to={entryPath(e)}>{e.title} <ArrowUpRight size={14} aria-hidden="true"/></Link></li>)}</ul>
   </section>}
   <footer className="radio-story-footer" aria-label="Article tools">
    <Link to="/radio">← Browse all radio & music</Link>
    <button type="button" className="btn btn-ghost" data-testid="detail-complete" aria-pressed={!!st.checks[entry.slug]} onClick={()=>st.toggleCheck(entry.slug)}><Check size={16}/>{st.checks[entry.slug]?'Marked complete':'Mark complete'}</button>
    <Link to={`/notes?entry=${encodeURIComponent(entry.slug)}`} data-testid="detail-note"><FilePenLine size={16}/>Write a linked note</Link>
    <button type="button" onClick={copy} data-testid="detail-copy-link"><Copy size={16}/>Copy article link</button>
    <Link to={`/corrections?page=${encodeURIComponent(entryPath(entry))}`} data-testid="detail-correction">Suggest a correction</Link>
   </footer>
  </div>
  <DossierSectionsReturn/>
 </article>;
}
