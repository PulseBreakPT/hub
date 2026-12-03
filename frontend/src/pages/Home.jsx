import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { useApi, CAT_ROUTES, formatDate, entryPath } from "../lib/api";
import { img } from "../lib/images";
import { computeProgress, useStore } from "../lib/store";
import { Reveal, SectionTitle, Skeleton, Bar } from "../components/kit";
import { EntryCard, ContentNotice } from '../components/Directory';
import { PAGES } from '../lib/site';

function Hero() {
  const ref = useRef(null);
  const { motion: preference } = useStore();
  const reduced = useReducedMotion() || preference === "off";
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "16%"]);
  return (
    <section ref={ref} className="home-hero" data-testid="home-hero">
      <motion.img style={reduced ? undefined : { y }} src={img("hero")} alt="Sunset over a coastal city, original companion illustration" className="hero-artwork" />
      <div className="hero-shade" />
      <motion.div className="hero-lockup" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : 1.2 }}>
        <p className="hero-eyebrow" data-testid="hero-eyebrow">Grand Theft Auto</p>
        <div className="hero-wordmark" aria-hidden="true">
          <svg viewBox="0 0 500 300" fill="none"><path d="M15 12 H115 L207 193 L300 12 H397 L207 286 Z M413 12 H485 V286 H413 Z" stroke="currentColor" strokeWidth="4" /></svg>
          <span>Companion</span>
        </div>
        <h1 className="hero-title" data-testid="hero-title">Welcome to Leonida.</h1>
        <p className="hero-description" data-testid="hero-description">A whole state. Your next story.</p>
        <div className="hero-actions">
          <Link to="/map" className="btn btn-peach" data-testid="hero-map-btn">Explore Leonida <ArrowUpRight size={19} /></Link>
          <a href="#destaques" className="hero-explore" data-testid="hero-explore-btn">Discover the companion <ArrowRight size={16} /></a>
        </div>
      </motion.div>
      <p className="hero-disclaimer" data-testid="hero-disclaimer">Unofficial fan project · Original illustrations</p>
      <span className="hero-side-note" aria-hidden="true">VICE CITY & BEYOND — LEONIDA COMPANION</span>
    </section>
  );
}

function HomeNavigation() {
  return (
    <nav className="home-navigation" aria-label="On this page" data-testid="home-section-nav">
      <span>Your field guide to Leonida</span>
      <div>{[["destaques", "Highlights"], ["explorar", "Explore"], ["atualizacoes", "Dispatch"], ["regioes", "Regions"]].map(([id, label]) => <a key={id} href={`#${id}`} data-testid={`home-anchor-${id}`}>{label}<ArrowUpRight size={14} /></a>)}</div>
    </nav>
  );
}

function Featured({ progress }) {
  return (
    <div className="featured-layout">
      <Reveal>
        <Link to="/map" className="featured-map group relative block overflow-hidden" data-testid="featured-map-card">
          <img src={img("map")} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-[1200ms] group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#213d57] via-[#213d57]/35 to-transparent" />
          <div className="featured-map-copy absolute bottom-0 left-0">
            <p className="font-display uppercase tracking-wider text-sm text-[#b8e2e8]">Illustrated atlas</p>
            <p className="map-headline font-display uppercase font-bold text-5xl md:text-6xl leading-[0.95] text-[var(--cream)] mt-2">Leonida.<br />A world waiting for you.</p>
            <p className="map-description mt-4 text-white/90">From Vice City to the Keys. Discover six different sides of the state.</p>
            <span className="btn btn-lime mt-6 text-sm">Explore the map <ArrowRight size={17} /></span>
          </div>
        </Link>
      </Reveal>
      <div className="grid gap-5">
        <Reveal delay={0.1}>
          <Link to="/progress" className="featured-progress block p-7 md:p-9 h-full hover:bg-[#302d4b] transition-colors" data-testid="featured-progress-card">
            <p className="eyebrow text-[10px] text-white/65">Your story. All the way.</p>
            <p className="mt-4 font-display text-7xl font-black text-[var(--pink)] leading-none" data-testid="home-progress-value">{progress}%</p>
            <p className="mt-3 text-white/75 text-sm leading-relaxed">Every discovery counts. Your personal lists and achievements, saved on this device.</p>
            <div className="mt-6"><Bar pct={progress} /></div>
            <span className="mt-6 flex items-center gap-2 text-sm font-semibold text-[var(--cream)]">Pick up the adventure <ArrowUpRight size={16} /></span>
          </Link>
        </Reveal>
        <Reveal delay={0.18}>
          <Link to="/guides" className="featured-guide group relative block overflow-hidden min-h-[230px] h-full" data-testid="featured-guides-card">
            <img src={img("guide")} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#1c1b33]/95 to-transparent" />
            <div className="relative p-7 md:p-9">
              <p className="font-display uppercase font-extrabold text-4xl leading-none">Guides &<br />discoveries</p>
              <p className="mt-3 text-sm text-white/80 max-w-[14rem]">Plan your next adventure in Leonida.</p>
              <ArrowUpRight className="mt-5 text-[var(--cream)]" size={22} />
            </div>
          </Link>
        </Reveal>
      </div>
    </div>
  );
}

