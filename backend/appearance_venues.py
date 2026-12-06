"""Index Story Mode appearance shops without attaching neighbours to named pins."""
from collections import Counter
import unicodedata

from mission_guides import add_evidence

HAIR = "https://www.powerpyx.com/gta-6-all-hair-beauty-salon-locations/"
INK = "https://www.powerpyx.com/gta-6-all-tattoo-studios-locations/"
UPGRADE = "https://www.rockstargames.com/VI/add-ons/ultimate-edition"
GUIDE = "hair-and-tattoo-shop-guide"
COUNTIES = {"M": "Mariana County", "V": "Vice-Dale County", "K": "Kelly County", "L": "Leonard County"}
SERVICE = {
    "Barber": "Haircuts. Check the in-store menu for character-specific choices.",
    "Unisex salon": "Haircuts. Check the menu for branch-specific signature styles.",
    "Beauty salon": "Haircuts; Lucia can also choose makeup and nail colour.",
    "Tattoo studio": "Tattoos for Jason and Lucia. The portfolio varies by studio.",
}
# A blank ID means an identified shop, but no verified link to an existing pin.
# Nearby generic locations and naming alone are not sufficient to join them.
HAIR_SHOPS = (
    ("Barnacle Beauties", "M", "Unisex salon", ""),
    ("Lori Scott Hair & Beauty", "M", "Unisex salon", ""),
    ("Hair By Clair", "M", "Beauty salon", ""),
    ("Kurt's Barber Shop", "V", "Barber", "kurt-s-barber-shop"),
    ("Sara's Unisex Salon", "V", "Beauty salon", "sara-s-unisex-salon"),
    ("AU Courant", "V", "Unisex salon", "au-courant-unisex-hair-salon"),
    ("Salon Pérez", "V", "Barber", "barber-little-cuba-ohaircut008"),
    ("Bellissima Hair Salon", "V", "Unisex salon", "barber-tisha-wocka-ohaircut009"),
    ("Salon Belle", "V", "Beauty salon", "barber-rockridge-ohaircut010"),
    ("Fabiola’s Unisex Salon", "V", "Beauty salon", "barber-rockridge-ohaircut011"),
    ("Crosstown Cutz", "V", "Barber", "barber-crosstown-ohaircut012"),
    ("Clip & Fade", "V", "Barber", "barber-stockyard-ohaircut013"),
    ("Onyx Salon", "V", "Beauty salon", ""),
    ("Oomph!", "V", "Beauty salon", "barber-washington-beach-ohaircut014"),
    ("Gabriel Wexler", "V", "Beauty salon", "barber-ocean-beach-east-ohaircut015"),
    ("A Better You", "L", "Beauty salon", "barber-belville-ohaircut016"),
    ("Pearl House Hair Salon", "K", "Unisex salon", "barber-port-gellhorn-ohaircut017"),
    ("Captain Starlings Barber Shop", "K", "Unisex salon", "barber-ambrosia-ohaircut018"),
)
TATTOO_SHOPS = (
    ("The Inked Mermaid", "M", "American Traditional", ""),
    ("Layin’ Ink", "V", "Black & Gray", "tattoo-parlour-hamlet-otattoo003"),
    ("Dominion Ink", "V", "Anime", "tattoo-parlour-downtown-otattoo004"),
    ("Hyper Ink", "V", "Illustrative", "tattoo-parlour-little-cuba-otattoo005"),
    ("Cross My Heart", "V", "New School", "tattoo-parlour-crosstown-otattoo006"),
    ("Inkomplete Tattoo Co.", "V", "Old School", "tattoo-parlour-rockridge-otattoo007"),
    ("Twa Ponya Tattoo", "V", "Neo-Traditional", "tattoo-parlour-la-perle-otattoo008"),
    ("Electric Fang Tattoo", "V", "New School", "electric-fang-tattoo"),
    ("Black Spot Tattoo", "V", "Geometric & Blackwork", "tattoo-parlour-ocean-beach-east-otattoo009"),
    ("Blood Sugar Tattoo", "K", "Lettering", "tattoo-parlour-ambrosia-otattoo010"),
    ("Freedom Tattoo", "K", "Stick & Poke", ""),
)
ULTIMATE = {"sara-s-unisex-salon", "electric-fang-tattoo"}


