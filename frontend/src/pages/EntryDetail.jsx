import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { useApi, CAT_LABEL, CAT_ROUTES, entryPath, formatDate } from "../lib/api";
import { img } from "../lib/images";
import { useStore } from "../lib/store";
import { PageHero, MediaCard } from "../components/Cards";
import { CheatCode } from "../components/Layouts";
import { Breadcrumb, CheckBox, Counter, FavButton, Reveal, Skeleton, Sources, VerifiedTag } from "../components/kit";
import NotFound from "./NotFound";

const REGION_NAME = { "mount-kalaga": "Mount Kalaga", "port-gellhorn": "Port Gellhorn", ambrosia: "Ambrosia", grassrivers: "Grassrivers", "vice-city": "Vice City", "leonida-keys": "Leonida Keys" };

function Items({ e }) {
  const { checks, toggleCheck } = useStore();
  const checkable = e.category === "gangues";
  const title = { gangues: "Operações", missoes: "Missões conhecidas", guias: "Passos" }[e.category] || "Detalhes";
  return (
    <div className="mt-10">
      <h2 className="text-xl font-semibold mb-4">{title}</h2>
      <ol className="space-y-2">
        {e.items.map((it, i) => (
          <li key={it} className="card-glass flex items-center gap-4 px-5 py-4">
            <span className="font-mono text-sm text-white/45 w-5">{i + 1}</span>
            <span className={`flex-1 ${checkable && checks[`${e.slug}:${i}`] ? "line-through text-white/45" : ""}`}>{it}</span>
            {checkable && <CheckBox checked={!!checks[`${e.slug}:${i}`]} onChange={() => toggleCheck(`${e.slug}:${i}`)} label={it} testid={`detail-op-check-${i}`} />}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Related({ e }) {
  const list = useApi(`/entries?category=${e.category}`);
  const rel = (list.data || []).filter((x) => x.slug !== e.slug).slice(0, 3);
  if (!rel.length) return null;
  return (
    <section className="mt-24" data-testid="related-section">
      <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-center mb-10">Relacionados</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{rel.map((r, i) => <Reveal key={r.slug} delay={i * 0.06}><MediaCard e={r} /></Reveal>)}</div>
    </section>
  );
}

export default function EntryDetail({ category }) {
  const { slug } = useParams();
  const { data: e, loading, error } = useApi(`/entries/${slug}`);
  const { checks, toggleCheck } = useStore();
  if (error || (e && e.category !== category)) return <NotFound />;
  if (loading || !e) return <div className="max-w-5xl mx-auto px-5 pt-16 space-y-6"><Skeleton className="h-72" /><Skeleton className="h-10 w-2/3" /><Skeleton className="h-40" /></div>;
  const isNews = e.category === "noticias";
  const crumbs = [{ label: isNews ? "Notícias" : "Início", to: isNews ? "/noticias" : "/" }, { label: CAT_LABEL[e.category], to: CAT_ROUTES[e.category] }, { label: e.title }].filter((c, i) => !(isNews && i === 1));
  if (isNews) return (
    <article className="news-article" data-testid={`entry-page-${e.slug}`}>
      <img src={img(e.image)} alt="Ilustração original de Leonida" className="editorial-art" data-testid="entry-artwork" />
      <header className="editorial-heading" data-testid="entry-hero">
        <Breadcrumb items={[{ label: "Notícias", to: "/noticias" }, { label: "Grand Theft Auto VI", to: "/" }, { label: "Atualizações" }]} />
        <h1 className="page-hero-title" data-testid="page-title">{e.title}</h1>
        <p className="page-hero-subtitle" data-testid="page-subtitle">{e.subtitle}</p>
      </header>
      <div className="article-content">
        <div className="article-body">
          <p className="text-sm text-white/70" data-testid="entry-date">{formatDate(e.date)}</p>
          <p className="article-summary" data-testid="entry-summary">{e.summary}</p>
          {e.items?.length > 0 && <Items e={e} />}
          <Sources list={e.sources} />
          <div className="article-tools" data-testid="article-tools"><FavButton slug={e.slug} /><span>Guarda esta notícia nos teus favoritos.</span></div>
          <p className="mt-8 text-xs text-white/60 leading-relaxed" data-testid="article-disclaimer">Notícia apresentada pelo Leonida Companion, um projeto de fãs não afiliado à Rockstar Games. Consulta as fontes para informação oficial.</p>
        </div>
        <Related e={e} />
      </div>
    </article>
  );
  return (
    <article data-testid={`entry-page-${e.slug}`}>
      <PageHero image={e.image} crumbs={crumbs} title={e.title} subtitle={e.subtitle} testid="entry-hero" />
      <div className="max-w-[1400px] mx-auto px-5 sm:px-6 lg:px-10">
        <div className="grid lg:grid-cols-[1fr_340px] gap-12 mt-8">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-3">
              {e.date && <p className="text-sm text-white/70" data-testid="entry-date">{formatDate(e.date)}</p>}
              <VerifiedTag v={e.verified} />
              {e.region && <Link to="/mapa" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--lav)] hover:text-white"><MapPin size={13} />{REGION_NAME[e.region]}</Link>}
            </div>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-8 text-lg md:text-xl leading-relaxed text-white/90" data-testid="entry-summary">{e.summary}</motion.p>
            {e.code && <div className="mt-8"><p className="eyebrow text-[11px] text-white/50 mb-3">Sequência D-pad</p><CheatCode code={e.code} /></div>}
            {e.items?.length > 0 && <Items e={e} />}
            {e.category === "trofeus" && (
              <div className="mt-10 card-glass p-5 flex items-center gap-4">
                <CheckBox checked={!!checks[e.slug]} onChange={() => toggleCheck(e.slug)} label="Marcar como obtido" testid="detail-trophy-check" />
                <span className="font-semibold">{checks[e.slug] ? "Obtido" : "Marcar como obtido"}</span>
              </div>
            )}
            <Sources list={e.sources} />
          </div>
          <aside className="lg:sticky lg:top-28 self-start space-y-5">
            <div className="card-solid p-6" data-testid="entry-aside">
              <div className="flex items-center justify-between"><p className="eyebrow text-[10px] text-white/50">Ficha</p><FavButton slug={e.slug} /></div>
              <dl className="mt-4 divide-y divide-white/10">
                <div className="flex justify-between gap-4 py-3 text-sm"><dt className="text-white/55">Categoria</dt><dd className="font-semibold text-right">{CAT_LABEL[e.category]}</dd></div>
                {e.tier && <div className="flex justify-between gap-4 py-3 text-sm"><dt className="text-white/55">Tipo</dt><dd className="font-semibold">{e.tier}</dd></div>}
                {(e.facts || []).map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-3 text-sm"><dt className="text-white/55">{k}</dt><dd className="font-semibold text-right">{v}</dd></div>)}
              </dl>
              {e.total > 0 && <div className="mt-5"><Counter slug={e.slug} total={e.total} required={e.required} /></div>}
            </div>
            {e.category === "mapa" && <Link to="/mapa" className="btn btn-lime w-full">Ver no mapa</Link>}
          </aside>
        </div>
        <Related e={e} />
      </div>
    </article>
  );
}

export { REGION_NAME, img, entryPath };
