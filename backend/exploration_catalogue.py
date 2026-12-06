"""Reconcile reading titles and meditation sessions with existing map dossiers."""
import re
from mission_guides import add_evidence

BASE = "https://www.powerpyx.com/gta-6-"
READ = BASE + "all-magazines-books-comics-locations/"
SWAP = BASE + "all-book-swap-locations/"
MED = BASE + "all-meditation-spot-locations/"
COMPLETE = BASE + "100-completion-checklist-guide/"
READ_GUIDE = "reading-checklist-roadmap"
MED_GUIDE = "meditation-roadmap"
TROPHY = "trofeu-positive-mental-attitude"

# The in-game title and a location from firsthand play. Directions are editorial.
READING = """Orca: A Whole Different Animal|Chicky’s Tiki Bar, Southwind; look on a table.
Remote Strike|Southwind; check the lower deck of the dock building northeast of Chicky’s.
Dicked Down in Deep Space|Key Lento; look on an outdoor table at the house east of Coastal Auto Care.
RX Men|Key Lento 24/7, on the reading rack.
Off the Hook|Key Lento 24/7, on the reading rack.
¡Bombazo!|Hamlet 24/7, on the reading rack.
Special Friends Force|Hamlet 24/7, on the reading rack.
Body Copy|Hamlet 24/7, on the reading rack.
Law and Litigation in Leonida|Hamlet; look at the upstairs table in the middle apartment building west of Mariana’s Cafeteria.
Two Pricks in the Bush|Capri; look on the bed in the upstairs bedroom of a house on the northwest road.
Driveshaft|The reading rack at Xero Food Mart in Southside.
Pêche|The reading rack at Xero Food Mart in Southside.
High Rollerz|The gazebo by the northern building at Tequesta Retreat.
Passion B.C.|Check the second-floor motel room east of Fast Cash in Little Cuba.
Ratface|The reading rack at Ron Stop’n’Snack in Little Cuba.
Ashes of Glory|A kitchen table in La Perle, north of Tyrone’s apartment.
Lights, Camera, Affirmative Action|A central office in Stockyard between Lot6 and the speedshop rental.
Children of Wizard Wang|The back of the Dr Froogal shop in Stockyard.
Lethal By Design|An upper-floor bedroom at the apartment building north of the park in Ocean Beach.
Endowed|By the pool at the northernmost Leaf Links house.
Help Me Help You Help Me|A living room north of Peewees in Belville.
The Johnsons|The shelf at Alpha Convenience Store in Gellhorn.
11:59|The reading rack at Eager Beaver Express in Port Gellhorn.
Foiled|The reading rack at Eager Beaver Express in Port Gellhorn.
Manly Gaze|In the back room of the main orchard building at Farmer Scrumpy’s, Manifest Canyon.
The Cowboy’s Prayer is to Die Young|A table in Jacob’s Tavern, Millport.
Trigger Happy|A construction office at the logging camp north of Millport."""

