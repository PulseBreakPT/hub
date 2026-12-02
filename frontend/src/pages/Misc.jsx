import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { api, CAT_LABEL, formatDate, entryPath } from "../lib/api";
import { img } from "../lib/images";
import { useStore } from "../lib/store";
import { Breadcrumb, Empty, Reveal, Skeleton, SectionTitle } from "../components/kit";
import { MediaCard } from "../components/Cards";
import { ResultRow, useSearch } from "../components/SearchOverlay";
import { useApi } from "../lib/api";

export function FavoritesPage() {
  const { favorites } = useStore();
  const [list, setList] = useState(null);
  useEffect(() => {
    if (!favorites.length) { setList([]); return; }
    api.post("/entries/batch", { slugs: favorites }).then((r) => setList(r.data));
  }, [favorites]);
  const groups = (list || []).reduce((a, e) => ({ ...a, [e.category]: [...(a[e.category] || []), e] }), {});
  return (
    <div className="max-w-[1400px] mx-auto px-5 sm:px-6 lg:px-10 pt-10 md:pt-14" data-testid="favorites-page">
      <Breadcrumb items={[{ label: "Início", to: "/" }, { label: "Favoritos" }]} />
      <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--pink)]">Favoritos</h1>
      <p className="mt-2 text-base md:text-lg font-semibold text-[var(--cream)]">Guardados neste dispositivo. <Link to="/progresso" className="link-under">Checklists e progresso</Link></p>
      <div className="mt-12 space-y-16">
        {list === null ? <Skeleton className="h-72" /> : !list.length ? (
          <Empty title="Ainda sem favoritos" text="Toca no coração em qualquer ficha para a guardar aqui." cta={<Link to="/personagens" className="btn btn-peach" data-testid="favorites-empty-cta">Explorar personagens</Link>} />
        ) : Object.entries(groups).map(([c, items]) => (
          <section key={c}>
            <SectionTitle title={CAT_LABEL[c]} count={items.length} testid={`fav-group-${c}`} className="mb-6" />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{items.map((e) => <MediaCard key={e.slug} e={e} />)}</div>
          </section>
        ))}
      </div>
    </div>
  );
}

export function NewsPage() {
  const { data } = useApi("/entries?category=noticias");
  return (
    <div className="max-w-[1100px] mx-auto px-5 sm:px-6 lg:px-10 pt-10 md:pt-14" data-testid="news-page">
      <Breadcrumb items={[{ label: "Início", to: "/" }, { label: "Notícias" }]} />
      <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--pink)]">Notícias e atualizações</h1>
      <p className="mt-2 text-base md:text-lg font-semibold text-[var(--cream)]">Cronologia verificada, da revelação ao lançamento.</p>
      <ol className="mt-14 relative border-l border-white/10 ml-2 space-y-10">
        {data ? data.map((n, i) => (
          <Reveal key={n.slug} delay={i * 0.04}>
            <li className="pl-8 md:pl-12 relative">
              <span className="absolute -left-[7px] top-2 w-3.5 h-3.5 rounded-full bg-[var(--pink)] ring-4 ring-[#1c1b33]" />
              <Link to={entryPath(n)} className="group grid md:grid-cols-[1fr_260px] gap-6 card-glass p-5 md:p-6" data-testid={`news-item-${n.slug}`}>
                <div>
                  <p className="text-sm text-white/60">{formatDate(n.date)}</p>
                  <p className="mt-2 text-2xl font-semibold leading-snug group-hover:text-[var(--pink)] transition-colors">{n.title}</p>
                  <p className="mt-1 font-semibold text-[var(--cream)]">{n.subtitle}</p>
                  <p className="mt-3 text-white/70 text-sm leading-relaxed">{n.summary}</p>
                </div>
                <div className="overflow-hidden rounded-xl aspect-[16/10]"><img src={img(n.image)} alt="" loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" /></div>
              </Link>
            </li>
          </Reveal>
        )) : <Skeleton className="h-96" />}
      </ol>
    </div>
  );
}

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const { res, loading } = useSearch(q);
  return (
    <div className="max-w-[900px] mx-auto px-5 sm:px-6 lg:px-10 pt-10 md:pt-14" data-testid="search-page">
      <Breadcrumb items={[{ label: "Início", to: "/" }, { label: "Pesquisa" }]} />
      <h1 className="mt-5 text-4xl sm:text-5xl font-bold tracking-tight text-[var(--pink)]">Pesquisa global</h1>
      <label className="mt-8 flex items-center gap-3 card-glass px-5 h-16">
        <Search size={20} className="text-[var(--pink)]" />
        <input value={q} onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {})} placeholder="Pesquisar em todo o companion…" className="flex-1 bg-transparent outline-none text-lg placeholder:text-white/35" data-testid="search-page-input" autoFocus />
      </label>
      <div className="mt-6">
        {q.length < 2 ? <p className="text-white/55">Escreve pelo menos 2 letras.</p> : loading && !res.length ? <p className="text-white/55">A pesquisar…</p>
          : res.length ? <><p className="text-sm text-white/55 mb-3" data-testid="search-count">{res.length} resultado(s)</p>{res.map((e) => <ResultRow key={e.slug} e={e} />)}</>
          : <p className="text-white/60">Sem resultados.</p>}
      </div>
    </div>
  );
}
