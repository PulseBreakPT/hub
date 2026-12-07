"""Study compendium using GTA VI Progress categories, not real-world taxonomy."""
from collections import Counter
from mission_guides import add_evidence

BASE="https://www.powerpyx.com/gta-6-"
ANIMALS=BASE+"all-animals/"
STUDY=BASE+"how-to-study-animals-scan-vehicles/"
HUNT=BASE+"all-hunting-animals/"
MAMMALS=BASE+"all-mammals/"
PETS=BASE+"all-cats-dogs/"
GUIDE="animal-study-roadmap"
HUNT_GUIDE="study-hunting-tab"
MAMMAL_GUIDE="study-mammals"
PET_GUIDE="study-cats-and-dogs"
OTHER_LOG="https://meowdb.com/gta6/wildlife/other"
OTHER_STUDIES=(
    ("burmese-python", "Burmese Python", 3, False,
     "The Burmese Python has its own Other entry, separate from the snakes under Reptiles & Amphibians. The log capture confirms the name; this Hub does not claim a repeatable spawn.",
     "https://www.reddit.com/r/GTA6unmoderated/comments/1y1tm2x/honestly_after_studying_the_python_that_died/"),
    ("karkinos", "Karkinos", 10, True,
     "Karkinos is the outsized crab in the Other tab. It is not the standard Blue Land Crab aquatic study. Published location guides disagree, so no map marker is assigned.",
     "https://www.reddit.com/r/GTA6unmoderated/comments/1y4boo3/what_animals_are_in_the_other_category_ive_only/"),
    ("mutated-american-crocodile", "Mutated American Crocodile", 15, True,
     "The journal treats this crocodile with an extra limb as a distinct Other entry. Studying an ordinary American Crocodile does not reveal this one.",
     "https://meowdb.com/gta6/wildlife"),
    ("polar-bear", "Polar Bear", 19, False,
     "Find Polar Bear under Other, not under Mammals or the bear slots in Hunting. This entry is based on the visible journal title; the footage does not establish a reliable study location.",
     "https://www.youtube.com/watch?v=qKx-Rs7JnUE&t=3195s"),
)

# Game display labels grouped for easy navigation, not a reconstruction of spawn tables.
MAMMAL_GROUPS=(
 ("Marine mammals","Bottlenose Dolphin|Humpback Whale|Leonida Manatee|Orca|Short-Beaked Common Dolphin|Sperm Whale"),
 ("Farm and domestic animals","Alpine Goat|American Quarter Horse|American Yorkshire Pig|Gulf Coast Sheep|Holstein Cattle"),
 ("Other mammals","Bengal Tiger|Big Brown Bat|Brown Rat|Chimpanzee|House Mouse|Rhesus Macaque|White-Headed Capuchin"),
)
CATS="American Shorthair|Balinse|Bengal|Blotched Tabby|Bombay|Bullworth Longhair|Calico|Chocolate Longhair|Cream Longhair|Ginger Longhair|Ginger Tabby|Mackerel Tabby|Persian|Ragdoll|Red Tabby|Russian Blue|Striped Tabby"
DOGS="American Pit Bull Terrier|American Foxhound|Australian Shepherd|Belgian Malinois|Border Collie|Boxer|Catahoula Cur|Chihuahua|Doberman Pinscher|French Bulldog|German Shepherd|Gloriana Dog|Labrador Retriever|Maltese Dog|Rottweiler|Standard Poodle|Yorkshire Terrier"
HUNT_NAMES="""Albino American Alligator|American Alligator|Albino Spectacled Caiman|American Black Bear|American Crocodile|American Red Fox|Black Fox|Blue Axanthic Iguana|Box Turtle|Canada Goose|Cane Toad|Corn Snake|Eastern Coral Snake|Eastern Cottontail Rabbit|Eastern Diamondback Rattlesnake|Eastern Gray Squirrel|Eastern Spotted Skunk|Gloriana Opossum|Golden Fox|Gray Fox|Green Iguana|Gulf Coast Box Turtle|Leonida Black Bobcat|Leonida Bobcat|Leonida Black Panther|Leonida Cottonmouth|Leonida Kingsnake|Leonida Panther|Leonida Wild Turkey|Leonida Wild White Tom|Marsh Rabbit|Mosaic Mottled Duck|Mottled Duck|Nile Monitor|Nine-Banded Armadillo|North American River Otter|Northern Albino Raccoon|Northern Black Coyote|Northern Coyote|Northern Raccoon|Northern Silver Coyote|Nutria|Piebald Whitetail Buck|Round-Tailed Muskrat|Snapping Turtle|Softshell Turtle|Soot-Spotted Cottontail Rabbit|Spectacled Caiman|Spotted Wild Boar|Super Red Iguana|White River Otter|Whitetail Deer|Wild Boar|Unique Swamp Alligator|Unique Black Bear|Unique Wild Boar|Unique Coyote|Unique Crocodile|Unique Buck|Unique White Fox|Unique Panther"""
BINOCULARS="In GTA VI, zoom in with the binoculars and hold R1 on PS5 or RB on Xbox when Study appears."
WATER="In GTA VI, get close enough for the Study prompt and hold R1 on PS5 or RB on Xbox. A fishing catch is recorded separately."


