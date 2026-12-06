"""Style crosswalk from named Hub map records and independently reviewed catalogue facts."""
from collections import defaultdict
import re
import unicodedata

TOWN = "https://gtatown.com/style/stores"
BASE = "https://www.gtabase.com/gta-6/map/?feature="
CLOTHES = "https://www.gtabase.com/gta-6/articles/how-to-change-clothes-and-outfits-in-gta-6"
ULTIMATE = "https://www.rockstargames.com/VI/editions/ultimate-edition"
DATE = "2026-12-06"
TYPE_FACTS = {
 "Streetwear": "Casual apparel and streetwear",
 "Sport apparel": "Sportswear and athletic accessories",
 "Team apparel": "Team jerseys and sports apparel",
 "Designer fashion": "Designer apparel and accessories",
 "Clubwear": "Nightlife outfits and accessories",
 "Second-hand": "Second-hand clothing and accessories",
 "Beach & gifts": "Beach or souvenir apparel",
 "Swimwear": "Swimwear",
 "Shoes": "Footwear",
}
# Existing brand records stay in Brands rather than publishing a second chain record.
BASE_TYPES = {
 "Alpha Sports":"clothing-sportswear","Endzone":"clothing-sportswear","Eris":"clothing-sportswear",
 "Nola":"clothing-formal","Ferruccio Tucci":"clothing-formal",
 "Nifty Threads Island Wear":"clothing-thrift","Bargain World":"clothing-thrift",
 "Aline’s Thrift Store":"clothing-thrift","Dr Froogal":"clothing-thrift","Hamlet Thrift":"clothing-thrift",
 "Flip Flop House":"footwear","Callus":"footwear","WHS":"footwear","Podium Sports":"footwear",
 "The Wonder Whale":"clothing-souvenir","Key Lento Kahuna":"clothing-souvenir",
 "Telegraphe":"clothing-souvenir","Washed Ashore Souvenirs":"clothing-souvenir",
 "De’Luge Swimwear":"clothing-souvenir",
}
CHAINS = {
 "Stock 305":"Streetwear","Slinger":"Streetwear","MID":"Streetwear","This / That":"Streetwear",
 "Suburban":"Streetwear","Urban Legendz":"Streetwear","Drip Drops":"Streetwear",
 "Alpha Sports":"Sport apparel","Endzone":"Team apparel","Eris":"Sport apparel",
 "Nola":"Clubwear","Ferruccio Tucci":"Designer fashion",
 "Nifty Threads Island Wear":"Second-hand","Bargain World":"Second-hand","Aline’s Thrift Store":"Second-hand",
 "Dr Froogal":"Second-hand","Hamlet Thrift":"Second-hand",
 "The Wonder Whale":"Beach & gifts","Billie’s Key Lento Gift Shop":"Beach & gifts","Key Lento Kahuna":"Beach & gifts",
 "Little Cuba Souvenir Store":"Beach & gifts","Telegraphe":"Beach & gifts","Sea Swell Gifts":"Beach & gifts",
 "Starboard Souvenirs":"Beach & gifts","Sunshine Sally’s":"Beach & gifts","Dock Ring Souvenirs":"Beach & gifts",
 "Coquina Box":"Beach & gifts","Knick Knack Paddle Shack":"Beach & gifts","Island Gifts":"Beach & gifts",
 "Washed Ashore Souvenirs":"Beach & gifts","Coastal Souvenirs":"Beach & gifts","Larry’s Lagoon":"Beach & gifts",
 "Waves":"Beach & gifts","Gifts A GoGo":"Beach & gifts","Beach Please":"Beach & gifts",
 "De’Luge Swimwear":"Swimwear",
 "Flip Flop House":"Shoes","Callus":"Shoes","WHS":"Shoes","Podium Sports":"Shoes",
}
# Exact joins on a known named magazine and its corroborated area; exclude source
# disagreements such as Van Dyke or the Mermaid Tattoo Book.
MAGAZINES = {
 "styling-magazine-square-goatee-jason-key-lento": ("Square Goatee","Jason","Look on the bed in the trailer."),
 "styling-magazine-gothic-garnet": ("Gothic Garnet makeup","Lucia","Look near the entrance across from the police station in Hamlet."),
 "styling-magazine-lucia-buzz-cut": ("Buzz Cut","Lucia","Check the coffee table at the Hamlet marker."),
 "tattoo-magazine-backyard-wrestling-belt-luchadora": ("Backyard Wrestling Belt and Luchadora tattoos",None,"Check the sofa by the wrestling flag."),
 "styling-magazine-cowboy-horseshoe-mustache": ("Cowboy Horseshoe Mustache",None,"Check the chair in the Watson Bay bedroom."),
 "styling-magazine-mutton-chops-gtab-001": ("Mutton Chops",None,"Check the table by the lamp in the ground-floor reception office."),
 "styling-magazine-lucias-make-up": ("Makeup","Lucia",None),
 "tattoo-magazine-home-street-home-port-gellhorn": ("Home Street Home tattoo",None,None),
 "tattoo-magazine-circles-of-hell-skull-port-gellhorn": ("Circles of Hell Skull tattoo",None,None),
}


