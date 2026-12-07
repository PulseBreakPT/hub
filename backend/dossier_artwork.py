"""Assign a credited GTA VI cover, never equating editorial context with exact subject evidence."""
from mission_guides import add_evidence

GALLERY = "https://www.rockstargames.com/VI/media/screenshots"
LAUNCH_GALLERY = "https://www.rockstargames.com/VI/launch-gallery"
FACTION_STILLS = {
    "san4san": ("san4san-rockstar", "Rockstar's Vice City 19 capture shows the letters S4S on a gold chain. The image verifies the visible insignia, not the person's name or a map location."),
    "m7": ("m7-rockstar", "Rockstar's Vice City 21 caption identifies M7 tattoos on two people in the foreground. This is evidence for the insignia, not for individual identities or a specific venue."),
}
REVIEWED_STILLS = {
    "vice-city-dreamin-circoloco": ("vice-city-dreamin-official", "Rockstar Newswire's announcement artwork names the Vice City Dreamin’ compilation."),
    "circoloco-records-radio": ("circoloco-radio-logo", "The publisher identifies the station with the CircoLoco logo on its dedicated GTA VI music page."),
    "american-alligator": ("american-alligator-rockstar", "Rockstar's Grassrivers 01 capture clearly shows a regular dark broad-snouted gator in the foreground. This is not the tracked albino or a named unique animal."),
    "red-lionfish": ("red-lionfish-rockstar", "Rockstar's Leonida Keys 07 underwater capture shows the distinctive striped and fan-finned lionfish represented by this named in-game entry. It does not identify a fishing hotspot."),
    "activity-gym-working-out": ("jason-strength-training-rockstar", "Rockstar’s named Jason Duval gameplay capture shows him strength training with a barbell. It does not identify a particular gym address."),
    "gym-memberships-and-training-guide": ("lucia-training-rockstar", "Rockstar’s Lucia Caminos 09 capture shows Lucia wearing training gear at a workout bench. It illustrates the activity and does not identify any one gym in this directory."),
    "lucia-caminos": ("lucia-training-rockstar", "Rockstar’s named Lucia Caminos 09 capture gives a centred portrait of Lucia in training gear. The earlier boxing image remains a portrait reference."),

    "ocean-view-hotel": ("ocean-view-hotel-rockstar", "Rockstar’s first Vintage Vice City Pack capture shows the distinctive neon Ocean View Hotel sign above Jason and Lucia. It does not confirm hotel access."),
    "vice-city-sign": ("vice-city-sign-rockstar", "Rockstar’s Vice City 01 capture clearly shows the giant airport sign and an aircraft overhead. The picture does not establish a map coordinate."),
    "jason-duval": ("jason-portrait-rockstar", "Rockstar’s second named Jason Duval capture is a closer character portrait. The motorcycle capture remains an earlier portrait reference."),

    "electric-fang-tattoo": ("electric-fang-exterior", "Rockstar’s first named studio capture shows the entrance and its Electric Fang Tattoo neon signage."),
    "ricardo-s-tires": ("ricardos-tires-rockstar", "Rockstar’s Vice City 22 capture shows the distinctive Ricardo Tires wheel sign above the red GAS sign."),
    "clothing-key-lento-oclothing044": ("wonder-whale-rockstar", "Rockstar’s Leonida Keys 02 identifies the Wonder Whale landmark and roadside sign, not the shop interior or stock."),
    "the-wonder-whale": ("wonder-whale-rockstar", "The roadside Wonder Whale and named sign identify this Key Lento storefront landmark. The photo does not show the shop inventory."),
    "wonder-whale": ("wonder-whale-rockstar", "Rockstar’s Leonida Keys 02 shows the painted roadside whale and the Wonder Whale sign. It does not show the marked picnic-area bar."),
    "the-wonder-whale-key-lento": ("wonder-whale-rockstar", "The painted whale visible beside the road in Rockstar’s Leonida Keys capture is the sculpture, not a scan of the shop or the picnic-area bar."),
    "hotel-valetta": ("hotel-valetta-rockstar", "Rockstar’s Vice City 03 capture shows the building and readable Hotel Valetta name. It does not establish access to a particular bar."),
    "restaurant-key-lento-ofoodanddrink002": ("rusty-anchor-rockstar", "The exterior and sign identify the restaurant building; this image does not identify a separate in-game outdoor bar counter."),
    "final-chapter": ("final-chapter-rockstar", "The motorcycle riders in Rockstar’s Ambrosia 01 capture wear Final Chapter and Ambrosia patches. This does not depict a specific clubhouse or operation."),
    "the-rusty-anchor": ("rusty-anchor-rockstar", "Rockstar’s Leonida Keys capture shows the building and readable Rusty Anchor sign at this named venue."),
    "starlet-motel": ("starlet-motel-rockstar", "Rockstar's Port Gellhorn capture shows the motel exterior and its readable Starlet Motel sign."),
    "starlet-motel-sign": ("starlet-motel-rockstar", "The left side of the official capture shows this exact illuminated sign."),
    "starlet-motel-safehouse": ("starlet-motel-rockstar", "The exterior is visible in the official Port Gellhorn gallery. The image does not identify a room or disclose a story event."),
    "delights": ("delights-exterior-rockstar", "The official Port Gellhorn capture shows the building exterior and the Delights Cabaret sign. It is not a portrait or a collectible card."),
    "safehouse-key-lento-osafehouse001": ("safehouse-vehicles-rockstar", "Rockstar's named Safehouse Vehicles overview also shows the exterior of this house."),
    "boobie-ike": ("boobie-ike-rockstar", "The named gameplay capture shows Boobie Ike seated at his desk."),
    "dre-quan-priest": ("dre-quan-rockstar", "The first named Dre'Quan capture shows him in the centre with Real Dimez."),
    "raul-bautista": ("raul-bautista-rockstar", "The named gameplay capture shows Raul Bautista speaking on a phone."),
}

