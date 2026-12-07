from card_collection import GUIDE, JACK_KEY, JACK_RED_PINS, JACK_WALKTHROUGH
from content import build_entries


def test_jack_of_hearts_keeps_existing_progress_and_maps_and_completes_the_roster():
    public = {row["slug"]: row for row in build_entries() if row.get("published") and not row.get("retired")}
    deck = public["card-set-" + JACK_KEY]
    cards = [public[slug] for slug in deck["card_members"]]
    facts = [dict(card["facts"]) for card in cards]
    assert deck["card_set_total"] == len(cards) == 36
    assert deck["card_set_detailed"] and len({card["slug"] for card in cards}) == 36
    assert [int(fact["In-game card number"]) for fact in facts] == list(range(1, 37))
    assert len({fact["Variant in progress"] for fact in facts}) == 36
    assert all(fact["Gameplay location"] for fact in facts)
    assert all(card["card_unique"] and JACK_WALKTHROUGH in card["sources"] for card in cards)
    imported = {card["slug"] for card in cards if card.get("source_map")}
    assert len(imported) == 36 and JACK_RED_PINS <= imported
    assert {card["slug"] for card, fact in zip(cards, facts) if fact.get("Source label")} == JACK_RED_PINS
    assert all(not card["slug"].startswith("collectible-card-jack-of-hearts-dancers-") for card in cards)
    assert all(fact.get("Number", fact["In-game card number"]) == fact["In-game card number"] for fact in facts)
    assert [cards[n - 1]["slug"] for n in (3, 10, 21, 27, 32)] == [
        "jack-of-hearts-card-kadisha-pink-vice-city",
        "jack-of-hearts-card-brianna-blue-deep-red",
        "jack-of-hearts-card-zaria-ri-ri-luckett-gold",
        "jack-of-hearts-card-lexi-campbell-gold-port-gellhorn",
        "jack-of-hearts-card-pricilla-pace-silver",
    ]
    assert deck["slug"] in public[GUIDE]["card_refs"]
    assert sum(row.get("card_set_total") or 0 for row in public.values()) == 480