def normalized(label):
    label = unicodedata.normalize("NFKD", label).casefold()
    return "".join(c for c in label if c.isalnum())


def enrich_style(entries, record, slugify):
    existing = {e["slug"]:e for e in entries}
    markers = defaultdict(list)
    services = defaultdict(list)
    for e in entries:
        if e["category"]!="locations" or not e.get("published") or not e.get("source_map"):
            continue
        if " · " not in e["title"]:
            continue
        prefix,label=e["title"].split(" · ",1)
        if prefix in ("Clothing","Footwear"):
            name=label.split(" - ",1)[0].strip()
            markers[normalized(name)].append(e)
        if re.search(r"-o(?:haircut|tattoo)\d+$",e["slug"]) and prefix in ("Barber","Tattoo parlour"):
            services[prefix].append(e)

    def revise(row, facts=(), sources=(), summary=None):
        current=dict(row["facts"])
        current.update(facts)
        row["facts"]=[[k,v] for k,v in current.items()]
        row["sources"]=list(dict.fromkeys([*row["sources"],*sources]))
        row["checked_at"]=DATE
        if summary: row["summary"]=summary

    order=max(e.get("order",0) for e in entries)+1
    def new(slug,title,summary,sources,kind,facts):
        nonlocal order
        assert slug not in existing, slug
        e=record("style-stores",slug,title,summary,"style","Style stores","community",sources=sources,
                 facts=facts,published=True,checked_at=DATE,path="/style/stores/"+slug,subtitle=kind,order=order)
        entries.append(e); existing[slug]=e; order+=1
        return e

    for name,kind in CHAINS.items():
        slug="aline-s-thrift-store" if name=="Aline’s Thrift Store" else slugify(name)
        points=markers.get(normalized(name),[])
        assert points,name   # Never bind an unnamed map point by neighborhood alone.
        assert all(p["source_map"]["url"].startswith("https://gtatown.com/") for p in points)
        areas=list(dict.fromkeys(p["source_area"] for p in points if p.get("source_area")))
        sources=[TOWN,*([BASE+BASE_TYPES[name]] if name in BASE_TYPES else []),
                 *([ULTIMATE] if name=="Stock 305" else []),*(p["source_map"]["url"] for p in points)]
        facts=[["Store type",kind],["What to look for",TYPE_FACTS[kind]],
               ["Named Hub map pins",str(len(points))],["Mapped areas","; ".join(areas)]]
        text=f"Find {TYPE_FACTS[kind].lower()} at the named locations below. The mapped branch count describes the Hub, not every branch in the game."
        if name=="Stock 305":
            facts.append(["Edition","Ultimate Edition"])
            text="Rockstar lists Stock 305 as an Ultimate Edition clothing store. The Hub points to the reported Stockyard branch."
        chain=existing.get(slug)
        if chain:
            assert chain["category"] in ("style-stores","brands"),slug
            revise(chain,facts,sources,text)
            if chain["category"]=="style-stores":
                chain["subtitle"]=kind
        else:
            chain=new(slug,name,text,sources,kind,facts)
        if len(points)==1:
            only=points[0]
            chain.update(source_map=dict(only["source_map"]),source_area=only["source_area"],source_county=only["source_county"])
        for point in points:
            fields=[["Retailer",name],["Shop type",kind],["Stock family",TYPE_FACTS[kind]]]
            if name=="Stock 305": fields.append(["Edition","Ultimate Edition"])
            branch_evidence=[TOWN,*([BASE+BASE_TYPES[name]] if name in BASE_TYPES else []),
                             *([ULTIMATE] if name=="Stock 305" else [])]
            revise(point,fields,branch_evidence)

    for label,shops in services.items():
        for point in shops:
            tattoo=label=="Tattoo parlour"
            revise(point,[["Service","Tattoo customisation" if tattoo else "Hair / beauty customisation"],
                          ["Style unlocks","Scan style magazines with WAiNK to unlock additional options."]],
                   [BASE+"style-magazine"],
                   f"A named {'tattoo studio' if tattoo else 'hair or beauty salon'} in {point['source_area']}. The map link identifies the branch, not its full stock.")
    # Publisher proves the edition requirement, not the community map coordinates.
    for slug,kind in (("sara-s-unisex-salon","Hair & beauty"),
                      ("electric-fang-tattoo","Tattoos")):
        point=existing[slug]
        assert point["category"]=="locations" and point.get("source_map"),slug
        revise(point,[["Service",kind],["Edition","Ultimate Edition"],
                      ["Access","Bonus content becomes available as the story progresses"]],[ULTIMATE])

    for slug,(reward,character,tip) in MAGAZINES.items():
        e=existing[slug]
        assert e["category"]=="collectibles",slug
        facts=[["What it unlocks",reward],["How to unlock","Scan the magazine with WAiNK."]]
        if character:facts.append(["Character",character])
        if tip:facts.append(["Reported clue",tip])
        revise(e,facts,[BASE+"style-magazine"])
    for slug,label,salon in (("tattoo-directory","Tattoo styles and studios","Tattoo parlour"),
                             ("hairstyle-directory","Hairstyles, makeup and salons","Barber")):
        e=existing[slug]
        e["title"]=label
        revise(e,[["Named Hub map locations",str(len(services[salon]))],
                  ["Unlock more styles","Scan a style magazine with WAiNK."],
                  ["Completion reference","70 of 79 discovered styles; this is a style count, not a magazine count."]],
               [BASE+"style-magazine",ULTIMATE], "Scan style magazines with WAiNK, then use an appropriate business to apply the unlocked style. Named map locations and the game's completion quota are different counts.")
    for slug,title,category,facts in (
        ("wardrobe-and-outfits","Change and store outfits","Clothing",[
          ["Wardrobe","Open a safehouse wardrobe to change your saved look."],
          ["Vehicle storage","The source documents up to five stored outfits per character in a vehicle."],
          ["Shop discovery","Find outfit stores under the Style map categories."]]),
        ("discover-new-styles","Discover new styles with WAiNK","Clothing",[
          ["How to unlock","Scan style magazines or tattoo books with the WAiNK phone app."],
          ["Where to apply","Use Hair & Beauty or a tattoo studio, depending on the style."],
          ["100% checklist","70 of 79 discovered styles."]]),
    ):
        source=CLOTHES if slug=="wardrobe-and-outfits" else BASE+"style-magazine"
        e=record("style",slug,title,facts[0][1],"style",category,"community",path="/style/outfits/"+slug,
                 facts=facts,sources=[source],checked_at=DATE,published=True,order=order)
        assert slug not in existing,slug
        entries.append(e); order+=1
    return entries
