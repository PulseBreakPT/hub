import { Component, lazy, Suspense, useEffect, useState } from "react";
import "@/App.css";
import "@/vi.css";
import "@/cinemaMotion.css";
import "@/cinematicHeader.css";
import "@/routeArchitecture.css";
import "@/hubMotion.css";
import { useScrollChrome } from "./components/premium/useScrollChrome";
import { useHubMotion } from "./components/premium/hubMotion";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { StoreProvider, useStore } from "./lib/store";
import { Header, Footer, MobileTabBar } from "./components/Chrome";
import { SearchOverlay } from "./components/SearchOverlay";
import Home from "./pages/Home";
import { canonicalPath } from "./lib/site";
import { recordVisit } from "./lib/recentVisits";
import { DataError, PageLoading } from './components/Directory';

import { Toaster } from './components/ui/sonner';

const RoutePage = lazy(() => import('./pages/RoutePage'));

class RouteBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error, info) { console.error('Hub route render failed', error, info.componentStack); }
  render() { return this.state.failed ? <DataError /> : this.props.children; }
}

function AnimatedRoutes() {
  const loc = useLocation();
  useEffect(() => {
    // A site-wide smooth scroll must not replay all of the previous page
    // when the user jumps between routes. Query-only filters do not scroll.
    recordVisit(canonicalPath(loc.pathname.replace(/\/$/,'')||'/'));
    if (!window.location.hash) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [loc.pathname]);
  return (
    <main key={loc.pathname} className={`hub-page-frame ${loc.pathname==="/" ? "hub-page-home" : ""}`} data-testid="hub-page-frame">
      <RouteBoundary><Suspense fallback={<PageLoading/>}><Routes location={loc}>
        <Route path="/" element={<Home />} />
        <Route path="*" element={<RoutePage />} />
      </Routes></Suspense></RouteBoundary>
    </main>
  );
}

function Shell() {
  const [search, setSearch] = useState(false);
  const { motion: mo, storageError } = useStore();
  useHubMotion(mo);
  const chrome=useScrollChrome();
  useEffect(() => {
    const k = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearch(true); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  return (
    <MotionConfig reducedMotion={mo === "off" ? "always" : "user"}>
      <div className="page-bg" data-site-motion={mo} data-scroll-chrome={chrome.top?"top":"compact"} data-scroll-dock={chrome.dock?"shown":"hidden"}>
        <a href="#conteudo" data-testid="skip-to-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[80] btn btn-peach">Skip to content</a>
        <Header onSearch={() => setSearch(true)} compact={!chrome.top} />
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
