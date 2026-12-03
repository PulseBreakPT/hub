import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { entryPath } from "../lib/api";
import { img } from "../lib/images";
import { useStore } from "../lib/store";
import { Breadcrumb, FavButton } from "./kit";

export const MediaCard = ({ e, meta, children }) => (
  <article className="media-card group relative overflow-hidden h-full" data-testid={`media-${e.slug}`}>
    <Link to={entryPath(e)} className="block" data-testid={`card-${e.slug}`}>
      <div className="relative aspect-[16/9] overflow-hidden">
        <img src={img(e.image)} alt="" loading="lazy" className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
        <span className="media-action absolute left-1/2 top-1/2 rounded-full bg-white text-[#1c1b33] flex items-center justify-center transition-transform duration-300" aria-hidden="true"><ArrowUpRight size={22} /></span>
      </div>
      <div className="media-caption">
        <p className="text-lg font-semibold leading-snug">{e.title}</p>
        <p className="mt-1 text-sm text-white/65">{meta || e.subtitle}</p>
        {children}
      </div>
    </Link>
    <FavButton slug={e.slug} className="absolute top-3 right-3 !w-10 !h-10 !bg-black/50 backdrop-blur-md" size={16} />
  </article>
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
  const { motion: preference } = useStore();
  const reduced = useReducedMotion() || preference === "off";
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  return (
    <section ref={ref} className="relative overflow-hidden" data-testid={testid}>
      <div className="page-hero-art relative overflow-hidden">
        <motion.img style={reduced ? undefined : { y }} src={img(image)} alt="" className="absolute inset-0 w-full h-[118%] object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0f1020]/10 via-[#0f1020]/30 to-[#0f1020]" />
      </div>
      <div className="page-hero-content">
        {crumbs && <Breadcrumb items={crumbs} />}
        <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : 0.6 }} className="page-hero-title" data-testid="page-title">{title}</motion.h1>
        {subtitle && <p className="page-hero-subtitle" data-testid="page-subtitle">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}
