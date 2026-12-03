import DecryptedText from '../components/premium/DecryptedText';
import { useSurfaceMotion } from '../components/premium/surfaceMotion';
import { Item,ItemContent,ItemTitle,ItemDescription,ItemMedia,ItemActions } from '../components/ui/item';
import BlurText from '../components/premium/BlurText';
import { NumberTicker } from '../components/premium/NumberTicker';
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ChevronDown, ExternalLink, Check } from "lucide-react";
import { useApi, formatDate, entryPath } from "../lib/api";
import { still, stillProps, regionStill } from "../lib/images";
import { computeProgress, useStore } from "../lib/store";
import { Skeleton, Bar } from "../components/kit";
import { ContentNotice, DataError } from '../components/Directory';
import { VehiclePhoto } from '../components/VehicleMedia';
import { CharacterPhoto } from '../components/CharacterMedia';
import { PAGE_BY_PATH, selectEntries } from '../lib/site';


const SCENES = [
  { image: 'hero', region: 'vice-city', name: 'Vice City', line: 'The city is only the beginning.', position: '52% 55%' },
  { image: 'map', region: 'leonida-keys', name: 'Leonida Keys', line: 'Discover the islands and waterways.', position: '52% 47%' },
  { image: 'west-coast', region: 'port-gellhorn', name: 'Port Gellhorn', line: 'Every road leads somewhere.', position: '54% 48%' },
  { image: 'grassrivers', region: 'grassrivers', name: 'Grassrivers', line: 'Explore Leonida beyond the skyline.', position: '50% 48%' },
];

const INDEX_LINKS = [
  { to: '/vehicles', label: 'Vehicles', image: 'car' },
  { to: '/characters', label: 'Characters', image: 'duo' },
  { to: '/locations', label: 'Locations', image: 'map' },
  { to: '/weapons', label: 'Weapons', image: 'weapons' },
  { to: '/gangs', label: 'Gangs & factions', image: 'ambrosia' },
  { to: '/radio', label: 'Radio', image: 'music' },
];

function FieldIndex({ entries, spoilers }) {
  const links = useMemo(() => INDEX_LINKS.map(item => {
    const rows = entries && selectEntries(entries, PAGE_BY_PATH[item.to]);
    const visible = rows?.filter(e => spoilers || !e.spoiler || !['/characters', '/vehicles'].includes(item.to));
    return { ...item, count: visible?.length };
  }), [entries, spoilers]);
  return <nav className="field-index" aria-labelledby="field-index-title">
    <div className="field-index-heading"><h2 id="field-index-title"><DecryptedText text="Field index"/></h2><Link to="/sitemap">All pages <ArrowUpRight size={14}/></Link></div>
    <div className="field-index-links rb-animated-list">{links.map(({to,label,image,count}) =>
      <Item asChild key={to}><Link to={to}><ItemMedia><img {...stillProps(image,'64px')} width="60" height="44" alt="" loading="lazy"/></ItemMedia>
        <ItemContent><ItemTitle><strong>{label}</strong></ItemTitle><ItemDescription>{count == null ? 'Browse collection' : count.toLocaleString('en-US')+' records'}</ItemDescription></ItemContent>
        <ItemActions><ArrowUpRight size={16} aria-hidden="true"/></ItemActions>
      </Link></Item>)}</div>
  </nav>;
}

function Hero() {
  const [selected, setSelected] = useState(0);
  const [loaded, setLoaded] = useState(0);
  const [visited, setVisited] = useState([0]);
  const scene = SCENES[loaded];
  function select(index) {
    setSelected(index);
    setVisited(previous => previous.includes(index) ? previous : [...previous, index]);
  }
  useEffect(() => {
    if (visited.includes(selected)) {
      const image = document.getElementById(`opening-scene-${selected}`);
      if (image?.complete && image.naturalWidth) setLoaded(selected);
    }
  }, [selected, visited]);
  return (
    <section className="hub-film-hero rb-ambient" data-testid="home-hero" aria-label="Explore Leonida">
      <div className="hub-film-backdrop" aria-hidden="true">
        {visited.map(index => {
          const item = SCENES[index];
          return <img key={item.image} id={`opening-scene-${index}`} className={index === loaded ? "is-current" : ""}
            {...stillProps(item.image, "(min-width: 960px) 67vw, 100vw")} alt="" style={{ objectPosition: item.position }}
            fetchPriority={index === 0 ? "high" : "auto"}
            onLoad={() => { if (selected === index) setLoaded(index); }}
            onError={() => { if (selected === index) setSelected(loaded); }} />;
        })}
      </div>
      <div className="hub-film-shade" aria-hidden="true" />
      <div className="hub-film-content">
        <p className="hub-film-kicker" data-testid="hero-eyebrow">Grand Theft Auto VI <span/> Regional atlas</p>
        <div className="hub-film-story" aria-live="polite">
          <h1 data-testid="hero-title"><BlurText key={scene.name} text={scene.name}/></h1>
          <p data-testid="hero-description">{scene.line}</p>
        </div>
        <Link to={`/map?region=${scene.region}`} className="hub-film-cta rb-cta" data-testid="hero-map-btn">Open the map <ArrowUpRight size={18}/></Link>
      </div>
      <div className="hub-film-footer">
        <div className="hub-film-chapters" role="group" aria-label="Choose a region">
          {SCENES.map((item, index) => <button key={item.image} type="button" aria-pressed={index === selected} onClick={() => select(index)}>{item.name}</button>)}
        </div>
        <div className="hub-film-caption">
          <a className="hub-film-credit" href="https://www.rockstargames.com/VI/media/screenshots" target="_blank" rel="noreferrer">Screenshots © Rockstar Games</a>
          <a href="#home-progress" className="hub-film-scroll" aria-label="Scroll to your progress" data-testid="hero-explore-btn"><ChevronDown size={16}/></a>
        </div>
      </div>
    </section>
  );
}

