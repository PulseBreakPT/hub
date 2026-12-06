from collections import Counter
from content import build_entries


def test_clothing_map_keeps_named_pins_distinct_from_unmatched_listings():
    entries = build_entries()
    pins = {e["slug"]: e for e in entries if e.get("clothing_branch")}
    assert len(pins) == 60
    assert len({(e["source_map"]["x"], e["source_map"]["y"]) for e in pins.values()}) == 60
    assert "locations-stock-305" not in pins
    assert "clothing-capri-oclothing071" not in pins
    guide = next(e for e in entries if e["slug"] == "clothing-store-branches-guide")
    references = guide["clothing_references"]
    assert len(references) == 7 and all("source_map" not in r for r in references)
    counts = Counter(e["clothing_branch"] for e in pins.values())
    for group in guide["clothing_coverage"]:
        assert counts[group["kind"]] == group["mapped"]
        assert group["total"] - group["mapped"] == sum(r["kind"] == group["kind"] for r in references)
    assert pins["clothing-key-lento-oclothing044"]["dossier_subject_still"] == "wonder-whale-rockstar"
    assert pins["clothing-stockyard-oclothing001"]["dossier_subject_still"] == "stock-305-rockstar"
