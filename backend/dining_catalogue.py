"""Reconcile fictional dining directories without guessing repeated branches."""
import json
from pathlib import Path
from mission_guides import add_evidence

FAST = "https://www.powerpyx.com/gta-6-all-fast-food-stores-locations/"
CAFE = "https://www.powerpyx.com/gta-6-all-cafes-takeout-locations/"
GUIDE = "dining-map-and-food-guide"
GROUPS = {
    "Fast food": {"game_total": 21, "named": 21, "source": FAST, "icon": "Blue burger. Track these in the separate Fast Food map filter."},
    "Cafés & takeout": {"game_total": 87, "named": 86, "source": CAFE, "icon": "Blue cutlery. This venue belongs to the Cafes & Takeout map counter."},
    "Extra cafés": {"game_total": None, "named": 15, "source": CAFE, "icon": "White icon. This venue does not increase the Cafes & Takeout map counter."},
}


def enrich_dining(entries, record):
    groups = json.loads((Path(__file__).parent / "data/dining_references.json").read_text(encoding="utf-8"))
    active = {e["slug"]: e for e in entries if e.get("published") and not e.get("retired")}
    matched, references, coverage = set(), [], []
    for group, places in groups.items():
        spec = GROUPS[group]
        assert len(places) == spec["named"] == len({(c, name) for c, name, _ in places})
        count = 0
        for county, name, slug in places:
            if not slug:
                references.append({"county": county, "name": name, "kind": group})
                continue
            row = active[slug]
            assert slug not in matched and row.get("category") == "locations"
            assert row.get("source_county") == county and row.get("source_map", {}).get("url")
            matched.add(slug)
            count += 1
            row["dining_kind"] = group
            add_evidence(row, facts=[
                ("Dining directory", group),
                ("In-game reference", name),
                ("Game map icon", spec["icon"]),
            ], sources=[spec["source"]])
        coverage.append({"kind": group, "named": len(places), "mapped": count,
                         "game_total": spec["game_total"], "source": spec["source"]})
    assert len(matched) == 102 and len(references) == 20
    assert GUIDE not in {e["slug"] for e in entries}
    guide = record("guias", GUIDE, "Food, cafés & restaurant map guide",
                   "Distinguish GTA VI’s fast food and café discovery filters and find a meal for a temporary character-stat bonus.",
                   "shops", "Shopping guides", "community", path="/guides/" + GUIDE,
                   published=True, order=1392, spoiler=False,
                   dining_coverage=coverage, dining_reference_only=references)
    add_evidence(guide, facts=[
        ("Temporary food effects", "Fast-food shops and cafés sell meals with short-lived character-stat benefits. This directory does not assert a universal benefit or price."),
        ("Fast food", "Look for the blue burger under Food & Drink → Fast Food. All 21 entries in the walkthrough are individually named."),
        ("Cafés & takeout", "Look for blue cutlery under Food & Drink → Cafes & Takeout. The in-game total reported is 87; the walkthrough names 86 blue-icon entries."),
        ("Extra cafés", "The 15 separately documented white-icon venues do not count towards the 87 blue-icon discoveries."),
        ("Map precision", "The Hub links 102 verified branch matches to existing map pins. Twenty named branches lack an exact Hub pin association."),
        ("Convenience stores", "Groceries and other supplies are covered in the separate convenience-store directory."),
    ], sources=[FAST, CAFE])
    entries.append(guide)
    return entries