# Only reviewed aliases, no fuzzy join between a spinoff/style unlock and its namesake.
ALIASES = {
 "law-litigation-in-leonida":"Law and Litigation in Leonida",
 "drive-shaft":"Driveshaft",
 "the-cowboys-prayer":"The Cowboy’s Prayer is to Die Young",
 "off-the-hook-americas-no-1-fishing-magazine":"Off the Hook",
 "off-the-hook-3-port-gellhorn":"Off the Hook",
 "high-rollerz-magazine":"High Rollerz",
 "p-che":"Pêche","p-che-69":"Pêche",
}
SWAPS = {
 "book-swap-1-badlands-revenge-fortune-st-south-kelly":("Badlands Revenge: Ride Like Hell","Capri"),
 "book-swap-2-wizards-run-watson-bay":("The Wizard’s Ruin: Loud Clap of the Night","Watson Bay"),
 "book-swap-3-killer-prom-dolphin-dr-mariana-keys":("Killer Prom","Key Lento"),
 "book-swap-4-thighlander-sw-12th-ave-hamlet":("Thighlander: A Tale of True Scotsmen","Southside"),
 "book-swap-5-goodnight-dollface-vice-beach-islands":("Goodnight, Dollface, Goodnight","Vespucci Island"),
 "book-swap-6-outback-gas-junkie-marney-cir-waning-sands":("Outback Gas Junkie","Waning Sands"),
 "book-swap-7-humanity-vs-space-reservoir-st-leonard":("Humanity vs Space","Ambrosia"),
}
MEDS = {
 "jasons-house-meditation":("Jason’s House Meditation","Key Lento. Optional early tutorial on the balcony with Lucia; not required for the trophy.",["Session"]),
 "smooth-sand-meditation":("Smooth Sand Meditation","The sandbar west of Capri; the legacy pin uses the Belpoint area label.",["Jason","Lucia"]),
 "meditation-swamp-buckskin-swamp":("Swamp Meditation","The wooden dock near the lookout in Buckskin Swamp.",["Jason","Lucia"]),
 "meditation-worn-stone-camp-moonflower":("Worn Stone Meditation","Look along the Emerald River at Camp Moonflower.",["Jason","Lucia"]),
 "meditation-red-rocks":("Red Rocks Meditation","Manifest Canyon, near the rail and road crossing. No Hub pin is inferred.",["Jason","Lucia"]),
 "meditation-water-wheel-south-moreau":("Water Wheel Meditation","Find the old wheel on the river at the paper mill in southern Moreau.",["Jason","Lucia"]),
 "meditation-jutting-cliff-mount-kalaga":("Jutting Cliff Meditation","Look near the lookout above the mine in Mount Kalaga National Park.",["Jason","Lucia"]),
 "waterfall-meditation":("Waterfall Meditation","The gameplay guide places the viewpoint northwest of Tallaloko; the legacy pin is labelled Moreau.",["Jason","Lucia"]),
 "meditation-seaside-waning-sands":("Seaside Meditation","A rocky point on the beach east of Waning Sands.",["Jason","Lucia"]),
 "meditation-ascent-mount-kalaga-summit":("Ascent Mountain","The summit stone circle opens after the preceding meditations; look for a new meditation icon.",["Session"]),
}


