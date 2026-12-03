"""Build-time import of licensed GTA Town data and CC BY 4.0 artwork.
The checked-in connector snapshot is retained if an upstream download fails.
GTABase is not scraped or republished.
"""
import json
import re
import shutil
import tempfile
import urllib.request
import zipfile
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
DATA=ROOT/"backend/data"
SNAPSHOT=DATA/"gtatown_vehicles.json"
OUTPUT=DATA/"gtatown_vehicles_generated.json"
PUBLIC=ROOT/"frontend/public/vehicle-cards"
DATA_URL="https://gtatown.com/creators/data/vehicles.json"
PACK="https://tiles.gtatown.com/creators/graphics/bundles/vehicle-stat-cards.zip?dl=1"
ORIGIN="https://gtatown.com/garage/vehicles/"
PACK_CREDIT="https://gtatown.com/creators/graphics/pack-vehicle-stat-cards"

def fetch(url,target):
    req=urllib.request.Request(url,headers={"User-Agent":"LeonidaCompanion/1.0"})
    with urllib.request.urlopen(req,timeout=35) as r,target.open("wb") as w:
        shutil.copyfileobj(r,w)

def records(doc):
    if isinstance(doc,list):
        return doc if doc and isinstance(doc[0],dict) else []
    if not isinstance(doc,dict):return []
    for key in ("entries","vehicles","records","data","rows","items"):
        value=doc.get(key)
        if isinstance(value,list) and value and isinstance(value[0],list):
            cols=doc.get("columns") or doc.get("fields")
            if isinstance(cols,list) and all(isinstance(c,str) for c in cols):
                return [dict(zip(cols,row)) for row in value]
        if isinstance(value,(dict,list)):
            found=records(value)
            if found:return found
    return []

def pick(r,*names):
    keys={re.sub(r"[^a-z0-9]","",str(k).lower()):v for k,v in r.items()}
    for n in names:
        v=keys.get(re.sub(r"[^a-z0-9]","",n.lower()))
        if v is not None and v!="":return v
    return None

def as_text(v):
    if isinstance(v,bool):return "Yes" if v else "No"
    if isinstance(v,(str,int,float)):return str(v)
    if isinstance(v,list):return "; ".join(filter(None,(as_text(x) for x in v)))
    if isinstance(v,dict):return "; ".join(f"{k}: {as_text(x)}" for k,x in v.items() if as_text(x))
    return ""

