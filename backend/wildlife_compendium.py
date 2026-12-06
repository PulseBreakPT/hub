"""GTA VI Progress labels and original field notes for three wildlife tabs."""
from mission_guides import add_evidence

PROGRESS = "https://www.powerpyx.com/gta-6-all-animals/"
AUDUBON = "https://www.audubon.org/magazine/birds-of-gta-6-field-guide-vice-city-wildlife"
BIRD_INDEX = "https://www.powerpyx.com/gta-6-all-birds/"
AQUATIC_INDEX = "https://www.powerpyx.com/gta-6-all-aquatic-animals/"
REPTILE_INDEX = "https://www.powerpyx.com/gta-6-all-reptiles-amphibians/"
AQUATIC_VIDEO = "https://www.youtube.com/watch?v=sMMfmZIEVYA"

# Game display labels, grouped by field-guide approach (not source order).
BIRD_SECTIONS = (
    ("Inland water and marsh edges", "grassrivers",
     "American Anhinga|American Flamingo|American White Ibis|American White Pelican|Double-Crested Cormorant|Glossy Ibis|Great Blue Heron|Great Egret|Purple Gallinule|Roseate Spoonbill|Tricolored Heron|Trumpeter Swan|Whooping Crane|Wood Stork"),
    ("Coast and open water", "map",
     "Caspian Tern|Common Loon|Eastern Brown Pelican|Herring Gull|Laughing Gull|Magnificent Frigatebird|Northern Gannet|Sanderling|Spotted Sandpiper"),
    ("Trees, open country and town edges", "mount-kalaga",
     "American Crow|American Goldfinch|American Robin|Black-Capped Chickadee|Blue Jay|House Finch|House Sparrow|Killdeer|New World Oriole|Northern Cardinal|Northern Mockingbird|Orchard Oriole|Red-Bellied Woodpecker|Red-Cockaded Woodpecker|Scrub Jay|Spot-Breasted Oriole"),
    ("High perches and open skies", "mount-kalaga",
     "Bald Eagle|Black Vulture|Crested Caracara|Golden Eagle|Peregrine Falcon|Red-Shouldered Hawk|Red-Tailed Hawk|Turkey Vulture|Western Osprey"),
    ("Night search", "mount-kalaga",
     "American Barn Owl|Eastern Great Horned Owl"),
    ("Farms and managed habitats", "ambrosia",
     "American Pekin Duck|Cubalaya Chicken|Indian Peacock|Leghorn Chicken"),
    ("Urban and zoo search", "vice-city",
     "Blue-and-Yellow Macaw|Monk Parakeet|Red-Crowned Parrot|Rock Pigeon|Scarlet Macaw|Yellow-Crested Cockatoo"),
)

BIRD_OBSERVATIONS = {
    # Audubon's author documented these sightings in-game. They are not spawn guarantees.
    "American Barn Owl": ("Check northern settlements after dark; Audubon recorded one on a water tank.", ()),
    "American Crow": ("Reported close to Jason’s first safehouse in the Keys.", ("leonida-keys",)),
    "American Robin": ("Audubon recorded this bird farther north than its southern waterbird route.", ()),
    "American White Ibis": ("Look along the wetland margins: Audubon recorded White Ibis on its marsh outing.", ("grassrivers",)),
    "Caspian Tern": ("Audubon observed terns while scanning open water on its marsh outing.", ("grassrivers",)),
    "Double-Crested Cormorant": ("Look at docks around the opening wetlands; Audubon recorded this bird on a dock.", ("grassrivers",)),
    "Eastern Brown Pelican": ("Scan the water from the back deck of Jason’s first safehouse, where Audubon reports a Brown Pelican.", ("leonida-keys",)),
    "Glossy Ibis": ("Audubon observed this species in the wetlands on a boat outing.", ("grassrivers",)),
    "Golden Eagle": ("Audubon observed one airborne over the Mount Kalaga area. Scan the skyline as well as the trees.", ("mount-kalaga",)),
    "Great Blue Heron": ("Scan shallow marsh margins and open wetland water; this species was on Audubon’s marsh route.", ("grassrivers",)),
    "Herring Gull": ("Audubon spotted this gull on a neighbouring dock from the first safehouse.", ("leonida-keys",)),
    "House Sparrow": ("Audubon recorded one just outside Jason’s first safehouse.", ("leonida-keys",)),
    "Laughing Gull": ("Audubon recorded this gull from the back deck of Jason’s first safehouse.", ("leonida-keys",)),
    "Monk Parakeet": ("One early sighting was in the yard by Jason’s first safehouse.", ("leonida-keys",)),
    "Red-Bellied Woodpecker": ("Audubon found this species on the northern part of its search.", ()),
    "Roseate Spoonbill": ("Audubon documents this bird in the Grassrivers. Look for its pink silhouette over the water.", ("grassrivers",)),
    "Sanderling": ("Audubon recorded one on a marsh route. Check the edges between water and exposed ground.", ("grassrivers",)),
    "Spotted Sandpiper": ("Audubon recorded this shorebird on the marsh outing; check exposed banks from the water.", ("grassrivers",)),
    "Whooping Crane": ("Audubon encountered groups around the wetlands; start by scanning wide stretches of open marsh.", ("grassrivers",)),
    "Wood Stork": ("Audubon describes sightings farther north on its birdwatching route.", ()),
}

