"""Cross-reference Story Mode fitness venues and challenges with exact existing Hub records."""
from collections import Counter

from mission_guides import add_evidence

GUIDE = "gym-memberships-and-training-guide"
GYMS = "https://www.powerpyx.com/gta-6-all-gym-locations-fitness-centers/"
CHALLENGES = "https://www.powerpyx.com/gta-6-all-challenges-guide/"
GALLERY = "https://www.rockstargames.com/VI/media/screenshots"
MUSCLE = "https://gtatown.com/locations/muscle-sands"
# Explicit source IDs prevent hotel, condominium and landmark neighbours counting as gyms.
VENUES = (
    ("gym-tequesta-v154ae6a", "Grand Majestic Gym", 250, "Membership"),
    ("gym-tequesta-vac6cd36", "Vice Seven Condominiums Gym", 450, "Membership"),
    ("gym-downtown-va3fa208", "Zenith", 750, "Membership"),
    ("gym-crosstown-vd44773f", "Dynamix Fitness", 600, "Membership"),
    ("gym-ocean-beach-west-v9b0279e", "Venus Fitness", 600, "Membership"),
    ("muscle-sands", "Muscle Sands", 0, "Free outdoor gym"),
    ("gym-washington-beach-vd7b7a59", "Y Hotel Fitness Club", 1200, "Membership"),
    ("ajax-gym", "Ajax Gym / Lawton Theater", 1800, "Membership"),
    ("gym-washington-beach-v8efdfeb", "Aichi Condominiums Outdoor Gym", 950, "Membership"),
)
TYPES = {
    "gym-member": ("Membership", "Use the gym directory to compare the reported memberships. The free beach setup is separate from buying a membership."),
    "balanced-workout": ("One in-game day", "Use the equipment types listed in the challenge. A venue's price does not establish that it has every machine."),
    "foot-travel": ("One in-game day", "Track the 5-mile foot-travel total; this is a distance goal, not the timed Waning Sands route."),
    "pro-cyclist": ("One in-game day", "Track the 15-mile cycling total; this is a distance goal, not the timed Southwind route."),
    "pro-swimmer": ("One in-game day", "Track the 3-mile swim total; it is separate from the timed Tequesta Swim."),
    "strength-regime": ("Both protagonists", "Check Strength separately for Jason and Lucia. The requirement concerns both at level 4 across five consecutive game days."),
    "cardio-regime": ("Both protagonists", "Check Cardio separately for Jason and Lucia. The requirement concerns both at level 4 across five consecutive game days."),
    "waning-sands-run": ("Timed route", "The stated 13-minute goal also requires you to avoid damage. It is not a generic running distance target."),
    "tequesta-swim": ("Timed route", "The 15-minute swim has named start and end points; it is separate from cumulative distance."),
    "southwind-cycle": ("Timed route", "The stated 22-minute route also requires you not to fall off. It is distinct from cycling 15 miles."),
}


def enrich_fitness(entries, record):
    active = {e["slug"]: e for e in entries if e.get("published") and not e.get("retired") and not e.get("spoiler")}
    points, counts = set(), Counter()
    for slug, label, cost, kind in VENUES:
        row = active[slug]
        assert row["category"] == "locations" and row["source_county"] == "Vice-Dale County"
        pin = row["source_map"]
        pos = int(pin["x"]), int(pin["y"])
        assert pos not in points and all(0 <= n < 65536 for n in pos)
        assert pin["coordinate_system"] == "GTA Town native map coordinates" and pin["url"] == "https://gtatown.com/locations/" + row["source_id"]
        points.add(pos)
        counts[kind] += 1
        row.update(fitness_venue=kind, fitness_membership=cost)
        row["subtitle"] = "Free outdoor gym" if not cost else f"GTA${cost:,} · reported membership"
        facts = [("In-game gym listing", label), ("In-game map filter", "Map → Activities → Fitness → Gyms"),
                 ("Reported membership", "Free outdoor workout area." if not cost else f"GTA${cost:,}, one-time membership in the walkthrough."),
                 ("What the pin represents", "The gym venue, not a guaranteed equipment inventory or a universal unlock chapter.")]
        if slug == "gym-crosstown-vd44773f":
            facts.append(("Source spelling", "The walkthrough uses Dynamix Fitness; the retained Hub map reference says Dynamic Fitness."))
        if slug == "muscle-sands":
            facts.append(("Marker scope", "The named Muscle Sands venue counts once. The nearby Ocean Beach outdoor gym reference is not another named gym."))
        add_evidence(row, facts=facts, sources=[GYMS, *([MUSCLE] if slug=="muscle-sands" else [])])
    assert counts == {"Membership":8,"Free outdoor gym":1}
    generic = active["gym-ocean-beach-east-v85fbb3b"]
    generic["fitness_parent_path"] = active["muscle-sands"]["path"]
    add_evidence(generic,facts=[("Nearby named venue", "See Muscle Sands for the free named location. This nearby outdoor gym reference is not counted again in the nine-venue directory.")],sources=[MUSCLE])
    for slug, (group, description) in TYPES.items():
        row = active[slug]
        assert row["category"] == "challenges" and row["sub_group"].lower() == "fitness"
        row["fitness_challenge_kind"] = group
        add_evidence(row, facts=[("Fitness goal type", group), ("Planning note", description)], sources=[CHALLENGES])
    for slug in ("activity-gym-working-out","challenges-fitness-guide","jasons-safehouse"):
        row = active[slug]
        row["fitness_crosslink"] = True
        add_evidence(row, facts=[("Training directory", "Nine named Vice City gyms, including the free Muscle Sands venue, are separate from the equipment at Jason’s home.")], sources=[GYMS])
    assert GUIDE not in {e["slug"] for e in entries}
    guide = record("guias", GUIDE, "Gym memberships and fitness guide",
                   "Compare the nine named Vice City gyms, check membership fees and distinguish the free outdoor venue from story challenge goals.",
                   "guide", "Fitness guides", "community", path="/guides/" + GUIDE, order=1398, published=True, spoiler=False,
                   fitness_coverage=[{"kind": kind, "mapped": counts[kind]} for kind in ("Free outdoor gym","Membership")])
    add_evidence(guide,facts=[
        ("Gym coverage","All nine named locations link to existing Hub pins. Eight reported memberships range from GTA$250 to GTA$1,800; Muscle Sands is free."),
        ("Find the map layer","Select Activities → Fitness → Gyms. Discovery depends on revealing the area of the in-game map."),
        ("Training and recovery","Strength training and cardio affect the characters’ health and stamina in the game. Compare the equipment before attempting the all-equipment challenge."),
        ("Starting at home","Jason’s starting home equipment is a separate workout option, not a tenth paid or public gym."),
        ("Track fitness challenges separately","Ten fitness challenges are tracked in the separate checklist. Single-day travel, timed routes and multi-day training have different requirements."),
    ],sources=[GYMS,CHALLENGES,MUSCLE,GALLERY])
    return [*entries,guide]
