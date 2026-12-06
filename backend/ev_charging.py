"""Publish only the EV charger points already in the attributed Hub map catalogue."""
from collections import Counter
import re
from mission_guides import add_evidence

GUIDE = "electric-vehicle-charging-guide"
DIRECTORY = "https://www.gtasixmap.com/guides/ev-chargers"
GAMEPLAY = "https://www.pcgamer.com/games/grand-theft-auto/gta-6-refuel-repair-cars/"
COUNTIES = ("Vice-Dale County", "Mariana County", "Kelly County", "Leonard County", "Lummox County")
SOURCE_ID = re.compile(r"ev-charger-[a-z0-9-]+-(?:oevcharger\d{3}|h[a-f0-9]{7})")


def enrich_ev_charging(entries, record):
    assert not any(e["slug"] == GUIDE for e in entries)
    county_totals = Counter()
    coordinates, seen = set(), set()
    for e in entries:
        if not (e.get("published") and not e.get("retired") and e["category"] == "locations"
                and e.get("source_category") == "Transport" and e["title"].startswith("EV charger · ")
                and SOURCE_ID.fullmatch(e.get("source_id", ""))):
            continue
        pin = e.get("source_map", {})
        pos = (int(pin["x"]), int(pin["y"]))
        assert pin["url"] == "https://gtatown.com/locations/" + e["source_id"]
        assert pin["coordinate_system"] == "GTA Town native map coordinates"
        assert all(0 <= n < 65536 for n in pos)
        assert e["source_id"] not in seen and pos not in coordinates and e["source_county"] in COUNTIES
        assert e["source_area"] and not e.get("spoiler")
        seen.add(e["source_id"])
        coordinates.add(pos)
        county_totals[e["source_county"]] += 1
        e.update(ev_charger=True, summary=f"Electric vehicle charging point reported in {e['source_area']}, {e['source_county']}.")
        add_evidence(e, facts=[
            ("In-game service", "Electric vehicle charging, separate from a petrol pump."),
            ("How to charge in GTA VI", "Park close to a charging point and choose Charge Vehicle when the interaction appears. The game shows the cost before you confirm."),
            ("Coverage", "This is an attributed Hub map pin. The price and charger properties have not been independently measured at this point."),
        ], sources=[GAMEPLAY])
    assert len(seen) == 123 and all(county_totals[c] for c in COUNTIES)
    guide = record("guias", GUIDE, "Electric vehicle charging",
                   "Locate reported electric vehicle charging points and use the charging interaction in GTA VI Story Mode.",
                   "map", "Shopping guides", "community", path="/guides/" + GUIDE, order=1394,
                   published=True, spoiler=False, ev_reference_count=126,
                   ev_charging_counties=[{"county": c, "pins": county_totals[c]} for c in COUNTIES])
    add_evidence(guide, facts=[
        ("Charging in Story Mode", "Bring an electric vehicle close to a charging point and select Charge Vehicle. The interaction displays the cost and the observed sequence restores the battery."),
        ("Not a petrol pump", "Petrol vehicles use the Refuel interaction. The Hub keeps petrol stations and electric charging points in two different directories."),
        ("Hub map coverage", "123 attributed pins across five counties; these are not an official completion requirement or a count of physical plugs."),
        ("Comparison reference", "A separate community directory lists 126 charger pins. The two datasets were not reconciled point for point, so no additional coordinates were inferred."),
    ], sources=[GAMEPLAY, DIRECTORY])
    return [*entries, guide]
