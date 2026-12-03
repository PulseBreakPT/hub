# Validation status

This change adds a 30-rule registry, constitution, agent guidance, centralized shared chrome/motion tokens, source inventory, nine-width route matrix and artifact evidence. Existing CI logs show a vehicle dossier timed out before the prior browser check completed; missing legacy icon imports are corrected and browser diagnostics improved. Exact cause of that timeout remains unconfirmed. This change does not declare WCAG conformance or SSS status. All routes, screenshots, lab metrics, and field metrics require actual execution. Baseline screenshots from the previous failed job are unavailable; compare new screenshots against an explicitly approved baseline before declaring visual parity.

## Runtime regression diagnosis

The first PR #44 browser run captured `u.A is not a constructor`. Source inspection found that SearchOverlay imported Lucide's `Map` under the same name as the native JavaScript constructor, then invoked `new Map()` while mounted globally. The icon now uses `MapIcon`, with a targeted source regression assertion. A passing browser run is still required to establish that this fixes the observed route failure.
