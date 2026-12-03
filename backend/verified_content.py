"""Source-backed publication layer. Source observations: 3 December 2026.
Primary: Rockstar VI / Only in Leonida; PlayStation GTA VI product page.
Secondary: GTA Town section pages and GTABase /gta-6/vehicles.
Secondary reports are attributed, never promoted to official confirmation.
"""
CHECKED = "2026-12-03"
RS = "https://www.rockstargames.com/VI/only-in-leonida"
PS = "https://www.playstation.com/en-us/games/grand-theft-auto-vi/"
GT = "https://gtatown.com"
GB = "https://www.gtabase.com/gta-6/vehicles"


def publish_records(records, record, slugify):
    result = {}
    # Keep old bookmarks resolvable, but do not publish invented examples.
    for entry in records:
        if entry["verified"] in ("reference", "editorial"):
            entry.update(published=True, checked_at=CHECKED)
            if entry["category"] == "personagens":
                entry.update(verified="official", sources=[RS])
            elif entry["category"] == "mapa":
                entry.update(verified="official", sources=[RS])
            elif entry["verified"] == "reference":
                entry["verified"] = "community"
            result[entry["slug"]] = entry
        else:
            result[entry["slug"]] = {**entry, "published": False, "retired": True, "verified": "archived", "summary": "This record was removed from the public catalogue because its claims could not be verified. Your saved reference is preserved. Browse the source-backed directory for current information.", "items": [], "facts": [], "sources": [], "total": 0}

    def put(category, slug, title, summary, source, image="guide", group="Reference", official=False, **kw):
        result[slug] = record(category, slug, title, summary, image, group, "official" if official else "community", sources=source if isinstance(source,list) else [source], published=True, checked_at=CHECKED, **kw)

    for name, role, summary in [
        ("Real Dimez", "Rap duo", "Bae-Luxe and Roxy are the duo Real Dimez, featured in Rockstar's character presentation alongside the Only Raw Records storyline."),
    ]:
        put("personagens",slugify(name),name,summary,RS,"style","Supporting cast",True,path="/characters/real-dimez",subtitle=role,region="vice-city")

    vehicles = [
        ("andrew-nodes-thrax", "Andrew Node's Thrax", "Super", "Truffade", 9.2),
        ("seaspray-emerus", "Seaspray Emerus", "Super", "Progen", 8.9),
        ("honeycomb-emerus", "Honeycomb Emerus", "Super", "Progen", 8.9),
        ("black-widow-emerus", "Black Widow Emerus", "Super", "Progen", 8.9),
        ("thrax", "Truffade Thrax", "Super", "Truffade", 8.7),
        ("emerus", "Progen Emerus", "Super", "Progen", 8.3),
        ("vitello", "Pegassi Vitello", "Super", "Pegassi", 8.2),
        ("comet-s2", "Pfister Comet S2", "Sports", "Pfister", 7.7),
        ("gauntlet-hellfire", "Bravado Gauntlet Hellfire", "Muscle", "Bravado", 7.8),
        ("tempesta", "Pegassi Tempesta", "Super", "Pegassi", 7.6),
        ("carbon-rs", "Nagasaki Carbon RS", "Motorcycle", "Nagasaki", 6.7),
        ("alvino-v1", "Principe Alvino V1", "Motorcycle", "Principe", 6.9),
        ("95-grotti-cheetah", "'95 Grotti Cheetah", "Super", "Grotti", 6.6),
        ("shitzu-squalo", "Shitzu Squalo", "Boat", "Shitzu", None),
        ("73-bf-injection", "'73 BF Injection", "Off-road", "BF", None),
    ]
    for slug,title,group,maker,speed in vehicles:
        put("veiculos-armas",slug,title,f"{title} is listed in the community vehicle database under {group}. Class and manufacturer are documented by GTA Town; available speed ratings are attributed to GTABase, not measurements made by this companion.",[GB,GT+"/garage/vehicles"],"boat" if group=="Boat" else "car",group,path=f"/vehicles/{slug}",kind="vehicles",manufacturer=maker,stats={"Speed rating / 10":speed},facts=[["Manufacturer",maker],["Class",group],["Speed rating",str(speed)+" / 10 (GTABase)" if speed is not None else "Not documented in checked source"]])

    weapons = [("Island Poacher FF-50",8.5,9.0,8.5),("Firebreak SM-69",6.8,9.2,9.8),("Gun Nut SMS-01",6.8,9.4,9.2),("Cruel Huntsman's SM-69",6.8,9.2,9.2),("Fincredible Laird 350",6.5,9.2,9.4)]
    for title,damage,accuracy,rng in weapons:
        slug=slugify(title)
        put("veiculos-armas",slug,title,f"GTA Town lists {title} in its sniper category. Its database reports damage {damage}, accuracy {accuracy} and range {rng} on its rating scale. These are attributed database ratings, not independent tests.",GT+"/garage/weapons","crew","Sniper",path=f"/weapons/{slug}",kind="weapons",stats={"Damage rating / 10":damage,"Accuracy rating / 10":accuracy,"Range rating / 10":rng},facts=[["Type","Sniper"],["Rating source","GTA Town"]])

    for title,group,damage,accuracy in [
        ('Black Eagle Import Kalinga','Pistol',7.0,4.2),
        ('Kingfishers Akulus','Revolver',7.0,5.3),
        ('Baseball Bat','Melee',None,None),
        ('AdB M350','Firearm',6.5,3.0),
    ]:
        slug=slugify(title)
        put('veiculos-armas',slug,title,f"GTA Town lists {title} in its {group.lower()} class. Numerical values, where present, are ratings from that database, not independent performance tests.",GT+f'/garage/weapons/{slug}','crew',group,path=f'/weapons/{slug}',kind='weapons',stats={'Damage rating / 10':damage,'Accuracy rating / 10':accuracy},facts=[['Class',group],['Rating source','GTA Town']])

    chapter_names=["Just Like Paradise","Paradise Lost","Tits Ass Drug Money","Vice City, Baby!","Top of the World, Ma"]
    legacy_chapters=[e for e in records if e["category"]=="missoes"]
    for n,(title,total) in enumerate(zip(chapter_names,[22,13,25,25,7]),1):
        old=legacy_chapters[n-1]
        put("missoes",old["slug"],title,f"GTA Town's walkthrough organizes this as chapter {n}, with {total} story missions. This companion's counter follows that source's structure; it is not a live game-save connection.",GT+"/walkthrough","crew",f"Chapter {n}",path=f"/missions/chapter-{n}",chapter=n,spoiler=True,total=total,items=[],region=old.get("region"))
    put("story-missions","gone-fishing","Gone Fishing","The trophy guide links completion of Gone Fishing to Just Like Paradise. The chapter-one walkthrough describes time with Cal, fishing and returning home.",[GT+"/walkthrough/chapter-1",GT+"/track/trophies"],"boat","Chapter 1",path="/missions/gone-fishing",chapter=1,spoiler=True,items=["Meet Cal and follow the current story objective.","Use the source walkthrough for the detailed sequence."])

    for title,character in [("Search for the Skunk Ape","Kirk"),("Get Shirley's Rum","Shirley"),("Catch a Bigger Fish","Cal Hampton"),("Defeat Satan","Circles of Hell")]:
        slug=slugify(title)
        put("side-missions",slug,title,f"GTA Town's side-mission directory lists {title}, associated with {character}. Exact triggers and rewards are not provided in the checked excerpt and are not invented here.",GT+"/track/side-missions","guide","Side stories",spoiler=True,facts=[["Associated character or activity",character]])

    props=[("Mitchel Auto Center","$4,000–$5,000","Route 628, east of Port Gellhorn","port-gellhorn"),("Persistence Road Garage","$7,600–$9,500","West Belville",None),("7th Avenue Garage","$12,000–$15,000","Salton, east of Vice City International Airport","vice-city"),("Store 'N' Bolt","$16,800–$21,000","North Ambrosia","ambrosia"),("Wyatt Motors","$21,600–$27,000","Allied Crystal, Ambrosia","ambrosia")]
    for title,price,location,region in props:
        put("propriedades",slugify(title),title,f"GTA Town lists a one-vehicle garage at {location}, with a reported price range of {price}. Prices are source observations, not live purchase offers.",GT+"/properties","property","Garage",path="/properties/"+slugify(title),region=region,facts=[["Capacity","1 vehicle"],["Reported price",price],["Location",location]])
    put("propriedades","jasons-safehouse","Jason's safehouse","Rockstar's Brian Heder profile describes Brian renting a property to Jason in the Keys. This character detail does not establish a sale price or player-purchase option.",RS,"boat","Safehouse",True,path="/properties/jasons-safehouse",region="leonida-keys",facts=[["Associated characters","Jason Duval; Brian Heder"],["Region","Leonida Keys"]])

    for title,description in [("Vice Got a Price!","Earn the other 54 trophies."),("Just Like Paradise","Complete Gone Fishing."),("A Long Road","Attain 100% completion."),("Cunning Stunts","Complete 250 stunts.")]:
        old=next(e for e in records if e["category"]=="trofeus" and e["title"]==title)
        put("trofeus",old["slug"],title,description,GT+"/track/trophies","hero",old["tier"],path="/trophies/"+old["slug"],tier=old["tier"],spoiler=title=="Just Like Paradise")

    for title,group,location,region in [("Albino American Alligator","Reptiles","Hamlet","grassrivers"),("American Black Bear","Hunting","Mount Kalaga","mount-kalaga"),("Atlantic Spanish Mackerel","Fishing","Key Lento","leonida-keys"),("Green Iguana","Reptiles","Millport",None),("Humpback Whale","Marine mammals","Lummox County",None),("Wild Boar","Hunting","Mount Kalaga","mount-kalaga")]:
        put("wildlife",slugify(title),title,f"GTA Town's wildlife directory records {title} at {location}. This is an attributed sighting area, not a guaranteed spawn or precise map coordinate.",GT+"/wildlife","wild",group,region=region,facts=[["Reported area",location],["Group",group]])

    for title,price in [("Body Armor","$250–$275"),("Neck Gaiter","$35–$40"),("Bandana","$23–$75"),("Vice City Graphic Tank","$39–$42")]:
        slug=slugify(title)
        put("style",slug,title,f"GTA Town's clothing catalogue lists {title}, with a reported price range of {price}. Consult the source for character, variant and shop-specific availability.",GT+"/style/clothes","style","Clothing",path=f"/style/outfits/{slug}",facts=[["Reported price range",price],["Source category","Clothing"]])
    for title in ["Nifty Threads Island Wear","Bargain World","Aline's Thrift Store","Dr Froogal","MID","Eris","Stock 305","This / That","Endzone"]:
        slug=slugify(title)
        put("style-stores",slug,title,f"{title} is listed among the stores in GTA Town's style directory. This page does not assume that every store sells every clothing category.",GT+"/style","property","Style stores",path=f"/style/stores/{slug}")
    for title in ["Eris","MID","Heat","Slinger","Santo Capra","Drip Drops","Bigness","Shodi"]:
        put("brands",slugify(title),title,f"{title} appears in GTA Town's style brand directory. Browse the linked source for its catalogue; prices and item counts are not inferred here.",GT+"/style","style","Fashion")
    for title in ["Vapid","Grotti","Pfister","Pegassi","Progen","Nagasaki"]:
        put("brands",slugify(title),title,f"{title} is represented in the community vehicle directory. Related vehicle records in this companion cite GTA Town and GTABase.",[GT+"/garage/vehicles",GB],"car","Automotive")

    for title,host,genre in [("AfroBank FM","Burna and Palmsy","Afrobeats, highlife"),("Back Country Radio","MW","Outlaw country"),("CircoLoco Records Radio","DJ Seth and DJ Antonio","House, techno"),("Cocoteo FM","El Martillo and La Gata","Reggaeton, dembow"),("Dirty South Classics","Trick Daddy and Trina","Southern rap"),("Emotion 98.3","Doug Van Dyke","Soft rock, ballads"),("Flash FM","Robyn and Alex","Pop"),("Honey FM","Chilli and T-Boz","R&B"),("Radio On-U","Adrian Sherwood","Reggae, dub"),("V-Rock","The Buck and Skipper McD","Classic rock"),("Vice City FM","DJ Al and Madame Brigitte","80s pop"),("Worldwide FM","Gilles Peterson","Jazz, soul, house")]:
        put("radio",slugify(title),title,f"GTA Town's radio directory lists {title}, presented by {host}, covering {genre}. No music is streamed by this companion.",GT+"/radio","hero",genre,facts=[["Reported host",host],["Genre",genre]])

    for slug,title,code,requirement in [("cheat-1","$250,000","U R D L U L D R","Make $250,000 from fenced goods."),("cheat-drunk","Drunk","U L R U U L R U L R","Spend $2,500 on alcohol."),("cheat-3","Raise Heat Level","L D R D U D U","Lose a 3-star wanted level 25 times.")]:
        put("guias",slug,title,"GTA Town reports this input sequence and unlock condition. Its guide says to hold L1 + R1 before the D-pad input, and that saving is disabled while cheats are active. These inputs have not been tested by this companion.",GT+"/cheats","guide","Cheats",path=f"/cheats/{slug}",code=code.split(),items=[requirement,"Check the platform instructions in the source before entering the sequence.","Use a separate save; do not assume progress while cheating will persist."])

    for slug,title,description in [("literal-easter-egg-on-the-radio-tower","Eggs on a radio tower","GTA Town describes painted eggs in a nest at the top of a tower and a reaction when one is thrown."),("influencer-at-the-top-of-a-radio-tower","A tower-top content creator","GTA Town describes a content creator at the top of a tower and an interaction prompt."),("snake-in-the-boot-of-the-tribute-car","A surprise in the trunk","GTA Town reports a snake emerging from the trunk of a tribute car.")]:
        put("secrets",slug,title,description+" The exact location is not present in the checked excerpt; no coordinate is fabricated.",GT+"/secrets","boat","Easter eggs",spoiler=True)

    put("noticias","lancamento-gta-vi","GTA VI on PlayStation 5","PlayStation's official GTA VI product page lists a November 19, 2026 release date, single-player offline play, Remote Play support and DualSense features. Store information can vary by region.",PS,"duo","Official product information",True,path="/news/lancamento-gta-vi",date="2026-11-19",facts=[["Platform","PlayStation 5"],["Players","1"],["Offline play","Supported"]])
    put("noticias","edition-reference","Standard and Ultimate: official store reference","The US PlayStation product page lists Standard Edition at $79.99 and Ultimate Edition at $99.99. These are a dated US-store observation, not a universal or live price.",PS,"hero","Official product information",True,path="/news/edition-reference",date=CHECKED)

    # Useful factual explainers for areas where checked sources do not supply item-level data.
    topics = [
        ("collectibles","collectible-directory","How collectible tracking is organized",GT+"/collectibles","GTA Town separates collectible sets from its master completion checklist. This companion does not infer set totals or completion quotas when the retrieved source does not expose them.","boat","Overview"),
        ("wildlife","birdwatching-sources","Birdwatching reference desk",RS,"Rockstar presents Grassrivers as part of Leonida's natural landscape. A species-level bird list was not established by the primary material checked for this page.","wild","Birds"),
        ("wildlife","legendary-source-status","Legendary wildlife: evidence status",GT+"/wildlife","The checked wildlife excerpt identifies a rare albino American alligator, but does not establish an official legendary-animal tier. Rarity and a legendary game mechanic are not interchangeable.","wild","Legendary"),
        ("wildlife","target-deck-status","Target decks: source status",GT+"/wildlife","The checked wildlife directory does not provide a verified target-deck checklist. Use personal notes for observations rather than assuming a collectible system exists.","wild","Target decks"),
        ("style","tattoo-directory","Tattoo reference desk",GT+"/style","GTA Town groups tattoos under Hair & beauty. Specific tattoo names and prices were not exposed in the checked page, so none are invented here.","style","Tattoos"),
        ("style","hairstyle-directory","Hairstyle reference desk",GT+"/style","GTA Town groups hair customization under Hair & beauty. A named hairstyle list was not established by the retrieved material.","style","Hairstyles"),
        ("gangues","crew-background","The criminal networks of Leonida",RS,"Rockstar describes Jason's work for local drug runners, Brian's smuggling business and Raul's bank-robbing experience. These profiles establish criminal networks, not a verified checklist of gang operations.","crew","Background"),
        ("robberies","raul-bank-robberies","Raul Bautista and bank robberies",RS,"Rockstar explicitly introduces Raul as an experienced bank robber looking for talent willing to take risks. The profile does not provide a complete mission list or reward table.","crew","Background"),
        ("activities","activity-directory","Beyond the main story",GT,"GTA Town's navigation groups races, golf and pool under Activities. This companion separates these community references from official platform and story information.","boat","Overview"),
        ("challenges","cheat-unlock-challenges","Challenges tied to reported cheats",GT+"/cheats","The checked cheat guide ties unlocks to objectives such as earning from fenced goods, spending on alcohol and escaping wanted levels. Source-reported conditions are shown on the individual cheat pages.","guide","Guide"),
        ("collectibles","hidden-stash-status","Hidden stashes: location evidence",GT,"GTA Town provides a Hidden Stashes section. This companion has not obtained verified individual stash coordinates and does not place invented stash markers on its illustrated map.","boat","Stashes"),
        ("collectibles","card-directory-status","Collectible cards: source status",GT,"GTA Town has a dedicated Collectible Cards directory. Its navigation count and completed-set requirements are different measurements; this companion does not treat them as interchangeable.","style","Cards"),
    ]
    for c,s,title,source,summary,image,group in topics:
        put(c,s,title,summary,source,image,group)
        if c=="style": result[s]["path"]="/style/outfits/"+s
        if c=="gangues": result[s]["path"]="/gangs/"+s

    # New public entries replace the source-empty demonstration activities.
    for s in ["coastal-drive","wildlife-spotting","photo-walk","discover-six-regions","build-a-shortlist"]:
        result[s]["published"]=False
        result[s]["retired"]=True
    for county,region,names in [
        ('vice-dale','vice-city',['Ocean Beach East','Ocean Beach West','Downtown','Hamlet','Crosstown','Tequesta']),
        ('mariana','leonida-keys',['Key Lento','Capri','Southern Grassrivers','Watson Bay','Goose Key','Leonida Bay']),
    ]:
        for name in names:
            slug=f'{county}-{slugify(name)}'
            put('districts',slug,name,f"GTA Town's location directory lists {name} under {county.replace('-', ' ').title()}. This companion links the source rather than inventing street boundaries, GPS coordinates or complete point-of-interest counts.",GT+f'/locations/{county}/{slugify(name)}','map','Districts',path=f'/locations/{county}/{slugify(name)}',region=region,facts=[['Source area',county.replace('-',' ').title()],['Map accuracy','Approximate regional illustration only']])

    editorial_updates={
        'como-introduzir-cheats': 'The checked GTA Town guide describes holding L1 + R1 before entering a D-pad sequence. Its reported unlock conditions and saving restrictions should be read before using a code.',
        'are-cheats-tested': 'No. The codes in the current catalogue are attributed to GTA Town and have not been independently tested by this companion. Platform instructions and restrictions are shown with the source.',
        'what-do-labels-mean': 'Official source means publisher or platform material. Community source means attributed third-party reporting. Companion guide means original instructions for this website. Withdrawn records are not part of the public catalogue.',
        'requisitos-100': 'Your dashboard averages five personal tracker groups. It is not the official game percentage or a connection to your console save.',
        'radio-and-music': 'The radio directory lists stations, hosts and genres reported by GTA Town. No audio is hosted or streamed here.',
    }
    for slug,summary in editorial_updates.items():
        result[slug]['summary']=summary
        if slug=='requisitos-100':result[slug]['items']=['Use the checklist to track source-backed entries.','Chapter counters use the totals reported by the source walkthrough.','Export your local save from Progress before switching devices.']
        if slug=='como-introduzir-cheats':
            result[slug]['items']=['Check the platform instructions in GTA Town’s cheat guide.','Complete the source-reported unlock condition, if applicable.','The guide reports that saving is disabled while cheats are active. These codes are not independently tested here.']
            result[slug]['sources']=[GT+'/cheats']
            result[slug]['verified']='community'
        if slug=='radio-and-music':result[slug]['items']=['Open a station dossier for its reported host and genre.','Follow its source link for more detail.','This companion does not stream music or imply a license to reuse recordings.']
    for idx,entry in enumerate(result.values()):
        entry["order"]=idx
    return list(result.values())
