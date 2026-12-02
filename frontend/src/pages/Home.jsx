import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { useApi, CAT_ROUTES, formatDate, entryPath } from "../lib/api";
import { img } from "../lib/images";
import { computeProgress, useStore } from "../lib/store";
import { Reveal, SectionTitle, Skeleton, Bar } from "../components/kit";
import { TrackRow } from "../components/Layouts";

function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  return (
    <section ref={ref} className="relative h-[86vh] min-h-[560px] max-h-[900px] overflow-hidden" data-testid="home-hero">
      <motion.img style={{ y }} src={img("hero")} alt="Pôr do sol sobre a skyline de uma cidade costeira, ilustração original" className="absolute -top-[6%] left-0 w-full h-[128%] object-cover object-[50%_70%]" initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }} />
      <div className="absolute inset-0 bg-gradient-to-b from-[#c58bd9]/30 via-transparent to-[#1c1b33]" />
      <motion.div style={{ opacity: fade }} className="relative h-full flex flex-col items-center pt-[9vh] text-center px-5">
        <motion.p initial={{ opacity: 0, letterSpacing: "0.9em" }} animate={{ opacity: 1, letterSpacing: "0.5em" }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }} className="text-white text-xs sm:text-base md:text-lg font-semibold uppercase pl-[0.5em]">Grand Theft Auto</motion.p>
        <div className="relative mt-3 md:mt-5">
          <motion.span initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.2 }} className="block font-display font-black outline-text text-[150px] sm:text-[220px] md:text-[280px] leading-[0.8] tracking-[-0.02em]" aria-hidden="true">VI</motion.span>
          <motion.span initial={{ opacity: 0, x: -40, rotate: -14 }} animate={{ opacity: 1, x: 0, rotate: -10 }} transition={{ duration: 1.1, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 font-script text-white text-[44px] sm:text-8xl md:text-9xl whitespace-nowrap drop-shadow-[0_4px_20px_rgba(197,139,217,.8)]">Companion</motion.span>
        </div>
        <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="mt-10 md:mt-14 text-white text-sm sm:text-xl md:text-2xl font-bold uppercase tracking-[0.45em] pl-[0.45em]">Guia de Leonida</motion.h1>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.15 }} className="mt-8 flex flex-col sm:flex-row gap-3">
          <Link to="/mapa" className="btn btn-peach" data-testid="hero-map-btn">Explorar o mapa <ArrowUpRight size={17} /></Link>
          <Link to="/progresso" className="btn btn-ghost backdrop-blur-md" data-testid="hero-progress-btn">Acompanhar os 100%</Link>
        </motion.div>
        <p className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[10px] eyebrow text-white/55 whitespace-nowrap">Companion não oficial · Ilustrações originais</p>
      </motion.div>
    </section>
  );
}

const STATS = [["55", "Troféus"], ["93", "Missões"], ["6", "Regiões"], ["39", "Operações"], ["480", "Cartas"], ["255", "Animais"]];

