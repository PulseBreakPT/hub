"""Cross-check challenge targets and attach original GTA VI tracking guides."""
from collections import Counter

from mission_guides import add_evidence

REVIEW = "https://www.powerpyx.com/gta-6-all-challenges-guide/"
COMPLETION = "https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"
CHEATS = "https://www.powerpyx.com/gta-6-all-cheats/"
INSIDER = "https://insider-gaming.com/gta-6-challenges/"
IN_GAME_CHECK = "https://cutscenewire.com/games/gta-6/trophies/gta-6-all-80-challenges-and-how-to-complete-them/"

MECHANICS = {
    "Timed attempt": "speed-kills drive-bys incendiary long-range-sniping high-explosive stick-up-spree carjacking-spree helipad-flyovers waning-sands-run tequesta-swim southwind-cycle golf-rookie basketball-streak angler hunting-spree train-jump",
    "One uninterrupted attempt": "melee-combat explosive-combat headshots stealth-sniping revolver-headshots cop-car-theft cop-weapon-theft cop-tow custom-ride triple-bank 8-ball-break double-hole-in-one big-fish pro-marksman wheelie drawbridge-jump top-speed train-landing oceanarium-jump",
    "One in-game day": "stick-ups carjacking mugging-spree carjacking-pro rail-tour road-trip foot-travel pro-cyclist pro-swimmer balanced-workout grocery-shopper basketball-rookie pool-streak golf-pro marksman catch-of-the-day rally-winner",
    "Consecutive in-game days": "strength-regime cardio-regime",
    "Cumulative target": "mugging waink-locations skyscrapers collectible-cards encyclopedia underwater-discoveries underwater-treasures black-hole-wrecks vehicle-modder well-armed well-groomed stylishly-armed well-dressed heavily-armed serious-modder basketball-tour basketball-pro alligator-kills zoologist pro-angler legendary-hunter vehicle-discovery winning-streak",
    "Single unlock": "gym-member",
    "Current balance": "nest-egg",
    "One run; verify the unit in-game": "throttled",
}
MODE_FOR = {slug: mode for mode, keys in MECHANICS.items() for slug in keys.split()}

# The group names and unlock thresholds are factual game identifiers. Notes are original planning advice.
GROUPS = {
    "combat": ("Speeder 700 GT", "Bravado Banshee", "Combat checklist",
               "In-game attempts rely on a condition or window, so treat each target as a single trial rather than a campaign-wide tally.",
               ["Check the exact condition before an attempt. Do not mix the timer, the unbroken streak and equipment restrictions.",
                "After a break in the required condition, verify the in-game list before counting the attempt on the Hub."]),
    "criminal": ("Maibatsu Sanchez", "Western Zombie Bobber", "Criminal checklist",
                 "Separate ordinary totals from one-day or no-arrest objectives in GTA VI.",
                 ["Keep money earned, individual in-game visits and different vehicle makers as separate tallies.",
                  "When a target names all five counties, use a county checklist rather than just a running total."]),
    "exploration": ("Nagasaki Sea Sparrow", "Nagasaki Carbon RS", "Exploration checklist",
                    "Combine discoveries, collectible searches and WAiNK scanning without counting the same objective twice.",
                    ["Start with discoveries that do not require a fixed route or time limit.",
                     "Log cards by county and separate unusual seabed sights from treasure pickups and named wrecks.",
                     "Use a separate route plan before taking on rail travel, helipad flyovers or the all-town drive."]),
    "fitness": ("Tuff BMX", "’65 Vapid Dominator", "Fitness checklist",
                "Plan gym membership, individual distance goals and milestones that take several days for both protagonists.",
                ["Join a gym and check the types of available equipment before setting aside a day for Balanced Workout.",
                 "Track each protagonist separately for the strength or cardio streak; a five-day streak requires both.",
                 "Before starting a named run, swim or ride, verify the endpoints in the in-game objective."]),
    "shopping": ("Maibatsu Boomazoom", "Truffade Thrax", "Shopping checklist",
                 "Separate cumulative spending from single-visit purchases and a current bank balance.",
                 ["Check which shop type counts before spending. A mod-shop total and a single expensive visit are separate goals.",
                  "Track sidearms and long guns separately where the game sets a quota for each.",
                  "Do not count combined money across accounts toward the BuckMe checking-account target."]),
    "sports": ("Vapid Stanier G2 Taxi", "Brimstone Golfer", "Sports checklist",
                "Track mini-golf, pool and basketball with their individual venue and streak requirements.",
                ["Keep a list of distinct hoops and their counties. Repeated baskets at the same hoop do not add coverage.",
                 "Check which golf course and score target apply to the objective. Golf Pro uses both courses.",
                 "For the pool streak, confirm a win at each venue before moving to the next."]),
    "survival": ("Airboat 09", "Hauners Rhino Tank", "Survival checklist",
                  "Organise fishing, wildlife and shooting-range challenges by what the result screen counts.",
                  ["A fish's weight target is separate from the number of different species. Record one for each checklist.",
                   "Separate the standard range medals from Master gold streaks.",
                   "Unique wildlife objectives can expose late-game content. Keep spoiler protection on until you are ready."]),
    "vehicle": ("Lapwing Mallard", "Progen Emerus", "Vehicle checklist",
                 "Keep discovery, continuous speed, races and named stunt objectives separate.",
                 ["Winning Streak needs one race success for each of three vehicle classes, not three wins with the same car.",
                  "Rally Winner is a separate streak at three named venues and has a one-day requirement.",
                  "Compare distance and time requirements in Progress before attempting Throttled; published guides disagree."]),
}

