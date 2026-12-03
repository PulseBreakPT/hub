# Premium UI components

The Hub uses source-based components, not whole library runtime bundles. The existing React 19, Tailwind 3, Framer Motion and Radix stack remains authoritative. Registries are configured in frontend/components.json for optional future imports; shadcn is already installed in the source tree. No new runtime dependency.

| Upstream | Pinned source | Active use |
| --- | --- | --- |
| React Bits | DavidHDev/react-bits@5427a690fb5f489113f83cbfbde0f29e7f345e0c, BlurText | Home scene heading: bounded word reveal using existing motion preference |
| Magic UI | magicuidesign/magicui@2ef6969696aa8ddea19dbaf9a77536285e318694, Number Ticker | Home, progress and personal dashboard metrics; real values retained |
| shadcn/ui | Existing local Button and Textarea | Shared counters, accessible form controls, existing menus/dialogs |
| Spectrum UI | arihantcodes/spectrum-ui@acdc998c64829f8ae037be48e3c273ccc8d71f60, AutosizeTextarea | Note/build/outfit editing with bounded expansion |

Adapted source, not unmodified registry downloads. License notices ship under public/licenses. React Bits is MIT + Commons Clause; use within Hub as an application, not as a component redistribution product. Magic UI MIT; Spectrum UI Apache-2.0. Do not copy entire libraries, repeat effects across every card, add duplicate animation engines, or overwrite Hub palette. The new adapters respect site/OS reduced motion, use actual data, and avoid permanent animation loops. Further additions require checking upstream licenses and compatibility.
