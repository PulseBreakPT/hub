"""Gameplay-confirmed WAiNK roster, separate from other things the phone can scan."""
from collections import Counter
from mission_guides import add_evidence

BASE = "https://www.powerpyx.com/gta-6-"
OVERVIEW = BASE + "all-waink-scan-locations/"
AHOL = BASE + "all-ahol-street-art-locations-geographies-of-trash/"
MURALS = BASE + "all-1010-mural-locations/"
TAGS = BASE + "all-no-flusher-tag-utility-markings-locations/"
BILLBOARDS = BASE + "all-peewees-billboard-locations/"
TAG_MAP = "https://www.gtabase.com/gta-6/map/?feature=waink-noflusher#waink-curiosity-"
TAG_FIELD_GUIDE = "https://holdtoreset.com/gta-6-no-flusher-tags-all-15-locations/"
PC = "https://www.pcgamer.com/games/grand-theft-auto/gta-6-truffade-thrax-andrew-node-no-flusher/"
ROAD = "waink-scan-roadmap"
TROPHY = "trofeu-you-wainker"

# In-game labels transcribed in firsthand gameplay guides; regions are guide areas, not pin coordinates.
SETS = {
 "Landmarks": ("landmark", BASE+"all-landmark-scan-locations/", """Old Goliath|Ambrosia
Vice City Sign|Three Toe Lake
Bonanza Giant|Bonanza
Bobcat Key Experimental Home|Bobcat Key
Lawton Co. Paper Mill|Moreau
Farmer Scrumpy's Apple Orchard|Manifest Canyon
IAA's Friends of Freedom|Downtown
Unidentified Building|Little Hardin Island
Thicc Herbie|Abismo Key
Riquezas Keys Radome|Riquezas Keys
Gellhorn Fun Fair|Port Gellhorn
Downtown Periscope|Downtown
St. Lucia Lighthouse|Little Hardin Island
Sky Ride|Emerald Springs
Pelican Valley Observation Tower|Grassrivers
Outlaw's Cabin|Moreau
Belpoint Lighthouse|Belpoint
Kalaga Lookout|Mount Kalaga National Park
Grayson Cairns|Mount Kalaga National Park
Hoffman Observatory|North Kelly County (Lummox border area in the play guide)
Dock Ring|Downtown
Grayson Assembly|Grayson
Wild Hog Point Radar Base|Wild Hog Point
Howe Dairy Farm's Big Udder|Emerald Springs
Badger R&D Tower|Key Lento
Aqua Stadium|Gloriana Key
Tucker's Citrus Farms Water Tower|Emerald Springs
Sahara Arena|Downtown
Fleeca Field|Rockridge
Tallaloko Amphitheater|Lake Tallaloko
Courtland Park Stadium|Catalan Key"""),
 "Curiosities": ("curiosity", BASE+"all-curiosities-scan-locations/", """Hovercraft Crash|Sandbars
Wreck of the Meerwunder|Featherstone Islands
Anti Sugar Residence|Ambrosia
Derelict Spy Vessel|Permit Keys
Camp Moonflower|Emerald River
Dead Sharks|Wetman Bay
Fossilized Prints|Moreau
Beach Party Site|Permit Keys
Fairy Lane|Southwest Lummox County
Mermaid Display|Catalan Key
Imperial Spanish Ruins|Moreau
Intriguing Substance|Lake Tallaloko
Halloween House|Capri
Christmas House|Key Lento
Dino Golf|Frogswater
Noflusher Homestead|Wetman Bay
Deserted Home|Emerald River
Lovers Lookout|Mount Kalaga National Park
Pet Cemetery|Grayson
Desert Island Piano|Shoeless Keys
Promotional Sand Vehicles|Ocean Beach
Belville Topiary|Belville
Abismo Key Carcass|Abismo Key
Wetman Bay Carcass|Wetman Bay
Goose Key Carcass|Mile Zero Air Station
C0-B8 Engine|Mac Alister Gold Mine
C0-B8 Debris|Featherstone Islands
C0-B8 Fairing|Featherstone Islands
Big Entrance|Dalton Island
Fingerpost|Permit Keys
Spaceship House|Ambrosia
Vibrant Pond|Cottonmouth Lake
Unidentified Animal Pen (UAP)|Watson Bay
Selkie Hole|Emerald Springs
Plunge Masters Deep Sea Chalet|Key Lento"""),
 "Sculptures": ("sculpture", BASE+"all-sculptures-scan-locations/", """Leonida Snow|Downtown
Gimme All Your Oil|Decor District
Flam Gummies|Panos Plaza
Grassrivers Visitor Center Statue|Shoeless Keys
Junkyard T-Rex|Tallaloko
Fatal Incursion Plaque|Key Lento
Triangler Sculpture|Corsair Key
Chariot to Valhalla|Southwest Lummox County
Monument of Leonida|Port Gellhorn
Mother Rushwood|Millport
Large Lure|Ocean Beach
Catalan Blvd Garden|Bayside
Colossus|Peacock Bay
Blanco Memorial|Salton Memorial Island
Buckskin Swamp Totem|Buckskin Swamp
Pixel Fountain|Tequesta
Thrillbilly Mascot|Frogswater
The Grand Turkey of Capri|Capri
Neptune Rises|Washington Beach
Vice Museum of Art Sculpture|Washington Beach
The Wonder Whale|Key Lento
Princes Robot Bubblegum Statue|Washington Beach
Monument of Leonidan Supremacy|Manifest Canyon"""),
}

