"""Additional faction research. All values are community reports unless noted."""
FACTION_SOURCE = "https://leonidanav.com/gta-6/gangs/"
OP_SOURCE = "https://gtadb.gg/gang-operations/"
MAP_SOURCE = "https://www.gtasixmap.com/guides/gang-hideouts"
VALUE_SOURCE = "https://gtagameintel.com/en/interactive-map/"
MECHANICS_SOURCE = "https://vifieldguide.com/guides/gang-operations/"
NETWORK_SOURCE = "https://www.techradar.com/gaming/gta-6-dev-says-its-complex-world-design-is-like-this-big-machine-is-always-running-even-when-players-arent-there-our-gang-compounds-have-a-complex-drug-network-weve-fully-mapped-out"
DRUM_SOURCE = "https://gtatown.com/locations/gang-compound-belville-ogangcompound002"
DRUM_MAP = "https://gtatown.com/map?m=gang-compound-belville-ogangcompound002"

INSTITUTIONS = [
    ("tactical-response-unit", "Tactical Response Unit", "Law enforcement", "Leonida"),
    ("us-army-marauders", "United States Army Marauders", "Military", "Leonida"),
    ("sera", "SERA", "Government agencies", "Dalton Island and Lake Tallaloko"),
    ("customs-border-control", "Customs and Border Control", "Government agencies", "Leonida"),
    ("transport-security-services", "Transport Security Services", "Government agencies", "Leonida"),
    ("bureau-liquor-tobacco-firearms", "Bureau of Liquor, Tobacco and Firearms", "Government agencies", "Leonida"),
    ("national-park-rangers", "National Park Rangers", "Government agencies", "Leonida"),
    ("wildlife-conservation-department", "Wildlife Conservation Department", "Government agencies", "Leonida"),
    ("belville-police-department", "Belville Police Department", "Law enforcement", "Belville"),
    ("hamlet-city-police-department", "Hamlet City Police Department", "Law enforcement", "Hamlet"),
    ("watson-bay-police-department", "Watson Bay Police Department", "Law enforcement", "Watson Bay"),
    ("kelly-county-sheriff", "Kelly County Sheriff", "Law enforcement", "Kelly County"),
    ("lummox-county-sheriff", "Lummox County Sheriff", "Law enforcement", "Lummox County"),
    ("civilization-committee", "Civilization Committee", "Clubs & movements", "Civilization Committee Complex"),
    ("american-rifle-membership", "American Rifle Membership", "Clubs & movements", "Leonida"),
    ("key-lento-development-council", "Key Lento Development Council", "Government agencies", "Key Lento"),
    ("vice-dale-county-transit", "Vice-Dale County Transit", "Public services", "Vice-Dale County"),
    ("von-crastenburg-family", "Von Crastenburg family", "Corporate factions", "Leonida"),
    ("vice-dale-ocean-rescue", "Vice-Dale Ocean Rescue", "Emergency services", "Vice-Dale County"),
    ("fast-pass-ems", "Fast Pass EMS", "Emergency services", "Leonida"),
    ("kelly-county-fire-rescue", "Kelly County Fire Rescue", "Emergency services", "Kelly County"),
    ("mariana-county-fire-rescue", "Mariana County Fire Rescue", "Emergency services", "Mariana County"),
    ("vice-dale-fire-rescue", "Vice-Dale Fire Rescue", "Emergency services", "Vice-Dale County"),
    ("leonard-county-fire-rescue", "Leonard County Fire Rescue", "Emergency services", "Leonard County"),
    ("lummox-emergency-services", "Lummox Emergency Services", "Emergency services", "Lummox County"),
    ("vice-city-hospital", "Vice City Hospital", "Emergency services", "Vice City"),
]

FRONTS = {"Biker Hideout", "Illegal Sneaker Trade", "Backroom Weed Front",
          "Cigar Import Front", "Exotic Animals Front", "Gas Station Meth Front"}
