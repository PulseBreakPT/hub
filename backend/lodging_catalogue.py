"""Explain the Hub's existing lodging pins without inventing rent or availability."""
from collections import Counter
from mission_guides import add_evidence

STARLET="https://www.powerpyx.com/gta-6-checking-out-move-to-vice-city-walkthrough/"
Y_HOTEL="https://www.powerpyx.com/gta-6-ocean-beach-walkthrough"
GALLERY="https://www.rockstargames.com/VI/media/screenshots"
VINTAGE="https://www.rockstargames.com/VI/add-ons/vintage-vice-city"
GUIDE="leonida-hotels-and-motels"
NEARBY={"fence","seven-seas-seafood"}
FOOTPRINTS={"hotel-catalan-blvd","n-peacock-bay-l508","s-peacock-bay-l252"}
STORY={
    "starlet-motel":("starlet-motel-safehouse","Temporary Story Mode residence in Chapter 2. A later story transition ends access as the active home.",STARLET),
    "y-vice-city":("ocean-beach-safehouse","Room 701 becomes a Story Mode residence after the Ocean Beach mission, not a room listed for rent in this directory.",Y_HOTEL),
}
PHOTO_ROWS={"ocean-view-hotel","hotel-valetta","starlet-motel"}


def enrich_lodging(entries,record):
    rows={e["slug"]:e for e in entries if e.get("published") and not e.get("retired")}
    lodging=[e for e in rows.values() if e["category"]=="locations" and e.get("sub_group")=="Hotels" and e.get("source_map")]
    assert len(lodging)==len({(e["source_map"]["x"],e["source_map"]["y"]) for e in lodging})==68
    kinds=Counter()
    for e in lodging:
        slug=e["slug"]
        if slug in NEARBY:
            kind="Nearby references"
            scope="The source places this marker with hotels. Its label does not identify a hotel, motel or room for rent."
        elif slug in FOOTPRINTS or e["title"].startswith("Hotel · "):
            kind="Unnamed buildings"
            scope="An unnamed map marker or building footprint. A nearby hotel's name in the label is not a second named venue."
        else:
            kind="Named places"
            scope="A named community map entry. This marker alone does not establish check-in, room availability or prices."
        e["lodging_kind"]=kind
        kinds[kind]+=1
        exact=e["source_map"]["url"]
        assert exact.startswith("https://gtatown.com/locations/")
        sources=[exact]
        facts=[("Map classification",kind),("What the pin means",scope)]
        if slug=="ocean-view-hotel":
            facts.append(("Official appearance","The Vintage Vice City Pack shows the Ocean View Hotel sign. The image does not establish present-day check-in or access."))
            sources.append(VINTAGE)
        if slug=="hotel-valetta":
            facts.append(("Official appearance","Rockstar's Vice City 03 screenshot identifies the exterior and name. The photograph is not evidence that a room can be booked."))
            sources.append(GALLERY)
        e["lodging_refs"]=[GUIDE]
        if slug in STORY:
            target,note,source=STORY[slug]
            assert rows[target]["spoiler"], target
            e["lodging_refs"].append(target)
            prop=rows[target]
            prop["lodging_refs"]=[slug,GUIDE]
            add_evidence(prop,facts=[("Story access",note)],sources=[source])
        add_evidence(e,facts=facts,sources=sources)
    assert kinds["Nearby references"]==2 and PHOTO_ROWS<={e["slug"] for e in lodging}
    county=Counter(e["source_county"] for e in lodging)
    assert county=={"Vice-Dale County":60,"Mariana County":4,"Kelly County":3,"Leonard County":1}, county
    assert GUIDE not in rows
    guide=record("guias",GUIDE,"Hotels and motels around Leonida",
        "Find the Hub’s hotel and motel map pins, distinguish named buildings from unnamed footprints, and keep Story Mode residences separate.",
        "property","Exploration guides","editorial",published=True,spoiler=False,
        path="/guides/leonida-hotels-and-motels",order=1420,lodging_directory=True,
        lodging_refs=["ocean-view-hotel","hotel-valetta","starlet-motel","port-gellhorn-hotel-l806","y-vice-city"],
        items=["Start with the exact map pin, then check whether the source names the place or only the nearby landmark.",
               "Do not infer room access, rental prices or a hotel count from a map label.",
               "Use the spoiler controls before opening related Story Mode residence entries."])
    add_evidence(guide,facts=[
        ("What is counted","68 pins already in the Hub’s hotel dataset. This is not a count of rentable rooms or all GTA VI hotels."),
        ("Named places",f"{kinds['Named places']} named map references; the name is not proof of lodging services."),
        ("Unnamed buildings",f"{kinds['Unnamed buildings']} unnamed markers or building footprints."),
        ("Nearby references","Two records are kept for orientation, not as confirmed hotels: Fence and Seven Seas Seafood."),
        ("Related story records","Chapter-specific residences remain in Properties and respect the spoiler setting."),
    ],sources=[GALLERY,VINTAGE])
    return [*entries,guide]
