import { useSurfaceMotion } from './premium/surfaceMotion';
import { Breadcrumb } from './kit';
import DossierReturn from './DossierReturn';

// The same reading order works with a regional still, an exact portrait, or no artwork.
export default function GuideHeading({ crumbs, title, description, media, credit, meta, children, testId, catalogueReturn=false, summaryId = 'page-description' }) {
  const surfaceRef = useSurfaceMotion();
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
