"""English editorial catalogue; preserves legacy IDs and marks unverified examples."""
import re
from seed_data import build_entries as legacy_entries

OFFICIAL = "https://www.rockstargames.com/VI"
CATEGORY_INFO = [
    ("personagens", "Characters", "The people of Leonida", "duo", "characters"),
    ("veiculos-armas", "Garage", "Vehicles, weapons and comparisons", "car", "garage"),
    ("missoes", "Story & missions", "A spoiler-aware story notebook", "crew", "missions"),
    ("propriedades", "Properties", "Homes, garages and businesses", "property", "properties"),
    ("vestuario", "Style", "Make Leonida your own", "style", "style"),
    ("gangues", "Gangs", "Crews, territories and operations", "crew", "gangs"),
    ("fauna", "Wildlife", "Beyond the city limits", "wild", "wildlife"),
    ("colecionaveis", "Collectibles", "One more discovery", "boat", "collectibles"),
    ("trofeus", "Trophies", "Your personal achievement tracker", "hero", "trophies"),
    ("guias", "Guides", "Plan your next move", "guide", "guides"),
]
CATEGORIES = [{"slug": c, "title": t, "kicker": t, "blurb": b, "image": i, "path": "/" + p} for c, t, b, i, p in CATEGORY_INFO]
REGIONS = [
    {"slug": "mount-kalaga", "title": "Mount Kalaga National Park", "x": 47, "y": 17, "summary": "Forested highlands and trails away from the coastline."},
    {"slug": "port-gellhorn", "title": "Port Gellhorn", "x": 22, "y": 31, "summary": "A weathered coastal town with motels, industry and an unruly reputation."},
    {"slug": "ambrosia", "title": "Ambrosia", "x": 50, "y": 40, "summary": "Industrial heartland and open roads in inland Leonida."},
    {"slug": "grassrivers", "title": "Grassrivers", "x": 52, "y": 70, "summary": "A maze of wetlands, mangroves and waterways."},
    {"slug": "vice-city", "title": "Vice City", "x": 72, "y": 74, "summary": "Neon, beaches and music at the heart of Leonida."},
    {"slug": "leonida-keys", "title": "Leonida Keys", "x": 50, "y": 88, "summary": "Tropical islands connected by bridges and an open horizon."},
]
ROUTES = {c: "/" + p for c, _, _, _, p in CATEGORY_INFO} | {"mapa": "/locations", "noticias": "/news"}
CHARACTER_COPY = {
    "jason-duval": ("Protagonist", "Jason works around the Leonida Keys. His story becomes intertwined with Lucia's after an easy score goes wrong."),
    "lucia-caminos": ("Protagonist", "Lucia is determined to build a different future. Together with Jason, she must navigate a dangerous conspiracy across Leonida."),
    "cal-hampton": ("Jason's friend", "An associate of Jason with an interest in intercepted communications and life in the Keys."),
    "boobie-ike": ("Vice City entrepreneur", "A local businessman whose interests connect property, nightlife and the music industry."),
    "dre-quan-priest": ("Music entrepreneur", "An ambitious figure in the music scene, associated with Only Raw Records."),
    "real-dimez": ("Rap duo", "Bae-Luxe and Roxy bring their own energy to Leonida's music scene."),
    "raul-bautista": ("Experienced robber", "A risk-taking professional with an eye for people who can handle a difficult job."),
    "brian-heder": ("Keys smuggler", "A long-established figure in the Keys whose business and property connect him to Jason."),
}
TITLE_MAP = {
    "jasons-safehouse": "Jason's safehouse", "garagens": "Garages", "personalized-weapon-variants": "Personalized weapon variants",
    "cabelo-e-tatuagens": "Hair & tattoos", "perfil-de-acoes": "Character profile", "outros-criminosos": "Other criminal crews",
    "compendio-fauna": "Wildlife compendium", "animais-de-caca": "Hunting journal", "especies-de-peixe": "Fishing journal", "animal-unico-bret": "Unique animal journal",
    "cartas-colecionaveis": "Collectible cards", "locais-waink": "Landmark discoveries", "street-art-ahol": "Street art", "murais-1010": "Mural discoveries",
    "flamingos-de-cocaina": "Hidden flamingos", "descobertas-subaquaticas": "Underwater discoveries", "revistas-e-livros": "Magazines & books", "pontos-de-meditacao": "Quiet places",
    "acrobacias": "Stunt challenges", "cestos-de-basquetebol": "Basketball courts", "desafios-de-tiro": "Shooting challenges", "corridas-de-drone": "Drone time trials",
    "como-introduzir-cheats": "Using cheat codes responsibly", "guardar-antes-de-decisoes": "Keep a story journal", "inventario-de-armas": "Plan your loadout",
    "operacoes-de-gangues": "Track gang operations", "requisitos-100": "Understanding companion progress",
    "lancamento-gta-vi": "Release information: check the official source", "adiamento-novembro-2026": "Release timeline reference",
    "adiamento-maio-2026": "The road to Leonida", "trailer-1": "The first look at Leonida", "trailer-2": "Jason, Lucia and a bigger world",
}
GROUP_MAP = {"Veículos": "Vehicles", "Armas": "Weapons", "Roupa": "Clothing", "Aparência": "Appearance", "Progressão": "Progress", "Caça": "Hunting", "Pesca": "Fishing", "Cartas": "Cards", "Exploração": "Exploration", "Atividades": "Activities", "Acrobacias": "Stunts", "Negócio": "Business", "Esconderijo": "Safehouse", "Garagem": "Garage", "Platina": "Platinum", "Ouro": "Gold", "Prata": "Silver", "Bronze": "Bronze", "Guias": "Guides"}
SUB_MAP = {"Desportivo": "Sports", "Buggy": "Off-road", "Carro": "SUV", "Mota": "Motorcycle", "Embarcação": "Boat", "Tanque": "Military", "Pistola": "Pistol", "Revólveres": "Revolver", "Arma de fogo": "Firearm", "Corpo a corpo": "Melee"}
TROPHY_DESCRIPTIONS = [
    "Collect every other achievement.", "Complete your personal completion checklist.", "Finish the final story mission.", "Complete stunt activities.", "Earn shooting range medals.", "Finish stranger questlines.", "Complete card collections.", "Discover landmarks.", "Complete bank vault objectives.",
    "Complete Gone Fishing.", "Finish the first chapter.", "Finish the second chapter.", "Finish the third chapter.", "Finish the fourth chapter.", "Complete Breakfast Run.", "Complete The Cartel Heist.", "Complete Child's Play.", "Complete Headliners.", "Complete VCIA Takedown.", "Complete Operation Savage Glory.",
    "Win drone races.", "Win races.", "Complete a fishing challenge.", "Finish an arcade game.", "Finish Andy's questline.", "Finish Kenton's questline.", "Finish Billy's questline.", "Finish Randy's questline.", "Finish Tyrone's questline.", "Visit quiet places.", "Record a unique animal.", "Finish personal challenges.", "Escape a pursuit.", "Complete consecutive shop objectives.", "Discover vehicles.", "Complete a combat challenge.", "Explore the airport.", "Use a tank.", "Complete a stealth objective.", "Find an armored vehicle.", "Explore Leonida.", "Complete crew operations.", "Visit Ocean Beach.", "Visit a vehicle showroom.", "Try bowling.", "Complete a partnership objective.", "Track character activities.", "Try again after a setback.", "Investigate an unusual event.", "Complete a melee challenge.", "Track earned money.", "Track spending.", "Collect garages.", "Register discovered vehicles.", "Try different activities.",
]
GUIDE_COPY = {
    "como-introduzir-cheats": ["Treat unverified codes as examples, not working commands.", "Check an official or independently tested source for your platform.", "Keep a separate save before experimenting with gameplay modifiers."],
    "guardar-antes-de-decisoes": ["Keep spoilers hidden while browsing mission pages.", "Record your current objective in Notes.", "Use the chapter counters to track your own session."],
    "inventario-de-armas": ["Open the weapon catalogue and compare records.", "Choose items in the loadout planner.", "Save the plan locally; this does not modify your game inventory."],
    "operacoes-de-gangues": ["Choose a crew in the gangs directory.", "Tick the operations you want to record.", "Review your completed objectives on the checklist page."],
    "requisitos-100": ["The companion averages completion across its tracker groups.", "Example targets are not official game requirements.", "Your save stays in this browser. Export a backup from the progress page."],
}