AQUATIC_SECTIONS = (
    ("Large open-water fish", "Atlantic Bluefin Tuna|Atlantic Sailfish|North Atlantic Swordfish"),
    ("Sharks", "Blacktip Shark|Bull Shark|Great Hammerhead Shark|Nurse Shark|Tiger Shark"),
    ("Rays", "Atlantic Stingray|Giant Oceanic Manta Ray|Spotted Eagle Ray"),
    ("Crabs", "Blue Land Crab|Leonida Stone Crab"),
    ("Drifting marine animals", "Moon Jellyfish|Portuguese Man O’War"),
    ("Reef and coastal fish", "Atlantic Goliath Grouper|Yellowtail Damselfish"),
    ("Ornamental fish", "Koi"),
)
REPTILE_SECTIONS = (
    ("Freshwater and wetland search", "American Bullfrog|Green Tree Frog|Southern Leopard Frog|Southern Toad"),
    ("Land search", "Gopher Tortoise"),
    ("Marine search", "Green Sea Turtle"),
)

BIRD_GUIDE = "birdwatching-sources"
AQUATIC_GUIDE = "study-aquatic-wildlife"
REPTILE_GUIDE = "study-reptiles-amphibians"


def enrich_compendium(entries, record, slugify):
    indexed = {e["slug"]: e for e in entries}
    paths = {e["path"] for e in entries}
    counts = {}

    def create(slug, title, summary, group, image, *, facts, sources, references=(), items=(), category="wildlife"):
        path = f"/{'guides' if category == 'guias' else 'wildlife'}/{slug}"
        assert slug not in indexed and path not in paths, (slug, path)
        assert all(k in indexed and indexed[k].get("published") for k in references), references
        e = record(category, slug, title, summary, image, group, "community",
                   path=path, published=True, spoiler=False, order=1000+len(entries),
                   items=list(items), wildlife_references=list(references))
        add_evidence(e, facts=facts, sources=sources)
        entries.append(e)
        indexed[slug] = e
        paths.add(path)
        return e

    guide = indexed[BIRD_GUIDE]
    guide.update(title="Birdwatching field guide", image="grassrivers", verified="community",
                 summary="The Birds tab has 60 entries. Use this field guide to get the first sightings and cross-check what your GTA VI save is still missing.",
                 order=499,
                 items=["Use binoculars, zoom onto a bird and hold R1 on PS5 or RB on Xbox when the Study prompt appears.",
                        "Work in loops: southern marsh and coast, northern roads and forest, then farms and the zoo. Try a separate night pass for owls.",
                        "Open Progress → Animals → Birds in the game to confirm your log. An animal listed under Hunting is not a missing Birds entry."])
    guide["wildlife_references"] = ["grassrivers", "mount-kalaga", "leonida-keys", "zoologist"]
    add_evidence(guide, facts=[("Birds tab", "60 entries"), ("Story gating", "Audubon’s birder logged all 60 without advancing beyond free roam."),
                              ("Completion", "Any 100 animal studies across the game count toward the 100% requirement; these 60 are not individually mandatory.")],
                 sources=[AUDUBON, BIRD_INDEX, PROGRESS])

    create(AQUATIC_GUIDE, "Study aquatic wildlife", "These 18 entries belong to the Aquatic tab, not the Fishing tab.", "Wildlife guides", "boat",
           category="guias", references=("activity-fishing", "zoologist"),
           facts=[("Aquatic tab", "18 entries"), ("Confirmation", "Progress → Animals → Aquatic")],
           sources=[AQUATIC_INDEX, PROGRESS],
           items=["Get close enough to an aquatic animal for the Study prompt. Hold R1 on PS5 or RB on Xbox.",
                  "Some entries are fish, but studying them in this tab does not require the rod.",
                  "Check the exact name in the game log; Atlantic Bluefin Tuna is not the Yellowfin Tuna fishing entry."])
    create(REPTILE_GUIDE, "Study reptiles and amphibians", "The Reptiles & Amphibians tab tracks six entries separately from named hunting targets.", "Wildlife guides", "grassrivers",
           category="guias", references=("grassrivers", "zoologist"),
           facts=[("Reptiles & Amphibians tab", "6 entries"), ("Confirmation", "Progress → Animals → Reptiles & Amphibians")],
           sources=[REPTILE_INDEX, PROGRESS],
           items=["Check water margins for amphibians; include land and the coast in a separate pass for the tortoise and sea turtle.",
                  "Try binoculars from shore or get close enough for the Study prompt when observing in water.",
                  "Check the game tab before marking an entry; Bret’s target-deck variants are a separate list."])

    def species(name, group, image, search, guide_id, source, study, labels=(), note=None, refs=()):
        slug = slugify(name.replace("’", ""))
        additional_sources = ([AUDUBON] if group == "Birds" else [AQUATIC_VIDEO] if name in
                              {"Atlantic Bluefin Tuna", "Great Hammerhead Shark", "Green Sea Turtle"} else [])
        facts = [("In-game tab", group), ("Study control", study), ("Field-guide group", search)]
        if note:
            facts.append(("Reported sighting", note))
        facts.extend(labels)
        e = create(slug, name, note or f"Study {name} to register its entry under {group} in GTA VI.",
                   group, image, facts=facts, sources=[source, *additional_sources], references=(guide_id, *refs))
        e["study_species"] = True
        counts[group] = counts.get(group, 0) + 1

    binocular = "Zoom with binoculars and hold R1 (PS5) or RB (Xbox) when Study appears."
    near_water = "Approach until the Study prompt appears, then hold R1 (PS5) or RB (Xbox)."
    for label, image, names in BIRD_SECTIONS:
        for name in names.split("|"):
            note, refs = BIRD_OBSERVATIONS.get(name, (None, ()))
            species(name, "Birds", image, label, BIRD_GUIDE, BIRD_INDEX, binocular, note=note, refs=refs)
    for label, names in AQUATIC_SECTIONS:
        for name in names.split("|"):
            species(name, "Aquatic", "boat", label, AQUATIC_GUIDE, AQUATIC_INDEX, near_water,
                    labels=[("Separate tracker", "This is a study entry. It does not belong to the 35 fishing catches.")])
    for label, names in REPTILE_SECTIONS:
        for name in names.split("|"):
            species(name, "Reptiles & Amphibians", "boat" if name == "Green Sea Turtle" else "grassrivers",
                    label, REPTILE_GUIDE, REPTILE_INDEX, near_water if name == "Green Sea Turtle" else binocular)
    assert counts == {"Birds": 60, "Aquatic": 18, "Reptiles & Amphibians": 6}, counts

    # Add only links with a supported relationship; a regional guide is not an exact spawn pin.
    for slug, birds in {
        "grassrivers": ("roseate-spoonbill", "whooping-crane", "great-blue-heron", "double-crested-cormorant"),
        "mount-kalaga": ("golden-eagle",),
        "leonida-keys": ("eastern-brown-pelican", "laughing-gull", "monk-parakeet"),
    }.items():
        e = indexed[slug]
        e["wildlife_references"] = [BIRD_GUIDE, *birds]
        add_evidence(e, facts=[("Birdwatching", "The linked dossiers include game sightings and regional search context; they are not fixed spawn pins.")],
                     sources=[AUDUBON])
    e = indexed["zoologist"]
    e["wildlife_references"] = [BIRD_GUIDE, AQUATIC_GUIDE, REPTILE_GUIDE]
    add_evidence(e, facts=[("Registration", "Wait for Study to register in Progress → Animals before counting a species.")],
                 sources=[PROGRESS])

    indexed["atlantic-spanish-mackerel"]["image"] = "boat"
    return entries
