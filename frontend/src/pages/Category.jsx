import { useParams } from "react-router-dom";
import { useApi } from "../lib/api";
import { PageHero } from "../components/Cards";
import { LAYOUTS } from "../components/Layouts";
import { Skeleton } from "../components/kit";
import NotFound from "./NotFound";

export default function Category({ slug: fixed }) {
  const params = useParams();
  const slug = fixed || params.cat;
  const cats = useApi("/categories");
  const list = useApi(`/entries?category=${slug}`);
  const cat = cats.data?.find((c) => c.slug === slug);
  if (cats.data && !cat) return <NotFound />;
  const Layout = cat ? LAYOUTS[cat.layout] : null;
  return (
    <div className="catalog-page" data-category={slug} data-testid={`category-page-${slug}`}>
      <PageHero image={cat?.image || "hero"} crumbs={[{ label: "Início", to: "/" }, { label: cat?.kicker || "…" }]} title={cat?.title || " "} subtitle={cat?.blurb}>
        {cat && <p className="mt-4 text-sm text-white/65" data-testid="category-entry-count"><span className="badge-count mr-2">{cat.count}</span>entradas no companion</p>}
      </PageHero>
      <div className="catalog-content">
        {Layout && list.data ? <Layout list={list.data} /> : <div className="grid md:grid-cols-3 gap-5"><Skeleton className="h-72" /><Skeleton className="h-72" /><Skeleton className="h-72" /></div>}
      </div>
    </div>
  );
}
