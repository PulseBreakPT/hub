from content import build_entries
from television_catalogue import CAST, CREDITS, GUIDE


def test_tv_role_references_do_not_change_collectible_progress():
    public = {row["slug"]: row for row in build_entries() if row.get("published") and not row.get("retired")}
    linked = {slug: row for slug, row in public.items() if GUIDE in row.get("television_refs", [])}
    cards = {slug: row for slug, row in linked.items() if "card: " in row["title"]}
    assert len(cards) >= 18
    assert {dict(row["facts"])["Voice in Right Wing"] for row in cards.values()} == set(CAST.values())
    assert all(row.get("source_map") and CREDITS in row["sources"] for row in cards.values())
    assert "right-wing-americas-hero-card-right-wing-vs-left-wing" not in linked
    assert "right-wing-americas-hero-card-right-wings-truck-blue" not in linked
    deck = public["card-set-right-wing-americas-hero"]
    assert deck["card_set_total"] == 36 and not deck["card_set_detailed"] and not deck["card_members"]
    assert public["reading-the-johnsons"]["exploration_guide"] == "reading-checklist-roadmap"
    assert CREDITS in public["macca-the-gator"]["sources"]
    assert all(not public[slug].get("spoiler") for slug in public[GUIDE]["television_refs"])
    assert len(public[GUIDE]["facts"]) == 9
