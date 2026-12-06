"""Reconcile Story Mode electronics and footwear shops without guessing branch coordinates."""
from collections import Counter
import unicodedata

from mission_guides import add_evidence

GUIDE = "footwear-and-electronics-shop-guide"
FOOT = "https://www.powerpyx.com/gta-6-all-footwear-stores-locations/"
TECH = "https://www.powerpyx.com/gta-6-all-electronics-stores-locations/"
COUNTY = {"M": "Mariana County", "V": "Vice-Dale County", "L": "Leonard County", "K": "Kelly County"}
FOOTWEAR = (
    ("Flip Flop House", "M", "footwear-key-lento-ofootwear001"),
    ("Callus – Capri", "M", ""),
    ("Podium Sports – Southside", "V", "footwear-southside-ofootwear017"),
    ("Podium Sports – Tequesta", "V", "footwear-tequesta-ofootwear016"),
    ("WHS – Little Cuba", "V", "footwear-little-cuba-ofootwear015"),
    ("WHS – Downtown 1", "V", "footwear-downtown-ofootwear003"),
    ("Podium Sports – Downtown", "V", "footwear-shoreline-ofootwear004"),
    ("WHS – Downtown 2", "V", "footwear-shoreline-ofootwear005"),
    ("Callus – Decor District", "V", ""),
    ("Callus – Ocean Beach 1", "V", "footwear-ocean-beach-west-ofootwear007"),
    ("Podium Sports – Ocean Beach 1", "V", ""),
    ("WHS – Ocean Beach", "V", "footwear-ocean-beach-west-ofootwear009"),
    ("Callus – Ocean Beach 2", "V", "footwear-ocean-beach-east-ofootwear010"),
    ("Podium Sports – Ocean Beach 2", "V", "footwear-ocean-beach-west-ofootwear011"),
    ("Podium Sports – Waning Sands", "L", "footwear-waning-sands-ofootwear012"),
    ("Callus – Waning Sands", "L", "footwear-waning-sands-ofootwear013"),
    ("WHS – Port Gellhorn", "K", "we-have-shoes"),
)
ELECTRONICS = (
    ("Zekes Gadgets", "V", "electronics-hamlet-oelectronics001"),
    ("Tech Point – Tequesta", "V", "electronics-tequesta-oelectronics002"),
    ("Electronick", "V", "electronics-downtown-oelectronics003"),
    ("Simply Sound", "V", "electronics-downtown-oelectronics004"),
    ("Super Friki Inc.", "V", "electronics-little-cuba-oelectronics005"),
    ("Cell Phone Zone", "V", "electronics-crosstown-oelectronics006"),
    ("Electric Boulevard", "V", "electronics-crosstown-oelectronics007"),
    ("Best Priced Electrical Supplies", "V", "electronics-la-perle-oelectronics008"),
    ("Tech Point – Ocean Beach", "V", "electronics-ocean-beach-west-oelectronics009"),
    ("Beta Audio and Electronics", "V", "electronics-ocean-beach-east-oelectronics010"),
    ("Easy Electronics", "V", "electronics-ocean-beach-east-oelectronics011"),
    ("ACPC", "V", "electronics-ocean-beach-east-oelectronics012"),
    ("Aural Expert", "V", "electronics-ocean-beach-west-oelectronics013"),
    ("Empowered Electronics", "L", "electronics-belville-oelectronics014"),
    ("Game Horde", "K", "electronics-port-gellhorn-ophonestore002"),
)
CHAINS = {"Flip Flop House": "flip-flop-house", "Callus": "callus", "WHS": "whs", "Podium Sports": "podium-sports"}


def normalize(value):
    return "".join(char for char in unicodedata.normalize("NFKD", value.casefold()) if char.isascii() and char.isalnum())


