# Implementation Blueprint: GTA Town Architecture with Rockstar Games GTA VI Aesthetic

## 1. Executive Summary & Architecture Strategy
This blueprint designs the complete international English expansion of the Grand Theft Auto VI Leonida Companion, combining:
1. **GTA Town's Information Architecture, Tooling, and Data Hierarchy**:
   - Comprehensive multi-tier sitemap covering Interactive Map (2D/3D), Locations directory, Garage (560 vehicles, 203 weapons, compare tool), Missions/Walkthrough (story, side missions, random encounters), World/Lore (characters, wildlife, radio stations, brands), Editorial News/Guides, 100% Completion Tracklists & Checklists, Personal Workspace (user pins, custom notes, saved routes, favorites), and Creator Kit/API.
   - Verified data methodology with dual-source validation, spoiler toggle safety, zero-login local browser persistence, and second-screen display utility.
2. **Rockstar Games GTA VI Design System (Authentic Fidelity from private references ref1-ref5)**:
   - Deep midnight obsidian and plum base (`#121124`, `#1c1b33`, `#231a31`), vibrant Leonida sunset header ribbons (`linear-gradient(90deg, #c58bd9 0%, #f3a0b8 32%, #f9b49a 60%, #f3a8bf 82%, #b98be0 100%)`) with silhouetted palm fronds.
   - High-contrast editorial display typography using **Barlow Condensed** (700-900 weight, uppercase, `tracking-tight`), modern legible body copy using **Plus Jakarta Sans**, and Miami script accents (**Yellowtail**).
   - Rockstar pill-shaped action buttons (Peach `#ffd8b8`, Pink `#f4a3c4`, Lime `#e2f974`, and subtle aubergine ghost pills).
   - Audio integration: persistent floating Circoloco Records / Vice City radio player with playback controls and track details.
   - Clean, modular 16:9 media cards with white circular play triggers and resolution tags; aubergine tracklist accordion rows with external link indicators (`↗`); dark-mode Newswire editorial layouts with ESRB Mature 17+ content disclosures and verification badges.
   - Complete internationalization in English (`en-US` default), preserving seamless backwards-compatible routing for existing Portuguese paths.

---

## 2. Complete Information Architecture & English Sitemap

```
/
├── /map                                 [Interactive 2D Map Hub: 7,598 locations, 10 layer groups, filters, route planner]
├── /3d                                  [Interactive 3D Map: WebGL/Canvas real-time Leonida terrain & buildings]
├── /locations                           [All Locations Index: 18 categories, 5 counties, search & discovery]
│   └── /locations/:slug                 [Location Detail: coordinates, steps, photos, verified sources]
├── /garage                              [Garage Hub: Vehicles & Weapons Overview]
│   ├── /garage/vehicles                 [560 Vehicles Catalogue: classes, manufacturer, spawn points, stat bars]
│   │   └── /garage/vehicles/:slug       [Vehicle Detail: top speed, acceleration, handling, spawn map pin]
│   ├── /garage/weapons                  [203 Weapons Catalogue: damage, fire rate, accuracy, unlocks]
│   │   └── /garage/weapons/:slug        [Weapon Detail: stats, attachments, weapon wheel slot]
│   ├── /garage/compare                  [Interactive Comparison Tool: side-by-side vehicle/weapon stat matrix]
│   ├── /garage/free-cars                [442 Free Car Spawns & Abandoned Exotics directory]
│   ├── /garage/best-cars                [Class-by-Class Tier Rankings & Best Early Game Picks]
│   └── /garage/best-weapons             [Best Weapons per Category & DPS Matrix]
├── /track                               [100% Completion Master Dashboard (50% Story, 27% Jobs, 20% Activities, 3% Discovery)]
│   ├── /track/missions                  [92 Story Missions by Chapter: objectives, gold medals, spoiler toggle]
│   │   └── /track/missions/:slug        [Mission Walkthrough: step-by-step, checkpoints, rewards]
│   ├── /track/side-missions             [Strangers & Freaks Questlines: triggers, map pins, progress ticks]
│   ├── /track/random-encounters         [Dynamic World Events & Emergent Robberies]
│   ├── /track/challenges                [80 In-game Challenges with requirement trackers]
│   └── /track/trophies                  [55 Trophies & Achievements with roadmap & rarity]
├── /world                               [Leonida World, Wildlife, Radio & Culture Hub]
│   ├── /world/characters                [146 Characters & Voice Actors dossier]
│   ├── /world/wildlife                  [Compendium & 50 Wildlife Species / Hunting Spots]
│   ├── /world/radio                     [20 Music Stations & 14 Podcasts/Talk Shows with tracklists]
│   ├── /world/brands                    [Parody Brands, Billboards & Commercials archive]
│   └── /world/properties                [Safehouses, Garages for Sale & Real Estate]
├── /collectibles                        [Master Collectible Sets: Flamingos, Stunt Jumps, ATMs, Safes]
│   └── /collectibles/:slug              [Collectible Set Detail: checklist, interactive sub-map]
├── /cheats                              [All 61 Cheats: D-pad input combinations for PS5 & Xbox]
├── /guides                              [60 Categorized Editorial Guides: wanted level, finance, gym, settings]
│   └── /guides/:slug                    [Guide Article: Rockstar Newswire layout, verified steps]
├── /news                                [Newswire: Official Updates, Community Reports & Patches]
│   └── /news/:slug                      [Newswire Story: High-impact editorial with ESRB block]
├── /workspace                           [Personal Player Workspace: local browser storage, zero login]
│   ├── /workspace/pins                  [Custom User Map Pins with Notes]
│   ├── /workspace/routes                [Saved Waypoints & Route Planner]
│   └── /workspace/favorites             [Saved Entries & Category Bookmarks]
├── /creators                            [Creator Kit: Official Trailer Footage Clips, Audio SFX, Map Crops, Data API]
├── /editions                            [Editions Comparison: Standard vs Ultimate Edition breakdown]
├── /methodology                         [Dual-Source Verification Policy & Standards]
└── /about                               [About Leonida Companion, Editorial Policies & Disclaimer]
```

