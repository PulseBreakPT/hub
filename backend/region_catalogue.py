"""Exact county/area junctions, based on the existing authorized Hub map snapshot."""
from collections import Counter, defaultdict

DATE="2026-12-06"
ROCKSTAR="https://www.rockstargames.com/VI/only-in-leonida/"
POSTER="https://www.rockstargames.com/VI/media/artwork-wallpapers"
LOCATION_GUIDE="https://www.gtabase.com/gta-6/map-locations/"
TOWN="https://gtatown.com/locations/"
COUNTIES={"vice-dale":"Vice-Dale County","mariana":"Mariana County","kelly":"Kelly County",
          "lummox":"Lummox County","leonard":"Leonard County"}

# A selection of names verified in the county directories; include a dossier
# only when the Hub snapshot also contains that exact county/area pair.
AREAS={
 "vice-dale":("Ocean Beach East","Ocean Beach West","Downtown","Hamlet","Crosstown","La Perle","Tequesta",
    "Decor District","Rockridge","Salton","Little Cuba","Ocean Beach South","Southside","Washington Beach",
    "Balsero","Vice City International Airport","Stockyard","Shoreline","Peacock Bay","Bayside","Rialto Islands",
    "Catalan Key","Tisha-Wocka","Port Vice City","Oldby Island","Gloriana Key","North Balsero","Dalton Island",
    "Waxman Island","Tequesta Retreat","Washington Island","Leaf Links"),
 "mariana":("Key Lento","Capri","Southern Grassrivers","Watson Bay","Goose Key","Leonida Bay","Big Pine",
    "Northern Grassrivers","Breakwater Quarry","East Capri","Abismo Key & Maroon Key","West Bluegrass",
    "Outer Keys","Gambit Bay","Bobcat Key"),
 "kelly":("Gellhorn","North Gellhorn Hills","Frogswater","South Gellhorn Hills","Buckskin Swamp","Mount Mountain",
    "Emerald Springs","Buckskin","South Ambrosia","Draper Island","Mount Waffles","Sandbars & Crude Islands",
    "Draper Bay","Ambrosia Hill"),
 "lummox":("Moreau","Tallaloko","Grayson","Bonanza","Millport","Frampton, Hyde & Saint Attaway Islands",
    "Featherstone Islands","Domed Hills"),
 "leonard":("Belville","Waning Sands","East Ambrosia","Sabal Palms","Mount Leonida","North Leonard County",
    "Sundown Beach","Little Hardin Island","South Leonard County","East Belville","Mount Hailes Country Club",
    "Lake Leonida"),
}

REGIONS={
 "vice-city": ("A coastal metropolis that contrasts Ocean Beach’s Art Deco streets with Little Cuba, the Tisha-Wocka market and the working port.",
    "Coastal city","Ocean Beach; Little Cuba; Tisha-Wocka; Port Vice City","vice-dale"),
 "leonida-keys": ("A tropical island chain where Jason starts the story. Key Lento makes a useful first stop for exploring the Keys.",
    "Island chain","Key Lento; Goose Key; Outer Keys","mariana"),
 "grassrivers": ("Broad wetlands with mangroves and open water. The northern and southern Grassrivers are separate labels in the Hub map snapshot.",
    "Wetlands","Northern Grassrivers; Southern Grassrivers","mariana"),
 "port-gellhorn": ("A former holiday town on Leonida’s western coast. The city preserves cheap motels and closed attractions; the surrounding area also includes a raceway.",
    "West coast town","Port Gellhorn; Gellhorn International Raceway","kelly"),
 "ambrosia": ("An inland industrial town centred on the Allied Crystal sugar refinery. Map references distinguish Ambrosia proper from the surrounding areas.",
    "Industrial town","Allied Crystal; Ambrosia Hill; South Ambrosia","kelly"),
 "mount-kalaga": ("The national park on Leonida’s northern edge is a reference point for fishing, hunting and off-road activities, with forest and waterways.",
    "Northern national park","Mount Kalaga; Bret’s hunting area","lummox"),
}

# Region assignments are discovery hints, not county boundaries. Ambiguous
# or non-nearby areas are left unassigned; preserve older links on 12 records.
PREFERRED_REGION={
 ('mariana','Southern Grassrivers'):'grassrivers', ('mariana','Northern Grassrivers'):'grassrivers',
 ('kelly','Gellhorn'):'port-gellhorn', ('kelly','North Gellhorn Hills'):'port-gellhorn',
 ('kelly','South Gellhorn Hills'):'port-gellhorn', ('kelly','South Ambrosia'):'ambrosia',
 ('kelly','Ambrosia Hill'):'ambrosia',
}
LINK_GROUPS={
 "Buildings":"Buildings and landmarks","Shops":"Shops and services","Activities":"Activities",
 "Travel":"Travel points","Public buildings":"Public buildings","Food & drink":"Food and drink",
}
def matching_rows(markers, county, area):
    return markers.get((county,area),[])