TAG_HINTS = (
 "Check the pavement southeast of Nola in Ocean Beach.",
 "Search the pavement on the south side of the road leading to the beach east of Podium Sports.",
 "Search the Vice Beach end of the Waxman Island bridge.",
 "Look on the pavement east of Aural Expert near the Venus Fitness junction.",
 "Check the pavement outside Banana Hole Main Bar.",
 "Follow the road along the south side of the big park to its western end.",
 "Look west of Podium Sports, on the road towards the roundabout.",
 "Check the corner between Shorefront and Easy Electronics.",
 "Look at the beach car park north of Marshal’s Jewelry.",
 "Check the northern approach to the Oldby Island junction, opposite the Ron station.",
)
# Match existing pins by named landmarks or a shared source ID with corroborating
# gameplay. The alternate legacy pins remain outside the completion count.
MATCHED_TAGS = {
 "no-flusher-tag-01": ("Mariposa Avenue", "Washington Beach",
                        "Check the sidewalk by the tan-and-teal apartment building.", ()),
 "tootsie-katz-noflushers-tag-gtab-002": ("Tootsie Katz Shrimp House", "Ocean Beach",
                                      "Look down at the square utility cover by the outdoor tables on Cabega Street.", ()),
 "noflushers-tag-utility-markings": ("Jollies", "Ocean Beach",
                                      "Look beside the parking spaces outside the jewelry shop on Grape Street.",
                                      ("https://gtatown.com/locations/jollies",)),
 "noflushers-tag-utility-markings-waink-curiosity-060": ("The Wash Haus", "Washington Beach",
                                      "Aim at the round cover in the paving outside the building near Northside Avenue.",
                                      (TAG_MAP+"060","https://gtatown.com/locations/the-wash-haus")),
 "noflushers-tag-utility-markings-waink-curiosity-066": ("High Tide Hotel", "Washington Beach",
                                      "Check the sidewalk on the side street off Shorebeach Road beside the hotel.",
                                      (TAG_MAP+"066","https://gtatown.com/locations/high-tide-hotel")),
}
TAG_TOTAL = 15
BILLBOARD_HINTS = {
 "mariana-county": "At the divided highway east of Richardson Hunting Supplies, scan the west face.",
 "vice-dale": "Find the billboard south of the Balsero highway ramp, northwest of Ron Stop’n’Snack; scan the west face.",
 "leonard-county": "Near the northwest corner of Mount Hailes Country Club, look east of the road and scan the north face.",
 "lummox-county": "Follow the highway southeast of Grayson and scan the north face of the billboard on the west side.",
}
MURAL_HINTS = {
 "1010-mural-1-loophole-architecture-rockridge": "Take the Parlor Apartments elevator and shoot the round structure from the west side of the roof.",
 "1010-mural-2-compliance-theater-downtown": "Reach the theater roof, then use the southern antenna as a viewpoint.",
 "1010-mural-3-extraction-service-downtown": "Take the lobby elevator to the roof and look down to the west from the northwest corner.",
 "1010-mural-4-terms-and-conditions-crosstown-overpass": "Wait south of the Crosstown Mule City Line stop until the painted train stops in frame.",
 "1010-mural-5-privatized-pains-vice-beach-garage": "From the sidewalk northwest of Effluvia Bar, aim at the underside of the parking garage.",
}
HOW = "Open WAiNK on the in-game phone when nearby. Aim at the scan indicator and hold R1 on PS5 or RB on Xbox until it registers."
EXCLUDED = "This collection is separate from the 100 WAiNK Locations required by You WAiNKer! and 100% completion."


