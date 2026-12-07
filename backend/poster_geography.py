"""Read selected locality names directly from Rockstar's official map poster."""
from mission_guides import add_evidence

ART = "https://www.rockstargames.com/VI/media/artwork-wallpapers"
# Ranges mark words which straddle a printed grid line. They are not area limits.
GROUPS = {
    "North and inland": {
        "lummox-bonanza": ("Bonanza", "B5"),
        "lummox-moreau": ("Moreau", "C5"),
        "lummox-grayson": ("Grayson", "C4"),
        "lummox-millport": ("Millport", "C6–C7"),
        "lummox-featherstone-islands": ("Featherstone Islands", "B4–C4"),
        "leonard-north-leonard-county": ("North Leonard County", "D6"),
        "leonard-little-hardin-island": ("Little Hardin Island", "D7–D8"),
        "leonard-mount-hailes-country-club": ("Mount Hailes Country Club", "D6–D7"),
        "leonard-waning-sands": ("Waning Sands", "E7"),
        "leonard-sabal-palms": ("Sabal Palms", "E7"),
        "leonard-belville": ("Belville", "F6–F7"),
        "ambrosia": ("Ambrosia", "E5–E6"),
        "kelly-frogswater": ("Frogswater", "E4–E5"),
        "kelly-emerald-springs": ("Emerald Springs", "F4–F5"),
        "kelly-gellhorn": ("Gellhorn", "F3–F4"),
        "kelly-draper-island": ("Draper Island", "D2–D3"),
        "port-gellhorn": ("Port Gellhorn", "E3–E4"),
    },
    "Vice City and Vice-Dale": {
        "vice-city": ("Vice City", "G6–G7"),
        "vice-dale-decor-district": ("Decor District", "F7"),
        "vice-dale-stockyard": ("Stockyard", "F7"),
        "vice-dale-leaf-links": ("Leaf Links", "F8"),
        "vice-dale-washington-island": ("Washington Island", "F8"),
        "vice-dale-washington-beach": ("Washington Beach", "F8–F9"),
        "vice-dale-oldby-island": ("Oldby Island", "F8"),
        "vice-dale-la-perle": ("La Perle", "G7"),
        "vice-dale-bayside": ("Bayside", "G7"),
        "vice-dale-rialto-islands": ("Rialto Islands", "G7–G8"),
        "vice-dale-crosstown": ("Crosstown", "G7"),
        "vice-dale-rockridge": ("Rockridge", "G6–G7"),
        "vice-dale-downtown": ("Downtown", "G7"),
        "vice-dale-little-cuba": ("Little Cuba", "G6–G7"),
        "vice-dale-salton": ("Salton", "H6"),
        "vice-dale-waxman-island": ("Waxman Island", "G7–G8"),
        "vice-dale-vice-city-international-airport": ("Vice City International Airport", "H5–H6"),
        "vice-dale-port-vice-city": ("Port Vice City", "H8"),
        "vice-dale-tequesta": ("Tequesta", "H7"),
        "vice-dale-tequesta-retreat": ("Tequesta Retreat", "H7"),
        "vice-dale-dalton-island": ("Dalton Island", "H8–H9"),
        "vice-dale-catalan-key": ("Catalan Key", "I7"),
        "vice-dale-gloriana-key": ("Gloriana Key", "I8"),
        "vice-dale-peacock-bay": ("Peacock Bay", "I6–I7"),
        "vice-dale-southside": ("Southside", "I6"),
        "vice-dale-hamlet": ("Hamlet", "I5–I6"),
    },
    "Mariana and the Keys": {
        "mariana-capri": ("Capri", "G3"),
        "mariana-breakwater-quarry": ("Breakwater Quarry", "H4–H5"),
        "grassrivers": ("Grassrivers", "I4–I5"),
        "mariana-watson-bay": ("Watson Bay", "J4–J5"),
        "mariana-key-lento": ("Key Lento", "K5–K6"),
        "mariana-goose-key": ("Goose Key", "L3"),
        "mile-zero-air-station": ("Mile Zero Air Station", "L3"),
    },
}


def enrich_poster_geography(entries):
    rows={e["slug"]:e for e in entries if e.get("published") and not e.get("retired")}
    tracked=set()
    for group, labels in GROUPS.items():
        for slug,(printed,cells) in labels.items():
            assert slug not in tracked
            tracked.add(slug)
            e=rows[slug]
            assert e["title"].casefold()==printed.casefold() and not e.get("spoiler"), (slug,e["title"],printed)
            e["poster_grid"]={"label":printed,"cells":cells,"section":group}
            add_evidence(e,facts=[
                ("Official poster label",f"{printed} · {cells}"),
                ("Reading the grid","These cells contain the printed words on Rockstar’s poster. They are not precise coordinates or locality boundaries."),
            ], sources=[ART])
    assert len(tracked)==50, len(tracked)
    return entries
