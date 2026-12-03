"""Merge source-linked character facts; keep existing routes and saved IDs."""
import json
import re
import unicodedata
from urllib.parse import urlsplit
from pathlib import Path
DATA=Path(__file__).parent/"data"
ORIGIN="https://gtatown.com/more/characters/"
def norm(s):
    return re.sub(r"[^a-z0-9]","",unicodedata.normalize("NFKD",s.lower()))
def photo_references():
    file=DATA/"character_photo_references.json"
    if not file.exists():return []
    return json.loads(file.read_text(encoding="utf-8")).get("references",[])
def valid_photo(url):
    if not isinstance(url,str):return False
    parsed=urlsplit(url)
    return parsed.scheme=="https" and parsed.hostname in {"gtatown.com","www.rockstargames.com","media-rockstargames-com.akamaized.net","gtarookie.com","cdn.mos.cms.futurecdn.net"} and bool(re.search(r"\.(?:jpg|jpeg|png|webp|avif)$",parsed.path,re.I))
def match_photos(refs,slug,title):
    names={norm(title),norm(slug)}
    return [r for r in refs if (r.get("slug")==slug or names.intersection(norm(v) for v in [r.get("name",""),*r.get("aliases",[])])) and valid_photo(r.get("url")) and r.get("credit") and r.get("source")]
def reviewed_characters():
    manifest = json.loads((DATA / "reconciled_characters.json").read_text(encoding="utf-8"))
    rows = []
    for part in manifest["parts"]:
        rows.extend(json.loads((DATA / part).read_text(encoding="utf-8")))
    return {**manifest, "characters": rows}


def extend_characters(entries):
    rows={}
    image_refs=photo_references()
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
        candidates=match_photos(image_refs,src,title)
        portrait=r.get("photo")
        if valid_photo(portrait) and urlsplit(portrait).hostname=="gtatown.com":
            candidates=[{"url":portrait,"source":r["url"],"credit":"Rockstar Games / GTA Town","type":"character portrait"}]+candidates
        # Keep a list of alternative exact-identity images for failed image loads.
        candidates=list({c["url"]:c for c in candidates}.values())
        photo=candidates[0]["url"] if candidates else None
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
        result[slug]={**(old or {}),"slug":slug,"path":route,"title":title,"category":"personagens","subtitle":group,"sub_group":group,"summary":summary,"image":"duo","character_photo":photo,"character_photo_candidates":candidates,"character_photo_credit":candidates[0]["credit"] if candidates else None,"character_source":r["url"],"character_locations":r.get("locations",[]),"character_missions":r.get("missions",[]),"character_relationships":r.get("relationships",[]),"facts":[[k,str(v)] for k,v in facts.items() if v],"items":[],"sources":sources,"verified":old.get("verified","community") if old and old.get("published") else "community","published":True,"retired":False,"spoiler":bool(r.get("spoiler") or (old or {}).get("spoiler")),"checked_at":"2026-12-03","order":(old or {}).get("order",20000+i)}
        paths.add(route)
    # Freeze reviewed identities and source facts so a temporary upstream outage
    # cannot remove published dossiers from either the API or static catalogue.
    reviewed = reviewed_characters()
    slug_by_path = {e["path"]: slug for slug, e in result.items() if e.get("published")}
    for row in reviewed["characters"]:
        current = result.get(row["slug"])
        if current and current["category"] != "personagens":
            raise ValueError(f"Character slug collides with another category: {row['slug']}")
        owner = slug_by_path.get(row["path"])
        if owner and owner != row["slug"]:
            raise ValueError(f"Character route collision: {row['path']}")
        result[row["slug"]] = {**(current or {}), **row}
        slug_by_path[row["path"]] = row["slug"]
    return list(result.values())
