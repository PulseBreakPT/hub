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
EXPECTED_SIGNAL = os.environ.get("HUB_EXPECTED_DESIGN", "signal") == "signal"
prefix = "/" + os.environ.get("GITHUB_REPOSITORY", "PulseBreakPT/hub").split("/")[-1]

class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path.startswith(prefix + "/") and (not pathlib.Path(self.translate_path(path)).exists() or pathlib.Path(self.translate_path(path)).is_dir()):
            if "." not in path.rsplit("/", 1)[-1]:
                self.path = prefix + "/index.html"
        return super().do_GET()


def check_contrast(page, selector, minimum=4.5, glass_surface=None):
    """Composite in sRGB. For glass, test the lightest possible content behind the surface."""
    rows = page.locator(selector).evaluate_all("""(nodes, glassSurface) => {
      const canvas=document.createElement('canvas');canvas.width=canvas.height=1;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      const parse=color=>{ctx.clearRect(0,0,1,1);ctx.fillStyle='rgba(0,0,0,0)';ctx.fillStyle=color;ctx.fillRect(0,0,1,1);return Array.from(ctx.getImageData(0,0,1,1).data).map(x=>x/255)};
      const over=(a,b)=>{const alpha=a[3]+b[3]*(1-a[3]);return [...a.slice(0,3).map((v,i)=>alpha?(v*a[3]+b[i]*b[3]*(1-a[3]))/alpha:0),alpha]};
      const lum=a=>a.slice(0,3).reduce((sum,v,i)=>sum+(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)*[.2126,.7152,.0722][i],0);
      return nodes.filter(n=>n.getClientRects().length&&getComputedStyle(n).visibility==='visible').map(n=>{
        let bg=[0,0,0,0],opacity=1,complex=false;
        for(let p=n;p;p=p.parentElement){const s=getComputedStyle(p);opacity*=Number(s.opacity);
          if(bg[3]<.999){if(s.backgroundImage!=='none')complex=true;bg=over(bg,parse(s.backgroundColor));}
          if(glassSurface && p.matches(glassSurface)){bg=over(bg,[1,1,1,1]);break;}
        }
        const fg=parse(getComputedStyle(n).color);fg[3]*=opacity;
        const actual=over(fg,bg),a=lum(actual),b=lum(bg);
        return {text:n.textContent.trim().slice(0,70),ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05),complex,opacity};
      });
    }""", glass_surface)
    assert rows, selector
    for row in rows:
        assert not row["complex"], (selector, "unresolved background", row)
        assert row["ratio"] >= minimum, (selector, minimum, row)
    print("CONTRAST", selector, round(min(row["ratio"] for row in rows), 2))


def check_glass_preferences(page):
    dock = page.locator(".unified-dock > div")
    material = """el => {
        const style = getComputedStyle(el);
        const ctx = document.createElement('canvas').getContext('2d');
        ctx.fillStyle = style.backgroundColor;
        ctx.fillRect(0, 0, 1, 1);
        return [style.backdropFilter, ctx.getImageData(0, 0, 1, 1).data[3]];
    }"""
    blur, alpha = dock.evaluate(material)
    assert "blur(" in blur and 0 < alpha < 255, (blur, alpha)
    session = page.context.new_cdp_session(page)
    try:
        for name, value in [("prefers-reduced-transparency", "reduce"), ("prefers-contrast", "more")]:
            session.send("Emulation.setEmulatedMedia", {"features": [{"name": name, "value": value}]})
            assert dock.evaluate(material) == ["none", 255], name
    finally:
        session.send("Emulation.setEmulatedMedia", {"features": []})
        session.detach()

def signal_navigation(page, path, width):
    assert page.locator("[data-signal-review]").count() == 1, path
    header = page.get_by_test_id("signal-header")
    assert header.get_by_role("link", name="Hub home").is_visible()
    assert header.get_by_role("button", name="Search", exact=True).is_visible()
    dock = page.get_by_role("navigation", name="Mobile shortcuts")
    if width <= 690:
        assert dock.is_visible(), path
        targets = dock.locator(":scope > :is(a,button)")
        assert targets.evaluate_all("(els)=>els.map(el=>el.getAttribute('aria-label'))") == ["Home", "Map", "Index", "Progress", "More"]
        assert dock.inner_text().strip() == ""
        assert dock.locator("svg[aria-hidden=true]").count() == 5
        assert targets.evaluate_all("(els)=>els.every(el=>getComputedStyle(el).backgroundColor===getComputedStyle(el.parentElement).backgroundColor)")
        for target in targets.all():
            bounds = target.bounding_box()
            assert bounds and min(bounds["width"], bounds["height"]) >= 44, (path, target.inner_text(), bounds)
    if width >= 980:
        names=header.get_by_role("navigation", name="Primary navigation").get_by_role("link").all_inner_texts()
        assert names == ["Map", "Garage", "Characters", "Missions"], names

