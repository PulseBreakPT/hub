"""Capture the compiled test branch in a local Chromium browser. No regression suite or deployment."""
import functools
import http.server
import json
import os
import pathlib
import tempfile
import threading
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "design-evidence" / "rebuild-preview"
OUT.mkdir(parents=True, exist_ok=True)
BUILD = ROOT / "frontend" / "build"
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
                context = browser.new_context(viewport={"width": width, "height": height}, device_scale_factor=1, has_touch=width < 768)
                page = context.new_page()
                errors = []
                page.on("pageerror", lambda e: errors.append(str(e)))
                for path in ("/", "/vehicles", "/characters"):
                    errors.clear()
                    name = path.strip("/") or "home"
                    row = {"path": path, "width": width, "height": height, "commit": os.environ.get("GITHUB_SHA"), "captured": False}
                    try:
                        page.goto(url + path, wait_until="domcontentloaded", timeout=30000)
                        page.locator("[data-testid=hub-page-frame]").wait_for(timeout=20000)
                        page.locator("[data-testid=home-hero], [data-testid=directory-heading]").first.wait_for(timeout=20000)
                        page.evaluate("document.fonts.ready")
                        page.wait_for_timeout(1200)
                        page.screenshot(path=str(OUT / f"{name}-{width}.png"), animations="disabled")
                        row["captured"] = True
                    except Exception as exc:
                        row["error"] = str(exc)
                    row["pageErrors"] = errors[:]
                    results.append(row)
                    (OUT / "capture-report.json").write_text(json.dumps(results, indent=2))
                context.close()
            browser.close()
    finally:
        server.shutdown()
print(json.dumps(results, indent=2))
if not all(row["captured"] for row in results):
    raise SystemExit("One or more requested screenshots could not be captured.")
