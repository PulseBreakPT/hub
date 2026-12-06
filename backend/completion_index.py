"""Source-backed milestones for GTA VI Story Mode, distinct from Hub coverage."""
from collections import Counter
from mission_guides import add_evidence

SOURCE = "https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"
PUSH = "https://www.pushsquare.com/guides/gta-6-100percent-completion-checklist"
PANEL = "/progress/100-percent"
STORY = "Story & tasks"
EXPLORE = "Exploration & activities"
DISCOVER = "Discovery"
# ID, section, label, target, total (if known), mode, relevant Hub page, original scope.
GOALS = (
 ("story", STORY, "Finish the story", 1, 1, "manual", "/missions", "Finish the Story Mode credits. Checking chapter fichas locally does not prove that the game has registered the ending."),
 ("optional", STORY, "Optional tasks", 100, None, "manual", "/side-missions", "Use the game’s Optional Tasks figure. The Hub’s side-mission list also includes records that do not necessarily represent one counted optional task."),
 ("gangs", STORY, "Standard gang operations", 39, 39, "linked", "/gangs", "Only the 39 standard sites count. Discovery, partner clears and the Ultimate Edition extra are separate."),
 ("banks", STORY, "Bank jobs fully completed", 22, 22, "manual", "/robberies", "Use completed Bank Jobs in Story Mode. A site marked discovered is not a full clear; the eight vaults have a separate requirement."),
 ("payday", STORY, "Payday Loan jobs fully completed", 7, 7, "manual", "/robberies", "Count completed game sites, not locations found or partial objectives."),
 ("smash", STORY, "Smash ’n’ Grabs", 34, 35, "manual", "/robberies", "Any 34 completed pawn shop or jewellery shop sites qualify. Use the completed status in the game’s Robberies tab."),
 ("stick-ups", STORY, "Stick Ups", 50, 91, "manual", "/robberies", "Fifty different eligible game locations, not repeated completions of one location."),
 ("narcotics", STORY, "Narcotics fenced in game", 100000, None, "manual", "/robberies", "Record the in-game dollar total, not the number of items picked up. The overview lists $100,000; one side note in that walkthrough gives $200,000, so confirm your game’s checklist if they differ."),
 ("jewellery", STORY, "Jewellery fenced in game", 100000, None, "manual", "/robberies", "The amount is in GTA VI dollars. Jewellery and marked bills use separate game totals."),
 ("marked-bills", STORY, "Marked bills fenced in game", 250000, None, "manual", "/robberies", "Record the amount shown in the Story Mode checklist, not your balance or sums from other fencing categories."),
 ("vaults", STORY, "Bank vault objectives", 8, 8, "manual", "/robberies", "Check the separate vault line in the game. Visiting a bank or finishing a smaller objective does not add a vault."),
 ("vehicle-fencing", STORY, "Vehicles fenced in game", 200000, None, "manual", "/vehicles", "Use the in-game value of qualifying vehicle deliveries. Owning a car or scanning its model is unrelated."),
 ("kenton", EXPLORE, "Kenton treasure sets", 5, 7, "linked", "/collectibles/diving?group=Kenton%20sets", "Only cleared sets count; individual pieces, map visits and the tutorial wreck do not add another set."),
 ("card-sets", EXPLORE, "Complete card sets", 15, 18, "linked", "/collectibles/cards/sets", "Complete 15 distinct sets. Individual cards do not count as sets; uncross-checked sets can be confirmed on the set page."),
 ("waink", EXPLORE, "WAiNK exploration scans", 100, 108, "linked", "/collectibles/waink", "The Hub tracks eligible locations. Style magazines, playlist posters, street art and vehicle scans use other checklists."),
 ("underwater", EXPLORE, "Underwater discoveries", 33, 33, "linked", "/collectibles/diving?group=Underwater%20discoveries", "Count the 33 named discoveries, not generic dive markers or pieces from Kenton’s treasure sets."),
 ("reading", EXPLORE, "Reading titles and book swaps", 30, 34, "linked", "/collectibles/reading", "Twenty-seven unique titles and seven separate swap entries give 34 choices. Repeated copies and styling magazines do not add a title."),
 ("meditation", EXPLORE, "Meditation sessions", 15, 18, "linked", "/collectibles/meditation", "The goal counts sessions, not locations. The same location can have separate Jason and Lucia sessions."),
 ("flamingos", EXPLORE, "Flamingo figurines", 100, 125, "linked", "/collectibles/flamingos", "Distinct Story Mode figurines only. Cards, decorative birds and unconfirmed marker aliases do not count."),
 ("playlists", EXPLORE, "Unique Playlists", 2, 2, "linked", "/collectibles/playlists", "Complete both playlist unlocks by scanning five confirmed posters: four for the mixtape and one for the Vault station."),
 ("styles", EXPLORE, "Discovered Styles", 70, 79, "linked", "/collectibles/discovered-styles", "Combine any qualifying styles, tattoos and watches. The Hub matches 74; unmatched legacy map pins are excluded."),
 ("races", EXPLORE, "Unique race wins", 30, 40, "linked", "/activities/racing?group=Unique%20races", "Win 30 distinct races. Do not mix in Top Fun drone times or Race Challenge medals."),
 ("race-golds", EXPLORE, "Race Challenge golds", 10, 13, "linked", "/activities/racing?group=Gold%20challenges", "Mark a challenge only after getting gold, not just for finishing or earning a lower medal."),
 ("range-golds", EXPLORE, "Shooting range gold medals", 42, 42, "manual", "/activities/shooting-range", "Use the gold-medal total reported in the game’s activity objectives, not the all-medal total or number of ranges visited."),
 ("video-games", EXPLORE, "Video games played", 4, 4, "linked", "/activities/minigames?group=Video%20games", "Play each of four distinct in-game titles. The separate arcade trophy is not the same requirement."),
 ("pool", EXPLORE, "Pool opponents defeated", 5, 7, "linked", "/activities/minigames?group=Pool%20opponents", "Defeat five distinct opponents. Visiting or practicing at a pool table does not add an opponent."),
 ("mini-golf", EXPLORE, "Mini-golf courses played", 2, 3, "linked", "/activities/minigames?group=Mini%20golf", "Play at two distinct mini-golf courses. Full-size golf courses do not count."),
 ("hoops", EXPLORE, "Basketball hoops", 90, 100, "linked", "/activities/minigames?group=Basketball%20hoops", "Score at 90 different hoops; repeat baskets at the same hoop do not add locations."),
 ("drones", EXPLORE, "Drone time trials", 42, 42, "linked", "/activities/racing?group=Drone%20time%20trials", "Complete all 42 trials across 14 venues. The separate venue milestone does not replace these trial clears."),
 ("stunts", EXPLORE, "Stunts", 300, 397, "linked", "/collectibles/stunts", "Combine ramp, bridge, knife-flight and BASE entries. Equipment and the 250-stunt trophy are separate."),
 ("challenges", EXPLORE, "Challenges", 70, 80, "linked", "/challenges", "Any 70 of the 80 game entries. The 50-challenge trophy and completing all 80 are separate milestones."),
 ("decks", EXPLORE, "Bret’s target decks", 15, 15, "linked", "/wildlife/target-decks", "Mark a completed deck, not each animal seen. The final decks stay hidden in the detailed catalogue until spoilers are revealed."),
 ("vehicles", DISCOVER, "Base vehicle scans", 200, 277, "linked", "/vehicles/scans", "Distinct base models count, including qualifying aircraft and boats. Standouts, collections and favourites are separate."),
 ("weapons", DISCOVER, "Standard-Issue weapons discovered", 50, 66, "hybrid", "/weapons/standard-issue", "Counts exact Standard Issue marks, not themed Variants. If you already entered a game total, the panel uses the larger value and never adds the two."),
 ("animals", DISCOVER, "Animal studies", 100, 255, "linked", "/wildlife/study", "Count successful studies, not fish catches, animal deliveries or hunting results. Breeds can have separate entries."),
)
# Preserve established URLs for guides, related activities, and the original trophy.
REFERENCES = {
 "requisitos-100":tuple(g[0] for g in GOALS), "trofeu-a-long-road":tuple(g[0] for g in GOALS),
 "missable-missions":("story","optional"), "operacoes-de-gangues":("gangs",),
 "inventario-de-armas":("weapons",), "weapons-and-loadout":("weapons",),
 "diving-roadmap":("underwater","kenton"), "card-collection-roadmap":("card-sets",),
 "waink-scan-roadmap":("waink",), "reading-checklist-roadmap":("reading",),
 "meditation-roadmap":("meditation",), "flamingo-collection-roadmap":("flamingos",),
 "unique-playlists-roadmap":("playlists",), "discovered-styles-roadmap":("styles",),
 "racing-roadmap":("races","race-golds","drones"), "minigames-roadmap":("video-games","pool","mini-golf","hoops"),
 "activity-shooting-range":("range-golds",), "activity-basketball":("hoops",),
 "activity-pool":("pool",), "activity-mini-golf":("mini-golf",),
 "stunt-roadmap":("stunts",), "challenge-roadmap":("challenges",),
 "vehicle-scan-roadmap":("vehicles",), "animal-study-roadmap":("animals",),
 "activity-hunting":("decks",),
}


