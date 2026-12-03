# HUB — Design Constitution

Mandatory for all design and frontend changes. Existing approved identity takes priority over aesthetic churn. Critical accessibility, broken navigation or functional failures cannot be offset by a score. The source of design values is `frontend/src/index.css` (primitive → semantic → component tokens); machine-readable policy is `design/rules.json`. Use the 4px rhythm, with explicitly documented optical exceptions. Reference direction: GTA Town catalogue clarity and Rockstar Games VI editorial photography, not a clone. WCAG 2.2: https://www.w3.org/TR/WCAG22/; Core Web Vitals: https://web.dev/articles/vitals.

## 01. Contrast

**Objective and rationale:** Use ui-text on ui-bg; never lower opacity of readable text. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** Primary 7:1; normal 4.5:1; large and functional non-text 3:1. AAA large 4.5:1.

**Correct / incorrect:** Use ui-text on ui-bg; never lower opacity of readable text.

**Authorized exceptions:** Logos, decorative marks, inactive controls; unknown imagery needs manual sampling.

**Measurement and validation:** Token ratios; computed rendered contrast; manual gradient/image review.

**Severity:** Critical.

## 02. Typography

**Objective and rationale:** Use type-section and font-display; avoid arbitrary font sizes. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** Body 14–17px, line-height 1.5; metadata 12px minimum preferred; display 700–800.

**Correct / incorrect:** Use type-section and font-display; avoid arbitrary font sizes.

**Authorized exceptions:** Approved monogram, credits, data tables.

**Measurement and validation:** Token contract; rendered text sizing; human hierarchy review.

**Severity:** Error.

## 03. Spacing

**Objective and rationale:** Use space-4; avoid random 19px gaps. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** 4px base; 4/8/12/16/20/24/32px; compact 6px optical exception.

**Correct / incorrect:** Use space-4; avoid random 19px gaps.

**Authorized exceptions:** Optical corrections, safe areas, existing approved chrome.

**Measurement and validation:** CSS literal inventory; layout review.

**Severity:** Warning.

## 04. Visual hierarchy

**Objective and rationale:** Lead with title and useful facts; avoid equally prominent badges. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** One primary heading per route; primary/secondary/metadata tiers.

**Correct / incorrect:** Lead with title and useful facts; avoid equally prominent badges.

**Authorized exceptions:** Editorial campaign artwork.

**Measurement and validation:** Heading hierarchy and human review.

**Severity:** Error.

## 05. Color distribution

**Objective and rationale:** Use ui-accent; avoid rainbow panels. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** Existing palette only for UI; neutral reading; accent reserved for actions.

**Correct / incorrect:** Use ui-accent; avoid rainbow panels.

**Authorized exceptions:** Verified artwork, functional data/map colors.

**Measurement and validation:** Palette token guard; changed color inventory.

**Severity:** Error.

## 06. Information density

**Objective and rationale:** Show top facts; avoid repeated hero cards. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** Compact rows; 5 vehicle / 4 weapon card attributes; no duplicate summaries.

**Correct / incorrect:** Show top facts; avoid repeated hero cards.

**Authorized exceptions:** Detailed dossiers and user-expanded sections.

**Measurement and validation:** Card attribute tests; density review.

**Severity:** Warning.

## 07. Alignment

**Objective and rationale:** Use aligned grid columns; avoid arbitrary negative offsets. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** Shared gutters and baseline; 0–2px optical adjustment preferred.

**Correct / incorrect:** Use aligned grid columns; avoid arbitrary negative offsets.

**Authorized exceptions:** Cinematic artwork and anchored map marks.

**Measurement and validation:** Overflow and screenshot review.

**Severity:** Warning.

## 08. Grid

**Objective and rationale:** Responsive grid, no fixed minimum wider than viewport. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** 320–1920px responsive; minmax(0,1fr); guide width 1360px.

**Correct / incorrect:** Responsive grid, no fixed minimum wider than viewport.

**Authorized exceptions:** Scrollable maps/tables with local containment.

**Measurement and validation:** Nine viewport checks.

**Severity:** Error.

## 09. Iconography

**Objective and rationale:** Accessible icon button; no mixed decorative styles. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** Lucide; 16–24px usual, stroke 1.75–2.25; 3:1 functional.

**Correct / incorrect:** Accessible icon button; no mixed decorative styles.

**Authorized exceptions:** Brand logos and verified map symbols.

**Measurement and validation:** Icon name audit; human review.

**Severity:** Warning.

## 10. Border & radius

**Objective and rationale:** Use radius-panel; avoid gratuitous pill cards. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** 1px dividers; 5px controls, 8px panels, 16px sheets; circular icon controls.

**Correct / incorrect:** Use radius-panel; avoid gratuitous pill cards.

**Authorized exceptions:** Approved legacy chrome and circular avatars.

**Measurement and validation:** Token and changed CSS inventory.

**Severity:** Warning.

## 11. Elevation

