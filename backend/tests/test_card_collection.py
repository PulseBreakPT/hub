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


def test_nine1nine_keeps_existing_cards_and_uses_menu_order_not_map_index():
    from card_collection import NINE_FIELD_GUIDE, NINE_GAMEPLAY, NINE_KEY, NINE_MAP_AREA_ALTERNATIVES

    public = {row["slug"]: row for row in build_entries() if row.get("published") and not row.get("retired")}
    deck = public["card-set-" + NINE_KEY]
    cards = [public[slug] for slug in deck["card_members"]]
    facts = [dict(card["facts"]) for card in cards]
    assert deck["card_set_total"] == len(cards) == 36 and deck["card_set_detailed"]
    assert len({card["slug"] for card in cards}) == len({fact["Variant in progress"] for fact in facts}) == 36
    assert [int(fact["In-game card number"]) for fact in facts] == list(range(1, 37))
    assert all(card.get("source_map") and card["card_unique"] for card in cards)
    assert all({NINE_FIELD_GUIDE, NINE_GAMEPLAY} <= set(card["sources"]) for card in cards)
    assert facts[0]["Variant in progress"] == "Aimie (Pink)" and cards[0]["slug"] == "nine1nine-card-amie-pink-key-lento"
    assert facts[16]["Variant in progress"] == "Georgia (Purple)" and "Georgina" in facts[16]["Name note"]
    assert facts[21]["Variant in progress"] == "Clarissa (Bronze)" and facts[21]["Number"] == "1"
    assert "imported map index" in facts[21]["Numbering note"]
    assert {i for i, f in enumerate(facts, 1) if "not repositioned" in f.get("Location note", "")} == NINE_MAP_AREA_ALTERNATIVES
    assert deck["slug"] in public[GUIDE]["card_refs"] and "nine1nine" in deck["card_refs"]


def test_manatees_counts_distinct_variants_not_shared_or_alternate_pickups():
    from card_collection import MANATEES_FIELD_GUIDE, MANATEES_KEY

    index = {row["slug"]: row for row in build_entries() if row.get("published") and not row.get("retired")}
    deck = index["card-set-" + MANATEES_KEY]
    cards = [index[slug] for slug in deck["card_members"]]
    facts = [dict(card["facts"]) for card in cards]
    assert len(cards) == deck["card_set_total"] == len({row["slug"] for row in cards}) == 24
    assert [int(fact["In-game card number"]) for fact in facts] == list(range(1, 25))
    assert all(card["card_unique"] and MANATEES_FIELD_GUIDE in card["sources"] for card in cards)
    assert sum(bool(card.get("source_map")) for card in cards) == 19
    assert facts[10]["Variant in progress"] == "John Morgan (Green)"
    assert facts[11]["Variant in progress"] == "John Morgan (Dusty Pink)"
    assert "same spot" in facts[10]["Gameplay location"] and "Green variant" in facts[11]["Gameplay location"]
    assert deck["slug"] in index[GUIDE]["card_refs"]
    assert not index["vice-city-manatees-card-reggie-pierce-card-vice-city-manatees-020"].get("card_unique")
    assert not index["vice-city-manatees-card"].get("card_unique")


def test_ratface_uses_menu_numbers_with_a_distinct_mark_for_each_variant():
    from card_collection import RATFACE_FIELD_GUIDE, RATFACE_KEY, RATFACE_MATCHES

    index = {row["slug"]: row for row in build_entries() if row.get("published") and not row.get("retired")}
    deck = index["card-set-" + RATFACE_KEY]
    cards = [index[slug] for slug in deck["card_members"]]
    facts = [dict(card["facts"]) for card in cards]
    assert deck["card_set_detailed"] and len(cards) == deck["card_set_total"] == 36
    assert len({card["slug"] for card in cards}) == len({fact["Variant in progress"] for fact in facts}) == 36
    assert [int(fact["In-game card number"]) for fact in facts] == list(range(1, 37))
    assert all(fact["Gameplay location"] for fact in facts)
    assert all(card["card_unique"] and RATFACE_FIELD_GUIDE in card["sources"] for card in cards)
    assert {i: row["slug"] for i, row in enumerate(cards, 1) if row.get("source_map")} == RATFACE_MATCHES
    assert facts[12]["Variant in progress"] == "Captain Kreuks (Purple)"
    assert facts[14]["Variant in progress"] == "Captain Kreuks (Blue)"
    assert facts[20]["Gameplay location"].startswith("Capri:")
    assert facts[35]["Gameplay location"].startswith("Ocean Beach:")
    for ambiguous in ("disastrous-duo", "ratster-card-legends-of-ratface-013"):
        pin = index["legends-of-ratface-card-" + ambiguous]
        assert pin["card_set_slug"] == deck["slug"] and not pin.get("card_unique")
    assert deck["slug"] in index[GUIDE]["card_refs"]
    assert sum(row.get("card_set_total") or 0 for row in index.values()) == 480


