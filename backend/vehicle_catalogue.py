"""GTA Town vehicle snapshot; preserve existing bookmarks and source attribution."""
import json
import re
from pathlib import Path

DATA=Path(__file__).parent/"data"/"gtatown_vehicles.json"
GENERATED=DATA.with_name("gtatown_vehicles_generated.json")
PHOTOS=DATA.with_name("vehicle_photos.json")
STATS={"speed":"Speed","acceleration":"Acceleration","handling":"Handling","offroad":"Off-road","strength":"Strength"}
LEGACY={"truffade-thrax":"thrax","progen-emerus":"emerus","pegassi-vitello":"vitello","pfister-comet-s2":"comet-s2","bravado-gauntlet-hellfire":"gauntlet-hellfire","pegassi-tempesta":"tempesta","nagasaki-carbon-rs":"carbon-rs","principe-alvino-v1":"alvino-v1","grotti-cheetah-95":"95-grotti-cheetah","bf-injection-73":"73-bf-injection"}
CROSSCHECK={s:"https://www.gtabase.com/gta-6/vehicles/"+s for s in ("preziosa-cheetah","vanessas-growler","typhoon-squalo")}

def normal(value):
    return re.sub(r"[^a-z0-9]","",str(value).lower())

def read_rows():
    rows={r["slug"]:r for r in json.loads(DATA.read_text(encoding="utf-8"))["vehicles"]}
    if GENERATED.exists():
        for r in json.loads(GENERATED.read_text(encoding="utf-8"))["vehicles"]:
            old=rows.get(r["slug"],{})
            rows[r["slug"]]={**old,**r,"stats":{**old.get("stats",{}),**r.get("stats",{})},"specifications":{**old.get("specifications",{}),**r.get("specifications",{})}}
    return list(rows.values())

def extract(row):
    stats=dict(row.get("stats",{}))
    facts=dict(row.get("specifications",{}))
    places=list(row.get("locations",[]))
    notes=list(row.get("notes",[]))
    section=""
    for line in row.get("detail",[]):
        if line.startswith("# "):continue
        if line.startswith("## "):
            section=line[3:].lower()
            continue
        if line.startswith("- Stats:"):
            for name,val in re.findall(r"(speed|acceleration|handling|off-road|strength)\s+(\d+(?:\.\d+)?)",line,re.I):
                stats[normal(name)]=float(val)
        elif line.startswith("- Class:"):
            for part in line[2:].split(" · "):
                key,sep,val=part.partition(":")
                if sep and key not in {"Class","Maker"}:facts[key]=val.strip()
        elif line.startswith(("Note:","Status:")):notes.append(line)
        elif section.startswith(("how to get","where")):
            if line.startswith("- "):places.append({"description":line[2:]})
        elif line.startswith("- "):
            for part in line[2:].split(" · "):
                key,sep,val=part.partition(":")
                if sep:facts[key]=val.strip()
                elif re.fullmatch(r"\d+ seats?",part,re.I):facts["Seats"]=part.split()[0]
                elif part in {"AWD","RWD","FWD","4WD"}:facts["Drivetrain"]=part
                elif part.strip():notes.append(part.strip())
        elif line.strip():notes.append(line)
    ratings={}
    for key,value in stats.items():
        key=normal(key)
        try:
            n=float(value)
            if key in STATS and 0<=n<=10:ratings[STATS[key]+" rating / 10"]=n
        except (ValueError,TypeError):pass
    return ratings,facts,places,notes

