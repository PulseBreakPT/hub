"""Classify already published aviation map pins, without asserting aircraft spawns."""
import re
from collections import Counter
from mission_guides import add_evidence

HELIPADS = "https://gtatown.com/map/helipads"
AIRFIELDS = "https://gtatown.com/map/airfields"
AVIATION = "https://gtatown.com/locations/airports"
GUIDE = "aviation-map-guide"
AIRFIELD_LABEL = re.compile(r"^(?:airfield|airstrip)(?:$| · )", re.I)
POSTER = "https://www.rockstargames.com/VI/media/artwork-wallpapers"
CROPS = {
    "vice-dale-vice-city-international-airport": ("Vice City International Airport", "H5–H6"),
    "henry-j-edwards-airport": ("Henry J Edwards Airport", "I4"),
    "airfield-port-gellhorn": ("Wild Hog Airfield", "E3"),
    "mile-zero-air-station": ("Mile Zero Air Station", "L3"),
}
NAMED_AIRFIELDS = {"airfield-port-gellhorn", "southpoint-airfield", "sundown-private-airfield", "mile-zero-air-station"}
ADDITIONAL_HANGARS = {"hangars", "hangar", "autograph-hangar-1", "autograph-hangar-2"}
TOWERS = {"wild-hog-airfield-atc-tower"}

WAYPOINT = "https://leonidawaypoint.com/guides/helicopter-locations"
AIRCRAFT_LOCATIONS = "https://www.powerpyx.com/gta-6-helicopter-plane-locations/"
PAD_DIRECTORY = "https://www.wikigtavi.com/map/helipads"
FLYOVERS = "helipad-flyovers"
FLYOVER_GUIDE = "https://www.powerpyx.com/gta-6-all-challenges-guide/"
SOUTHWIND = "helipad-goose-key-ohelipad010"
PORT = "helipad-port-gellhorn-ohelipad008"
MAP_PEERS = (
    (SOUTHWIND, "helicopter"),
    (PORT, "buzzard-helicopter"),
    ("helipad-us-coast-guard-base-ohelipad009", "coast-guard-helicopter"),
    ("helipad-abismo-key-and-maroon-key-ohelipad013", "military-helicopter-vehicle-spawn-058"),
    ("helipad-gellhorn-ohelipad015", "coast-guard-helicopter-vehicle-spawn-088"),
    ("helipad-tequesta-ohelipad004", "helipad-tequesta-ohelipad005"),
    ("helipad-vice-city-international-airport-ohelipad011", "helipad-vice-city-international-airport-ohelipad012"),
    ("helipad-dalton-island-ohelipad014", "helipad-dalton-island-ohelipad050"),
)


def link_known_aviation(active):
    """Bridge retained location and aircraft references without turning reports into spawn claims."""
    pad_index = {int(slug[-3:]): slug for slug,row in active.items() if row.get("aviation_kind") == "Helipads"}
    assert set(pad_index) == set(range(1,51))
    curated = [active[pad_index[n]] for n in range(1,17)]
    for row in curated:
        row["aviation_refs"] = [GUIDE]
        add_evidence(row, sources=[PAD_DIRECTORY, WAYPOINT])
        row["checked_at"] = "2026-12-07"
    for first,second in MAP_PEERS:
        a,b = active[first],active[second]
        assert a.get("source_map") and b.get("source_map") and a["source_county"] == b["source_county"]
        if not b.get("aviation_kind"):
            # Nearby map marks in native units; not GPS and not a promise of availability.
            assert a["source_area"] == b["source_area"]
            assert max(abs(int(a["source_map"][k])-int(b["source_map"][k])) for k in ("x","y")) < 100
            add_evidence(b,sources=[WAYPOINT])
        for row,other in ((a,b),(b,a)):
            row["aviation_refs"] = list(dict.fromkeys([GUIDE,*row.get("aviation_refs",()),other["slug"]]))
    extra = {
        pad_index[1]: (AIRCRAFT_LOCATIONS,),
        pad_index[3]: (AIRCRAFT_LOCATIONS,),
        pad_index[6]: (AIRCRAFT_LOCATIONS,),
        pad_index[7]: (FLYOVER_GUIDE, WAYPOINT, AIRCRAFT_LOCATIONS),
        pad_index[14]: (FLYOVER_GUIDE,),
        pad_index[16]: (FLYOVER_GUIDE,),
    }
    for slug,sources in extra.items():
        add_evidence(active[slug],sources=sources)
    a=active["maverick-helicopter"]
    a["aviation_refs"] = [GUIDE]
    a["checked_at"] = "2026-12-07"
    add_evidence(a,sources=[AIRCRAFT_LOCATIONS,WAYPOINT])
    for n in (11,12):
        active[pad_index[n]]["aviation_refs"].append("vice-dale-vice-city-international-airport")



