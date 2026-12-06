"""Reviewed Rockstar edition references. Do not equate lookalike base/standout records."""
from mission_guides import add_evidence

EDITION = "https://www.rockstargames.com/VI/add-ons/ultimate-edition"
GALLERY = "https://www.rockstargames.com/VI/media/screenshots"
SUPPORT = "https://support.rockstargames.com/articles/4QfG4FmZCf5W1gS8jy4UVT/grand-theft-auto-vi-platform-editions-and-versions"

# exact Hub ID -> official media key and evidence. A shop and its named map
# marker can refer to the same building; pins "near" it are not aliases.
MATCHES = {
    "ptt-youngins": ("ptt-youngins-outside-store", "Rockstar identifies the group in this capture of members outside their Southside storefront."),
    "ptt-youngin-illegal-goods-store": ("ptt-youngins-outside-store", "Rockstar names this Southside storefront in the caption. The Hub marker retains its community-sourced position."),
    "locations-stock-305": ("stock-305-rockstar", "Rockstar labels this storefront Stock 305. The two Hub references are for the named Stockyard venue."),
    "clothing-stockyard-oclothing001": ("stock-305-rockstar", "The named Stockyard branch matches the retailer featured by Rockstar."),
    "mod-shop-north-leonard-county-ovehiclemodshop015": ("one-eyed-willie", "The named shop is the venue featured by Rockstar. The Hub marker retains its community-sourced position."),
    "shitzu-typhoon-squalo": ("typhoon-squalo-rockstar", "The pink-and-blue livery and hull profile match this edition variant, not the base Squalo or other Standouts."),
    "typhoon-squalo": ("typhoon-squalo-rockstar", "The official edition capture shows the same pink-and-blue hull and livery as the referenced Typhoon variant."),
    "jasons-hawk-and-little-morgan": ("jason-morgan-rockstar", "The official attachment identifies Jason holding this edition variant, not the unmodified model."),
    "lucias-hawk-and-little-morgan": ("morgan-pair-rockstar", "The official gallery shows both edition variants together. This is a shared image, not an isolated view of Lucia’s variant."),
    "wyman": ("wyman-rockstar", "Rockstar names Wyman in the first Classic Car Collection capture."),
    "95-grotti-cheetah": ("cheetah-95-rockstar", "Rockstar labels the cover ’95 Grotti Cheetah. This source is not applied to Preziosa or the 1010 reward."),
}

