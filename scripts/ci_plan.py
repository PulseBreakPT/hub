"""Conservative changed-path CI planner. Unknown executable changes run all checks."""
import os
from pathlib import Path
import subprocess
import sys
import unittest

CHECKS = ("stills", "sidebar", "pages", "compact", "vehicles", "cinema", "hud")
FLAGS = ("frontend", "backend", "catalogue", "vehicle_browser", "weapon_browser", "palette_browser", "full_matrix", "full", *CHECKS)
def plan(paths, full=False):
    flags = dict.fromkeys(FLAGS, False)
    def enable(*names):
        for name in names:
            flags[name] = True
    def everything():
        enable(*FLAGS)
    if full:
        everything()
    for path in paths:
        if path in ("DESIGN_CONSTITUTION.md", "AGENTS.md", "design/rules.json", "scripts/design_browser.py", "scripts/design_score.py", "frontend/scripts/design-rule-validator.mjs", "frontend/scripts/design-route-inventory.mjs"):
            enable("frontend", "palette_browser", "hud", "full_matrix")
            continue
        if path.endswith(".md") or path.startswith("docs/") or path in ("LICENSE", ".gitignore", ".gitattributes"):
            continue
        if path.startswith("backend/"):
            enable("backend")
            if not (path.startswith("backend/tests/") or path in ("backend/pytest.ini", "backend/requirements.txt", "backend/server.py")):
                enable("frontend", "catalogue", "vehicle_browser", "weapon_browser", "palette_browser")
            continue
        if path.startswith("scripts/"):
            if path == "scripts/test_dossier_browser.py":
                enable("frontend", "vehicle_browser", "weapon_browser", "palette_browser")
            elif path in ("scripts/export_catalogue.py", "scripts/sync_vehicle_data.py", "scripts/sync_vehicle_photos.py", "scripts/sync_characters.py", "scripts/test_character_import.py"):
                enable("frontend", "catalogue", "vehicle_browser", "weapon_browser", "palette_browser")
            else:
                everything()
            continue
        if path.startswith(".github/"):
            everything()
            continue
        if not path.startswith("frontend/"):
            everything()
            continue
        enable("frontend")
        if path.startswith("frontend/scripts/verify-"):
            name = {"official-stills":"stills","sidebar":"sidebar","page-system":"pages","compact-layout":"compact","vehicle-filters":"vehicles","cinema-css":"cinema","hud-palette":"hud"}.get(path.rsplit("/",1)[1].split(".")[0].removeprefix("verify-"))
            if name:
                enable(name)
            else:
                everything()
            continue
        if path.startswith("frontend/public/"):
            if "gta-vi-stills/" in path:
                enable("stills")
            else:
                enable("palette_browser")
            continue
        if not path.startswith("frontend/src/"):
            enable(*CHECKS, "vehicle_browser", "weapon_browser", "palette_browser", "full_matrix")
            continue
        name = path.rsplit("/",1)[1].lower()
        # Shared foundations, unknown shared dependencies and runtime shell changes require full coverage.
        if path in {"frontend/src/index.css", "frontend/src/index.js", "frontend/src/App.js", "frontend/src/App.css", "frontend/src/vi.css", "frontend/src/guideSystem.css", "frontend/src/designRules.css", "frontend/src/visualContrast.css", "frontend/src/routeArchitecture.css", "frontend/src/hubMotion.css", "frontend/src/cinemaMotion.css", "frontend/tailwind.config.js"} or path.startswith("frontend/src/components/ui/") or path.startswith("frontend/src/components/premium/") or path.startswith("frontend/src/lib/") and name not in ("searchrank.mjs", "recentsearches.js", "recentvisits.js"):
            enable(*CHECKS, "vehicle_browser", "weapon_browser", "palette_browser", "full_matrix")
            continue
        if path.startswith("frontend/src/pages/") and name.endswith(".css"):
            if "vehicle" in name:
                enable("vehicles", "vehicle_browser")
            elif "weapon" in name:
                enable("weapon_browser")
            else:
                enable("palette_browser")
            continue
        if name.endswith(".css"):
            if "fullscreenmenu" in name:
                enable("sidebar", "palette_browser")
            elif "fullscreensearch" in name:
                enable("pages", "palette_browser")
            elif name == "unifiednavigation.css":
                enable("hud", "palette_browser", "full_matrix")
            else:
                enable("compact", "cinema", "hud", "vehicle_browser", "weapon_browser", "palette_browser", "full_matrix")
            continue
        # Navigation overlays are mounted globally: smoke their actual interactions without a whole-site matrix.
        if name in ("searchoverlay.jsx", "chrome.jsx", "searchrank.mjs", "recentsearches.js", "recentvisits.js"):
            enable("pages", "sidebar", "hud", "palette_browser")
            continue
        # React logic and shared imports can change multiple routes.
        if path.startswith("frontend/src/pages/") and name in ("vehicledossier.jsx", "vehiclecatalogue.jsx"):
            enable("vehicles", "vehicle_browser")
        elif path.startswith("frontend/src/pages/") and name == "weapondossier.jsx":
            enable("weapon_browser")
        elif path.startswith("frontend/src/pages/"):
            enable("pages", "palette_browser")
        else:
            enable(*CHECKS, "vehicle_browser", "weapon_browser", "palette_browser", "full_matrix")
    return flags