def enrich_accessory_shops(entries, record):
    active = {e["slug"]: e for e in entries if e.get("published") and not e.get("retired") and not e.get("spoiler")}
    types = (
        ("Footwear", FOOTWEAR, FOOT, "Shoes. A clothing shop can also sell shoes without counting in this separate layer."),
        ("Electronics", ELECTRONICS, TECH, "Phone cases and wearable headphones. The source lists these by shop type, not a per-branch inventory."),
    )
    refs, coverage, checked, points = [], [], set(), set()
    chain_refs = {}
    for kind, shops, source, service in types:
        mapped = 0
        for name, county_key, slug in shops:
            county = COUNTY[county_key]
            chain = name.split(" – ")[0] if kind == "Footwear" else None
            if chain:
                chain_refs.setdefault(chain, []).append((name, bool(slug)))
            if not slug:
                refs.append({"name": name, "county": county, "kind": kind, "note": "The nearby generic or differently numbered map point is not used as a substitute."})
                continue
            row = active[slug]
            label = row["title"].split(" · ")[-1]
            assert normalize(name) == normalize(label) or (slug == "we-have-shoes" and name == "WHS – Port Gellhorn" and label == "We Have Shoes")
            assert row["source_county"] == county and row["category"] == "locations" and row["source_category"] == "Shops"
            pin = row["source_map"]
            xy = int(pin["x"]), int(pin["y"])
            assert slug not in checked and xy not in points and all(0 <= n < 65536 for n in xy)
            assert pin["coordinate_system"] == "GTA Town native map coordinates" and pin["url"] == "https://gtatown.com/locations/" + row["source_id"]
            checked.add(slug)
            points.add(xy)
            mapped += 1
            row["accessory_shop"] = kind
            facts = [("Named in-game listing", name), ("In-game map filter", "Map → Style → " + kind), ("What the shops sell", service)]
            if chain:
                row["accessory_chain_path"] = active[CHAINS[chain]]["path"]
            if slug == "electronics-hamlet-oelectronics001":
                facts.append(("Branch distinction", "This is the Hamlet electronics marker, not the separate same-name landmark in Rockridge."))
            if slug == "electronics-port-gellhorn-ophonestore002":
                facts.append(("Branch distinction", "The electronics listing is counted once. A separate local landmark pointer uses the same Game Horde name."))
            add_evidence(row, facts=facts, sources=[source])
        coverage.append({"kind": kind, "mapped": mapped, "total": len(shops), "source": source})
    assert len(refs) == 3 and len(checked) == 29 and [c["mapped"] for c in coverage] == [14, 15]
    for name, rows in chain_refs.items():
        chain = active[CHAINS[name]]
        add_evidence(chain, facts=[("Story Mode footwear listings", f"{len(rows)} named branches; {sum(mapped for _, mapped in rows)} exact matches in the Footwear & electronics directory.")], sources=[FOOT])
        chain["accessory_chain_catalogue"] = True
    assert GUIDE not in {e["slug"] for e in entries}
    guide = record("guias", GUIDE, "Footwear and electronics shop guide",
                   "Find shoe retailers and electronics stores with the correct Story Mode map filters. Compare 32 named listings with 29 exact Hub pins.",
                   "shops", "Shopping guides", "community", path="/guides/" + GUIDE, order=1398,
                   published=True, spoiler=False, accessory_coverage=coverage, accessory_references=refs)
    add_evidence(guide,facts=[
        ("Footwear", "Look for the orange shoe in Map → Style. Fourteen of 17 named shoe shops match existing pins, across four retailers. Clothing stores that also sell shoes are tracked separately."),
        ("Electronics", "Look for the orange headphones in Map → Style. All 15 named listings match existing map entries, including the electronics marker at Game Horde."),
        ("Branch precision", "The Capri and Decor District Callus branches and Ocean Beach 1 Podium Sports are documented without an exact Hub pin. The second Ocean Beach shop is not used as a substitute."),
        ("Extras", "Other community phone-store markers and same-name landmarks are retained on their original pages without counting toward the in-game Electronics total."),
    ],sources=[FOOT,TECH])
    return [*entries,guide]
