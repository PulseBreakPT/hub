from content import build_entries


def test_accessories_keep_named_branches_and_reference_only_entries_separate():
    rows = build_entries()
    guide = next(e for e in rows if e.get("accessory_coverage"))
    assert [r["total"] for r in guide["accessory_coverage"]] == [17, 15]
    assert [r["mapped"] for r in guide["accessory_coverage"]] == [14, 15]
    assert {r["name"] for r in guide["accessory_references"]} == {"Callus – Capri", "Callus – Decor District", "Podium Sports – Ocean Beach 1"}
    indexed = {e["slug"]: e for e in rows if e.get("accessory_shop")}
    assert len(indexed) == 29 and "zeke-s-gadgets" not in indexed and "game-horde" not in indexed
    assert indexed["we-have-shoes"]["accessory_chain_path"] == "/style/stores/whs"
    assert indexed["electronics-port-gellhorn-ophonestore002"]["source_area"] == "Port Gellhorn"
