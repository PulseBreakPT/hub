"""Surface existing road and rail crossing references without inventing access or coordinates."""
from collections import Counter
import re
from mission_guides import add_evidence

CROSSINGS = "https://gtatown.com/locations/bridges"
BRIDGES = "https://gtatown.com/map/bridges"
PASS = "https://www.powerpyx.com/gta-6-all-under-the-bridges-locations/"
GUIDE = "bridges-and-tunnels-guide"
NAMED = {
    "bocamar-bridge", "rivo-bridge", "tequesta-retreat-bridge", "catalan-boulevard-bridge",
    "star-island-bridge", "escher-bridge", "stiltsville-bridge", "drawbridge",
}
OTHER_TUNNELS = {"port-vice-city-tunnel", "port-vc-tunnel", "tunnel-entrance"}
GROUPS = {
    "Road and unclassified bridges": "A bridge marked on the map. A generic bridge label does not establish a named road, vehicle access or the stunt location.",
    "Rail bridges": "The original source label identifies a train bridge. This is not a station or a confirmed service route.",
    "Rail tunnels": "The original source label identifies a train tunnel. Points can represent different portals of the same tunnel.",
    "Other tunnel references": "A mapped tunnel or approach. Two nearby reference points can describe the same infrastructure; passage and access are not inferred.",
    "Footbridges": "The source classifies this as a footbridge. Do not treat it as a vehicle crossing.",
}


def group_for(row):
    name, slug = row["title"], row["slug"]
    if re.match(r"^Train Bridge(?:$| · )", name, re.I):
        return "Rail bridges"
    if re.match(r"^Train Tunnel(?:$| · )", name, re.I):
        return "Rail tunnels"
    if re.match(r"^Bridge(?:$| · )", name, re.I) or slug in NAMED:
        return "Road and unclassified bridges"
    if re.match(r"^Tunnel(?:$| · )", name, re.I) or slug in OTHER_TUNNELS:
        return "Other tunnel references"
    if slug == "footbridge-lummox-county":
        return "Footbridges"
    return None


def enrich_crossings(entries, record):
    points, counts = set(), Counter()
    counties = Counter()
    assert GUIDE not in {r["slug"] for r in entries}
    for row in entries:
        if not row.get("published") or row.get("retired") or row.get("spoiler") or row["category"] != "locations":
            continue
        if row.get("source_category") not in {"Transport", "Other buildings"} or not row.get("source_map"):
            continue
        kind = group_for(row)
        if not kind:
            continue
        pin = row["source_map"]
        pos = int(pin["x"]), int(pin["y"])
        assert pos not in points and all(0 <= n < 65536 for n in pos)
        assert pin["coordinate_system"] == "GTA Town native map coordinates" and pin["url"] == "https://gtatown.com/locations/" + row["source_id"]
        points.add(pos)
        counts[kind] += 1
        counties[row["source_county"]] += 1
        row["crossing_kind"] = kind
        add_evidence(row, facts=[("Crossing type", kind), ("What this pin represents", GROUPS[kind])],
                     sources=[CROSSINGS])
    assert counts == {"Road and unclassified bridges": 55, "Rail bridges": 21, "Rail tunnels": 10, "Other tunnel references": 6, "Footbridges": 1}
    guide = record("guias", GUIDE, "Bridge and tunnel map guide",
                   "Browse 93 existing map points and distinguish a rail structure, a road crossing and a flight challenge.",
                   "map", "Transport guides", "community", path="/guides/" + GUIDE, order=1398,
                   published=True, spoiler=False, crossing_coverage=[{"kind": kind, "mapped": counts[kind]} for kind in GROUPS])
    add_evidence(guide, facts=[
        *[(kind, f"{counts[kind]} mapped. {description}") for kind, description in GROUPS.items()],
        ("County coverage", "; ".join(f"{county}: {n}" for county, n in sorted(counties.items()))),
        ("Landmarks and stunts", "These places are infrastructure references, not individual Under the Bridge completions. A separate challenge can use another marker on or near the same structure."),
        ("Named routes", "Bocamar Bridge, Rivo Bridge and Port Vice City Tunnel are named examples. The source layer differs from this catalogue and can include other places. No new points or travel routes were inferred."),
    ], sources=[CROSSINGS, BRIDGES, PASS])
    return [*entries, guide]
