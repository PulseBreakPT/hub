import { useEffect, useState } from "react";
import "@/App.css";
import "@/vi.css";
import "@/cinemaMotion.css";
import "@/cinematicHeader.css";
import "@/routeArchitecture.css";
import "@/hudPalette.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { StoreProvider, useStore } from "./lib/store";
import { Header, Footer, MobileTabBar } from "./components/Chrome";
import { SearchOverlay } from "./components/SearchOverlay";
import Home from "./pages/Home";
import { canonicalPath, PAGE_BY_PATH, PAGES } from "./lib/site";
import { hudTone } from "./lib/hudPalette.mjs";
import { recordVisit } from "./lib/recentVisits";
import RoutePage from './pages/RoutePage';
import { Toaster } from './components/ui/sonner';

function AnimatedRoutes() {
  const loc = useLocation();
  useEffect(() => {
    // A site-wide smooth scroll must not replay all of the previous page
    // when the user jumps between routes. Query-only filters do not scroll.
    recordVisit(canonicalPath(loc.pathname.replace(/\/$/,'')||'/'));
    if (!window.location.hash) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [loc.pathname]);
  const path = canonicalPath(loc.pathname.replace(/\/$/,'')||'/');
  const page = PAGE_BY_PATH[path] || PAGES.filter(p=>path.startsWith(p.path+'/')).sort((a,b)=>b.path.length-a.path.length)[0];
  return (
    <main data-hud-tone={hudTone(path,page?.group)} key={loc.pathname} className={`hub-page-frame ${loc.pathname==="/" ? "hub-page-home" : ""}`} data-testid="hub-page-frame">
      <Routes location={loc}>
        <Route path="/" element={<Home />} />
        <Route path="*" element={<RoutePage />} />
      </Routes>
    </main>
  );
}

function Shell() {
  const [search, setSearch] = useState(false);
  const { motion: mo, storageError } = useStore();
  useEffect(() => {
    const k = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearch(true); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  return (
    <MotionConfig reducedMotion={mo === "off" ? "always" : "user"}>
      <div className="page-bg grain" data-site-motion={mo}>
        <a href="#conteudo" data-testid="skip-to-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[80] btn btn-peach">Skip to content</a>
        <Header onSearch={() => setSearch(true)} />
        {storageError && <div role="alert" className="storage-warning" data-testid="storage-warning">Your browser could not save the latest changes. Export your data from Progress before leaving.</div>}
        <Toaster theme="dark" position="bottom-right" />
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
    <BrowserRouter basename={process.env.REACT_APP_STATIC_CATALOGUE === "true" ? process.env.PUBLIC_URL || "/" : "/"}>
      <StoreProvider><Shell /></StoreProvider>
    </BrowserRouter>
  );
}
