"""A park index over existing pins, anchored to readable official poster labels."""
from collections import Counter
from mission_guides import add_evidence

ART = "https://www.rockstargames.com/VI/media/artwork-wallpapers"
KALAGA = "https://www.rockstargames.com/VI/only-in-leonida/kalaga"
GUIDE = "official-leonida-map-parks"
# Grid cells are the location of the printed label, not a boundary or a waypoint.
POSTER = {
    "mount-kalaga": ("Mount Kalaga National Park", "C5"),
    "richard-barebone-state-park": ("Richard Barebone State Park", "D7"),
    "tennis-stadium": ("Courtland Park", "I7"),
    "ambrosia-raceway-park": ("Ambrosia Raceway Park", "D5"),
}
GROUPS = {
    "Protected landscapes": ("mount-kalaga", "richard-barebone-state-park", "mount-kalaga-national-park-visitor-center"),
    "Local parks": ("beacon-circle-park", "marshland-animal-park", "park", "park-downtown", "park-downtown-l3018",
                    "park-downtown-l3019", "park-el-joven-blvd", "park-little-cuba", "park-port-gellhorn",
                    "park-vice-city", "tequesta-retreat-park", "park-ocean-beach"),
    "Tennis and sports grounds": ("tennis-stadium", "bayside-leisure-spot-l180", "tennis-court", "tennis-court-ocean-beach",
                                  "tennis-court-catalan-key", "tennis-court-catalan-key-l2763", "tennis-court-catalan-key-l2764",
                                  "tennis-court-y-vice-beach", "tennis-courts"),
}
NAMED = {"beacon-circle-park","marshland-animal-park","tequesta-retreat-park"}
SCOPE = {
    "Protected landscapes":"This group contains the two protected landscapes and the separately mapped visitor centre. A single pin is not a park boundary.",
    "Local parks":"A community map reference. Its label does not establish access to a building, a minigame or an official park name.",
    "Tennis and sports grounds":"A mapped sports facility or court. A court marker is not evidence that a tennis minigame is playable there.",
}


def enrich_parks(entries,record):
    rows={e["slug"]:e for e in entries if e.get("published") and not e.get("retired")}
    assert GUIDE not in rows
    coordinates=set()
    counts=Counter()
    for group,slugs in GROUPS.items():
        for slug in slugs:
            e=rows[slug]
            assert e.get("category") in ("mapa","locations") and not e.get("spoiler")
            marker=e.get("source_map")
            if marker:
                key=marker["x"],marker["y"]
                assert key not in coordinates, (slug,key)
                coordinates.add(key)
            else:
                assert slug=="mount-kalaga", slug
            counts[group]+=1
            e["parks_kind"]=group
            e["parks_refs"]=[GUIDE]
            if slug=="mount-kalaga":
                e["parks_refs"].append("mount-kalaga-national-park-visitor-center")
            elif slug=="mount-kalaga-national-park-visitor-center":
                e["parks_refs"].append("mount-kalaga")
            facts=[("Map scope",SCOPE[group])]
            sources=[]
            if marker:
                sources.append(marker["url"])
            if slug in POSTER:
                name,cell=POSTER[slug]
                facts.append(("Official poster label",f"{name} · {cell}. This is the printed label cell, not a gameplay coordinate."))
                sources.append(ART)
            elif group=="Local parks" and slug not in NAMED:
                facts.append(("Pin name","Descriptive community label; an official proper name has not been established here."))
            if slug=="mount-kalaga":
                facts.append(("Publisher reference","Rockstar presents the park as a wider northern landscape with waterways and woodland; the visitor centre is a separate community pin."))
                sources.append(KALAGA)
            if slug=="tennis-stadium":
                facts.append(("Park versus court","The poster names Courtland Park. The tennis-complex marker is a facility reference, not a second park."))
            add_evidence(e,facts=facts,sources=sources)
    assert counts=={"Protected landscapes":3,"Local parks":12,"Tennis and sports grounds":9} and len(coordinates)==23, (counts,len(coordinates))
    track=rows["ambrosia-raceway-park"]
    track["parks_refs"]=[GUIDE]
    add_evidence(track,facts=[("Official poster label","Ambrosia Raceway Park · D5. It is listed with racing, not counted as a public park.")],sources=[ART])
    guide=record("guias",GUIDE,"Find parks on the official Leonida map",
        "Use Rockstar’s grid to locate three named landscapes, then open the Hub’s park, visitor-centre and court references as needed.",
        "map","Exploration guides","editorial",published=True,spoiler=False,path="/guides/official-leonida-map-parks",
        order=1425,parks_directory=True,parks_refs=["mount-kalaga","richard-barebone-state-park","tennis-stadium","ambrosia-raceway-park"],
        dossier_subject_still="official-leonida-map-poster",
        items=["Open the original in Rockstar’s Artwork section if the labels are too small on a phone.",
               "Read the grid as letter then number. It identifies the printed label, not an exact trailhead or point you can mark in-game."])
    add_evidence(guide,facts=[
        ("Protected landscapes","Mount Kalaga National Park is labelled in C5; Richard Barebone State Park in D7."),
        ("Vice City park","Courtland Park is labelled in I7, within Catalan Key."),
        ("Different activity","Ambrosia Raceway Park is labelled in D5; it is a racing venue, not a park checklist entry."),
        ("Hub scope","24 existing references: 3 protected-area records, 12 local parks and 9 tennis or sports grounds. A court pin does not confirm a playable activity."),
    ],sources=[ART,KALAGA])
    return [*entries,guide]
