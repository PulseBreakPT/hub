from content import build_entries, slugify
from fishing_catalogue import ACTIVITY, FISH_BY_LURE, GUIDE, LURES, NAMES, RECORDED_CATCHES


def test_reciprocal_species_and_tackle_links_do_not_move_hotspots():
    public = {e["slug"]: e for e in build_entries() if e.get("published") and not e.get("retired")}
    species = [public[slugify(name)] for name in NAMES]
    count = 0
    for key, title, *_ in LURES:
        lure = public["lure-" + key]
        names = FISH_BY_LURE[key]
        assert dict(lure["facts"])["Species linked"] == str(len(names))
        for name in names:
            fish = public[slugify(name)]
            assert dict(fish["facts"])["Lure to try"] == title
            assert lure["slug"] in fish["fishing_references"] and fish["slug"] in lure["fishing_references"]
            assert GUIDE in lure["fishing_references"] and ACTIVITY in fish["fishing_references"]
            count += 1
    assert count == 34
    assert sum(bool(dict(fish["facts"]).get("Reported hotspot")) for fish in species) == 33
    assert RECORDED_CATCHES in public["atlantic-spanish-mackerel"]["sources"]
    assert "size is not independently established" in dict(public["black-drum"]["facts"])["Lure to try"]
    for slug in ("atlantic-tarpon", "leonida-gar"):
        fish = public[slug]
        assert not fish.get("source_map") and "Reported waters" in dict(fish["facts"])
    assert "Progress → Animals → Fishing" in dict(public[ACTIVITY]["facts"])["Species log"]