def load_photos():
    entries={}
    for file in (PHOTOS.with_name("vehicle_photos_generated.json"), PHOTOS):
        if file.exists():
            entries.update(json.loads(file.read_text(encoding="utf-8")).get("vehicles",{}))
    result={}
    for slug,p in entries.items():
        if not re.fullmatch(r"[a-z0-9-]+",slug) or not isinstance(p,dict):continue
        path=p.get("path","")
        source=p.get("source","")
        if not isinstance(path,str) or not isinstance(source,str):continue
        if p.get("reference_type")=="external":
            pattern=r"https://gtatown\.com/img/(?:[a-z0-9_-]+/)*vehicles/"+re.escape(slug)+r"-\d+\.(?:webp|avif|png|jpe?g)(?:\?[^#]*)?"
            if not re.fullmatch(pattern,path) or source!="https://gtatown.com/garage/vehicles/"+slug:continue
        else:
            if not (re.fullmatch(r"vehicle-photos/[a-z0-9-]+\.(?:jpg|jpeg|png|webp|avif)",path) or path.startswith("https://")):continue
            if path.startswith("vehicle-photos/") and Path(path).stem!=slug:continue
            if not p.get("permission_reference"):continue
        if not source.startswith("https://") or not p.get("credit") or not p.get("license"):continue
        result[slug]={k:p[k] for k in ("path","source","credit","license")}
        result[slug]["reference_type"]=p.get("reference_type","licensed")
    return result

def reviewed_details():
    """Load exact per-record fact annotations, not raw source pages."""
    result = {}
    for part in sorted((DATA.parent / "vehicle_review").glob("part-*.json")):
        for slug, data in json.loads(part.read_text(encoding="utf-8")).items():
            if not re.fullmatch(r"[a-z0-9-]+", slug) or slug in result:
                raise ValueError(f"Bad or repeated vehicle annotation: {slug}")
            result[slug] = data
    return result

def reviewed_photo(slug, value):
    if not isinstance(value, str):return None
    pattern=r"https://gtatown\.com/img/(?:[a-z0-9_-]+/)*vehicles/"+re.escape(slug)+r"-[0-9]+\.(?:webp|avif|png|jpe?g)"
    if not re.fullmatch(pattern, value):return None
    return {"path":value,"source":"https://gtatown.com/garage/vehicles/"+slug,
            "credit":"GTA Town / game imagery","reference_type":"external",
            "license":"Copyright retained by respective owners"}

