"""Capture the branch's real static build using a temporary local server, no tests or deployment."""
import functools
import http.server
import json
import pathlib
import tempfile
import threading
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parents[1]
out = root / "preview-screenshots"
out.mkdir(exist_ok=True)
build = root / "frontend" / "build"
class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path.startswith("/hub/") and "." not in path.rsplit("/", 1)[-1]:
            self.path = "/hub/index.html"
        return super().do_GET()

with tempfile.TemporaryDirectory() as tmp:
    pathlib.Path(tmp, "hub").symlink_to(build, target_is_directory=True)
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=tmp))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    evidence = []
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
            for index, (route, width, height) in enumerate([
                ("/", 390, 844), ("/", 1440, 900),
                ("/map", 390, 844), ("/vehicles", 1440, 900),
                ("/characters", 390, 844), ("/progress", 390, 844)
            ], 1):
                context = browser.new_context(viewport={"width":width,"height":height}, device_scale_factor=1, has_touch=width<768)
                page = context.new_page()
                errors = []
                page.on("pageerror", lambda e: errors.append(str(e)))
                page.goto(f"http://127.0.0.1:{server.server_port}/hub"+route, wait_until="domcontentloaded")
                page.locator("[data-testid=hub-page-frame]").wait_for(timeout=30000)
                page.evaluate("document.fonts.ready")
                try:
                    page.wait_for_load_state("networkidle", timeout=10000)
                except Exception:
                    pass
                page.wait_for_timeout(1200)
                filename = f"{index:02d}-{route.strip('/') or 'home'}-{width}.png"
                page.screenshot(path=str(out / filename))
                evidence.append({"file":filename,"route":route,"viewport":[width,height],"pageErrors":errors,"title":page.title()})
                (out / "capture-info.json").write_text(json.dumps(evidence, indent=2))
                context.close()
            browser.close()
    finally:
        server.shutdown()
