import { Link } from "react-router-dom";
import { PageHero } from "../components/Cards";

export default function NotFound() {
  return (
    <div data-testid="not-found-page">
      <PageHero image="guide" crumbs={[{ label: "Início", to: "/" }, { label: "404" }]} title="Wasted." subtitle="Esta página não existe em Leonida.">
        <Link to="/" className="btn btn-peach mt-8" data-testid="not-found-home-btn">Voltar ao início</Link>
      </PageHero>
    </div>
  );
}