**Objective and rationale:** Use layer tokens; avoid arbitrary z-index wars. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** Dock 40; header 50; menu 60/61; search 79/80; no redundant shadows.

**Correct / incorrect:** Use layer tokens; avoid arbitrary z-index wars.

**Authorized exceptions:** External overlays, Radix portals with documented ordering.

**Measurement and validation:** Layer order; overlay interaction tests.

**Severity:** Error.

## 12. Motion

**Objective and rationale:** Transform/opacity; no forced smooth scroll under reduced motion. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** 100/180/260/360ms; finite effects; reduced motion respected.

**Correct / incorrect:** Transform/opacity; no forced smooth scroll under reduced motion.

**Authorized exceptions:** User-controlled media and essential feedback.

**Measurement and validation:** Motion token and preference tests.

**Severity:** Error.

## 13. Interaction

**Objective and rationale:** Use native button, aria-pressed and text/icon; no color-only status. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** Immediate feedback; visible 2px focus; persistent selected marker.

**Correct / incorrect:** Use native button, aria-pressed and text/icon; no color-only status.

**Authorized exceptions:** Native browser controls.

**Measurement and validation:** Keyboard, focus, selected and disabled checks.

**Severity:** Error.

## 14. Navigation

**Objective and rationale:** Use canonical links and existing menu/search. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** Five player shortcuts; single shared header/dock; no redundant horizontal ribbon.

**Correct / incorrect:** Use canonical links and existing menu/search.

**Authorized exceptions:** Contextual dossier jumps.

**Measurement and validation:** Route inventory, browser menu/search smoke.

**Severity:** Critical.

## 15. Responsive

**Objective and rationale:** Reflow content; don't hide overflow to mask defects. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** 320,360,390,430,768,1024,1280,1440,1920 CSS px; no page overflow >2px.

**Correct / incorrect:** Reflow content; don't hide overflow to mask defects.

**Authorized exceptions:** Contained map/table scroll.

**Measurement and validation:** Viewport geometry and screenshots.

**Severity:** Critical.

## 16. Touch target

**Objective and rationale:** Full target hit area; not just icon. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** 44x44 preferred; WCAG AA 24x24 or documented exception/spacing.

**Correct / incorrect:** Full target hit area; not just icon.

**Authorized exceptions:** Inline links, equivalent control, essential map markers.

**Measurement and validation:** Rendered target-size findings; human spacing exceptions.

**Severity:** Error.

## 17. Component consistency

**Objective and rationale:** Use Button or existing component; avoid duplicate design system. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** Shared primitive/semantic/component tokens; approved chrome preserved.

**Correct / incorrect:** Use Button or existing component; avoid duplicate design system.

**Authorized exceptions:** Route-specific specialized catalogue layouts.

**Measurement and validation:** Token references and shared component checks.

**Severity:** Error.

## 18. Image composition

**Objective and rationale:** Set aspect ratio or dimensions; no stretching. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** Preserve verified images; object-fit cover/contain per intent; reserve aspect ratio.

**Correct / incorrect:** Set aspect ratio or dimensions; no stretching.

**Authorized exceptions:** Map tiles and original artwork ratios.

**Measurement and validation:** Image dimension review; CLS and screenshots.

**Severity:** Warning.

## 19. Cognitive load

**Objective and rationale:** Group by task and disclose more on demand. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** Prioritize essential choices; label groups; don't add redundant navigation.

**Correct / incorrect:** Group by task and disclose more on demand.

**Authorized exceptions:** Advanced tools requiring additional options.

**Measurement and validation:** Human task review; search/menu smoke.

**Severity:** Warning.

## 20. Visual noise

**Objective and rationale:** Prefer flat rows; avoid nested decorative cards. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** One purposeful accent per interaction; restrained backgrounds and effects.

**Correct / incorrect:** Prefer flat rows; avoid nested decorative cards.

**Authorized exceptions:** Cinematic media hero.

**Measurement and validation:** Human screenshot review.

**Severity:** Warning.

## 21. Content priority

**Objective and rationale:** Keep top attributes first; no unverified numbers. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** Lead with purpose, important values and acquisition facts when sourced.

**Correct / incorrect:** Keep top attributes first; no unverified numbers.

**Authorized exceptions:** Spoiler gates and source-dependent missing data.

**Measurement and validation:** Card contracts; human content review.

**Severity:** Warning.

## 22. Progressive disclosure

**Objective and rationale:** Use disclosure with aria-expanded; no wall of repeated values. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** 5 vehicle and 4 weapon attributes; details accessible on demand.

**Correct / incorrect:** Use disclosure with aria-expanded; no wall of repeated values.

**Authorized exceptions:** Full individual dossier.

**Measurement and validation:** Card tests; keyboard disclosure.

**Severity:** Error.

## 23. Feedback

**Objective and rationale:** Use role=status/alert as appropriate; clear text. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** Accessible loading, empty, error, success; no layout collapse.

