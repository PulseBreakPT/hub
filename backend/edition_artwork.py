"""Reviewed Rockstar edition references. Do not equate lookalike base/standout records."""
from mission_guides import add_evidence

EDITION = "https://www.rockstargames.com/VI/add-ons/ultimate-edition"
GALLERY = "https://www.rockstargames.com/VI/media/screenshots"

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
                     spoiler=False, dossier_subject_still=still)
        add_evidence(row, facts=facts, sources=[EDITION, GALLERY])
        entries.append(row)
    return entries
