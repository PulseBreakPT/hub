"""Cross-reference existing GTA VI mission dossiers; preserve legacy IDs and spoilers."""

import json
from collections import defaultdict
from pathlib import Path
from urllib.parse import urlparse

DATE = "2026-12-06"
POWERPYX = "https://www.powerpyx.com/"
WALKTHROUGH = POWERPYX + "gta-6-full-walkthrough-all-missions/"
GTABASE = "https://www.gtabase.com/gta-6/missions/"
CATEGORIES = {"story-missions", "side-missions"}
PLAYERS = {"jason": "Jason Duval", "lucia": "Lucia Caminos"}
# The lists establish sequence membership, not that every listed stop is mandatory.
CHAINS = {
    "Shirley": ("get-shirleys-rum", "steal-the-scooter"),
    "Kenton": ("search-the-dive-sites", "check-in-with-kenton", "maritime-dispute"),
    "Kirk": ("search-for-the-skunk-ape", "search-for-tree-effigies", "help-kirk-find-mr-mangrove"),
    "Kyle": ("check-out-mckittrick-farm", "collect-chemicals-for-kyle", "buddy"),
    "Alvan West": ("gellhorns-missing-tourists", "missing-person"),
    "Moses": ("steal-vehicles-for-moses", "collect-moses-gift"),
    "Billy": ("thrillbillies", "twist-wrist-smash-grab", "mall-rats", "the-impaler", "hometown-heroes"),
    "Wyman": ("collect-the-dominator-buggy", "find-cars-for-wyman"),
    "Bret Vogel": ("veteran-hunted", "brets-hunting-decks"),
    "Yago": ("join-a-street-race", "bumper-to-bumper", "race-against-yago", "brother-to-brother"),
    "Andy": ("climbing-the-cellerichain", "pay-the-cellerica-fee", "peach", "read-the-label", "puff-puff-pass"),
    "Randy": ("randys-wish-list", "steal-the-coquette-d10", "dale-mamba", "mansion-thrax", "delivery-day", "collect-the-tempesta"),
    "Tyrone": ("take-out-kitty-litter", "spin-on-this"),
    "Papa Audacity": ("the-unknown-stuntman", "trial-by-tire", "quit-your-job-sell-your-house", "audacity-stunts", "catching-a-whale", "the-audacity"),
    "Pilot Pete": ("the-last-mile-passing-the-torch", "the-last-mile-backseat-pilot", "petes-deliveries-southpoint-airfield", "petes-deliveries-avery-allen-co", "deliver-packages"),
}
CHAIN_BY_ID = {key: (name, i, len(keys)) for name, keys in CHAINS.items() for i, key in enumerate(keys, 1)}

