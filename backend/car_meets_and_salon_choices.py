"""Gameplay and exact names, without turning illustrative artwork into map evidence."""
from mission_guides import add_evidence

DATE = "2026-12-07"
MEETS = "activity-car-meets"
SALTON = "car-meet-salton-ocarmeet001"
SEBRING = "car-meet-capri-ocarmeet002"
RACES = "activity-street-races"
BRAIDS = "hairstyle-directory"
SALONS = "hair-and-tattoo-shop-guide"
BARNACLE = "barnacle-beauties"
SALTON_GAMEPLAY = "https://www.powerpyx.com/gta-6-join-a-street-race-walkthrough/"
SEBRING_MAP = "https://map.informant.gg/places/sebring-circle-car-meet"
STYLE_GAMEPLAY = "https://www.vice.com/en/article/how-to-get-braids-in-gta-6-hair-salon-locations/"
BARNACLE_LISTING = "https://gtahowto.com/gta6/wiki/businesses/barnacle-beauties"


def connect_car_meets_and_salon_choices(entries, record):
    public = {e["slug"]: e for e in entries if e.get("published") and not e.get("retired")}

    def supplement(row, facts=(), sources=(), refs=(), key="style_music_refs"):
        if refs:
            row[key] = list(dict.fromkeys([*row.get(key, ()), *refs]))
        add_evidence(row, facts=facts, sources=sources)
        row["checked_at"] = DATE

    def append(row):
        assert row["slug"] not in {e["slug"] for e in entries}
        assert row["path"] not in {e["path"] for e in entries}
        public[row["slug"]] = row
        entries.append(row)

    meet = record("activities", MEETS, "Car meets",
        "Find the Chapter 3 race introduction in Salton and distinguish it from the separately mapped meet in Capri.",
        "car", "Racing", "community", path="/activities/car-meets", order=1410, published=True, spoiler=False,
        items=[
            "For the first Hit ’N Run VC race, watch for Manuel’s group chat after Dealer’s Choice in Chapter 3. Follow the race marker to the Salton meet.",
            "The Sebring Circle marker refers to a different meet in Capri. Community reports describe intermittent appearances; the pin alone does not establish a schedule or unlock.",
            "A visit to a car meet is not a recorded race win. Check the Racing guide for the separate win and medal targets.",
        ])
    append(meet)
    supplement(meet, [("Salton", "Story Mode race introduction"),
                      ("Sebring Circle", "Separate community-reported gathering in Capri")],
               [SALTON_GAMEPLAY, SEBRING_MAP], [SALTON, SEBRING, RACES], "racing_references")
    supplement(public[SALTON], [("Starting the race", "Manuel’s Chapter 3 message marks the introductory race at the Salton meetup. Go when that mission appears rather than treating the pin as a race that is always open.")],
               [SALTON_GAMEPLAY], [MEETS, RACES], "racing_references")
    supplement(public[SEBRING], [("What is documented", "The community map identifies this as the Sebring Circle gathering near Capri’s mod shop. Arrival times and race eligibility are not confirmed here.")],
               [SEBRING_MAP], [MEETS], "racing_references")
    supplement(public[RACES], [("Starting in Salton", "The introductory event begins at a gathering after Manuel's invite. A visit to the other car meet by itself does not register a race result.")],
               [SALTON_GAMEPLAY], [MEETS], "racing_references")

    barnacle = record("style-stores", BARNACLE, "Barnacle Beauties",
        "The Key Lento salon is a documented option for Lucia’s braids. Start with Signature Styles; the Hub does not have a verified shop pin.",
        "style", "Hair & Beauty", "community", path="/style/stores/barnacle-beauties", order=1411, published=True, spoiler=False)
    append(barnacle)
    supplement(barnacle, [("Store type", "Hair & beauty"), ("Reported area", "Key Lento"),
        ("Lucia’s Signature Styles", "Long Wavy & Side Braids and French Braid Updo appear at this salon in VICE’s gameplay guide."),
        ("Map coverage", "Area identified. Exact pin not verified.")], [STYLE_GAMEPLAY, BARNACLE_LISTING], [BRAIDS, SALONS])

    choices = (
        ("barber-rockridge-ohaircut010", "Jason’s Signature Styles", "At Salon Belle, check for Beaded Cornrows Fade, Tied Box Braids and Zigzag Cornrows."),
        ("barber-rockridge-ohaircut011", "Signature Styles by character", "Jason can preview Short Box Braids. For Lucia, the same shop lists Long Braided Cornrows and Thick Cornrows & Low Bun."),
        ("barber-crosstown-ohaircut012", "Lucia’s Signature Styles", "Crosstown Cutz lists Goddess Box Braids and Dutch Braids. Check the exact names rather than assuming every salon offers them."),
        ("barber-stockyard-ohaircut013", "Lucia’s Signature Styles", "Look for Wavy High Ponytail & Braids at Clip & Fade; it is a separate choice from the full braid styles sold at Crosstown Cutz."),
    )
    for slug, label, text in choices:
        supplement(public[slug], [(label, text)], [STYLE_GAMEPLAY], [BRAIDS])
    supplement(public[BRAIDS], [("Where to get braids", "Try Salon Belle or Fabiola’s for Jason. For Lucia, start with Crosstown Cutz, Fabiola’s or Barnacle Beauties in Key Lento; the styles differ by salon.")],
               [STYLE_GAMEPLAY], [*(slug for slug, _, _ in choices), BARNACLE, SALONS])
    supplement(public[SALONS], [("Style choice versus checklist", "If you want a particular braid rather than another visit for progress, check the linked styling guide before choosing a salon.")],
               [STYLE_GAMEPLAY], [BRAIDS, BARNACLE])
    return entries
