# Hub visual system

## Direction
Cinematic but restrained: dark editorial surfaces, concise information, real game imagery. Preserve the existing fullscreen menu, Barlow Condensed display type and Outfit body type. Catalogues are tools, dossiers are reading surfaces; photography should remain dominant on the home hero, not every screen.

## Semantic palette
- Background: #0f1020; deep surface: #0b0d1a; raised/hover: existing plum and violet tokens.
- Priority and selected labels: pearl gray #e2e2e7 (legacy CSS token `--cream`). No yellow UI highlights.
- Section headings: lavender #ccc2f5. Reading: #f7f7fa. Secondary copy: #b7b7c2. Pink #ffbfd0 is for actions, selection and focus. Preserve distinct functional status colors and artwork.
- Central roles in `frontend/src/index.css`; shared components in `guideSystem.css`. Preserve `--muted` inside the original menu.

## Layout and interaction
Use the existing compact spacing scale and 44px touch targets; retain route-specific grids, maps and dossiers. Use subtle full borders/dividers, no decorative side bars or redundant glow. Prefer one purposeful motion moment and respect reduced motion. Use real icon components. Ensure keyboard focus, readable contrast and neutral browser affordances. Do not change data or route behavior for a style-only pass.

## Verification
Run affected source contracts and Chromium smoke tests; use Impeccable for source audit, then inspect representative rendered mobile and desktop states. Source findings are not a substitute for rendered validation.