def test_swingers_deck_preserves_existing_pins_and_disputed_leads():
    from card_collection import SWINGERS_FIELD_GUIDE, SWINGERS_GARTH_LEADS, SWINGERS_KEY, SWINGERS_MATCHES
    index = {e["slug"]:e for e in build_entries() if e.get("published") and not e.get("retired")}
    deck = index["card-set-" + SWINGERS_KEY]
    cards = [index[slug] for slug in deck["card_members"]]
    assert deck["card_set_detailed"] and len({row["slug"] for row in cards}) == deck["card_set_total"] == 24
    assert {i: row["slug"] for i, row in enumerate(cards, 1) if row.get("source_map")} == SWINGERS_MATCHES
    for i, row in enumerate(cards, 1):
        assert str(i) == dict(row["facts"])["In-game card number"]
        assert row["card_unique"] and SWINGERS_FIELD_GUIDE in row["sources"]
    bad_pins = [index[slug] for slug in (*SWINGERS_GARTH_LEADS, "liberty-city-swingers-card-blake-balls-purple")]
    assert all(not row.get("card_unique") and row["source_map"] for row in bad_pins)
    assert set(SWINGERS_GARTH_LEADS) <= set(cards[1]["card_refs"])
    assert "random yellow-box loot" in dict(cards[1]["facts"])["Gameplay location"]
    assert "Silver" in dict(cards[16]["facts"])["Variant in progress"] and not cards[16].get("source_map")
    assert len([row for row in cards if row.get("editorial_article")]) == 10


def test_penetrators_menu_order_preserves_pins_without_promoting_ambiguous_leads():
    from card_collection import PENETRATORS_FIELD_GUIDE, PENETRATORS_KEY, PENETRATORS_LEADS, PENETRATORS_MATCHES

    index = {e["slug"]: e for e in build_entries() if e.get("published") and not e.get("retired")}
    deck = index["card-set-" + PENETRATORS_KEY]
    cards = [index[slug] for slug in deck["card_members"]]
    facts = [dict(card["facts"]) for card in cards]
    assert deck["card_set_detailed"] and len({row["slug"] for row in cards}) == deck["card_set_total"] == 24
    assert {i: row["slug"] for i, row in enumerate(cards, 1) if row.get("source_map")} == PENETRATORS_MATCHES
    assert len(PENETRATORS_MATCHES) == 16
    assert [int(fact["In-game card number"]) for fact in facts] == list(range(1, 25))
    assert facts[10]["Variant in progress"] == "Remy Herbert (Blue)" and "Navy Blue" in facts[10]["Colour labels"]
    assert facts[16]["Variant in progress"] == "Lev Volkov (Silver)"
    assert len({fact["Variant in progress"] for fact in facts}) == 24
    for card in cards:
        assert card["card_unique"] and PENETRATORS_FIELD_GUIDE in card["sources"] and card["editorial_article"]
    for number, slug in PENETRATORS_LEADS.items():
        member = cards[number - 1]
        assert not member.get("source_map") and slug in member["card_refs"]
        assert index[slug]["source_map"] and not index[slug].get("card_unique") and member["slug"] in index[slug]["card_refs"]
    assert deck["slug"] in index[GUIDE]["card_refs"]
    assert sum(row.get("card_set_total") or 0 for row in index.values()) == 480


def test_wrath_distinguishes_contested_routes_from_unique_cards_and_old_pins():
    from card_collection import WRATH_FIELD_GUIDE, WRATH_FOCUS, WRATH_KEY, WRATH_LEADS, WRATH_LEONIDA_GUIDE, WRATH_MATCHES
    index = {e["slug"]: e for e in build_entries() if e.get("published") and not e.get("retired")}
    deck = index["card-set-" + WRATH_KEY]
    cards = [index[slug] for slug in deck["card_members"]]
    facts = [dict(card["facts"]) for card in cards]
    assert deck["card_set_detailed"] and len({row["slug"] for row in cards}) == deck["card_set_total"] == 24
    assert {i: row["slug"] for i, row in enumerate(cards, 1) if row.get("source_map")} == WRATH_MATCHES
    assert len(WRATH_MATCHES) == 16
    assert [int(fact["In-game card number"]) for fact in facts] == list(range(1, 25))
    assert len({fact["Variant in progress"] for fact in facts}) == 24
    assert "Capri" in facts[6]["Area disagreement"] and "Ocean Beach" in facts[6]["Area disagreement"]
    assert not cards[6].get("source_map") and "Hamlet" in facts[7]["Area disagreement"]
    assert all(card["card_unique"] and {WRATH_FIELD_GUIDE, WRATH_LEONIDA_GUIDE, WRATH_FOCUS} <= set(card["sources"]) and card["editorial_article"] for card in cards)
    for n, slug in WRATH_LEADS.items():
        member = cards[n-1]
        assert not member.get("source_map") and slug in member["card_refs"]
        assert index[slug]["source_map"] and not index[slug].get("card_unique") and member["slug"] in index[slug]["card_refs"]
    assert deck["slug"] in index[GUIDE]["card_refs"]
    assert sum(row.get("card_set_total") or 0 for row in index.values()) == 480
