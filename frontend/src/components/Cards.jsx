import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { entryPath } from "../lib/api";
import { img } from "../lib/images";
import { Breadcrumb, FavButton } from "./kit";

export const MediaCard = ({ e, meta, children }) => (
  <Link to={entryPath(e)} className="group block card-solid overflow-hidden h-full" data-testid={`card-${e.slug}`}>
    <div className="relative aspect-[16/9] overflow-hidden">
      <img src={img(e.image)} alt="" loading="lazy" className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#272543]/70 via-transparent to-transparent" />
      <FavButton slug={e.slug} className="absolute top-3 right-3 !w-10 !h-10 !bg-black/30 backdrop-blur-md" size={16} />
      <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-white text-[#1c1b33] flex items-center justify-center opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-[opacity,transform] duration-300"><ArrowUpRight size={22} /></span>
    </div>
    <div className="p-5 pb-6">
      <p className="text-lg font-semibold leading-snug">{e.title}</p>
      <p className="mt-1 text-sm text-white/60">{meta || e.subtitle}</p>
      {children}
    </div>
  </Link>
);

export const PosterCard = ({ e, big }) => (
  <Link to={entryPath(e)} className={`group relative block overflow-hidden rounded-[22px] ${big ? "aspect-[3/4] md:aspect-[4/5]" : "aspect-[3/4]"}`} data-testid={`poster-${e.slug}`}>
    <img src={img(e.image)} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105" />
    <div className="absolute inset-0 bg-gradient-to-t from-[#14132a] via-[#14132a]/20 to-transparent" />
    <FavButton slug={e.slug} className="absolute top-3 right-3 !bg-black/30 backdrop-blur-md" size={16} />
    <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
      <p className="eyebrow text-[10px] text-[var(--cream)]">{e.subtitle}</p>
      <p className={`font-display font-extrabold uppercase leading-[0.9] mt-2 ${big ? "text-5xl md:text-6xl" : "text-4xl"}`}>{e.title}</p>
      <p className="mt-3 text-sm text-white/75 line-clamp-2 max-w-sm">{e.summary}</p>
    </div>
  </Link>
);

export function PageHero({ image, crumbs, title, subtitle, children, testid = "page-hero" }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  return (
    <section ref={ref} className="relative overflow-hidden" data-testid={testid}>
      <div className="relative h-[42vh] min-h-[280px] md:h-[52vh] max-h-[560px] overflow-hidden">
        <motion.img style={{ y }} src={img(image)} alt="" className="absolute inset-0 w-full h-[118%] object-cover" initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }} />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1c1b33]/10 via-[#1c1b33]/30 to-[#1c1b33]" />
      </div>
      <div className="relative max-w-[1400px] mx-auto px-5 sm:px-6 lg:px-10 -mt-24 md:-mt-36">
        {crumbs && <Breadcrumb items={crumbs} />}
        <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--pink)] leading-[1.05] max-w-4xl" data-testid="page-title">{title}</motion.h1>
        {subtitle && <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }} className="mt-3 text-base md:text-lg font-semibold text-[var(--cream)] max-w-2xl" data-testid="page-subtitle">{subtitle}</motion.p>}
        {children}
      </div>
    </section>
  );
}