// Dedicated sections own their subjects; the category grid never repeats them.
const TOPICS = [
  { title: "Story & missions", path: "/missions", image: "crew", category: "missoes" },
  { title: "Weapons", path: "/weapons", image: "weapons" },
  { title: "Properties", path: "/properties", image: "property", category: "propriedades" },
  { title: "Collectibles", path: "/collectibles", image: "guide", category: "colecionaveis" },
  { title: "Style", path: "/style", image: "style", category: "vestuario" },
  { title: "Gangs", path: "/gangs", image: "ambrosia", category: "gangues" },
  { title: "Wildlife", path: "/wildlife", image: "wild", category: "fauna" },
  { title: "Guides", path: "/guides", image: "garage", category: "guias" },
  { title: "Radio", path: "/radio", image: "music" },
];
const REGION_ORDER = ["vice-city","leonida-keys","port-gellhorn","grassrivers","ambrosia","mount-kalaga"];
const unique = (rows, key = row => row.slug) => {
  const seen = new Set();
  return rows.filter(row => { const id = key(row); if (!id || seen.has(id)) return false; seen.add(id); return true; });
};
const pick = (rows, predicate, hasMedia) => unique(rows.filter(e => predicate(e) && !e.spoiler))
  .sort((a,b) => Number(Boolean(hasMedia(b))) - Number(Boolean(hasMedia(a))) || (a.title || "").localeCompare(b.title || ""))
  .slice(0,6);

