"""Named underwater discoveries, Kenton site clears, and their separate item rosters."""
import re
from mission_guides import add_evidence

BASE = "https://www.powerpyx.com/gta-6-"
DISCOVERY = BASE + "all-underwater-discoveries-locations/"
KENTON = BASE + "all-kenton-sets-locations-search-the-dive-sites/"
COMPLETION = BASE + "100-completion-checklist-guide/"
GUIDE = "diving-roadmap"
DIVE = "activity-scuba-diving"
QUEST = "search-the-dive-sites"

# Names as shown in the in-game exploration list; no inferred map coordinates.
DISCOVERIES = {
 "Mariana County": """Burg Facility 1
Wrecked Galleon
Downed Private Jet
Coral Farm
Nuestra Señora de las Ética Laxa
Nuestra Señora de la Noche
Sunken Fishing Vessel
Nuestra Señora Lujuriosa
Urca de Cinco Torres
Wrecked Submarine
Urca de Santa Sierra
Burg Facility 5
Sunken Passenger Jet
Old Shipwreck
Submerged Fishing Boat
Freighter Wreck
Sunken Helicopter
Wrecked Sailing Ship
Sunken Yacht
Sailboat Wreck
Sunken Fighter Plane
Nuestra Señora del Ocio
Underwater Hotel
Trolley Car Reefs
Burg Facility 4
Leonida Bay Carcass
Bobcat Key Carcass
Aquatic Bones
Capri Sound Carcass""",
 "Kelly County":"Burg Facility 3\nSelfie Circle",
 "Vice-Dale County":"Kraken Sculpture",
 "Leonard County":"Burg Facility 2",
}
SETS = (
 ("Nuestra Señora de la Ética Laxa","Ancient Snuff Box|Battered Doubloon|Ceremonial Spoon|Golden Chalice|Golden Pendant",
  "nuestra-se-ora-de-la-tica-laxa-treasure","Nuestra Señora de las Ética Laxa"),
 ("Nuestra Señora de la Noche","Antique Candlestick|Dragon Pipe|Ivory Saint|Pewter Gauntlet|Purple Gemstone|Serpentine Statue|Stained Doubloon",
  "nuestra-se-ora-de-la-noche-treasure-1-7","Nuestra Señora de la Noche"),
 ("Urca de Cinco Torres","Ancient Ceremonial Mask|Ceremonial Plate|Golden Glove|Jade-Eye Cup|Rusty Doubloon|Sacred Necklace",
  "urca-de-cinco-torres-treasure-key-lento","Urca de Cinco Torres"),
 ("Nuestra Señora Lujuriosa","Ceremonial Bowl|Ceremonial Knife|Golden Llama|Golden Statuette|Jade-Lobe Tankard|Shiny Doubloon",
  "nuestra-se-ora-lujuriosa-treasure-key-lento","Nuestra Señora Lujuriosa"),
 ("Urca de Santa Sierra","Brass Spyglass|Dividing Compass|Ornate Pocket Watch|Santa Sierra Bell|Silver Hip Flask|Worn Doubloon",
  "urca-de-santa-sierra-treasure","Urca de Santa Sierra"),
 ("Bobcat Dive Site","Captain’s Whistle|Pirate’s Buckle|Ivory Sundial|Astrolabe|Ceramic Pirate|Naval Hourglass",None,None),
 ("Belpoint Strait","Avian Plate|Ancient Ingot|Golden Fish|Lover’s Grail|Ancient Bracelet",None,None),
)

