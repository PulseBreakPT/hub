# Hub contrast contract

WCAG 2.2: https://www.w3.org/TR/WCAG22/ (1.4.1, 1.4.3, 1.4.6, 1.4.11, 2.4.7).
The shared design roles in index.css are the source of truth. Primary text/titles/values target 7:1; secondary text and placeholders 4.5:1; functional icons, borders and focus indicators 3:1. Large text minimum 3:1 (4.5:1 for AAA). Disabled controls are exempt under WCAG but retain a readable label. Keep decorative separators subtle.

Source review: all 16 frontend CSS stylesheets inspected for literal foreground colors and opacity. Legacy metadata colors and unnecessary opacity were remapped, image caption backplates made opaque, and the light play control uses dark ink. Keep artwork, gradients, status colors and brand palette intact. Interactive selected states use existing indicators/ARIA plus underline in the fullscreen menu.

Validation: verify-hud-palette computes token contrast against dark solid/mixed surfaces with the WCAG relative luminance formula. The existing Chromium job measures actual colors on shared menu labels, search counts/results and dock labels at phone, tablet and desktop widths; it does not guess backgrounds containing images/gradients. Existing dossier browser checks now use the current dock destinations. No new runtime or test packages.

Remaining manual verification: all individual records/routes, image overlays beyond known backplates, gradient and map labels, hover/focus/disabled/selected states for each component, zoom and keyboard flows, Safari/Firefox, assistive technology. Automated token and sampled browser checks cannot establish whole-site WCAG conformance. Do not equate this contract with certification.