---

## 3. Structural Page Templates & Component Blueprints

### A. Hub Pages (Map Hub, Garage Hub, World Hub, Track Hub)
* **Header & Identity**: Compact Rockstar header with gradient 'VI' monogram, breadcrumbs, search trigger (`⌘K`), quick-stat badges, and view toggles.
* **Hero Banner**: Curated artwork overlay with soft gradient scrim (`linear-gradient(to right, #121124 35%, rgba(18,17,36,0.8) 65%, transparent 100%)`), condensed uppercase title, and contextual filter ribbon.
* **Layout Grid**: Swiss-inspired asymmetrical Bento grid (`grid-cols-1 md:grid-cols-8 lg:grid-cols-12 gap-6`). Dominant visual cards (`col-span-8 row-span-2`) paired with tall stat cards (`col-span-4 row-span-2`) and quick-action filler tiles (`col-span-4 row-span-1`).
* **Visual Polish**: Tracing border highlight on active filters, count badges in `JetBrains Mono` (`badge-count`), and crisp 1px borders (`border-white/10`).

### B. Catalogue & Searchable Index Pages (Vehicles, Weapons, Locations, Collectibles)
* **Control Bar**: High-density toolbar featuring instant fuzzy search input, category chip carousel, county/region dropdowns, verification tier filters, and display mode switches (Grid, Table, Compact Map).
* **Card Design (Screenshot 3 & 4 Fidelity)**:
  - Vehicles & Weapons: 16:9 solid navy background (`#1e1b33`), high-res thumbnail with slight hover lift (`-translate-y-1`), category tag in soft pink (`#f4a3c4`), key performance indicators (Top Speed, Handling, DPS) represented by crisp dual-tone stat bars (`#ffd8b8` / `#f5e7a0`).
  - Locations & Collectibles: Coordinate badge, county indicator, checklist tickbox with instant local storage sync, and "Pin on Map" link.
* **Batch Operations**: Quick comparison toggle allowing users to queue items into the persistent compare tray.

### C. Detail Pages (Vehicle Spec, Mission Walkthrough, Location Dossier)
* **Split Layout**: Left 65% rich media & narrative content; right 35% sticky tactical dossier panel (`lg:sticky lg:top-28`).
* **Editorial Content Zone**:
  - Breadcrumb hierarchy (`Newswire | Category | Title`).
  - Giant condensed heading (`text-4xl sm:text-5xl lg:text-6xl` in `Barlow Condensed font-extrabold text-[#f4a3c4]`).
  - Verification badge (`Official Rockstar Asset` vs `Community Sourced 2+ Verified`).
  - Spoiler-protected synopsis sections with reveal trigger buttons.
  - Interactive multi-step procedures (for missions, safe robberies, or collectible retrieval) with individual check states.
