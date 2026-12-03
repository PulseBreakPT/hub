# Unified inner page system

Remove the repeated horizontal section ribbon everywhere, including the standalone Media ribbon. Keep global navbar, sidebar, content tabs, map toggles, catalogue filters and local dossier anchors. Secondary destinations previously reachable through the ribbon are available through the existing sidebar; chapter pages remain linked by Missions and the sitemap. No routes or records are removed.

Shared PageHeading now uses contextual breadcrumbs and a consistent title hierarchy. All non-home routes use a common max width, gutter, spacing, surface and corner system; hubs retain an image, catalogues retain grid/list modes and documented attributes, workspaces retain their specialized controls. Mobile remains two-column for catalogue and radio grids. Dossier sections, tables, media, dashboards and forms share the same alignment. The homepage and navigation chrome remain outside the scope of the new CSS.

Postbuild checks prevent reintroducing the removed ribbon and verify route access. Browser visual validation still required; CSS changes are not a claim of pixel-perfect screenshots.
