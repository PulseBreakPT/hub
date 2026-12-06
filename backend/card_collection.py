"""Card-set progress keys anchored to distinct in-game variants, not pin counts."""
import re
from mission_guides import add_evidence

BASE = "https://www.powerpyx.com/gta-6-"
OVERVIEW = BASE+"all-collectible-card-sets-locations/"
COMPLETE = BASE+"100-completion-checklist-guide/"
GUIDE = "card-collection-roadmap"
DECK = "trofeu-don-t-touch-my-deck"
LONG = "trofeu-a-long-road"

# Imported set label (or aliases), in-game set name, total, gameplay walkthrough URL slug.
SETS = (
 ("Vice City Flamingos","Vice City Flamingos",24,"vice-city-flamingos"),
 ("Vice City Narcos","Vice City Narcos",24,"vice-city-narcos"),
 ("Vice City Manatees","Vice City Manatees",24,"vice-city-manatees"),
 ("Vice City Club De Futbol","Vice City Club De Fútbol",30,"vice-city-club-de-futbol"),
 ("Liberty City Swingers","Liberty City Swingers",24,"liberty-city-swingers"),
 ("Liberty City Penetrators","Liberty City Penetrators",24,"liberty-city-penetrators"),
 ("Liberty City Wrath","Liberty City Wrath",24,"liberty-city-wrath"),
 ("Los Santos Corkers","Los Santos Corkers",24,"los-santos-corkers"),
 ("Los Santos Panic","Los Santos Panic",24,"los-santos-panic"),
 ("Los Santos Pounders","Los Santos Pounders",24,"los-santos-pounders"),
 ("Backyard Wrestling","Backyard Wrestling",12,"backyard-wrestling"),
 ("Americas Next Top Hooker","America’s Next Top Hooker",24,"americas-next-top-hooker"),
 ("Delights|Delights Dancers","Delights Dancers",18,"delights-dancers"),
 ("Jack Of Hearts|Jack of Hearts Dancers","Jack of Hearts Dancers",36,"jack-of-hearts-dancers"),
 ("Nine1nine|Nine1Nine Dancers","Nine1Nine Dancers",36,"nine1nine-dancers"),
 ("Legends Of Ratface","The Legends of Ratface",36,"the-legends-of-ratface"),
 ("Right Wing","Right Wing: America’s Hero",36,"right-wing-americas-hero"),
 ("Ed Comics","Ed Comics Universe",36,"ed-comics-universe"),
)

# Number in the in-game set. Keep market variants separate, even when the map name omits the color.
FLAMINGOS = """Sammy Woodsworth (White)|Port Gellhorn
Jude Flores (White)|Key Lento
Charlie Spears (White)|Little Cuba
Bill Norton (White)|Southside
Thunder Lee (White)|Belville
Julian Hall (White)|Balsero
Angel Cienfuegos (Silver)|Belville
Angel Cienfuegos (Pink)|Abismo Key
Angel Cienfuegos (Blue)|Buckskin Swamp
Elias Delgado (Silver)|Watson Bay
Elias Delgado (Pink)|Ocean Beach
Elias Delgado (Blue)|Emerald Springs
Harold Toye (Silver)|Grayson
Harold Toye (Pink)|Vinewood Beach
Harold Toye (Blue)|Peacock Bay
Julian Cruz (Bronze)|Port Gellhorn
Julian Cruz (Silver)|Watson Bay
Julian Cruz (Gold)|Little Cuba
Mateo Caballero (Bronze)|Frogswater
Mateo Caballero (Silver)|La Perle
Mateo Caballero (Gold)|Watson Bay
Ulysses Whitlock (Bronze)|Capri
Ulysses Whitlock (Silver)|Tequesta
Ulysses Whitlock (Gold)|Ambrosia"""
WRESTLING = """Chico Bonez|Hamlet
Judas Sterling|Gloriana Key
Axel Hughes|Ambrosia
Cherry O’Glade|Seabell Avenue
Katie K|Rockridge
Chrissy DeAngelo|Mount Kalaga National Park
Luke X|Mount Kalaga National Park
Shovel|Wild Hog Point
Blood Smith|Manifest Canyon
L. Heavy|Watson Bay
J.D. Wild|Grayson; a second copy is documented in Grassrivers
Danny McClean|Watson Bay"""
DELIGHTS = """Vicki|Starlet Motel, Gellhorn. The documented office location closes after Chapter 2.
Nicole|Hamlet
Harley|Delights, Port Gellhorn
Thelma|Badger R&D Tower, Key Lento
Amber|Draper Island; an alternate rooftop copy is documented in Ocean Beach
Kandi|Little Cuba
Crystal|Downtown
Tracy|Salton
Nevaeh|Bonanza
Perla|Northern Balsero
Cleo|Mount Kalaga Reservoir
Daisy|La Perle
Lucky|La Perle
Cyrus|Salton
Officer XXX (Jason)|Delights, Port Gellhorn, on the Chapter 3 return
Mario|Southside
Lance|Ocean Beach
Chip|Watson Bay"""
DETAILED = {"vice-city-flamingos":FLAMINGOS,"backyard-wrestling":WRESTLING,"delights-dancers":DELIGHTS}
AREA_VARIANTS = {
 ("Angel Cienfuegos","Belville"):"Angel Cienfuegos (Silver)",
 ("Angel Cienfuegos","Abismo Key & Maroon Key"):"Angel Cienfuegos (Pink)",
 ("Elias Delgado","Emerald Springs"):"Elias Delgado (Blue)",
 ("Harold Toye","Vinewood Beach"):"Harold Toye (Pink)",
 ("Julian Cruz","Little Cuba"):"Julian Cruz (Gold)",
 ("Mateo Caballero","La Perle"):"Mateo Caballero (Silver)",
}
LABEL_FIXES = {"BAM Shovel":"Shovel","Jason":"Officer XXX (Jason)"}