# A skyline image does not establish access, pin positions or scan outcomes.
# A place and its WAiNK objective may share a recognition image of the same visible object.
DOWNTOWN_STILLS = {
    "megamundo": ("megamundo-rockstar", "Rockstar's Vice City 11 shows the tower's MEGAMUNDO sign below the multicoloured rooftop emblem.", ("waink-landmark-downtown-periscope",)),
    "dock-ring": ("dock-ring-rockstar", "The lit observation wheel stands over the waterfront behind Sahara Arena in Vice City 08.", ("waink-landmark-dock-ring",)),
    "sahara-arena": ("sahara-arena-rockstar", "The angular facade and arena sign are shown in Vice City 08, with the Dock Ring behind it.", ("waink-landmark-sahara-arena",)),
    "waink-landmark-dock-ring": ("dock-ring-rockstar", "Use the waterfront wheel in Vice City 08 to recognise this landmark. The image is not the WAiNK viewfinder or a new pin.", ("dock-ring",)),
    "waink-landmark-sahara-arena": ("sahara-arena-rockstar", "Vice City 08 shows the arena, not the WAiNK scan indicator. Use the existing scan instructions rather than the screenshot's elevated angle.", ("sahara-arena",)),
    "waink-landmark-downtown-periscope": ("downtown-periscope-rockstar", "In Vice City 11 the oversized white periscope is in the lower right, next to the outdoor seating bowl. The screenshot does not show the scan indicator.", ("megamundo",)),
}

REGION_ART = {
    "vice-city":"vice-city","port-gellhorn":"west-coast","leonida-keys":"map",
    "grassrivers":"grassrivers","ambrosia":"ambrosia","mount-kalaga":"mount-kalaga",
}
COUNTY_ART = {
    "Vice-Dale County":"vice-city","Mariana County":"map","Kelly County":"west-coast",
    "Leonard County":"ambrosia","Lummox County":"mount-kalaga",
}
CONTEXT = {
    "personagens":"duo","gangues":"crew","robberies":"crew","story-missions":"duo",
    "side-missions":"guide","missoes":"duo","propriedades":"property","style-stores":"shops",
    "style":"style","outfits":"outfits","radio":"music","wildlife":"wild","fauna":"wild",
    "brands":"style","trofeus":"hero","challenges":"guide","guias":"guide","answers":"guide",
    "mapa":"map","districts":"map","locations":"map","collectibles":"map","colecionaveis":"map",
    "patches":"hero","fixes":"guide","reviews":"duo","sales":"property","secrets":"grassrivers",
    "noticias":"hero","activities":"guide",
}
# Exact matches reviewed against the Rockstar gallery title, not fuzzy filenames.
NAMED = {
    "brian-heder":"brian-heder-rockstar",
    "cal-hampton":"cal-hampton-rockstar",
    "green-iguana":"wild",
    "stock-305":"shops",
    "jasons-safehouse":"property",
    "rideout-customs":"garage",
    "electric-fang-tattoo":"tattoos",
    "real-dimez":"real-dimez",
    "one-eyed-willie":"one-eyed-willie",
    "sara-s-unisex-salon":"saras-salon",
    "wymans-dominator-buggy-67":"wyman-buggy",
    "vapid-wymans-67-dominator-buggy":"wyman-buggy",
}
ART_KEYS = set(REGION_ART.values()) | set(COUNTY_ART.values()) | set(CONTEXT.values()) | {
    "car","weapons","garage","tattoos","boat","outfits","style","hero",
}