REFS_BY_SUBJECT = {
    "activity-scuba-diving": "underwater-discoveries underwater-treasures black-hole-wrecks",
    "activity-gym-working-out": "gym-member balanced-workout strength-regime cardio-regime",
    "activity-basketball": "basketball-rookie basketball-streak basketball-tour basketball-pro",
    "activity-mini-golf": "golf-rookie golf-pro double-hole-in-one",
    "activity-pool": "pool-streak triple-bank 8-ball-break",
    "activity-fishing": "big-fish catch-of-the-day angler pro-angler",
    "activity-hunting": "alligator-kills hunting-spree legendary-hunter",
    "activity-shooting-range": "marksman pro-marksman",
    "activity-street-races": "winning-streak",
    "activity-off-road-races": "rally-winner",
    "activity-parachuting": "oceanarium-jump",
    "money-planning": "nest-egg",
}
FOCUS = {
    "collectible-cards": ("Coverage", "Three cards in each county. Fifteen from one county do not meet the goal."),
    "encyclopedia": ("What counts", "The 100 discoveries are shared across animals, vehicles and weapons."),
    "rail-tour": ("Coverage", "Keep a five-county log; the requirement is not five miles on one ride."),
    "skyscrapers": ("Coverage", "Only the five tallest buildings in Vice-Dale count, not any five roofs."),
    "balanced-workout": ("Checklist", "Record each type of equipment rather than repeating the same exercise."),
    "strength-regime": ("Who must qualify", "Both protagonists must be at level 4 throughout the five-day strength streak."),
    "cardio-regime": ("Who must qualify", "Both protagonists must be at level 4 throughout the five-day cardio streak."),
    "well-armed": ("Track separately", "Sidearm and long-gun quotas are separate."),
    "stylishly-armed": ("Track separately", "Cosmetic upgrades, not the weapon purchase itself, are the relevant action."),
    "serious-modder": ("Budget tracking", "Track total shop spending, not the size of one visit."),
    "custom-ride": ("Budget tracking", "Only the spending at the same visit counts toward this target."),
    "nest-egg": ("Account", "BuckMe checking, not the Family Savings account."),
    "basketball-pro": ("Coverage", "Tick each distinct hoop as it is scored on; do not tally shots alone."),
    "basketball-tour": ("Coverage", "Track which counties you have scored in, not only how many hoops."),
    "golf-pro": ("Scorekeeping", "Record one 18-hole result for each named course, each at par or better."),
    "golf-rookie": ("Scorekeeping", "Use the final round score versus par, not the number of holes you won."),
    "marksman": ("Coverage", "A medal from each range is different from two medals at the same range."),
    "zoologist": ("What counts", "Different species studied, not the number of animals encountered."),
    "winning-streak": ("Track separately", "Muscle, sports and super are distinct class requirements."),
    "rally-winner": ("Keep the streak", "Keep the three named races together without quitting or restarting."),
    "top-speed": ("What counts", "The peak speed target differs from the continuous run required for Throttled."),
}