def enrich_exploration(entries, record, slugify):
    known = {e["slug"]:e for e in entries}
    paths = {e["path"] for e in entries}
    public = {key:e for key,e in known.items() if e.get("published") and not e.get("retired")}

    def update(e, facts, sources, guide, refs=(), **kw):
        e.update(kw)
        e["exploration_guide"] = guide
        e["exploration_refs"] = list(dict.fromkeys(key for key in (guide,*refs) if key != e["slug"]))
        add_evidence(e,facts=facts,sources=sources)

    def create(category, slug, path, title, summary, group, **kw):
        assert slug not in known and path not in paths,(slug,path)
        e = record(category,slug,title,summary,"guide",group,"community",path=path,published=True,
                   spoiler=False,order=920,**kw)
        entries.append(e)
        known[slug] = public[slug] = e
        paths.add(path)
        return e

    def title_key(label):
        label = re.sub(r"^(Book|Magazine):\s*", "", label, flags=re.I)
        label = re.sub(r"\s+(?:#\d+|\((?:book|bar|motel reception|jason's house)\))$", "", label, flags=re.I)
        return slugify(label.replace("Drive Shaft","Driveshaft"))
    matches = {}
    for e in tuple(public.values()):
        if e.get("sub_group")=="Magazine":
            key = title_key(ALIASES.get(e["slug"],e["title"]))
            matches.setdefault(key,[]).append(e)
    title_count = 0
    for line in READING.splitlines():
        title, tip = line.split("|")
        key = title_key(title)
        slug = "reading-"+key
        pins = matches.get(key,[])
        e = create("collectibles",slug,"/collectibles/"+slug,title,"Read one copy of this title in GTA VI to register it once in the Exploration collection.","Reading titles")
        update(e,[("Where to read",tip),("Completion","One unique title. An extra copy of the same title will not increase the count.")],
               [READ,COMPLETE],READ_GUIDE,[x["slug"] for x in pins],reading_set="Magazines, Books & Comics")
        for pin in pins:
            update(pin,[("Reading progress","This is a map record for a copy. Mark the linked title once, not every copy."),
                        ("Alternate reading spot",tip)],[READ],READ_GUIDE,[slug])
        title_count += 1
    assert title_count==27
    for slug,(title,area) in SWAPS.items():
        update(public[slug],[("Book title (gameplay guide)",title),("Gameplay area",area),
                            ("To register","Read the book at this Little Library. Count it once toward the combined goal of 30 across both groups.")],
               [SWAP,COMPLETE],READ_GUIDE,reading_set="Book Swaps")
    for e in tuple(public.values()):
        if e.get("sub_group")=="Magazine" and re.match(r"^(styling magazine|tattoo magazine|.+tattoo book)",e["title"],flags=re.I):
            update(e,[("Reading goal","Style and tattoo unlocks belong to a separate style system; do not mark them as unique reading titles.")],
                   [READ],READ_GUIDE)

    for slug,(title,tip,slots) in MEDS.items():
        e = public.get(slug)
        if e is None:
            e = create("collectibles",slug,"/collectibles/"+slug,title,tip,"Meditation spot")
        second = "Complete separately as Jason and as Lucia." if len(slots)==2 else "Mark this as a single session if it registered in your game."
        update(e,[("Gameplay location",tip),("Sessions",second)],[MED,COMPLETE],MED_GUIDE,[TROPHY],meditation_slots=slots)
    assert sum(len(s) for _,_,s in MEDS.values())==18
    update(public["meditation-spot"],[("Checklist scope","This map marker lacks a confirmed match to the named meditation roster. It does not count as an extra session.")],[MED],MED_GUIDE)
    update(public[TROPHY],[("Tutorial","The gameplay walkthrough reports that the chapter-one balcony lesson is not required for the trophy. If skipped, look for Learn to Meditate Together once both characters are playable."),
                          ("Separate completion goal","100% completion needs 15 sessions; do not treat 15 as the trophy trigger. Sources differ on the exact trophy registration.")],
           [MED,COMPLETE],MED_GUIDE)
    g=create("guias",MED_GUIDE,"/guides/"+MED_GUIDE,"Meditation roadmap",
             "Track meditation separately for Jason and Lucia, and see what to do if you missed the first lesson.","Progress guides")
    update(g,[("100%","Complete any 15 of 18 documented sessions. Eight locations have one session for each protagonist."),
              ("Missed tutorial","After both characters unlock, look for Learn to Meditate Together. It recovers access and is not an extra tracker checkbox."),
              ("Final stop","Watch for the new summit marker after completing the other sessions."),
              ("Trophy","Check the game’s trophy and progress screens; the Hub tracker is not a trophy guarantee.")],
           [MED,COMPLETE],MED_GUIDE,[TROPHY])
    g=create("guias",READ_GUIDE,"/guides/"+READ_GUIDE,"GTA VI reading roadmap",
             "Count unique titles rather than copies, with a separate list of the seven Little Libraries.","Progress guides")
    update(g,[("100%","Read any 30 of the 34 unique entries across Magazines, Books & Comics and Book Swaps."),
              ("Efficient route","Check the racks in Hamlet, Key Lento and Southside before visiting one-off titles."),
              ("Do not count twice","Duplicate copies and style unlocks do not add another title."),
              ("Check the game","Use Collections → Exploration to compare the two set totals.")],
           [READ,SWAP,COMPLETE],READ_GUIDE)
    return entries
