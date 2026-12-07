"""Reviewed in-game activity mechanics and wildlife identities; no external prose or images."""
PP = "https://www.powerpyx.com/gta-6-"
DECK = PP + "all-brets-target-decks-locations-brets-hunts/"
HUNT = PP + "all-hunting-animals/"
WILD = PP + "all-animals/"
COMPLETION = PP + "100-completion-checklist-guide/"
TOWN = "https://gtatown.com/wildlife"
GTA = "https://www.gtabase.com"
ACT = GTA + "/gta-6/activities/"
DATE = "2026-12-06"

SNAPMATIC = PP + "all-unique-snapmatic-animal-locations-legendary-animals/"
SNAPMATIC_VGC = "https://www.videogameschronicle.com/guide/gta-6-all-unique-snapmatic-animal-locations-bret/0/"
FAIR_GAME = PP + "grand-theft-auto-vi-trophy-guide-roadmap/"
SNAPMATIC_ROSTER = ("unique-buck", "unique-black-bear", "unique-crocodile", "unique-swamp-alligator",
                   "unique-wild-boar", "snapmatic-leaf-links-reptile", "unique-panther", "unique-coyote", "unique-white-fox")

# In-game identities grouped by the deck that asks for them. The text is
# independently authored; no source coordinates, screenshots, prices or walkthroughs are reused.
DECKS = (
 (("Whitetail Buck","Whitetail Doe"), "Start in the Mount Kalaga area; the in-game message offers several search areas."),
 (("Leonida Wild White Tom","Eastern Spotted Skunk","Wild Boar"), "Use the Mount Kalaga search areas and distinguish the white tom from ordinary wild turkeys."),
 (("Cane Toad","Nutria","Nile Monitor"), "Look in the Grassrivers wetlands, including the Buckskin Swamp area."),
 (("Golden Fox","Eastern Diamondback Rattlesnake","Nine-Banded Armadillo"), "This deck sends you to multiple search areas. Check each animal against the current request."),
 (("Northern Black Coyote","Black Fox","Leonida Black Panther"), "The dark variants matter; ordinary coyotes, foxes and panthers are not substitutes."),
 (("American Crocodile","Leonida Cottonmouth","Marsh Rabbit"), "Search coastal and wetland habitats. A crocodile is not interchangeable with an alligator."),
 (("Northern Albino Raccoon","Canada Goose","White River Otter"), "Keep the albino raccoon and white otter distinct from their ordinary counterparts."),
 (("Gloriana Opossum","Spotted Wild Boar","American Black Bear"), "The boar must be the spotted variant; Mount Kalaga is a documented black bear area."),
 (("Gulf Coast Box Turtle","Blue Axanthic Iguana","Leonida Black Bobcat"), "Bobcat Key is a reported search area for the bobcat and turtle; the blue iguana is a separate variant."),
 (("Round-Tailed Muskrat","Albino American Alligator","Mosaic Mottled Duck"), "Check wetland search areas and distinguish the albino alligator and mosaic duck from the common versions."),
 (("Super Red Iguana","Softshell Turtle","Piebald Whitetail Buck"), "The piebald buck and super red iguana are required variants, not general deer or iguana sightings."),
 (("Northern Silver Coyote","Soot-Spotted Cottontail Rabbit","Albino Spectacled Caiman"), "Use the active deck's markings for these rare variants; an albino alligator is not the caiman."),
 (("Unique Panther",), "Follow Bret’s Snapmatic clue toward Belpoint Island, west of Capri."),
 (("Unique Coyote",), "Follow the Snapmatic clue to countryside north of Belville."),
 (("Unique White Fox",), "Follow the Snapmatic clue near Emerald Springs; the reported reward also includes Bret’s Rebel."),
)