def extend_catalogue(entries):
    photos=load_photos()
    reviewed=reviewed_details()
    result={e["slug"]:e for e in entries}
    paths={e["path"] for e in entries if e.get("published")}
    old_titles={normal(e["title"]):e for e in entries if e.get("published") and e.get("kind")=="vehicles"}
    rows=read_rows()
    known={row["slug"] for row in rows}
    for key, proof in reviewed.items():
        if key not in known and proof.get("new"):
            rows.append({"slug":key,"name":proof["name"],"url":"https://gtatown.com/garage/vehicles/"+key,
                         "vehicleClass":proof.get("category"),"manufacturer":proof.get("manufacturer"),"type":proof.get("vehicleType")})
    for i,row in enumerate(rows):
        src=row["slug"]
        if not re.fullmatch(r"[a-z0-9-]+",src):continue
        url=row.get("url")
        if url!="https://gtatown.com/garage/vehicles/"+src:continue
        name=row["name"]
        match=old_titles.get(normal(name))
        slug=match["slug"] if match else LEGACY.get(src,src)
        old=result.get(slug)
        if old and (old.get("kind")!="vehicles" or old.get("retired")):
            slug="vehicle-"+src
            old=result.get(slug)
        path=old["path"] if old and old.get("published") else "/vehicles/"+slug
        if path in paths and not (old and old.get("path")==path):continue
        group=row.get("vehicleClass") or "Unclassified"
        maker=row.get("manufacturer") or ""
        ratings,specs,places,notes=extract(row)
        proof=reviewed.get(src,{})
        if proof and normal(proof["name"])!=normal(name):
            # A renamed or variant-like row must be reviewed again, not force-associated.
            proof={"photo": proof.get("photo")}
        ratings={**proof.get("stats",{}),**ratings}
        # Prefer fresh source values for supplied fields; keep richer earlier evidence for gaps.
        for key,value in row.get("stats",{}).items():
            if key in STATS and isinstance(value,(int,float)) and 0<=value<=10:ratings[STATS[key]+" rating / 10"]=value
        specs.update(row.get("specifications",{}))
        for label, value in proof.get("facts",{}).items():
            if label == "Real-life inspiration" and "Based on" in specs:continue
            specs.setdefault(label,value)
        if proof.get("locations"):
            # Prefer structured evidence and exact map links over old unstructured notes.
            merged = {}
            retained=[]
            for place in places:
                desc=place["description"].casefold()
                if desc.startswith(("cheat:", "steal: steal from traffic")):continue
                if any(token in desc for token in ("mission", "chapter", "randy")):place={**place,"spoiler":True}
                retained.append(place)
            for place in [*proof["locations"],*retained]:
                merged.setdefault(normal(place["description"]), place)
            places=list(merged.values())
        exact_photo=reviewed_photo(src,proof.get("photo"))
        notes=[*notes,*proof.get("notes",[])]
        picture=photos.get(src) or exact_photo
        source_level="individual" if proof.get("reviewed") or row.get("detail") or row.get("detail_reviewed") else ("dataset" if row.get("specifications") or row.get("locations") else "index")
        summary=f"{name} is listed in the GTA Town vehicle catalogue. Community-reported specifications and acquisition information are shown where available."
        if proof.get("reviewed"):
            vehicle_type=(row.get("type") or "vehicle").casefold()
            summary=f"{name} is a {vehicle_type} in the {group} class." if group!="Unclassified" else f"{name} is listed as a {vehicle_type} in GTA VI."
            inspiration=specs.get("Real-life inspiration") or specs.get("Based on")
            if inspiration:summary+=f" Its design is documented as being based on the {inspiration}."
            if specs.get("Registration cost") or specs.get("Sell value"):summary+=" Listed amounts refer to registration or resale, not dealership purchase."

        summary=row.get("summary") or summary
        if row.get("free_spawn") is True:specs["Free spawn"]="Listed by GTA Town as free to take; registration or other requirements may apply."
        facts=[["Manufacturer",maker or "Not documented"],["Class",group]]
        if row.get("type"):facts.append(["Vehicle type",row["type"]])
        facts.extend([str(k),str(v)] for k,v in specs.items() if v is not None and v!="")
        card=row.get("card") or {}
        card_url=card.get("url","")
        card_source=card.get("source","")
        licensed=card_source.startswith("https://gtatown.com/creators/graphics/") and (card_url.startswith("https://tiles.gtatown.com/creators/graphics/") or card_url=="vehicle-card:"+src)
        sources=[url]+([CROSSCHECK[src]] if src in CROSSCHECK else [])
        reference=proof.get("crosscheck","")
        if reference.startswith(("https://www.gtabase.com/gta-6/vehicles/", "https://www.gtabase.com/gta-6/map/?feature=")) and reference not in sources:sources.append(reference)
        result[slug]={**(old or {}),"slug":slug,"path":path,"title":name,"category":"veiculos-armas","kind":"vehicles","subtitle":group,"sub_group":group,"manufacturer":maker,"summary":summary,"image":card_url if licensed else ("boat" if row.get("type")=="boat" or group=="Watercraft" else "car"),"image_credit":card_source if licensed else None,"verified":"community","published":True,"retired":False,"checked_at":"2026-12-03","sources":sources,"stats":ratings,"facts":facts,"items":[],"vehicle_source":url,"vehicle_source_slug":src,"vehicle_photo":picture,"vehicle_detail_level":source_level,"vehicle_locations":places,"vehicle_notes":notes,"vehicle_type":row.get("type"),"vehicle_source_updated":row.get("source_updated"),"vehicle_free_spawn":row.get("free_spawn"),"order":old.get("order",10000+i) if old else 10000+i}
        paths.add(path)
    return list(result.values())
