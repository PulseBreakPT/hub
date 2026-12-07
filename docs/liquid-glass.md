# Liquid Glass on the Hub
The reference is [Apple’s iOS 26 material guidance](https://developer.apple.com/design/human-interface-guidelines/materials) and [WWDC25: Meet Liquid Glass](https://developer.apple.com/videos/play/wwdc2025/219/). This is a web adaptation, not Apple's native rendering API.

- The header, scroll bubble and navigation dock share a tinted lens. It composites the page backdrop under neutral edge highlights and has a solid fallback.
- The active dock target uses the existing shared spring. Its active state remains visible when animations are disabled.
- Catalogues, dossiers, forms and tables use solid reading surfaces. Full-screen search and menus, dialogs and sheets do not stack backdrop filters. The artwork and palette stay as they are.
- Reduced transparency, increased contrast and forced colors remove the decorative blur; reduced motion uses the existing Hub alternative. Navigation, hit targets, safe areas and saved data are unchanged.
