"""GTA VI fish identities, tackle references and exact links to existing map markers."""
from mission_guides import add_evidence

FISH = "https://www.powerpyx.com/gta-6-all-fish-fishing/"
FISHING = "https://www.gtabase.com/gta-6/articles/how-to-fish-in-gta-6"
CAL = "https://www.powerpyx.com/gta-6-catch-a-bigger-fish-walkthrough/"
CHEATS = "https://www.powerpyx.com/gta-6-all-cheats/"
CANDY = "https://www.youtube.com/watch?v=qj65TQo7cgQ"
LURE_ROSTER = "https://gtatown.com/wildlife/fishing"
GUIDE_COMPARISON = "https://www.gtavl.com/news/gta-6-fishing/"
RECORDED_CATCHES = "https://gta6playertools.com/collectibles/fish"
IGN_GAMEPLAY = "https://www.youtube.com/watch?v=E11Ic5s14-0"
COMPLETE = "https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"
ROD_SHOP = "gun-store-key-lento-oammunation006"
GUIDE = "fishing-tackle-guide"
ACTIVITY = "activity-fishing"

# The common game names are independently reported; the six alternative labels
# are kept for search and provenance rather than creating duplicate species.
NAMES = (
    "American Eel", "Atlantic Spadefish", "Atlantic Spanish Mackerel", "Atlantic Tarpon",
    "Atlantic Thread Herring", "Black Drum", "Black Grouper", "Bluegill", "Bluestriped Grunt",
    "Candy Fish", "Channel Catfish", "Cobia", "Common Snook", "Great Barracuda",
    "Greater Amberjack", "Green Moray Eel", "Hogfish", "Lake Chubsucker", "Largemouth Bass",
    "Leonida Gar", "Littlehead Porgy", "Mahi-Mahi", "Northern Red Snapper", "Permit",
    "Red Lionfish", "Redbreast Sunfish", "Redfin Pickerel", "Rock Sea Bass", "Salt Fish",
    "Spotted Moray Eel", "Stoplight Parrotfish", "Striped Bass", "Tiger Grouper",
    "Yellowfin Tuna", "Yellowtail Snapper",
)
MAP_ALIAS = {
    "Atlantic Spanish Mackerel": "Spanish Mackerel",
    "Atlantic Thread Herring": "Atlantic Herring",
    "Bluestriped Grunt": "Blue Striped Grunt",
    "Northern Red Snapper": "Red Northern Snapper",
    "Rock Sea Bass": "Sea Rock Bass",
    "Leonida Gar": "Florida Gar",
}
HOLD = {"Atlantic Tarpon", "Leonida Gar"}
LURES = (
    ("small-freshwater", "Small Freshwater Lure", "Freshwater · Small", "In the starting inventory", "Use this option while fishing inland, then check the caught-species record."),
    ("small-saltwater", "Small Saltwater Lure", "Saltwater · Small", "In the starting inventory", "PowerPyx tested this lure for Cal’s stoplight-parrotfish challenge."),
    ("medium-freshwater", "Medium Freshwater Lure", "Freshwater · Medium", "$45 in-game (reported)", "Check a tackle counter with a fish icon; not every Ammu-Nation offers fishing gear."),
    ("medium-saltwater", "Medium Saltwater Lure", "Saltwater · Medium", "$56 in-game (reported)", "Keep its catches separate from freshwater or small-lure catches when tracking lure categories."),
    ("large-saltwater", "Large Saltwater Lure", "Saltwater · Large", "$125 in-game (reported)", "This is the large lure listed for saltwater, not a separate large freshwater lure."),
    ("candy-cane", "Candy Cane Lure", "Special lure", "Found, not a standard tackle counter purchase", "Look for the pickup in a house southwest of Ambrosia. A gameplay walkthrough shows it used for Candy Fish."),
)


