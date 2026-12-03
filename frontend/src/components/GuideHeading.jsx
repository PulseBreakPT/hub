import { Breadcrumb } from './kit';

// The same reading order works with a regional still, an exact portrait, or no artwork.
export default function GuideHeading({ crumbs, title, description, media, credit, meta, children, testId, summaryId = 'page-description' }) {
  return (
    <header className={`guide-heading${media ? ' with-media' : ''}`} data-testid={testId}>
      <div className="guide-heading-inner">
        <div className="guide-heading-copy">
          <Breadcrumb items={crumbs} />
          {meta && <div className="guide-heading-meta">{meta}</div>}
          <h1 data-testid="page-title">{title}</h1>
          {description && <p className="guide-description" data-testid={summaryId}>{description}</p>}
          {children}
        </div>
        {media && <figure className="guide-heading-media">{media}{credit && <figcaption>{credit}</figcaption>}</figure>}
      </div>
    </header>
  );
}
