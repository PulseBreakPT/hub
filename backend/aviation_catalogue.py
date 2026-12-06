"""Classify already published aviation map pins, without asserting aircraft spawns."""
import re
from collections import Counter
from mission_guides import add_evidence

HELIPADS = "https://gtatown.com/map/helipads"
AIRFIELDS = "https://gtatown.com/map/airfields"
AVIATION = "https://gtatown.com/locations/airports"
GUIDE = "aviation-map-guide"
AIRFIELD_LABEL = re.compile(r"^(?:airfield|airstrip)(?:$| · )", re.I)


def enrich_aviation(entries, record):
    active = {r["slug"]: r for r in entries if r.get("published") and not r.get("retired")}
    assert GUIDE not in {r["slug"] for r in entries}
    coordinates = set()
    counts = Counter()
    for row in active.values():
        if row["category"] != "locations" or row.get("spoiler") or row.get("source_category") not in {"Transport", "Other buildings"}:
            continue
        name, slug = row["title"], row["slug"]
        if name.startswith("Helipad · ") and re.fullmatch(r"helipad-[a-z0-9-]+-ohelipad\d{3}", slug):
            kind, source = "Helipads", HELIPADS
            use = "Marked helipad within the fictional GTA VI map, not a confirmed helicopter spawn."
        elif AIRFIELD_LABEL.match(name) or slug == "henry-j-edwards-airport":
            kind, source = "Airfield and airport markers", AIRFIELDS
            use = "Airport or airfield marker. More than one reference may describe the same airport complex."
        elif slug in {"runway", "runway-vice-city-international-airport", "allied-air-hangar"}:
            kind, source = "Runways and hangars", AVIATION
            use = "A mapped facility within Vice City International Airport. This is not a separate airport or a guaranteed aircraft spawn."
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
    assert counts == {"Helipads": 50, "Airfield and airport markers": 11, "Runways and hangars": 3}
    guide = record("guias", GUIDE, "Aviation map: helipads and airfields",
                   "Distinguish mapped helipads, airports, airfields and their facilities in GTA VI.",
                   "map", "Transport guides", "community", path="/guides/" + GUIDE, order=1396,
                   published=True, spoiler=False, aviation_coverage=[
                       {"kind": "Helipads", "mapped": counts["Helipads"], "source": HELIPADS},
                       {"kind": "Airfield and airport markers", "mapped": counts["Airfield and airport markers"], "source": AIRFIELDS},
                       {"kind": "Runways and hangars", "mapped": counts["Runways and hangars"], "source": AVIATION},
                   ])
    add_evidence(guide, facts=[
        ("Helipads", "50 existing Hub pins. A helipad does not guarantee a helicopter will appear there."),
        ("Airfields and airports", "11 existing markers. They are map references, not a count of eleven distinct airports."),
        ("Facilities", "Three existing runway and hangar markers inside the Vice City airport complex, indexed separately."),
        ("Reference scope", "The cited community layers display a broader snapshot (53 helipads and 25 airfield-layer markers). The Hub does not claim matching coverage or introduce inferred points."),
    ], sources=[HELIPADS, AIRFIELDS, AVIATION])
    return [*entries, guide]