function SectionHead({ title, to, cta = "View all", testid }) {
  return <div className="home-section-head"><h2 data-testid={`${testid}-title`}>{title}</h2>
    {to && <Link to={to} data-testid={`${testid}-link`}>{cta}<ArrowUpRight size={15}/></Link>}</div>;
}
function HomeSection({ id, title, to, cta, children }) {
  return <section className="home-editorial-section" data-testid={id}><SectionHead title={title} to={to} cta={cta} testid={id}/>{children}</section>;
}
function Tile({ to, title, image, children, note, testid }) {
  return <Link to={to} className="home-editorial-tile rb-glare" data-rb-surface="spotlight" data-testid={testid}>
    <div className="home-tile-media">{children || <img {...stillProps(image,"(max-width: 700px) 48vw, 33vw")} alt="" loading="lazy"/>}</div>
    <div className="home-tile-label">{note && <small>{note}</small>}<span>{title}</span><ArrowUpRight size={17} aria-hidden="true"/></div>
  </Link>;
}
function ProgressPanel({ progress, ready }) {
  return <section id="home-progress" className="home-progress-panel" data-rb-surface="spotlight" data-testid="featured-progress-card">
    <div className="home-progress-info">
      <p className="home-mini-label">Your Leonida</p><h2>100% Completion</h2>
      <p>Keep track of missions, discoveries and challenges.</p>
      <Link to="/progress" className="home-progress-link">Track progress <ArrowRight size={18}/></Link>
    </div>
    <div className="home-progress-meter">
      <div><strong data-testid="home-progress-value">{ready ? <NumberTicker value={progress} suffix="%"/> : "—"}</strong><span>Complete</span></div>
      <Bar pct={progress} tone="#ffc4d4"/>
    </div>
  </section>;
}
function CategoryTiles({ cats }) {
  const count = new Map((cats || []).map(c=>[c.slug,c.count]));
  return <div className="home-editorial-grid">{TOPICS.map(t=><Tile key={t.path} to={t.path} title={t.title} image={t.image}
    note={t.category && count.has(t.category) ? count.get(t.category)+" records" : undefined} testid={`home-topic-${t.path.slice(1)}`}/>)}</div>;
}
function RegionTiles({ regions }) {
  const bySlug = new Map(regions.map(r=>[r.slug,r]));
  return <div className="home-editorial-grid">{REGION_ORDER.filter(slug=>bySlug.has(slug)).map(slug=>{
    const r=bySlug.get(slug);
    return <Tile key={slug} to={`/map?region=${slug}`} title={r.title} image={regionStill(slug)} testid={`home-region-${slug}`}/>;
  })}</div>;
}
function FeaturedEntries({ rows, type }) {
  return <div className="home-editorial-grid home-record-grid">{rows.map(e=><Tile key={e.slug} to={entryPath(e)} title={e.title}
    note={type==="vehicle" ? e.manufacturer || e.subtitle : e.subtitle} testid={`home-featured-${e.slug}`}>
    {type==="vehicle" ? <VehiclePhoto e={e} compact/> : <CharacterPhoto e={e}/>}
  </Tile>)}</div>;
}
function NewsTiles({ rows }) {
  return <div className="home-editorial-grid">{rows.map(e=><Tile key={e.slug} to={entryPath(e)} title={e.title} image={e.image}
    note={formatDate(e.date)} testid={`news-card-${e.slug}`}/>)}</div>;
}
function TrophyTiles({ rows, st }) {
  return <div className="home-editorial-grid home-trophy-grid">{rows.map(e=><article className="home-trophy-tile" key={e.slug} data-testid={`entry-card-${e.slug}`}>
    <Link to={entryPath(e)}><small>{e.subtitle || "Trophy"}</small><strong>{e.title}</strong></Link>
    <button type="button" className={st.checks[e.slug] ? "is-done" : ""} aria-label={`${st.checks[e.slug] ? "Unmark" : "Mark"} ${e.title}`}
      aria-pressed={!!st.checks[e.slug]} data-testid={`entry-check-${e.slug}`} onClick={()=>st.toggleCheck(e.slug)}><Check size={17}/></button>
  </article>)}</div>;
}
function Synopsis() {
  return <section className="vi-synopsis home-final-story" data-testid="home-synopsis">
    <img {...stillProps("duo","100vw")} alt={still("duo").alt} loading="lazy"/>
    <div><p className="home-mini-label">The story</p><h2 className="vi-display">Vice City, USA.</h2>
      <p>Jason and Lucia find themselves caught in a criminal conspiracy across Leonida after a score goes wrong. Their survival depends on trusting each other.</p>
      <a href="https://www.rockstargames.com/VI" target="_blank" rel="noopener noreferrer" data-testid="synopsis-source-link">Official synopsis <ExternalLink size={14}/></a>
    </div>
  </section>;
}
const Empty = () => <p className="home-empty">No entries available yet.</p>;
export default function Home() {
  useEffect(() => { document.title = 'Leonida Companion · Unofficial GTA VI Guide'; }, []);
  const surfaceRef = useSurfaceMotion();
  const cats = useApi("/categories");
  const regions = useApi("/regions");

  const all = useApi("/entries");

  const st = useStore();
  const progress = all.data ? computeProgress(all.data, st).overall : 0;
  const {vehicleRows, characterRows, newsRows, trophyRows} = useMemo(() => {
    const rows = all.data || [];
    return {
      vehicleRows: pick(rows, e=>e.kind==="vehicles", e=>e.vehicle_photo?.path),
      characterRows: pick(rows, e=>e.category==="personagens", e=>e.character_photo || e.character_photo_candidates?.length),
      newsRows: unique(rows.filter(e=>e.category==="noticias" && !e.spoiler)).sort((a,b)=>(b.date || "").localeCompare(a.date || "")).slice(0,6),
      trophyRows: unique(rows.filter(e=>e.category==="trofeus" && !e.spoiler)).slice(0,6)
    };
  }, [all.data]);
  return <div ref={surfaceRef} className="home-page home-editorial" data-testid="home-page">
    <div className="home-opening"><Hero/><FieldIndex entries={all.data} spoilers={st.spoilers}/></div>
    <div className="vi-wrap home-editorial-body">
      {all.error && <DataError/>}
      <ProgressPanel progress={progress} ready={Boolean(all.data)}/>
      <HomeSection id="home-explore" title="Explore the catalogue" to="/sitemap" cta="All pages">
        <CategoryTiles cats={cats.data}/>
      </HomeSection>
      <HomeSection id="home-regions" title="Regions of Leonida">
        {regions.loading ? <Skeleton className="h-40"/> : regions.data?.length ? <RegionTiles regions={regions.data}/> : <Empty/>}
      </HomeSection>
      <HomeSection id="home-vehicles" title="Featured vehicles" to="/vehicles">
        {all.loading ? <Skeleton className="h-40"/> : vehicleRows.length ? <FeaturedEntries rows={vehicleRows} type="vehicle"/> : <Empty/>}
      </HomeSection>
      <HomeSection id="home-characters" title="Featured characters" to="/characters">
        {all.loading ? <Skeleton className="h-40"/> : characterRows.length ? <FeaturedEntries rows={characterRows} type="character"/> : <Empty/>}
      </HomeSection>
      <HomeSection id="home-updates" title="Latest news" to="/news">
        {all.loading ? <Skeleton className="h-40"/> : newsRows.length ? <NewsTiles rows={newsRows}/> : <Empty/>}
      </HomeSection>
      <HomeSection id="home-trophies" title="Trophies" to="/trophies">
        {all.loading ? <Skeleton className="h-40"/> : trophyRows.length ? <TrophyTiles rows={trophyRows} st={st}/> : <Empty/>}
      </HomeSection>
      <Synopsis/>
      <div className="home-source-note"><ContentNotice/></div>
    </div>
  </div>;
}
