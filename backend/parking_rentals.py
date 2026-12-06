"""Parking and rental index, reusing already attributed map coordinates only."""
import re
from collections import Counter
from mission_guides import add_evidence

PARKING = "https://gtatown.com/map/parking"
RENTALS = "https://gtatown.com/map/vehicle-rentals"
GUIDE = "parking-and-vehicle-rental-guide"
EV_HUB = "ev-charger-capri-ha302f94"
CAPRI_PARK = "leonida-credit-union-car-park"
PARK_NAME = re.compile(r"^(?:parking(?= | ·)|covered parking lot|banner parking garage|x hotel parking lot|(?:leonida credit union )?car park)", re.I)
RENTAL_NAMES = {
    "vehicle-rental-frogswater-ovehiclerental001": "Thrillbilly Mud Club Rentals",
    "vehicle-rental-stockyard-ovehiclerental002": "Stockyard Speedshop Rentals",
    "vehicle-rental-washington-beach-ovehiclerental003": "Y Hotel Rentals",
    "vehicle-rental-bayside-ovehiclerental004": "LomBike Rental · Bayside",
    "vehicle-rental-ocean-beach-east-ovehiclerental005": "LomBike Rental · Elliott Design Museum",
}
UNMATCHED = [
    {"name": "LomBike Rental · The Shore Club", "county": "Vice-Dale County", "kind": "Rentals", "note": "Bayside reference"},
    {"name": "LomBike Rental · Honfleur Restaurant Français", "county": "Vice-Dale County", "kind": "Rentals", "note": "Ocean Beach South reference"},
]


def enrich_parking_rentals(entries, record):
    active = {e["slug"]: e for e in entries if e.get("published") and not e.get("retired")}
    counts, matched, seen = Counter(), set(), set()
    for e in active.values():
        if e["category"] != "locations" or e.get("spoiler"):
            continue
        slug = e["slug"]
        rental = RENTAL_NAMES.get(slug)
        parking = (
            e.get("source_category") in ("Transport", "Other buildings")
            and PARK_NAME.match(e["title"])
        )
        if not rental and not parking:
            continue
        m = e["source_map"]
        pos = (int(m["x"]), int(m["y"]))
        assert m["url"] == "https://gtatown.com/locations/" + e["source_id"]
        assert m["coordinate_system"] == "GTA Town native map coordinates"
        assert e["source_county"].endswith(" County") and e["source_area"] and pos not in seen
        seen.add(pos)
        kind = "Rentals" if rental else "Parking"
        counts[kind] += 1
        e.update(parking_rental_kind=kind)
        area, county = e["source_area"], e["source_county"]
        if rental:
            matched.add(slug)
            e["summary"] = f"{rental} is a vehicle rental reference in {area}, {county}. This pin does not grant vehicle ownership."
            facts = [("Rental branch", rental), ("Use", "Temporary access; vehicle selection and availability have not been independently confirmed for this branch.")]
            if slug == "vehicle-rental-bayside-ovehiclerental004":
                facts.append(("Reported rate", "The map label for this branch shows GTA$5. It is not a universal LomBike price."))
            add_evidence(e, facts=facts, sources=[RENTALS])
        else:
            e["summary"] = f"Mapped parking in {area}, {county}. This marker is not a claim that you can buy, register or permanently store a vehicle here."
            add_evidence(e, facts=[("Use", "Parking reference, not a confirmed property garage."),
                                   ("Access", "Opening conditions, fees and permanent storage are not confirmed for this marker.")],
                         sources=[PARKING])
    assert matched == set(RENTAL_NAMES) and counts == {"Parking": 38, "Rentals": 5}

    # The charger label names this exact car park. Same area, same source grid;
    # coordinates are close but not merged, because they identify different things.
    parking, charger = [active[k] for k in (CAPRI_PARK, EV_HUB)]
    assert parking["title"] in charger["title"]
    assert parking["source_area"] == charger["source_area"] == "Capri"
    assert parking["source_county"] == charger["source_county"] == "Mariana County"
    assert max(abs(int(parking["source_map"][k])-int(charger["source_map"][k])) for k in ("x", "y")) < 64
    parking["parking_rental_peer"] = EV_HUB
    charger["parking_rental_peer"] = CAPRI_PARK

    assert GUIDE not in {e["slug"] for e in entries}
    guide = record("guias", GUIDE, "Parking, rentals and owned garages",
                   "Choose between a mapped parking stop, a rental branch and a documented property garage in GTA VI.",
                   "map", "Shopping guides", "community", path="/guides/" + GUIDE, order=1395,
                   published=True, spoiler=False, parking_rental_references=UNMATCHED,
                   parking_rental_totals=[{"kind": "Parking", "mapped": counts["Parking"], "source": PARKING},
                                          {"kind": "Rentals", "mapped": counts["Rentals"], "reported": 7, "source": RENTALS}])
    add_evidence(guide, facts=[
        ("Parking", "38 existing Hub markers across four counties. The source layer may count additional places; the Hub does not infer a storage slot or a usable garage from a parking label."),
        ("Rentals", "Five matches out of seven named rental branches in the cited map. Two remain named references without reconciled Hub pins."),
        ("Owned garages", "Use the property dossiers for purchase or unlock evidence. Parking and rentals are not ownership."),
        ("Charging", "The Leonida Credit Union car park and nearby charger in Capri have separate pins linked by the explicit landmark reference."),
    ], sources=[PARKING, RENTALS])
    return [*entries, guide]
