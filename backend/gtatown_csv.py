"""Lossless import of the exact user-provided GTA Town CSV snapshots."""
import csv
import hashlib
import re
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).parent / "data" / "gtatown_csv"
MANIFEST = {
  "locations": [
    2889,
    "6968175cd46d9c4d95f5db024be9eb22cd807b6bfcef8556da126c32c99564dd"
  ],
  "collectibles": [
    4021,
    "52bd48e8ed743b9a6d766181e584a5a6695943fa88dba9a7edd28d0417fe26c0"
  ],
  "missions": [
    197,
    "9eaaa2eba9d0bbe79a063e8846dd7370a94c44050c13d0e03bedda317700821e"
  ],
  "challenges": [
    80,
    "90eff33209a1fbb52b7b5acb73056e22b9eea3dfc89692b8db37a5bb620ab71c"
  ],
  "weapons": [
    202,
    "778c2c7e44eda9d09a466f4a853f3d7cd89778aa6ddc69b3ffd2d15edbedc339"
  ],
  "vehicles": [
    560,
    "122542c81f3b3161648cfc1221b17544329bb07600bb1ea04568b0d9496ee727"
  ],
  "vehicles-enriched": [
    560,
    "5b37d96ce3ba75e1f891efe770b6c8ea8bc561c793f79b1dd86e5eae60a80d51"
  ],
  "trophies": [
    55,
    "97ad242ac7efd79828dda95b91fa555a3bea013f8168e33f172c1160cd6a7f7a"
  ],
  "cheats": [
    61,
    "0f8ebe769e6bd80c64a12096502b97462076a83729b8084dfb62ebbed58584ee"
  ]
}
ORIGIN = "https://gtatown.com/"
PREFIX = {"vehicles":"garage/vehicles/", "weapons":"garage/weapons/", "missions":"track/missions/",
          "trophies":"track/trophies/", "challenges":"challenges/", "locations":"locations/",
          "collectibles":"locations/", "cheats":"cheats/"}
CHECKED = "2026-12-03"

def read_source(name):
    count,digest=MANIFEST[name]
    path=ROOT/(name+".csv")
    raw=path.read_text(encoding="utf-8-sig").rstrip("\n")
    assert hashlib.sha256(raw.encode()).hexdigest()==digest, f"Source changed: {name}"
    with path.open(encoding="utf-8-sig",newline="") as stream:
        rows=list(csv.DictReader(stream))
    assert len(rows)==len({r["slug"] for r in rows})==count, name
    for row in rows:
        slug=row["slug"]
        expected=ORIGIN+PREFIX[name.replace("-enriched","")]+slug
        special=name=="locations" and row["url"]==ORIGIN+"map?m="+slug
        assert re.fullmatch(r"[a-z0-9-]+",slug) and (row["url"]==expected or special), (name,slug)
    return rows

def sources():
    data={name:read_source(name) for name in MANIFEST}
    original={r["slug"]:r for r in data["vehicles"]}
    enriched={r["slug"]:r for r in data.pop("vehicles-enriched")}
    assert original.keys()==enriched.keys()
    for slug,row in original.items():
        newer=enriched[slug]
        assert all(row[k]==newer[k] for k in row if k!="real_life"), slug
        original[slug]={**row,**{k:v for k,v in newer.items() if v!=""}}
    data["vehicles"]=list(original.values())
    assert len({r["url"] for rows in data.values() for r in rows})==8065
    return data

def norm(value):
    return "".join(c for c in unicodedata.normalize("NFKD",str(value)).casefold() if c.isascii() and c.isalnum())

def scope(e,name):
    if name in ("vehicles","weapons"):return e.get("kind")==name
    return e.get("category") in {"missions":("story-missions","side-missions"),"trophies":("trofeus",),"challenges":("challenges",),
        "locations":("locations","districts","propriedades","style-stores"),"collectibles":("collectibles","colecionaveis","secrets","easter-eggs")}.get(name,())

def facts_for(old,additions):
    aliases={"basedon":"reallifeinspiration","reallifemodel":"reallifeinspiration","clipsize":"magazinecapacity"}
    def key(label):
        n=norm(label)
        return aliases.get(n,n)
    out={}
    for pair in old.get("facts",[]):
        if len(pair)==2 and pair[1] not in ("",None):out[key(pair[0])]=list(pair)
    for label,value in additions:
        if value is not None and value!="":out[key(label)]=[label,str(value)]
    return list(out.values())