function Stats() {
  return (
    <div className="border-y border-white/5 bg-[#14132a]/60 overflow-hidden" data-testid="home-stats">
      <div className="flex w-max marquee">
        {[...STATS, ...STATS, ...STATS, ...STATS].map(([n, l], i) => (
          <div key={i} className="flex items-baseline gap-3 px-8 py-5 border-r border-white/5">
            <span className="font-display text-4xl font-black text-[var(--cream)]">{n}</span>
            <span className="eyebrow text-[11px] text-white/60">{l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Featured({ progress }) {
  return (
    <div className="grid lg:grid-cols-[1.35fr_1fr] gap-5">
      <Reveal>
        <Link to="/mapa" className="group relative block overflow-hidden rounded-[22px] min-h-[420px] lg:min-h-[520px]" data-testid="featured-map-card">
          <img src={img("map")} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover object-top transition-transform duration-[1200ms] group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1a2a3a]/95 via-[#1a2a3a]/40 to-transparent" />
          <div className="absolute bottom-0 left-0 p-6 md:p-10 max-w-md">
            <p className="font-display uppercase tracking-wider text-sm text-[var(--lime)]">Mapa interativo</p>
            <p className="font-display uppercase font-extrabold text-5xl md:text-6xl leading-[0.92] text-[var(--cream)] mt-1">Leonida<br />em 6 regiões</p>
            <p className="mt-3 text-white/85">De Vice City a Mount Kalaga: personagens, missões e fauna por região.</p>
            <span className="btn btn-lime mt-6 text-sm">Abrir mapa <ArrowRight size={16} /></span>
          </div>
        </Link>
      </Reveal>
      <div className="grid gap-5">
        <Reveal delay={0.1}>
          <Link to="/progresso" className="block card-solid p-6 md:p-8 h-full hover:bg-[#2e2b4f] transition-colors" data-testid="featured-progress-card">
            <p className="eyebrow text-[10px] text-white/50">O teu progresso</p>
            <p className="mt-4 font-display text-7xl font-black text-[var(--pink)] leading-none" data-testid="home-progress-value">{progress}%</p>
            <p className="mt-2 text-white/70 text-sm">Guardado neste dispositivo. Missões, troféus, gangues e colecionáveis.</p>
            <div className="mt-6"><Bar pct={progress} /></div>
          </Link>
        </Reveal>
        <Reveal delay={0.18}>
          <Link to="/guias" className="group relative block overflow-hidden rounded-[18px] min-h-[200px] h-full" data-testid="featured-guides-card">
            <img src={img("guide")} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#1c1b33]/95 to-transparent" />
            <div className="relative p-6 md:p-8">
              <p className="font-display uppercase font-extrabold text-4xl leading-none">Cheats &<br />guias</p>
              <p className="mt-2 text-sm text-white/75 max-w-[14rem]">Sequências verificadas no D-pad.</p>
            </div>
          </Link>
        </Reveal>
      </div>
    </div>
  );
}

function Categories({ cats }) {
  return (
    <div className="flex md:grid md:grid-cols-3 xl:grid-cols-5 gap-4 overflow-x-auto md:overflow-visible snap-x no-scrollbar -mx-5 px-5 md:mx-0 md:px-0">
      {cats.map((c, i) => (
        <Reveal key={c.slug} delay={(i % 5) * 0.05} className="snap-start shrink-0 w-[72%] sm:w-[45%] md:w-auto">
          <Link to={CAT_ROUTES[c.slug]} className="group block card-solid overflow-hidden h-full" data-testid={`category-card-${c.slug}`}>
            <div className="aspect-[4/3] overflow-hidden relative">
              <img src={img(c.image)} alt="" loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <span className="absolute top-3 left-3 badge-count !bg-black/40 backdrop-blur-md">{c.count}</span>
            </div>
            <div className="p-5">
              <p className="eyebrow text-[10px] text-[var(--pink)]">{c.kicker}</p>
              <p className="mt-1 font-semibold text-lg leading-tight">{c.title}</p>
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
  const cats = useApi("/categories");
  const news = useApi("/entries?category=noticias");
  const all = useApi("/entries");
  const troph = useApi("/entries?category=trofeus");
  const st = useStore();
  const progress = all.data ? computeProgress(all.data, st).overall : 0;
  return (
    <div data-testid="home-page">
      <Hero />
      <Stats />
      <div className="max-w-[1400px] mx-auto px-5 sm:px-6 lg:px-10 space-y-24 md:space-y-32 pt-16 md:pt-24">
        <Featured progress={progress} />
        <section>
          <SectionTitle title="Explorar" count={cats.data?.length} testid="section-categories" className="mb-8" />
          {cats.data ? <Categories cats={cats.data} /> : <Skeleton className="h-64" />}
        </section>
        <section className="grid lg:grid-cols-[1fr_1.1fr] gap-12">
          <div>
            <SectionTitle title="Notícias" count={news.data?.length} to="/noticias" testid="section-news" className="mb-8" />
            {news.data ? <News list={news.data} /> : <Skeleton className="h-80" />}
          </div>
          <div>
            <SectionTitle title="Troféus" count={troph.data?.length} to="/trofeus" testid="section-trophies" className="mb-8" />
            <div className="space-y-2.5">{troph.data ? troph.data.slice(0, 6).map((t, i) => <TrackRow key={t.slug} e={t} n={i + 1} />) : <Skeleton className="h-80" />}</div>
            <div className="mt-6 flex justify-center"><Link to="/trofeus" className="btn btn-ghost" data-testid="see-all-trophies">Ver todos os 55 troféus <ArrowRight size={16} /></Link></div>
          </div>
        </section>
        <section className="relative overflow-hidden rounded-[28px]" data-testid="home-regions-cta">
          <img src={img("boat")} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#2b1b3a]/95 via-[#2b1b3a]/60 to-transparent" />
          <div className="relative p-8 md:p-16 max-w-xl">
            <p className="eyebrow text-xs text-[var(--cream)]">Only in Leonida</p>
            <p className="mt-3 text-4xl md:text-5xl font-bold text-[var(--pink)] leading-tight">Vice City, as Keys e tudo pelo meio.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["Vice City", "Leonida Keys", "Grassrivers", "Port Gellhorn", "Ambrosia", "Mount Kalaga"].map((r) => <Link key={r} to="/mapa" className="btn btn-ghost !py-2 !px-4 text-sm"><MapPin size={14} />{r}</Link>)}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