def enrich_waink(entries, record, slugify):
    known = {e["slug"]:e for e in entries}
    paths = {e["path"] for e in entries}
    public = {key:e for key,e in known.items() if e.get("published") and not e.get("retired")}

    def update(e, facts, sources, refs=(), **kw):
        e.update(kw)
        e["waink_links"] = list(dict.fromkeys(key for key in (ROAD,*refs) if key != e["slug"]))
        add_evidence(e,facts=facts,sources=sources)

    def create(category, slug, path, title, summary, group, **kw):
        assert slug not in known and path not in paths,(slug,path)
        e = record(category,slug,title,summary,"guide",group,"community",path=path,published=True,
                   spoiler=False,order=920,**kw)
        entries.append(e)
        known[slug] = public[slug] = e
        paths.add(path)
        return e

    counts = Counter()
    for kind,(key,source,lines) in SETS.items():
        for text in lines.splitlines():
            label, area = text.split("|")
            normalized = slugify(label)
            slug = f"waink-{key}-{normalized}"
            matches = [e for e in public.values() if e["category"]=="collectibles" and
                       e.get("sub_group","").lower()==f"waink {key}" and
                       slugify(e["title"].split(": ",1)[-1])==normalized]
            row = public.get(slug) or next((m for m in matches if m.get("source_set")),None)
            if row is None:
                assert len(matches)<=1,(slug,[m["slug"] for m in matches])
                row = next(iter(matches),None)
            facts = [("WAiNK collection",kind),("Gameplay area",area),("How to scan",HOW)]
            if normalized=="the-grand-turkey-of-capri":
                facts.append(("Map discrepancy","Gameplay identifies Capri in Mariana County. The legacy pin labels Kelly County, so do not rely on that pin for this scan."))
            elif normalized=="mother-rushwood":
                facts.append(("Map discrepancy","Gameplay places the scan in Millport, Lummox County. The existing map import assigns Leonard County."))
            if row is None:
                row = create("collectibles",slug,"/collectibles/"+slug,label,
                             f"{kind} scan in {area}. Use the gameplay guide for its position; no pin is inferred.",
                             f"WAiNK {key}")
            update(row,facts,[source,OVERVIEW],(TROPHY,),waink_set=kind)
            counts[kind] += 1
            for duplicate in matches:
                if duplicate is not row:
                    update(duplicate,[("Checklist identity","Alternate map label for the same scan; use the linked checklist entry to mark it once.")],
                           [source],[row["slug"]])

    for key,hint in BILLBOARD_HINTS.items():
        row = public["pee-wees-billboard-"+key]
        update(row,[("WAiNK collection","Peewees Billboards"),("Scan viewpoint",hint),
                   ("Four-board reward","After all four, speak to the manager at Peewees in Belville for gear for both protagonists.")],
               [BILLBOARDS,OVERVIEW],(TROPHY,"peewees-belville"),waink_set="Peewees Billboards")
        counts["Peewees Billboards"] += 1

    for idx, hint in enumerate(TAG_HINTS,1):
        row = public[f"manhole-tag-{idx}-10"]
        update(row,[("WAiNK collection","No Flusher Tags"),("Nearby clue",hint),
                   ("Separate goals","There are 15 tags in the WAiNK set. Ten start the associated investigation; the Hub only counts individually cross-checked pins.")],
               [PC,TAGS,OVERVIEW],(TROPHY,),waink_set="No Flusher Tags")
        counts["No Flusher Tags"] += 1

    for slug,(landmark,area,hint,extra_sources) in MATCHED_TAGS.items():
        row = public[slug]
        assert row.get("source_map") and row.get("waink_set") is None,slug
        update(row,[("WAiNK collection","No Flusher Tags"),("Nearby landmark",f"{landmark}, {area}"),
                    ("Where to aim",hint),("How to scan",HOW)],
               [TAGS,TAG_FIELD_GUIDE,OVERVIEW,*extra_sources],(TROPHY,),waink_set="No Flusher Tags")
        counts["No Flusher Tags"] += 1

    assert counts=={"Landmarks":31,"Curiosities":35,"Sculptures":23,"Peewees Billboards":4,
                    "No Flusher Tags":len(TAG_HINTS)+len(MATCHED_TAGS)},counts
    matched_tags = counts["No Flusher Tags"]
    assert matched_tags == TAG_TOTAL,counts
    for row in tuple(public.values()):
        slug = row["slug"]
        if row.get("waink_links"):
            continue
        if row.get("sub_group")=="Ahol street art":
            update(row,[("Collection","Ahol Street Art. Check Collections → Ahol Street Art, not WAiNK Locations."),
                       ("Completion scope",EXCLUDED)], [AHOL,OVERVIEW],waink_other="Ahol")
        elif slug in MURAL_HINTS:
            update(row,[("Photograph here",MURAL_HINTS[slug]),
                       ("Before you start","View the corresponding early Chapter 3 Snapmatic post before photographing the murals. The post is missable."),
                       ("Completion scope",EXCLUDED)],[MURALS,OVERVIEW],("1010-cheetah",),waink_other="1010")
        elif row.get("sub_group","").lower() in {"waink no flusher","waink curiosity","waink landmark","waink sculpture"}:
            update(row,[("Checklist status","Legacy map record. It is not counted as an additional scan unless independently matched to the in-game collection.")],[OVERVIEW])
        elif slug.startswith("peewee-billboard-"):
            key = next((v for a,v in {"breakwater":"mariana-county","tisha":"vice-dale","mount":"leonard-county","grayson":"lummox-county"}.items()
                        if slug.startswith("peewee-billboard-"+a)),None)
            if key:
                update(row,[("Checklist identity","Use the linked county billboard entry for the scan; this map marker is not a second board.")],[BILLBOARDS],("pee-wees-billboard-"+key,))

    for slug,facts,sources in [
        (TROPHY,[("WAiNK quota","100 of 108 eligible scans. Ahol Street Art and 1010 Murals do not count.")],[OVERVIEW]),
        ("waink-locations",[("Challenge scope","Scan four landmarks, curiosities or sculptures for this challenge. The 100-scan trophy has a broader scope.")],[OVERVIEW]),
        ("peewees-belville",[("Billboard reward","Speak to the manager after scanning all four Peewees billboards; both protagonists receive the gear.")],[BILLBOARDS]),
        ("1010-cheetah",[("Unlock","View the Chapter 3 Snapmatic post, then photograph the five murals. Register the reward vehicle separately if you want to keep it.")],[MURALS]),
        ("1010-murals-reward-cheetah-southside-storage-garage",[("Access","Follow the message after photographing all five murals to access the reward garage.")],[MURALS]),
    ]:
        if slug in public:
            update(public[slug],facts,sources)

    guide = create("guias",ROAD,"/guides/waink-scan-roadmap","WAiNK scan roadmap",
                   "Track the 100-scan goal without mixing in Ahol Street Art, 1010 Murals, or other phone scans.",
                   "Progress guides")
    update(guide,[("You WAiNKer! and 100%","Collect any 100 of the 108 WAiNK Locations."),
                  ("Five sets","31 Landmarks, 35 Curiosities, 23 Sculptures, four Peewees Billboards and 15 No Flusher Tags."),
                  ("Hub coverage",f"This checklist matches {sum(counts.values())} of 108 scans, including all {TAG_TOTAL} No Flusher Tags."),
                  ("Finding the No Flusher Tags","Start with the marked sidewalk locations in Ocean Beach and Washington Beach, or use the linked field guide for the full set, including Oldby Island. The ten-tag investigation is separate from collecting all 15."),
                  ("Check your in-game count","Open Progress → Collections → WAiNK Locations → No Flusher Tags. The game shows your total, not which individual tags you have scanned. Mark each location in the Hub as you go."),
                  ("Fast route","The three named sets total 89. Add the four billboards and at least seven separate tags to reach 100."),
                  ("Phone","Check Progress → Collections → WAiNK Locations after scanning."),
                  ("Separate collections","Ahol has its own 112-piece collection. The five 1010 Murals have a separate, missable trigger.")],
           [OVERVIEW,TAGS,TAG_FIELD_GUIDE,BILLBOARDS,AHOL,MURALS],(TROPHY,"waink-locations","1010-cheetah",*MATCHED_TAGS))
    return entries
