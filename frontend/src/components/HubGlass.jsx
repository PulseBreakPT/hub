import { createContext, lazy, Suspense, useContext, useSyncExternalStore } from 'react';

// Original bilalgursen renderer, pinned and loaded separately from the app shell.
const OriginalLayer = lazy(() => import('../vendor/liquid-glass/glass-layer'));
const GlassContext = createContext(true);
const preference = '(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)';
const supportsGlass = () => typeof window !== 'undefined' && !!window.WebGL2RenderingContext && !!window.IntersectionObserver && !!window.ResizeObserver && !window.matchMedia(preference).matches;
function subscribe(callback) {
  const media = window.matchMedia(preference);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}
export function HubGlassProvider({ motion, children }) {
  const supported = useSyncExternalStore(subscribe, supportsGlass, () => false);
  return <GlassContext.Provider value={supported && motion !== 'off'}>{children}</GlassContext.Provider>;
}
// Shared, bounded optical surfaces. Dense catalogue cards and text inputs use
// the CSS material instead, keeping their image/text crisp and avoiding DOM snapshots.
const chromeOptics = { bendMode: 'bezel', bendDepth: .35, refraction: .9, dispersion: .12, rimShine: .42, shadow: .6, saturation: 1.15, cursorLight: false, borderAlpha: .24 };
const panelOptics = { bendMode: 'radial', bendDepth: .6, bendCurve: 12, refraction: .42, dispersion: 0, rim: .65, shadow: .35, saturation: 1.1, cursorLight: false, borderAlpha: .14 };
const smallOptics = { light: .7, shadow: .35, dispersion: 0, cursorLight: false };
export function HubGlass({ kind = 'control', disabled = false }) {
  const enabled = useContext(GlassContext);
  if (!enabled || disabled) return null;
  const chrome = kind === 'chrome', panel = kind === 'panel', small = kind === 'small';
  return <Suspense fallback={null}><OriginalLayer
    material={kind === 'tinted' || small ? 'tinted' : 'clear'}
    tint={chrome ? .88 : panel ? .96 : .9}
    blur={chrome ? 6 : panel ? 3 : 1}
    optics={chrome ? chromeOptics : panel ? panelOptics : small ? smallOptics : undefined}
    swell={!chrome && !panel && !small}
    pull={false}
  /></Suspense>;
}