def merge_csv(entries):
    data=sources()
    by_id={e["slug"]:e for e in entries}
    paths={e["path"]:e["slug"] for e in entries if e.get("published")}
    claimed=set()
    original=list(entries)
    for name,rows in data.items():
        if name=="cheats":continue
        candidates=[e for e in original if scope(e,name)]
        exact,titles=defaultdict(list),defaultdict(list)
        row_ids={row["slug"] for row in rows}
        row_urls={row["url"] for row in rows}
        for e in candidates:
            urls=set(e.get("sources",[]))
            urls.update(e[k] for k in ("gtatown_source","vehicle_source","weapon_source") if e.get(k))
            for url in urls & row_urls:exact[url].append(e)
            titles[norm(e["title"])].append(e)
        source_titles=Counter(norm(row["name"]) for row in rows)
        for index,row in enumerate(rows):
            source_id,url,title=row["slug"],row["url"],row["name"]
            matches=list(exact.get(url,[]))
            direct=by_id.get(source_id)
            if direct and scope(direct,name) and name not in ("locations","collectibles"):matches.append(direct)
            if name not in ("locations","collectibles") and source_titles[norm(title)]==1:
                matches.extend(e for e in titles[norm(title)] if e["slug"] not in row_ids or e["slug"]==source_id)
            matches=list({e["slug"]:e for e in matches if e["slug"] not in claimed}.values())
            matches.sort(key=lambda e:(not e.get("published"),e not in exact.get(url,[]),e["slug"]!=source_id))
            old=matches[0] if matches else {}
            if name in ("vehicles","weapons"):
                category,kind,group,image,route="veiculos-armas",name,row["class"] or "Unclassified","car" if name=="vehicles" else "crew",name
            elif name=="missions":
                category="side-missions" if row["chapter"].startswith("Side:") else "story-missions"
                kind,group,image,route=None,row["chapter"] or "Missions","crew","side-missions" if category=="side-missions" else "missions"
            elif name=="trophies":
                category,kind,group,image,route="trofeus",None,row["grade"].title(),"hero","trophies"
            elif name=="challenges":
                category,kind,group,image,route="challenges",None,row["category"].title(),"guide","challenges"
            else:
                category,kind,image,route=name,None,"map",name
                group=row["type"] or row["category"]
                if name=="collectibles":group={"Collectible card":"Cards","Hidden package":"Stashes"}.get(group,group)
            slug=old.get("slug",source_id)
            if not old and slug in by_id:slug=name+"-"+source_id
            path=old.get("path") if old.get("published") and not old.get("retired") else "/"+route+"/"+slug
            assert not (path in paths and paths[path]!=slug) and not (slug in by_id and not old), (name,source_id,slug,path)
            claimed.add(slug)
            summary=row.get("summary") or row.get("description") or row.get("requirement")
            if not summary:summary=" · ".join(v for v in (row.get("type") or row.get("category"),row.get("area"),row.get("county")) if v)
            e={**old,"slug":slug,"path":path,"title":title,"category":category,"subtitle":group,"sub_group":group,
               "summary":summary,"image":old.get("image") or image,"verified":"community","published":True,"retired":False,
               "checked_at":CHECKED,"sources":list(dict.fromkeys([url,*old.get("sources",[])])),"items":old.get("items",[]) if old.get("published") else [],
               "order":index,"gtatown_source":url,"source_dataset":name,"source_id":source_id,"source_fields":row}
            e["spoiler"]=row["spoiler"]=="true" if "spoiler" in row else bool(old.get("spoiler") or row.get("category")=="Secrets")
            additions=[]
            if kind:
                e["kind"]=kind
                e["manufacturer"]=row["manufacturer"] or old.get("manufacturer","")
                additions += [("Manufacturer",e["manufacturer"]),("Class",group)]
                stat_labels={"speed":"Speed","acceleration":"Acceleration","handling":"Handling","offroad":"Off-road","strength":"Strength"} if name=="vehicles" else {"damage":"Damage","fire_rate":"Fire rate","accuracy":"Accuracy","range":"Range"}
                stats={k:v for k,v in old.get("stats",{}).items() if isinstance(v,(int,float)) and not isinstance(v,bool) and 0<=v<=10}
                for key,label in stat_labels.items():
                    if row[key]:
                        value=float(row[key])
                        assert 0<=value<=10,(source_id,key)
                        stats[label+" rating / 10"]=value
                e["stats"]=stats
                additions += [("Real-life inspiration",row["real_life"]),("Edition",row["edition"]),("Price",row["price"])]
                if name=="vehicles":
                    e.update(vehicle_source=url,vehicle_source_slug=source_id,vehicle_type=row["type"],vehicle_source_updated=CHECKED)
                    e.setdefault("vehicle_locations",[])
                    e.setdefault("vehicle_notes",[])
                    e.setdefault("vehicle_detail_level","dataset")
                    additions += [("Vehicle type",row["type"]),("Seats",row["seats"]),("Drivetrain",row["drivetrain"]),("Top speed",row["top_speed_mph"]+" mph" if row["top_speed_mph"] else ""),("Mode",row["mode"])]
                else:
                    e.update(weapon_source=url,weapon_source_slug=source_id)
                    additions += [("Magazine capacity",row["clip_size"]),("Unlock",row["unlock"]),("Attachments",row["attachments"])]
                    places=list(old.get("weapon_locations",[]))
                    if row["unlock"] and not any(p.get("description")==row["unlock"] for p in places):places.append({"description":row["unlock"]})
                    e["weapon_locations"]=places
            elif name=="missions":
                chapter=re.search(r"Chapter (\d+):",row["chapter"])
                e.update(chapter=int(chapter.group(1)) if chapter else None,mission_kind="Side mission" if category=="side-missions" else "Story task" if "(story task)" in row["chapter"] else "Story mission")
                additions += [("Chapter",row["chapter"]),("Protagonist",row["protagonist"]),("Source order",row["order"]),("Mission type",e["mission_kind"])]
            elif name=="trophies":
                e.update(tier=group)
                additions += [("Grade",row["grade"]),("Gamerscore",row["gamerscore"]),("Hidden",row["hidden"]),("Missable",row["missable"])]
            elif name=="challenges":
                additions += [("Category",row["category"]),("Requirement",row["requirement"]),("Target",row["target"]),("Missable",row["missable"]),("Quick win",row["quick_win"])]
            else:
                e.update(source_category=row["category"],source_type=row["type"],source_set=row["set"],source_area=row["area"],source_county=row["county"],
                         source_map={"x":row["map_x"],"y":row["map_y"],"coordinate_system":"GTA Town native map coordinates","url":url})
                additions += [("Source category",row["category"]),("Type",row["type"]),("Set",row["set"]),("Number",row["number"]),("Area",row["area"]),("County",row["county"]),("Source map X",row["map_x"]),("Source map Y",row["map_y"])]
            if "spoiler" in row:additions.append(("Story spoiler",row["spoiler"]))
            e["facts"]=facts_for(old,additions)
            by_id[slug]=e
            paths[path]=slug
            for alias in matches[1:]:
                if alias["slug"] not in claimed and alias["slug"] not in row_ids and alias.get("published"):
                    by_id[alias["slug"]]={**alias,"published":False,"retired":True,"verified":"archived","canonical_path":path}
    result=list(by_id.values())
    for e in result:
        if e.get("category")=="missoes" and e.get("published"):
            count=sum(x.get("source_dataset")=="missions" and x.get("mission_kind")=="Story mission" and x.get("chapter")==e.get("chapter") for x in result)
            e["total"]=count
            e["summary"]=f"GTA Town lists {count} story missions in this chapter. Story tasks and side missions have their own records."
    # Keep physical point records separate from equipment identities. Only exact,
    # unique normalized names provide enough evidence to create a relationship.
    gear=defaultdict(list)
    for e in result:
        if e.get("published") and not e.get("retired") and e.get("kind") in ("vehicles","weapons"):
            gear[(e["kind"],norm(e["title"]))].append(e)
    for marker in result:
        if marker.get("source_dataset")!="collectibles":continue
        kind={"Free cars":"vehicles","Weapons":"weapons"}.get(marker.get("source_category"))
        if not kind:continue
        matched=gear.get((kind,norm(marker["title"])),[])
        if len(matched)!=1:continue
        e=matched[0]
        marker["related_equipment_path"]=e["path"]
        marker["related_equipment_spoiler"]=bool(e.get("spoiler"))
        label=" · ".join(v for v in (marker.get("source_area"),marker.get("source_county")) if v)
        location={"description":(label or marker["title"])+" (GTA Town map record)",
                  "source":marker["gtatown_source"],"guide":marker["path"],"spoiler":bool(marker.get("spoiler"))}
        field="vehicle_locations" if kind=="vehicles" else "weapon_locations"
        spots=e.setdefault(field,[])
        if not any(x.get("source")==location["source"] for x in spots):spots.append(location)
    assert_coverage(result,data)
    return result

def assert_coverage(entries,data=None):
    data=data or sources()
    active=[e for e in entries if e.get("published") and not e.get("retired")]
    assert len({e["slug"] for e in active})==len(active), "Duplicate public slug"
    assert len({e["path"] for e in active})==len(active), "Duplicate public path"
    imported=[e for e in active if e.get("source_dataset")]
    actual={e["gtatown_source"]:e for e in imported}
    assert len(actual)==len(imported)==8004, "Duplicate or missing source dossier"
    for name,rows in data.items():
        if name=="cheats":continue
        for row in rows:
            e=actual.get(row["url"])
            assert e and e["source_fields"]==row and e["source_dataset"]==name, (name,row["slug"])
            assert row["url"] in e["sources"]
    return Counter(e["source_dataset"] for e in imported)