def enrich_diving(entries, record, slugify):
    known = {e["slug"]:e for e in entries}
    paths = {e["path"] for e in entries}
    public = {key:e for key,e in known.items() if e.get("published") and not e.get("retired")}

    def update(e, facts, sources, refs=(), **kw):
        e.update(kw)
        e["diving_refs"] = list(dict.fromkeys(key for key in (GUIDE,*refs) if key != e["slug"] and key))
        add_evidence(e,facts=facts,sources=sources)

    def create(category, slug, title, summary, group, **kw):
        path = ("/guides/" if category=="guias" else "/collectibles/")+slug
        assert slug not in known and path not in paths,(slug,path)
        e = record(category,slug,title,summary,"boat",group,"community",path=path,published=True,
                   spoiler=False,order=920,**kw)
        entries.append(e)
        known[slug] = public[slug] = e
        paths.add(path)
        return e

    discovery_keys={}
    for county,raw in DISCOVERIES.items():
        for label in raw.splitlines():
            exact = [e for e in public.values() if e["category"]=="collectibles" and
                     slugify(e["title"])==slugify(label) and e.get("source_county")==county and
                     not e.get("waink_set") and e.get("source_type","").lower() in {"underwater discovery","underwater find"}]
            assert len(exact)<=1,(label,exact)
            slug="underwater-discovery-"+slugify(label)
            e=exact[0] if exact else create("collectibles",slug,label,
                 f"Named underwater discovery in {county}. Use the in-game map and the source’s location reference; an exact Hub pin is not assigned.",
                 "Underwater discoveries")
            discovery_keys[label]=e["slug"]
            update(e,[("County",county),("To register","Approach the discovery below the surface in GTA VI. Digging up loot is not required for this discovery counter."),
                      ("100%","Visit all 33 named underwater discoveries.")],
                   [DISCOVERY,COMPLETION],[DIVE],diving_kind="Underwater discoveries",diving_county=county)
    assert len(discovery_keys)==33

    def normalize(x):
        return slugify(x.replace("’","'")).replace("dubloon","doubloon")
    set_totals={}
    for idx,(site,names,legacy,discovery) in enumerate(SETS):
        slug="kenton-set-"+normalize(site)
        names=names.split("|")
        discovery_slug=discovery_keys.get(discovery)
        stage = "After Island Dreams, follow the purple chest markers." if idx<2 else (
            "After Kenton’s early check-in, follow the next set of purple chest markers when they become available." if idx<5 else
            "Among the later sites unlocked after Maritime Dispute and the preceding hand-ins.")
        e=create("collectibles",slug,site,f"Kenton treasure set with {len(names)} objects. A site visit alone does not clear the set.","Kenton sets")
        links=[]
        for name in names:
            matches=[p for p in public.values() if p["category"]=="collectibles" and
                     p.get("sub_group")=="Treasure" and re.match(r"^(.+) \((.+)\)$",p["title"]) and
                     [normalize(x) for x in re.match(r"^(.+) \((.+)\)$",p["title"]).groups()]==[normalize(name),normalize(site)]]
            assert len(matches)<=1,(name,site,[p["slug"] for p in matches])
            item=matches[0] if matches else create("collectibles","kenton-treasure-"+normalize(site)+"-"+normalize(name),name,
                 f"One of Kenton’s treasures at {site}. An exact Hub pin has not been verified.","Kenton treasures")
            update(item,[("Dive set",site),("Registration","Use the in-game metal detector and recover this piece. The individual item is not a full set clear.")],
                   [KENTON],[slug,QUEST],diving_kind="Kenton treasures",diving_site=site)
            links.append(item["slug"])
        update(e,[("Access",stage),("Items in this set",str(len(links))),("Site clear","Recover all pieces and follow Kenton’s hand-in instructions. Check Progress → Contacts → Kenton Rees."),
                  ("100%","Any five complete sets count; not five items or five visits.")],
               [KENTON,COMPLETION],[*links,legacy,discovery_slug,QUEST],diving_kind="Kenton sets",diving_site=site)
        if legacy:
            update(public[legacy],[("Map marker","Legacy reference for this set. Mark the linked dossier rather than counting a second set.")],[KENTON],[slug,discovery_slug])
        if discovery_slug:
            d=public[discovery_slug]
            update(d,[("Overlapping treasure set","The named wreck is also used by Kenton. A visit and a full set clear remain separate goals.")],
                   [KENTON,DISCOVERY],[DIVE,slug])
        set_totals[site]=len(links)
    assert len(set_totals)==7 and sum(set_totals.values())==41

    for p in tuple(public.values()):
        slug=p["slug"]
        if slug.startswith("underwater-find-"):
            kenton="kenton" in p["title"].lower()
            update(p,[("Map scope","Legacy marker without an independently matched named set. It is not a separate set clear." if kenton else
                                   "Legacy marker without an exact match to the named in-game roster. It does not add a separate discovery.")],
                   [KENTON if kenton else DISCOVERY])
        elif slug in {"scuba-gear","scuba-gear-hidden-package-148","cash-box-and-scuba-gear-garage"}:
            update(p,[("Equipment scope","This is an equipment pickup, not an underwater discovery or Kenton set. The activity guide explains the difference.")],[DISCOVERY],[DIVE])
    for slug,facts,source,links in (
        (DIVE,[("Exploration","Visit all 33 named underwater spots for 100%."),("Treasure","Kenton uses a separate 5-of-7 set quota, not individual finds.")],[DISCOVERY,KENTON],[QUEST]),
        (QUEST,[("Starts after","Island Dreams. The tutorial wreck does not count among the seven sets."),("Progress","Recover all pieces at a marked site. Follow Kenton’s hand-in and story prompts to unlock later sites.")],[KENTON],["island-dreams","check-in-with-kenton","maritime-dispute"]),
        ("kenton-rees",[("Exploration contact","Track Shipwrecks Cleared under Contacts → Kenton Rees. Later sets return after story progress.")],[KENTON],[QUEST]),
        ("kenton-s-shop",[("Treasure hand-in","Return the recovered items to Kenton as the quest requests.")],[KENTON],[QUEST]),
        ("island-dreams",[("After the mission","Unlock the in-game metal detector and the first marked treasure sites. The lesson wreck itself is not a set clear.")],[KENTON],[QUEST]),
        ("check-in-with-kenton",[("Next step","After checking in, watch for the next purple chest markers; story progress can delay access.")],[KENTON],[QUEST]),
        ("maritime-dispute",[("Later sites","Kenton can mark Bobcat and Belpoint after this mission and the previous hand-ins.")],[KENTON],[QUEST]),
        ("hidden-13",[("Trophy scope","Finish Kenton’s questline and return the final treasures. The 100% quota of five sets is not the final hand-in.")],[KENTON],[QUEST]),
        ("underwater-discoveries",[("Separate objectives","Progress for this challenge is not the same as the 33-discovery completion quota.")],[DISCOVERY],[DIVE]),
        ("underwater-treasures",[("Separate objectives","Recover individual items for treasure progress, but finish complete sites for Kenton’s 5-of-7 completion goal.")],[KENTON],[QUEST]),
    ):
        if slug in public:
            update(public[slug],facts,source,links)
    g=create("guias",GUIDE,"Underwater exploration and Kenton roadmap",
             "Separate the 33 named discoveries, seven sets and 41 treasure pieces, and avoid counting the tutorial wreck.","Progress guides")
    update(g,[("Underwater discoveries","Visit all 33 named sites; you do not need to dig for the discovery goal."),
              ("Kenton sets","Finish any five of seven for 100%. Clear all items per site rather than only approaching the marker."),
              ("Quest finish","Complete the later set of sites and bring the treasures back to Kenton."),
              ("Map","Generic legacy pins remain visible but are not matched by guesswork. Compare names under Exploration on the in-game map.")],
           [DISCOVERY,KENTON,COMPLETION],[DIVE,QUEST])
    return entries
