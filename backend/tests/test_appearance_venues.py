from collections import Counter

from appearance_venues import enrich_appearance_venues
from gtatown_csv import merge_csv
from content import record


def test_appearance_venues_do_not_change_location_identity():
    rows = merge_csv([])
    before = {e["slug"]: (e["path"], e.get("source_map"), e.get("spoiler")) for e in rows}
    after = enrich_appearance_venues(rows, record)
    venues = [e for e in after if e.get("appearance_venue")]
    guide = next(e for e in after if e.get("appearance_coverage"))
    assert len(venues) == 23
    assert len(guide["appearance_references"]) == 6
    assert len(after) == len(before) + 1
    assert {e["slug"] for e in venues if e["appearance_ultimate"]} == {"electric-fang-tattoo", "sara-s-unisex-salon"}
    assert all((e["path"], e["source_map"], e.get("spoiler")) == before[e["slug"]] for e in venues)
    mapped = Counter(e["appearance_venue"] for e in venues)
    refs = Counter(e["kind"] for e in guide["appearance_references"])
    for row in guide["appearance_coverage"]:
        assert (mapped[row["kind"]], mapped[row["kind"]] + refs[row["kind"]]) == (row["mapped"], row["total"])
