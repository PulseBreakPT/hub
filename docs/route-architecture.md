# Route architecture

The presentation contract in routeProfiles.mjs classifies all declared destinations. The homepage, navbar, font family, palette and existing persistence schema are unchanged. Existing record IDs and original dossier links are preserved; only exact duplicate page destinations redirect. The sidebar lists primary destinations; secondary pages remain in the sitemap or parent hub.

Catalogue pages use visual grids, textual lists, editorial grids, timelines or checklists, with 48-card incremental rendering. Data is deduplicated by slug, not by guessing that differently named entities match. Specialized tools remain functional. Missing news classifications, outfit-level records, encounter records and free vehicle acquisition evidence yield transparent empty states, not invented content. Existing illustrated map remains illustrative.

Validation: postbuild verify-sidebar.mjs checks route contracts and link destinations. Full browser and live catalogue audit remains required before deployment; this is a structural implementation, not a verification of every entity or image.
