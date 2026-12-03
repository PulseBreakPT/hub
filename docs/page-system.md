# Page layout regression fix

The horizontal section ribbons remain removed, as requested. The global pageSystem.css override introduced by PR #14 is removed: it overrode the individual heading, map, catalogue, grid, dossier, dashboard and form styles. The original shared PageHeading and pre-PR #14 stylesheet cascade are restored. The prior navigation removal, expanded sidebar access, radio catalogue, documented card attributes, homepage and saved data remain intact.

Verification: App.js and routeArchitecture.css match their pre-PR #14 versions; App.css and vi.css match except for the intentionally deleted ribbon rules. Route and source checks remain part of the production build. Live browser visual confirmation is separate from this structural comparison.
