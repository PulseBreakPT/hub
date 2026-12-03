"""Merge source-linked character facts; keep existing routes and saved IDs."""
import json
import re
from pathlib import Path
DATA=Path(__file__).parent/"data"
ORIGIN="https://gtatown.com/more/characters/"
def norm(s):return re.sub(r"[^a-z0-9]","",s.lower())
def extend_characters(entries):
    rows={}
    for file in ("gtatown_characters.json","gtatown_characters_generated.json"):
        path=DATA/file
        if not path.exists():continue
        for r in json.loads(path.read_text(encoding="utf-8"))["characters"]:
            old=rows.get(r["slug"],{})
            rows[r["slug"]]={**old,**r,"facts":{**old.get("facts",{}),**r.get("facts",{})}}
    result={e["slug"]:e for e in entries}
    existing={norm(e["title"]):e for e in entries if e.get("category")=="personagens" and e.get("published")}
    paths={e["path"] for e in entries if e.get("published")}
    for i,r in enumerate(rows.values()):
        src=r["slug"]
        if not re.fullmatch(r"[a-z0-9-]+",src) or r.get("url")!=ORIGIN+src:continue
        title=r.get("title","").strip()
        if not title:continue
        old=existing.get(norm(title)) or result.get(src)
        if old and old.get("category")!="personagens":old=None
        slug=old["slug"] if old else src
        if slug in result and not old:slug="character-"+src
        route=old["path"] if old and old.get("published") else "/characters/"+slug
        if route in paths and not (old and old.get("path")==route):continue
        group=r.get("group") or "Other cast"
        if group=="Playable leads":group="Protagonists"
        facts=dict(old.get("facts",[])) if old else {}
        facts.update(r.get("facts",{}))
        facts["Cast category"]=group
        photo=r.get("photo")
        if not isinstance(photo,str) or not photo.startswith("https://gtatown.com/"):photo=None
        sources=list(dict.fromkeys([r["url"]]+(old.get("sources",[]) if old else [])))
        summary=r.get("summary") or (old.get("summary") if old and old.get("published") else None)
        if not summary:
            # Assemble an original factual profile, without copying source biographies.
            parts=[f"{title} is listed in the {group.lower()} of GTA VI."]
            if facts.get("Voice actor"):parts.append(f"Voice performance: {facts['Voice actor']}.")
            if facts.get("First mission"):parts.append(f"First documented mission: {facts['First mission']}.")
            if facts.get("First documented location"):parts.append(f"Documented location: {facts['First documented location']}.")
            if facts.get("Mission appearances"):parts.append(f"The source lists {facts['Mission appearances']} mission appearances.")
            summary=" ".join(parts)
        result[slug]={**(old or {}),"slug":slug,"path":route,"title":title,"category":"personagens","subtitle":group,"sub_group":group,"summary":summary,"image":"duo","character_photo":photo,"character_source":r["url"],"character_locations":r.get("locations",[]),"character_missions":r.get("missions",[]),"character_relationships":r.get("relationships",[]),"facts":[[k,str(v)] for k,v in facts.items() if v],"items":[],"sources":sources,"verified":old.get("verified","community") if old and old.get("published") else "community","published":True,"retired":False,"spoiler":bool(r.get("spoiler") or (old or {}).get("spoiler")),"checked_at":"2026-12-03","order":(old or {}).get("order",20000+i)}
        paths.add(route)
    return list(result.values())