# In-game map-card estimates (gross take, not net profit or guaranteed cash).
ESTIMATES = {
    "Fishing Shacks": (4000, 16000, "High"),
    "Sunrise RV Park": (23800, 42200, "High"),
    "Kingpin Bowling": (15100, 25600, "High"),
    "June Warehouse": (5800, 10200, "High"),
    "La Cascara Motel": (21600, 47200, "High"),
    "Brooks Boatworks": (36100, 42600, "High"),
    "Palmer Fishing Warehouse": (14400, 22600, "High"),
    "Irons Building Supply": (9400, 24600, "High"),
    "Sound4Sond Studio": (8000, 18800, "High"),
    "JanJak's Garage": (14300, 22000, "High"),
    "Casa Guardia": (19400, 27000, "High"),
    "Exotic Animals Front": (5000, 7000, "Medium"),
    "Slator Towing Inc": (5500, 7500, "High"),
    "Chatfield Storage & Logistics": (5500, 6500, "High"),
    "Leonida Carrier Warehouse": (12000, 13000, "High"),
    "Cigar Import Front": (9500, 10500, "Low"),
    "Gas Station Meth Front": (8100, 14400, "Low"),
    "Backroom Weed Front": (7000, 13500, "Low"),
    "Carter Mining Boathouse": (18000, 37000, "High"),
}
SECURITY = {
    "Watson Bay Safehouse": "High", "Hog Stars Garage": "High",
    "Farm Fix Meth Lab": "High", "Biker Hideout": "High",
    "La Perle Trap House": "High", "Parlor Apartments": "High",
    "Illegal Sneaker Trade": "Low", "Kamar Devon Community Center": "High",
    "Southside Trap House": "Medium", "Illegal Goods Store": "High",
    "Saber Shipping Yard": "High", "Saber Shipping Facility": "High",
    "Vespucci Mansion": "High", "Industrial Weed Grow": "High",
    "Mill Station Radar Base": "High", "Walker Farm": "High", "Ocean Beach Lab": "Medium",
}
# Short original paraphrases of the source's game-text descriptions.
DESCRIPTIONS = {
    "Biker Hideout": "A motorcycle bar near Lake Leonida.",
    "Farm Fix Meth Lab": "A rural drug laboratory outside Belville.",
    "Hog Stars Garage": "A garage behind the Big Joe's car wash in Ambrosia.",
    "Irons Building Supply": "A sizeable site near a scrapyard.",
    "Casa Guardia": "An aging property in Little Cuba.",
    "Saber Shipping Facility": "Industrial freight premises in Balsero.",
    "Saber Shipping Yard": "A Little Cuba boatyard.",
    "Fishing Shacks": "A cluster of island buildings used for smuggling.",
    "Manatee Motel": "An abandoned-looking motel beside the wildlife reserve.",
    "Sunrise RV Park": "A trailer park beside Cottonmouth Lake.",
    "Brooks Boatworks": "A maritime business in Port Gellhorn.",
    "June Warehouse": "A storage site associated with the illicit pill trade.",
    "Kingpin Bowling": "A disused bowling alley.",
    "La Cascara Motel": "A run-down Port Gellhorn motel.",
    "Stash House": "A small Port Gellhorn residence.",
    "Watson Bay Safehouse": "An isolated cartel property.",
    "M7 Compound": "A vehicle scrapyard near Hamlet, also called Nova Auto.",
    "Weed Grow": "A woodland growing site outside Millport.",
    "Kamar Devon Community Center": "A Southside community building.",
    "JanJak's Garage": "An old repair shop in La Perle.",
    "La Perle Trap House": "A residential property in La Perle.",
    "Parlor Apartments": "A Rockridge apartment block.",
    "Sound4Sond Studio": "A recording studio in Stockyard; some sources spell it Sound4Sound.",
    "Cigar Import Front": "A commercial front associated with a La Perle liquor shop.",
    "Exotic Animals Front": "A Key Lento storefront.",
    "Gas Station Meth Front": "A filling station in Emerald Springs.",
    "Industrial Weed Grow": "A factory site in northern Mariana County.",
    "Leonida Carrier Warehouse": "A secure freight storage site in Balsero.",
    "Ocean Beach Lab": "A drug laboratory in Ocean Beach.",
    "Slator Towing Inc": "A towing business in Salton.",
    "Walker Farm": "An isolated agricultural property near Frogswater.",
}
MAP_PINS = {
    "Casa Guardia": "https://www.gtasixmap.com/?marker=ign-1091978",
    "Cigar Import Front": "https://www.gtasixmap.com/?marker=ign-1091990",
    "JanJak's Garage": "https://www.gtasixmap.com/?marker=ign-1091969",
    "Leonida Carrier Warehouse": "https://www.gtasixmap.com/?marker=ign-1091982",
    "Parlor Apartments": "https://www.gtasixmap.com/?marker=ign-1091971",
    "Saber Shipping Facility": "https://www.gtasixmap.com/?marker=ign-1091977",
    "Saber Shipping Yard": "https://www.gtasixmap.com/?marker=ign-1091976",
    "Backroom Weed Front": "https://www.gtasixmap.com/?marker=ign-1091983",
    "Brooks Boatworks": "https://www.gtasixmap.com/?marker=ign-1091955",
    "June Warehouse": "https://www.gtasixmap.com/?marker=ign-1091959",
    "Kingpin Bowling": "https://www.gtasixmap.com/?marker=ign-1091956",
    "La Cascara Motel": "https://www.gtasixmap.com/?marker=ign-1091957",
    "Stash House": "https://www.gtasixmap.com/?marker=ign-1091958",
    "Illegal Goods Store": "https://www.gtasixmap.com/?marker=ign-1091975",
    "Kamar Devon Community Center": "https://www.gtasixmap.com/?marker=ign-1091973",
    "Slator Towing Inc": "https://www.gtasixmap.com/?marker=ign-1091979",
    "Southside Trap House": "https://www.gtasixmap.com/?marker=ign-1091974",
    "Illegal Sneaker Trade": "https://www.gtasixmap.com/?marker=ign-1091972",
    "La Perle Trap House": "https://www.gtasixmap.com/?marker=ign-1091968",
    "Sound4Sond Studio": "https://www.gtasixmap.com/?marker=ign-1091970",
    "Mill Station Radar Base": "https://www.gtasixmap.com/?marker=ign-1091986",
    "Palmer Fishing Warehouse": "https://www.gtasixmap.com/?marker=ign-1091962",
    "Watson Bay Safehouse": "https://www.gtasixmap.com/?marker=ign-1091963",
    "Manatee Motel": "https://www.gtasixmap.com/?marker=ign-1091953",
    "Sunrise RV Park": "https://www.gtasixmap.com/?marker=ign-1091952",
    "Hog Stars Garage": "https://www.gtasixmap.com/?marker=ign-1091964",
    "Irons Building Supply": "https://www.gtasixmap.com/?marker=ign-1091965",
    "Gas Station Meth Front": "https://www.gtasixmap.com/?marker=ign-1091984",
    "Walker Farm": "https://www.gtasixmap.com/?marker=ign-1091989",
    "Farm Fix Meth Lab": "https://www.gtasixmap.com/?marker=ign-1091966",
    "Industrial Weed Grow": "https://www.gtasixmap.com/?marker=ign-1091981",
    "Fishing Shacks": "https://www.gtasixmap.com/?marker=ign-1091954",
    "M7 Compound": "https://www.gtasixmap.com/?marker=ign-1091960",
    "Exotic Animals Front": "https://www.gtasixmap.com/?marker=ign-1091987",
    "Biker Hideout": "https://www.gtasixmap.com/?marker=ign-1091967",
    "Ocean Beach Lab": "https://www.gtasixmap.com/?marker=ign-1091991",
    "Carter Mining Boathouse": "https://www.gtasixmap.com/?marker=ign-1091988",
    "Vespucci Mansion": "https://www.gtasixmap.com/?marker=ign-1091980",
    "Weed Grow": "https://www.gtasixmap.com/?marker=ign-1091961",
    "Chatfield Storage & Logistics": "https://www.gtasixmap.com/?marker=ign-1091985"
}
RELATIONS = {
    "kingfishers": [("Rival", "brian-heder-network"), ("Rival", "brian-heder")],
    "brian-heder-network": [("Rival", "kingfishers"), ("Rival", "final-chapter"), ("Ally", "raul-bautista-crew"), ("Leader", "brian-heder"), ("Associate", "jason-duval"), ("Associate", "cal-hampton")],
    "final-chapter": [("Rival", "thrillbilly-mud-club"), ("Rival", "brian-heder-network")],
    "thrillbilly-mud-club": [("Rival", "final-chapter")],
    "guardia-brothers": [("Reported affiliation", "la-polilla-negra"), ("Rival", "raul-bautista-crew")],
    "la-polilla-negra": [("Reported affiliation", "guardia-brothers"), ("Heist conflict", "raul-bautista-crew"), ("Dialogue reference", "perros-malos")],
    "raul-bautista-crew": [("Leader", "raul-bautista"), ("Rival", "kordell-grant-crew"), ("Rival", "guardia-brothers"), ("Heist conflict", "la-polilla-negra"), ("Associate", "jason-duval"), ("Associate", "lucia-caminos")],
    "kordell-grant-crew": [("Rival", "raul-bautista-crew")],
    "san4san": [("Business connection", "boobie-ike-empire"), ("Conflict", "mendez-team")],
    "boobie-ike-empire": [("Leader", "boobie-ike"), ("Associate", "dre-quan-priest"), ("Business connection", "san4san"), ("Investment", "only-raw-records-crew"), ("Associate", "tyrone-russo-network")],
    "only-raw-records-crew": [("Executive", "dre-quan-priest"), ("Backer", "boobie-ike"), ("Artists", "real-dimez"), ("Conflict", "cash-city")],
    "cash-city": [("Conflict", "only-raw-records-crew")],
    "mendez-team": [("Conflict", "san4san"), ("Affiliation", "vice-city-police-department")],
    "albanian-mob": [("Reported connection", "giorgio-gallo-network"), ("Reported connection", "niko-bellic")],
    "giorgio-gallo-network": [("Reported connection", "albanian-mob"), ("Reported connection", "ndrangheta-mob")],
    "m7": [("Story connection", "lucia-caminos"), ("Story connection", "mia-caminos")],
    "perros-malos": [("Dialogue reference", "la-polilla-negra")],
}

