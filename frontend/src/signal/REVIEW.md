# HUB / Leonida Companion
Local visual review only. The dedicated preview's entry switch is `REACT_APP_SIGNAL_REVIEW=true`.
Do not deploy or merge during visual review.

Run the existing catalogue export (`python scripts/export_catalogue.py`), install the normal
frontend dependencies, then run `REACT_APP_SIGNAL_REVIEW=true` when starting the app. For the Pages
simulation, set `REACT_APP_STATIC_CATALOGUE=true PUBLIC_URL=/hub`, build, run
`node scripts/prepare-guide.cjs` with the same static flag, and serve the output locally at `/hub/`.
No new workflow, dependency or automated approval check is required.

## Composition and scope
- New navigation, typographic drawer, footer, scene-switching collage and data-backed bulletin. The colour and hero composition refer to the official GTA VI site and supplied screenshots; the collage uses already credited Hub imagery and its own branding.
- Title system for every route using PageHeading/GuideHeading, with a split title/image plate for portraits and dossiers.
- Vehicles use a filter bank on desktop and a plate-led catalogue with horizontal compositions on mobile.
- Character profiles use a portrait plate and an editorial reading column with its own index.
- Location atlas comes before the detail controls on mobile; map projection, markers and user data are unchanged.
- Text-only mission, cheat, trophy and checklist entries retain their original action rules. Their ledger skin is distinct from portrait and vehicle records.
- Preserve the canonical route manifest, existing data and links, view selection, forms and business rules. Some specialized tools retain their existing inner markup and interaction logic; the draft is a visual review candidate, not an assertion that every inner component was rewritten or that WCAG compliance has been certified.
- Space Grotesk is distributed under SIL OFL; see the included license. Photography is the same attributed material already used by the Hub.

### Media and editorial pass

The owner-provided Media and Newswire captures anchor this pass. The public
[Rockstar media page](https://www.rockstargames.com/VI/media) confirms a
poster-first layout with a route-aware media navigation and video shelves.
The Hub uses its own English headings, map index, article copy and routes;
published clip titles are retained only as factual source metadata. No
Rockstar scripts or stylesheets are bundled. All changes remain behind the
review flag. The cover and press imagery retain explicit source credit.

### Shared controls

The public GTA VI HTML and bundles confirm a dialog-aware two-bar menu trigger,
pill-shaped accent buttons and a reverse-contrast active media tab. The
preview applies those visual traits to original Hub components. Search,
catalogue filters and editorial fields have no equivalent in the inspected
GTA VI pages, so their appearance is an adaptation of the same design
tokens rather than a claim of an exact match. Navigation, queries and
form behaviour remain local to the Hub.
