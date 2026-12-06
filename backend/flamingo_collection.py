"""One Story Mode checklist slot per documented Flamingo, independent of legacy pins."""
import json
from pathlib import Path
from mission_guides import add_evidence

ROOT = "https://www.powerpyx.com/gta-6-"
SOURCE = ROOT + "all-cocaine-flamingo-locations/"
COMPLETE = ROOT + "100-completion-checklist-guide/"
PUSH = "https://www.pushsquare.com/guides/gta-6-cocaine-flamingo-locations"
GUIDE = "flamingo-collection-roadmap"
# Explicit location identity: no pairing by map ordinal or by district alone.
VERIFIED = {
    2: ("cocaine-flamingo-beach-party", "Mariana County", "Leonida Bay"),
    11: ("cocaine-flamingo-hidden-package-111", "Mariana County", "Corsair Key"),
    31: ("cocaine-flamingo-lighthouse", "Mariana County", "Belpoint"),
}
HINTS = {
    1:"On the larger Riquezas island by the air station; look in the building next to the radar landmark.",
    2:"Use the Beach Party Site WAiNK landmark to orient yourself. This is a separate pickup, not another WAiNK scan.",
    3:"Look in the shack by the damaged bridge.",
    4:"Check the strip of beach outside the shack; it is a separate figurine from the one inside.",
    7:"Check the rocky shoreline on the store side of Key Lento.",
    8:"Look for the garden with a birdbath.",
    11:"Check the shallows on Corsair Key’s southern end, separate from the living birds.",
    12:"Use the burned buildings near Cottonmouth Lake as the landmark.",
    13:"Look along the water at Gullet Marsh.",
    14:"Check the open crate in the marsh, not the nearby loose figurine.",
    20:"The small white house’s deck is the cue.",
    22:"The Halloween House lawn has one; a successful scan of the house itself does not count.",
    28:"Check the southeastern dock, not the northern two-marker group.",
    31:"Check the upper level of the Belpoint Lighthouse, above the nearby homes.",
    32:"Look near the overturned boat on the bay.",
    34:"Check inside the open freight container.",
    35:"Look on the upper surface of the partly submerged yellow container.",
    36:"Northern Belpoint dock group: compare the first reference capture.",
    37:"Northern Belpoint dock group: compare the second reference capture before marking both.",
    42:"Look for the freight container beside the white gazebos.",
    43:"The stone church grounds north of Peacock Estates are the landmark.",
    48:"First of two at the aquarium cart. Compare the individual source shots.",
    49:"Second of two at the aquarium cart, not a duplicate check for the first.",
    53:"Check the angular riverside building rather than the open bank.",
    59:"Look in a passage among the market stalls.",
    60:"Look on shelving along a passage toward the outside wall of the market.",
    63:"Check Dorado Pawn Shop’s rear corridor.",
    66:"The empty lot near the club has a sale sign.",
    69:"Look under the bridge west of Drip Drops, along the wooden walkway.",
    77:"Look among the remains of the swamp campsite.",
    78:"Check the fallen tree, distinct from the campsite figurine.",
    79:"Use the discarded fridge at the top of the smaller dump island as a clue.",
    82:"Look outside The Avery Inn’s office.",
    84:"The pool is across the road from the balloon-decorated home.",
    88:"Look for the couch on the yellow rooftop.",
    98:"Look for a patch of mud in the river south of Waning Sands housing.",
    99:"Two backyard positions are shown here; use the first reference image.",
    100:"Use the second reference image for the other position in the same backyard.",
    102:"Check the back wall of the pink house’s garage; a card is nearby but belongs to a different checklist.",
    103:"Check the rear flowerbeds at the same house, outside the garage.",
    104:"The overturned boat by the round island in Lake Leonida is the landmark.",
    105:"Look on the shoreline just north of the wreck.",
    106:"Check the ship interior, separate from the rock outside.",
    107:"Near the lighthouse, find the first rocky recess on the waterline.",
    108:"Compare the next rocky recess farther north, not a second mark for the first.",
    114:"Check just inside the cave on the southern Saint Attaway island.",
    115:"Another figurine lies deeper in that cave, among the decoys.",
    118:"Use the long metal arm on the east side of the Meerwunder wreck.",
    119:"Look on the container’s upper surface near the wreck.",
    120:"Check the water gap between the pair of containers.",
    121:"For the beach west of the containers, use this slot’s capture to distinguish the two.",
    122:"Use the second capture for the other figurine on that beach.",
    125:"Look in shallow water at the larger island’s northeastern tip.",
}
SPECIAL = {
    "cocaine-flamingos-dock":"This pin groups Belpoint dock finds; it does not identify a single slot.",
    "cocaine-flamingos-2":"A grouped marker at Richard Barebone State Park. Use the independent wreck and shoreline slots.",
    "cocaine-flamingo-hidden-package-110":"Several Meerwunder entries are beside or on freight containers; this pin has not been paired to an exact one.",
    "cocaine-flamingo-160-key-lento":"The name reports a reward and the area, not a distinct placement among the Key Lento entries.",
    "cocaine-flamingo-floating":"Not enough evidence to pair this water-side marker to a specific Buckskin entry.",
}
COLLECT = "In GTA VI Story Mode, break the pink figurine with the black-and-white beak. Decorative yellow-beaked figures do not count."
REF = "Use the number in the linked county guide. Guide numbers are not shown in the game."