# Slugs of reviewed wildlife records whose identity already exists elsewhere.
CANON = {
 "Whitetail Buck": "whitetail-buck",
 "Whitetail Doe": "whitetail-doe",
 "White River Otter": "north-american-white-river-otter",
}
RARITY = {
 "Leonida Wild White Tom","Golden Fox","Northern Black Coyote","Black Fox","Leonida Black Panther",
 "Northern Albino Raccoon","White River Otter","Spotted Wild Boar","Blue Axanthic Iguana",
 "Leonida Black Bobcat","Albino American Alligator","Mosaic Mottled Duck","Super Red Iguana",
 "Piebald Whitetail Buck","Northern Silver Coyote","Soot-Spotted Cottontail Rabbit","Albino Spectacled Caiman",
}
AREAS = {
 "Whitetail Buck":"Mount Kalaga search area",
 "Whitetail Doe":"Mount Kalaga search area",
 "Cane Toad":"Buckskin Swamp / Grassrivers",
 "Nutria":"Buckskin Swamp / Grassrivers",
 "Nile Monitor":"Grassrivers",
 "American Crocodile":"Tropical coast of the Leonida Keys",
 "Leonida Cottonmouth":"Grassrivers",
 "American Black Bear":"Mount Kalaga",
 "Leonida Black Bobcat":"Interior of Bobcat Key",
 "Gulf Coast Box Turtle":"Bobcat Key",
 "Albino American Alligator":"Hamlet area",
 "Mosaic Mottled Duck":"Grassrivers wetland flocks",
 "Unique Panther":"Belpoint Island, west of Capri",
 "Unique Coyote":"Farmland north of Belville",
 "Unique White Fox":"Hills near Emerald Springs",
}

ACTIVITIES = (
 ("parachuting", "Base jumping and parachuting", "Air", "Look for marked BASE jump start points; comparable-looking heights are not necessarily scored activities."),
 ("basketball", "Basketball", "Sports", "Use a basketball court marker for the minigame. A map pin identifies a hoop, not necessarily a unique requirements counter."),
 ("boxing-fighting", "Boxing and fighting", "Sports", "Boxing is an optional combat activity. Do not count unrelated street fights as organized boxing events."),
 ("fishing", "Fishing", "Water", "Use the Fishing tab to check catches by species. Fishing and studying aquatic animals are different actions."),
 ("gym-working-out", "Gym and working out", "Sports", "Gyms offer individual exercises. A workout is not the same counter as a sports match or a race."),
 ("hunting", "Hunting", "Wildlife", "Study animals separately from hunting. Bret Vogel’s deck requests are a documented route through the hunting objectives."),
 ("kayaking", "Kayaking", "Water", "A paddle activity for navigating rivers or wetlands. It is separate from the motorized sea-race activity."),
 ("mini-golf", "Mini golf", "Sports", "Play at two of the three mini-golf locations for the 100% checklist. Full-size golf courses are not this checklist line."),
 ("off-road-races", "Off-road races", "Racing", "Treat the Mud Club and other off-road races as distinct events; the race map includes several separate series."),
 ("pool", "Pool", "Sports", "Defeat five of the seven opponents for the 100% checklist. Public pool table pins are not the same as named opponents."),
 ("scuba-diving", "Scuba diving", "Water", "Kenton’s dive sites are a separate set from general underwater discoveries. Check the right map category before tracking them."),
 ("sea-races", "Sea races", "Racing", "Look for timed water racing separately from casual boating and kayaking. Course-specific vehicle or entry conditions can vary."),
 ("shooting-range", "Shooting range", "Sports", "Track range results under Progress > Activities. A shooting range venue is not the same as an individual medal challenge."),
 ("street-races", "Street races", "Racing", "Hit ’N Run VC has nine races. The chain opens in Chapter 3 after Dealer’s Choice; other racing series have separate entry points."),
 ("wrestling", "Wrestling", "Sports", "Wrestling sits in the activity directory. Its events and themed collectible cards are separate things to track."),
)

