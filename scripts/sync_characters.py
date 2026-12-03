"""Import public factual character fields and exact portrait references.
Original prose is not mirrored. Preserve source spoiler boundaries and credits.
"""
import json
import re
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urljoin,urlsplit
from urllib.request import Request,urlopen
from bs4 import BeautifulSoup

ROOT=Path(__file__).resolve().parents[1]
DATA=ROOT/"backend/data"
INDEX="https://gtatown.com/more/characters"
ORIGIN=INDEX+"/"
EXCLUDE={"graph","contacts","fates","cast","voice-actors","relationships"}
GROUPS={"playable leads":"Playable leads","main cast":"Main cast","supporting cast":"Supporting cast","minor characters":"Minor characters"}
FIELDS={"voice actor","role","first seen","height","weight","first mission","gender","occupation","affiliation","nationality","age","full name","alias","birthplace","residence","location","family","first appearance","last mission"}
def fetch(url):
    req=Request(url,headers={"User-Agent":"LeonidaCompanion/1.0"})
    with urlopen(req,timeout=22) as r:
        return BeautifulSoup(r.read(6_000_000),"html.parser")
def clean(node):return " ".join(node.stripped_strings).strip() if node else ""
def ident(href):
    url=urljoin(INDEX,href or "")
    if not url.startswith(ORIGIN):return None
    s=url[len(ORIGIN):].split("?")[0].split("#")[0].strip("/")
    return s if re.fullmatch(r"[a-z0-9-]+",s) and s not in EXCLUDE else None
def visible(s):
    return bool(s and s.strip() and "hidden (spoiler)" not in s.lower() and any(c.isalnum() for c in s))
def normalized(s):return re.sub(r"[^a-z0-9]","",s.lower())
def hidden(node):
    if not node:return False
    for p in [node,*node.parents]:
        attrs=getattr(p,"attrs",{}) or {}
        if str(attrs.get("aria-hidden","")).lower()=="true":return True
        if p.name in ("body","html","[document]"):break
        if any("spoiler" in str(k).lower() for k in attrs):
            if any(str(v).lower() in ("true","hidden","1") for k,v in attrs.items() if "spoiler" in str(k).lower()):return True
    return False
def image_refs(im):
    nodes=[im]
    if im.parent and im.parent.name=="picture":nodes+=im.parent.select("source")
    out=[]
    for node in nodes:
        for attr in ("src","data-src","srcset","data-srcset"):
            for part in str(node.get(attr,"")).split(","):
                bits=part.strip().split()
                if not bits:continue
                url=urljoin(INDEX,bits[0]); u=urlsplit(url)
                if u.hostname!="gtatown.com" or u.scheme!="https" or not re.search(r"\.(webp|avif|png|jpe?g)$",u.path,re.I):continue
                if any(word in u.path.lower() for word in ("logo","icon","stat-card","placeholder")):continue
                size=re.search(r"-(\d+)\.(?:webp|avif|png|jpe?g)$",u.path,re.I)
                score=abs(int(size[1])-600) if size else 500
                out.append((score,url))
    return sorted(set(out))
def portrait(root,slug,title="",bound=False):
    candidates=[]
    for im in root.select("img"):
        alt=im.get("alt","")
        for score,url in image_refs(im):
            path=urlsplit(url).path.lower()
            exact=bool(re.search(r"(?:^|/)(?:face-|portrait-)?"+re.escape(slug)+r"(?:-(?:face|portrait|headshot|art))?(?:-\d+)?\.(?:webp|avif|png|jpe?g)$",path))
            label=bool(title and normalized(title) and normalized(title) in normalized(alt))
            if not (exact or (label and ("/character" in path or "/faces/" in path or "/portraits/" in path or slug in path)) or (bound and ("/character" in path or "/faces/" in path or "/portraits/" in path))):continue
            if hidden(im) and not bound:continue
            candidates.append((0 if exact else 1,score,url))
    # Some first-party portraits use CSS background images or data attributes.
    # Require the exact character identifier in the image filename.
    for node in root.select("[style],[data-image],[data-portrait],[data-src],[data-bg]"):
        for attr in ("style","data-image","data-portrait","data-src","data-bg"):
            raw=str(node.get(attr,""))
            for candidate in re.findall(r"(?:https://gtatown\.com)?/[a-zA-Z0-9_./%-]+\.(?:webp|avif|png|jpe?g)",raw,re.I):
                url=urljoin(INDEX,candidate)
                path=urlsplit(url).path.lower()
                if re.search(r"(?:^|/)(?:face-|portrait-)?"+re.escape(slug)+r"(?:-(?:face|portrait|headshot|art))?(?:-\d+)?\.(?:webp|avif|png|jpe?g)$",path) and (bound or not hidden(node)):
                    candidates.append((0,600,url))
    return min(candidates)[2] if candidates else None
