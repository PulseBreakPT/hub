"""Gameplay rules and reviewed cross-links for the three racing Progress tabs."""
from collections import Counter
import re
from mission_guides import add_evidence

RACE = "https://www.powerpyx.com/gta-6-all-unique-race-locations-racing-activities/"
GOLD = "https://www.powerpyx.com/gta-6-all-race-challenge-locations-gold-medals/"
MEDAL_TABLE = "https://games.gg/grand-theft-auto-vi/guides/all-race-challenge-locations-in-gta-6/"
GOLD_VIDEO = "https://www.youtube.com/watch?v=_xsnOm-zf2M"
DRONE = "https://www.powerpyx.com/gta-6-all-top-fun-drone-race-time-trial-locations/"
COMPLETE = "https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"
ROAD = "racing-roadmap"
TOP_FUN = "trofeu-top-fun"
KUDOS = "trofeu-earn-cash-not-kudos"
ALL_ROAD = "trofeu-a-long-road"

# In-game labels and times from gameplay, joined to the original Hub markers by
# exact normalized name. Ivory Tower/Towers is corroborated by the same venue
# and the same two companion stages. No other variant or coordinate is inferred.
VENUES = (
    ("Ambrosia", (("Captain O’Malley Marina", "2:03"), ("Allied Crystal", "2:02"), ("Waste Transfer Services", "1:55"))),
    ("Balsero", (("Navitrak", "1:29"), ("Apollo Aggregates", "1:27"), ("Tisha-Wocka Flea Market", "1:08"))),
    ("Buckskin Swamp", (("Kowaachobee Village", "1:24"), ("Swampy Sal’s Safari Park", "1:40"), ("Camp Moonflower", "1:48"))),
    ("Capri", (("Capri Train Station", "1:50"), ("Ravella Drive", "1:51"), ("Capri Lake", "2:01"))),
    ("Dalton Island", (("Avarice Petroleum", "1:53"), ("The Jamaica", "1:16"), ("Ivory Towers", "1:42"))),
    ("Downtown", (("Future Leonida Art Museum", "1:47"), ("Shoreline Market", "2:01"), ("Wildland Zoo", "1:30"))),
    ("Draper Island", (("Draper Island Terminal", "1:49"), ("Draper Refinery East", "1:44"), ("Draper Refinery West", "1:51"))),
    ("Hamlet", (("Deep Roots", "1:31"), ("Power Station South", "1:26"), ("Power Station North", "2:04"))),
    ("Millport", (("Millport", "1:31"), ("Rushwood Logging", "2:08"), ("Tallaloko Lakeside Resort", "2:05"))),
    ("Moreau Sawmill", (("Abandoned Mining Pit", "1:03"), ("Adler Creek", "1:21"), ("Macalister Gold Mine", "0:59"))),
    ("Port Gellhorn", (("Manifest Canyon", "1:28"), ("Red Apple Orchard", "1:12"), ("Port Gellhorn", "1:39"))),
    ("Vice Beach", (("Leaf Links", "1:30"), ("Vice Regal Hotel", "1:41"), ("St. Vitus Medical Center", "2:00"))),
    ("Waning Sands", (("Hot Skidz", "1:39"), ("Thundergolf", "1:57"), ("Evergreen Mall", "1:52"))),
    ("Watson Bay", (("Leonida RC Raceway", "1:27"), ("Watson Bay", "1:34"), ("Marshland Animal Park", "1:17"))),
)
UNIQUE = {
    "Hit 'N' Run VC": (9, "Enter through the optional street-race introduction offered during the early part of Chapter 3.", ("activity-street-races", "join-a-street-race")),
    "Animal Crackers": (8, "Four hubs offer two races each. Win the existing named tracks, not the general venue pin.", ("activity-off-road-races",)),
    "Gellhorn Raceway": (11, "Start with the Introduction. Progress through the five-event amateur series to open further races.", ("gellhorn-international-raceway",)),
    "Boone Speedway": (2, "Look near the southwest edge of Hamlet. The oval and figure-eight are separate wins.", ("boone-speedway",)),
    "Ambrosia Raceway": (2, "Look for the two demolition races at the raceway north of Ambrosia.", ("ambrosia-raceway-park",)),
    "Thrillbilly Mud Club": (8, "The Chapter 2 optional Mud Club introduction leads to the club’s dirt and oval races.", ("thrillbilly-mud-club", "thrillbillies")),
}
# Explicit map ID per trial; qualifiers differ between the imported map and the
# Progress tab. An exact gold threshold is supplied only where documented.
TRIALS = {
    "race-challenge-frogswater-orace024": ("Ambrosia Raceway Trial", "Timed lap", "Under 0:15", "Use a quick in-game bike and keep a clean line through the lap."),
    "race-challenge-hamlet-orace050": ("Hamlet BMX Stunt Run", "Stunt score", "3,000 air-time points", "Collect time rings, then use the ramps to build an air-time score."),
    "race-challenge-hamlet-orace051": ("Boone Speedway Trial", "Timed off-road lap", "0:21 (published medal table)", "A nearby off-road buggy is a documented option. Use the in-game medal screen for the target."),
    "race-challenge-gellhorn-orace036": ("Gellhorn Raceway Trial", "Timed lap", "3:15 lap limit", "An upgraded in-game superbike or supercar is a reported option. This demanding trial can be one of the three skipped for 100%."),
    "race-challenge-gellhorn-orace026": ("Gellhorn Dragway Trial", "Drag time", "Aim for under 0:11. Published guides differ; check the in-game medal target.", "Use an in-game vehicle with strong acceleration. The finish time, not race position, determines the medal."),
    "race-challenge-mount-kalaga-orace001": ("Kalaga Cycling Trial", "Downhill cycling time", "1:05 (published medal table)", "Bicycles are reported at the trial start. The medal target appears in the trial."),
    "race-challenge-frogswater-orace014": ("Mud Club Air Time Stunt Run", "Stunt score", "1,600 points in 0:30", "The larger ramp offers room for aerial tricks on an in-game dirt bike."),
    "race-challenge-frogswater-orace010": ("Mud Club Drag Trial", "Drag time", "0:08 (published medal table)", "Use an in-game dirt bike and avoid the water sections that cost time."),
    "race-challenge-frogswater-orace015": ("Mud Club Hill Climb Trial", "Climb time", "0:20 limit", "A dirt bike with strong acceleration is a documented option for the climb."),
    "race-challenge-frogswater-orace025": ("Mud Club Dirt Track Trial", "Timed off-road route", "2:45 limit", "A clean run on an in-game dirt bike matters more than attempting stunts."),
    "race-challenge-frogswater-orace009": ("Mud Club Oval Trial", "Timed lap", "0:20 lap limit", "Use an in-game dirt bike and avoid losing momentum through the turns."),
    "race-challenge-frogswater-orace013": ("Mud Club Swamp Run Trial", "On-foot race", "Finish first", "This is a foot race, not a motorcycle time trial."),
    "race-challenge-sabal-palms-orace008": ("Waning Sands Motocross Stunt Run", "Stunt score", "3,000 stunt points", "Collect the rings for time while building a mix of jumps and drift points."),
}


