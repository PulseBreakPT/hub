# Hub shadcn/ui component inventory

All 66 requested names are present as existing shadcn JSX primitives or Hub-compatible local compositions. New adapters are based on the upstream Radix registry patterns (4057453399be6b9737a1645da46a78acc415c93a); they are deliberately scoped to React 19, Tailwind 3 and installed dependencies, not full verbatim ports of the latest Tailwind 4 or @shadcn/react packages. No dependency or lockfile change.

## Active changes
Shared progress, skeleton, button group and empty states in kit; alert and loading spinner in directory; Input in searches and money planner; AlertDialog for destructive confirmations; Field and FieldError in workspace; Table in compare; Textarea in backup; Separator in money planner; Kbd/InputGroup in cheats; Item in home index. Existing shared navigation, catalogue filters, dialogs and other active primitives remain in place.

## Available, not forced into the current UX
Attachment, Bubble, Message, Message Scroller (simple scroll area, no streaming/anchor API), Marker, Trace, Questionnaire, Code Block, Chart, Data Table, Date Picker, Direction, Combobox, Sidebar, Native Select, Typography and existing unused primitives are reusable; no chat, AI, OTP, extra navigation or fictitious features were introduced. Data Table is a basic table composition, not TanStack sorting/pagination; Chart is a basic Recharts wrapper; Date Picker uses the existing Calendar and Popover. The local adapters do not promise full upstream API parity. Further UI adoption must be justified by a real flow.

## Validation
Existing postbuild contracts now verify availability of all requested modules. CI build and Chromium checks remain required. No manual rendering was completed in this change.
