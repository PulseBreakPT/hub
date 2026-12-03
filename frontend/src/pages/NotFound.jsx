import { Link } from "react-router-dom";
import { PageHero } from "../components/Cards";

export default function NotFound() {
  return (
    <div data-testid="not-found-page">
      <PageHero image="guide" crumbs={[{ label: "Home", to: "/" }, { label: "404" }]} title="Wrong turn." subtitle="This road does not lead anywhere. Find your way back to Leonida.">
        <Link to="/sitemap" className="btn btn-peach mt-8" data-testid="not-found-home-btn">Explore all pages</Link>
      </PageHero>
    </div>
  );
}
