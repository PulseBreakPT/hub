"""Named clothing directory; no approximate or anonymous location substitutions."""
import re
from collections import Counter, defaultdict

from mission_guides import add_evidence

SOURCE = "https://www.powerpyx.com/gta-6-all-clothing-stores-locations/"
FILMED = "https://www.youtube.com/watch?v=zKjyPqk8v4w"
GUIDE = "clothing-store-branches-guide"
# Retained source identifiers reviewed against named listings, not walk-through ordinals.
SETS = (
    ("Casual & streetwear", 17, [1, *range(6,14), *range(15,22)]),
    ("Sportswear", 11, list(range(22,33))),
    ("Formalwear", 10, [*range(35,40), 42]),
    ("Souvenirs & swimwear", 24, list(range(44,66))),
    ("Thrift", 5, list(range(66,71))),
)
REFERENCES = [
    dict(name="This / That – Decor District", county="Vice-Dale County", kind=SETS[0][0]),
    dict(name="Nola – Capri", county="Capri", kind=SETS[2][0], note="Branch listed in Capri; sources differ on the county label."),
    dict(name="Ferruccio Tucci – Capri", county="Capri", kind=SETS[2][0], note="Branch listed in Capri; sources differ on the county label."),
    dict(name="Nola – Decor District", county="Vice-Dale County", kind=SETS[2][0]),
    dict(name="Ferruccio Tucci – Decor District", county="Vice-Dale County", kind=SETS[2][0]),
    dict(name="Leroy’s", county="Mariana County", kind=SETS[3][0]),
    dict(name="Lost Mines Souvenirs", county="Mariana County", kind=SETS[3][0]),
]

def enrich_clothing_branches(entries, record):
    display = {number:kind for kind, _, numbers in SETS for number in numbers}
    assert len(display) == 60 and len(REFERENCES) == 7
    territory_counts = Counter()
    shop_pins = set()
    seen = set()
    groups_by_name = defaultdict(set)
    sources_by_name = defaultdict(list)
    for pin in entries:
        match = re.fullmatch(r"clothing-.+-oclothing(\d{3})", pin["slug"])
        if not match or (number := int(match[1])) not in display:
            continue
        assert number not in seen and pin["category"] == "locations" and pin["published"] and not pin.get("spoiler")
        assert pin["title"].startswith("Clothing · ") and pin["source_type"] not in ("Collectible", "Other")
        key = pin["source_map"]["x"], pin["source_map"]["y"]
        assert key not in shop_pins
        shop_pins.add(key)
        seen.add(number)
        kind = display[number]
        retail_name = pin["title"].removeprefix("Clothing · ").split(" - ",1)[0].casefold().replace("’","'")
        groups_by_name[retail_name].add(kind)
        sources_by_name[retail_name].append(pin["source_map"]["url"])
        territory_counts[pin["source_county"]] += 1
        pin.update(clothing_branch=kind)
        fields = [("In-game clothing filter", kind),
                  ("Map discovery", "Open Map → Style and use the apparel subfilter. This named branch is distinct from footwear shops and pickup-only markers.")]
        if number == 1:
            fields.append(("Edition access", "Stock 305 requires the Ultimate Edition. The second nearby Hub storefront marker does not count again."))
        if number == 67:
            fields.append(("Area naming", "The named pin identifies Hamlet Thrift in Hamlet. Community sources disagree on county naming."))
        add_evidence(pin, facts=fields, sources=[SOURCE])
    assert seen == display.keys()
    for entry in entries:
        if entry["category"] not in ("style-stores","brands") or not entry.get("published"):
            continue
        name = entry["title"].casefold().replace("’","'")
        if name not in groups_by_name:
            continue
        entry["clothing_chain_crosslink"] = True
        add_evidence(entry, facts=[
            ("Apparel map filter", " / ".join(sorted(groups_by_name[name]))),
            ("Branch directory", f"{len(sources_by_name[name])} exact branches currently matched. See the directory for other named branches without confirmed Hub pins."),
        ], sources=[SOURCE])
    coverage = [dict(kind=kind, total=total, mapped=len(numbers)) for kind,total,numbers in SETS]
    assert all(c["mapped"] + sum(r["kind"] == c["kind"] for r in REFERENCES) == c["total"] for c in coverage)
    guide = record("guias", GUIDE, "Clothing shops and branches guide",
                   "Find clothing stores by shop type and area. The branch map distinguishes 60 verified Hub pins from seven named listings without a matched pin.",
                   "shops", "Style guides", "community", path="/guides/" + GUIDE, order=1399, published=True, spoiler=False,
                   clothing_coverage=coverage, clothing_references=REFERENCES)
    add_evidence(guide,facts=[
        ("Apparel directory", "67 reported listings across five clothing filters; 60 matched existing named Hub pins. Footwear, tattoos and electronics are separate."),
        ("Find the map layer", "In the Story Mode map, find the Style layer, then select the clothing category to check the discovery counter."),
        ("Variants and branch numbers", "Streetwear chains may share stock, but separate numbered branches have separate discovery markers. Unnamed pins and loot pickups are not treated as stores."),
        ("Edition", "Stock 305 is the named Ultimate Edition store. It may not be available in the standard edition."),
    ],sources=[SOURCE,FILMED,"https://www.rockstargames.com/VI/add-ons/ultimate-edition"])
    return [*entries,guide]