def enrich_flamingos(entries, record, slugify):
    groups = json.loads((Path(__file__).parent / "data/flamingo_reference_slots.json").read_text(encoding="utf-8"))
    by_slug = {e["slug"]:e for e in entries}
    paths = {e["path"] for e in entries}
    legacy = {s:e for s,e in by_slug.items() if e.get("published") and not e.get("retired") and e.get("source_type")=="Cocaine flamingo"}
    county_guides = {c:"flamingo-route-"+slugify(c) for c in groups}
    matched = set()

    def new(category, slug, title, summary, group, **kw):
        path = ("/guides/" if category=="guias" else "/collectibles/") + slug
        assert slug not in by_slug and path not in paths
        row = record(category,slug,title,summary,"grassrivers",group,"community",path=path,published=True,order=1240,**kw)
        by_slug[slug]=row
        entries.append(row)
        paths.add(path)
        return row

    for county, locations in groups.items():
        slug = county_guides[county]
        source = SOURCE+"#"+county.replace("-"," ").lower().replace(" ","_")
        guide = new("guias",slug,f"Flamingos in {county}",f"Work through {len(locations)} separately documented figurines in this county.","Flamingo routes",flamingo_group=county)
        add_evidence(guide, facts=[("Guide range",f"#{locations[0][0]}–#{locations[-1][0]}."),("Count",f"{len(locations)} documented figurines."),
                                  ("Counted areas"," · ".join(dict.fromkeys(row[1] for row in locations))),
                                  ("Finding the target",COLLECT),("Numbering",REF)],sources=[source,COMPLETE])
        guide["flamingo_refs"]=[GUIDE]
        for num, area, terrain in locations:
            row = None
            if num in VERIFIED:
                key,check_county,check_area = VERIFIED[num]
                assert key not in matched
                row = legacy[key]
                assert row["source_county"]==check_county==county and row["source_area"]==check_area
                matched.add(key)
            else:
                token=f"flamingo-field-{num:03d}-{slugify(area)}"
                row=new("collectibles",token,f"Flamingo #{num:03d} · {area}",
                        HINTS.get(num,f"Look for the figurine around {area}. The linked guide shows the exact spot."),
                        "Flamingo figurines", source_area=area,source_county=county,spoiler=False)
            row.update(flamingo_slot=num,flamingo_group=county)
            facts=[("Guide slot",f"#{num} · {county}"),("Area in walkthrough",area),("Setting",terrain),
                   ("Finding the target",COLLECT),("Numbering",REF)]
            if num in HINTS:
                facts.append(("Local landmark",HINTS[num]))
            if num not in VERIFIED:
                facts.append(("Map evidence","Use the linked in-game screenshot for the position. The Hub has not assigned this slot a new pin."))
            row["flamingo_refs"]=[GUIDE,slug]
            companion={2:"waink-curiosity-beach-party-site",31:"waink-landmark-belpoint-lighthouse"}.get(num)
            if companion in by_slug and by_slug[companion].get("published"):
                row["flamingo_refs"].append(companion)
                landmark=by_slug[companion]
                landmark.setdefault("flamingo_refs",[]).append(row["slug"])
                add_evidence(landmark,facts=[("Nearby figurine","This is a distinct collectible; the landmark scan does not add a flamingo.")],sources=[SOURCE])

            add_evidence(row,facts=facts,sources=[source,COMPLETE])

    for key,row in legacy.items():
        if key in matched:
            continue
        county=row.get("source_county")
        row["flamingo_refs"]=[GUIDE]+([county_guides[county]] if county in groups else [])
        add_evidence(row,facts=[("Flamingo checklist","Imported map reference only. This entry does not add another slot to the checklist."),
                                ("Reconciliation",SPECIAL.get(key,"Check the county guide before marking a specific slot. Sharing a district does not establish a match."))],
                     sources=[SOURCE,COMPLETE])

    overview=new("guias",GUIDE,"GTA VI Flamingo collection roadmap","Find 125 documented figurines in five counties. Any 100 count for GTA VI’s 100% checklist.","Progress guides",flamingo_group="All")
    overview["flamingo_refs"]=list(county_guides.values())
    add_evidence(overview,facts=[("100%","Break any 100 of the 125 distinct figurines in Story Mode."),
                               ("Recognition",COLLECT),("Game progress","Pause → Progress → Collections → Exploration. The game shows the total, not a checklist of individual pins."),
                               ("Tracking map references","The county checklist counts distinct slots. Imported map references are retained for navigation and not counted twice."),
                               ("Other things named Flamingo","Vice City Flamingos cards, living birds and the Inflatable Flamingo are separate systems.")],
                 sources=[SOURCE,COMPLETE,PUSH])

    for key,label,value in (
        ("trofeu-a-long-road","Flamingo requirement","Any 100 of 125 distinct figurines. Neither cards nor decorative figures count."),
        ("inflatable-flamingo","Separate from the figurines","This is a spawnable item, not one of the 125 Story Mode figurines or a base-model scan."),
        ("card-set-vice-city-flamingos","Separate collection","These 24 cards do not count toward the Story Mode flamingo figurines."),
    ):
        row=by_slug.get(key)
        if row and row.get("published"):
            row["flamingo_refs"]=[GUIDE]
            add_evidence(row,facts=[(label,value)],sources=[SOURCE,COMPLETE])
    return entries