def normalized(value):
    return "".join(char for char in unicodedata.normalize("NFKD", value.casefold()) if char.isascii() and char.isalnum())


def enrich_appearance_venues(entries, record):
    active = {e["slug"]: e for e in entries if e.get("published") and not e.get("retired") and not e.get("spoiler")}
    references, totals, mapped, seen = [], Counter(), Counter(), set()
    for data, source in ((HAIR_SHOPS, HAIR), (TATTOO_SHOPS, INK)):
        for name, county_key, classification, slug in data:
            county = COUNTIES[county_key]
            kind = classification if source == HAIR else "Tattoo studio"
            menu = "Hair & Beauty" if source == HAIR else "Tattoos"
            totals[kind] += 1
            if not slug:
                references.append({"name": name, "county": county, "kind": kind, "note": classification if source == INK else ""})
                continue
            row = active[slug]
            label = row["title"].split(" · ")[-1]
            assert normalized(label) in {normalized(name), normalized(name + " Tattoos"), "aucourantunisexhairsalon" if name == "AU Courant" else ""}
            assert row["category"] == "locations" and row["source_county"] == county
            pin = row["source_map"]
            xy = int(pin["x"]), int(pin["y"])
            assert xy not in seen and all(0 <= n < 65536 for n in xy) and pin["url"] == "https://gtatown.com/locations/" + row["source_id"]
            seen.add(xy)
            mapped[kind] += 1
            row.update(appearance_venue=kind, appearance_menu=menu, appearance_ultimate=slug in ULTIMATE)
            row["subtitle"] = f"{kind} · {classification}" if source == INK else kind
            facts = [("Venue type", kind), ("Services", SERVICE[kind]), ("In-game map filter", "Map → Style → " + menu)]
            if source == INK:
                facts.append(("Tattoo focus", classification))
            if slug in ULTIMATE:
                facts.append(("Edition availability", "Listed by Rockstar in the Ultimate Edition Upgrade. Do not count this as a standard-edition venue."))
                row["subtitle"] += " · Ultimate Edition"
            add_evidence(row, facts=facts, sources=[source, *([UPGRADE] if slug in ULTIMATE else [])])
    assert len(seen) == 23 and len(references) == 6 and dict(totals) == {"Unisex salon": 6, "Beauty salon": 8, "Barber": 4, "Tattoo studio": 11}
    assert GUIDE not in active
    guide = record("guias", GUIDE, "Hair, beauty and tattoo shop guide",
                   "Find the 29 documented Story Mode venues, see which services they offer, and keep the two Ultimate Edition venues separate.",
                   "guide", "Style guides", "community", path="/guides/" + GUIDE, order=1398, published=True, spoiler=False,
                   appearance_references=references,
                   appearance_coverage=[{"kind": kind, "mapped": mapped[kind], "total": totals[kind]} for kind in SERVICE])
    add_evidence(guide, facts=[
        ("Hair & Beauty", "Use the scissors layer under Style when the area is visible on the in-game map. The venue type, not the word Barber or Unisex in its name, indicates what it offers."),
        ("Tattoos", "Turn on the Tattoos layer in Style. The listed focus describes a studio’s range, not every design in its menu."),
        ("Ultimate Edition Upgrade", "The published totals include Sara’s Unisex Salon and Electric Fang Tattoo: one venue in each map layer."),
        ("Map coverage", "23 of the 29 named venues link to existing Hub coordinates. Six entries are listed as references, with no replacement or approximate pin."),
        ("Unlocking more designs", "Magazine scans unlock style options rather than opening new physical shops. Track found issues in Discovered styles."),
    ], sources=[HAIR, INK, UPGRADE, "https://www.powerpyx.com/gta-6-all-styles-locations/"])
    return [*entries, guide]
