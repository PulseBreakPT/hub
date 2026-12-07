from content import build_entries
from editorial_dossiers import PLACE_ARTICLES


def test_editorial_pilot_is_original_and_preserves_structured_progress_inputs():
    rows = [e for e in build_entries() if e.get("published") and not e.get("retired")]
    written = [e for e in rows if e.get("editorial_article")]
    assert len(written) == 125
    assert sum(bool(e.get("fish_species")) for e in written) == 35
    assert sum(e.get("racing_kind") == "Gold challenges" for e in written) == 13
    assert sum(e.get("category") == "propriedades" for e in written) == 14
    assert sum(e["slug"].startswith("lure-") for e in written) == 6
    assert sum(e["slug"].startswith("top-fun-") for e in written) == 14
    assert sum(e.get("minigame_kind") == "Video games" for e in written) == 4
    assert sum(e.get("minigame_kind") == "Mini golf" for e in written) == 3
    for venue in (e for e in written if e["slug"].startswith("top-fun-")):
        assert len(venue["racing_references"]) == 5
        assert {"Stage 1", "Stage 2", "Stage 3"} <= dict(venue["facts"]).keys()
    assert any(e["slug"] == "activity-mini-golf" and e.get("minigame_references") for e in written)
    card_sets = [e for e in written if e.get("card_set_total")]
    assert len(card_sets) == 18 and sum(e["card_set_total"] for e in card_sets) == 480
    assert sum(bool(e.get("card_set_detailed")) for e in card_sets) == 7
    assert sum(bool(e.get("card_members")) for e in card_sets) == 7
    assert all(len(e["card_members"]) == e["card_set_total"] for e in card_sets if e.get("card_set_detailed"))
    blocks = [e["editorial_article"] for e in written]
    assert len({b["lede"] for b in blocks}) == len({b["sections"][0][1] for b in blocks}) == 125
    assert all("**" in b["lede"] and b["lede"].count("**") == 2 for b in blocks)
    assert all(not e.get("spoiler") and e.get("facts") and e.get("sources") for e in written)
    assert all(e.get("fishing_references") for e in written if e.get("fish_species") or e["slug"].startswith("lure-"))
    assert all(e.get("source_map") and e.get("racing_references") for e in written if e.get("racing_kind") == "Gold challenges")
    from garage_budget import PURCHASES
    index = {e["slug"]: e for e in written}
    for slug, price, discount in PURCHASES:
        row = index[slug]
        lede = row["editorial_article"]["lede"]
        assert f"${price:,}" in lede and f"${discount:,}" in lede
        assert dict(row["facts"])["Vehicle registration slots"] == "1"
        assert "garage-budget-and-little-boxes" in row["setup_refs"]
    assert not any(e["slug"] in ("mcclane-garage", "diablo-roofing-garage") for e in written)

    assert len(PLACE_ARTICLES) == 17
    places = [index[slug] for slug in PLACE_ARTICLES]
    assert sum(place["category"] == "mapa" for place in places) == 6
    assert sum(bool(place.get("source_map")) for place in places) == 10
    assert sum(bool(place.get("dossier_subject_still")) for place in places) == 7
    assert all(any("rockstargames.com/VI/" in url for url in place["sources"]) for place in places if place["slug"] != "mount-kalaga-national-park-visitor-center")
    assert index["official-leonida-map-parks"]["parks_directory"]
    canyon = index["manifest-canyon"]
    assert "top-fun-port-gellhorn" in canyon["racing_references"]
    assert any("powerpyx.com/" in url for url in canyon["sources"])
