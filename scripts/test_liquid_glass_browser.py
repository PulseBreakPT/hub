"""Capture the built shell at two sizes. For a legacy rollback build, retain the
WebGL optical renderer checks; for the new default, check the solid material,
art surfaces, and finite motion. This evidence job never deploys."""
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
EXPECTED_SIGNAL = os.environ.get("HUB_EXPECTED_DESIGN", "signal") == "signal"
PREFIX = "/" + os.environ.get("GITHUB_REPOSITORY", "PulseBreakPT/hub").split("/")[-1]

class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path.startswith(PREFIX + "/") and (not pathlib.Path(self.translate_path(path)).exists() or pathlib.Path(self.translate_path(path)).is_dir()) and "." not in path.rsplit("/", 1)[-1]:
            self.path = PREFIX + "/index.html"
        return super().do_GET()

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
                        if EXPECTED_SIGNAL:
                            page.locator("[data-testid=signal-home], [data-testid=directory-heading]").first.wait_for(timeout=15000)
                            page.evaluate("document.fonts.ready")
                            page.wait_for_function("""() => {
                                const el=document.querySelector('[data-signal-review] .sg-header');
                                const style=el&&getComputedStyle(el);
                                return style?.backgroundColor==='rgb(12, 13, 27)' && style.backdropFilter==='none'
                                  && !el.querySelector('canvas') && document.documentElement.scrollWidth<=innerWidth+2;
                            }""", timeout=10000)
                            assert page.get_by_test_id("search-open-btn").is_visible()
                            row["material"] = "solid Rockstar-inspired shell"
                        else:
                            page.locator("[data-testid=home-hero], [data-testid=directory-heading]").first.wait_for(timeout=15000)
                            page.evaluate("document.fonts.ready")
                            page.wait_for_function("""() => ['.site-header.unified-header', '.mobile-dock.unified-dock > div'].every(s => {
                                const e = document.querySelector(s);
                                return e?.hasAttribute('data-glass-ready') && [...e.querySelectorAll(':scope > canvas')].some(c => c.width > 0 && c.height > 0);
                            })""", timeout=20000)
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
                if EXPECTED_SIGNAL:
                    page.wait_for_function("""() => [...document.querySelectorAll('.sg-control')]
                      .filter(e=>e.getClientRects().length).every(e=>getComputedStyle(e).transitionDuration.split(',').every(t=>parseFloat(t)===0))""")
                context.close()
            browser.close()
    finally:
        server.shutdown()
print(json.dumps(results, indent=2))
if not all(row["ready"] and not row["pageErrors"] for row in results):
    raise SystemExit("Built shell verification failed; inspect screenshots and evidence before publication.")