def slugify(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def record(category, slug, title, summary, image="guide", group="Reference", status="example", **kwargs):
    return {"category": category, "slug": slug, "title": title, "subtitle": group, "sub_group": group, "summary": summary,
            "image": image, "verified": status, "sources": [], "path": f"/{category}/{slug}", "items": [], "facts": [], **kwargs}


def build_entries():
    out = []
    trophy_index = 0
    for old in legacy_entries():
        c, s = old["category"], old["slug"]
        title = TITLE_MAP.get(s, old["title"])
        group = GROUP_MAP.get(old.get("sub_group", ""), old.get("sub_group", "Reference"))
        x = record(c, s, title, "A research example retained from the original catalogue. Names, targets and availability have not been independently verified.", old["image"], group, sources=old.get("sources", []), order=old.get("order", 0), path=f"{ROUTES[c]}/{s}")
        for key in ("total", "required", "region"):
            if key in old:
                x[key] = old[key]
        if c == "personagens":
            x["subtitle"], x["summary"] = CHARACTER_COPY[s]
            x.update(verified="reference", sub_group="Protagonists" if s in ("jason-duval", "lucia-caminos") else "Supporting cast", sources=[OFFICIAL], facts=[["Role", x["subtitle"]], ["Region", x.get("region", "Leonida").replace("-", " ").title()]])
        elif c == "veiculos-armas":
            kind = "vehicles" if group == "Vehicles" else "weapons"
            x.update(kind=kind, path=f"/{kind}/{s}", subtitle=SUB_MAP.get(old["subtitle"], old["subtitle"]), sub_group=SUB_MAP.get(old["subtitle"], old["subtitle"]), manufacturer=title.split(" ")[0].replace("'95", "Grotti").replace("'67", "Vapid"))
            x["facts"] = [["Class", x["subtitle"]], ["Availability", "Not independently verified"], ["Price", "Not verified"]]
            x["summary"] = f"{title} is an unverified research record. Use it to try the comparison and collection tools; final specifications, price and acquisition details are not confirmed here."
        elif c == "missoes":
            chapter = len([e for e in out if e["category"] == c]) + 1
            x.update(subtitle=f"Chapter {chapter}", sub_group=f"Chapter {chapter}", chapter=chapter, path=f"/missions/chapter-{chapter}", spoiler=True,
                     summary="Unverified chapter outline from the previous catalogue. Mission names and chapter order are research examples, not an official walkthrough.", items=[v.replace(" (perdível)", " (missable)") for v in old["items"]])
        elif c == "propriedades":
            x.update(subtitle=group, summary=f"{title}: a property research record. Ownership, cost and bonuses remain unverified. Save it to your wish list without assuming it is purchasable.")
        elif c == "vestuario":
            x.update(subtitle=group, summary=f"{title}: an example entry for planning a look. Availability, prices and unlock conditions have not been verified.", path=f"/style/outfits/{s}")
        elif c == "gangues":
            x.update(subtitle=f"{len(old['items'])} research objectives", items=old["items"], summary="An unverified crew and operation list. Check off objectives for your own research; it is not a confirmed in-game completion requirement.")
        elif c in ("fauna", "colecionaveis"):
            x.update(subtitle=group, summary="An example tracking set from the previous catalogue. Its target is illustrative, not a verified game total. Your existing counters have been preserved.")
        elif c == "trofeus":
            tier = GROUP_MAP[old["tier"]]
            x.update(subtitle=tier, tier=tier, sub_group=tier, summary=TROPHY_DESCRIPTIONS[trophy_index], spoiler=9 <= trophy_index <= 19)
            trophy_index += 1
        elif c == "guias":
            if s.startswith("cheat-"):
                x.update(sub_group="Cheats", path=f"/cheats/{s}", summary="This cheat now appears in the shared Cheats list.")
            else:
                x.update(items=GUIDE_COPY[s], summary=GUIDE_COPY[s][0], subtitle="Companion guide", verified="editorial", sources=[])
        elif c == "mapa":
            region = next(r for r in REGIONS if r["slug"] == s)
            x.update(summary=region["summary"], subtitle="Region", sub_group="Regions", verified="reference", x=region["x"], y=region["y"], region=s, sources=[OFFICIAL])
        elif c == "noticias":
            x.update(subtitle="Source watch", sub_group="Updates", date=old["date"], summary="This is a dated reference from the earlier catalogue, not a live news report. Check Rockstar's official site for current announcements. Publication and release claims have not been revalidated.", sources=[OFFICIAL])
            if s in ("trailer-1", "trailer-2"):
                x.update(verified="reference", subtitle="Official trailer reference", summary="The official trailers introduce the setting, characters and atmosphere of Grand Theft Auto VI. Visit Rockstar for the original video and current information.")
        out.append(x)

    # Individual missions reuse the inherited outline and have independent checkboxes.
    for chapter in [e for e in out if e["category"] == "missoes"]:
        for title in chapter["items"]:
            s = slugify(title)
            out.append(record("story-missions", s, title, "Unverified mission reference. No invented objectives, rewards or completion conditions are supplied.", "crew", f"Chapter {chapter['chapter']}", path=f"/missions/{s}", spoiler=True, chapter=chapter["chapter"], region=chapter["region"], facts=[["Chapter", str(chapter["chapter"])], ["Rewards", "Not verified"]]))

    additions = [
        ("side-missions", "roadside-favor", "A roadside favor", "Example side-story journal. Record who you met, the location and the next objective in a linked note.", "guide", "Encounters"),
        ("strangers-and-freaks", "unexpected-company", "Unexpected company", "Example stranger questline for trying the checklist and spoiler controls.", "crew", "Questlines"),
        ("activities", "coastal-drive", "Coastal drive", "A self-directed exploration idea: choose a region, save your own pins and record what you discover.", "car", "Exploration"),
        ("activities", "wildlife-spotting", "Wildlife spotting", "A personal observation activity. Record sightings without treating approximate map pins as animal spawns.", "wild", "Nature"),
        ("activities", "photo-walk", "Vice City photo walk", "Create a personal sightseeing checklist around Vice City. This is a companion activity, not an in-game mission.", "hero", "Photography"),
        ("robberies", "planning-board", "Robbery planning board", "A fictional planning example. Use the loadout planner and a private note to organize your own session; rewards and triggers are not supplied.", "crew", "Planning"),
        ("secrets", "coastal-mystery", "Coastal mystery notebook", "An example investigation entry, not a claim that an Easter egg exists. Record evidence and sources in Notes.", "boat", "Investigation"),
        ("easter-eggs", "reference-hunt", "Pop-culture reference hunt", "A personal research prompt: capture what you observe, then distinguish an intentional reference from a coincidence.", "hero", "Research"),
        ("wildlife", "american-alligator", "American alligator", "A species reference for a wetlands observation journal. Spawn locations and gameplay interactions are not verified here.", "wild", "Reptiles"),
        ("wildlife", "flamingo", "Flamingo", "A birdwatching journal reference. The illustrated map does not identify verified spawn points.", "wild", "Birds"),
        ("wildlife", "pelican", "Pelican", "A coastal bird reference for recording your own observations.", "boat", "Birds"),
        ("wildlife", "largemouth-bass", "Largemouth bass", "A fishing-journal example, not a verified catch location or bait guide.", "wild", "Fishing"),
        ("wildlife", "white-tailed-deer", "White-tailed deer", "An example for organizing a hunting observation journal. No verified spawn or equipment requirements.", "wild", "Hunting"),
        ("wildlife", "legendary-observation", "Legendary sighting journal", "An empty research prompt for a possible unusual sighting. This does not confirm a legendary-animal system.", "wild", "Legendary"),
        ("wildlife", "field-notebook", "Wildlife target deck", "A sample observation deck. Track your personal discoveries; the deck is not an official collectible.", "wild", "Target decks"),
        ("style", "sunset-linen", "Sunset linen", "An original outfit concept: a light linen shirt, relaxed trousers and simple sneakers. Illustrative, not a verified purchasable outfit.", "style", "Clothing"),
        ("style", "night-drive", "Night drive", "An original styling idea with a dark jacket and understated accessories. Save it in your local wardrobe.", "style", "Clothing"),
        ("style", "palm-linework", "Palm linework", "An original tattoo mood-board concept. It does not claim the game includes this tattoo.", "style", "Tattoos"),
        ("style", "coastal-crop", "Coastal crop", "An illustrative hairstyle concept for a personal look book. Actual salon options are unverified.", "style", "Hairstyles"),
        ("radio", "leonida-night-drive", "Leonida night drive", "An editorial listening mood board, not an official GTA VI radio station. No licensed audio is hosted or played.", "hero", "Mood boards"),
        ("radio", "coastal-frequency", "Coastal frequency", "An original sunlit-roadtrip mood board. Official stations, hosts and track lists are not confirmed here.", "boat", "Mood boards"),
        ("brands", "vapid", "Vapid", "Manufacturer research record. Associations with specific GTA VI models require independent verification.", "car", "Automotive"),
        ("brands", "grotti", "Grotti", "Manufacturer research record for organizing vehicle comparisons, not a verified GTA VI product list.", "car", "Automotive"),
        ("brands", "only-raw-records", "Only Raw Records", "A music-business reference associated with the character profiles. See the official character material for context.", "property", "Music"),
        ("challenges", "discover-six-regions", "Six-region explorer", "Personal companion challenge: open each of the six region dossiers and choose one place to revisit.", "map", "Companion challenges"),
        ("challenges", "build-a-shortlist", "Build your dream garage", "Personal companion challenge: save three vehicles and make a comparison. Not an in-game achievement.", "car", "Companion challenges"),
        ("patches", "patch-watch", "Patch notes watch", "No patch version or changelog is verified in this catalogue. Follow the official support and news channels before installing updates.", "guide", "Update watch"),
        ("fixes", "troubleshooting-checklist", "Before you troubleshoot", "Record your platform, game version and exact error. Consult official support; do not enter account credentials on third-party fix sites.", "guide", "Troubleshooting"),
        ("reviews", "review-notebook", "Your review notebook", "Form your own review with notes on story, accessibility, performance and world design. No aggregate score is invented here.", "duo", "Editorial"),
        ("sales", "sales-source-watch", "Sales & records source watch", "No sales total is asserted here. Publisher financial statements are the appropriate starting point for verified sales figures.", "property", "Industry"),
    ]
    for c, s, title, summary, image, group in additions:
        x = record(c, s, title, summary, image, group)
        if c in ("side-missions", "strangers-and-freaks", "robberies", "secrets", "easter-eggs"):
            x["spoiler"] = True
        if c == "style":
            x["path"] = f"/style/outfits/{s}"
        if c == "wildlife":
            x["region"] = "grassrivers" if group in ("Reptiles", "Birds", "Fishing") else "mount-kalaga"
        if c in ("activities", "challenges", "patches", "fixes", "reviews", "sales"):
            x["verified"] = "editorial"
        out.append(x)

    for region in REGIONS:
        district = "waterfront" if region["slug"] != "mount-kalaga" else "trailhead"
        out.append(record("districts", f"{region['slug']}-{district}", f"{region['title']} / {district.title()}", "Illustrative district used to organize your own exploration notes. This is not an official administrative boundary or verified place name.", "map", "Illustrative districts", path=f"/locations/{region['slug']}/{district}", region=region["slug"]))

    guide_topics = {
        "beginners-guide": ("A companion beginner's guide", ["Start with Explore and the six region dossiers.", "Save interesting entries with the heart button.", "Use the checklist and Notes to plan your next session."]),
        "controls": ("Controls & shortcuts", ["Use Ctrl or Command + K to search this website.", "Use the map's plus and minus controls to zoom.", "Actual game control schemes are not independently verified here."]),
        "best-settings": ("Comfort & accessibility", ["Turn off motion in the site menu if animation is uncomfortable.", "Keep story spoilers hidden until you choose to reveal them.", "Use the list view for a more compact catalogue."]),
        "how-to-save": ("Save your companion progress", ["Progress is stored automatically in this browser.", "Export a JSON backup from Progress before switching devices.", "Clearing browser storage removes local data; a backup protects your records."]),
        "how-to-use-the-map": ("Use the Leonida map", ["Filter illustrated regional markers by name.", "Zoom and drag to explore the original artwork.", "Add a private pin and a note. All positions are approximate."]),
        "weapons-and-loadout": ("Build a personal loadout", ["Open the weapons catalogue.", "Compare research entries without treating missing stats as zero.", "Save up to four items in the local loadout planner."]),
        "radio-and-music": ("Music & radio research", ["Separate trailer songs from in-game radio announcements.", "Follow official links for licensed media.", "Our mood boards do not stream audio or claim to be official stations."]),
        "wanted-level": ("Wanted-level research", ["Record the behavior you observe in a private note.", "Include platform and game version.", "No unverified escape tactic is presented as a confirmed mechanic."]),
        "money-planning": ("Plan a savings goal", ["Enter your current balance and goal in the calculator.", "Set your own estimated earnings per session.", "The result is arithmetic based on your input, not a promised in-game reward."]),
    }
    for s, (title, steps) in guide_topics.items():
        out.append(record("guias", s, title, steps[0], "guide", "Companion guides", "editorial", path=f"/guides/{s}", items=steps))

    for s, title, answer in [
        ("is-this-official", "Is Leonida Companion official?", "No. This is an independent fan project, not affiliated with Rockstar Games or Take-Two."),
        ("does-progress-sync", "Does my progress sync between devices?", "Not automatically. Your save stays in this browser. Export a backup to move it manually."),
        ("is-the-map-accurate", "Is this the official game map?", "No. It is an original illustration with approximate markers and a perspective view, not game terrain."),
        ("are-cheats-tested", "Are the cheat codes verified?", "No. Inherited cheat entries are labelled as unverified; we do not claim that any code works."),
        ("is-pc-confirmed", "Where can I verify PC availability?", "Check Rockstar's official site. This companion does not infer a PC release date or requirements."),
        ("what-do-labels-mean", "What do the content labels mean?", "Source-linked records cite a reference. Editorial items describe our tools. Research examples are not verified game facts."),
    ]:
        out.append(record("answers", s, title, answer, "guide", "Questions & answers", "editorial"))
    for idx, x in enumerate(out):
        x["order"] = idx
    from verified_content import publish_records
    from vehicle_catalogue import extend_catalogue
    from character_catalogue import extend_characters
    from gang_catalogue import extend_gangs
    from faction_intelligence import enrich_gangs
    from weapon_dossiers import extend_weapon_dossiers
    from gtatown_csv import merge_csv
    from property_dossiers import enrich_properties
    from patch_catalogue import contextual_updates, apply_reference_fixes
    merged = merge_csv(extend_weapon_dossiers(enrich_gangs(extend_gangs(extend_characters(extend_catalogue(publish_records(out, record, slugify))), record), record), record))
    from wildlife_activities import enrich_wildlife_activities
    from style_catalogue import enrich_style
    from region_catalogue import enrich_regions
    styled = enrich_style(enrich_wildlife_activities(contextual_updates(enrich_properties(merged, record)), record, slugify), record, slugify)
    from mission_guides import enrich_mission_guides
    from challenge_guides import enrich_challenge_guides
    mission_guides = enrich_mission_guides(enrich_regions(styled, record, slugify), record)
    from fishing_catalogue import enrich_fishing
    from wildlife_compendium import enrich_compendium
    fishing = enrich_fishing(enrich_challenge_guides(mission_guides, record), record, slugify)
    from stunt_catalogue import enrich_stunts
    from racing_catalogue import enrich_racing
    stunts = enrich_stunts(enrich_compendium(fishing, record, slugify), record)
    from minigame_catalogue import enrich_minigames, link_documented_minigame_venues
    racing = enrich_racing(stunts, record, slugify)
    from waink_catalogue import enrich_waink
    from exploration_catalogue import enrich_exploration
    waink = enrich_waink(enrich_minigames(racing, record, slugify), record, slugify)
    from diving_catalogue import enrich_diving
    from card_collection import enrich_cards
    diving = enrich_diving(enrich_exploration(waink, record, slugify), record, slugify)
    from wildlife_index import enrich_wildlife_index
    from vehicle_scan_index import enrich_vehicle_scan_index
    from discovered_styles import enrich_discovered_styles
    scanned = enrich_vehicle_scan_index(enrich_wildlife_index(enrich_cards(diving, record, slugify), record, slugify), record)
    from flamingo_collection import enrich_flamingos
    from completion_index import enrich_completion_index
    from dossier_artwork import assign_dossier_artwork
    from weapon_progress import enrich_weapon_progress
    milestones = enrich_completion_index(enrich_flamingos(enrich_discovered_styles(scanned, record, slugify), record, slugify), record)
    from story_venue_progress import enrich_story_venues
    from convenience_catalogue import enrich_convenience_stores
    venues = enrich_story_venues(enrich_weapon_progress(milestones, record), record, slugify)
    from edition_artwork import enrich_edition_artwork
    shops = enrich_convenience_stores(venues, record)
    from dining_catalogue import enrich_dining
    from transit_catalogue import enrich_transit
    from vehicle_services import enrich_vehicle_services
    transit = enrich_transit(enrich_dining(shops, record), record)
    from ev_charging import enrich_ev_charging
    services = enrich_vehicle_services(enrich_edition_artwork(transit, record), record)
    from parking_rentals import enrich_parking_rentals
    from aviation_catalogue import enrich_aviation
    transport_sites = enrich_parking_rentals(enrich_ev_charging(services, record), record)
    from waterfront_catalogue import enrich_waterfront
    from crossing_catalogue import enrich_crossings
    waterfront = enrich_waterfront(enrich_aviation(transport_sites, record), record)
    from appearance_venues import enrich_appearance_venues
    from food_drink_map import enrich_food_drink_map
    appearance = enrich_appearance_venues(enrich_crossings(waterfront, record), record)
    from accessories_catalogue import enrich_accessory_shops
    from fitness_catalogue import enrich_fitness
    from clothing_branches import enrich_clothing_branches
    from range_medals import enrich_range_medals
    from atm_directory import enrich_atm_directory
    from radio_release import enrich_radio_release
    from lodging_catalogue import enrich_lodging
    from parks_catalogue import enrich_parks
    from poster_geography import enrich_poster_geography
    retail = enrich_accessory_shops(enrich_food_drink_map(appearance, record), record)
    from television_catalogue import enrich_television
    geography = enrich_poster_geography(enrich_parks(enrich_lodging(enrich_radio_release(enrich_atm_directory(enrich_range_medals(enrich_fitness(enrich_clothing_branches(retail, record), record)), record), record), record), record))
    from setup_guides import enrich_setup_guides
    from console_benefits import enrich_console_benefits
    setup = enrich_setup_guides(enrich_television(geography, record), record)
    from watercraft_launch import enrich_watercraft_launch
    from car_meets_and_salon_choices import connect_car_meets_and_salon_choices
    activities = link_documented_minigame_venues(apply_reference_fixes(enrich_watercraft_launch(enrich_console_benefits(setup, record), record)))
    from standout_car_walkthrough import add_standout_walkthrough
    from garage_budget import apply_garage_budget
    from fish_race_articles import add_fish_and_race_articles
    return add_fish_and_race_articles(assign_dossier_artwork(apply_garage_budget(add_standout_walkthrough(connect_car_meets_and_salon_choices(activities, record), record), record)))