def choose_context(e):
    category = e["category"]
    if e.get("kind") == "vehicles":
        return "boat" if e.get("vehicle_type") in {"boat","watercraft"} else "garage"
    if e.get("kind") == "weapons":
        return "weapons"
    if e.get("flamingo_slot") or e.get("meditation_slots"):
        return COUNTY_ART.get(e.get("source_county"), "grassrivers")
    if e.get("playlist_scan") or category=="radio":
        return "music"
    if e.get("discovered_style"):
        return "tattoos" if e["discovered_style"]=="Magazine tattoos" else "style"
    if e.get("diving_kind"):
        return "boat"
    if e.get("kind")=="mapa" or category in {"mapa","districts","locations","collectibles","colecionaveis","secrets"}:
        return REGION_ART.get(e.get("region") or e["slug"]) or COUNTY_ART.get(e.get("source_county")) or CONTEXT.get(category, "map")
    if category=="wildlife":
        return {"Fish":"boat","Aquatic":"boat","Birds":"grassrivers","Mammals":"mount-kalaga",
                "Cats & Dogs":"vice-city","Hunting":"mount-kalaga"}.get(e.get("study_tab"),"wild")
    if category=="activities":
        if e.get("minigame_kind")=="Video games":
            return "vice-city"
        if e.get("racing_kind") or e.get("sub_group")=="Racing":
            return "car"
        return e["image"] if e.get("image") in {"car","boat","guide","map","wild"} else "guide"
    if category=="brands" and e.get("sub_group")=="Automotive":
        return "garage"
    if category=="guias" and e.get("completion_goal"):
        section=e["completion_goal"]["section"]
        return {"Story & tasks":"duo","Exploration & activities":"map","Discovery":"guide"}.get(section,"guide")
    return CONTEXT.get(category,"guide")


def assign_dossier_artwork(entries):
    for e in entries:
        context = choose_context(e)
        assert context in ART_KEYS
        e["dossier_cover"] = context
        key = NAMED.get(e["slug"])
        if not key and e["category"] == "mapa":
            key = REGION_ART.get(e["slug"])
        if key:
            e["dossier_subject_still"] = key
        if e["category"] == "gangues" and e["slug"] in FACTION_STILLS:
            image_key, reason = FACTION_STILLS[e["slug"]]
            assert not e.get("spoiler") and not e.get("dossier_subject_still")
            e["dossier_subject_still"] = image_key
            add_evidence(e, facts=[("Official image reference", reason)], sources=[LAUNCH_GALLERY])
            e["checked_at"] = "2026-12-07"
        if e["slug"] in DOWNTOWN_STILLS:
            image_key, reason, links = DOWNTOWN_STILLS[e["slug"]]
            assert e.get("published") and not e.get("spoiler") and not e.get("dossier_subject_still")
            e["dossier_subject_still"] = image_key
            if e["category"] == "locations":
                e["verified_landmark_preview"] = True
            e["waink_links"] = list(dict.fromkeys([*(e.get("waink_links") or ()), *links]))
            add_evidence(e, facts=[("Official image reference", reason)], sources=[GALLERY])
            e["checked_at"] = "2026-12-07"
        if e["slug"] in REVIEWED_STILLS:
            image_key, reason = REVIEWED_STILLS[e["slug"]]
            e["dossier_subject_still"] = image_key
            add_evidence(e, facts=[("Official image reference", reason)], sources=[GALLERY])
    return entries
