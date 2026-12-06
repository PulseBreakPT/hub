"""GTA VI Story Mode activity catalogue and distinct in-game gold objectives."""
from mission_guides import add_evidence

SOURCE = "https://www.powerpyx.com/gta-6-all-shooting-range-gold-medal-challenges/"
PROGRESS = "https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"
ACTIVITY = "activity-shooting-range"
VENUES = (
    ("Griffin Shooting Range", "shooting-range-north-balsero-vbc5cb6a", "Vice-Dale County", (
        ("3-point", "3-Point Range", "Advanced", None),
        ("hook", "Hook Range", "Advanced", "shooting-range-north-balsero-oshootingrange012"),
        ("loop", "Loop Range", "Advanced", "shooting-range-north-balsero-oshootingrange011"),
        ("maze", "Maze Range", "Master", "shooting-range-north-balsero-oshootingrange010"),
        ("compound", "Compound Range", "Master", "shooting-range-north-balsero-oshootingrange009"),
        ("villa", "Villa Range", "Master", "shooting-range-north-balsero-oshootingrange008"),
    )),
    ("Rodgers Ranch & Shooting Range", "shooting-range-north-gellhorn-hills-v138cc0b", "Kelly County", (
        ("market", "Market Range", None, None),
        ("zombie", "Zombie Range", None, None),
        ("hunting", "Hunting Range", None, None),
        ("saloon", "Saloon Range", None, "shooting-range-north-gellhorn-hills-oshootingrange007"),
        ("cops-and-robbers", "Cops & Robbers Range", None, None),
        ("alien", "Alien Range", None, None),
    )),
)

def enrich_range_medals(entries):
    public = {e["slug"]:e for e in entries if e.get("published") and not e.get("spoiler") and not e.get("retired")}
    totals, sections, seen = [], [], set()
    for title, locator, county, courses in VENUES:
        venue = public[locator]
        assert venue["category"] == "locations" and venue["source_county"] == county
        assert venue["title"] == "Shooting range · " + title and venue.get("source_map")
        rows = []
        for course_id, label, final, marker in courses:
            assert course_id not in seen
            seen.add(course_id)
            difficulties = ["Beginner","Intermediate",final] if final else ["Beginner","Intermediate","Advanced","Master"]
            rows.append(dict(id=course_id,title=label,difficulties=difficulties,slug=marker))
            if marker:
                row = public[marker]
                assert row["source_county"] == county and row["source_map"]["url"].endswith("/"+row["source_id"])
                assert row["title"].endswith(label)
                row["range_crosslink"] = True
                add_evidence(row,facts=[
                    ("In-game venue",title), ("Gold variations",", ".join(difficulties)),
                    ("Counter scope","This is a course marker at the venue, not a separate shooting range."),
                ],sources=[SOURCE,PROGRESS])
        goals = sum(len(row["difficulties"]) for row in rows)
        totals.append(goals)
        sections.append(dict(title=title,slug=locator,county=county,golds=goals,courses=rows))
        venue["range_crosslink"] = True
        add_evidence(venue,facts=[
            ("In-game events",f"{len(rows)} named courses, {goals} gold medals."),
            ("In-game access","The guide reports a GTA$5 waiver at the venue counter."),
            ("Where to track","Progress → Activities → Shooting Ranges, in GTA VI Story Mode."),
        ],sources=[SOURCE,PROGRESS])
    assert totals == [18,24] and len(seen)==12
    main = public[ACTIVITY]
    main["range_medals"] = sections
    main["summary"] = "Find both GTA VI venues and track 42 gold medals across 12 named courses: 18 at Griffin and 24 at Rodgers Ranch."
    add_evidence(main,facts=[
        ("Gold totals","42 gold medals: Griffin 18 and Rodgers Ranch 24."),
        ("Named courses","12 challenges at two venues, not 12 separate locations."),
        ("In-game access","The guide reports a GTA$5 waiver at each venue."),
        ("Where to track","Check Progress → Activities → Shooting Ranges in GTA VI Story Mode."),
        ("Game completion","All 42 gold medals count towards 100% and The Shootist."),
        ("Map precision","Six courses have exact separate Hub markers. For the other six, use the parent venue; there is no guessed course pin."),
    ],sources=[SOURCE,PROGRESS])
    for slug, detail in {
        "trofeu-the-shootist":"Earn all 42 in-game gold medals: 18 at Griffin and 24 at Rodgers Ranch. Bronze and silver do not count.",
        "completion-goal-range-golds":"The two venues have 12 courses in total, with 42 individual gold results across difficulties.",
        "marksman":"The separate Marksman challenge is not the personal checklist of all 42 gold medals.",
        "pro-marksman":"This separate challenge has its own game conditions. The 42-medal checklist tracks gold variations across both venues.",
    }.items():
        row=public[slug]
        row["range_crosslink"]=True
        add_evidence(row,facts=[("Range directory",detail)],sources=[SOURCE,PROGRESS])
    return entries
