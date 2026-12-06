"""Reviewed game-label references for convenience stores, no inferred shop pins."""
import json
from pathlib import Path
from mission_guides import add_evidence

SOURCE = "https://www.powerpyx.com/gta-6-all-convenience-stores-locations/"
GUIDE = "convenience-store-supplies"


def enrich_convenience_stores(entries, record):
    counties = json.loads((Path(__file__).parent / "data/convenience_references.json").read_text(encoding="utf-8"))
    active = {e["slug"]: e for e in entries if e.get("published") and not e.get("retired")}
    mapped, unresolved = set(), []
    for county, stores in counties.items():
        labels = set()
        for label, slug in stores:
            assert label not in labels
            labels.add(label)
            if not slug:
                unresolved.append({"name": label, "county": county})
                continue
            row = active[slug]
            assert slug not in mapped and row["category"] == "locations"
            assert row.get("source_county") == county and row.get("source_category") == "Shops"
            assert row.get("source_map", {}).get("url")
            mapped.add(slug)
            row["convenience_store"] = label
            add_evidence(row, facts=[
                ("Game directory", "Food & Drink → Convenience Stores"),
                ("Game branch", label),
                ("Finding the store", "Look for a blue shopping-bag marker as the map is uncovered."),
                ("Shop type", "Convenience shops sell supplies for recovery, feeding pets and stocking the home fridge. This is a shop-type guide, not a branch-specific inventory."),
            ], sources=[SOURCE])
    assert len(mapped) == 40 and len(unresolved) == 32
    assert GUIDE not in {e["slug"] for e in entries}
    guide = record("guias", GUIDE, "Convenience store supplies",
                   "Find GTA VI’s convenience stores and know what to buy for recovery, animals and the fridge.",
                   "shops", "Shopping guides", "community", path="/guides/" + GUIDE,
                   order=1390, published=True, spoiler=False,
                   convenience_reference_only=unresolved)
    add_evidence(guide, facts=[
        ("Zombix", "A recovery item for your character."),
        ("Pet food", "Use it when interacting with domestic animals you encounter in Leonida."),
        ("Groceries", "Store groceries in the fridge at home."),
        ("Finding stores", "In the in-game map, choose Food & Drink, then Convenience Stores. The game shows discoveries as you uncover the map."),
        ("Directory coverage", "72 source-listed branches in five counties. Exact Hub map references are linked for 40 of them."),
        ("Inventory", "No prices, exact stock counts or branch-specific inventories have been confirmed here."),
    ], sources=[SOURCE])
    entries.append(guide)
    return entries