def assert_active_directory(page):
    header = page.get_by_test_id("signal-header")
    opener = header.get_by_role("button", name="Open directory")
    opener.click()
    menu = page.get_by_test_id("signal-menu")
    menu.wait_for(state="visible")
    main_nav=menu.get_by_role("navigation", name="Explore the Hub")
    assert main_nav.locator(".sg-cinema-row").count() == 6
    assert main_nav.get_by_role("link").count() == 5
    main_nav.get_by_role("button", name="Media", exact=False).wait_for(state="visible")
    menu.get_by_text("Preferences", exact=True).click()
    spoiler=menu.get_by_test_id("spoiler-toggle")
    assert spoiler.is_visible() and spoiler.get_attribute("aria-pressed") == "false"
    spoiler.click()
    assert spoiler.get_attribute("aria-pressed") == "true"
    spoiler.click()
    menu.get_by_role("button", name="Your Hub", exact=True).click()
    profile=menu.get_by_role("navigation", name="Your Hub pages")
    assert profile.locator('a[href$="/workspace"]').is_visible()
    menu.get_by_role("button", name="Close menu").click()
    menu.wait_for(state="hidden")
    page.wait_for_function("document.activeElement?.getAttribute('aria-label')==='Open directory'")
    header.get_by_role("button", name="Search", exact=True).click()
    page.get_by_test_id("search-input").wait_for(state="visible")
    page.get_by_test_id("search-overlay-close").click()
    page.get_by_test_id("search-overlay-close").wait_for(state="hidden")


