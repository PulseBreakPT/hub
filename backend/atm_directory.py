"""Existing Story Mode ATM location markers; no invented machine availability."""
from collections import Counter
import re
from mission_guides import add_evidence

SOURCE = "https://www.powerpyx.com/gta-6-deposit-cash-into-buckme-walkthrough/"
GAME_CAPTURE = "https://www.youtube.com/watch?v=kS8QsbH6bhE"
SUPPORT = "https://support.rockstargames.com/articles/5hSbxodEFeNbU1wARy1p4X/cannot-put-any-more-money-in-my-buckme-account-in-grand-theft-auto-vi"
GUIDE = "buckme-atm-map-guide"

def enrich_atm_directory(entries, record):
    points, counties = set(), Counter()
    catalogue = []
    for row in entries:
        if not (row.get("published") and not row.get("spoiler") and row["category"] == "collectibles" and row.get("sub_group") == "Cash" and row["title"].startswith("ATM · ") and re.fullmatch(r"atm-[a-z0-9-]+-(?:oatm\d+|h[a-f0-9]+)",row["slug"])):
            continue
        pin=row["source_map"]
        coords=(int(pin["x"]),int(pin["y"]))
        assert coords not in points and pin["coordinate_system"]=="GTA Town native map coordinates"
        assert pin["url"]=="https://gtatown.com/locations/"+row["source_id"]
        points.add(coords)
        county=row["source_county"]
        counties[county]+=1
        catalogue.append(row)
        row["atm_marker"] = True
        add_evidence(row,facts=[
            ("Marker type","Community-mapped in-game ATM reference. Nearby shop names orient the player, not the machine's official name."),
            ("Account use","After setting up BuckMe in the story, select the ATM Finder in the in-game phone app or use the game map index."),
            ("Coverage","A directory map pin is not a unique entry in the game's cash-deposit counter or an additional bank venue."),
        ],sources=[SOURCE,GAME_CAPTURE])
    assert len(catalogue)==171
    assert counties=={"Vice-Dale County":137,"Mariana County":15,"Kelly County":13,"Leonard County":4,"Lummox County":2}, counties
    assert GUIDE not in {e["slug"] for e in entries}
    guide=record("guias",GUIDE,"Find ATMs and use BuckMe",
        "Find 171 existing ATM map references across Leonida and understand BuckMe account access and Story Mode limits.",
        "shops","Money guides","community",path="/guides/"+GUIDE,published=True,spoiler=False,order=1400,
        atm_counties=[dict(county=county,count=count) for county,count in sorted(counties.items(),key=lambda x:(-x[1],x[0]))])
    add_evidence(guide,facts=[
        ("Game scope","GTA VI Story Mode only. These are locations inside the fictional game world."),
        ("Find a machine","Use the in-game BuckMe app's ATM Finder after setting up the account. Discovered locations also appear under Personal → Cash Deposits in the game's map index."),
        ("Checking deposits","Use the ATM for the character's Checking account. The Family Savings balance is separate."),
        ("A full account","Rockstar Support confirms that story progression raises account limits. Pending Checking payments can process after the upgrade."),
        ("Map coverage","171 existing Hub references. Three ATM records filed under bank objectives do not inflate this list. The total is not an official completion number."),
        ("Photos","Landmark names are orientation clues. The directory uses text and map links, not photos of unrelated machines."),
    ],sources=[SOURCE,GAME_CAPTURE,SUPPORT])
    return [*entries,guide]