# Tackle labels are in-game terms. Match reported catches or two guide
# classifications; do not treat lure recommendations as guaranteed spawns.
FISH_BY_LURE = {
    "small-freshwater": (
        "Bluegill", "Lake Chubsucker", "Largemouth Bass", "Redbreast Sunfish", "Redfin Pickerel",
    ),
    "medium-freshwater": ("American Eel", "Channel Catfish", "Leonida Gar", "Salt Fish"),
    "small-saltwater": (
        "Atlantic Spanish Mackerel", "Bluestriped Grunt", "Greater Amberjack", "Littlehead Porgy",
        "Rock Sea Bass", "Stoplight Parrotfish", "Yellowtail Snapper",
    ),
    "medium-saltwater": (
        "Atlantic Spadefish", "Black Grouper", "Common Snook", "Hogfish", "Northern Red Snapper",
        "Red Lionfish", "Spotted Moray Eel", "Striped Bass", "Tiger Grouper",
    ),
    "large-saltwater": (
        "Atlantic Tarpon", "Atlantic Thread Herring", "Cobia", "Great Barracuda",
        "Green Moray Eel", "Mahi-Mahi", "Permit", "Yellowfin Tuna",
    ),
    "candy-cane": ("Candy Fish",),
}
CATCH_EXAMPLES = {
    "Atlantic Spanish Mackerel", "Black Grouper", "Bluestriped Grunt", "Common Snook",
    "Littlehead Porgy", "Northern Red Snapper", "Red Lionfish", "Spotted Moray Eel",
    "Stoplight Parrotfish", "Tiger Grouper", "Yellowtail Snapper",
}
TEXT_ONLY_WATERS = {
    "Atlantic Tarpon": "The IGN guide summary suggests the sea northwest of Port Gellhorn. The community map lists a different area; neither is used as a new Hub pin.",
    "Leonida Gar": "The IGN guide summary points to the Grassrivers west of Hamlet. The older Florida Gar marker remains separate.",
}


