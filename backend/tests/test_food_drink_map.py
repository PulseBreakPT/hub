from collections import Counter

from content import record
from food_drink_map import enrich_food_drink_map
from gtatown_csv import merge_csv


def test_food_drink_directory_separates_hub_pins_from_in_game_totals():
    rows = merge_csv([])
    original = {e["slug"]: (e["path"], e.get("source_map"), e.get("spoiler")) for e in rows}
    enriched = enrich_food_drink_map(rows, record)
    venues = [e for e in enriched if e.get("food_drink_kind")]
    guide = next(e for e in enriched if e.get("food_drink_coverage"))
    assert len(venues) == 335
    assert len(enriched) == len(original) + 1
    assert all(original[e["slug"]] == (e["path"], e["source_map"], e.get("spoiler")) for e in venues)
    assert Counter(e["food_drink_kind"] for e in venues) == {"Street food": 181, "Bars": 138, "Liquor stores": 16}
    assert [row["game_total"] for row in guide["food_drink_coverage"]] == [118, 122, 14]
    wonder_whale = next(e for e in venues if e["slug"] == "bar-key-lento-obar015")
    assert wonder_whale["food_drink_parent"]["path"] == "/locations/wonder-whale"
    assert wonder_whale["path"] != wonder_whale["food_drink_parent"]["path"]
