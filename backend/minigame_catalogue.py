"""Cross-links and separate in-game objectives for basketball, pool, golf and games."""
from collections import Counter
from mission_guides import add_evidence

PROGRESS = "https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"
HOOPS = "https://www.powerpyx.com/gta-6-all-basketball-hoop-locations/"
POOL = "https://www.powerpyx.com/gta-6-all-pool-opponent-locations/"
GOLF = "https://www.powerpyx.com/gta-6-all-golf-course-locations/"
GOLF_HELP = "https://allthings.how/gta-6-golf-course-locations-mini-golf/"
GOLF_KIOSK = "https://allthings.how/gta-6-mini-golf-how-to-play/"
GOLF_PLAY = "https://raiddex.com/en/gta-6/guides/golf-courses"
LEAF_CLUB = "leaf-links-golf-club"
SHORELINE_GOLF = "golf-course-shoreline-ogolf002"
GAMES = "https://www.powerpyx.com/gta-6-all-video-game-locations/"
SPORT = "https://www.powerpyx.com/gta-6-all-challenges-guide/"
ROAD = "minigames-roadmap"
FIDDLE = "trofeu-stick-fiddler"
LONG = "trofeu-a-long-road"

OPPONENTS = {
    "pool-table-key-lento-opool015": ("The Rusty Anchor", "The opponent can be absent; check on a later visit if the table is unattended."),
    "pool-table-hamlet-opool014": ("Skeeter’s", "Use the table on the south side of the bar."),
    "pool-table-tisha-wocka-opool008": ("Zotico’s", "The play guide lists the table on the east side of Zotico’s. It gives a different neighborhood from the map importer; keep the two labels separate."),
    "pool-table-east-ambrosia-opool004": ("The Thirsty Wolf", "Look for the table on the north side. The two sources use different neighborhood names, so keep the map marker’s label."),
    "pool-table-millport-opool002": ("Jacob’s Tavern", "Look along the north side of the tavern."),
    "pool-table-port-gellhorn-opool005": ("Delights Cabaret", "The table is inside. If the premises are closed, try later when the venue reopens."),
    "pool-table-buckskin-swamp-opool006": ("Kowaachobee Cafe & Bar", "Look on the west side of the café."),
}
# These are separate, named venue and table pins. Match by venue label and
# proximity in the same source coordinate space, not by a guessed neighborhood.
POOL_VENUES = {
    "pool-table-key-lento-opool015": "restaurant-key-lento-ofoodanddrink002",
    "pool-table-hamlet-opool014": "bar-hamlet-obar012",
    "pool-table-tisha-wocka-opool008": "bar-tisha-wocka-obar021",
    "pool-table-east-ambrosia-opool004": "bar-east-ambrosia-obar110",
    "pool-table-millport-opool002": "jacob-s-tavern-bar",
    "pool-table-port-gellhorn-opool005": "delights",
    "pool-table-buckskin-swamp-opool006": "cafe-buckskin-swamp-ocafetakeout014",
}
BARGAIN_WORLD = "clothing-gellhorn-oclothing070"
ARCADE_NEAR_BARGAIN_WORLD = "arcade-gellhorn-oarcade009"

MINI = {
    "mini-golf-buckskin-ominigolf003": "King Gator Adventure Golf",
    "mini-golf-waning-sands-ominigolf002": "Frontier Adventure Golf",
    "mini-golf-frogswater-ominigolf001": "Dino Golf Challenge",
}
COURSES = {
    "golf-course-leaf-links-ogolf001": "Leaf Links Golf Challenge",
    "golf-course-mount-hailes-country-club-ogolf003": "Mount Hailes Golf Challenge",
}
KING = "mini-golf-buckskin-ominigolf003"
FRONTIER = "mini-golf-waning-sands-ominigolf002"
DINO = "mini-golf-frogswater-ominigolf001"
LEAF_COURSE = "golf-course-leaf-links-ogolf001"
MOUNT_COURSE = "golf-course-mount-hailes-country-club-ogolf003"
GOLF_CHALLENGES = ("golf-rookie", "golf-pro", "double-hole-in-one")
GAME_DATA = {
    "tenebrae-lux": ("Tenebrae Lux", "Home console", "Choose it on the JoySystem; story progress can temporarily affect console access."),
    "street-trash-iii": ("Street Trash III", "Home console or a reported arcade cabinet", "The JoySystem version is documented. Cabinet markers call it Street Trash 3: Dezombifier; these are not additional game titles."),
    "time-jackers-rewind": ("Time Jackers Rewind", "Home console", "Select it from the in-game JoySystem at home."),
    "bang-for-your-buck": ("Bang For Your Buck", "Arcade cabinet", "Use a cabinet in Leonida, not the home console. The Hub links existing cabinet markers."),
}
HOOP_COUNTS = {"Mariana County":18,"Vice-Dale County":49,"Leonard County":14,"Kelly County":14,"Lummox County":5}


