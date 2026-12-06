# Cinematic Spatial Glass 3.0 — component coverage

The global stylesheet is loaded after the existing G0–G5 materials. Existing shadcn/Radix primitives keep their behavior, state, keyboard interaction and API. Repeated cards use static reflections, not separate backdrop filters. Full-screen surfaces remain readable and mobile/reduced-transparency modes retain solid fallbacks.

| # | Requested component | Implementation / surface |
|---|---|---|
| 1 | Glass Navbar | Existing unified header |
| 2 | Glass Sidebar | Existing sidebar data-slot and full-screen navigation |
| 3 | Floating Dock | Existing mobile dock and menu bubble |
| 4 | Glass Breadcrumb | Breadcrumb primitive and guide crumbs |
| 5 | Glass Tabs | Existing tabs primitive and active tab state |
| 6 | Glass Pagination | Pagination primitive |
| 7 | Command Palette | cmdk root and existing search overlay |
| 8 | Glass Mega Menu | NavigationMenu viewport and full-screen menu |
| 9 | Context Menu | Radix context menu contents |
| 10 | Glass Stepper | Reusable GlassStepper and existing ordered chapter markers |
| 11 | Glass Button | Existing Button variants |
| 12 | Glass Icon Button | Existing icon button size, header controls and reusable adapter |
| 13 | Glass Input | Existing Input and input groups |
| 14 | Glass Search | Existing search form |
| 15 | Glass Select | Select trigger and existing SiteSelect |
| 16 | Glass Combobox | Combobox trigger and cmdk popover |
| 17 | Glass Checkbox | Radix Checkbox |
| 18 | Glass Radio | RadioGroupItem |
| 19 | Liquid Glass Switch | Radix Switch and existing menu toggle |
| 20 | Glass Slider | Radix Slider and thumb |
| 21 | Glass Card | Card and catalogue cards |
| 22 | Cinematic Hero | Existing film hero |
| 23 | Glass Feature Card | Reusable adapter; editorial and destination cards |
| 24 | Glass Stat Card | Reusable adapter; vehicle stats, saved records, progress tracks |
| 25 | Glass Profile Card | Reusable adapter; existing menu profile |
| 26 | Glass Media Card | Reusable adapter; media gallery |
| 27 | Glass List | Reusable list and existing list materials |
| 28 | Glass Data Table | Table wrapper used by DataTable |
| 29 | Glass Accordion | Radix items and editorial details |
| 30 | Glass Badges | Badge and existing content labels |
| 31 | Glass Dialog | Existing Dialog |
| 32 | Glass Alert Dialog | AlertDialog content |
| 33 | Glass Bottom Drawer | Vaul drawer content |
| 34 | Glass Side Sheet | Existing Sheet |
| 35 | Glass Popover | Existing Popover |
| 36 | Glass Tooltip | Existing Tooltip |
| 37 | Glass Dropdown | Existing DropdownMenu and SelectContent |
| 38 | Glass Toast | Radix Toast and existing Sonner |
| 39 | Glass Hover Card | HoverCard content |
| 40 | Glass Lightbox | Existing media lightbox and reusable accessible adapter |
| 41 | Glass Progress Bar | Radix Progress |
| 42 | Glass Circular Progress | Existing personal progress ring and reusable SVG adapter |
| 43 | Glass Skeleton | Skeleton primitive |
| 44 | Glass Spinner | Existing spinner data-slot |
| 45 | Glass Empty State | Existing Empty and directory empty states |
| 46 | Glass Alert | Alert and existing warning/error surfaces |
| 47 | Glass Charts | Existing responsive chart container |
| 48 | Glass Date Picker | DatePicker trigger and Calendar |
| 49 | Glass Filter Chips | Catalogue filters and reusable chip |
| 50 | Glass Timeline | Existing chapter journal and reusable timeline |

Components that do not have a meaningful existing use case are available as styled primitives/adapters; they are not artificially inserted into catalogue routes. This is a material system update, not a change to catalogue data, route navigation or layout preferences.

## Verification

Run the standard production build and existing repository CI. The added CSS verification checks that the global bundle contains the new component hooks. Visual regression testing across desktop, mobile, keyboard navigation and reduced-transparency settings remains a separate QA task.
