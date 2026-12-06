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
Use the existing compact spacing scale and 44px touch targets; retain route-specific grids, maps and dossiers. Use subtle full borders/dividers, no decorative side bars or redundant glow. Prefer one purposeful motion moment and respect reduced motion. Use real icon components. Ensure keyboard focus, readable contrast and neutral browser affordances. Do not change data or route behavior for a style-only pass.

## Verification
Run affected source contracts and Chromium smoke tests; use Impeccable for source audit, then inspect representative rendered mobile and desktop states. Source findings are not a substitute for rendered validation.

## Variação de material: Leonida Glass

Um material partilhado no frontend distingue navegação e controlos flutuantes das superfícies de leitura. As listas, fichas, números e fotografias ficam nítidos: usam uma base sólida com reflexo suave, não um filtro em cada cartão. As barras flutuantes recebem transparência sobre uma tinta escura; o raio desce de 10 px para 6 px em toque, e o mapa mantém controlos opacos em mobile. Menu e pesquisa de ecrã inteiro não desfocam toda a página.

A base opaca funciona sem `backdrop-filter`. A preferência por menos transparência, mais contraste ou cores forçadas retira reflexos e desfoque. Não se anima o desfoque, nem se muda o foco, o comportamento da navegação ou a fonte das imagens.

Referências: [materiais e hierarquia da Apple](https://developer.apple.com/design/human-interface-guidelines/materials), [MDN: backdrop-filter](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/backdrop-filter), [MDN: transparência reduzida](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-transparency) e [WCAG 2.2: contraste](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum).