def enrich_aviation(entries, record):
    active = {r["slug"]: r for r in entries if r.get("published") and not r.get("retired")}
    assert GUIDE not in {r["slug"] for r in entries}
    coordinates = set()
    counts = Counter()
    for row in active.values():
        if row["category"] != "locations" or row.get("spoiler") or (row.get("source_category") not in {"Transport", "Other buildings"} and row["slug"] not in NAMED_AIRFIELDS|ADDITIONAL_HANGARS):
            continue
        name, slug = row["title"], row["slug"]
        if name.startswith("Helipad · ") and re.fullmatch(r"helipad-[a-z0-9-]+-ohelipad\d{3}", slug):
            kind, source = "Helipads", HELIPADS
            use = "Marked helipad within the fictional GTA VI map, not a confirmed helicopter spawn."
        elif AIRFIELD_LABEL.match(name) or slug == "henry-j-edwards-airport" or slug in NAMED_AIRFIELDS:
            kind, source = "Airfield and airport markers", AIRFIELDS
            use = "Airport or airfield marker. More than one reference may describe the same airport complex."
            if slug == "mile-zero-air-station":
                use = "Named air station on Goose Key. This mark does not establish public access or aircraft availability."
        elif slug in {"runway", "runway-vice-city-international-airport", "allied-air-hangar"}|ADDITIONAL_HANGARS:
            kind, source = "Runways and hangars", AVIATION
            where = "by the Goose Key air station" if slug == "hangar" else "within Vice City International Airport"
            use = f"A mapped facility {where}. This is not a separate airport or a guaranteed aircraft spawn."
        elif slug in TOWERS:
            kind, source = "Control towers", AVIATION
            use = "The control tower at Wild Hog Airfield is a separate landmark, not another airfield."
        else:
            continue
        pin = row["source_map"]
        pos = (int(pin["x"]), int(pin["y"]))
        assert pin["url"] == "https://gtatown.com/locations/" + row["source_id"]
        assert pin["coordinate_system"] == "GTA Town native map coordinates" and all(0 <= n < 65536 for n in pos)
        assert pos not in coordinates and row["source_area"] and row["source_county"].endswith(" County")
        coordinates.add(pos)
        counts[kind] += 1
        row.update(aviation_kind=kind, summary=f"{use} Source map area: {row['source_area']}, {row['source_county']}.")
        add_evidence(row, facts=[
            ("Aviation map layer", kind),
            ("What the pin represents", use),
            ("Map scope", "The source label and map district may differ near district boundaries. The linked point uses the original source coordinates."),
        ], sources=[source])
        if slug in NAMED_AIRFIELDS|ADDITIONAL_HANGARS|TOWERS:
            row["checked_at"] = "2026-12-07"
    assert counts == {"Helipads": 50, "Airfield and airport markers": 15, "Runways and hangars": 7, "Control towers": 1}
    link_known_aviation(active)
    for slug in CROPS:
        row=active[slug]
        row["aviation_refs"] = [GUIDE]
        add_evidence(row, sources=[POSTER])
        row["checked_at"] = "2026-12-07"
    guide = record("guias", GUIDE, "Aviation map: helipads and airfields",
                   "Distinguish mapped helipads, airports, airfields and their facilities in GTA VI.",
                   "map", "Transport guides", "community", path="/guides/" + GUIDE, order=1396,
                   published=True, spoiler=False, aviation_refs=[SOUTHWIND, "maverick-helicopter", PORT, FLYOVERS, *CROPS, "southpoint-airfield", "sundown-private-airfield", "official-leonida-map-parks"], aviation_coverage=[
                       {"kind": "Helipads", "mapped": counts["Helipads"], "source": HELIPADS},
                       {"kind": "Airfield and airport markers", "mapped": counts["Airfield and airport markers"], "source": AIRFIELDS},
                       {"kind": "Runways and hangars", "mapped": counts["Runways and hangars"], "source": AVIATION},
                       {"kind": "Control towers", "mapped": counts["Control towers"], "source": AVIATION},
                   ])
    add_evidence(guide, facts=[
        ("Helipads", "50 existing Hub pins. A helipad does not guarantee a helicopter will appear there."),
        ("Airfields and airports", "15 existing markers. They are map references, not a count of fifteen distinct airports."),
        ("Facilities", "Seven runway or hangar pins, plus the separate Wild Hog control tower. Treat facilities as landmarks inside a complex, not independent destinations."),
        ("Rockstar’s printable map", "Four names are visibly printed: " + "; ".join(f"{name} ({cells})" for name, cells in CROPS.values()) + ". The grid indicates the lettering, not the marker or approach."),
        ("Reference scope", "The community directory includes other kinds of airport-area points. This Hub view lists only the indexed aviation records and does not infer accessibility or spawns."),
    ], sources=[HELIPADS, AIRFIELDS, AVIATION, POSTER, WAYPOINT, AIRCRAFT_LOCATIONS, FLYOVER_GUIDE])
    guide["checked_at"] = "2026-12-07"
    return [*entries, guide]
