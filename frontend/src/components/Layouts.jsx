import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronUp, ArrowUpRight, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";
import { entryPath } from "../lib/api";
import { img } from "../lib/images";
import { useStore } from "../lib/store";
import { Bar, CheckBox, Counter, FavButton, Reveal, Seg, VerifiedTag } from "./kit";
import { MediaCard, PosterCard } from "./Cards";

const groups = (list) => [...new Set(list.map((e) => e.sub_group).filter(Boolean))];

export function PosterLayout({ list }) {
  const [lead, rest] = [list.slice(0, 2), list.slice(2)];
  return (
    <div className="space-y-6">
      <div className="flex md:grid md:grid-cols-2 gap-4 md:gap-6 overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-5 px-5 md:mx-0 md:px-0">
        {lead.map((e, i) => <Reveal key={e.slug} delay={i * 0.08} className="snap-center shrink-0 w-[82%] md:w-auto"><PosterCard e={e} big /></Reveal>)}
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
        {rest.map((e, i) => <Reveal key={e.slug} delay={(i % 3) * 0.06}><PosterCard e={e} /></Reveal>)}
      </div>
    </div>
  );
}

function AccItem({ e, open, onToggle }) {
  return (
    <motion.div layout className={`catalog-accordion overflow-hidden transition-colors duration-300 ${open ? "is-open" : ""}`} data-testid={`acc-${e.slug}`}>
      <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={`acc-panel-${e.slug}`} className="accordion-toggle w-full flex items-center justify-between gap-4 text-left" data-testid={`acc-toggle-${e.slug}`}>
        <span><span className="block text-base md:text-lg font-semibold">{e.title}</span>{!open && <span className="text-sm text-white/65">{e.subtitle}</span>}</span>
        {open ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id={`acc-panel-${e.slug}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35 }}>
            <div className="accordion-body">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9c4d70]">{e.subtitle}</p>
              <p className="mt-3 leading-relaxed text-[#2b2a44]" data-testid={`acc-summary-${e.slug}`}>{e.summary}</p>
              <img src={img(e.image)} alt={`Ilustração original: ${e.title}`} loading="lazy" />
              <div className="mt-5 flex items-center gap-3">
                <Link to={entryPath(e)} className="btn bg-[#1c1b33] text-white px-5 py-2.5 text-sm hover:bg-[#2b1b3a]" data-testid={`acc-open-${e.slug}`}>Ver ficha <ArrowUpRight size={15} /></Link>
                <FavButton slug={e.slug} className="!bg-[#1c1b33]/10 !text-[#1c1b33]" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function AccordionLayout({ list }) {
  const g = groups(list);
  const [tab, setTab] = useState(g[0]);
  const [open, setOpen] = useState(null);
  const shown = list.filter((e) => e.sub_group === tab);
  const openSlug = open ?? shown[0]?.slug;
  return (
    <div className="accordion-layout">
      <Seg options={g} value={tab} onChange={(t) => { setTab(t); setOpen(null); }} testid="tabs" />
      <h2 className="accordion-heading" data-testid="accordion-heading">{tab === "Armas" ? "Escolhe a tua arma" : "Escolhe o teu veículo"} <span className="badge-count ml-2 align-middle" data-testid="accordion-count">{shown.length}</span></h2>
      <motion.div layout className="space-y-3">
        {shown.map((e) => <AccItem key={e.slug} e={e} open={openSlug === e.slug} onToggle={() => setOpen(openSlug === e.slug ? "" : e.slug)} />)}
      </motion.div>
    </div>
  );
}

export function ChaptersLayout({ list }) {
  const total = list.reduce((a, e) => a + e.total, 0);
  return (
    <div className="grid lg:grid-cols-[280px_1fr] gap-10">
      <aside className="lg:sticky lg:top-28 self-start">
        <p className="font-display text-8xl font-black text-[var(--cream)] leading-none" data-testid="missions-total">{total}</p>
        <p className="eyebrow text-xs text-white/60 mt-2">Missões principais</p>
        <p className="mt-5 text-sm text-white/65 leading-relaxed">Sem menu de repetição: grava manualmente antes de decisões. Regista as missões concluídas em cada capítulo.</p>
      </aside>
      <div className="space-y-6">
        {list.map((e, i) => (
          <Reveal key={e.slug} delay={0.04 * i}>
            <article className="card-glass overflow-hidden grid md:grid-cols-[220px_1fr]" data-testid={`chapter-${e.slug}`}>
              <Link to={entryPath(e)} className="relative block aspect-[16/8] md:aspect-auto overflow-hidden group">
                <img src={img(e.image)} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#2b1b3a]/40" />
                <span className="absolute left-4 bottom-2 font-display text-7xl font-black text-white/90 leading-none">{String(i + 1).padStart(2, "0")}</span>
              </Link>
              <div className="p-5 md:p-7">
                <p className="eyebrow text-[10px] text-[var(--pink)]">{e.subtitle}</p>
                <Link to={entryPath(e)} className="block mt-1 text-2xl font-semibold hover:text-[var(--cream)] transition-colors">{e.title}</Link>
                <ol className="mt-4 space-y-1.5">
                  {e.items.map((m, j) => <li key={m} className="flex gap-3 text-sm text-white/80"><span className="font-mono text-white/40 w-5">{j + 1}</span>{m}</li>)}
                  <li className="text-xs text-white/45 pl-8">+ {e.total - e.items.length} outras missões</li>
                </ol>
                <div className="mt-6"><Counter slug={e.slug} total={e.total} /></div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

export function MediaLayout({ list }) {
  const g = ["Todos", ...groups(list)];
  const [tab, setTab] = useState("Todos");
  const shown = tab === "Todos" ? list : list.filter((e) => e.sub_group === tab);
  return (
    <div>
      {g.length > 2 && <Seg options={g} value={tab} onChange={setTab} testid="filter-tabs" />}
      <motion.div layout className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
        <AnimatePresence mode="popLayout">
          {shown.map((e) => (
            <motion.div layout key={e.slug} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}>
              <MediaCard e={e}><div className="mt-3"><VerifiedTag v={e.verified} testid={`verified-tag-${e.slug}`} /></div></MediaCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export function GangsLayout({ list }) {
  const { checks, toggleCheck } = useStore();
  const [open, setOpen] = useState(list[0]?.slug);
  const done = list.reduce((a, g) => a + g.items.filter((_, i) => checks[`${g.slug}:${i}`]).length, 0);
  const total = list.reduce((a, g) => a + g.items.length, 0);
  return (
    <div className="grid lg:grid-cols-[1fr_340px] gap-10 items-start">
      <div className="space-y-3">
        {list.map((g) => {
          const d = g.items.filter((_, i) => checks[`${g.slug}:${i}`]).length;
          const isOpen = open === g.slug;
          return (
            <div key={g.slug} className="card-glass" data-testid={`gang-${g.slug}`}>
              <button onClick={() => setOpen(isOpen ? null : g.slug)} aria-expanded={isOpen} className="w-full flex items-center gap-4 px-5 md:px-6 py-5 text-left" data-testid={`gang-toggle-${g.slug}`}>
                <span className="font-display text-3xl font-extrabold uppercase flex-1 leading-none">{g.title}</span>
                <span className="font-mono text-sm text-white/60" data-testid={`gang-progress-${g.slug}`}>{d}/{g.items.length}</span>
                <ChevronDown size={20} className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                    <ul className="px-5 md:px-6 pb-5 space-y-2">
                      {g.items.map((op, i) => (
                        <li key={op} className="flex items-center gap-3 rounded-xl bg-black/15 px-4 py-3">
                          <CheckBox checked={!!checks[`${g.slug}:${i}`]} onChange={() => toggleCheck(`${g.slug}:${i}`)} label={op} testid={`op-check-${g.slug}-${i}`} />
                          <span className={`text-sm ${checks[`${g.slug}:${i}`] ? "line-through text-white/40" : ""}`}>{op}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="px-6 pb-5"><Link to={entryPath(g)} className="text-sm font-semibold text-[var(--pink)] link-under">Ficha completa</Link></div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
      <aside className="card-solid p-6 lg:sticky lg:top-28" data-testid="gangs-summary">
        <p className="eyebrow text-[10px] text-white/50">Pest Control</p>
        <p className="mt-3 font-display text-6xl font-black text-[var(--cream)] leading-none">{done}<span className="text-white/30 text-3xl">/{total}</span></p>
        <p className="mt-2 text-sm text-white/65">Operações roubadas. O troféu pede pelo menos uma de cada um dos 9 grupos.</p>
        <div className="mt-5"><Bar pct={(done / total) * 100} tone="var(--lime)" /></div>
      </aside>
    </div>
  );
}

export function CountersLayout({ list }) {
  const g = ["Todos", ...groups(list)];
  const [tab, setTab] = useState("Todos");
  const shown = tab === "Todos" ? list : list.filter((e) => e.sub_group === tab);
  return (
    <div>
      {g.length > 2 && <Seg options={g} value={tab} onChange={setTab} testid="filter-tabs" />}
      <div className="mt-8 grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {shown.map((e, i) => (
          <Reveal key={e.slug} delay={(i % 3) * 0.05}>
            <div className="card-glass p-6 h-full flex flex-col" data-testid={`collect-${e.slug}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="eyebrow text-[10px] text-[var(--pink)]">{e.subtitle}</p>
                  <Link to={entryPath(e)} className="block mt-1 text-xl font-semibold hover:text-[var(--cream)] transition-colors">{e.title}</Link>
                </div>
                <FavButton slug={e.slug} />
              </div>
              <p className="mt-3 text-sm text-white/65 leading-relaxed flex-1">{e.summary}</p>
              <div className="mt-6"><Counter slug={e.slug} total={e.total} required={e.required} /></div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

const TIER_C = { Platina: "#c9d6ff", Ouro: "#f5e7a0", Prata: "#d6d3e6", Bronze: "#e8a77d" };

export const TrackRow = ({ e, n }) => {
  const { checks, toggleCheck } = useStore();
  const on = !!checks[e.slug];
  return (
    <div className="trophy-row" data-testid={`trophy-${e.slug}`}>
      <Link to={entryPath(e)} className="trophy-link" data-testid={`trophy-link-${e.slug}`}>
        <span className="w-6 text-center font-mono text-sm text-white/60">{n}</span>
        <span className="trophy-tier-dot w-2 h-2 rounded-full shrink-0" style={{ background: TIER_C[e.tier] }} title={e.tier} />
        <span className="flex-1 min-w-0">
          <span className={`trophy-name block font-semibold ${on ? "text-white/60 line-through" : ""}`}>{e.title}</span>
          <span className="trophy-description block">{e.summary}</span>
        </span>
        <span className="hidden sm:inline text-[10px] font-semibold uppercase tracking-wider" style={{ color: TIER_C[e.tier] }}>{e.tier}</span>
        <ArrowUpRight size={16} className="hidden sm:block text-white/60 shrink-0" />
      </Link>
      <CheckBox checked={on} onChange={() => toggleCheck(e.slug)} label={`Marcar ${e.title}`} testid={`trophy-check-${e.slug}`} />
    </div>
  );
};

export function TracklistLayout({ list }) {
  const g = ["Todos", ...groups(list)];
  const [tab, setTab] = useState("Todos");
  const [all, setAll] = useState(false);
  const { checks } = useStore();
  const shown = tab === "Todos" ? list : list.filter((e) => e.sub_group === tab);
  const visible = all || tab !== "Todos" ? shown : shown.slice(0, 12);
  const done = list.filter((e) => checks[e.slug]).length;
  return (
    <div className="trophy-list">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Seg options={g} value={tab} onChange={setTab} testid="tier-tabs" />
        <p className="font-mono text-sm text-white/70" data-testid="trophies-done">{done}/{list.length} obtidos</p>
      </div>
      <div className="relative mt-8 space-y-2.5">
        {visible.map((e) => <TrackRow key={e.slug} e={e} n={list.indexOf(e) + 1} />)}
        {!all && tab === "Todos" && shown.length > 12 && <div className="absolute bottom-0 inset-x-0 h-28 bg-gradient-to-t from-[#1f1c38] to-transparent pointer-events-none" />}
      </div>
      {tab === "Todos" && shown.length > 12 && (
        <div className="mt-6 flex justify-center">
          <button onClick={() => setAll(!all)} className="btn btn-ghost" data-testid="trophies-toggle-all">{all ? "Mostrar menos" : `Ver todos os ${shown.length} troféus`} <ChevronDown size={16} className={all ? "rotate-180" : ""} /></button>
        </div>
      )}
    </div>
  );
}

const DIR = { U: ArrowUp, D: ArrowDown, L: ArrowLeft, R: ArrowRight };
export const CheatCode = ({ code }) => (
  <div className="flex flex-wrap gap-1.5" aria-label={code.join(" ")}>
    {code.map((c, i) => { const I = DIR[c]; return <span key={i} className="w-9 h-9 rounded-lg bg-[#14132a] border border-white/10 flex items-center justify-center text-[var(--cream)]"><I size={16} strokeWidth={2.6} /></span>; })}
  </div>
);

export function GuidesLayout({ list }) {
  const cheats = useMemo(() => list.filter((e) => e.sub_group === "Cheats"), [list]);
  const guides = list.filter((e) => e.sub_group === "Guias");
  return (
    <div className="space-y-16">
      <section>
        <div className="flex items-center gap-3"><h2 className="text-2xl md:text-3xl font-semibold">Cheats verificados</h2><span className="badge-count">{cheats.length}</span></div>
        <p className="mt-2 text-sm text-white/65 max-w-2xl">Abre o telemóvel (Cima), mantém L1 + R1 / LB + RB e introduz a sequência no D-pad. Gravar e troféus ficam bloqueados enquanto um cheat estiver ativo.</p>
        <div className="mt-6 grid md:grid-cols-2 gap-4">
          {cheats.map((e) => (
            <div key={e.slug} className="card-glass p-5" data-testid={`cheat-${e.slug}`}>
              <div className="flex items-center justify-between gap-3 mb-4"><p className="text-lg font-semibold">{e.title}</p><FavButton slug={e.slug} /></div>
              <CheatCode code={e.code} />
            </div>
          ))}
        </div>
      </section>
      <section>
        <div className="flex items-center gap-3"><h2 className="text-2xl md:text-3xl font-semibold">Guias essenciais</h2><span className="badge-count">{guides.length}</span></div>
        <div className="mt-6 grid lg:grid-cols-2 gap-5">
          {guides.map((e) => (
            <Link key={e.slug} to={entryPath(e)} className="card-glass p-6 group" data-testid={`guide-${e.slug}`}>
              <p className="eyebrow text-[10px] text-[var(--pink)]">{e.subtitle}</p>
              <p className="mt-2 text-xl font-semibold group-hover:text-[var(--cream)] transition-colors">{e.title}</p>
              <p className="mt-2 text-sm text-white/65">{e.summary}</p>
              <p className="mt-4 text-sm font-semibold text-[var(--lav)] flex items-center gap-1">{e.items.length} passos <ArrowUpRight size={14} /></p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export const LAYOUTS = { poster: PosterLayout, accordion: AccordionLayout, chapters: ChaptersLayout, media: MediaLayout, gangs: GangsLayout, counters: CountersLayout, tracklist: TracklistLayout, guides: GuidesLayout };