def enrich_edition_artwork(entries, record):
    active = {e["slug"]: e for e in entries if e.get("published") and not e.get("retired")}
    for slug, (key, explanation) in MATCHES.items():
        row = active[slug]
        row["dossier_subject_still"] = key
        add_evidence(row, facts=[("Official image reference", explanation)], sources=[EDITION, GALLERY])
    # Distinguish the two performers by the nameplate in the official capture.
    for slug, key, description in (
        ("bae-luxe", "bae-luxe-rockstar", "Rockstar’s first Real Dimez screenshot shows Bae-Luxe in the studio, with a BL pendant."),
        ("roxy-rashad", "roxy-rashad-rockstar", "Roxy Rashad is in the foreground of Rockstar’s third Real Dimez capture, wearing a ROXY nameplate necklace."),
        ("real-dimez", "real-dimez", "The fourth Real Dimez screenshot shows both members together at the microphones; the first screenshot is a solo capture of Bae-Luxe."),
    ):
        row = active[slug]
        assert row["category"] == "personagens"
        row["dossier_subject_still"] = key
        add_evidence(row, facts=[("Official image reference", description)], sources=[GALLERY])

    guide_rows = [
        ("goodtime-gear-edition-guide", "Goodtime Gear", "The matching Macca the Gator clothing and accessories shown in Rockstar’s Ultimate Edition gallery.", "goodtime-gear-rockstar",
         [("Edition collection", "Ultimate Edition Upgrade: Goodtime Gear."), ("What is shown", "Jason and Lucia wearing the graphic hats and tops. This is the clothing collection, not a portrait of the Macca character."), ("Availability", "Rockstar lists the clothing pack under the upgrade. Exact in-game availability timing has not been independently confirmed here.")]),
        ("ganado-retro-build-guide", "Ganado Retro Build", "Rockstar’s Ultimate Edition styling kit for Jason’s Vapid Ganado, documented separately from base vehicles and Standouts.", "ganado-retro-rockstar",
         [("Edition collection", "Ultimate Edition Upgrade: Ganado Retro Build."), ("What is shown", "Jason’s pickup with the yellow-and-red Retro Build finish."), ("Vehicle identity", "A styling kit for the Vapid Ganado, not a separate base model or an image reference for Citrus Ganado or Smush! Ganado.")]),
    ]
    for slug, name, summary, still, facts in guide_rows:
        assert slug not in {e["slug"] for e in entries}
        row = record("guias", slug, name, summary, "guide", "Edition guides", "official",
                     path="/guides/" + slug, published=True, order=1391,
                     spoiler=False, dossier_subject_still=still, edition_bonus="ultimate")
        add_evidence(row, facts=facts, sources=[EDITION, GALLERY])
        entries.append(row)
    # The named gallery images distinguish the specific pickup from similarly titled pins away from Key Lento.
    for model_slug, pin_slug, still, note in (
        ("crest-kayak", "collectibles-crest-kayak", "crest-kayak-rockstar",
         "The named Rockstar screenshot shows the orange Crest-branded single-seat kayak."),
        ("dinka-enduro-72", "dinka-enduro-1972", "dinka-enduro-rockstar",
         "The named Rockstar screenshot shows the army-green Enduro offered as a safehouse bonus, not every livery of the base model."),
    ):
        model, pin = active[model_slug], active[pin_slug]
        assert model["kind"] == "vehicles" and pin["source_category"] == "Free cars" and pin["source_area"] == "Key Lento"
        assert not model.get("spoiler") and not pin.get("spoiler")
        model["dossier_subject_still"] = pin["dossier_subject_still"] = still
        pin["related_equipment_path"] = model["path"]
        pin["related_equipment_spoiler"] = False
        for row in (model, pin):
            add_evidence(row, facts=[
                ("Official image reference", note),
                ("Ultimate Edition pickup", "Rockstar groups this vehicle under Jason’s Safehouse Vehicles. The community marker places this pickup by the Key Lento safehouse."),
                ("Image scope", "The image identifies the pictured vehicle, not its exact parking position. This reference does not guarantee availability outside the edition bonus."),
            ], sources=[EDITION, SUPPORT, GALLERY, pin["source_map"]["url"]])
        old_locations = model["vehicle_locations"]
        model["vehicle_locations"] = [
            {"description": "Reported Ultimate Edition pickup at Jason’s safehouse, Key Lento.", "guide": pin["path"],
             "source": pin["source_map"]["url"], "spoiler": False},
            *[place for place in old_locations if place.get("source") != pin["source_map"]["url"] and place.get("description") != "Ultimate Edition bonus"],
        ]
    safehouse = active["jasons-safehouse"]
    safehouse["safehouse_vehicle_refs"] = ["ultimate-safehouse-vehicles-guide"]
    add_evidence(safehouse, facts=[("Ultimate bonus at this property", "The edition guide separates the Crest Kayak and Dinka Enduro from Jason’s standard pickup and the separate Ganado cosmetic kit.")],
                 sources=[EDITION, GALLERY])
    stanier = active["vapid-stanier-55"]
    assert stanier.get("kind") == "vehicles"
    stanier["dossier_subject_still"] = "vintage-stanier-rockstar"
    add_evidence(stanier, facts=[
        ("Official image reference", "Rockstar's Vintage Vice City Pack gallery depicts the named ’55 Vapid Stanier Sedan."),
        ("Edition availability", "The publisher lists the ’55 sedan and a garage together in its Vintage Vice City Pack pre-order bonuses. This does not establish a universal traffic spawn or a separate registration fee."),
    ], sources=[SUPPORT, GALLERY])
    shore = active["shore-court-garage"]
    assert shore["category"] == "propriedades"
    add_evidence(shore, facts=[
        ("Publisher versus map source", "Rockstar confirms a garage in the pre-order bundle but does not name it on the support page. The identification as Shore Court remains a community reference."),
    ], sources=[SUPPORT])
    vintage_access = "Rockstar's launch support lists this as part of the Vintage Vice City Pack for qualifying orders. It does not confirm that a new purchase now grants the pack."
    bonus_records = [
        ("vintage-stanier-and-garage-guide", "’55 Vapid Stanier and garage bonus", "The named sedan and bundled garage listed for the Vintage Vice City Pack.", "vintage-stanier-rockstar", "vintage",
         [("Vehicle", "’55 Vapid Stanier Sedan. This is not the ’98, G2 or Peppermint Stanier."), ("Garage", "Rockstar lists a garage but does not identify its location or capacity in the edition breakdown."), ("Access", vintage_access)]),
        ("vintage-outfits-and-hairstyles-guide", "Vintage Vice City outfits and hairstyles", "Pack-specific cosmetic looks shown in Rockstar’s GTA VI gallery.", "vintage-looks-rockstar", "vintage",
         [("Contents", "Outfits and hairstyles are listed as pre-order cosmetics. The official support entry does not identify each piece or hairstyle."), ("Access", vintage_access)]),
        ("vintage-weapon-pattern-guide", "Vintage Vice City cosmetic pattern", "The cosmetic weapon pattern previewed with the Vintage Vice City Pack.", "vintage-pattern-rockstar", "vintage",
         [("Contents", "A weapon appearance pattern. Rockstar does not state that it changes any gameplay statistics."), ("Access", vintage_access)]),
        ("ultimate-vice-city-style-guide", "Ultimate Edition Vice City Style", "A separate clothing bonus shown in the Ultimate Edition gallery.", "ultimate-vice-style-rockstar", "ultimate",
         [("Edition", "Ultimate Edition Upgrade."), ("Not the pre-order looks", "Rockstar lists Vice City Style under Ultimate Edition and the Vintage outfits and hairstyles under the separate pre-order pack."), ("Availability", "Individual item names and exact chapter unlocks are not stated in the edition breakdown.")]),
        ("ultimate-personalized-variants-guide", "Ultimate Edition personalised variants", "Rockstar’s cosmetic preview for the personalised GTA VI weapon variants.", "weapons", "ultimate",
         [("Edition", "Ultimate Edition Upgrade."), ("Separate items", "The publisher lists personalised variants separately from the Hawk & Little Morgan revolvers."), ("What is confirmed", "This preview does not establish weapon stats or map pick-up locations.")]),
        ("ultimate-safehouse-vehicles-guide", "Jason’s Safehouse Vehicles", "The vehicle bonus associated with Jason’s safehouse, as named in Rockstar’s Ultimate Edition material.", "safehouse-vehicles-rockstar", "ultimate",
         [("Edition", "Ultimate Edition Upgrade."), ("Named bonus vehicles", "The military-green Dinka Enduro motorcycle and the orange Crest Kayak each have a named Rockstar screenshot and a matching Key Lento reference."), ("Not the Ganado kit", "The pickup is also in the overview image, but Rockstar lists Ganado Retro Build separately. It is not a third vehicle in this pair."), ("Finding them", "Use the two linked records beside Jason’s Key Lento safehouse; the marker and capture show different kinds of evidence.")]),
        ("ultimate-classic-car-collection-guide", "Ultimate Edition Classic Car Collection", "The classic-car bonus shown with Wyman in Rockstar’s official gallery.", "wyman-rockstar", "ultimate",
         [("Edition", "Ultimate Edition Upgrade."), ("Official image", "The first collection capture shows Wyman. It is not a portrait of a specific car."), ("Availability", "Rockstar lists the collection as a bonus; the edition breakdown does not give a complete part-by-part location list.")]),
    ]
    for slug, title, summary, still, bundle, facts in bonus_records:
        assert not any(e["slug"] == slug for e in entries)
        item = record("guias", slug, title, summary, "guide", "Edition guides", "official",
                      path="/guides/" + slug, published=True, order=1391, spoiler=False,
                      dossier_subject_still=still, edition_bonus=bundle)
        if slug == "ultimate-safehouse-vehicles-guide":
            item["safehouse_vehicle_refs"] = ["dinka-enduro-72", "crest-kayak", "jasons-safehouse"]
        add_evidence(item, facts=facts, sources=[SUPPORT, GALLERY, *([EDITION] if bundle == "ultimate" else [])])
        entries.append(item)
    return entries
