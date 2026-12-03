import { useEffect, useState } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { StoreProvider, useStore } from "./lib/store";
import { Header, PromoBanner, Footer, MobileTabBar } from "./components/Chrome";
import { SearchOverlay } from "./components/SearchOverlay";
import Home from "./pages/Home";
import Category from "./pages/Category";
import EntryDetail from "./pages/EntryDetail";
import MapPage from "./pages/MapPage";
import ProgressPage from "./pages/ProgressPage";
import NotFound from "./pages/NotFound";
import { FavoritesPage, NewsPage, SearchPage } from "./pages/Misc";

const CATS = ["personagens", "veiculos-armas", "missoes", "propriedades", "vestuario", "gangues", "fauna", "colecionaveis", "trofeus", "guias"];

function AnimatedRoutes() {
  const loc = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);
  return (
    <AnimatePresence mode="wait">
      <motion.main key={loc.pathname} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
        <Routes location={loc}>
          <Route path="/" element={<Home />} />
          {CATS.map((c) => <Route key={c} path={`/${c}`} element={<Category slug={c} />} />)}
          {CATS.map((c) => <Route key={c + "-d"} path={`/${c}/:slug`} element={<EntryDetail category={c} />} />)}
          <Route path="/mapa" element={<MapPage />} />
          <Route path="/mapa/:slug" element={<EntryDetail category="mapa" />} />
          <Route path="/noticias" element={<NewsPage />} />
          <Route path="/noticias/:slug" element={<EntryDetail category="noticias" />} />
          <Route path="/progresso" element={<ProgressPage />} />
          <Route path="/favoritos" element={<FavoritesPage />} />
          <Route path="/pesquisa" element={<SearchPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </motion.main>
    </AnimatePresence>
  );
}

function Shell() {
  const [search, setSearch] = useState(false);
  const { motion: mo } = useStore();
  useEffect(() => {
    const k = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearch(true); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  return (
    <MotionConfig reducedMotion={mo === "off" ? "always" : "user"}>
      <div className="page-bg grain">
        <a href="#conteudo" data-testid="skip-to-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[80] btn btn-peach">Saltar para o conteúdo</a>
        <PromoBanner />
        <Header onSearch={() => setSearch(true)} />
        <div id="conteudo"><AnimatedRoutes /></div>
        <Footer />
        <MobileTabBar />
        <SearchOverlay open={search} onClose={() => setSearch(false)} />
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider><Shell /></StoreProvider>
    </BrowserRouter>
  );
}
