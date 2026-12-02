import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Info } from "lucide-react";
import { useApi, entryPath, CAT_LABEL } from "../lib/api";
import { img } from "../lib/images";
import { Breadcrumb, Seg, Skeleton } from "../components/kit";

const FILTERS = { Todas: null, Personagens: "personagens", Missões: "missoes", Fauna: "fauna" };

function Marker({ r, active, dim, onClick }) {
  return (
    <button type="button" onClick={onClick} style={{ left: `${r.x}%`, top: `${r.y}%` }} aria-label={r.title} aria-pressed={active}
      className={`absolute -translate-x-1/2 -translate-y-1/2 group transition-opacity duration-300 ${dim ? "opacity-30" : "opacity-100"}`} data-testid={`map-marker-${r.slug}`}>
      <span className="absolute inset-0 rounded-full bg-[var(--pink)] marker-pulse" />
      <span className={`relative flex items-center justify-center w-9 h-9 md:w-11 md:h-11 rounded-full border-[3px] transition-[background-color,transform] duration-300 ${active ? "bg-[var(--cream)] border-[#1c1b33] scale-110" : "bg-[var(--pink)] border-white group-hover:scale-110"}`}>
        <span className="w-2 h-2 rounded-full bg-[#1c1b33]" />
      </span>
      <span className={`absolute left-1/2 -translate-x-1/2 top-full mt-1.5 whitespace-nowrap font-display uppercase font-bold text-sm md:text-base tracking-wide px-2 py-0.5 rounded-md ${active ? "bg-[var(--cream)] text-[#1c1b33]" : "bg-[#1c1b33]/80 text-white"}`}>{r.title.replace(" National Park", "")}</span>
    </button>
  );
}

function RegionPanel({ r }) {
  const list = useApi(`/entries?region=${r.slug}`);
  return (
    <motion.div key={r.slug} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} data-testid="region-panel">
      <p className="eyebrow text-[10px] text-[var(--lime)]">Região</p>
      <h2 className="mt-2 font-display uppercase font-extrabold text-5xl leading-[0.92] text-[var(--cream)]" data-testid="region-title">{r.title}</h2>
      <p className="mt-3 text-white/75">{r.summary}</p>
      <Link to={`/mapa/${r.slug}`} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[var(--pink)] link-under" data-testid="region-detail-link">Ficha da região <ArrowUpRight size={14} /></Link>
      <p className="mt-8 eyebrow text-[10px] text-white/50">Ligado a esta região</p>
      <div className="mt-3 space-y-2">
        {list.loading ? <Skeleton className="h-24" /> : list.data?.length ? list.data.map((e) => (
          <Link key={e.slug} to={entryPath(e)} className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors" data-testid={`region-entry-${e.slug}`}>
            <img src={img(e.image)} alt="" loading="lazy" className="w-12 h-12 rounded-xl object-cover" />
            <div className="min-w-0"><p className="text-[10px] eyebrow !tracking-[0.18em] text-[var(--pink)]">{CAT_LABEL[e.category]}</p><p className="font-semibold truncate">{e.title}</p></div>
          </Link>
        )) : <p className="text-sm text-white/55">Ainda sem fichas associadas confirmadas.</p>}
      </div>
    </motion.div>
  );
}

export default function MapPage() {
  const { data } = useApi("/regions");
  const [sel, setSel] = useState("vice-city");
  const [f, setF] = useState("Todas");
  const region = data?.find((r) => r.slug === sel);
  const cat = FILTERS[f];
  return (
    <div className="max-w-[1400px] mx-auto px-5 sm:px-6 lg:px-10 pt-10 md:pt-14" data-testid="map-page">
      <Breadcrumb items={[{ label: "Início", to: "/" }, { label: "Mapa interativo" }]} />
      <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--pink)]">Mapa de Leonida</h1>
          <p className="mt-2 text-base md:text-lg font-semibold text-[var(--cream)]">Seis regiões, um estado.</p>
        </div>
        <Seg options={Object.keys(FILTERS)} value={f} onChange={setF} testid="map-filter" />
      </div>
      <div className="mt-8 grid lg:grid-cols-[1fr_400px] gap-6 lg:gap-8 items-start">
        <div className="relative rounded-[24px] overflow-hidden bg-[#1a2a3a] border border-white/5" data-testid="map-canvas">
          <div className="relative w-full max-w-[640px] aspect-[848/1264] mx-auto">
            <img src={img("map")} alt="Mapa ilustrado de Leonida" className="absolute inset-0 w-full h-full object-cover object-top" />
            <div className="absolute inset-0 bg-[#1c1b33]/15" />
            {data?.map((r) => <Marker key={r.slug} r={r} active={sel === r.slug} dim={cat && !r.counts?.[cat]} onClick={() => setSel(r.slug)} />)}
          </div>
          <p className="absolute left-3 top-3 flex items-center gap-1.5 text-[11px] text-white/80 bg-[#1c1b33]/70 backdrop-blur-md px-3 py-1.5 rounded-full"><Info size={12} />Ilustração original; posições aproximadas</p>
        </div>
        <aside className="card-solid p-6 md:p-8 lg:sticky lg:top-28">
          <AnimatePresence mode="wait">{region ? <RegionPanel r={region} /> : <Skeleton className="h-80" />}</AnimatePresence>
        </aside>
      </div>
    </div>
  );
}
