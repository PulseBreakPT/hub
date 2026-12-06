"""Index existing fictional waterfront pins without inferring access or boat spawns."""
from collections import Counter
from mission_guides import add_evidence

MAP = "https://gtatown.com/locations/marinas"
SECONDARY = "https://mygta.gg/map/docks-and-marinas/"
BRIAN = "https://www.rockstargames.com/VI/only-in-leonida/brian"
GUIDE = "waterfront-map-guide"
GROUPS = {
    "Marinas and boatyards": (
        "vice-beach-marina", "brian-s-boat-works-and-marina", "key-lento-transport-hub-l333",
        "shoreline-building-l567", "marina", "bayside-building-l1149", "buckskin-leisure-spot-l1782",
        "goose-key-building-l2884", "marina-mariana-county", "vice-beach-building-l2995",
        "marina-oldby-island-omarina002", "marina-waning-sands-omarina015", "marina-dalton-island-omarina013",
        "marina-gloriana-key-omarina014", "perfecto-boatyard-and-marina", "marina-peacock-bay",
        "marina-gloriana-key-omarina016", "key-lento-marina-club",
    ),
    "Piers and docks": ("captain-s-pier", "pier", "pier-capri", "docks", "dry-dock"),
    "Boat ramps": ("boat-ramp-abismo-key", "boat-ramp", "marina-haulover-omarina017"),
    "Ferry terminals": ("ferry-terminal-ferry-island-rf0", "ferry-terminal-dalton-island-rf1"),
    "Boatyard facilities": ("brian-s-marina-workshop", "brian-s-marina-boat-racks"),
}
CORROBORATED = {
    "vice-beach-marina", "brian-s-boat-works-and-marina", "key-lento-transport-hub-l333",
    "shoreline-building-l567", "bayside-building-l1149", "buckskin-leisure-spot-l1782",
    "goose-key-building-l2884", "vice-beach-building-l2995", "marina-oldby-island-omarina002",
    "marina-peacock-bay", "key-lento-marina-club",
}
DETAILS = {
    "Marinas and boatyards": "Mapped waterfront site. The marker alone does not establish access, boat availability, rental or storage.",
    "Piers and docks": "Mapped pier or dock, not a confirmed ferry stop, marina or guaranteed boat spawn.",
    "Boat ramps": "The original source label identifies a boat ramp. It is not a marina or a guaranteed place to find a boat.",
    "Ferry terminals": "An existing ferry terminal marker, listed separately from marinas. See the transit catalogue for route and fare evidence.",
    "Boatyard facilities": "An individual facility at Brian's boatyard, not another marina. This marker does not establish a purchasable service.",
}


def enrich_waterfront(entries, record):
    active = {r["slug"]: r for r in entries if r.get("published") and not r.get("retired") and r["category"] == "locations"}
    assert GUIDE not in {r["slug"] for r in entries}
    coordinates = set()
    counties = Counter()
    coverage = []
    for kind, slugs in GROUPS.items():
        coverage.append({"kind": kind, "mapped": len(slugs)})
        for slug in slugs:
            row = active[slug]
            pin = row["source_map"]
            pos = int(pin["x"]), int(pin["y"])
            assert not row.get("spoiler") and row["source_area"] and row["source_county"].endswith(" County")
            assert pin["url"] == "https://gtatown.com/locations/" + row["source_id"]
            assert pin["coordinate_system"] == "GTA Town native map coordinates" and all(0 <= n < 65536 for n in pos)
            assert pos not in coordinates
            coordinates.add(pos)
            counties[row["source_county"]] += 1
            row["waterfront_kind"] = kind
            facts = [("Waterfront map layer", kind), ("What the pin represents", DETAILS[kind])]
            sources = [SECONDARY] if slug in CORROBORATED else []
            if slug == "brian-s-boat-works-and-marina":
                facts.append(("Story connection", "Rockstar's Brian Heder profile establishes that he operates a boatyard with Lori; the public community map provides this location name and point."))
                sources.append(BRIAN)
            add_evidence(row, facts=facts, sources=sources)
    guide = record("guias", GUIDE, "Waterfront map: marinas, piers and boat ramps",
                   "Find waterfront landmarks in GTA VI and tell local boat ramps, marina sites and ferry terminals apart.",
                   "map", "Transport guides", "community", path="/guides/" + GUIDE, order=1397,
                   published=True, spoiler=False, waterfront_coverage=coverage)
    add_evidence(guide, facts=[
        *[(line["kind"], f"{line['mapped']} existing map references. {DETAILS[line['kind']]}") for line in coverage],
        ("County coverage", "; ".join(f"{county}: {n}" for county, n in sorted(counties.items()))),
        ("Distinct map pins, not unique businesses", "A marina and its workshop or boat racks can belong to the same complex. Separate markers do not imply separate businesses."),
        ("Reference scope", "The Hub indexes existing points in these five groups; other maps use different layer boundaries. No new coordinates, rental prices, boat spawn or public access guarantees are inferred."),
    ], sources=[MAP, SECONDARY, BRIAN])
    return [*entries, guide]
