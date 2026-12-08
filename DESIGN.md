# Hub visual system

Read [DESIGN_CONSTITUTION.md](DESIGN_CONSTITUTION.md) first; it is the normative contract.

## Direction
Cinematic but restrained: dark editorial surfaces, concise information, real game imagery. Preserve the existing fullscreen menu, Barlow Condensed display type and Outfit body type. Catalogues are tools, dossiers are reading surfaces; photography should remain dominant on the home hero, not every screen.

## Semantic palette
- Background: #0f1020; deep surface: #0b0d1a; raised/hover: existing plum and violet tokens.
- Priority and selected labels: white #FFFFFF; pearl gray #e2e2e7 remains a legacy palette token. No yellow UI highlights.
- Section headings and reading: #FFFFFF. Inactive navigation: lavender #ccc2f5. Secondary copy: #b7b7c2. Pink #ffbfd0 is for actions, selection and focus. Preserve distinct functional status colors and artwork.
- Central roles in `frontend/src/index.css`; shared components in `guideSystem.css`. Preserve `--muted` inside the original menu.

## Layout and interaction
Use the existing compact spacing scale and 44px touch targets; retain route-specific grids, maps and dossiers. Group editorial cards and panels by their existing fills and spacing, with shared card and feature radii. Avoid decorative strokes, shadows and separators; preserve keyboard focus and functional boundaries in forms and maps. Prefer one purposeful motion moment and respect reduced motion. Use real icon components. Ensure keyboard focus, readable contrast and neutral browser affordances. Do not change data or route behavior for a style-only pass.

## Verification
Run affected source contracts and Chromium smoke tests; use Impeccable for source audit, then inspect representative rendered mobile and desktop states. Source findings are not a substitute for rendered validation.

## Variação de material: Leonida Glass

Um material partilhado no frontend distingue navegação e controlos flutuantes das superfícies de leitura. As listas, fichas, números e fotografias ficam nítidos: usam uma base sólida com reflexo suave, não um filtro em cada cartão. As barras flutuantes recebem transparência sobre uma tinta escura; o raio desce de 10 px para 6 px em toque, e o mapa mantém controlos opacos em mobile. Menu e pesquisa de ecrã inteiro não desfocam toda a página.

A base opaca funciona sem `backdrop-filter`. A preferência por menos transparência, mais contraste ou cores forçadas retira reflexos e desfoque. Não se anima o desfoque, nem se muda o foco, o comportamento da navegação ou a fonte das imagens.

Referências: [materiais e hierarquia da Apple](https://developer.apple.com/design/human-interface-guidelines/materials), [MDN: backdrop-filter](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/backdrop-filter), [MDN: transparência reduzida](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-transparency) e [WCAG 2.2: contraste](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum).


### Cinematic Glass 2.0 (candidate)

The existing palette, type, route geometry and content are preserved. Material tokens live in index.css and are consumed by glassMaterials.css, which is already the last shared stylesheet. G0 uses a solid reading surface; G1 is for controls; G2 is a solid reflective panel or card; G3 is reserved for bounded navigation; G4 for bounded portal menus; G5 for bounded focus dialogs. Blur tokens (0/6/10/14/18/22px) are upper design intents, not a requirement to filter every surface. G1/G2 repeated surfaces remain unfiltered. Fullscreen sheets and tooltips remain solid; mobile reduces optical layers and radius. Preferences and unsupported backdrop filtering retain solid fallbacks. Existing data, route profiles and image sources are unchanged.

Validation: existing source contracts, production build and design_browser.py full matrix, now including 2560px. The design browser samples dynamic dossiers by category/kind rather than visiting every slug. Before/after screenshots, full visual inspection, Lighthouse, real p75 field metrics, screen-reader validation and a final route score have not been obtained in the implementation environment. Do not approve the candidate until mandatory CI passes and visual differences are reviewed.

Technical references: [NN/g](https://www.nngroup.com/articles/glassmorphism/), [Apple materials](https://developer.apple.com/design/human-interface-guidelines/materials), [Liquid Glass](https://developer.apple.com/videos/play/wwdc2025/219/), [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/backdrop-filter), [Web Vitals](https://web.dev/articles/vitals), [animation performance](https://web.dev/articles/animations-guide), [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [shadcn theming](https://ui.shadcn.com/docs/theming).

### Editorial group grid
Hub destination groups and tracker shortcuts use a shared 4/8/12-track grid,
16px/24px gaps and a 1200px content cap. A span represents a component role,
not how many cards fit in every catalogue. Keep catalogue density, atlas, hero
artwork and reading measures specific to their content.

Buttons use shared action sizing and pill geometry within each visual role.
Use Outfit for functional copy and reading and Barlow Condensed for editorial
section titles. Do not frame headings or add decorative rules before, above or
beside their labels; reserve borders for usable controls and data structures.