* **Tactical Dossier Panel (Screenshot 4 Style)**:
  - Stacked dark aubergine cards (`#281c38`) displaying verified metrics, manufacturer lore, in-game acquisition cost, and spawn coordinates.
  - Interactive mini-map viewport showing precise vector pin in Leonida.
  - Action row: "Add to Waypoints", "Save to Favorites" (Heart button), and "Compare" pill.

### D. Comparison Matrix Page (`/garage/compare`)
* **Layout**: Multi-column responsive comparison dock supporting 2 to 4 vehicles or weapons side-by-side.
* **Data Fields**: Normalized radar and bar visualizations comparing Top Speed, Acceleration, Braking, Traction, Weight, Weapon Damage, Fire Rate, Magazine Size, and Price-to-Performance Ratio.
* **Interactive Controls**: Difference highlighter (toggles on green/red badges indicating superior stats), swap selector, and shareable URL query state (`?compare=banshee,cheetah`).

### E. Personal Workspace & Progress Engine (`/workspace` & `/track`)
* **Local-First Architecture**: Powered by browser `localStorage` and `IndexedDB` with zero registration required.
* **State Management**:
  - `checks`: Map of completed items, collectibles, and story missions.
  - `userPins`: Custom coordinate pins with user-authored notes and custom color tags.
  - `routes`: Sequence of waypoints with simulated distance and driving time calculations.
  - `favorites`: Slugs of bookmarked dossiers across all categories.
* **100% Progress Ring (Screenshot 4 & ProgressPage.jsx Fidelity)**:
  - SVG radial ring with sunset gradient stroke (`#f5e7a0` to `#f4a3c4`), displaying weighted completion percentage: Story (50%), Side Jobs (27%), Activities & Collectibles (20%), and World Discovery (3%).
  - JSON Backup/Restore tool: 1-click import/export of player progression for cross-device manual synchronization.

### F. Editorial Newswire Layout (`/news/:slug` & `/guides/:slug`)
* **Fidelity Match to Screenshot 5**:
  - Full-width hero artwork with cinematic 21:9 crop and subtle grain overlay.
  - Soft pastel pink serif/display title (`text-3xl sm:text-4xl lg:text-5xl font-bold`).
  - ESRB Content Advisory Callout box (`Mature 17+` badge with content descriptors).
  - Editorial typography with soft pink hyperlinked footnotes, pull quotes in `Yellowtail`, and verified citation lists with publication timestamps.
  - "Related Bulletins" 3-column media card grid at the article footer.

---

## 4. Internationalization & Routing Architecture
* **Primary Language**: English (`en-US`) across all UI elements, labels, empty states, and technical tooltips.
* **Bilingual Fallback Map**:
  - Maintain programmatic route aliases so that existing Portuguese links (`/mapa`, `/veiculos-armas`, `/missoes`, `/guias`, `/noticias`, `/progresso`, `/favoritos`) smoothly render without breaking user bookmarks.
  - Global language switcher component in the top header and fullscreen menu (`EN / PT`), setting persistent locale preference while maintaining international English as default.

---

## 5. Rockstar Games GTA VI Aesthetic & Surface Rules
* **Color Palette Hierarchy**:
  - Canvas Base: `#121124` (Deep Midnight Obsidian)
  - Secondary Elevated Surface: `#1c1b33` (Leonida Indigo)
  - Card & Container Surface: `#231a31` / `#281c38` (Dark Plum / Aubergine)
  - Container Hover: `#35254a` with 1px border stroke `rgba(244, 163, 196, 0.28)`
  - Primary Accent Kinetic: `#f4a3c4` (Leonida Flamingo Pink)
  - Secondary Accent Kinetic: `#ffd8b8` (Vice Peach)
  - Tertiary Accent: `#f5e7a0` (Pale Sunset Cream)
  - Highlight Action: `#e2f974` (Neon Lime CTA)
* **Surface Rules**:
  - No generic Bootstrap columns or flat SaaS cards. Use layered glassmorphism with `backdrop-blur-xl`, `bg-[#1c1b33]/80`, and 1px borders `border-white/10`.
  - Headers, dialogs, and drawer panels must never have transparent backgrounds that bleed underlying text.
  - All interactive buttons, cards, and list elements must strictly define `data-testid` attributes following kebab-case semantic naming.
