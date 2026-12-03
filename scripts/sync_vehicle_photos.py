"""Discover exact vehicle image references from the public GTA Town catalogue.
No image binaries are copied. Do not infer URLs or substitute other models.
"""
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen

ROOT=Path(__file__).resolve().parents[1]
DATA=ROOT/"backend/data"
CATALOGUE="https://gtatown.com/garage/vehicles"
OUTPUT=DATA/"vehicle_photos_generated.json"
PATTERN=re.compile(r"^/img/(?:[a-z0-9_-]+/)*vehicles/([a-z0-9-]+)-(\d+)\.(?:webp|avif|png|jpe?g)$",re.I)

class Images(HTMLParser):
    def __init__(self, slugs):
        super().__init__(convert_charrefs=True)
        self.slugs=set(slugs)
        self.matches={}
    def handle_starttag(self,tag,attrs):
        if tag not in ("img","source"):return
        for key,value in attrs:
            if key not in ("src","srcset","data-src","data-srcset") or not value:continue
            for candidate in value.split(","):
                parts=candidate.strip().split()
                if not parts:continue
                url=urljoin(CATALOGUE,parts[0])
                u=urlsplit(url)
                if u.scheme!="https" or u.hostname!="gtatown.com":continue
                match=PATTERN.fullmatch(u.path)
                if not match or match[1] not in self.slugs:continue
                slug,width=match[1],int(match[2])
                if width<100 or width>1600:continue
                # Prefer compact, catalogue-sized sources, no guessed filename.
                score=abs(width-588)
                previous=self.matches.get(slug)
                if previous is None or score<previous[0]:
                    self.matches[slug]=(score,url)

def main():
    known={r["slug"] for r in json.loads((DATA/"gtatown_vehicles.json").read_text())["vehicles"]}
    generated=DATA/"gtatown_vehicles_generated.json"
    if generated.exists():
        known.update(r["slug"] for r in json.loads(generated.read_text())["vehicles"])
    parser=Images(known)
    try:
        req=Request(CATALOGUE,headers={"User-Agent":"LeonidaCompanion/1.0 (public image references)"})
        with urlopen(req,timeout=35) as r:
            parser.feed(r.read(12_000_000).decode("utf-8",errors="replace"))
    except Exception as exc:
        print(f"::warning::GTA Town catalogue image discovery unavailable: {exc}")
    photos={}
    for slug,(_,url) in parser.matches.items():
        photos[slug]={"path":url,"source":CATALOGUE+"/"+slug,"credit":"GTA Town / game imagery","reference_type":"external","license":"Copyright retained by respective owners"}
    OUTPUT.write_text(json.dumps({"vehicles":photos},ensure_ascii=False),encoding="utf-8")
    print(f"Exact vehicle photo references discovered: {len(photos)} / {len(known)}")

if __name__=="__main__":main()