def enrich_wildlife_activities(entries, record, slugify):
    lookup = {row["slug"]: row for row in entries}
    i = max(row.get("order", 0) for row in entries)+1

    def revise(slug, title, summary, facts, sources, group=None):
        row = lookup[slug]
        row.update(title=title, summary=summary, checked_at=DATE,
                   facts=[*row["facts"], *facts], sources=list(dict.fromkeys([*row["sources"], *sources])))
        if group:
            row.update(sub_group=group, subtitle=group)
        return row

    def add(category, slug, path, title, summary, group, facts, sources, spoiler=False):
        nonlocal i
        assert slug not in lookup, slug
        row = record(category, slug, title, summary, "wild" if category=="wildlife" else "boat", group,
                     "community", path=path, facts=facts, sources=list(sources), spoiler=spoiler,
                     checked_at=DATE, published=True, order=i)
        entries.append(row)
        lookup[slug] = row
        i += 1
        return row

    for deck_no, (species, note) in enumerate(DECKS, 1):
        numbered_title=f"Bret’s Target Deck {deck_no:02d}"
        path=f"/wildlife/bret-target-deck-{deck_no}"
        unlock = "Available to Jason after Veteran Hunted (Chapter 2)." if deck_no == 1 else f"Complete Target Deck {deck_no-1} first."
        add("wildlife",f"bret-target-deck-{deck_no}",path,numbered_title,note,"Target decks",
            [["Required game animals", "; ".join(species)], ["How to unlock", unlock], ["Protagonist","Jason"],
             ["Completion", "Part of the 15-deck 100% checklist requirement"]], [DECK,TOWN+"/target-decks",COMPLETION],
            spoiler=deck_no >= 13)
        for name in species:
            slug=CANON.get(name,slugify(name))
            group="Legendary" if name.startswith("Unique ") else "Hunting"
            facts=[["Bret’s target deck",str(deck_no)], ["Game variant", "Unique request" if group=="Legendary" else "Rare variant" if name in RARITY else "Standard target"]]
            if name in AREAS:
                facts.append(["Reported search area",AREAS[name]])
            note = f"A verified in-game target for Bret’s deck {deck_no}. Search areas are leads, not guaranteed spawns."
            if slug in lookup and lookup[slug]["category"]=="wildlife":
                revise(slug,name,note,facts,[DECK,HUNT,TOWN+"/target-decks"],group)
            else:
                slug = "wildlife-"+slug if slug in lookup else slug
                add("wildlife",slug,"/wildlife/"+slug,name,note,group,facts,
                    [DECK,HUNT,TOWN+"/target-decks"],spoiler=deck_no >= 13)

    revise("target-deck-status","Bret’s Target Decks","All 15 deck dossiers are organized below. Meet Bret as Jason in Chapter 2; the requests open sequentially.",
           [["Game checklist","15 Target Decks"],["Different wildlife goal","Study 100 animals separately"],["Available to","Jason"]],[DECK,COMPLETION,TOWN+"/target-decks"])
    add("wildlife","snapmatic-leaf-links-reptile","/wildlife/snapmatic-leaf-links-reptile",
        "Leaf Links Snapmatic reptile",
        "A named in-game request near a water hazard. Sources disagree on the name; no exact marker or study slot has been inferred.",
        "Legendary", [["Request", "Standalone Snapmatic lead"]],
        [SNAPMATIC,SNAPMATIC_VGC], spoiler=True)
    revise("legendary-source-status","Unique Snapmatic wildlife",
           "Nine documented in-game clues, with three overlapping the numbered target decks.",
           [["Documented clues", "Nine; three are also the final numbered decks."],
            ["Tracking", "The 15-deck goal and animal studies use separate in-game counters."]],
           [DECK,SNAPMATIC,SNAPMATIC_VGC,FAIR_GAME,TOWN+"/target-decks"])
    revise("activity-directory","Explore the activities of Leonida",
           "Browse game activities by type. The number of visible map markers is not always the same as the number of unique events or the quota for 100% completion.",
           [["Directory","15 individual activity guides"],["Tracking","Check the game’s Progress menu for completion credit"]],[ACT,COMPLETION])
    revise("bret-vogel","Bret Vogel",lookup["bret-vogel"]["summary"],
           [["Wildlife request chain","15 consecutive Target Decks for Jason after Veteran Hunted"]],[DECK,TOWN+"/target-decks"])

    other = {
        "mini-golf":[PP+"all-golf-course-locations/",COMPLETION],
        "pool":[COMPLETION,GTA+"/gta-6/map/?feature=pool"],
        "street-races":[GTA+"/gta-6/articles/how-to-participate-in-street-races-in-gta-6",GTA+"/gta-6/map/?feature=race"],
        "off-road-races":[GTA+"/side-missions/gta-6/off-road-races",GTA+"/gta-6/map/?feature=race"],
        "hunting":[WILD,DECK],
        "fishing":[GTA+"/side-missions/gta-6/fishing",WILD],
        "kayaking":[GTA+"/side-missions/gta-6/kayaking"],
        "scuba-diving":[GTA+"/gta-6/map/"],
        "shooting-range":[COMPLETION],
    }
    for slug,title,group,summary in ACTIVITIES:
        key="activity-"+slug
        add("activities",key,"/activities/"+slug,title,summary,group,
            [["Activity type",group],["Mode","Story Mode"]],[ACT,*other.get(slug,[])])
    return entries
