import { useSurfaceMotion } from './premium/surfaceMotion';
import { Breadcrumb } from './kit';
import DossierReturn from './DossierReturn';
import { SIGNAL } from '../signal/mode';
import { ArrowDownRight } from 'lucide-react';

// The same reading order works with a regional still, an exact portrait, or no artwork.
export default function GuideHeading({ crumbs, title, description, media, credit, meta, children, testId, catalogueReturn=false, composition, summaryId = 'page-description' }) {
  const surfaceRef = useSurfaceMotion();
  if (SIGNAL && composition === 'release-feature') return <header className="sg-heading" data-testid={testId} data-composition={composition}>
    <div className="sg-heading-index"><Breadcrumb items={crumbs}/>{catalogueReturn&&<DossierReturn/>}</div>
    <div className="release-story-opening">
      {media&&<figure className="release-story-cover">{media}</figure>}
      <div className="release-story-title">
        {meta&&<div className="sg-heading-meta">{meta}</div>}
        <h1 data-testid="page-title">{title}</h1>
        {description&&<p data-testid={summaryId} className="guide-description">{description}</p>}
        {children}
      </div>
    </div>
  </header>;
  if (SIGNAL && ['news-feature','beginner-feature','shops-feature','story-list-feature','browse-family-feature'].includes(composition)) return <header className="sg-heading sg-news-heading" data-testid={testId} data-composition={composition}>
    {media&&<figure className="sg-news-image">{media}{credit&&<figcaption>{credit} · Rockstar Games</figcaption>}</figure>}
    <div className="sg-news-opening">
      <div className="sg-heading-index"><Breadcrumb items={crumbs}/>{catalogueReturn&&<DossierReturn/>}</div>
      <h1 data-testid="page-title">{title}</h1>
      {description&&<p data-testid={summaryId} className="sg-news-deck">{description}</p>}
      {meta&&<div className="sg-news-meta">{meta}</div>}
      {children}
    </div>
  </header>;
  if (SIGNAL) return <header className={`sg-heading${media ? ' sg-heading--illustrated' : ''}`} data-testid={testId} data-composition={composition}>
    <div className="sg-heading-index"><Breadcrumb items={crumbs}/>{catalogueReturn&&<DossierReturn/>}<ArrowDownRight size={20} aria-hidden="true"/></div>
    <div className="sg-heading-main"><div className="sg-heading-title">{meta&&<div className="sg-heading-meta">{meta}</div>}<h1 data-testid="page-title">{title}</h1>
      {description&&<p data-testid={summaryId} className="guide-description">{description}</p>}
      {children}
    </div>{media&&<figure className="sg-heading-image">{media}{credit&&<figcaption>{credit} · Rockstar Games</figcaption>}</figure>}</div>
  </header>;
  return (
    <header ref={surfaceRef} className={`guide-heading${media ? ' with-media' : ''}`} data-testid={testId}>
      <div className="guide-heading-inner">
        <div className="guide-heading-copy">
          <Breadcrumb items={crumbs} />
          {catalogueReturn&&<DossierReturn/>}
          {meta && <div className="guide-heading-meta">{meta}</div>}
          <h1 className="rb-title-reveal" data-testid="page-title">{title}</h1>
          {description && <p className="guide-description" data-testid={summaryId}>{description}</p>}
          {children}
        </div>
        {media && <figure className="guide-heading-media rb-dossier-art" data-rb-surface="tilt">{media}{credit && <figcaption>{credit}</figcaption>}</figure>}
      </div>
    </header>
  );
}
