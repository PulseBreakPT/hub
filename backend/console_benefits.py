"""Separate official Story Mode GTA+ and linked-account benefits from GTA Online."""
from mission_guides import add_evidence

OFFER = "https://www.rockstargames.com/VI/gta-plus"
CLAIM = "https://support.rockstargames.com/articles/xnog5TdRlbJNQosdltLFS/claiming-gta-benefits-in-grand-theft-auto-vi"
TOGGLE = "https://support.rockstargames.com/articles/26KW2dEj0DijhIBv89ZlO6/toggling-gta-benefits-off-and-on-in-grand-theft-auto-vi"
ACCOUNT = "https://support.rockstargames.com/articles/2EGwZiqvvS0XkOyCqOg1LZ/claiming-linked-rockstar-games-account-benefits-in-grand-theft-auto-vi"
ID = "gta-plus-story-mode-benefits"
CAR = "venturas-blvd-elegy"
GARAGE = "caledonia-boulevard-garage"
PIN = "garage-crosstown-ogarage019"
TRANSIT = "public-transport-guide"
CLAIM_CHAPTER = (
    "Claim the car and garage",
    "With an active console membership and an internet connection, reach Chapter 3. In the pause menu, open Store, choose GTA+, and read the benefit card. Return to the game if the instructions direct you there to finish the claim."
)
LINKED_CHAPTER = (
    "If the benefit is for a linked account",
    "Rockstar uses a separate Store tab, Rockstar Games Account, for these offers. Open that tab while playing with a linked account and follow the individual card. A linked account is not a GTA+ membership, and this route does not unlock the Elegy by itself."
)


def enrich_console_benefits(entries, record):
    public = {row["slug"]: row for row in entries if row.get("published") and not row.get("retired")}

    def update(slug, *, facts=(), sources=(), **values):
        row = public[slug]
        row.update(values)
        add_evidence(row, facts=facts, sources=sources)
        row["checked_at"] = "2026-12-07"
        return row

    mapped = public[PIN]
    assert mapped["source_map"]["url"] == "https://gtatown.com/locations/" + PIN
    assert public[GARAGE]["source_map"] == mapped["source_map"]
    assert public[CAR]["kind"] == "vehicles" and public[CAR]["scan_status"] == "standout"
    assert not public[CAR]["vehicle_locations"] and not any(row["slug"] == ID for row in entries)

    update(CAR, summary="A 1990 Annis Elegy with a wide body and Venturas BLVD livery. Rockstar offers this Standout with the Crosstown garage to active GTA+ members from Chapter 3.",
           dossier_subject_still="venturas-elegy-gta-plus-rockstar",
           vehicle_locations=[{
               "description": "Claim from Chapter 3 with active console GTA+ membership. The included garage is in Crosstown.",
               "guide": "/guides/" + ID, "source": OFFER, "map": "https://gtatown.com/map?m=" + PIN, "spoiler": False,
           }], facts=[
               ("Publisher vehicle name", "’90 Annis Venturas BLVD Elegy"),
               ("Claim requirement", "Chapter 3 and active GTA+ on the console; check Pause → Store → GTA+ for the claim card."),
               ("Official image reference", "Rockstar shows this specific widebody and livery on the GTA VI GTA+ page. It is not the base Elegy or GTA Online’s Elegy RH8."),
           ], sources=[OFFER, CLAIM, mapped["source_map"]["url"]])
    for key in (GARAGE, PIN):
        update(key, facts=[
               ("Official unlock", "Rockstar names a garage in Crosstown in the Chapter 3 GTA+ offer, alongside the ’90 Annis Venturas BLVD Elegy."),
               ("Map attribution", "The Caledonia Boulevard name and location come from the community map. Rockstar’s offer does not specify the exact street or a storage capacity."),
           ], sources=[OFFER, CLAIM],
           setup_label="GTA+ claim instructions", setup_sections=[CLAIM_CHAPTER], setup_refs=[ID, CAR])
    update(TRANSIT, dossier_subject_still="gta-plus-transit-rockstar", setup_label="Optional transit bonuses",
           setup_sections=[
               ("What GTA+ adds", "The publisher lists Scooter Bros Premium vehicle care, RydeMe premium, free scooter and bike rentals, and Leonida metro benefits as optional member perks. The ordinary route directory is separate. Rockstar does not say that every service or station is covered."),
           ], setup_refs=[ID], sources=[OFFER])
    for slug in ("install-gta-vi-on-console", "troubleshooting-checklist"):
        row = public[slug]
        update(slug, setup_refs=[*row["setup_refs"], ID], setup_sections=[
            *row["setup_sections"],
            ("Is the game installed but a bonus missing?", "Installation does not claim optional rewards. Open the in-game Store and check whether the item is a GTA+ benefit or an offer for a linked Rockstar Games account; the two use separate tabs."),
        ], sources=[CLAIM, ACCOUNT])

    entries.append(record(
        "guias", ID, "GTA+ and linked-account benefits in GTA VI",
        "Find the Chapter 3 Elegy and Crosstown garage, see which Story Mode perks are optional, and use the correct in-game menu to claim each offer.",
        "car", "Console setup", "official", path="/guides/" + ID, published=True, order=1394,
        spoiler=False, checked_at="2026-12-07",
        sources=[OFFER, CLAIM, TOGGLE, ACCOUNT],
        dossier_subject_still="gta-plus-story-rockstar",
        setup_label="Claiming Story Mode benefits",
        setup_sections=[
            CLAIM_CHAPTER,
            ("Check what the boost covers", "Rockstar advertises 10% more on owned-vehicle sales and 10% off at selected shops, including some clothing, appearance and mod businesses. Transit has separate perks. The store discount is not a discount on the membership, and GTA Online offers are not part of this Story Mode list."),
            ("Play without a gameplay boost", "Members can go to Pause → Account → Rockstar Games → GTA+ Boosts to switch supported effects off or back on. Rockstar does not say every benefit uses that toggle; look at the description of the specific perk."),
            LINKED_CHAPTER,
        ], setup_refs=[CAR, GARAGE, TRANSIT, "install-gta-vi-on-console"],
    ))
    return entries