def enrich_minigames(entries, record, slugify):
    by_id = {e["slug"]:e for e in entries if e.get("published")}
    ids = {e["slug"] for e in entries}
    paths = {e["path"] for e in entries}

    def update(e, facts, sources, refs, **kw):
        e.update(minigame_links=True,minigame_references=list(dict.fromkeys(refs)),**kw)
        add_evidence(e,facts=facts,sources=sources)

    def create(category, slug, path, title, summary, group, refs, facts, sources, **kw):
        assert slug not in ids and path not in paths,(slug,path)
        e = record(category,slug,title,summary,"guide",group,"community",path=path,published=True,
                   spoiler=False,order=920,**kw)
        update(e,facts,sources,refs)
        entries.append(e)
        ids.add(slug)
        paths.add(path)
        by_id[slug] = e

    create("guias",ROAD,"/guides/minigames-roadmap","GTA VI minigames roadmap",
           "Plan basketball, pool, mini golf and the four playable video games without mixing up their completion rules.",
           "Progress guides",("activity-basketball","activity-pool","activity-mini-golf",FIDDLE,LONG),
           [("Basketball","Score at any 90 of 100 distinct hoops for 100%; Basketball Pro asks for all 100."),
            ("Pool","Beat any five of the seven opposing players, not five generic tables."),
            ("Mini golf","Play any two of three mini-golf courses; full-size courses do not count."),
            ("Video games","Start each of the four titles for 100%. Clear all levels of one title for Stick Fiddler.")],
           [PROGRESS,HOOPS,POOL,GOLF,GAMES],
           items=["Verify the result under Progress → Activities before marking it here.",
                  "Follow the cabinet link if you still need Bang For Your Buck; it is not on the home console."])
    for game_slug,(title,platform,note) in GAME_DATA.items():
        cabinet_title = {"street-trash-iii":"Street Trash 3: Dezombifier","bang-for-your-buck":title}.get(game_slug)
        pins = [e["slug"] for e in by_id.values() if cabinet_title and e["category"]=="locations" and
                e["title"].startswith(f"Arcade · {cabinet_title}, by ")]
        create("activities",f"video-game-{game_slug}",f"/activities/video-game-{game_slug}",title,note,
               "Video games",(ROAD,FIDDLE,*pins),
               [("Play on",platform),("100%","Start this title once; you do not have to finish it."),
                ("Stick Fiddler","Clear every level in one qualifying title; starting each game does not earn this trophy.")],
               [GAMES,PROGRESS],minigame_kind="Video games")

    hoops, counts = Counter(), Counter()
    coordinates = set()
    for e in tuple(by_id.values()):
        slug, label = e["slug"], e["title"]
        if e.get("sub_group")=="Basketball hoop":
            marker = e["source_map"]
            coordinates.add((marker["x"],marker["y"]))
            county = e["source_county"]
            hoops[county] += 1
            update(e,[("To register","Score one basket at this hoop; discovering the marker alone is not completion."),
                      ("Progress","Check Progress → Activities → Sports → Basketball. Use the county breakdown to track gaps."),
                      ("Map reference","The number in this Hub title belongs to the original map. The secondary guide is linked by county, not by hoop number.")],
                   [f"{HOOPS}#{slugify(county)}",PROGRESS],
                   [ROAD,"activity-basketball","basketball-pro"],minigame_kind="Basketball hoops")
        elif e["category"]=="locations" and e.get("source_map") and label.startswith("Pool table · "):
            if slug in OPPONENTS:
                name,tip = OPPONENTS[slug]
                counts["Pool opponents"] += 1
                update(e,[("Opponent venue",name),("Play tip",tip),
                          ("100%","Defeat the opposing player here. A match against a different opponent is recorded separately.")],
                       [POOL,PROGRESS],[ROAD,"activity-pool","pool-streak"],minigame_kind="Pool opponents")
            else:
                counts["Practice pool"] += 1
                update(e,[("Marker scope","Pool table. No opponent is established for this marker in the seven-venue gameplay guide.")],
                       [POOL],[ROAD,"activity-pool"],minigame_kind="Practice pool")
        elif slug in MINI:
            counts["Mini golf"] += 1
            refs = [ROAD,"activity-mini-golf"]
            if slug != "mini-golf-frogswater-ominigolf001":
                refs.extend(["golf-rookie","golf-pro","double-hole-in-one"])
            evidence = [("In-game course",MINI[slug]),("100%","Play a round at any two of the three named mini-golf courses.")]
            if slug==KING:
                evidence.append(("Map distinction","The Buckskin mini-golf marker is the course entry. A same-name Shoreline pin has conflicting geography and is not counted twice."))
            update(e,evidence,[GOLF,PROGRESS],refs,minigame_kind="Mini golf")
        elif slug in COURSES:
            counts["Full golf"] += 1
            update(e,[("In-game course",COURSES[slug]),("100%","A full-size course, separate from the two required mini-golf rounds.")],
                   [GOLF,PROGRESS],[ROAD,"activity-mini-golf"],minigame_kind="Full golf")
        elif slug=="golf-course-shoreline-ogolf002":
            counts["Other golf marker"] += 1
            update(e,[("Marker scope","Same-name map marker with conflicting geography. Not a second King Gator course in the checklist.")],
                   [GOLF],[ROAD,KING],minigame_kind="Other golf marker")
        elif e["category"]=="locations" and e.get("source_map") and label.startswith("Arcade · "):
            name = label.removeprefix("Arcade · ").split(", by ",1)[0]
            key = {"Bang For Your Buck":"bang-for-your-buck","Street Trash 3: Dezombifier":"street-trash-iii"}[name]
            counts["Arcade cabinets"] += 1
            update(e,[("Catalogue title",GAME_DATA[key][0]),
                      ("Marker scope","This is a way to launch the same title, not a separate game in the completion tracker.")],
                   [GAMES],[f"video-game-{key}",ROAD],minigame_kind="Arcade cabinets")
    assert hoops == HOOP_COUNTS and len(coordinates)==100, (hoops,len(coordinates))
    assert counts == {"Pool opponents":7,"Practice pool":10,"Mini golf":3,"Full golf":2,"Other golf marker":1,"Arcade cabinets":31}, counts

    related = [
        ("activity-directory",[("Minigames","The minigame checklist separates scoring a basket, defeating a pool player, playing a round and launching a video game.")],[PROGRESS],[]),
        ("activity-basketball",[("Game goal","Any 90 different hoops scored for 100%; all 100 are needed for Basketball Pro.")],[HOOPS,PROGRESS],["basketball-pro"]),
        ("activity-pool",[("Game goal","Defeat any five different opponents. Only seven of the 17 pool tables have documented opponents.")],[POOL,PROGRESS],["pool-streak"]),
        ("activity-mini-golf",[("Game goal","Play at two of the three mini-golf venues. Do not count the two full-size courses.")],[GOLF,PROGRESS],list(MINI)),
        (FIDDLE,[("Trophy","Clear every level of at least one of the four video games, not just start all of them.")],[GAMES],["video-game-bang-for-your-buck"]),
        (LONG,[("Minigame goals","Score at 90 hoops, beat 5 pool opponents, play at 2 mini-golf venues, and launch all 4 games.")],[PROGRESS],[]),
        ("basketball-rookie",[("Planning tip","The Hub’s county filter can help group bouts at different hoops in one in-game day.")],[SPORT,HOOPS],["activity-basketball"]),
        ("basketball-tour",[("Planning tip","Use each of the five county filters at least once. Five scored hoops in one county is not the Tour.")],[SPORT,HOOPS],["activity-basketball"]),
        ("basketball-pro",[("Compared with 100%","This challenge needs all 100 hoops; the main completion meter uses any 90.")],[SPORT,PROGRESS],["activity-basketball"]),
        ("pool-streak",[("Planning tip","Win in three venues in one in-game day. PowerPyx reports that wins against your companion can qualify for the streak, but they are not extra named opponents for the separate 100% activity.")],[SPORT,POOL],["activity-pool"]),
    ]
    for slug,facts,sources,refs in related:
        update(by_id[slug],facts,sources,[ROAD,*refs])
    assert all(k in by_id for e in entries for k in e.get("minigame_references", ()))
    return entries