def enrich_completion_index(entries, record):
    by_slug = {e["slug"]:e for e in entries if e.get("published") and not e.get("retired")}
    paths = {e["path"] for e in entries}
    defs = {g[0]:g for g in GOALS}
    assert len(defs)==35 and Counter(g[1] for g in GOALS)=={STORY:12,EXPLORE:20,DISCOVER:3}
    for i, (key,section,label,goal,total,mode,route,note) in enumerate(GOALS):
        slug = f"completion-goal-{key}"
        path = f"/guides/{slug}"
        assert slug not in by_slug and path not in paths
        dollars = key in {"narcotics","jewellery","marked-bills","vehicle-fencing"}
        target = f"${goal:,} in GTA VI" if dollars else f"{goal} of {total}" if total and total!=goal else str(goal)
        row = record("guias",slug,label,note,"guide","100% milestones","community",
                     path=path,published=True,order=1300+i,spoiler=False,
                     completion_goal={"id":key,"section":section,"goal":goal,"total":total,"mode":mode,"route":route,"target":target,"dollars":dollars})
        add_evidence(row,facts=[("Game target",target),("Scope",section),
                                ("Hub tracking","Reuses local marks from the dedicated checklist." if mode=="linked" else "Uses the higher of your local marks and game-confirmed total." if mode=="hybrid" else "Enter the figure from your Story Mode Progress screen.")],
                     sources=[SOURCE,PUSH])
        entries.append(row)
        paths.add(path)
    for slug, keys in REFERENCES.items():
        row = by_slug[slug]
        row["completion_links"] = list(keys)
        facts=[("100% panel","Use the 35-milestone checklist for game targets and links to the dedicated trackers.")]
        if slug=="requisitos-100":
            row["summary"]="The game’s 35 Story Mode requirements, tracked separately from the Hub’s personal progress average."
            row["items"]=["After the credits, check Progress → Stats → 100% Completion in GTA VI; earlier progress still counts.",
                          "Open the 35-milestone panel. It combines your local checklist marks with any figures you enter from the game.",
                          "Export a backup from Progress before moving to another browser."]
            facts.extend([("Game grouping","12 story and task goals, 20 exploration and activity goals, and 3 discovery goals."),
                          ("Personal average","The Hub’s dashboard average is separate. Neither view reads your console save.")])
        elif len(keys)<4:
            for key in keys:
                _,_,label,goal,total,_,_,_=defs[key]
                facts.append(("100% · "+label, str(goal)+(f" of {total}" if total and total!=goal else "")))
        add_evidence(row,facts=facts,sources=[SOURCE])
    return entries
