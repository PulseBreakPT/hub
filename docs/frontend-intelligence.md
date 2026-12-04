# Hub frontend intelligence

The browser runs the behavior. This does not add a CI workflow, dependency, analytics tool, separate theme or AI engine. Data, source attribution and user collections stay in their existing layers.

| Area | Shared implementation | Validation / limit |
| --- | --- | --- |
| Visual | Semantic tokens in `frontend/src/index.css` and inherited rules in `designRules.css`. The current palette and approved chrome remain. | Source validator and rendered review; gradients, photographs and legacy custom colors still require manual contrast sampling. |
| Layout | Fluid containers, safe overflow wrapping, content-length-aware card rules, stable media and loading slots. | Check narrow widths, landscape and desktop without making tables or the map non-scrollable. |
| Navigation | One route history policy; stable scroll on query updates; position and loaded batch restored on Back; hash navigation; velocity-aware chrome with a dead band. | Saved presentation states are bounded and apply within the current session. Shareable filters remain in their URLs. |
| Interaction | Shared keyboard and touch affordances; one exclusive site menu/search state; Radix retains focus trapping and sheet behavior. | Test Escape, keyboard search, the menu-to-search handoff and focus return. Do not intercept active form gestures. |
| Motion | Existing site motion preference and OS reduced-motion preference; movement adjusts to displacement and excludes off-screen cards. | Native CSS/WAAPI only. No scroll hijacking, continuous animation loop or added spring dependency. |
| Rendering | Catalogue batching, deferred filtering, stale route-data guard, bounded request deduplication, navigation-intent warming, lazy map code and explicit image priority. | Warm only with keyboard/mouse intent on suitable connections. Large lists keep browser and screen-reader access to rendered results; no absolute-position virtual scrolling. |
| Components | Preserve shared cards, sheets and image fallbacks; match loading shapes to route families; keep route failures inside the page frame. | A missing image or record cannot require a page redesign. |
| Content | Preserve catalogue attribute priority (5 vehicle / 4 weapon), story spoiler gates and progressive disclosure. | No catalogue rewrites, invented data or dropped fields. |
| Responsive | Phone-first rules; local container adaptation; shared keyboard viewport sizing and safe areas for sheets/dock. | Browser checks are lab evidence, not proof for every physical device. |
| Governance | Existing design constitution and source checks, plus `node frontend/scripts/verify-frontend-policy.mjs` for the shared logic. | For visual comparisons, inspect actual captures; this is not a WCAG or field Web Vitals certification. |

Static files for the canonical catalogue and legitimate alias URLs are emitted by the existing frontend post-build script. This fixes Pages routes that previously drew content from the generic 404 handler even though the address was valid. Truly unknown URLs still use the project's normal 404 fallback.