def enrich_challenge_guides(entries, record):
    game = [e for e in entries if e.get("source_dataset") == "challenges" and e.get("published")]
    per_group = Counter(e["source_fields"]["category"] for e in game)
    assert set(per_group) == set(GROUPS) and set(per_group.values()) == {10}
    assert set(MODE_FOR) == {e["source_id"] for e in game}
    assert sum(len(keys.split()) for keys in MECHANICS.values()) == len(MODE_FOR)
    by_slug = {e["slug"]: e for e in entries if e.get("published")}
    group_entries = {group: [] for group in GROUPS}
    for related, keys in REFS_BY_SUBJECT.items():
        if related not in by_slug:
            raise ValueError(f"Unknown challenge reference target: {related}")
        targets = [e["slug"] for e in game if e["source_id"] in keys.split()]
        assert len(targets) == len(keys.split())
        by_slug[related]["challenge_references"] = targets
    for e in game:
        key = e["source_id"]
        group = e["source_fields"]["category"]
        section = f"challenges-{group}-guide"
        group_entries[group].append(e["slug"])
        e["challenge_references"] = [section, *(dest for dest, keys in REFS_BY_SUBJECT.items() if dest in by_slug and key in keys.split())]
        e["challenge_mode"] = MODE_FOR[key]
        facts = [("Tracking mode", MODE_FOR[key])]
        if key in FOCUS:
            facts.append(FOCUS[key])
        sources = [REVIEW]
        if key == "throttled":
            e["summary"] = "Hold over 100 mph in a motor vehicle. Check the in-game distance requirement; published guides disagree on the unit."
            facts.append(("Requirement", "Over 100 mph. Insider Gaming and an in-game check report 2 miles; PowerPyx lists 2 minutes."))
            facts.append(("Target", "2 miles according to the in-game check"))
            sources.extend([INSIDER, IN_GAME_CHECK])
        add_evidence(e, facts=facts, sources=sources)
    overview = "challenge-roadmap"
    for group, (five, ten, title, summary, items) in GROUPS.items():
        slug = f"challenges-{group}-guide"
        e = record("guias", slug, title, summary, "guide", "Challenge guides", "editorial",
                   published=True, path=f"/guides/{slug}", items=items, order=940,
                   challenge_references=[overview, *group_entries[group]])
        add_evidence(e, facts=[("In-game section", group.title()), ("Goals in this category", "10"),
                               ("Reported cheat unlocked at 5", five), ("Reported cheat unlocked at 10", ten)],
                     sources=[REVIEW, CHEATS])
        entries.append(e)
    e = record("guias", overview, "GTA VI challenge roadmap",
               "Plan the 50-challenge trophy, the 70-challenge contribution to 100%, and the optional 80-challenge target separately.",
               "guide", "Challenge guides", "editorial", published=True, path=f"/guides/{overview}", order=920,
               challenge_references=[f"challenges-{group}-guide" for group in GROUPS],
               items=["Open Progress → Challenges in GTA VI and verify what the game has already accepted.",
                      "Start with goals that accumulate during ordinary play. Leave time-limited attempts for a separate session.",
                      "At 70, check the rest of the 100% requirements rather than assuming this alone completes the game.",
                      "Keep a separate save to try cheat codes. The published guide reports that active cheats affect saving and trophies."])
    add_evidence(e, facts=[("Any 50", "One Last Thing trophy or achievement"),
                           ("Any 70", "Challenge requirement for 100%; ten can be skipped"),
                           ("All 80", "Reported unlock for the Hauners P-996 Lazer cheat; not needed for 100%")],
                 sources=[REVIEW, COMPLETION, CHEATS])
    entries.append(e)
    for slug, facts in {
        "trofeu-one-last-thing": [("Progress threshold", "Any 50 of the 80 in-game challenges. The 70-challenge goal is a separate requirement for 100%.")],
        "trofeu-a-long-road": [("Challenge component", "Any 70 of 80, alongside the other in-game 100% requirements.")],
        "requisitos-100": [("In the game", "The 50-challenge trophy and the 70-challenge requirement for 100% are distinct. The Hub's counter is only a local record.")],
        "cheat-unlock-challenges": [("Category rewards", "Each category has reported vehicle spawn cheat unlocks at 5 and 10; the 80-goal unlock is separate.")],
    }.items():
        target = by_slug[slug]
        target["challenge_references"] = [overview]
        add_evidence(target, facts=facts, sources=[REVIEW, CHEATS] if slug == "cheat-unlock-challenges" else [REVIEW, COMPLETION])
    paths = {e["slug"] for e in entries if e.get("published")}
    assert all(set(e.get("challenge_references", ())) <= paths for e in entries)
    return entries
