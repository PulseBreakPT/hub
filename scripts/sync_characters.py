"""Discover named cast and factual fields from individual public character pages.
No prose biographies are copied. Source portraits remain external references.
"""
import json
import re
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urljoin,urlsplit
from urllib.request import Request,urlopen
from bs4 import BeautifulSoup

ROOT=Path(__file__).resolve().parents[1]
DATA=ROOT/"backend/data"
INDEX="https://gtatown.com/more/characters"
ORIGIN=INDEX+"/"
EXCLUDE={"graph","contacts","fates","cast","voice-actors"}
FIELDS={"voice actor","role","first seen","height","weight","first mission","gender","occupation","affiliation","nationality","age","full name","alias","birthplace","residence","location","status","family","first appearance","last mission"}
def fetch(url):
    req=Request(url,headers={"User-Agent":"LeonidaCompanion/1.0"})
    with urlopen(req,timeout=22) as r:
        return BeautifulSoup(r.read(6_000_000),"html.parser")
def clean(node):return " ".join(node.stripped_strings).strip() if node else ""
def ident(href):
    url=urljoin(INDEX,href or "")
    if not url.startswith(ORIGIN):return None
    s=url[len(ORIGIN):].split("?")[0].strip("/")
    return s if re.fullmatch(r"[a-z0-9-]+",s) and s not in EXCLUDE else None
def visible(s):
    return bool(s and s.strip() and "hidden (spoiler)" not in s.lower() and any(c.isalnum() for c in s))
def portrait(soup,slug,title):
    candidates=[]
    for im in soup.select("img"):
        alt=im.get("alt","")
        if not alt or re.sub(r"[^a-z0-9]","",title.lower()) not in re.sub(r"[^a-z0-9]","",alt.lower()):continue
        for attr in ("src","data-src","srcset"):
            for part in im.get(attr,"").split(","):
                bits=part.strip().split()
                if not bits:continue
                url=urljoin(INDEX,bits[0]); u=urlsplit(url)
                if u.hostname!="gtatown.com" or u.scheme!="https" or not re.search(r"\.(webp|avif|png|jpe?g)$",u.path,re.I):continue
                if not ("/characters/" in u.path or "/character/" in u.path or slug in u.path):continue
                if any(word in u.path.lower() for word in ("logo","icon","stat-card")):continue
                candidates.append(url)
    return candidates[0] if candidates else None
def section_links(soup,heading,character=False):
    for h in soup.select("h2,h3"):
        if not clean(h).lower().startswith(heading):continue
        out=[]
        for sibling in h.next_siblings:
            if getattr(sibling,"name",None) in ("h2","h3"):break
            if not getattr(sibling,"select",None):continue
            for a in sibling.select("a[href]"):
                name=clean(a);url=urljoin(INDEX,a["href"])
                if not visible(name) or not url.startswith("https://gtatown.com/"):continue
                if character and not ident(url):continue
                if not character and not re.search(r"/(?:missions|walkthrough|side-missions)/",url):continue
                if not any(x["url"]==url for x in out):out.append({"name":name[:100],"url":url})
        return out
    return []
def detail(slug,seed):
    try:
        soup=fetch(ORIGIN+slug);h=soup.find("h1");name=clean(h)
        if not visible(name) or name=="Characters":return None
        row={"slug":slug,"title":name,"url":ORIGIN+slug,"spoiler":slug not in seed,"facts":{}}
        group=seed.get(slug,{}).get("group")
        for dt in soup.select("dt"):
            label=clean(dt);dd=dt.find_next_sibling("dd");val=clean(dd)
            if label.lower() in FIELDS and visible(val) and len(val)<200:row["facts"][label]=val
        role=row["facts"].get("Role","").lower()
        if not group:
            group="Playable leads" if "playable" in role else "Main cast" if "main" in role else "Supporting cast" if "support" in role else "Minor characters"
        row["group"]=group
        for h2 in soup.select("h2"):
            t=clean(h2)
            m=re.fullmatch(r"Appears in\s+(\d+)",t,re.I)
            if m:row["facts"]["Mission appearances"]=m[1]
        row["missions"]=section_links(soup,"appears in")
        row["relationships"]=section_links(soup,"who they deal with",True)
        photo=portrait(soup,slug,name)
        if photo:row["photo"]=photo
        return row
    except Exception as exc:
        print("Character page unavailable:",slug,str(exc)[:160])
        return None
def main():
    seed={r["slug"]:r for r in json.loads((DATA/"gtatown_characters.json").read_text())["characters"]}
    ids=set(seed);photos={}
    try:
        soup=fetch(INDEX)
        for a in soup.select("a[href]"):
            s=ident(a["href"])
            if s:ids.add(s)
        print("Character identities discovered:",len(ids))
    except Exception as exc:print("::warning::Character index unavailable:",exc)
    rows=[]
    # Bounded parallelism, respect the site's public page access.
    with ThreadPoolExecutor(max_workers=4) as pool:
        for r in pool.map(lambda slug:detail(slug,seed),sorted(ids)):
            if r:rows.append(r)
    (DATA/"gtatown_characters_generated.json").write_text(json.dumps({"characters":rows},ensure_ascii=False),encoding="utf-8")
    print("Individual character pages parsed:",len(rows),"portrait references:",sum(bool(r.get("photo")) for r in rows))
if __name__=="__main__":main()
