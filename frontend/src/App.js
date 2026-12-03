import { useEffect, useState } from "react";
import "@/App.css";
import "@/vi.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { StoreProvider, useStore } from "./lib/store";
import { Header, Footer, MobileTabBar } from "./components/Chrome";
import { SearchOverlay } from "./components/SearchOverlay";
import Home from "./pages/Home";
import RoutePage from './pages/RoutePage';
import { Toaster } from './components/ui/sonner';

function AnimatedRoutes() {
  const loc = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);
  return (
    <AnimatePresence mode="wait">
      <motion.main key={loc.pathname} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
        <Routes location={loc}>
          <Route path="/" element={<Home />} />
          <Route path="*" element={<RoutePage />} />
        </Routes>
      </motion.main>
    </AnimatePresence>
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
      <div className="page-bg grain">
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