def normalize(raw,known):
    slug=pick(raw,"slug","id","vehicleSlug")
    url=pick(raw,"url","sourceUrl","pageUrl","link")
    if isinstance(url,str) and url.startswith(ORIGIN):slug=url[len(ORIGIN):].strip("/")
    if not isinstance(slug,str) or not re.fullmatch(r"[a-z0-9-]+",slug):return
    if pick(raw,"spoiler","storySpoiler","isSpoiler") in (True,"true","yes",1):return
    old=known.get(slug,{})
    name=pick(raw,"name","title","vehicleName") or old.get("name")
    if not isinstance(name,str) or not name.strip():return
    if url and url not in (ORIGIN+slug,"/garage/vehicles/"+slug):return
    row={"slug":slug,"name":name,"url":ORIGIN+slug}
    summary=pick(raw,"summary","description")
    if isinstance(summary,str) and summary.strip():row["summary"]=summary.strip()
    for key,names in {"manufacturer":("manufacturer","maker","brand"),"vehicleClass":("vehicleClass","class","category"),"type":("type","vehicleType")}.items():
        val=pick(raw,*names)
        if isinstance(val,str) and val.strip():row[key]=val
    ratings=pick(raw,"stats","statistics","ratings","performance")
    ratings=ratings if isinstance(ratings,dict) else {}
    row["stats"]={}
    for k,names in {"speed":("speed","speedRating"),"acceleration":("acceleration","accel"),"handling":("handling","asphaltHandling"),"offroad":("offroad","offRoadHandling"),"strength":("strength",)}.items():
        val=pick(ratings,*names)
        if val is None:val=pick(raw,*names)
        try:
            n=float(val)
            if 0<=n<=10:row["stats"][k]=n
        except (ValueError,TypeError):pass
    specs={}
    for label,keys in {
        "Real-life inspiration":("basedOn","realLife","realLifeCounterpart","realLifeModel","realWorld"),
        "Seats":("seats","seatCount"),"Drivetrain":("drivetrain","driveTrain","drive"),
        "Price":("price","storyModePrice","cost"),"Registration cost":("registrationCost","registerPrice"),
        "Sell value":("sellValue","sellPrice"),"Registration":("canBeRegistered","registerable","registrable"),
        "Security":("security","securityLevel"),"Tracker":("tracker","trackerType"),
        "Storage":("storage","trunkCapacity"),"Weight":("weight","mass"),"Gears":("gears","gearCount"),
        "Model year":("modelYear","year"),"Style":("style",),"Era":("era",),"Condition":("condition","bodyCondition"),
        "Customization":("customization","modShop","specialist"),"Edition":("edition","editions"),
        "Mode":("mode","modes"),"Unlock":("unlock","unlockCondition"),"Base model":("baseModel","baseVehicle"),
        "Set":("standoutSet","set"),"Top speed":("topSpeed","topSpeedMph","topSpeedKph")
    }.items():
        val=pick(raw,*keys)
        if val is not None and as_text(val):specs[label]=as_text(val)
    # Retain the source's explicit measurement unit.
    if pick(raw,"topSpeedMph") is not None:specs["Top speed"]=str(pick(raw,"topSpeedMph"))+" mph"
    elif pick(raw,"topSpeedKph") is not None:specs["Top speed"]=str(pick(raw,"topSpeedKph"))+" km/h"
    if specs:row["specifications"]=specs
    places=[]
    for field in ("locations","howToGet","acquisition","spawns","whereToFind","location","spawnLocations","obtain"):
        val=pick(raw,field)
        if val is None:continue
        for item in val if isinstance(val,list) else [val]:
            description=as_text(item)
            if not description:continue
            link=pick(item,"mapUrl","url","mapLink") if isinstance(item,dict) else None
            rec={"description":description}
            if isinstance(link,str) and link.startswith("https://gtatown.com/"):rec["url"]=link
            if rec not in places:places.append(rec)
    if places:row["locations"]=places
    return row

def main():
    known={r["slug"]:r for r in json.loads(SNAPSHOT.read_text(encoding="utf-8"))["vehicles"]}
    updated={}
    with tempfile.TemporaryDirectory() as tmp:
        tmp=Path(tmp)
        try:
            fetch(DATA_URL,tmp/"vehicles.json")
            parsed=records(json.loads((tmp/"vehicles.json").read_text(encoding="utf-8")))
            print("GTA Town export rows:",len(parsed))
            for raw in parsed:
                row=normalize(raw,known)
                if row:updated[row["slug"]]=row
            print("Validated identities from licensed export:",len(updated))
            if len(updated)<100:
                print("::warning::Vehicle export schema not recognized; retaining connector snapshot.")
                updated={}
        except Exception as exc:
            print(f"::warning::GTA Town export unavailable: {exc}")
        try:
            fetch(PACK,tmp/"cards.zip")
            with zipfile.ZipFile(tmp/"cards.zip") as z:
                PUBLIC.mkdir(parents=True,exist_ok=True)
                count=0
                for member in z.infolist():
                    m=re.fullmatch(r"stat-card-vehicle-([a-z0-9-]+)-1440\.png",Path(member.filename).name)
                    if not m or member.file_size>5_000_000:continue
                    slug=m.group(1)
                    if slug not in known and slug not in updated:continue
                    with z.open(member) as r,(PUBLIC/(slug+".png")).open("wb") as w:shutil.copyfileobj(r,w)
                    updated.setdefault(slug,{"slug":slug})["card"]={"url":"vehicle-card:"+slug,"source":PACK_CREDIT,"license":"CC BY 4.0"}
                    count+=1
                print("Matched licensed vehicle artwork:",count)
        except Exception as exc:
            print(f"::warning::Artwork pack unavailable: {exc}")
    OUTPUT.write_text(json.dumps({"vehicles":list(updated.values())},ensure_ascii=False),encoding="utf-8")

if __name__=="__main__":main()