def enrich_fishing(entries, record, slugify):
    by_slug = {e["slug"]: e for e in entries if e.get("published")}
    archived = next(e for e in entries if e["slug"] == "largemouth-bass" and e.get("retired"))
    archived.update(title="Largemouth Bass", published=True, retired=False, verified="community", spoiler=False, image="boat")
    archived.pop("region", None)
    by_slug[archived["slug"]] = archived
    maps = {}
    for e in by_slug.values():
        prefix = "Fishing spot · Hotspot - "
        if e["category"] == "locations" and e["title"].startswith(prefix) and e.get("source_map"):
            label = e["title"].removeprefix(prefix)
            assert label not in maps
            maps[label] = e
    assert len(NAMES) == len(set(NAMES)) == 35
    lookup = {name: key for key, names in FISH_BY_LURE.items() for name in names}
    lure_titles = {key: title for key, title, *_ in LURES}
    assert set(lookup) == set(NAMES) - {"Black Drum"} and sum(map(len, FISH_BY_LURE.values())) == 34
    assert set(FISH_BY_LURE) == set(lure_titles)
    new_ids = set(by_slug)
    def create(category, slug, path, title, summary, group, order, **kwargs):
        assert slug not in new_ids, slug
        e = record(category, slug, title, summary, "boat", group, "community",
                   path=path, published=True, spoiler=False, order=order, **kwargs)
        new_ids.add(slug)
        entries.append(e)
        return e

    matches = set()
    for i, name in enumerate(NAMES):
        slug = slugify(name)
        label = MAP_ALIAS.get(name, name)
        e = by_slug.get(slug)
        if e:
            assert e["title"] == name and e["category"] == "wildlife" and e["sub_group"] == "Fishing"
        marker = maps.get(label) if name not in HOLD else None
        if marker:
            matches.add(marker["path"])
        area = marker.get("source_area") if marker else None
        county = marker.get("source_county") if marker else None
        location = " · ".join(dict.fromkeys(x for x in (area, county) if x))
        summary = (f"The Hub links {name} to the reported hotspot in {location}." if area and area != "Leonida" else
                   f"A GTA VI fishing species. {'The Hub links its reported fishing marker.' if marker else 'No exact map pin is assigned.'}")
        if not e:
            e = create("wildlife", slug, f"/wildlife/{slug}", name, summary, "Fishing", 410+i)
        elif marker:
            e["summary"] = summary
        e["fish_species"] = True
        refs = [ACTIVITY, GUIDE]
        facts = [("Game category", "Fishing species"), ("For Pro Angler", "Land this species; observing it is not a substitute for catching it.")]
        sources = [FISH, FISHING]
        if label != name:
            facts.append(("Alternative guide label", label))
        if marker:
            refs.insert(0, marker["slug"])
            facts.append(("Reported hotspot", location or "See the linked map marker"))
            sources.append(marker["source_map"]["url"])
            add_evidence(marker, facts=[("Linked fishing species", name),
                                       ("Marker scope", "A reported hotspot, not an exclusive or guaranteed spawn.")],
                         sources=[FISH, FISHING])
            marker["fishing_references"] = [slug, ACTIVITY]
        elif name == "Leonida Gar":
            facts.append(("Map coverage", "The map calls a pin Florida Gar; the precise match to this game label has not been verified."))
        else:
            facts.append(("Map coverage", "Species confirmed; no matching hotspot in the Hub’s imported map snapshot."))
        key = lookup.get(name)
        if key:
            facts.append(("Lure to try", lure_titles[key]))
            refs.insert(0, "lure-" + key)
        sources.extend([LURE_ROSTER, GUIDE_COMPARISON])
        if name in CATCH_EXAMPLES:
            facts.append(("Tackle evidence", "Documented in a launch-week catch. It does not establish a guaranteed bite."))
            sources.append(RECORDED_CATCHES)
        if name in TEXT_ONLY_WATERS:
            facts.append(("Reported waters", TEXT_ONLY_WATERS[name]))
        if name == "Atlantic Spanish Mackerel":
            facts.append(("Early catch", "A launch-week catch was documented from Jason’s Key Lento dock using the Small Saltwater Lure."))
        if name == "Black Drum":
            facts.append(("Lure to try", "Saltwater lure. A particular size is not independently established."))
        if name == "Candy Fish":
            sources.append(CANDY)
        if name == "Stoplight Parrotfish":
            facts.append(("Cal’s challenge", "Catch one over 2 lb at the Gambit Bay marker sent by Cal. Small Saltwater Lure is documented for this task."))
            refs.extend(["catch-a-bigger-fish", "lure-small-saltwater"])
            sources.append(CAL)
        e["fishing_references"] = list(dict.fromkeys(refs))
        add_evidence(e, facts=facts, sources=sources)
    assert len(matches) == 33, "Check the reviewed map snapshot before adding or dropping an association"

    lure_ids = []
    for i, (key, title, water, availability, note) in enumerate(LURES):
        slug = f"lure-{key}"
        lure_ids.append(slug)
        e = create("guias", slug, f"/guides/fishing-lures/{key}", title, note, "Fishing tackle", 980+i)
        e["fishing_references"] = [GUIDE, ACTIVITY]
        evidence = [FISHING, LURE_ROSTER, GUIDE_COMPARISON]
        if key == "candy-cane":
            evidence.append(CANDY)
        elif key == "small-saltwater":
            evidence.extend([CAL, RECORDED_CATCHES])
        elif key.startswith(("medium", "large")):
            e["fishing_references"].append(ROD_SHOP)
        e["fishing_references"].extend(slugify(name) for name in FISH_BY_LURE[key])
        add_evidence(e, facts=[("Lure category", water), ("Availability", availability),
                              ("Species linked", str(len(FISH_BY_LURE[key])))], sources=evidence)

    overview = create("guias", GUIDE, f"/guides/{GUIDE}", "Fishing rods and lures",
                      "Choose between the standard freshwater and saltwater lures, and look for the separate Candy Cane pickup.",
                      "Fishing tackle", 970, items=[
                          "Use a rod near an accessible bank, dock or fishing boat. Jason’s home area gives early access.",
                          "Match the lure to the type of water. At a gun shop, look for the fish icon before expecting a tackle counter.",
                          "Record the lure used for each catch if you are working on Catch of the Day. Do not mix the five standard lure types with the special Candy Cane pickup.",
                      ])
    overview["fishing_references"] = [ACTIVITY, *lure_ids, ROD_SHOP]
    add_evidence(overview, facts=[("Standard lures", "Five, including two available at the start"), ("Special pickup", "Candy Cane Lure"),
                                  ("Species and tackle", "34 species have a named lure to try. For Black Drum, the references suggest saltwater tackle without agreeing on a size."),
                                  ("Where to start", "Use each lure’s linked species list, then open a species for its reported hotspot. Lures narrow the search rather than guarantee a catch.")],
                 sources=[FISHING, CANDY, LURE_ROSTER, GUIDE_COMPARISON, RECORDED_CATCHES])

    activity = by_slug[ACTIVITY]
    activity["summary"] = "Catch and release in GTA VI. Use the species checklist to track what you have actually landed, separately from underwater observations."
    activity["items"] = [
        "Choose a rod and a lure suited to the water. Start at a safe bank or stop the boat before casting.",
        "Use Focus to look for fish before casting. Ease off the reel while the fish fights; use the stick to counter its pull.",
        "Check the fish name and displayed weight once landed. Mark that species on the Hub if you want to track your catches.",
        "For Cal’s objective, submit the qualifying parrotfish to Cal. A similar-looking fish or a lower weight will not count.",
    ]
    activity["fishing_references"] = [GUIDE, "catch-a-bigger-fish", ROD_SHOP]
    activity["fishing_index_link"] = True
    add_evidence(activity, facts=[("Species catalogued", "35"), ("Hub map", "33 matched hotspot records. A hotspot is not a guarantee of a catch."),
                                 ("Species log", "Check Progress → Animals → Fishing for individual species and personal catch records."),
                                 ("Activity progress", "Check Progress → Activities → Sports for activity tracking. Studying a fish is not a catch."),
                                 ("Lure directory", "Start with the three relationships: a species to identify the lure, the lure guide for other fish, and any documented map marker."),
                                 ("Reported Fisheye cheat", "100 catches in total, not 100 distinct species.")],
                 sources=[FISH, FISHING, CAL, CHEATS, COMPLETE, IGN_GAMEPLAY, RECORDED_CATCHES])
    targets = {
        "catch-a-bigger-fish": ([("How to start", "Finish Feng Shui as part of Chapter 1 and wait for Cal’s text."), ("Start in", "Gambit Bay"), ("Fish to submit", "Stoplight Parrotfish weighing over 2 lb")], [ACTIVITY, "stoplight-parrotfish", "lure-small-saltwater"], [CAL]),
        "trofeu-baited-my-tackle": ([("What counts", "Submit a qualifying stoplight parrotfish to Cal through his fishing challenge. An ordinary catch alone will not unlock it.")], ["catch-a-bigger-fish", "stoplight-parrotfish"], [CAL]),
        ROD_SHOP: ([("Fishing tackle", "One of the stores that sell lures. Look for its fish icon in the in-game map.")], [GUIDE, ACTIVITY], [FISHING]),
        "jasons-safehouse": ([("Fishing access", "A rod and a boat are reported near Jason’s home during Chapter 1.")], [ACTIVITY, GUIDE], [FISHING]),
        "cal-hampton": ([], ["catch-a-bigger-fish", "trofeu-baited-my-tackle"], [CAL]),
        "big-fish": ([("What counts", "A single landed fish of at least 20 lb. Cal’s smaller parrotfish objective is separate.")], [ACTIVITY], [CAL, FISH]),
        "catch-of-the-day": ([("Tracking tip", "Set aside three catches each for small and medium freshwater plus small, medium and large saltwater. The special lure is not a standard category.")], [GUIDE, ACTIVITY], [FISHING]),
        "angler": ([], [ACTIVITY, GUIDE], [FISH, FISHING]),
        "pro-angler": ([("What counts", "Catch all 35 distinct species. Looking at or studying a fish alone does not count as catching it.")], [ACTIVITY], [FISH]),
    }
    for slug, (facts, refs, sources) in targets.items():
        e = by_slug[slug]
        e["fishing_references"] = refs
        if slug == "pro-angler":
            e["fishing_index_link"] = True
        add_evidence(e, facts=facts, sources=sources)
    assert all(set(e.get("fishing_references", ())) <= new_ids for e in entries)
    return entries
