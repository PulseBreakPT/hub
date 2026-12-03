<div align="center">

# LEONIDA COMPANION
### THE UNOFFICIAL GTA VI FIELD GUIDE

*Explore Leonida. Build your collection. Make every discovery count.*

[![Explore the companion](https://img.shields.io/badge/EXPLORE_LEONIDA-OPEN_WEBSITE-FFB6A3?style=for-the-badge&logo=github&logoColor=101321)](https://pulsebreakpt.github.io/hub/)

[![CI & GitHub Pages](https://github.com/PulseBreakPT/hub/actions/workflows/pages.yml/badge.svg)](https://github.com/PulseBreakPT/hub/actions/workflows/pages.yml)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-API-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-Hosting-222222?logo=githubpages)](https://pages.github.com/)

[Live website](https://pulsebreakpt.github.io/hub/) · [Features](#field-guide) · [Run locally](#development) · [Report an issue](https://github.com/PulseBreakPT/hub/issues/new)

</div>

---

## Welcome to Leonida

Leonida Companion brings GTA VI research, exploration and personal planning together in a cinematic, mobile-friendly fan site. Browse source-attributed dossiers, discover places, compare your favourite vehicles, and keep your own progress organized without an account.

**Website:** [https://pulsebreakpt.github.io/hub/](https://pulsebreakpt.github.io/hub/)

## Field guide

| Explore | Plan | Track |
| :--- | :--- | :--- |
| Characters and regions | Vehicle comparisons | Personal progress |
| Vehicles and weapons | Loadouts and outfits | Favourites and checklists |
| Properties and gangs | Tier lists and notes | Discovery counters |
| Wildlife and collectibles | Interactive region grid and pins | Local JSON backup and restore |
| Story, news and [cheat codes](https://pulsebreakpt.github.io/hub/cheats/) | Search and spoiler controls | Browser-local preferences |

Explore the world through detailed dossiers and editorial collections. The region atlas keeps approximate points on a local coordinate grid; the GTA VI image behind it is decorative, not navigable game terrain. Personal progress is stored in your browser and does not connect to your console or synchronize automatically.

Editorial imagery is a manually selected set of spoiler-light stills from the [official GTA VI screenshot gallery](https://www.rockstargames.com/VI/media/screenshots). The site serves resized stills for reliable, fast browsing, links to Rockstar’s source and credits the game imagery. No generated covers, downloadable third-party image pack, or fabricated portraits are included.

## Technology

| Layer | Implementation |
| :--- | :--- |
| Interface | React 19, React Router, Tailwind CSS, Framer Motion, Radix UI |
| Full-stack API | Python, FastAPI, Motor and MongoDB |
| Static deployment | Catalogue snapshot generated from the same Python source, GitHub Pages |
| Personal data | Browser localStorage with manual backup and restore |
| Automation | GitHub Actions, frontend production build, catalogue validation, API integration tests |

## Architecture

```text
hub/
├── frontend/        React application, UI, catalogue and personal workspace
├── backend/         FastAPI service, content sources and API tests
├── scripts/         Static catalogue export
├── .github/
│   └── workflows/   CI and GitHub Pages publishing
└── README.md
```

The Python catalogue is the source of truth. The static Pages build exports a read-only snapshot at build time, preserving public filtering, search and dossier lookups without requiring a live MongoDB instance. Full-stack development continues to use the FastAPI service.

## Development

Prerequisites: Node.js 22, Yarn Classic, Python 3.12, and MongoDB for full-stack mode.

```bash
git clone https://github.com/PulseBreakPT/hub.git
cd hub
```

### Static frontend

```bash
python scripts/export_catalogue.py
cd frontend
corepack enable
yarn install
REACT_APP_STATIC_CATALOGUE=true yarn start
```

Open [http://localhost:3000](http://localhost:3000). No database is required for this mode.

### Full-stack development

Start MongoDB, then in one terminal:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
MONGO_URL=mongodb://127.0.0.1:27017 DB_NAME=leonida python -m uvicorn server:app --reload
```

In another terminal:

```bash
cd frontend
yarn install
REACT_APP_BACKEND_URL=http://localhost:8000 yarn start
```

For API integration tests, with the backend running and seeded:

```bash
cd backend
REACT_APP_BACKEND_URL=http://localhost:8000 python -m pytest tests/test_companion_api.py -q
```

The dependency manifest currently has no committed Yarn lockfile; installations are not fully reproducible until one is added.

## Continuous integration & deployment

[View workflow runs](https://github.com/PulseBreakPT/hub/actions) · [Pages settings](https://github.com/PulseBreakPT/hub/settings/pages)

Pull requests and pushes to `main` validate the public catalogue, compile the production frontend and run the FastAPI regression suite against an isolated MongoDB service. Successful main-branch runs publish the static site to GitHub Pages. Manual runs are also supported.

For first-time setup, select **GitHub Actions** as the source in **Settings → Pages**. The workflow does not require production database credentials. Build warnings from the existing CRA application are reported but not treated as compilation errors.

## Editorial standards

- Official-source entries refer to publisher or platform material.
- Community-source entries are attributed to third-party reporting.
- Editorial records describe companion tools and original guides.
- Retired entries are excluded from public listings; no completeness or independent verification of every gameplay claim is implied.

Primary references: [Rockstar Games](https://www.rockstargames.com/VI), [PlayStation](https://www.playstation.com/en-us/games/grand-theft-auto-vi/). Community references include [GTA Town](https://gtatown.com/) and [GTABase](https://www.gtabase.com/).

## Vehicle catalogue

Vehicle identities and ratings use the [GTA Town vehicle data export](https://gtatown.com/creators/data/vehicles) (Data: GTA Town). Individual records link to their original source. Licensed [GTA Town stat cards](https://gtatown.com/creators/graphics/pack-vehicle-stat-cards) are credited under CC BY 4.0. GTABase is a complementary reference, not a bulk import. Vehicle photos are separate from stat cards. Public GTA Town photo URLs are referenced by exact model identifier, without copying image files; rights remain with their respective owners. Locally hosted photos require permission documented in the manifest (`backend/data/vehicle_photos.json`). Add an exact GTA Town source slug, a photo path (local `frontend/public/vehicle-photos/<slug>.<ext>` or approved HTTPS URL), source URL, credit, licence and permission reference. Missing photos use a labelled neutral placeholder, never a generic vehicle photo. The interface renders source-reported ratings as native HTML bars. Unavailable statistics and locations remain undocumented. The checked-in connector snapshot remains available if upstream downloads fail.

## Contribute

Use [Issues](https://github.com/PulseBreakPT/hub/issues) for bugs, content corrections and suggestions. Include the affected page, source URL where relevant, and steps to reproduce. Keep original content attribution and distinguish confirmed information from speculation.

## Disclaimer

Leonida Companion is an independent fan project. It is not affiliated with or endorsed by Rockstar Games or Take-Two Interactive. Grand Theft Auto and related trademarks belong to their respective owners. Third-party media and information remain subject to their respective rights. No repository-wide licence is asserted here.

---

<div align="center">

**LEONIDA COMPANION** · Built for the curious.

[Enter Leonida](https://pulsebreakpt.github.io/hub/) · [GitHub](https://github.com/PulseBreakPT/hub)

</div>

### Character catalogue

Character facts are linked to individual GTA Town records. The build discovers character identities, structured facts, mission and relationship links, and exact public portrait references; no full source biographies are mirrored. Spoiler-sensitive newly discovered characters are hidden by the existing spoiler controls. Missing portraits stay labelled as unavailable. The catalogue uses a single readable data attribution per collection and dossier, instead of duplicating external links on every card. Character relationships, mission appearances and locations link internally when an exact record is available; otherwise they remain plain text.

Character photo fallback references are maintained in `backend/data/character_photo_references.json`. They are matched by exact source slug or explicitly recorded name variants. Only source-labelled game imagery is used; external URLs can fail or change, so the interface tries alternate documented images before the neutral placeholder. Source links are consolidated in the dossier attribution area.