**Correct / incorrect:** Use role=status/alert as appropriate; clear text.

**Authorized exceptions:** Decorative skeletons hidden from AT.

**Measurement and validation:** Rendered status/error checks; human review.

**Severity:** Error.

## 24. Performance

**Objective and rationale:** Lazy images and route chunks; no new runtime library for rules. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** Field p75 LCP ≤2500ms, INP ≤200ms, CLS ≤0.1; target 60fps where possible.

**Correct / incorrect:** Lazy images and route chunks; no new runtime library for rules.

**Authorized exceptions:** Media playback initiated by user.

**Measurement and validation:** Lab CLS/LCP samples; field data required for final score.

**Severity:** Critical.

## 25. Accessibility

**Objective and rationale:** Semantic button/link; alt text appropriate to purpose. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** WCAG 2.2 AA; keyboard, names, focus, semantics; no color-only information.

**Correct / incorrect:** Semantic button/link; alt text appropriate to purpose.

**Authorized exceptions:** Decorative images alt empty.

**Measurement and validation:** Rendered names/contrast/focus plus manual AT audit.

**Severity:** Critical.

## 26. Design regression

**Objective and rationale:** Store screenshots and explicit review baseline; no invented scores. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** Compare same route/viewport/build; fail confirmed critical defects.

**Correct / incorrect:** Store screenshots and explicit review baseline; no invented scores.

**Authorized exceptions:** Intentional reviewed visual updates.

**Measurement and validation:** CI gate, screenshots, evidence JSON.

**Severity:** Critical.

## 27. Optical balance

**Objective and rationale:** Align text baselines; preserve image focal point. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** Use visual alignment, not blind mathematical symmetry.

**Correct / incorrect:** Align text baselines; preserve image focal point.

**Authorized exceptions:** Intentional editorial asymmetry.

**Measurement and validation:** Human visual review.

**Severity:** Warning.

## 28. Reading flow

**Objective and rationale:** Separate metadata from reading copy. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** Readable prose ~45–75 characters; 1.5 line-height; logical headings.

**Correct / incorrect:** Separate metadata from reading copy.

**Authorized exceptions:** Tables, short labels and wide media.

**Measurement and validation:** CSS reading roles and manual scan.

**Severity:** Warning.

## 29. Brand consistency

**Objective and rationale:** Preserve approved menu/search/dock; avoid app-like generic pills. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** Original palette, Barlow Condensed, Outfit, real GTA VI art.

**Correct / incorrect:** Preserve approved menu/search/dock; avoid app-like generic pills.

**Authorized exceptions:** Functional map/status colors.

**Measurement and validation:** Palette and chrome contracts; visual review.

**Severity:** Error.

## 30. Layout stability

**Objective and rationale:** Keep fixed header/dock clearance; avoid async layout jumps. This protects predictable, readable and coherent gameplay reference use.

**Recommended values / limits:** CLS ≤0.1 field p75; reserve media space; stable shell.

**Correct / incorrect:** Keep fixed header/dock clearance; avoid async layout jumps.

**Authorized exceptions:** User-initiated expanding sections.

**Measurement and validation:** Lab layout shifts; field telemetry required.

**Severity:** Critical.

## Scoring and release gate

- Legibility and contrast: 15 points.
- Usability and navigation: 15 points.
- Visual consistency: 15 points.
- Responsiveness: 10 points.
- Visual hierarchy: 10 points.
- Organization and density: 10 points.
- Performance: 10 points.
- Accessibility: 10 points.
- Motion and interaction: 5 points.

F 0–39; D 40–49; C 50–59; B 60–69; A 70–79; S 80–89; SS 90–96; SSS 97–100. Unknown evidence is not a pass and is not scored as a measured failure. Report earned points, evaluated weight, unknown weight and possible interval. Do not assign a tier until all weighted criteria are evaluated and critical defects resolved. A confirmed critical defect blocks the release regardless of score. Automated evidence is scoped to the tested routes/states; human visual, field performance and assistive technology review remain mandatory for conformance claims. An intentional visual diff needs review; never auto-accept screenshot baselines.

## Evidence implementation

`python scripts/design_score.py` verifies the score contract. The browser matrix records per-route partial points and uncertainty bounds. A screenshot comparison can be enabled by providing `DESIGN_BASELINE_DIR` with approved PNGs of the same routes and viewport sizes. Hash differences require visual review and retain before/after images; they do not prove a defect. No automatic baseline acceptance.

## CI execution levels

Fast: documentation/no runtime changes or source-only contracts; production asset changes still build. Standard: scoped changes run production build, affected source contracts and representative mobile/desktop smoke. Full Audit: global foundations/shared dependencies, unknown executable changes, manual dispatch or weekly schedule run the complete nine-width route matrix. The scheduled audit does not deploy. A failed applicable check remains a failed workflow; no severity downgrades or waivers. Scoped runs do not certify untested routes.
