# React Bits cinematic pass

Upstream: DavidHDev/react-bits @ 5427a690fb5f489113f83cbfbde0f29e7f345e0c. Existing license in frontend/public/licenses/react-bits.txt. This is a deliberately bounded, source-informed adaptation, not installation of every upstream component. Existing motion engine remains Framer Motion. No GSAP, WebGL, icon libraries, canvas or new runtime packages.

## Active effects
- BlurText remains on home scene titles; DecryptedText now animates the short Field index title, 320 ms maximum, real glyph layout and accessible name.
- StaggeredMenu: existing Radix fullscreen menu gets a short stagger of at most 8 rows, without replacing navigation or counts.
- AnimatedList: home index rows enter once, capped at six. AnimatedContent/FadeContent: existing page/reveal transitions retained rather than duplicated. GuideHeading uses a short visible title entrance.
- GlareHover and ReflectiveCard: single restrained reflection on home tiles and lead hub destinations, desktop hover only.
- SpotlightCard/BorderGlow: pointer-position tint on the home progress panel, subdued border for selected home surfaces. One delegated animation-frame update only while the mouse moves.
- TiltedCard: bounded 1.5 degree dossier-art tilt on desktop, no touch effect. Catalogue art has a small hover zoom without changing its aspect ratio.
- DarkVeil/SoftAurora: static tinted lighting on home artwork, no shader runtime.
- CountUp already covered by Magic UI NumberTicker; Carousel already handled by home region controls and shadcn primitives. Preserve both rather than competing implementations.

## Deferred upstream components
SplitText, ScrollReveal, MaskedHeading, TrueFocus, ShinyText, RotatingText, GradualBlur, Magnet, PixelTransition, ScrollExpand, ChromaGrid, AccordionGallery, Masonry, ModelViewer, Grainient, LightRays, ColorBends: not installed or claimed as full components in this change. Their visual effects would compete with the current title, navigation, galleries or mobile performance; ModelViewer also requires actual licensed 3D assets. Retain the current structure and revisit individual surfaces with render evidence.

## Accessibility / performance
Site and OS reduced-motion preferences disable new animation; touch devices receive the ordinary static interface. No permanent animation loops. No new data, routes or screenshots. Existing catalogue dimensions and attribute limits remain unchanged. Production CI and representative Chromium checks required; manual visual review still pending.
