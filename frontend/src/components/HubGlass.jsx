import { createContext, lazy, Suspense, useContext, useSyncExternalStore } from 'react';

// Original bilalgursen renderer, pinned and loaded separately from the app shell.
// The public build keeps the published CSS materials. An explicit local build opt-in
// is required to load either the experimental stylesheet or its renderer.
export const LIQUID_PREVIEW_ENABLED = process.env.REACT_APP_LIQUID_GLASS_PREVIEW === 'true';
const OriginalLayer = LIQUID_PREVIEW_ENABLED ? lazy(async () => {
  const [layer] = await Promise.all([
    import('../vendor/liquid-glass/glass-layer'),
    import('../liquidGlassUI.css'),
  ]);
  return layer;
}) : null;
const GlassContext = createContext(false);
const preference = '(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)';
const supportsGlass = () => LIQUID_PREVIEW_ENABLED && typeof window !== 'undefined' && !!window.WebGL2RenderingContext && !!window.IntersectionObserver && !!window.ResizeObserver && !window.matchMedia(preference).matches;
function subscribe(callback) {
  if (!LIQUID_PREVIEW_ENABLED) return () => {};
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
// Match the material hierarchy: stronger lens at the perimeter, restrained
// distortion through the centre, stable dark backing for readable labels.
const chromeOptics = {
  bendMode: 'bezel', bendDepth: .46, refraction: 1.3, dispersion: .14,
  rimShine: .68, frostMix: .82, frostEdge: .72, shadow: .62,
  saturation: 1.2, reflection: 1.15, cursorLight: false, borderAlpha: .32,
};
const panelOptics = {
  bendMode: 'radial', bendDepth: .6, bendCurve: 12, refraction: .48,
  dispersion: 0, rim: .8, reflection: 1.1, shadow: .42,
  saturation: 1.1, cursorLight: false, borderAlpha: .20,
};
const smallOptics = { light: .78, shadow: .35, dispersion: 0, cursorLight: false };
const controlOptics = {
  bendMode: 'bezel', bendDepth: .34, refraction: .85, dispersion: .05,
  rimShine: .45, shadow: .32, saturation: 1.1, cursorLight: false, borderAlpha: .22,
};
export function HubGlass({ kind = 'control', disabled = false }) {
  const enabled = useContext(GlassContext);
  if (!OriginalLayer || !enabled || disabled) return null;
  const chrome = kind === 'chrome', panel = kind === 'panel', small = kind === 'small';
  return <Suspense fallback={null}><OriginalLayer
    material={kind === 'tinted' || small ? 'tinted' : 'clear'}
    tint={chrome ? .88 : panel ? .96 : .9}
    blur={chrome ? 7 : panel ? 4 : 1}
    optics={chrome ? chromeOptics : panel ? panelOptics : small ? smallOptics : controlOptics}
    swell={!chrome && !panel && !small}
    pull={false}
  /></Suspense>;
}
