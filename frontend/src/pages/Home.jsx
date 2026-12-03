import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ChevronDown, ExternalLink, MapPin } from "lucide-react";
import { useApi, CAT_ROUTES, formatDate, entryPath } from "../lib/api";
import { still, stillProps } from "../lib/images";
import { computeProgress, useStore } from "../lib/store";
import { Reveal, Skeleton, Bar } from "../components/kit";
import { EntryCard, ContentNotice } from '../components/Directory';
import { PAGES } from '../lib/site';

const POSTER = [["wild", "style"], ["duo", "car"], ["boat", "music"], ["property", "west-coast"]];
const HUBS = [["/explore", "Explore", "map"], ["/garage", "Garage", "garage"], ["/story", "Story", "crew"], ["/style", "Style", "style"]];
const REGIONS = ["Vice City", "Leonida Keys", "Grassrivers", "Port Gellhorn", "Ambrosia", "Mount Kalaga"];

function Hero() {
  return (
    <section className="vi-hero" data-testid="home-hero">
      <div className="vi-hero-glow" />
      <div className="vi-poster hub-opening-art">
        {POSTER.map((col, i) => <div className="vi-poster-col" key={i}>{col.map((k) => <img key={k} {...stillProps(k,"(max-width: 700px) 29vw, 24vw")} alt="" />)}</div>)}
        <div className="vi-poster-mark" aria-hidden="true">
          <svg viewBox="0 0 500 300">
            <defs><linearGradient id="vi-mark" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5b3fd0" /><stop offset=".5" stopColor="#e25cb0" /><stop offset="1" stopColor="#ffb057" /></linearGradient></defs>
            <path d="M15 12 H115 L207 193 L300 12 H397 L207 286 Z M413 12 H485 V286 H413 Z" fill="url(#vi-mark)" stroke="#1d103f" strokeWidth="12" strokeLinejoin="round" />
          </svg>
          <span>Leonida Companion</span>
        </div>
      </div>
      <div className="vi-hero-bar hub-opening-copy">
        <div>
          <p className="vi-hero-status" data-testid="hero-eyebrow">Unofficial companion</p>
          <h1 data-testid="hero-title">Welcome to Leonida</h1>
        </div>
        <Link to="/map" className="btn btn-pink" data-testid="hero-map-btn">Explore Leonida</Link>
        <p className="vi-hero-note" data-testid="hero-description">Independent fan guide<br />Free · No login</p>
      </div>
      <a href="#watch" className="vi-scroll" aria-label="Scroll for more content" data-testid="hero-explore-btn"><ChevronDown size={34} strokeWidth={3} /></a>
    </section>
  );
}

const Cinema = () => (
  <Link to="/map" id="watch" className="vi-cinema hub-scene" data-testid="featured-map-card">
    <div className="hub-scene-image"><img {...stillProps("hero","100vw")} alt={still("hero").alt} loading="lazy" /></div>
    <div className="vi-cinema-copy hub-scene-copy"><p className="vi-label">Explore</p><h2>The Leonida Map</h2></div>
    <span className="vi-play" aria-hidden="true"><MapPin size={50} fill="currentColor" stroke="#fffafc" /></span>
  </Link>
);

const HubRow = () => (
  <div className="vi-wrap"><div className="vi-row">
    {HUBS.map(([path, label, image], i) => (
      <Reveal key={path} delay={i * 0.06}>
        <Link to={path} className="vi-tall hub-editorial-link" data-testid={`home-hub-${path.slice(1)}`}>
          <img {...stillProps(image,"(max-width: 700px) 48vw, 26vw")} alt="" loading="lazy" />
          <div><p className="vi-label">Browse</p><h3 className="vi-display">{label}</h3></div>
        </Link>
      </Reveal>
    ))}
  </div></div>
);

const Panels = ({ progress }) => (
  <div className="vi-wrap">
    <Reveal>
      <Link to="/progress" className="vi-panel is-sunset" data-testid="featured-progress-card">
        <div className="vi-panel-art"><small>Your Leonida</small><img {...stillProps("map")} alt="" loading="lazy" /></div>
        <div>
          <h2 className="vi-display">100%<br />Completion</h2>
          <p>Missions, collectibles, trophies and challenges. Every discovery counts, saved privately on this device.</p>
          <div className="vi-panel-progress"><strong data-testid="home-progress-value">{progress}%</strong><span>complete</span></div>
          <div className="vi-panel-bar"><Bar pct={progress} tone="#fff9cb" /></div>
          <span className="btn btn-peach">Track Progress <ArrowRight size={20} /></span>
        </div>
      </Link>
    </Reveal>
    <Reveal>
      <Link to="/guides" className="vi-panel is-night" data-testid="featured-guides-card">
        <div className="vi-panel-art"><img {...stillProps("guide")} alt="" loading="lazy" /></div>
        <div>
          <p className="vi-label">Field guide</p>
          <h2 className="vi-display" style={{ marginTop: 12 }}>Guides &<br />Discoveries</h2>
          <p>Source-labelled walkthroughs, answers and tips to plan your next move across the state.</p>
          <span className="btn btn-peach">Learn More <ArrowRight size={20} /></span>
        </div>
      </Link>
    </Reveal>
    <Reveal>
      <section className="vi-synopsis hub-editorial-link" data-testid="home-synopsis">
        <img {...stillProps("duo")} alt={still("duo").alt} loading="lazy" />
        <div>
          <h2 className="vi-display">Vice City, USA.</h2>
          <p>Jason and Lucia have always known the deck is stacked against them. But when an easy score goes wrong, they find themselves on the darkest side of the sunniest place in America, in the middle of a criminal conspiracy stretching across the state of Leonida — forced to rely on each other more than ever if they want to make it out alive.</p>
          <a href="https://www.rockstargames.com/VI" target="_blank" rel="noopener noreferrer" data-testid="synopsis-source-link">Official synopsis · rockstargames.com <ExternalLink size={14} /></a>
        </div>
      </section>
    </Reveal>
  </div>
);

