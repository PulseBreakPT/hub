"""Surface existing food-and-drink markers without treating them as game counter slots."""
from collections import Counter
import unicodedata

from mission_guides import add_evidence

GUIDE = "street-food-and-drinks-map-guide"
GROUPS = {
    "Street food": (118, "https://www.powerpyx.com/gta-6-all-street-food-vendors-locations/",
                    "White cart markers. Food from working vendors can temporarily boost character stats."),
    "Bars": (122, "https://www.powerpyx.com/gta-6-all-bar-locations/",
             "Blue drink markers. The game places bars in several settings, including hotels and outdoor venues."),
    "Liquor stores": (14, "https://www.powerpyx.com/gta-6-all-liquor-stores-locations/",
                      "Blue bottle markers. These shops sell drinks and snacks."),
}
EXPECTED = {"Street food": 181, "Bars": 138, "Liquor stores": 16}
# Exact named listings confirmed by the game-map walkthrough; generic district
# pins and references to other branches are deliberately not promoted.
LIQUOR_NAMES = {
    "liquor-store-key-lento-oliquorstore001": "One Stop Liquor – Key Lento",
    "liquor-store-key-lento-oliquorstore002": "Three Sheets Liquor",
    "liquor-store-southside-oliquorstore003": "Discount Liquors",
    "liquor-store-la-perle-oliquorstore009": "Zak’s Liquor",
    "liquor-store-ocean-beach-west-oliquorstore011": "Corked Wine Bank",
    "liquor-store-ocean-beach-west-oliquorstore012": "Ocean Beach Liquor",
}


FACILITY_PARENT = {
    "bar-key-lento-obar015": ("wonder-whale", "Wonder Whale road landmark"),
    "bar-ocean-beach-east-obar049": ("hotel-valetta", "Hotel Valetta"),
    "bar-key-lento-obar136": ("the-rusty-anchor", "The Rusty Anchor main venue"),
}


def category(row):
    title, tag = row["title"], row.get("source_category")
    if title.startswith("Street vendor · ") and tag == "Food & drink":
        return "Street food"
    if (title.startswith("Bar · ") and tag == "Food & drink") or row["slug"] == "the-rusty-anchor":
        return "Bars"
    if (title.startswith("Liquor store · ") or title == "Liquor Store") and tag in {"Shops", "Other buildings"}:
        return "Liquor stores"
    return None


def normalize(value):
    return "".join(char for char in unicodedata.normalize("NFKD", value.casefold()) if char.isascii() and char.isalnum())


def venue_setting(row, kind):
    if kind != "Bars":
        return None
    label = row["title"].lower()
    if ", by " in label:
        return None
    for term, setting in (
        ("rooftop", "Rooftop"), ("poolside", "Poolside"), ("outdoor bar", "Outdoor"),
        ("lobby bar", "Hotel lobby"), ("indoor bar", "Indoor"), ("piano bar", "Piano bar"),
    ):
        if term in label:
            return setting
    return None


def enrich_food_drink_map(entries, record):
    points, totals, confirmed = set(), Counter(), set()
    settings = Counter()
    counties = Counter()
    by_slug = {e["slug"]: e for e in entries if e.get("published") and not e.get("retired") and not e.get("spoiler")}
    for row in entries:
        if not (row["category"] == "locations" and row.get("published") and not row.get("retired") and not row.get("spoiler")):
            continue
        kind = category(row)
        if not kind:
            continue
        pin = row["source_map"]
        xy = int(pin["x"]), int(pin["y"])
        assert xy not in points and all(0 <= n < 65536 for n in xy)
        assert pin["coordinate_system"] == "GTA Town native map coordinates" and pin["url"] == "https://gtatown.com/locations/" + row["source_id"]
        points.add(xy)
        totals[kind] += 1
        counties[row["source_county"]] += 1
        row["food_drink_kind"] = kind
        row["subtitle"] = {"Street food": "Street vendor", "Bars": "Bar reference", "Liquor stores": "Liquor shop reference"}[kind]
        facts = [
            ("Food & Drink category", kind),
            ("What this pin establishes", "This is an existing community map reference, not a confirmed slot in the in-game discovery counter."),
        ]
        setting = venue_setting(row, kind)
        if setting:
            settings[setting] += 1
            row["subtitle"] = setting + " bar"
            facts.append(("Venue setting", setting))
        sources = []
        parent = FACILITY_PARENT.get(row["slug"])
        if parent:
            parent_row = by_slug[parent[0]]
            assert parent_row["source_county"] == row["source_county"]
            row["food_drink_parent"] = {"path": parent_row["path"], "label": parent[1]}
            facts.append(("Related venue", parent[1] + ". The linked place is not this separate facility’s map marker."))
        named = LIQUOR_NAMES.get(row["slug"])
        if named:
            assert kind == "Liquor stores" and normalize(named) == normalize(row["title"].split(" · ")[-1])
            confirmed.add(row["slug"])
            facts.append(("Named in the game-map walkthrough", named))
            sources.append(GROUPS[kind][1])
        if row["slug"] == "the-rusty-anchor":
            assert row["source_county"] == "Mariana County"
            facts.append(("Named in the game-map walkthrough", "The Rusty Anchor is listed separately from the outdoor bar. This record identifies the main venue."))
            sources.append(GROUPS[kind][1])
        add_evidence(row, facts=facts, sources=sources)
    assert totals == EXPECTED and confirmed == set(LIQUOR_NAMES)
    assert not any(e["slug"] == GUIDE for e in entries)
    guide = record("guias", GUIDE, "Street food, bars and liquor shop map guide",
                   "Browse 335 community map references and compare them separately with the three Story Mode discovery counters.",
                   "shops", "Shopping guides", "community", path="/guides/" + GUIDE, order=1398,
                   published=True, spoiler=False,
                   food_drink_coverage=[{"kind": kind, "mapped": totals[kind], "game_total": spec[0], "source": spec[1]} for kind, spec in GROUPS.items()])
    add_evidence(guide, facts=[
        *[(kind, f"{totals[kind]} Hub map references. Walkthrough counter: {target}. {description}") for kind, (target, _, description) in GROUPS.items()],
        ("County coverage", "; ".join(f"{county}: {n}" for county, n in sorted(counties.items()))),
        ("Explicit bar settings", "; ".join(f"{label}: {n}" for label, n in sorted(settings.items()))),
        ("Count only what the game counts", "Open Map → Food & Drink and select the in-game category. Maps can include additional markers, nearby references or separate facilities at one venue. A larger Hub total is not an increase in the Story Mode counter."),
        ("Fast food and cafés", "Use the separate dining index for fast-food restaurants and cafés."),
    ], sources=[value[1] for value in GROUPS.values()])
    return [*entries, guide]
