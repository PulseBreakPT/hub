"""Verify the selected build mode. The production check requires the published
CSS material, while an explicit preview must render the optical effect. This job never deploys."""
import functools
import http.server
import json
import os
import pathlib
import tempfile
import threading
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "design-evidence" / "liquid-glass-live"
OUT.mkdir(parents=True, exist_ok=True)
BUILD = ROOT / "frontend" / "build"
PREFIX = "/" + os.environ.get("GITHUB_REPOSITORY", "PulseBreakPT/hub").split("/")[-1]

class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path.startswith(PREFIX + "/") and (not pathlib.Path(self.translate_path(path)).exists() or pathlib.Path(self.translate_path(path)).is_dir()) and "." not in path.rsplit("/", 1)[-1]:
            self.path = PREFIX + "/index.html"
        return super().do_GET()

preview_expected = os.environ.get("REACT_APP_LIQUID_GLASS_PREVIEW") == "true"
results = []
with tempfile.TemporaryDirectory() as tmp:
    pathlib.Path(tmp, PREFIX.lstrip("/")).symlink_to(BUILD, target_is_directory=True)
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=tmp))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}" + PREFIX
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
            for width, height in ((390, 844), (1440, 900)):
                context = browser.new_context(viewport={"width": width, "height": height}, device_scale_factor=1, has_touch=width < 768, reduced_motion="no-preference")
                page = context.new_page()
                errors = []
                page.on("pageerror", lambda e: errors.append(str(e)))
                for path in ("/", "/vehicles", "/weapons"):
                    errors.clear()
                    name = path.strip("/") or "home"
                    row = {"path": path, "width": width}
                    try:
                        page.goto(url + path, wait_until="domcontentloaded", timeout=25000)
                        page.locator("[data-testid=hub-page-frame]").wait_for(timeout=15000)
                        page.locator("[data-testid=home-hero], [data-testid=directory-heading]").first.wait_for(timeout=15000)
                        page.evaluate("document.fonts.ready")
                        expected_mode = "enabled" if preview_expected else "disabled"
                        assert page.locator(".page-bg").get_attribute("data-liquid-preview") == expected_mode
                        if preview_expected:
                            page.wait_for_function("""() => ['.site-header.unified-header', '.mobile-dock.unified-dock > div'].every(s => {
                                const e = document.querySelector(s);
                                return e?.hasAttribute('data-glass-ready') && [...e.querySelectorAll(':scope > canvas')].some(c => c.width > 0 && c.height > 0);
                            })""", timeout=20000)
                        else:
                            # Production must retain the existing readable material
                            # without either mounting optics or loading preview CSS.
                            page.wait_for_function("""() => {
                                const dock = document.querySelector('.unified-dock > div');
                                const header = document.querySelector('.site-header.unified-header');
                                return dock && header && !document.querySelector('[data-glass-ready]')
                                  && !document.querySelector('[data-hub-liquid] > canvas')
                                  && !getComputedStyle(document.documentElement).getPropertyValue('--liquid-body').trim()
                                  && getComputedStyle(dock).backdropFilter.includes('blur(');
                            }""", timeout=10000)
                        row["ready"] = True
                    except Exception as exc:
                        row["ready"] = False
                        row["error"] = str(exc)
                    finally:
                        page.screenshot(path=str(OUT / f"{name}-{width}.png"))
                        row["pageErrors"] = errors[:]
                        results.append(row)
                        (OUT / "renderer-evidence.json").write_text(json.dumps(results, indent=2))
                # Ensure accessibility preferences restore the CSS fallback.
                page.emulate_media(reduced_motion="reduce")
                page.wait_for_function("""() => !document.querySelector('.site-header[data-glass-ready], .mobile-dock > div[data-glass-ready]')""", timeout=10000)
                context.close()
            browser.close()
    finally:
        server.shutdown()
print(json.dumps(results, indent=2))
if not all(row["ready"] and not row["pageErrors"] for row in results):
    raise SystemExit("Glass material did not match the selected release mode; inspect browser evidence.")
