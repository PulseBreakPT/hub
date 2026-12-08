import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import "@/App.css";
import "@/vi.css";
import "@/cinemaMotion.css";
import "@/cinematicHeader.css";
import "@/routeArchitecture.css";
import "@/hubMotion.css";
import { useInputEnvironment, useRouteExperience, useRouteWarmup } from "./hooks/useFrontendPolicy";
import { useScrollChrome } from "./components/premium/useScrollChrome";
import { useHubMotion } from "./components/premium/hubMotion";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { StoreProvider, useStore } from "./lib/store";
import { Header, Footer, MobileTabBar } from "./components/Chrome";
import { SearchOverlay } from "./components/SearchOverlay";
import Home from "./pages/Home";
import { SIGNAL } from "./signal/mode";
import { SignalChrome, SignalFooter, SignalHome } from "./signal/Signal";
import { canonicalPath } from "./lib/site";
import { recordVisit } from "./lib/recentVisits";
import { DataError, PageLoading } from './components/Directory';

import { HubGlassProvider } from "./components/HubGlass";
import { Toaster } from './components/ui/sonner';

const SignalStyle = SIGNAL ? lazy(() => import("./signal/SignalStyle")) : null;
const loadRoutePage = () => import('./pages/RoutePage');
const RoutePage = lazy(loadRoutePage);

class RouteBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error, info) { console.error('Hub route render failed', error, info.componentStack); }
  render() { return this.state.failed ? <DataError /> : this.props.children; }
}

function AnimatedRoutes() {
  const loc = useLocation();
  const frame = useRef(null);
  useRouteExperience(frame);
  useEffect(() => {
    recordVisit(canonicalPath(loc.pathname.replace(/\/$/,'')||'/'));
  }, [loc.pathname]);
  return (
    <main ref={frame} tabIndex={-1} aria-label="Main content" key={loc.pathname} className={`hub-page-frame ${loc.pathname==="/" ? "hub-page-home" : ""}`} data-testid="hub-page-frame">
      <RouteBoundary><Suspense fallback={<PageLoading/>}><Routes location={loc}>
        <Route path="/" element={SIGNAL ? <SignalHome /> : <Home />} />
        <Route path="*" element={<RoutePage />} />
      </Routes></Suspense></RouteBoundary>
    </main>
  );
}

function Shell() {
  const loc=useLocation();
  const immersiveQuiz=canonicalPath(loc.pathname.replace(/\/$/,'')||'/')==='/quiz';
  const [overlay, setOverlay] = useState(null);
  const openSearch=useCallback(() => setOverlay("search"),[]);
  const closeSearch=useCallback(() => setOverlay(current=>current==="search"?null:current),[]);
  const setMenu=useCallback(open => setOverlay(current=>open?"menu":current==="menu"?null:current),[]);
  const { motion: mo, storageError } = useStore();
  useHubMotion(mo);
  useInputEnvironment();
  useRouteWarmup(loadRoutePage);
  const chrome=useScrollChrome();
  useEffect(() => {
    if(immersiveQuiz){setOverlay(null);return;}
    const k = (e) => {
      if(e.defaultPrevented||e.repeat||!(e.ctrlKey||e.metaKey)||e.key.toLowerCase()!=="k")return;
      if(document.querySelector('[role="dialog"][data-state="open"]:not(#site-menu):not(.hub-fullscreen-search)'))return;
      e.preventDefault();
      if(overlay==="search")document.querySelector('[data-testid="search-input"]')?.focus();
      else openSearch();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [openSearch,overlay,immersiveQuiz]);
  if(immersiveQuiz) return (
    <MotionConfig reducedMotion={mo === "off" ? "always" : "user"}>
      <HubGlassProvider motion="off">
        <div className="page-bg hub-quiz-immersive" data-testid="quiz-immersive-shell" data-site-motion={mo}>
          {SIGNAL&&SignalStyle&&<Suspense fallback={null}><SignalStyle/></Suspense>}
          <AnimatedRoutes/>
          <Toaster theme="dark" position="bottom-right"/>
        </div>
      </HubGlassProvider>
    </MotionConfig>
  );
  return (
    <MotionConfig reducedMotion={mo === "off" ? "always" : "user"}>
      <HubGlassProvider motion={SIGNAL ? "off" : mo}>
      <div className="page-bg" data-signal-review={SIGNAL ? "" : undefined} data-site-motion={mo} data-scroll-chrome={chrome.top?"top":"compact"} data-scroll-dock={chrome.dock?"shown":"hidden"}>
        <a href="#conteudo" data-testid="skip-to-content" onClick={event=>{const main=document.querySelector("main");if(main){event.preventDefault();main.focus();}}} className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[80] btn btn-peach">Skip to content</a>
        {SignalStyle&&<Suspense fallback={null}><SignalStyle/></Suspense>}
        {SIGNAL ? <SignalChrome onSearch={openSearch} open={overlay==="menu"} setOpen={setMenu}/> : <Header onSearch={openSearch} menuOpen={overlay==="menu"} setMenuOpen={setMenu} compact={!chrome.top} />}
        {storageError && <div role="alert" className="storage-warning" data-testid="storage-warning">Your browser could not save the latest changes. Export your data from Progress before leaving.</div>}
        <Toaster theme="dark" position="bottom-right" />
        <div id="conteudo"><AnimatedRoutes /></div>
        {SIGNAL ? <SignalFooter/> : <><Footer/><MobileTabBar/></>}
        <SearchOverlay open={overlay==="search"} onClose={closeSearch} />
      </div>
      </HubGlassProvider>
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