def enrich_regions(entries, record, slugify):
    existing = {e["slug"]:e for e in entries}
    paths = {e["path"] for e in entries if e.get("published")}
    other_titles = {e["title"].casefold() for e in entries if e.get("published") and e["category"] in ("mapa","locations")}
    markers = defaultdict(list)
    for e in entries:
        if e["category"]=="locations" and e.get("published") and e.get("source_map") and not e.get("spoiler"):
            if e.get("source_area") and e.get("source_county") in COUNTIES.values():
                markers[(e["source_county"],e["source_area"])].append(e)

    def revise(entry, summary, facts, sources):
        table=dict(entry["facts"]); table.update(facts)
        entry.update(summary=summary,facts=[[k,v] for k,v in table.items()],
                     sources=list(dict.fromkeys([*entry["sources"],*sources])),checked_at=DATE)
    def group_data(rows):
        totals=Counter((e.get("source_category") or "Other places") for e in rows)
        return "; ".join(f"{LINK_GROUPS.get(k,k)}: {n}" for k,n in totals.most_common(5))
    def example_links(rows):
        # Represent a few different known types first. No point is used as the area's centre.
        by_type={}
        for e in sorted(rows,key=lambda i:(i["title"].casefold(),i["slug"])):
            by_type.setdefault(e.get("source_category") or "Other places",e)
        return [e["source_map"]["url"] for e in list(by_type.values())[:5]]

    for slug,(summary,landscape,places,county) in REGIONS.items():
        row=existing[slug]
        assert row["category"]=="mapa",slug
        revise(row,summary,[["Landscape",landscape],["Places and landmarks",places],
                            ["County reference",COUNTIES[county]],["Map scope","The Hub atlas is illustrative; source-linked locations use the community map."]],
               [ROCKSTAR+slug,POSTER,TOWN+county,LOCATION_GUIDE])

    order=max(x.get("order",0) for x in entries)+1
    for code,names in AREAS.items():
        county=COUNTIES[code]
        for area in names:
            rows=matching_rows(markers,county,area)
            if not rows:
                continue
            slug=code+"-"+slugify(area)
            old=existing.get(slug)
            if not old and area.casefold() in other_titles:
                continue   # A named place dossier already covers this identity.
            facts=[["County",county],["Exact map area",area],
                   ["Open Hub map records",str(len(rows))],["Types in this snapshot",group_data(rows)]]
            sources=[TOWN+code,*example_links(rows)]
            text=f"{area} is a named map area in {county}. Use the linked references to find places. This tally covers non-spoiler records under this exact map label, not a game-wide count."
            if old:
                assert old["category"]=="districts",slug
                revise(old,text,facts,sources)
                old["source_county"]=county
                old["source_area"]=area
                if (code,area) in PREFERRED_REGION:old["region"]=PREFERRED_REGION[code,area]
                continue
            path=f"/locations/{code}/{slugify(area)}"
            assert path not in paths, path
            item=record("districts",slug,area,text,"map","Districts","community",
                        path=path,facts=facts,sources=sources,published=True,checked_at=DATE,
                        source_area=area,source_county=county,order=order)
            if (code,area) in PREFERRED_REGION:item["region"]=PREFERRED_REGION[code,area]
            entries.append(item); paths.add(path); existing[slug]=item;order+=1

    for code in ("kelly","lummox","leonard"):
        county=COUNTIES[code]
        path="/locations/"+code
        assert path not in paths, path
        districts=[e["title"] for e in entries if e["category"]=="districts" and e.get("source_county")==county]
        rows=[e for (c,_), values in markers.items() if c==county for e in values]
        if not districts or not rows:
            continue
        item=record("districts",code+"-county",county,
            f"County reference for {county}. The Hub's district dossiers and exact spots are based on named community map areas, not reconstructed county borders.",
            "map","Counties","community",path=path,published=True,checked_at=DATE,
            source_county=county,order=order,sources=[TOWN+code,LOCATION_GUIDE,POSTER],
            facts=[["Area dossiers in the Hub","; ".join(districts)],["Open Hub map records",str(len(rows))],
                   ["Types in this snapshot",group_data(rows)]])
        entries.append(item); paths.add(path); order+=1
    return entries