# Only notes supported by the specific linked walkthrough; do not infer unlock order.
NOTES = {
    "get-shirleys-rum": (("Start in", "Key Lento, Mariana County"), ("How to start", "Speak to Shirley as Jason once Pipework is available."), ("Availability", "Chapter 1 only. Finish before starting the chapter’s point of no return."), ("Completion requirement", "Not required for trophies or 100%.")),
    "steal-the-scooter": (("Start in", "Key Lento, Mariana County"), ("How to start", "Finish Get Shirley’s Rum and give Shirley time to call Jason over again."), ("Availability", "Chapter 1 only. Finish before starting the chapter’s point of no return."), ("Completion requirement", "Not required for trophies or 100%.")),
    "race-against-yago": (("Start in", "Salton, Vice City"), ("How to start", "Complete Bumper to Bumper, then wait for Yago to message Jason."), ("Availability", "Chapter 3. Start it promptly when the hourglass appears."), ("Race to select", "Freeway Run")),
    "this-is-a-free-call-from": (("Start in", "Hamlet, Vice-Dale County"), ("How to start", "Drive near Hamlet as Lucia after Lawyer Up, then respond when Shayna makes contact."), ("Availability", "Time-limited Chapter 4 objective; not required for completion.")),
    "find-cars-for-wyman": (("How to start", "Collect the Dominator Buggy and wait for Wyman to contact you."), ("Edition", "Ultimate Edition add-on required."), ("In-game tool", "WAiNK scans identify the wrecks for Wyman’s rebuilds.")),
    "search-for-the-skunk-ape": (("Time of day", "Search at night."),),
    "help-kirk-find-mr-mangrove": (("Time of day", "Search at night."),),
    "randys-wish-list": (("Start in", "Balsero, Vice City"), ("How to start", "After the Chapter 3 Zorrusso job, use Map → Robberies → Randy’s Wish List."), ("Payout", "Depends on the vehicle and its condition.")),
}
# New exact identities absent from the source snapshot, not extra copies of story missions.
NEW = {
    "check-in-with-kenton": ("Check in with Kenton", "Return to Kenton’s shop in Key Lento to continue his dive-site quest.", "gta-6-check-in-with-kenton-walkthrough/", 1, "Kenton", "Jason Duval", "Key Lento, Mariana County", "Visit after completing the first three dive sites.", "Unlocks the next set of dive-site leads."),
    "maritime-dispute": ("Maritime Dispute", "Kenton calls Jason back to his shop for a follow-up to the dive-site hunt.", "gta-6-maritime-dispute-stop-by-kentons-shop-walkthrough/", 3, "Kenton", "Jason Duval", "Key Lento, Mariana County", "Complete at least three dive sites and Check in with Kenton, then wait for his call in Chapter 3.", "This Was No Boat Accident trophy or achievement."),
    "collect-the-dominator-buggy": ("Collect the Dominator Buggy", "Find the ’67 Vapid Dominator Buggy in a Grassrivers garage to open Wyman’s rebuild requests.", "gta-6-how-to-get-ultimate-edition-rewards/", 2, "Wyman", "Jason or Lucia", "Grassrivers, Mariana County", "Requires the Ultimate Edition add-on. Finish Thrillbillies in Chapter 2 and wait for the purple map marker.", "Dominator Buggy; opens Wyman’s rebuild requests."),
    "steal-the-coquette-d10": ("Steal the Coquette D10", "Randy requests a specific Invertero Coquette D10 from Waxman Island.", "gta-6-steal-the-coquette-d10-walkthrough/", 4, "Randy", "Jason or Lucia", "Waxman Island, Vice Beach", "Deliver vehicles from Randy’s list and watch for his Chapter 4 message.", "$8,500 in-game, plus a vehicle-condition bonus."),
    "dale-mamba": ("¡Dale Mamba!", "Randy sends you to Leaf Links for a Declasse Mamba GT.", "gta-6-dale-mamba-steal-the-declasse-mamba-gt-walkthrough/", 4, "Randy", "Jason or Lucia", "Leaf Links, Vice Beach", "Reach Chapter 4 and deliver vehicles from Randy’s list. PowerPyx observed the request after about five deliveries.", "Unlocks registration and sale of cars that use the Advanced Tracker."),
    "mansion-thrax": ("Mansion Thrax", "Collect a Truffade Thrax for Randy from the Dalton Island Club.", "gta-6-mansion-thrax-steal-the-truffade-thrax-walkthrough/", 4, "Randy", "Jason or Lucia", "Dalton Island, Vice Beach", "Complete Randy’s Wish List and ¡Dale Mamba!, then watch for Randy’s message.", "$31,510 in-game."),
    "delivery-day": ("Delivery Day", "Meet Randy at the showroom to help with his export shipment.", "gta-6-delivery-day-meet-randy-walkthrough/", 4, "Randy", "Jason or Lucia", "Balsero, Vice City", "Finish Randy’s Wish List, ¡Dale Mamba! and Mansion Thrax.", "$25,000 in-game and the Supply & Demand trophy or achievement."),
    "collect-the-tempesta": ("Collect the Tempesta", "After the export job, Randy offers a Pegassi Tempesta at his marked garage.", "gta-6-collect-the-tempesta-walkthrough/", 4, "Randy", "Jason or Lucia", "Balsero, Vice City", "Finish Delivery Day and wait for Randy’s message.", "Pegassi Tempesta and the one-space Domestic Timbers Garage."),
}


def add_evidence(e, *, facts=(), sources=()):
    fact_map = {name.casefold(): (name, value) for name, value in e.get("facts") or ()}
    fact_map.update((name.casefold(), (name, value)) for name, value in facts)
    e["facts"] = [list(fact) for fact in fact_map.values()]
    e["sources"] = list(dict.fromkeys([*(e.get("sources") or ()), *sources]))
    e["checked_at"] = DATE


def add_chain(e, slug, facts):
    chain = CHAIN_BY_ID.get(slug)
    if chain:
        name, position, total = chain
        facts.append(("Questline", name))
        facts.append(("Position in walkthrough", f"{position} of {total} listed steps"))


