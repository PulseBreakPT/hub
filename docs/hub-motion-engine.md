# Hub Motion Engine
This pass builds on the existing Framer Motion 11 and CSS/React Bits-inspired effects. No dependencies or lockfile changes.
- Persistent navigation: spring dock indicator and press feedback.
- Route/content entrances: finite, partially opaque, no intentional black frame.
- Fullscreen menu/search: short entry/exit and bounded stagger.
- Catalogue: first six card entrances; bounded FLIP for visible retained cards when filters reorder them.
- Dossier: artwork focus, metric reveal, and best-effort matching artwork transition (same image URL, loaded in under 900 ms, visible and supported). Fallback is normal CSS.
- Desktop-only art zoom; existing parallax, glare, tilt, cipher and counter retained.
- Motion preference and OS reduced motion respected by new effects; visibility pause and cleanup for WAAPI.
- Native scrolling retained. No Lenis, GSAP or WebGL added because current functionality does not justify another runtime. No continuous animation loop. No universal shared-element guarantee.
## Verification checklist
Build and existing postbuild checks; mobile Chrome/Safari and desktop keyboard navigation; filter reorder and rapid search; direct dossier link and lazy-load fallback; menu focus restore; Motion off and reduced-motion; compare screenshots, frame timings and memory on real devices. These manual/browser checks must be performed before asserting performance or visual parity.