function Categories({ cats }) {
  return (
    <div className="category-grid">
      {cats.map((c, i) => (
        <Reveal key={c.slug} delay={(i % 3) * 0.04}>
          <Link to={CAT_ROUTES[c.slug]} className="category-card group block overflow-hidden h-full" data-testid={`category-card-${c.slug}`}>
            <div className="category-image overflow-hidden relative">
              <img src={img(c.image)} alt="" loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <span className="absolute right-4 bottom-4 w-10 h-10 rounded-full bg-white text-[#1c1d36] flex items-center justify-center"><ArrowUpRight size={20} /></span>
            </div>
            <div className="category-caption">
              <p className="text-xs text-white/60" data-testid={`category-count-${c.slug}`}>{c.kicker} · {c.count} records</p>
              <p className="mt-2 font-semibold leading-tight">{c.title}</p>
            </div>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}

function News({ list }) {
  return (
    <div className="grid md:grid-cols-2 gap-5">
      {list.slice(0, 4).map((n, i) => (
        <Reveal key={n.slug} delay={i * 0.06}>
          <Link to={entryPath(n)} className={`group card-glass overflow-hidden flex ${i === 0 ? "md:row-span-2 flex-col" : "flex-row"} h-full`} data-testid={`news-card-${n.slug}`}>
            <div className={`overflow-hidden ${i === 0 ? "aspect-[16/9]" : "w-32 sm:w-44 shrink-0"}`}><img src={img(n.image)} alt="" loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" /></div>
            <div className="p-5">
              <p className="text-xs text-white/55">{formatDate(n.date)}</p>
              <p className={`mt-1 font-semibold leading-snug group-hover:text-[var(--pink)] transition-colors ${i === 0 ? "text-2xl" : "text-base"}`}>{n.title}</p>
              {i === 0 && <p className="mt-2 text-[var(--cream)] font-semibold">{n.subtitle}</p>}
            </div>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}

export default function Home() {
  useEffect(() => { document.title = 'Leonida Companion · Unofficial GTA VI Guide'; }, []);
  const cats = useApi("/categories");
  const news = useApi("/entries?category=noticias");
  const all = useApi("/entries");
  const troph = useApi("/entries?category=trofeus");
  const st = useStore();
  const progress = all.data ? computeProgress(all.data, st).overall : 0;
  return (
    <div data-testid="home-page">
      <Hero />
      <HomeNavigation />
      <div className="home-universe">{PAGES.filter(p=>['/explore','/garage','/story','/style','/progress','/guides','/news'].includes(p.path)).map((p,i)=><Link to={p.path} key={p.path} data-testid={`home-hub-${p.path.slice(1)}`}><span>0{i+1}</span><strong>{p.path.slice(1)}</strong><ArrowUpRight size={16}/></Link>)}</div>
      <div className="home-content">
        <section id="destaques" data-testid="home-highlights">
          <SectionTitle title="Highlights from Leonida" testid="section-highlights" className="mb-8" />
          <Featured progress={progress} />
        </section>
        <section id="explorar" data-testid="home-explore">
          <SectionTitle title="Explore the companion" count={cats.data?.length} testid="section-categories" className="mb-8" />
          {cats.data ? <Categories cats={cats.data} /> : <Skeleton className="h-64" />}
        </section>
        <section id="atualizacoes" className="grid lg:grid-cols-[1fr_1.1fr] gap-12" data-testid="home-updates">
          <div>
            <SectionTitle title="The dispatch" count={news.data?.length} to="/news" testid="section-news" className="mb-8" />
            {news.data ? <News list={news.data} /> : <Skeleton className="h-80" />}
          </div>
          <div>
            <SectionTitle title="Trophies" count={troph.data?.length} to="/trophies" testid="section-trophies" className="mb-8" />
            <div className="space-y-2.5">{troph.data ? troph.data.slice(0, 6).map((t, i) => <EntryCard key={t.slug} e={t} list checkable />) : <Skeleton className="h-80" />}</div>
            <div className="mt-6 flex justify-center"><Link to="/trophies" className="btn btn-ghost" data-testid="see-all-trophies">View all trophies <ArrowRight size={16} /></Link></div>
          </div>
        </section>
        <section id="regioes" className="relative overflow-hidden rounded-[16px]" data-testid="home-regions-cta">
          <img src={img("boat")} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#2b1b3a]/95 via-[#2b1b3a]/60 to-transparent" />
          <div className="relative p-8 md:p-16 max-w-xl">
            <p className="eyebrow text-xs text-[var(--cream)]">Only in Leonida</p>
            <p className="mt-3 text-4xl md:text-5xl font-bold text-[var(--pink)] leading-tight">Vice City, the Keys and everywhere in between.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["Vice City", "Leonida Keys", "Grassrivers", "Port Gellhorn", "Ambrosia", "Mount Kalaga"].map((r) => <Link key={r} to="/map" className="btn btn-ghost !py-2 !px-4 text-sm" data-testid={`home-region-${r.toLowerCase().replace(/ /g, "-")}`}><MapPin size={14} />{r}</Link>)}
            </div>
          </div>
        </section>
      </div>
      <div className="home-content home-directory-ending"><ContentNotice/><Link to="/sitemap" className="all-pages-cta" data-testid="home-all-pages"><span>EVERY ROAD. EVERY DISCOVERY.</span><strong>The complete companion directory <ArrowUpRight size={28}/></strong><small>{PAGES.length} pages, plus individual dossiers</small></Link></div>
    </div>
  );
}