def link_documented_minigame_venues(entries):
    """Match existing destination records without changing pins or progress IDs."""
    by_slug = {e["slug"]: e for e in entries if e.get("published")}

    def supplement(slug, fact, links=(), *, source=None):
        row = by_slug[slug]
        row["minigame_references"] = list(dict.fromkeys([*links, *row.get("minigame_references", ())]))
        add_evidence(row, facts=[fact], sources=[source] if source else [])
        row["checked_at"] = "2026-12-07"
        assert set(row["minigame_references"]) <= by_slug.keys(), slug

    for table, venue in POOL_VENUES.items():
        p, q = (by_slug[k]["source_map"] for k in (table, venue))
        assert p["coordinate_system"] == q["coordinate_system"], (table, venue)
        assert sum((float(p[k]) - float(q[k])) ** 2 for k in ("x", "y")) < 40**2, (table, venue)
        name, _ = OPPONENTS[table]
        supplement(table, ("Venue entry", f"Open {name} via the venue link for the building's map pin. Track the win here, on the opponent entry."), (venue,))
        supplement(venue, ("Pool opponent", f"To count a win at {name}, open the linked opponent entry. The building pin and the match are tracked separately."), (table,), source=POOL)
    supplement("activity-pool", ("Choose a venue", "Open a table from the seven opponent markers below. The separate venue entry identifies the building; practice tables do not count."), tuple(POOL_VENUES), source=POOL)
    by_slug["activity-pool"]["items"] = [
        "Pick one of the seven opponent tables below, then check for the opponent at the table before starting.",
        "Win against five different opponents. To check how many wins counted, open Progress → Activities → Sports → Pool in the game.",
    ]

    supplement(KING, ("Kiosk pricing", "The captured in-game menu shows $10 for either nine or $15 for all 18; the fee comes from the in-game bank account."), source=GOLF_KIOSK)
    supplement(KING, ("18-hole par", "42 strokes. Golf Rookie requires 39 or fewer within the time limit."), source=GOLF_HELP)
    supplement(FRONTIER, ("18-hole par", "43 strokes. Golf Rookie requires 40 or fewer within the time limit."), source=GOLF_HELP)
    supplement(DINO, ("Course format", "The captured map card counts 18 holes that can be cleared in any order. The Help page identifies Dino Golf as free."), source=GOLF_HELP)
    supplement(LEAF_COURSE, ("Course format", "The in-game Help capture lists nine holes in Vice Beach, playable in any order."), (LEAF_CLUB,), source=GOLF_HELP)
    supplement(MOUNT_COURSE, ("Course format", "The in-game Help capture lists eighteen holes in Leonard County, playable in any order."), (FRONTIER,), source=GOLF_HELP)
    supplement(LEAF_CLUB, ("Separate course record", "This is the club location, not a second venue or the pin for each of the nine holes."), (LEAF_COURSE,), source=GOLF_HELP)
    supplement(SHORELINE_GOLF, ("Location evidence", "The in-game Help capture places King Gator in Kelly County, and the entrance guide identifies it by the Buckskin highway and casino. The Shoreline-area pin is retained as a separate source reference, not a confirmed course."), (KING,), source=GOLF_KIOSK)
    supplement("activity-mini-golf", ("Separate scorecards", "The three Sports challenges name King Gator and Frontier. Dino Golf can count toward the two mini-golf venues for 100%, while Leaf Links and Mount Hailes use separate full golf scorecards."), (*MINI,*COURSES,*GOLF_CHALLENGES), source=GOLF_HELP)
    for slug in GOLF_CHALLENGES:
        add_evidence(by_slug[slug], sources=[GOLF_HELP])
    add_evidence(by_slug["golf-rookie"], facts=[("Timing evidence", "The in-game challenge capture says under 30 minutes. Use the game timer; an inconsistent line in one walkthrough says three.")])
    for slug in (LEAF_COURSE,MOUNT_COURSE):
        add_evidence(by_slug[slug], sources=[GOLF_PLAY])

    for slug, note in (
        ("video-game-tenebrae-lux", "You can launch it during Chapter 1, including during Feng Shui. If the home console is unavailable in Chapter 2, try again from Chapter 3."),
        ("video-game-street-trash-iii", "The home version appears during Feng Shui in Chapter 1. Come back from Chapter 3 if the home console is unavailable during Chapter 2."),
        ("video-game-time-jackers-rewind", "You can play at home in Chapter 1 or from Chapter 3 onwards. If you're working through the Chapter 1 home games, select this one explicitly."),
    ):
        supplement(slug, ("Story access", note), source=GAMES)
    supplement("video-game-bang-for-your-buck",
               ("Port Gellhorn example", "The gameplay guide uses Bargain World as a landmark. The Hub's nearby cabinet pin uses Eager Beaver Gas as its landmark; the shop and cabinet have separate pins."),
               (ARCADE_NEAR_BARGAIN_WORLD, BARGAIN_WORLD), source=GAMES)
    supplement(BARGAIN_WORLD,
               ("Nearby arcade game", "The gameplay guide points to this shop when looking for Bang For Your Buck. Open the separate cabinet marker for the map pin; playing does not require entering the clothing shop."),
               (ARCADE_NEAR_BARGAIN_WORLD, "video-game-bang-for-your-buck"), source=GAMES)
    supplement(ARCADE_NEAR_BARGAIN_WORLD,
               ("Nearby landmark", "This arcade marker uses Eager Beaver Gas for orientation. The nearby Bargain World shop is a separate map entry reported in the gameplay guide."),
               (BARGAIN_WORLD, "video-game-bang-for-your-buck"), source=GAMES)
    return entries