def enrich_mission_guides(entries, record):
    references = json.loads((Path(__file__).parent / "data/mission_reference_links.json").read_text(encoding="utf-8"))
    casts = defaultdict(dict)
    for e in entries:
        if e["category"] != "personagens" or not e.get("published"):
            continue
        for credit in e.get("character_missions") or ():
            url = credit.get("url") or ""
            if urlparse(url).hostname == "gtatown.com" and urlparse(url).path.startswith("/track/missions/"):
                casts[url.rstrip("/")][e["slug"]] = e
    for e in entries:
        category = e["category"]
        if category == "missoes":
            add_evidence(e, facts=[("Counting convention", "Hub and GTA Town count story tasks separately. Other guides can group them differently."), ("Mission order", "Use the in-game story list for currently available missions; walkthrough order is not always an unlock requirement.")], sources=[WALKTHROUGH, GTABASE])
        if category not in CATEGORIES or e.get("source_dataset") != "missions":
            continue
        slug = e["source_id"]
        facts = list(NOTES.get(slug, ()))
        add_chain(e, slug, facts)
        sources = [POWERPYX + references[slug]] if slug in references else []
        if not sources and facts:
            sources.append(WALKTHROUGH)
        source = e.get("gtatown_source") or ""
        matched = sorted(
            (char for key, char in casts.get(source.rstrip("/"), {}).items()
             if key not in {"jason-duval", "lucia-caminos"} and (e.get("spoiler") or not char.get("spoiler"))),
            key=lambda char: (char["title"].casefold(), char["slug"]),
        )
        if matched:
            facts.append(("Documented cast appearances", " · ".join(sorted({char["title"] for char in matched}, key=str.casefold))))
            sources.extend(char["character_source"] for char in matched if char.get("character_source"))
        player = (e.get("source_fields") or {}).get("protagonist")
        if player in PLAYERS:
            facts.append(("Protagonist", PLAYERS[player]))
        elif player == "either":
            facts.append(("Protagonist", "Either Jason or Lucia"))
        elif player == "both":
            facts.append(("Protagonist", "Jason and Lucia"))
        if slug == "power-play":
            facts.append(("Protagonist", "Lucia Caminos"))
        if slug == "tourist-trap":
            facts.append(("Chapter checkpoint", "Chapter 1 point of no return. Finish time-limited optional objectives first."))
            sources.append(GTABASE)
        if slug == "sunset":
            facts.append(("Chapter checkpoint", "Chapter 4 point of no return. Check pending optional objectives before starting."))
            sources.append(GTABASE)
        if slug == "ring-the-bell":
            facts.append(("Availability", "GTA Base flags this Chapter 1 objective as missable."))
            sources.append(GTABASE)
        if slug == "dubious-provenance" and e.get("published") and e.get("spoiler"):
            # This is an objective within the mission, not a second story dossier.
            sources.append("https://playermanual.com/guides/explore-capri-together/")
            e.setdefault("setup_label", "Mission guide")
            if not e.get("setup_sections"):
                e["setup_sections"] = [(
                    "The optional stop in Capri",
                    "After the first antique-shop visit, the game can give Jason and Lucia time to look around Capri. "
                    "Enter a shop if you want to explore, or leave town if you want to move on. "
                    "No purchase is required, and this stop is not a separate story mission.",
                )]
            e["setup_refs"] = list(dict.fromkeys([*e.get("setup_refs", ()), "mariana-capri"]))
        if sources or facts:
            add_evidence(e, facts=facts, sources=sources)
    existing_slugs = {e["slug"] for e in entries}
    existing_paths = {e["path"] for e in entries}
    for i, (slug, info) in enumerate(NEW.items()):
        title, summary, url, chapter, contact, player, location, start, reward = info
        path = f"/side-missions/{slug}"
        assert slug not in existing_slugs and path not in existing_paths, slug
        e = record(
            "side-missions", slug, title, summary, "guide", f"Side: Chapter {chapter} - {contact}", "community",
            path=path, published=True, chapter=chapter, mission_kind="Side mission",
            spoiler=True, order=1000+i,
        )
        facts = [("Chapter", str(chapter)), ("Protagonist", player), ("Start in", location),
                 ("How to start", start), ("Reward", reward)]
        add_chain(e, slug, facts)
        add_evidence(e, facts=facts, sources=[POWERPYX + url])
        entries.append(e)
    entries.append(record(
        "guias", "missable-missions", "Missable missions & chapter saves",
        "Spot limited-time objectives, keep a backup save and avoid confusing optional errands with the 100% checklist.",
        "guide", "Story planning", "editorial", path="/guides/missable-missions", published=True,
        checked_at=DATE, spoiler=False, order=900,
        facts=[["In-game signal", "An hourglass marks a limited-time objective."],
               ["Progress menu", "Use the map’s story book to see pending objectives."]],
        items=["Keep a manual save in a different slot before a chapter-ending objective.",
               "Check the map before moving on. If an optional objective shows an hourglass and you want to play it, do it now.",
               "If an optional contact has gone quiet, continue other objectives and check your phone later.",
               "Do not assume a missed optional objective blocks 100%. Check the specific trophy and completion rules.",
               "To revisit a completed story mission, use a save from before it. The game has no built-in mission replay."],
        sources=[WALKTHROUGH, GTABASE],
    ))
    return entries