def enrich_wildlife_index(entries, record, slugify):
    known={e["slug"]:e for e in entries}
    paths={e["path"] for e in entries}
    public={k:e for k,e in known.items() if e.get("published") and not e.get("retired")}

    def update(e,facts,sources,refs=(),**kw):
        e.update(kw)
        e["wildlife_references"]=list(dict.fromkeys(k for k in (*e.get("wildlife_references",[]),*refs)
                                                    if k and k!=e["slug"]))
        add_evidence(e,facts=facts,sources=sources)

    def create(category,slug,title,summary,group,image="wild",spoiler=False):
        path=("/guides/" if category=="guias" else "/wildlife/")+slug
        assert slug not in known and path not in paths,(slug,path)
        e=record(category,slug,title,summary,image,group,"community",path=path,published=True,
                 spoiler=spoiler,order=1100)
        entries.append(e)
        known[slug]=public[slug]=e
        paths.add(path)
        return e

    counts=Counter()
    for e in tuple(public.values()):
        if e.get("study_species") and e.get("sub_group") in {"Birds","Aquatic","Reptiles & Amphibians"}:
            group=e["sub_group"]
            e["study_tab"]=group
            counts[group]+=1
        elif e.get("fish_species"):
            update(e,[("Study versus catch","The Fish study registers separately from your landing-and-catch checklist."),("Study controls",WATER)],
                   [STUDY,ANIMALS],[GUIDE],study_tab="Fish")
            counts["Fish"]+=1

    def add(name,tab,group,guide,source,kind):
        unique=name.startswith("Unique ")
        slug=slugify(name)
        matches=[e for e in public.values() if e["category"]=="wildlife" and
                 slugify(e["title"])==slug and not e.get("study_tab")]
        assert len(matches)<=1,(slug,matches)
        if slug=="american-alligator" and slug in known and known[slug].get("retired"):
            row=known[slug]
            row.update(title=name,subtitle=tab,sub_group=tab,
                       summary="Study the American Alligator for the Hunting tab in GTA VI.",
                       published=True,retired=False,verified="community",spoiler=False)
            public[slug]=row
        else:
            row=matches[0] if matches else create("wildlife",slug,name,
              f"Study {name} to register its entry in the GTA VI {tab} tab.",
              "Legendary" if unique else group,"boat" if kind=="Marine mammals" else "wild",spoiler=unique)
        facts=[("In-game tab",tab),("Study controls",WATER if kind=="Marine mammals" else BINOCULARS)]
        if tab=="Cats & Dogs":
            facts.extend([("Breed group",kind),("Where to look","Check residential areas and towns. These are random encounters; the Hub does not claim a fixed spawn.")])
        elif tab=="Mammals":
            facts.append(("Field-guide group",kind))
        else:
            facts.append(("100% study","Registering the study is enough for the animal-study goal. Bret’s decks and deliveries are separate."))
        refs=[guide,GUIDE]
        if name=="Whitetail Deer":
            facts.append(("Checklist scope","The published gameplay roster has one Whitetail Deer slot. The existing buck and doe dossiers remain available for Bret’s objectives."))
            refs.extend(["whitetail-buck","whitetail-doe"])
        update(row,facts,[source,ANIMALS],refs,study_species=True,study_tab=tab)
        counts[tab]+=1

    for kind,raw in MAMMAL_GROUPS:
        for name in raw.split("|"):
            add(name,"Mammals","Mammals",MAMMAL_GUIDE,MAMMALS,kind)
    for kind,raw in (("Cats",CATS),("Dogs",DOGS)):
        for name in raw.split("|"):
            add(name,"Cats & Dogs","Cats & Dogs",PET_GUIDE,PETS,kind)
    for name in HUNT_NAMES.split("|"):
        add(name,"Hunting","Hunting",HUNT_GUIDE,HUNT,"Hunting")

    for slug, title, slot, spoiler, summary, evidence in OTHER_STUDIES:
        row=create("wildlife",slug,title,summary,"Other",spoiler=spoiler)
        update(row,[("In-game tab","Other"),("Journal slot",str(slot)),
                    ("Source status","Title documented from the in-game journal. No confirmed pin or specific photograph is assigned.")],
               [OTHER_LOG,evidence],[GUIDE],study_species=True,study_tab="Other")
        row["checked_at"]="2026-12-07"
        counts["Other"]+=1

    assert counts=={"Birds":60,"Fish":35,"Hunting":61,"Cats & Dogs":34,"Mammals":18,
                    "Aquatic":18,"Reptiles & Amphibians":6,"Other":len(OTHER_STUDIES)},counts
    documented=sum(counts.values())

    for slug,title,summary,source,info in (
        (GUIDE,"GTA VI animal study roadmap",f"Track {documented} individually documented entries, now including four from Other.",ANIMALS,
          [("100%","Study any 100 of the 255 in-game entries. A hunt, fishing catch or target delivery is not required for this goal."),
           ("Exact names","Check Progress → Animals. The game distinguishes breeds, fish, and variants as separate entries."),
           ("Coverage",f"The Hub lists {documented} entries across all eight tabs, including {counts['Other']} of the 23 Other entries. The rest are not included until verified.")]),
        (HUNT_GUIDE,"Study the Hunting tab","The 61 Hunting entries are a study roster, not the requirements for Bret’s decks.",HUNT,
          [("Tab","Hunting, including separately named variants and eight Unique entries."),("No hunt needed",BINOCULARS)]),
        (MAMMAL_GUIDE,"Study mammals","Eighteen entries include marine mammals, farm animals and other mammals.",MAMMALS,
          [("Game taxonomy","Mammals is its own tab. Dogs and cats use a separate tab."),("Controls","Try binoculars on land or the near-water Study prompt for marine mammals.")]),
        (PET_GUIDE,"Study cats and dogs","Thirty-four breed entries register separately in the Cats & Dogs tab.",PETS,
          [("Where to look","Start around houses and neighborhood streets. A return visit can give different spawns."),("Breed scope","Use the in-game breed label. Similar coats or names are not automatically the same entry.")]),
    ):
        e=create("guias",slug,title,summary,"Wildlife guides")
        if slug==GUIDE:
            update(e,info,[source,STUDY,OTHER_LOG],["zoologist",*(row[0] for row in OTHER_STUDIES)])
            e["checked_at"]="2026-12-07"
        else:
            update(e,info,[source,STUDY],[GUIDE,"zoologist"])
    for slug in ("whitetail-buck","whitetail-doe"):
        update(public[slug],[("Study checklist","For the Hunting tab’s Whitetail Deer progress slot, use the linked study dossier. Keep this page for the specific Bret request.")],
               [HUNT],["whitetail-deer"])
    update(public["zoologist"],[("Progress scope","Study 100 distinct entries. Count the game’s Animals menu, not the number of catches or deliveries.")],
           [ANIMALS,STUDY],[GUIDE])
    return entries
