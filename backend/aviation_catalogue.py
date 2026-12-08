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



EXTRA_PADS = (
    ('helipad-penmarch-isle-ohelipad051', 'Helipad · Penmarch Isle Hospital Helipad', 'Penmarch Isle', 'Vice-Dale County', 34844, 28536),
    ('helipad-peacock-bay-ohelipad052', 'Helipad · SW 5th Ave Towers Helipads', 'Peacock Bay', 'Vice-Dale County', 30062, 36956),
    ('helipad-port-vice-city-ohelipad053', 'Helipad · Port Vice City Cruise Ship Helipad', 'Port Vice City', 'Vice-Dale County', 33160, 33270),
    ('helipad-south-vice-dale-ohelipad054', 'Helipad · T.H. Powerstation Helipad', 'South Vice-Dale', 'Vice-Dale County', 28830, 39866),
    ('helipad-southside-ohelipad055', 'Helipad · Southside Hospital Helipad', 'Southside', 'Vice-Dale County', 29348, 37360),
    ('helipad-ocean-beach-east-ohelipad056', 'Helipad · Crystal Beach Club Helipad', 'Ocean Beach East', 'Vice-Dale County', 36740, 29974),
)


def enrich_aviation(entries, record):
    known = {row["slug"] for row in entries}
    for slug, title, district, county, x, y in EXTRA_PADS:
        assert slug not in known, slug
        source = "https://gtatown.com/locations/" + slug
        row = record("locations", slug, title, district, "map", "Transport", "community",
                     path="/locations/" + slug, order=8900 + len(known), published=True, spoiler=False,
                     source_category="Transport", source_id=slug, source_area=district, source_county=county,
                     source_map={"x": str(x), "y": str(y), "coordinate_system": "GTA Town native map coordinates", "url": source},
                     gtatown_source=source)
        add_evidence(row, sources=[source])
        entries.append(row)
        known.add(slug)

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
        if slug in {'helipad-penmarch-isle-ohelipad051', 'helipad-peacock-bay-ohelipad052', 'helipad-port-vice-city-ohelipad053', 'helipad-south-vice-dale-ohelipad054', 'helipad-southside-ohelipad055', 'helipad-ocean-beach-east-ohelipad056'}:
            add_evidence(row, facts=[("Map data credit", "GTADB community landmark position, CC BY 4.0; GTA Town map-grid coordinates.")],
                         sources=["https://map.gtadb.org/", "https://creativecommons.org/licenses/by/4.0/"])
            row["checked_at"] = "2026-12-08"
        if slug in NAMED_AIRFIELDS|ADDITIONAL_HANGARS|TOWERS:
            row["checked_at"] = "2026-12-07"
    assert counts == {"Helipads": 56, "Airfield and airport markers": 15, "Runways and hangars": 7, "Control towers": 1}
    for slug in CROPS:
        row=active[slug]
        row["aviation_refs"] = [GUIDE]
        add_evidence(row, sources=[POSTER])
        row["checked_at"] = "2026-12-07"
    guide = record("guias", GUIDE, "Aviation map: helipads and airfields",
                   "Distinguish mapped helipads, airports, airfields and their facilities in GTA VI.",
                   "map", "Transport guides", "community", path="/guides/" + GUIDE, order=1396,
                   published=True, spoiler=False, aviation_refs=[*CROPS, "southpoint-airfield", "sundown-private-airfield", "official-leonida-map-parks"], aviation_coverage=[
                       {"kind": "Helipads", "mapped": counts["Helipads"], "source": HELIPADS},
                       {"kind": "Airfield and airport markers", "mapped": counts["Airfield and airport markers"], "source": AIRFIELDS},
                       {"kind": "Runways and hangars", "mapped": counts["Runways and hangars"], "source": AVIATION},
                       {"kind": "Control towers", "mapped": counts["Control towers"], "source": AVIATION},
                   ])
    add_evidence(guide, facts=[
        ("Helipads", "56 existing Hub pins. A helipad does not guarantee a helicopter will appear there."),
        ("Airfields and airports", "15 existing markers. They are map references, not a count of fifteen distinct airports."),
        ("Facilities", "Seven runway or hangar pins, plus the separate Wild Hog control tower. Treat facilities as landmarks inside a complex, not independent destinations."),
        ("Rockstar’s printable map", "Four names are visibly printed: " + "; ".join(f"{name} ({cells})" for name, cells in CROPS.values()) + ". The grid indicates the lettering, not the marker or approach."),
        ("Reference scope", "The community directory includes other kinds of airport-area points. This Hub view lists only the indexed aviation records and does not infer accessibility or spawns."),
    ], sources=[HELIPADS, AIRFIELDS, AVIATION, POSTER])
    guide["checked_at"] = "2026-12-07"
    return [*entries, guide]
