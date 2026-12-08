"""Rendered design evidence; all canonical routes at nine widths, sampled dossiers.
No field-vitals or human review is inferred from this run."""
import os, json, pathlib, tempfile, functools, http.server, threading, subprocess, hashlib
from design_score import route_score
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/"design-evidence"
OUT.mkdir(exist_ok=True)
POLICY=json.loads((ROOT/"design/rules.json").read_text())
routes=json.loads(subprocess.check_output(["node","frontend/scripts/design-route-inventory.mjs"],cwd=ROOT,text=True))
build=ROOT/"frontend/build"
catalogue=json.loads((build/"catalogue.json").read_text())["entries"]
seen=set()
for e in catalogue:
    group=(e.get("category"),e.get("kind"))
    if e.get("published") and not e.get("spoiler") and not e.get("retired") and e.get("path") and group not in seen:
        seen.add(group)
        routes.append({"path":e["path"],"type":"dossier"})
routes=list({x["path"]:x for x in routes}.values())
prefix="/"+os.environ.get("GITHUB_REPOSITORY","PulseBreakPT/hub").split("/")[-1]
class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        p=self.path.split("?",1)[0]
        if p.startswith(prefix+"/") and (not pathlib.Path(self.translate_path(p)).exists() or pathlib.Path(self.translate_path(p)).is_dir()) and "." not in p.rsplit("/",1)[-1]:
            self.path=prefix+"/index.html"
        return super().do_GET()
rows=[]
critical=[]
samples={"/","/vehicles","/weapons","/map","/missions","/progress","/search"}
with tempfile.TemporaryDirectory() as tmp:
    pathlib.Path(tmp,prefix.lstrip("/")).symlink_to(build,target_is_directory=True)
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Handler,directory=tmp))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url=f"http://127.0.0.1:{server.server_port}"+prefix
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        context=browser.new_context(viewport={"width":390,"height":844},reduced_motion="reduce")
        page=context.new_page()
        page.add_init_script("""window.__hubLab={cls:0,lcp:null};try{new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__hubLab.cls+=e.value}).observe({type:'layout-shift',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())window.__hubLab.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true})}catch{}""")
        errors=[]
        page.on("pageerror",lambda e: errors.append(str(e)))
        for route in routes:
            path=route["path"];errors.clear()
            evidence={"path":path,"type":route["type"],"viewports":[],"issues":[]}
            try:
                page.set_viewport_size({"width":390,"height":844})
                page.goto(url+path,wait_until="domcontentloaded",timeout=20000)
                page.locator("[data-testid=hub-page-frame]").wait_for(timeout=15000)
                page.locator("[data-testid=signal-home], [data-testid=media-page], [data-testid=home-hero], [data-testid=directory-heading], [data-testid^=entry-page-], [data-testid=spoiler-gate]").first.wait_for(timeout=15000)
                if page.get_by_test_id("spoiler-gate").is_visible() and route["type"]=="chapter":
                    page.get_by_test_id("reveal-spoiler").click()
                    page.locator("[data-testid^=entry-page-]").first.wait_for(timeout=15000)
                page.evaluate("document.fonts.ready")
                for width in POLICY["viewports"]:
                    page.set_viewport_size({"width":width,"height":844 if width<768 else 900})
                    page.evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
                    measurement=page.evaluate("""() => {
                      const root=document.documentElement;
                      const shell=document.querySelector('[data-testid=hub-page-frame]');
                      const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible';
                      const modern=!!document.querySelector('[data-signal-review]');
                      const controls=[...document.querySelectorAll(modern?'.sg-header button,.sg-dock a,.sg-dock button':'.unified-header button,.unified-dock a')].filter(visible);
                      const unnamed=controls.filter(e=>!(e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')||e.textContent.trim()||e.getAttribute('title'))).length;
                      const small=controls.filter(e=>{const r=e.getBoundingClientRect();return r.width<44||r.height<44}).length;
                      const overflow=Math.max(0,root.scrollWidth-innerWidth,...[...document.querySelectorAll(modern?'.sg-header,.sg-dock':'.unified-header,.unified-dock')].map(e=>{const r=e.getBoundingClientRect();return Math.max(0,r.right-innerWidth,-r.left)}));
                      return {overflow,unnamed,small,chrome:modern?document.querySelectorAll('.sg-header').length===1&&document.querySelectorAll('.sg-dock a,.sg-dock button').length===5:document.querySelectorAll('.unified-header').length===1&&document.querySelectorAll('.unified-dock a').length===5,headings:shell?.querySelectorAll('h1').length||0,lab:window.__hubLab};
                    }""")
                    measurement["width"]=width
                    evidence["viewports"].append(measurement)
                    if measurement["overflow"]>2 or measurement["unnamed"]:
                        evidence["issues"].append({"severity":"Critical","width":width,"detail":"Overflow or unnamed shared control","measurement":measurement})
                    if measurement["small"]: evidence["issues"].append({"severity":"Warning","width":width,"detail":"Shared target below 44px","count":measurement["small"]})
                    if path in samples and width in [320,390,768,1440,1920]:
                        page.screenshot(path=str(OUT/(path.strip("/").replace("/","-") or "home"))+f"-{width}.png",animations="disabled")
                if errors:evidence["issues"].append({"severity":"Critical","detail":"Runtime errors","errors":errors[:]})
            except Exception as exc:
                evidence["issues"].append({"severity":"Critical","detail":str(exc),"body":page.locator("body").inner_text()[:500] if page.locator("body").count() else ""})
                page.screenshot(path=str(OUT/("failure-"+path.strip("/").replace("/","-")+".png")),animations="disabled")
            evidence["quality"]=route_score(evidence)
            rows.append(evidence)
            critical.extend([{"path":path,**x} for x in evidence["issues"] if x["severity"]=="Critical"])
            (OUT/"routes.json").write_text(json.dumps(rows,indent=2))
        browser.close()
    server.shutdown()
# Scores are evidence coverage, not invented aesthetic grades.
baseline=os.environ.get("DESIGN_BASELINE_DIR")
diffs=[]
if baseline:
    for shot in sorted(OUT.glob("*.png")):
        old=pathlib.Path(baseline)/shot.name
        if not old.is_file():
            diffs.append({"file":shot.name,"status":"missing_baseline"});continue
        same=hashlib.sha256(shot.read_bytes()).digest()==hashlib.sha256(old.read_bytes()).digest()
        diffs.append({"file":shot.name,"status":"identical" if same else "changed_review_required"})
        if not same:
            import shutil
            shutil.copyfile(old,OUT/("before-"+shot.name))
(OUT/"visual-diffs.json").write_text(json.dumps({"baselineAvailable":bool(baseline),"comparisons":diffs},indent=2))
report={"routes":len(rows),"widths":POLICY["viewports"],"critical":critical,"qualityScore":None,"tier":None,"reason":"Field p75 performance, complete contrast, manual accessibility and visual review are not yet measured.","evaluatedViewports":sum(len(r["viewports"]) for r in rows),"routeQuality":[{"path":r["path"],**r["quality"]} for r in rows]}
(OUT/"browser-summary.json").write_text(json.dumps(report,indent=2))
print(json.dumps(report,indent=2))
if critical:raise SystemExit("Confirmed browser rule failures; merge blocked")
