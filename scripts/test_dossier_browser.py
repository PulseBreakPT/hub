"""Production-browser regression tests for vehicle and weapon dossiers."""
import functools
import http.server
import json
import pathlib
import tempfile
import threading
import os

from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parents[1]
build = root / "frontend" / "build"
catalogue = json.loads((build / "catalogue.json").read_text())["entries"]
records = [e for e in catalogue if e.get("published") and not e.get("retired") and not e.get("spoiler")]
vehicles = [e for e in records if e.get("kind") == "vehicles"]
weapons = [e for e in records if e.get("kind") == "weapons"]
assert vehicles and weapons
TEST_VEHICLES = os.environ.get("TEST_VEHICLES", "true") == "true"
TEST_WEAPONS = os.environ.get("TEST_WEAPONS", "true") == "true"
TEST_PALETTE = os.environ.get("TEST_PALETTE", "true") == "true"
prefix = "/" + os.environ.get("GITHUB_REPOSITORY", "PulseBreakPT/hub").split("/")[-1]

class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path.startswith(prefix + "/") and not pathlib.Path(self.translate_path(path)).exists():
            if "." not in path.rsplit("/", 1)[-1]:
                self.path = prefix + "/index.html"
        return super().do_GET()

with tempfile.TemporaryDirectory() as directory:
    pathlib.Path(directory, prefix.lstrip("/")).symlink_to(build, target_is_directory=True)
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=directory))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}" + prefix
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        for width, height in [(393, 852), (1280, 900)]:
            context = browser.new_context(viewport={"width": width, "height": height}, is_mobile=width<500, has_touch=width<500)
            # External images are not required to render the dossier.
            context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(base) else route.abort())
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            example = next((e for e in weapons if e["slug"] == "kolt-and-associates-556"), weapons[0])
            sample = []
            if TEST_VEHICLES:
                sample += [vehicles[0], next((e for e in vehicles if not e.get("vehicle_photo")), vehicles[-1])]
            if TEST_WEAPONS:
                sample += [example, next((e for e in weapons if not e.get("weapon_photo")), weapons[-1])]
            for entry in {e["slug"]:e for e in sample}.values():
                page.goto(base + entry["path"], wait_until="domcontentloaded")
                page.get_by_test_id("entry-page-" + entry["slug"]).wait_for(state="visible", timeout=20000)
                assert page.get_by_test_id("page-title").is_visible()
                assert page.get_by_test_id("header-context").inner_text() == "Garage"
                assert page.get_by_test_id("tab-garage").get_attribute("class") == "active"
                assert page.get_by_test_id("header-spoilers").is_visible()
                assert page.get_by_test_id("header-profile").is_visible()
                assert page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--indigo').trim()") == "#0f1020"
                assert page.get_by_test_id("entry-summary").is_visible()
                assert not page.get_by_test_id("dossier-fallback").count(), entry["slug"]
                section = "vehicle-specifications" if entry["kind"] == "vehicles" else "weapon-stats"
                page.get_by_test_id(section).wait_for(state="visible")
                assert not errors, (entry["slug"], errors)
                assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 2"), entry["slug"]
                page.get_by_test_id("fav-btn-" + entry["slug"]).click()
                assert page.get_by_test_id("fav-btn-" + entry["slug"]).get_attribute("aria-pressed") == "true"
                page.get_by_test_id("fav-btn-" + entry["slug"]).click()
                if entry["kind"] == "weapons":
                    page.locator(".wd-garage-switch summary").click()
                    assert page.locator(".wd-garage-switch[open]").count()
                    page.locator(".wd-garage-switch summary").click()
                page.screenshot(path=str(root / f"dossier-{width}-{entry['slug']}.png"))
                print(f"PASS {width}px {entry['path']}")
            for path, label in ([("/", "Home"), ("/explore", "Explore"), ("/gangs", "Story"), ("/progress", "Progress"), ("/radio", "Story"), ("/search", "You"), ("/style", "Style"), ("/guides", "Guides")] if TEST_PALETTE else []):
                page.goto(base + path, wait_until="domcontentloaded")
                page.get_by_test_id("header-context").wait_for(state="visible", timeout=20000)
                assert page.get_by_test_id("header-context").inner_text() == label, path
                assert page.get_by_test_id("site-header").get_attribute("class") == "site-header unified-header"
                assert page.get_by_test_id("mobile-tab-bar").locator("a").all_inner_texts() == ["Map", "Progress", "Style", "Garage", "Guides"]
                assert page.get_by_test_id("header-spoilers").is_visible()
                assert page.get_by_test_id("header-profile").is_visible()
                if path == "/":
                    page.get_by_test_id("home-hero").wait_for(state="visible", timeout=20000)
                    menu = page.get_by_test_id("home-main-menu")
                    assert menu.locator("a[data-testid^='home-menu-']").count() == 7
                    assert page.locator("a[data-testid^='home-jump-']").count() == 4
                    for obsolete in ["home-regions","home-vehicles","home-characters","home-trophies","home-synopsis"]:
                        assert page.get_by_test_id(obsolete).count() == 0
                else:
                    page.get_by_test_id("directory-heading").wait_for(state="visible", timeout=20000)
                assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 2"), path
                assert not errors, (path, errors)
                page.screenshot(path=str(root / f"dossier-palette-{width}-{(path.strip('/') or 'home')}.png"))
            context.close()
        browser.close()
    server.shutdown()
