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

### Measured reference: colour, type and spacing

Public GTA VI home and media CSS, re-evaluated in Chromium at 390 and 1440 px.
The official colour bundle defines midnight #0C0D1B, lavender #CCC2F5,
light lavender #E5DDFF, pink #FFB2C6 (hover #FC97B1), peach #FFD4A8,
green #E6FFA3, cream #FFF9CB, blue-violet #252644 and raised #38365D.
Motion-dependent gradients and theme variants are not a single palette.

Measurements below are mobile / desktop, rounded to 0.1 CSS px:
- Header inset: 23.4 / 36; header action text: 13.65 / 12.6.
- Launch label: 23.4 / 19.8; subtitle: 15.6 / 14.4.
- Trailer title: 31.2 / 57.6; feature title: 31.2 / 46.8.
- Media section title: 23.4 / 28.8; media card text: 17.55 / 16.2.
- Section title/count gap: 7.8 / 10.8; feature copy inset: 23.4 / 46.8.
- Media card radius: 11.7 / 12.6. Controls in the Hub keep at least 44 px
  targets where the reference is shorter, and tab labels fit down to 320 px.

Own English copy, licensed Hub fonts and controls are retained. The official
site is a style reference, not a dependency for these CSS rules.

### Sitewide coverage

The reference tokens also style the existing map controls, comparator and
personal tools, progress and checklists, cheat rows, radio controls, forms,
default cards, overlays and empty results. Their interaction models and
content layouts are deliberately retained: the map still acts like a map,
and cheats and story-mission lists do not gain individual item links.

### Catalogue → dossier → map
Generic dossiers now import the preview flag explicitly; missing it sent properties, locations and news to the error boundary. Mapped dossiers expose the existing attributed pin preview in the introduction. The shortcut is only available in the test design and only when the existing source resolver identifies a valid map target. The map sheet uses the exact native pin (never the illustrative Hub atlas), retains the external fallback and does not change catalogue history or data.
The heading treats a tiled projection separately from cover art: square tiles stay aligned, with attribution below the uncropped preview.

### Search → dossier → results
The observed friction was that catalogue links already preserved a return context, but neither search surface did. Preview search links now reuse the existing dossier return control. The full results page restores the original query, scope, category, focused record and its position in the viewport. A direct hit from the fullscreen overlay returns to the matching full results page without adding an artificial history entry; it focuses the selected row when visible, or the result summary otherwise. Direct URL visits and normal catalogue navigation keep their existing behavior.
Bright vehicle dossiers use the existing light-surface tokens for secondary controls so the return, compare and share actions stay readable in their introduction.

### Interior composition pass

[Only in Leonida](https://www.rockstargames.com/VI/only-in-leonida) informs the
portrait and panoramic spreads; the [official GTA VI landing page](https://www.rockstargames.com/VI)
informs the change of scale between a feature and its supporting catalogue.
These are layout adaptations, not measurements of the campaign templates.

The preview distinguishes a portrait-led character story, bright automotive
spread, panoramic location story, map-backed record, and compact record
without a subject photograph. An unavailable subject image does not fill the
hero with an unrelated still. Where an exact point exists, its existing
map link and attribution remain. Catalogue sections retain the editorially
assigned list/grid and record-opening behavior. Search, filters, comparisons
and checklists use a shared control treatment, not new workflows.

### Approved release build

The Pages build now uses this design by default. A deliberate legacy rollback
build can set `REACT_APP_SIGNAL_REVIEW=false`; run the existing shell/dossier
checks with `HUB_EXPECTED_DESIGN=classic` for that rollback only. The default
smokes and evidence run exercise the new shell and keep WebGL assertions for
the legacy material. CI workflow triggers and gates are unchanged.

### Hub root palette

`signalOwnerPalette.css` owns the colour roles at `:root` and is loaded by the Signal theme from the app shell. Its aliases feed both route-level components and portals; do not make route-specific copies. The legacy opt-out does not load this stylesheet.

- Canvas `#0C0D1B`; navigation bars `#111222`; sidebars `#18182D`.
- Cards `#1F1F38`; dropdowns `#252644`; modals `#2F2E52`; hover `#38365D`.
- Headings `#FFF1DC`; primary reading `#FFFFFF`; secondary text `#CCCCCC`.
- Primary actions and active icons `#FEC497`; selection `#E9639B`.
- No decorative strokes or tinted shadows. Keyboard focus, functional form boundaries and source imagery retain their own purpose.