def enrich_gangs(entries, record):
    by_slug = {e["slug"]: e for e in entries}
    paths = {e["path"] for e in entries}
    def add(slug, title, group, territory, summary, sources, facts):
        path = "/gangs/" + slug
        if path in paths:
            return
        if slug in by_slug:
            slug = "faction-" + slug
        assert slug not in by_slug
        e = record("gangues", slug, title, summary, "crew", group, "community",
                   path=path, published=True, retired=False, checked_at="2026-12-03",
                   order=len(entries), sources=sources,
                   facts=[["Territory / jurisdiction", territory]] + facts,
                   items=[], spoiler=False)
        entries.append(e)
        by_slug[slug] = e
        paths.add(path)
        return e
    for slug, title, group, area in INSTITUTIONS:
        add(slug, title, group, area,
            "Named in the community faction directory. Exact staffing, leadership and operational role remain unverified.",
            [FACTION_SOURCE], [["Evidence", "Community directory; no independent game test"], ["Classification", group]])
    dr = add("drumboyz", "Drumboyz", "Street gang", "Belville, Leonard County",
             "GTA Town identifies a money spot in Belville under the name Drumboyz. A British origin is reported but not independently established.",
             [DRUM_SOURCE], [["Status", "Map reference; not one of the nine standard tracked groups"], ["Leadership", "Unknown"]])
    if dr:
        dr["gang_reference_map"] = DRUM_MAP
    for e in entries:
        if e["category"] != "gangues":
            continue
        if "gang_standard_operations" in e:
            e["sources"] = list(dict.fromkeys(e["sources"] + [OP_SOURCE, MAP_SOURCE, VALUE_SOURCE]))
            intel = {}
            for row in e.get("gang_loot", []):
                site = row[0]
                bonus = len(row) > 4 and row[4] is True
                item = {"type": "Front" if site in FRONTS else "Compound",
                        "edition": "Ultimate Edition" if bonus else "Standard",
                        "description": DESCRIPTIONS.get(site),
                        "map_url": MAP_PINS.get(site),
                        "map_directory": MAP_SOURCE,
                        "map_accuracy": "External community marker; approximate, not official coordinates",
                        "security": SECURITY.get(site),
                        "safe_note": "Reported code; check the in-game clue if it differs. Some safes have variable codes."}
                if site in ESTIMATES:
                    low, high, security = ESTIMATES[site]
                    item.update(take_min=low, take_max=high, security=security)
                intel[site] = item
            e["gang_operation_intel"] = intel
            e["gang_emblem_status"] = "No independently matched emblem image in this catalogue."
            if e["slug"] == "kingfishers":
                e["gang_unavailable_operations"] = [{
                    "name": "Kingfishers Stilt House", "type": "Compound",
                    "status": "Game-table entry reported by GTADB; possibly cut, no confirmed playable location.",
                    "source": OP_SOURCE}]
        links = []
        for relation, target in RELATIONS.get(e["slug"], []):
            found = by_slug.get(target)
            if found and found.get("published"):
                links.append({"label": relation, "title": found["title"], "path": found["path"]})
        if links:
            e["gang_connections"] = links
    guide = by_slug["gang-research-notes"]
    guide["facts"] += [
        ["Operation classification", "33 compounds and 6 fronts count towards standard completion; the Ultimate bonus is separate."],
        ["Completion weight", "3% reported by community completion guides."],
        ["Partner challenge", "25 joint operation clears unlock the Pinhole visual filter (community report)."],
        ["Discovery", "Operations may be revealed by proximity, story contacts or overheard conversations."],
        ["Contact reference", "Dunk may provide a separate pill-related robbery tip; not every operation has a documented contact."],
        ["Safe codes", "Reported combinations may differ; verify local clues in game."],
        ["Economic simulation", "On 3 December 2026 TechRadar published Steven Messinger's description of Rockstar's mapped narcotics distribution system. This does not establish a player-controlled empire."],
        ["Statistics", "Discovery and completion are tracked in the game. The companion tracks personal clears and partner clears locally; it does not read console statistics."],
        ["Map evidence", "External community map links are not precise coordinates on the companion's illustrative atlas."],
    ]
    guide["sources"] = list(dict.fromkeys(guide["sources"] + [
        OP_SOURCE, MECHANICS_SOURCE, NETWORK_SOURCE, "https://gta6.house/library/activities/gang-operations",
        "https://gta.guide/gta-6/guides/all-gang-hideouts",
        "https://steamcommunity.com/sharedfiles/filedetails/?id=3846551457"]))
    standard = [item for e in entries for item in e.get("gang_operation_intel", {}).values() if item["edition"] == "Standard"]
    assert len(standard) == 39
    assert len(MAP_PINS) == 40
    assert all(item["map_url"] for e in entries for item in e.get("gang_operation_intel", {}).values())
    assert sum(i["type"] == "Front" for i in standard) == 6
    assert sum(i["type"] == "Compound" for i in standard) == 33
    assert len({e["slug"] for e in entries}) == len(entries)
    assert all(i["take_min"] <= i["take_max"] for e in entries for i in e.get("gang_operation_intel", {}).values() if "take_min" in i)
    return entries
