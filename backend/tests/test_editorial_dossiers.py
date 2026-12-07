from content import build_entries


def test_editorial_pilot_is_original_and_preserves_structured_progress_inputs():
    rows = [e for e in build_entries() if e.get("published") and not e.get("retired")]
    written = [e for e in rows if e.get("editorial_article")]
    assert len(written) == 48
    assert sum(bool(e.get("fish_species")) for e in written) == 35
    assert sum(e.get("racing_kind") == "Gold challenges" for e in written) == 13
    blocks = [e["editorial_article"] for e in written]
    assert len({b["lede"] for b in blocks}) == len({b["sections"][0][1] for b in blocks}) == 48
    assert all("**" in b["lede"] and b["lede"].count("**") == 2 for b in blocks)
    assert all(not e.get("spoiler") and e.get("facts") and e.get("sources") for e in written)
    assert all(e.get("fishing_references") if e.get("fish_species") else e.get("source_map") and e.get("racing_references") for e in written)