# Keys follow the gameplay video's chapter order and the matching Progress slots.
# Canonical venue links point back to existing dossiers, never inferred pins.
TRIAL_VIDEO = {
    "race-challenge-frogswater-orace024": (0, "ambrosia-raceway-park", "nagasaki-sfb-1000"),
    "race-challenge-hamlet-orace050": (68, None, None),
    "race-challenge-hamlet-orace051": (204, "boone-speedway", None),
    "race-challenge-gellhorn-orace036": (270, "gellhorn-international-raceway", "nagasaki-sfb-1000"),
    "race-challenge-gellhorn-orace026": (501, "gellhorn-international-raceway", "nagasaki-sfb-1000"),
    "race-challenge-mount-kalaga-orace001": (551, None, None),
    "race-challenge-frogswater-orace014": (650, "locations-thrillbilly-mud-club", "maibatsu-sanchez"),
    "race-challenge-frogswater-orace010": (698, "locations-thrillbilly-mud-club", "maibatsu-sanchez"),
    "race-challenge-frogswater-orace015": (742, "locations-thrillbilly-mud-club", "maibatsu-sanchez"),
    "race-challenge-frogswater-orace025": (798, "locations-thrillbilly-mud-club", "maibatsu-sanchez"),
    "race-challenge-frogswater-orace009": (979, "locations-thrillbilly-mud-club", "maibatsu-sanchez"),
    "race-challenge-frogswater-orace013": (1018, "locations-thrillbilly-mud-club", None),
    "race-challenge-sabal-palms-orace008": (1070, None, "maibatsu-sanchez"),
}