class Tests(unittest.TestCase):
    def test_levels(self):
        for path in ["frontend/src/components/SearchOverlay.jsx", "frontend/src/components/fullscreenSearch.css", "frontend/src/pages/vehicleDossier.css"]:
            result = plan([path])
            self.assertTrue(result["frontend"])
            self.assertFalse(result["full_matrix"] or result["backend"], path)
        for path in ["frontend/src/index.css", "frontend/src/lib/api.js", "frontend/src/components/ui/button.jsx", "frontend/src/components/unifiedNavigation.css", "design/rules.json"]:
            self.assertTrue(plan([path])["full_matrix"], path)
        self.assertTrue(plan([], True)["full_matrix"])
    def test_docs(self):
        self.assertFalse(any(plan(["README.md"]).values()))
    def test_css(self):
        p = plan(["frontend/src/pages/vehicleDossier.css"])
        self.assertTrue(p["vehicle_browser"])
        self.assertFalse(p["backend"] or p["catalogue"] or p["weapon_browser"])
    def test_shared(self):
        p = plan(["frontend/src/hudPalette.css"])
        self.assertTrue(p["hud"] and p["weapon_browser"] and p["palette_browser"])
        self.assertFalse(p["backend"] or p["catalogue"])
    def test_data(self):
        p = plan(["backend/data/gtatown_vehicles.json"])
        self.assertTrue(p["catalogue"] and p["backend"] and p["frontend"])
    def test_backend(self):
        p = plan(["backend/server.py"])
        self.assertTrue(p["backend"])
        self.assertFalse(p["frontend"])
    def test_unknown(self):
        self.assertTrue(all(plan(["new-tool.sh"]).values()))
    def test_workflow_build_dependency(self):
        workflow = (Path(__file__).resolve().parents[1] / ".github/workflows/pages.yml").read_text()
        source = workflow.index("name: Run affected source contracts")
        build = workflow.index("name: Production build for Pages")
        compiled = workflow.index("run: node scripts/verify-cinema-css.cjs")
        smoke = workflow.index("name: Smoke-test affected routes in Chromium")
        self.assertLess(source, build)
        self.assertLess(build, compiled)
        self.assertLess(compiled, smoke)
        self.assertEqual(workflow.count("node scripts/verify-cinema-css.cjs"), 1)
        self.assertIn("if: needs.changes.outputs.cinema == 'true'", workflow[build:compiled])
    def test_manual(self):
        self.assertTrue(all(plan([], True).values()))

if __name__ == "__main__":
    if "--test" in sys.argv:
        unittest.main(argv=[sys.argv[0]])
    else:
        full = os.environ.get("FULL_CI") == "true"
        try:
            # GitHub supplies the exact before/head pair; PR uses merge-base.
            base, head = os.environ["BASE_SHA"], os.environ["HEAD_SHA"]
            if not base or not head or set(base) == {"0"}:
                raise ValueError("No previous commit")
            if os.environ.get("EVENT_NAME") == "pull_request":
                base = subprocess.check_output(["git", "merge-base", base, head], text=True).strip()
            raw = subprocess.check_output(["git", "diff", "--name-only", "--no-renames", "-z", base, head])
            paths = [os.fsdecode(p) for p in raw.split(b"\0") if p]
        except (ValueError, KeyError, subprocess.CalledProcessError):
            full, paths = True, []
        flags = plan(paths, full)
        with open(os.environ["GITHUB_OUTPUT"], "a") as out:
            for name, value in flags.items():
                print(f"{name}={str(value).lower()}", file=out)
        level = "Full Audit" if flags["full_matrix"] else "Standard" if any(flags[k] for k in ("vehicle_browser","weapon_browser","palette_browser","backend")) else "Fast"
        with open(os.environ["GITHUB_OUTPUT"], "a") as out:
            print(f"level={level}", file=out)
        print("CI level:", level)
        print("Changed paths:", paths)
        print("Selected checks:", [key for key, value in flags.items() if value])