def enrich_cards(entries, record, slugify):
    known={e["slug"]:e for e in entries}
    paths={e["path"] for e in entries}
    public={k:e for k,e in known.items() if e.get("published") and not e.get("retired")}

    def update(e,facts,sources,refs=(),**kw):
        e.update(kw)
        e["card_refs"]=list(dict.fromkeys(k for k in (GUIDE,*refs) if k and k!=e["slug"]))
        add_evidence(e,facts=facts,sources=sources)

    def create(category,slug,title,summary,group,**kw):
        path=("/guides/" if category=="guias" else "/collectibles/")+slug
        assert slug not in known and path not in paths,(slug,path)
        e=record(category,slug,title,summary,"style",group,"community",path=path,published=True,
                 spoiler=False,order=920,**kw)
        entries.append(e)
        known[slug]=public[slug]=e
        paths.add(path)
        return e

    def norm(s):
        return re.sub(r"[^a-z0-9]+","",s.lower().replace("’","'"))

    markers=[e for e in public.values() if e.get("sub_group")=="Cards" and e.get("source_type")=="Collectible card"]
    totals={}
    for aliases,name,total,key in SETS:
        slug="card-set-"+key
        local=[e for e in markers if (e.get("source_set") or "").lower() in aliases.lower().split("|")]
        detailed=key in DETAILED
        source=BASE+key+"-collectible-card-set-locations/" if detailed else OVERVIEW
        e=create("collectibles",slug,name,f"{total} distinct cards in the game. Confirm completion in the game’s Collectible Cards menu.",
                 "Card sets",card_set_total=total,card_set_detailed=detailed)
        for pin in local:
            update(pin,[("Card set",name),("Map versus collection","This is a map record; separate copies do not increase the set’s total.")],
                   [source],[slug],card_collection=name,card_set_slug=slug)

        used=set()
        members=[]
        for number,line in enumerate(DETAILED.get(key,"").splitlines(),1):
            label,where=line.split("|")
            same=[]
            base_label=re.sub(r" \(White\)$","",label) if key=="vice-city-flamingos" else label
            for pin in local:
                raw=re.split(r"\bcard(?: #\d+)?:\s*",pin["title"],maxsplit=1,flags=re.I)
                if len(raw)<2: continue
                tag=re.sub(r" \(Standard\)$","",raw[1],flags=re.I)
                if key=="vice-city-flamingos":
                    tag=AREA_VARIANTS.get((tag,pin.get("source_area")),tag)
                    tag=re.sub(r" \(White\)$","",tag,flags=re.I)
                elif key=="delights-dancers":
                    tag=LABEL_FIXES.get(tag,tag)
                elif tag=="BAM Shovel":
                    tag="Shovel"
                elif tag=="Danny McLean" and pin.get("source_area")=="Watson Bay":
                    tag="Danny McClean"
                if norm(tag)==norm(base_label):
                    same.append(pin)
            new="collectible-card-"+key+"-"+str(number)
            assert len(same)<=1,(key,label,[p["slug"] for p in same])
            p=same[0] if same else create("collectibles",new,label,
                 f"Unique card from {name}. The source describes its location; the Hub does not infer a map pin.","Cards")
            assert p["slug"] not in used
            used.add(p["slug"])
            members.append(p["slug"])
            facts=[("Variant in progress",label),("In-game card number",str(number)),("Gameplay location",where)]
            if p.get("source_map") and p.get("source_area"):
                facts.append(("Location note","The imported pin is retained. Where area labels differ, compare the gameplay location with the in-game map."))
            update(p,facts,[source],[slug],card_collection=name,card_set_slug=slug,card_unique=True)
        assert not detailed or len(members)==total,(key,members)
        update(e,[("Game total",str(total)),("Hub map records",str(len(local))),
                  ("Progress","This set supports individually matched cards and a manual in-game confirmation." if detailed else
                   "Confirm this set manually after checking the game. Map records are not a complete list of distinct variants.")],
               [source,OVERVIEW],[DECK,LONG],card_members=members)
        totals[key]=total
    assert len(totals)==18 and sum(totals.values())==480
    for p in markers:
        if not p.get("card_collection"):
            update(p,[("Progress scope","The map records a card pickup but does not establish a unique set and variant. Do not count it as another card.")],[OVERVIEW])
    for key,facts in (
        ("card-directory-status",[("Game total","480 different cards across 18 sets."),("Count distinction","Imported map records are pickup spots, not a count of unique cards.")]),
        (DECK,[("Set goal","Complete any three full sets, not three individual cards.")]),
        (LONG,[("Card-set requirement","Finish any 15 of 18 full sets; additional copies do not count twice.")]),
    ):
        update(public[key],facts,[OVERVIEW,COMPLETE])
    e=create("guias",GUIDE,"Collectible card roadmap",
             "Count distinct cards and full sets separately, with a checklist that preserves your existing local marks.","Progress guides")
    update(e,[("Game roster","480 unique cards across 18 sets."),("Trophies","Three complete sets for Don’t Touch My Deck; 15 complete sets for the card requirement of A Long Road."),
              ("Variant rule","Different colors count separately; two copies of the exact same version count once."),
              ("Sale rule","Selling a card does not erase it from your collection."),
              ("Hub coverage","Flamingos, Backyard Wrestling and Delights have individual matches. Confirm the other sets after checking the in-game menu.")],
           [OVERVIEW,COMPLETE],[DECK,LONG])
    return entries
