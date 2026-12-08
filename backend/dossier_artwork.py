"""Assign a credited GTA VI cover, never equating editorial context with exact subject evidence."""
from mission_guides import add_evidence

GALLERY = "https://www.rockstargames.com/VI/media/screenshots"
LAUNCH_GALLERY = "https://www.rockstargames.com/VI/launch-gallery"
FACTION_STILLS = {
    "san4san": ("san4san-rockstar", "Rockstar's Vice City 19 capture shows the letters S4S on a gold chain. The image verifies the visible insignia, not the person's name or a map location."),
    "m7": ("m7-rockstar", "Rockstar's Vice City 21 caption identifies M7 tattoos on two people in the foreground. This is evidence for the insignia, not for individual identities or a specific venue."),
}
REVIEWED_STILLS = {
    "axanthic-transgressor": ("wyman-axanthic", "Teal finish and dark side stripe match the restored Axanthic, not the base or wreck."),
    "survivor-riata": ("wyman-survivor", "Beige body, sunset stripe and Riata fender mark identify Wyman’s Survivor."),
    "endurance-mamba-gt": ("wyman-endurance", "Red and white body and number 36 match the existing Endurance record."),
    "revival-kit-car": ("wyman-revival", "Pale-green nose, Reynolds badge and wire wheels match the restored Revival."),
    "born-free-deviant": ("wyman-deviant", "The flag livery and Deviant fender script match the Born Free variant."),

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

    "stock-305": ("stock-305-rockstar", "Rockstar’s named screenshot shows the Stock 305 sign on the storefront. This is the same named Stockyard venue as the matching map record."),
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

# Species and activity shots verify appearance, not an individual, venue or progression result.
OUTDOORS_STILLS = {
    "activity-car-meets": ("car-meet-rockstar", "Rockstar’s Vice City 24 capture shows people posing among customized cars at a meet. It does not identify a vehicle model, Salton or the Capri pin."),
    "hairstyle-directory": ("hair-styling-rockstar", "Vice City 20 shows someone working on a seated customer’s hair. It illustrates the activity without confirming a named salon, stylist or Signature Style."),
    "leonida-panther": ("leonida-panther-rockstar", "The ordinary tawny panther in Mount Kalaga 05 is identified by its long, heavy tail and rounded ears. This is not the black variant or Bret’s unique target."),
    "whitetail-deer": ("whitetail-deer-rockstar", "The deer on the right bank of Mount Kalaga 05 illustrate the general Whitetail Deer study entry, not a particular buck, doe or piebald variant."),
    "study-hunting-tab": ("leonida-panther-rockstar", "Mount Kalaga 05 shows an ordinary panther and several deer, examples from this roster. The screenshot does not record a study or prove a spawn."),
    "activity-pool": ("pool-activity-rockstar", "Rockstar’s Cal Hampton 02 capture shows Jason lining up a pool shot while Cal watches. The photograph shows the activity, not a confirmed opponent marker, venue or result."),
    "activity-mini-golf": ("mini-golf-activity-rockstar", "Cal Hampton 01 shows putting on a miniature green with a large gator sculpture. The picture does not establish a course address, score or unlock."),
    "completion-goal-mini-golf": ("mini-golf-activity-rockstar", "A miniature green is the activity to look for. The screenshot is a visual example, not a completed round or a progress count."),
    "activity-fishing": ("fishing-activity-rockstar", "Jason Duval 03 shows a rod being cast from a boat. No landed fish, specific lure or map spot is established by this view."),
    "fishing-tackle-guide": ("fishing-activity-rockstar", "The boat-fishing screenshot shows the activity, not the tackle selection screen. Use the named in-game lure rather than inferring a type from this photograph."),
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


def enrich_music_scene(entries):
    public = {e["slug"]: e for e in entries if e.get("published") and not e.get("retired") and not e.get("spoiler")}
    club, pin = "jack-of-hearts", "nightclub-crosstown-onightclub003"
    crew, studio, music = "only-raw-records-crew", "locations-only-raw-records", "radio-only-raw-records"
    card_set = "card-set-jack-of-hearts-dancers"
    cast = "https://www.rockstargames.com/VI/only-in-leonida"
    assert public[card_set]["card_set_total"] == 36 and public[music]["radio_group"] == "More music"
    for slug, key, summary, note, links in (
        (club, "jack-of-hearts-rockstar", "Rockstar shows Boobie Ike outside the neon Jack of Hearts. The nightclub is a Vice City venue, separate from the nearby Only Raw Records studio and from the collectible card set.",
         "The Jack of Hearts lettering appears above the entrance in Boobie Ike 02. The image does not show venue opening times or a collectible pickup.", [pin, crew, card_set, "boobie-ike"]),
        (pin, "jack-of-hearts-rockstar", "The map’s named Jack of Hearts nightclub reference in Crosstown. The venue fiche and this source marker describe the same nightclub, not two branches.",
         "Compare Rockstar’s illuminated entrance with the named venue. Keep the existing source marker for the location.", [club, studio]),
        (crew, "only-raw-studio-rockstar", "Only Raw Records is a music label in Vice City, not a radio station. Rockstar introduces Boobie Ike as its business partner, Dre’Quan Priest as its music lead, and Real Dimez as an act Dre’Quan signed.",
         "The Only Raw plaque appears beside the mixing desk in Dre’Quan Priest 04. This is the label’s studio scene, not a portrait of everyone in the label.", [studio, music, "dre-quan-priest", "real-dimez"]),
        (studio, "only-raw-studio-rockstar", "The Crosstown map reference for Only Raw Records. Rockstar shows the studio’s label plaque and mixing desk, while the community map supplies the location.",
         "The official screenshot is an interior, not proof of the street entrance, hours or access conditions.", [crew, club, music]),
        (music, None, "A story record label, not a frequency to tune into. Rockstar links Only Raw to Boobie Ike, Dre’Quan Priest and the duo Real Dimez.",
         "The official profiles establish the label and artists; the music index is a separate reference, not a broadcast channel.", [crew, studio, "real-dimez"]),
        (card_set, None, public[card_set]["summary"],
         "The card series is named after the nightclub. Use the individual card map links rather than assuming all 36 are collected inside the venue.", [club]),
    ):
        row = public[slug]
        assert all(ref in public for ref in links)
        row.update(summary=summary, music_scene_refs=links)
        facts = [("Venue and music references", note)]
        if key:
            assert not row.get("dossier_subject_still")
            row["dossier_subject_still"] = key
            if row["category"] == "locations":
                row["verified_landmark_preview"] = True
            facts = [("Official image reference", note)]
        add_evidence(row, facts=facts, sources=[cast, *([GALLERY] if key else [])])
        row["checked_at"] = "2026-12-07"
    return entries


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
        if e["slug"] in OUTDOORS_STILLS:
            image_key, reason = OUTDOORS_STILLS[e["slug"]]
            assert e.get("published") and not e.get("spoiler") and not e.get("dossier_subject_still")
            e["dossier_subject_still"] = image_key
            add_evidence(e, facts=[("Official image reference", reason)], sources=[GALLERY])
            e["checked_at"] = "2026-12-07"
            if e["slug"] == "activity-mini-golf":
                e["items"] = [
                    "Choose a miniature course from the linked locations. Full-size golf courses are a separate activity.",
                    "For the 100% milestone, play at two different miniature courses rather than repeating the same one.",
                ]
            if e["slug"] == "study-hunting-tab":
                links = ["leonida-panther", "whitetail-deer"]
                e["wildlife_references"] = list(dict.fromkeys([*e["wildlife_references"], *links]))
        if e["slug"] in REVIEWED_STILLS:
            image_key, reason = REVIEWED_STILLS[e["slug"]]
            e["dossier_subject_still"] = image_key
            add_evidence(e, facts=[("Official image reference", reason)], sources=[GALLERY])
    return enrich_music_scene(entries)