def index_data(soup):
    found={}
    group=None
    for node in soup.find_all(["h2","h3","a"]):
        if node.name in ("h2","h3"):
            title=clean(node).lower()
            if title in GROUPS:group=GROUPS[title]
            continue
        slug=ident(node.get("href"))
        if not slug or not group:continue
        txt=clean(node)
        info={"group":group,"spoiler":not visible(txt) or hidden(node)}
        pic=portrait(node,slug,bound=True)
        if pic:info["photo"]=pic
        if slug not in found or found[slug].get("spoiler") and not info["spoiler"]:found[slug]=info
        elif pic:found[slug].setdefault("photo",pic)
    return found
def section_nodes(soup,heading):
    for h in soup.select("h2,h3"):
        if not clean(h).lower().startswith(heading):continue
        # Support both flat heading/sibling layout and wrapped sections.
        nodes=[]
        for sibling in h.next_siblings:
            if getattr(sibling,"name",None) in ("h2","h3"):break
            if getattr(sibling,"select",None):
                if sibling.find(["h2","h3"]):break
                nodes.append(sibling)
        if not nodes and h.parent and len(h.parent.select("h2,h3"))==1:nodes=[h.parent]
        return nodes
    return []
def section_links(soup,heading,kind):
    out=[]
    for node in section_nodes(soup,heading):
        links=([node] if node.name=="a" and node.get("href") else [])+node.select("a[href]")
        for a in links:
            name=clean(a);url=urljoin(INDEX,a["href"])
            if not visible(name) or hidden(a) or not url.startswith("https://gtatown.com/"):continue
            if kind=="character" and not ident(url):continue
            if kind=="mission" and not re.search(r"/(?:missions|walkthrough|side-missions|story)/",url):continue
            if kind=="location" and not re.search(r"/(?:locations|map)(?:/|\?)",url):continue
            if len(name)>160 or name.lower() in ("show","show all","hide"):continue
            if not any(x["url"]==url for x in out):out.append({"name":name,"url":url})
    return out
def detail(slug,seed,index):
    try:
        soup=fetch(ORIGIN+slug);name=clean(soup.find("h1"))
        if not visible(name) or name=="Characters":return None
        info=index.get(slug,{})
        row={"slug":slug,"title":name,"url":ORIGIN+slug,"spoiler":info.get("spoiler",slug not in seed),"facts":{}}
        group=info.get("group") or seed.get(slug,{}).get("group")
        for dt in soup.select("dt"):
            label=clean(dt);dd=dt.find_next_sibling("dd");val=clean(dd)
            if label.lower() in FIELDS and visible(val) and len(val)<200 and not hidden(dd):row["facts"][label]=val
        role=row["facts"].get("Role","").lower()
        if not group:group="Playable leads" if "playable" in role else "Main cast" if "main" in role else "Supporting cast" if "support" in role else "Minor characters"
        row["group"]=group
        for h2 in soup.select("h2"):
            t=clean(h2)
            m=re.fullmatch(r"Appears in\s+(\d+)",t,re.I)
            if m:row["facts"]["Mission appearances"]=m[1]
            m=re.search(r"in official screenshots\s+(\d+)$",t,re.I)
            if m:row["facts"]["Official screenshots"]=m[1]
        row["missions"]=section_links(soup,"appears in","mission")
        row["relationships"]=section_links(soup,"who they deal with","character")
        row["locations"]=section_links(soup,"where to find","location")
        if row["locations"]:row["facts"]["First documented location"]=row["locations"][0]["name"]
        photo=portrait(soup,slug,name) or info.get("photo")
        if photo:row["photo"]=photo
        return row
    except Exception as exc:
        print("Character page unavailable:",slug,str(exc)[:160])
        return None
def main():
    seed={r["slug"]:r for r in json.loads((DATA/"gtatown_characters.json").read_text())["characters"]}
    ids=set(seed);index={}
    try:
        soup=fetch(INDEX);index=index_data(soup)
        ids.update(s for a in soup.select("a[href]") if (s:=ident(a["href"])))
        print("Character identities discovered:",len(ids),"index categories:",dict(Counter(r["group"] for r in index.values())))
        print("Index portraits:",sum(bool(r.get("photo")) for r in index.values()))
    except Exception as exc:print("::warning::Character index unavailable:",exc)
    rows=[]
    with ThreadPoolExecutor(max_workers=4) as pool:
        for r in pool.map(lambda slug:detail(slug,seed,index),sorted(ids)):
            if r:rows.append(r)
    (DATA/"gtatown_characters_generated.json").write_text(json.dumps({"characters":rows},ensure_ascii=False),encoding="utf-8")
    print("Individual character pages parsed:",len(rows),"portrait references:",sum(bool(r.get("photo")) for r in rows))
    print("Character facts:",sum(len(r["facts"]) for r in rows),"mission links:",sum(len(r["missions"]) for r in rows),"relationship links:",sum(len(r["relationships"]) for r in rows),"location links:",sum(len(r["locations"]) for r in rows))
if __name__=="__main__":main()