with tempfile.TemporaryDirectory() as directory:
    pathlib.Path(directory, prefix.lstrip("/")).symlink_to(build, target_is_directory=True)
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=directory))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}" + prefix
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        for width, height in ([(393, 852), (768, 1024), (1280, 900)] if os.environ.get("CI_LEVEL") != "Standard" else [(393, 852), (1280, 900)]):
            context = browser.new_context(viewport={"width": width, "height": height}, is_mobile=width<500, has_touch=width<500)
            # External images are not required to render the dossier.
            context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(base) else route.abort())
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda error: (errors.append(str(error)), print("PAGE ERROR", error, flush=True)))
            page.on("console", lambda message: print("BROWSER ERROR", message.text, flush=True) if message.type == "error" else None)
            example = next((e for e in weapons if e["slug"] == "kolt-and-associates-556"), weapons[0])
            sample = []
            if TEST_VEHICLES:
                sample += [vehicles[0], next((e for e in vehicles if not e.get("vehicle_photo")), vehicles[-1])]
            if TEST_WEAPONS:
                sample += [example, next((e for e in weapons if not e.get("weapon_photo")), weapons[-1])]
            for entry in {e["slug"]:e for e in sample}.values():
                page.goto(base + entry["path"], wait_until="domcontentloaded")
                try:
                    page.get_by_test_id("entry-page-" + entry["slug"]).wait_for(state="visible", timeout=20000)
                except Exception:
                    page.screenshot(path=str(root / f"dossier-failure-{width}-{entry['slug']}.png"))
                    print("FAILED ROUTE", page.url, page.locator("body").inner_text()[:1000], errors, flush=True)
                    raise
                assert page.get_by_test_id("page-title").is_visible()
                if EXPECTED_SIGNAL:
                    signal_navigation(page, entry["path"], width)
                else:
                    assert page.get_by_test_id("header-context").inner_text() == "Garage"
                    assert page.get_by_test_id("tab-" + entry["kind"]).get_attribute("class") == "active"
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
                if EXPECTED_SIGNAL:
                    page.locator("[data-signal-review] .sg-header").wait_for(state="visible", timeout=20000)
                    if path == "/":
                        page.get_by_test_id("signal-home").wait_for(state="visible", timeout=20000)
                        page.locator(".sg-index-link").last.wait_for(state="visible")
                        assert page.get_by_role("heading", level=1).text_content().strip() == "Welcome to Leonida"
                        assert page.locator(".sg-index-link").count() == 8
                        assert page.get_by_role("link", name="Explore the map").is_visible()
                        page.locator(".sg-cover-photo img").evaluate("img => img.decode()")
                        assert_active_directory(page)
                    else:
                        page.get_by_test_id("directory-heading").wait_for(state="visible", timeout=20000)
                    signal_navigation(page,path,width)
                    if path == "/":
                        check_contrast(page, ".sg-header .sg-search")
                    elif width <= 690:
                        check_contrast(page, ".sg-dock > a, .sg-dock > button")
                else:
                    page.get_by_test_id("header-context").wait_for(state="visible", timeout=20000)
                    assert page.get_by_test_id("header-context").inner_text() == label, path
                    assert page.get_by_test_id("site-header").get_attribute("class") == "site-header unified-header"
                    assert [x.strip().casefold() for x in page.get_by_test_id("mobile-tab-bar").locator(".dock-label").all_text_contents()] == ["map", "vehicles", "weapons", "missions", "progress"]
                    assert page.get_by_test_id("header-spoilers").is_visible()
                    assert page.get_by_test_id("header-profile").is_visible()
                    if path == "/":
                        page.get_by_test_id("home-hero").wait_for(state="visible", timeout=20000)
                        for target in page.locator(".unified-dock a, .hub-film-region").all():
                            bounds = target.bounding_box()
                            assert bounds and min(bounds["width"], bounds["height"]) >= 44, (width, target.inner_text(), bounds)
                        regions = page.locator(".hub-film-region")
                        assert regions.count() == 4
                        for region in regions.all():
                            region.click()
                            page.wait_for_function(
                                "name => document.querySelector('[data-testid=hero-title]').textContent.trim() === name",
                                arg=region.text_content().strip(),
                            )
                            assert region.get_attribute("aria-pressed") == "true"
                        check_contrast(page, ".unified-dock .dock-label", glass_surface=".unified-dock > div")
                        if width == 393:
                            check_glass_preferences(page)
                        page.get_by_test_id("menu-open-btn").click()
                        page.get_by_test_id("menu-close-btn").wait_for(state="visible")
                        page.wait_for_timeout(500)
                        check_contrast(page, ".hub-fullscreen-menu .menu-label", glass_surface=".hub-fullscreen-menu")
                        page.get_by_test_id("menu-close-btn").click()
                        page.get_by_test_id("menu-close-btn").wait_for(state="hidden")
                        page.get_by_test_id("search-open-btn").click()
                        page.get_by_test_id("search-input").wait_for(state="visible")
                        page.wait_for_timeout(500)
                        check_contrast(page, ".hub-fullscreen-search .fs-search-count", 7, ".hub-fullscreen-search")
                        check_contrast(page, ".hub-fullscreen-search .fs-search-copy strong", 7, ".hub-fullscreen-search")
                        page.get_by_test_id("search-overlay-close").click()
                        page.get_by_test_id("search-overlay-close").wait_for(state="hidden")
                        page.evaluate("window.scrollTo({top:300,behavior:'instant'})")
                        page.get_by_test_id("menu-bubble").wait_for(state="visible")
                        page.get_by_test_id("logo-link").wait_for(state="hidden")
                        page.get_by_test_id("mobile-tab-bar").wait_for(state="hidden")
                        page.get_by_test_id("menu-bubble").click()
                        page.get_by_test_id("menu-close-btn").wait_for(state="visible")
                        page.get_by_test_id("menu-close-btn").click()
                        page.get_by_test_id("menu-close-btn").wait_for(state="hidden")
                        page.evaluate("window.scrollBy({top:-40,behavior:'instant'})")
                        page.get_by_test_id("mobile-tab-bar").wait_for(state="visible")
                        assert not page.get_by_test_id("logo-link").is_visible()
                        page.evaluate("window.scrollTo({top:0,behavior:'instant'})")
                        page.get_by_test_id("logo-link").wait_for(state="visible")
                        page.get_by_test_id("menu-bubble").wait_for(state="hidden")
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