def enrich_racing(entries, record, slugify):
    by_id = {e["slug"]: e for e in entries if e.get("published")}
    ids = {e["slug"] for e in entries}
    paths = {e["path"] for e in entries}

    def make(category, slug, path, title, summary, group, refs, facts, sources, **kw):
        assert slug not in ids and path not in paths, (slug, path)
        e = record(category, slug, title, summary, "car", group, "community",
                   path=path, published=True, spoiler=False, order=850,
                   racing_links=True, racing_references=list(refs), **kw)
        add_evidence(e, facts=facts, sources=sources)
        entries.append(e)
        ids.add(slug)
        paths.add(path)
        by_id[slug] = e
        return e

    assert set(TRIAL_VIDEO) == set(TRIALS)
    make("guias", ROAD, "/guides/racing-roadmap", "GTA VI racing roadmap",
         "Racing wins, Race Challenge gold medals and Top Fun Drone finishes are three separate totals.",
         "Progress guides", (*TRIAL_VIDEO, KUDOS, TOP_FUN, ALL_ROAD),
         [("Racing", "20 distinct wins for Earn Cash, Not Kudos; 30 of 40 for 100%."),
          ("Race Challenges", "10 of 13 golds for 100%; bronze and silver do not count toward that target."),
          ("Gold-medal examples", "The 13 links below follow the game’s Race Challenges list. Each has a map point and a jump into the recorded run."),
          ("Top Fun", "Win a time trial at all 14 venues for the trophy; finish all 42 trials for 100%.")],
         [RACE, GOLD, DRONE, COMPLETE, GOLD_VIDEO],
         items=["Check Progress → Activities and select the correct in-game tab before marking a result.",
                "Complete the early races at each hub to open later events; one venue can offer several distinct wins.",
                "For drones, beat the stated par in the first two trials at each venue; then finish the third."])

    def update(e, facts, sources, refs, **kw):
        e.update(racing_links=True, racing_references=list(dict.fromkeys(refs)), **kw)
        add_evidence(e, facts=facts, sources=sources)

    flagged = Counter()
    drone_pins = {}
    venues_by_id = []
    for e in tuple(by_id.values()):
        if e["category"]!="locations" or not e.get("source_map"):
            continue
        label = e["title"]
        slug = e["slug"]
        if label.startswith("Drone race · Top Fun Drones - "):
            key = slugify(label.split(" - ", 1)[1].replace("’", "'"))
            key = {"ivory-tower": "ivory-towers"}.get(key, key)
            assert key not in drone_pins
            drone_pins[key] = e
        elif label.startswith("Race challenge · "):
            title, style, target, tip = TRIALS[slug]
            seconds, venue, vehicle = TRIAL_VIDEO[slug]
            minute, second = divmod(seconds, 60)
            facts = [("Progress event", title), ("Scoring", style), ("Gold target", target),
                     ("Recorded run", f"PowerPyx · {minute}:{second:02d} in the linked video"),
                     ("In-game tip", tip), ("100% goal", "Any 10 of 13 golds, not just 10 finishes.")]
            if slug == "race-challenge-gellhorn-orace026":
                facts.append(("Source comparison", "PowerPyx describes a 0:12 cutoff; the GAMES.GG medal table lists 0:11. Use the target shown in your game."))
            if slug == "race-challenge-frogswater-orace013":
                facts.append(("Source comparison", "The recorded walkthrough uses first place. A separate table lists a time; follow the rank requirement shown by the on-foot event."))
            references = [x for x in (venue, vehicle, ROAD) if x]
            update(e, facts, [GOLD, f"{GOLD_VIDEO}&t={seconds}s", MEDAL_TABLE, COMPLETE], references,
                   racing_kind="Gold challenges")
            flagged["Gold challenges"] += 1
        elif label.startswith("Race · "):
            group, name = label.removeprefix("Race · ").split(" - ", 1)
            _, unlock, refs = UNIQUE[group]
            if slug == "race-grayson-orace054":
                update(e, [("Marker scope", "Venue marker only. Red Canyon Run and Farm Tour are tracked separately.")], [RACE],
                       [ROAD, "race-grayson-orace004", "race-grayson-orace005"], racing_kind="Venue and access")
                continue
            update(e, [("In-game series", group), ("Series access", unlock),
                       ("Progress", f"Win {name} once to count it as a different race. Earn Cash, Not Kudos needs 20 distinct wins; 100% needs 30.")],
                   [RACE, COMPLETE], [ROAD, *refs], racing_kind="Unique races")
            flagged[group] += 1
    assert len(drone_pins) == 42
    for venue, stages in VENUES:
        vslug=f"top-fun-{slugify(venue)}"
        members=[]
        for i, (name, par) in enumerate(stages, 1):
            key = slugify(name.replace("’", "'"))
            e = drone_pins.pop(key)
            members.append(e["slug"])
            rule = ("Beat par to unlock the next trial at this venue." if i < 3 else
                    "After passing the first two trials, finish this one; beating par here is optional for 100%.")
            facts = [("Top Fun venue", venue), ("Stage", f"{i} of 3"), ("Reported par time", par),
                     ("Completion rule", rule), ("Game tracker", "Progress → Activities → Top Fun Drones")]
            if name == "Ivory Towers":
                facts.append(("Map label", "Ivory Tower (singular) in the imported map."))
            update(e, facts, [DRONE, COMPLETE], [vslug, ROAD], racing_kind="Drone time trials",
                   drone_venue=vslug, drone_stage=i)
            flagged["Drone time trials"] += 1
        make("activities", vslug, f"/activities/{vslug}", f"Top Fun Drones: {venue}",
             f"Three in-game time trials share the {venue} venue. Use their individual map markers.",
             "Racing", (*members, ROAD, TOP_FUN),
             [("Required progression", "Beat par in stages 1 and 2. Finishing stage 3 at any time counts toward the 42."),
              *[(f"Stage {i}", f"{name} · {par}") for i,(name,par) in enumerate(stages,1)]],
             [DRONE, COMPLETE], racing_kind="Venue and access")
        venues_by_id.append(vslug)

    assert not drone_pins and len(venues_by_id) == 14
    assert flagged == {**{k:v[0] for k,v in UNIQUE.items()}, "Gold challenges":13,"Drone time trials":42}
    extra = [
        (KUDOS, [("Racing requirement","Win 20 different events in the Racing tab. Drone time trials and gold challenges use other trackers.")], [RACE]),
        (TOP_FUN, [("Venue requirement", "Win at least one Top Fun time trial at each of the 14 venues, not 14 races at any venues.")], [DRONE]),
        (ALL_ROAD, [("Racing goals","30 different wins, 10 gold challenge medals, and all 42 Top Fun trials; these totals are separate.")], [COMPLETE]),
        ("activity-street-races", [("In-game series", "Hit 'N' Run VC has nine Racing events at four hubs.")], [RACE]),
        ("activity-off-road-races", [("In-game series", "Animal Crackers has eight Racing events; Thrillbilly Mud Club has eight more.")], [RACE]),
        ("join-a-street-race", [("Racing unlock", "This introduction leads into the Hit 'N' Run VC series.")], [RACE]),
        ("thrillbillies", [("Racing unlock", "The optional club introduction leads to the Thrillbilly Mud Club dirt and oval series.")], [RACE]),
        ("gellhorn-international-raceway", [("Race series","Eleven named Racing events; the separate Raceway and Dragway trials have their own medal tracker.")], [RACE,GOLD]),
        ("ambrosia-raceway-park", [("Race series","Two demolition races; the Raceway Trial is a separate gold-medal challenge.")], [RACE,GOLD]),
        ("boone-speedway", [("Race series","Two elimination races, distinct from the Speedway Trial gold medal.")], [RACE,GOLD]),
        ("thrillbilly-mud-club", [("Race series","Six dirt-track and two oval Racing events, distinct from the club’s Race Challenges.")], [RACE,GOLD]),
    ]
    for slug, facts, sources in extra:
        trials = [key for key, (_, venue, _) in TRIAL_VIDEO.items() if venue == slug]
        update(by_id[slug], facts, sources, [ROAD, *trials], **({"racing_kind":"Venue and access"} if slug in
               {"gellhorn-international-raceway","ambrosia-raceway-park","boone-speedway","thrillbilly-mud-club"} else {}))
    mud_venue = "locations-thrillbilly-mud-club"
    mud_trials = [key for key, (_, venue, _) in TRIAL_VIDEO.items() if venue == mud_venue]
    update(by_id[mud_venue], [("Medal events", "Six Race Challenges start at the club. These are separate from the eight opponent races.")],
           [GOLD], [ROAD, *mud_trials])
    for e in entries:
        assert all(k in by_id for k in e.get("racing_references", ()))
    return entries
