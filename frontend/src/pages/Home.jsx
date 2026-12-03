import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ChevronDown, ExternalLink, MapPin, Check } from "lucide-react";
import { useApi, formatDate, entryPath } from "../lib/api";
import { still, stillProps, regionStill } from "../lib/images";
import { computeProgress, useStore } from "../lib/store";
import { hudTone } from "../lib/hudPalette.mjs";
import { Skeleton, Bar } from "../components/kit";
import { ContentNotice } from '../components/Directory';
import { VehiclePhoto } from '../components/VehicleMedia';
import { CharacterPhoto } from '../components/CharacterMedia';
import { PAGES } from '../lib/site';


const SCENES = [
  { image: "hero", name: "Vice City", title: "Where the\nsun burns.", line: "The city is only the beginning.", position: "50% 48%" },
  { image: "map", name: "Leonida Keys", title: "Beyond the\nshore.", line: "Discover the islands and waterways.", position: "54% 44%" },
  { image: "west-coast", name: "Port Gellhorn", title: "Chase the\nhorizon.", line: "Every road leads somewhere.", position: "54% 48%" },
  { image: "grassrivers", name: "Grassrivers", title: "Into the\nwild.", line: "Explore Leonida beyond the skyline.", position: "52% 48%" },
];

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
    <section className="hub-film-hero" data-testid="home-hero" aria-label="Explore Leonida">
      <div className="hub-film-backdrop" aria-hidden="true">
        {visited.map(index => {
          const item = SCENES[index];
          return <img key={item.image} id={`opening-scene-${index}`} className={index === loaded ? "is-current" : ""}
            {...stillProps(item.image, "100vw")} alt="" style={{ objectPosition: item.position }}
            fetchPriority={index === 0 ? "high" : "auto"}
            onLoad={() => { if (selected === index) setLoaded(index); }}
            onError={() => { if (selected === index) setSelected(loaded); }} />;
        })}
      </div>
      <div className="hub-film-shade" aria-hidden="true" />
      <div className="hub-film-content">
        <p className="hub-film-kicker" data-testid="hero-eyebrow"><span /> Independent fan guide <span className="hub-film-kicker-rule" /> GTA VI</p>
        <div className="hub-film-story" key={scene.image} aria-live="polite">
          <p className="hub-film-location"><MapPin size={14} /> {scene.name}</p>
          <h1 data-testid="hero-title">{scene.title}</h1>
          <p className="hub-film-description" data-testid="hero-description">{scene.line} Free to explore. No login.</p>
        </div>
        <Link to="/map" className="hub-film-cta" data-testid="hero-map-btn">Explore Leonida <ArrowUpRight size={20} /></Link>
      </div>
      <div className="hub-film-footer">
        <div className="hub-film-index" aria-hidden="true"><strong>{String(loaded + 1).padStart(2, "0")}</strong><span> / 04</span></div>
        <div className="hub-film-chapters" role="group" aria-label="Choose a region">
          {SCENES.map((item, index) => <button key={item.image} type="button" className={index === selected ? "is-selected" : ""}
            aria-pressed={index === selected} onClick={() => select(index)}><span className="hub-film-chapter-line" /><span className="hub-film-chapter-name">{item.name}</span></button>)}
        </div>
        <a href="#home-progress" className="hub-film-scroll" aria-label="Scroll for more content" data-testid="hero-explore-btn"><ChevronDown size={25} /></a>
      </div>
      <a className="hub-film-credit" href="https://www.rockstargames.com/VI/media/screenshots" target="_blank" rel="noreferrer">Screenshots © Rockstar Games</a>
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
  return <Link data-hud-tone={hudTone(to)} to={to} className="home-editorial-tile" data-testid={testid}>
    <div className="home-tile-media">{children || <img {...stillProps(image,"(max-width: 700px) 48vw, 33vw")} alt="" loading="lazy"/>}</div>
    <div className="home-tile-label">{note && <small>{note}</small>}<span>{title}</span><ArrowUpRight size={17} aria-hidden="true"/></div>
  </Link>;
}
function ProgressPanel({ progress, ready }) {
  return <section id="home-progress" className="home-progress-panel" data-testid="featured-progress-card">
    <div className="home-progress-info">
      <p className="home-mini-label">Your Leonida</p><h2>100% Completion</h2>
      <p>Keep track of missions, discoveries and challenges.</p>
      <Link to="/progress" className="home-progress-link">Track progress <ArrowRight size={18}/></Link>
    </div>
    <div className="home-progress-meter">
      <div><strong data-testid="home-progress-value">{ready ? progress+"%" : "—"}</strong><span>Complete</span></div>
      <Bar pct={progress} tone="var(--hud-lime)"/>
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
  const cats = useApi("/categories");
  const regions = useApi("/regions");
  const news = useApi("/entries?category=noticias");
  const all = useApi("/entries");
  const vehicles = useApi("/entries?kind=vehicles");
  const characters = useApi("/entries?category=personagens");
  const trophies = useApi("/entries?category=trofeus");
  const st = useStore();
  const progress = all.data ? computeProgress(all.data, st).overall : 0;
  const vehicleRows=pick(vehicles.data || [],e=>e.kind==="vehicles",e=>e.vehicle_photo?.path);
  const characterRows=pick(characters.data || [],e=>e.category==="personagens",e=>e.character_photo || e.character_photo_candidates?.length);
  const newsRows=unique((news.data || []).filter(e=>!e.spoiler)).sort((a,b)=>(b.date || "").localeCompare(a.date || "")).slice(0,6);
  const trophyRows=unique((trophies.data || []).filter(e=>!e.spoiler)).slice(0,6);
  return <div className="home-page home-editorial" data-testid="home-page">
    <Hero/>
    <div className="vi-wrap home-editorial-body">
      <ProgressPanel progress={progress} ready={Boolean(all.data)}/>
      <HomeSection id="home-explore" title="Explore the catalogue" to="/sitemap" cta="All pages">
        <CategoryTiles cats={cats.data}/>
      </HomeSection>
      <HomeSection id="home-regions" title="Regions of Leonida">
        {regions.loading ? <Skeleton className="h-40"/> : regions.data?.length ? <RegionTiles regions={regions.data}/> : <Empty/>}
      </HomeSection>
      <HomeSection id="home-vehicles" title="Featured vehicles" to="/vehicles">
        {vehicles.loading ? <Skeleton className="h-40"/> : vehicleRows.length ? <FeaturedEntries rows={vehicleRows} type="vehicle"/> : <Empty/>}
      </HomeSection>
      <HomeSection id="home-characters" title="Featured characters" to="/characters">
        {characters.loading ? <Skeleton className="h-40"/> : characterRows.length ? <FeaturedEntries rows={characterRows} type="character"/> : <Empty/>}
      </HomeSection>
      <HomeSection id="home-updates" title="Latest news" to="/news">
        {news.loading ? <Skeleton className="h-40"/> : newsRows.length ? <NewsTiles rows={newsRows}/> : <Empty/>}
      </HomeSection>
      <HomeSection id="home-trophies" title="Trophies" to="/trophies">
        {trophies.loading ? <Skeleton className="h-40"/> : trophyRows.length ? <TrophyTiles rows={trophyRows} st={st}/> : <Empty/>}
      </HomeSection>
      <Synopsis/>
      <div className="home-source-note"><ContentNotice/></div>
    </div>
  </div>;
}