const Categories = ({ cats }) => (
  <div className="vi-features">
    {cats.map((c, i) => (
      <Reveal key={c.slug} delay={(i % 3) * 0.05} className="h-full">
        <Link to={CAT_ROUTES[c.slug]} className="vi-feature h-full" data-testid={`category-card-${c.slug}`}>
          <div className="vi-feature-copy">
            <span data-testid={`category-count-${c.slug}`}>{c.kicker} · {c.count} records</span>
            <h3 className="vi-display">{c.title}</h3>
            <em>Explore More</em>
          </div>
          <div className="vi-feature-art"><img {...stillProps(c.image,"(max-width: 700px) 54vw, 34vw")} alt="" loading="lazy" /></div>
        </Link>
      </Reveal>
    ))}
  </div>
);

const News = ({ list }) => (
  <div className="vi-news">
    {list.slice(0, 3).map((n, i) => (
      <Reveal key={n.slug} delay={i * 0.06}>
        <Link to={entryPath(n)} className="vi-news-card hub-editorial-link block" data-testid={`news-card-${n.slug}`}>
          <div><img {...stillProps(n.image)} alt="" loading="lazy" /></div>
          <h3>{n.title}</h3>
          <p>{formatDate(n.date)}</p>
        </Link>
      </Reveal>
    ))}
  </div>
);

const Head = ({ title, to, cta, testid }) => (
  <div className="vi-head">
    <h2 data-testid={`${testid}-title`}>{title}</h2>
    {to && <Link to={to} className="btn" data-testid={`${testid}-link`}>{cta}</Link>}
  </div>
);

export default function Home() {
  useEffect(() => { document.title = 'Leonida Companion · Unofficial GTA VI Guide'; }, []);
  const cats = useApi("/categories");
  const news = useApi("/entries?category=noticias");
  const all = useApi("/entries");
  const troph = useApi("/entries?category=trofeus");
  const st = useStore();
  const progress = all.data ? computeProgress(all.data, st).overall : 0;
  return (
    <div className="home-page" data-testid="home-page">
      <Hero />
      <Cinema />
      <HubRow />
      <Panels progress={progress} />
      <div className="vi-wrap">
        <section data-testid="home-explore">
          <Head title="Only in Leonida" to="/sitemap" cta="View All" testid="section-categories" />
          {cats.data ? <Categories cats={cats.data} /> : <Skeleton className="h-64" />}
        </section>
        <section data-testid="home-updates">
          <Head title="Featured News" to="/news" cta="View all dispatches" testid="section-news" />
          {news.data ? <News list={news.data} /> : <Skeleton className="h-64" />}
        </section>
        <section data-testid="home-trophies">
          <Head title="Trophies" to="/trophies" cta="View all trophies" testid="section-trophies" />
          <div className="vi-trophies">{troph.data ? troph.data.slice(0, 6).map((t) => <EntryCard key={t.slug} e={t} list checkable />) : <Skeleton className="h-64" />}</div>
        </section>
        <section className="vi-regions hub-scene" data-testid="home-regions-cta">
          <div className="hub-scene-image" aria-hidden="true"><img {...stillProps("boat","100vw")} alt="" loading="lazy" /></div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#251e4e]/95 via-[#251e4e]/60 to-transparent" />
          <div className="relative p-8 md:p-16 max-w-xl">
            <p className="vi-label">People & Places</p>
            <p className="vi-display mt-3 text-5xl md:text-6xl">Vice City, the Keys and everywhere in between.</p>
            <div className="mt-7 flex flex-wrap gap-2">
              {REGIONS.map((r) => <Link key={r} to="/map" className="btn btn-ghost !py-2 !px-4 text-sm" data-testid={`home-region-${r.toLowerCase().replace(/ /g, "-")}`}><MapPin size={14} />{r}</Link>)}
            </div>
          </div>
        </section>
        <div className="vi-end">
          <ContentNotice />
          <Link to="/sitemap" className="all-pages-cta" data-testid="home-all-pages"><span>EVERY ROAD. EVERY DISCOVERY.</span><strong>The complete companion directory <ArrowUpRight size={28} /></strong><small>{PAGES.length} pages, plus individual dossiers</small></Link>
        </div>
      </div>
    </div>
  );
}
