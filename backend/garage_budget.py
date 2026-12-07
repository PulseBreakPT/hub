"""Reconcile in-game garage prices and separately reported property rewards."""
from mission_guides import add_evidence

DATE = "2026-12-07"
GUIDE = "garage-budget-and-little-boxes"
APP_PRICES = "https://gtaexp.com/guides/vehicles-equipment/gta-6-buy-garages"
DISCOUNTED = "https://www.powerpyx.com/gta-6-all-garage-locations/"
VINTAGE = "https://www.rockstargames.com/VI/add-ons/vintage-vice-city"
REWARD_MAP = "https://www.gtabase.com/gta-6/map/?feature=garages"
CONFLICT = "https://thegameswiki.com/gta6/map/garages"
AHOL = "https://www.powerpyx.com/gta-6-all-ahol-street-art-locations-geographies-of-trash/"

PURCHASES = (
    ("mitchel-auto-center", 5000, 4000),
    ("persistence-road-garage", 9500, 7600),
    ("7th-avenue-garage", 15000, 12000),
    ("store-n-bolt", 21000, 16800),
    ("wyatt-motors", 27000, 21600),
    ("vela-rota-driver-garage", 30000, 24000),
    ("bonita-court-garage", 42500, 34000),
    ("atlantic-court-garage", 50000, 40000),
)


def apply_garage_budget(entries, record):
    public = {e["slug"]: e for e in entries if e.get("published") and not e.get("retired")}

    def supplement(slug, facts=(), sources=(), refs=()):
        row = public[slug]
        add_evidence(row, facts=facts, sources=sources)
        if refs:
            row["setup_refs"] = list(dict.fromkeys([*row.get("setup_refs", ()), *refs]))
            if not row.get("setup_sections"):
                row["setup_label"] = "Related garage guides"
                row["setup_sections"] = [("Compare with the purchase list",
                    "Use the budget guide to separate counted purchases from story storage, rewards and add-ons.")]
        row["checked_at"] = DATE
        return row

    def append(row):
        assert not any(e["slug"] == row["slug"] or e["path"] == row["path"] for e in entries)
        entries.append(row)
        public[row["slug"]] = row

    assert sum(price for _, price, _ in PURCHASES) == 200000
    assert sum(price for _, _, price in PURCHASES) == 160000
    assert all(price * 4 == gold * 5 for _, price, gold in PURCHASES)
    for slug, price, gold in PURCHASES:
        row = supplement(slug, [
            ("Regular app price", f"${price:,}"),
            ("With BuckMe Gold", f"${gold:,}"),
            ("Buying the garage", "Open Vice City Real Estate when it appears after Daily Driver in Chapter 2. Compare the price on your own save before buying."),
        ], [APP_PRICES, DISCOUNTED], [GUIDE])
        row["summary"] = "One Story Mode registration slot. Compare the regular app price with the separate BuckMe Gold price."
        existing = dict(row["facts"])
        if existing["GTA Base reported price"] != f"${price:,}":
            supplement(slug, [("Price source note", "The GTA Base figure for this garage matches the reported Gold discount, not the regular price in the two-price guide.")])

    for slug, title, area, description, requirement, sources in (
        ("mcclane-garage", "McClane Garage", "Hamlet (community map reference)",
         "An off-app garage tied to the early Brian errand. The guides disagree on when the door becomes usable.",
         "PowerPyx reports opening the door on a return visit. The Games Wiki points to a later story condition. Try the in-game prompt; no exact first unlock or capacity is confirmed here.",
         [DISCOUNTED, CONFLICT, REWARD_MAP]),
        ("diablo-roofing-garage", "Diablo Roofing Garage", "Vice City (community map reference)",
         "A reward garage for the Geographies of Trash collection, not one of the eight Little Boxes purchases.",
         "PowerPyx reports it as the reward for finishing the Ahol Street Art collection. Its garage guide reports one slot. No exact Hub marker has been matched.",
         [DISCOUNTED, AHOL, REWARD_MAP]),
    ):
        append(record("propriedades", slug, title, description, "property", "Unlockable garages", "community",
                      path="/properties/"+slug, published=True, order=1420, spoiler=True))
        facts = [("Location",area),("Property type","Unlockable garages"),("How to unlock",requirement)]
        if slug == "diablo-roofing-garage":
            facts.append(("Vehicle registration slots","1"))
        supplement(slug, facts, sources, [GUIDE])

    supplement("shore-court-garage", [
        ("How to unlock", "Part of the Vintage Vice City Pack. Check that the pack is present on your game account."),
        ("Publisher versus map source", "Rockstar now names Shore Court and places it near Ocean Beach. The community map provides the pin; Rockstar does not state the slot count on this page."),
        ("Publisher-listed features", "Weapon locker and a place to hold goods before selling them to a fence in Story Mode."),
    ], [VINTAGE], [GUIDE, "vintage-stanier-and-garage-guide"])
    supplement("vintage-stanier-and-garage-guide", [
        ("Garage", "Rockstar identifies Shore Court on Shore Drive near Ocean Beach. Slot count is not stated on the publisher’s add-on page."),
        ("Access", "The car and garage are part of the Vintage Vice City Pack; verify your in-game entitlement."),
    ], [VINTAGE], ["shore-court-garage"])
    supplement("parking-and-vehicle-rental-guide", [("Garage prices", "The eight purchases are separate from rentals, story rewards and bonus storage. Compare the two reported price tiers in the budget guide.")],
               [APP_PRICES, DISCOUNTED], [GUIDE])
    supplement("trofeu-little-boxes", [("What counts", "Buy all eight garages through Vice City Real Estate. Story rewards and add-on garages are not part of this achievement.")],
               [DISCOUNTED, APP_PRICES], [GUIDE])

    append(record("guias", GUIDE, "Garage prices and Little Boxes",
        "Budget for the eight Vice City Real Estate purchases without counting story rewards or bonus garages as purchases.",
        "property", "Vehicle progress", "community", path="/guides/"+GUIDE, published=True, order=1421, spoiler=False,
        setup_label="Plan the eight purchases",
        setup_sections=[
            ("Unlock the property app", "Finish Daily Driver in Chapter 2, then wait for the Vice City Real Estate app on the in-game phone. The story garage you receive is separate from the eight purchases."),
            ("Compare the budget with your save", "The eight reported regular prices add up to $200,000. With BuckMe Gold’s reported 20% discount they add up to $160,000. Check the price shown by the app before you buy."),
            ("Buy for location, not extra capacity", "Each of the eight gives one registration slot. If you only need one extra slot, Mitchell Auto Center is the least expensive in the two reported price lists."),
            ("Keep reward garages separate", "Story, collection, edition and membership garages can add storage but don't count toward Little Boxes. Distinguish your own garage from a parking or rental map marker."),
        ],
        setup_refs=[*(slug for slug, _, _ in PURCHASES), "port-gellhorn-station-garage", "shore-court-garage",
                    "diablo-roofing-garage", "mcclane-garage", "parking-and-vehicle-rental-guide"]))
    supplement(GUIDE, [("8 purchases", "8 registration slots"), ("Regular total", "$200,000"),
                      ("BuckMe Gold total", "$160,000")], [APP_PRICES, DISCOUNTED])
    return entries
