"""Reconcile existing vehicle identities with the documented GTA VI Progress roster."""
import json
from pathlib import Path
from mission_guides import add_evidence

ROOT = "https://www.powerpyx.com/gta-6-"
ROSTER = ROOT + "all-vehicles-cars/"
SCANS = ROOT + "how-to-study-animals-scan-vehicles/"
COMPLETE = ROOT + "100-completion-checklist-guide/"
GUIDE = "vehicle-scan-roadmap"
METHOD = ("Hold D-pad Up to open WAiNK, aim at a nearby vehicle and scan with R1 (PS5) or RB (Xbox). "
          "The vehicle guide also reports that driving a model once adds it to the Progress Database; check the in-game entry before marking it here.")
RECENT = {
    "reynolds-kit-car": "This build is a candidate for the missing Sports Cars slot, but no matching numbered entry was verified. The existing fiche stays separate.",
    "vapid-riata-70": "The named ’70 Riata has not been matched to the last SUV slot. The Vapid Riata already matched in Pickups is a separate fiche.",
    "pegassi-tempesti": "The base supercar roster lists Pegassi Tempesta separately and does not list Tempesti. This fiche is not a second base scan.",
    "inflatable-flamingo": "This catalogue entry is not matched to a named Progress base slot and is outside the Hub scan counter.",
}
WATERCRAFT_EVIDENCE = {
    "clarion": ("The in-game menu recording labels slot 5 Clarion; an older walkthrough transcribes it as Clario.",
                "https://mygta.gg/vehicles/clarion/"),
    "rugger-cretacean": ("The ordered FullSweep roster lists this fishing boat seventh, matching the gap in the earlier partial roster.",
                         "https://www.fullsweepmap.com/wiki/gta6-vehicle-list/"),
    "bombora-s23-ccs": ("The recorded menu labels slot 20 Bombora S23 CCS. Some guides transpose the last two letters.",
                        "https://mygta.gg/vehicles/bombora-s23-ccs/"),
}
SERVICE_ROSTER = "https://www.gamerguides.com/grand-theft-auto-vi/database/all-vehicles/service"
SEDAN = "https://mygta.gg/vehicles/20-declasse-impaler/"
BIKE = "https://gta6db.io/vehicles/dinka-verus"
SLOT_CORRECTIONS = {
    "interstate-benson-97": ("Gamer Guides labels Trucks slot 1 as the ’97 Benson. An earlier walkthrough transcribes the year as ’95.", SERVICE_ROSTER),
    "vapid-golfer-32": ("Utility slot 4 is this vintage-style golf cart, separate from the two Maibatsu Caddy entries.", SERVICE_ROSTER),
    "interstate-ambulance": ("Emergency slot 2 is the Interstate Ambulance. The Declasse Ambulance is the separate slot 1.", SERVICE_ROSTER),
    "hauners-ridgway": ("Gamer Guides identifies the fictional Ridgway at Military slot 7, left blank in the earlier checklist.", SERVICE_ROSTER),
    "buckingham-valkyrie": ("Gamer Guides lists the Valkyrie at Military slot 8, not in the civilian Aircraft list.", SERVICE_ROSTER),
    "whiffler-airport-bus": ("Transport slot 1 is the Airport Bus, not the regular Whiffler Bus or the Dashound.", SERVICE_ROSTER),
    "declasse-impaler-20": ("The menu recording shows ’20 Declasse Impaler at Sedan slot 12. An older walkthrough lists a different year.", SEDAN),
    "dinka-verus": ("The PS5 menu recording labels the quad Dinka Verus in Bikes slot 29; an earlier guide spells it Versus.", BIKE),
}
SERVICE_GROUPS = ("Trucks", "Utility Vehicles", "Emergency Vehicles", "Military Vehicles", "Industrial Vehicles", "Transport Vehicles")
CRETACEAN = "https://gtatown.com/garage/vehicles/rugger-cretacean"
APPROACH = {
    "Coupes": "Check urban traffic.",
    "Muscle Cars": "Look for a new model in road traffic; paint alone is not a new base model.",
    "Off-Road Vehicles": "Start in rural and off-road areas.",
    "Pickups": "Look for pickups on rural roads.",
    "Sedans": "Busy roads are a practical place to look for distinct sedans.",
    "Sports Cars": "Look around affluent Vice City areas such as Ocean Beach.",
    "Supercars": "Look around affluent Vice City areas such as Ocean Beach.",
    "SUVs": "Check mixed road traffic.",
    "Vans": "Look for vans in road traffic.",
    "Bikes": "The Bikes tab also includes bicycles; check them separately from cars.",
    "Watercraft": "Start at Vice City’s harbour. Watercraft count if registered as base models.",
    "Aircraft": "Check airstrips, the airport and helicopter-marked rooftops. Base aircraft count.",
    "Trucks": "Construction and industrial areas are practical places to start.",
    "Utility Vehicles": "Try construction sites and industrial areas.",
    "Emergency Vehicles": "Check the separate Emergency Vehicles tab rather than counting a police-themed Standout.",
    "Military Vehicles": "Compare the exact name in the separate Military Vehicles tab.",
    "Industrial Vehicles": "Check construction and industrial areas.",
    "Transport Vehicles": "Compare the exact name in the separate Transport Vehicles tab.",
}


def enrich_vehicle_scan_index(entries, record):
    groups = json.loads((Path(__file__).parent / "data/vehicle_scan_slots.json").read_text(encoding="utf-8"))
    active = {e["slug"]: e for e in entries if e.get("published") and not e.get("retired")}
    vehicles = {slug: e for slug, e in active.items() if e.get("kind") == "vehicles"}
    total = sum(g["total"] for g in groups.values())
    missing_by_group = {}
    seen = set()
    slot_evidence = {**WATERCRAFT_EVIDENCE, **SLOT_CORRECTIONS}
    for group, info in groups.items():
        matched = info["matches"]
        assert len(set(matched.values())) == len(matched)
        for slug, slot in matched.items():
            row = vehicles[slug]
            assert slug not in seen and row["sub_group"] == group and 1 <= slot <= info["total"], (slug, slot)
            seen.add(slug)
            row.update(scan_status="base", scan_slot=slot)
            add_evidence(row, facts=[("Progress Database", "Base model — eligible for the goal of 200 distinct vehicles."),
                                     ("In-game slot", f"{group} · {slot} of {info['total']}"),
                                     ("Where to start scanning", APPROACH[group])], sources=[info["source"], SCANS])
            if slug in slot_evidence:
                evidence, source = slot_evidence[slug]
                add_evidence(row, facts=[("Slot verification", evidence)], sources=[source])
            if slug == "rugger-cretacean":
                row["vehicle_locations"].append({"description": "Reported mooring at the Watson Bay jetty; the boat need not be present on every visit.", "source": CRETACEAN})
                add_evidence(row, facts=[("Hull type", "Commercial fishing boat fitted out for shrimping."),
                                         ("Mooring evidence", "The community vehicle guide lists eight possible moorings. Watson Bay is a documented starting point, not a guaranteed spawn.")],
                             sources=[CRETACEAN, "https://www.youtube.com/watch?v=u-cVSYlCOt8&t=1906s"])
        if len(matched) < info["total"]:
            missing_by_group[group] = info["total"] - len(matched)

    variant_total = 0
    unresolved = 0
    for slug, row in vehicles.items():
        group = row["sub_group"]
        if slug in seen:
            continue
        if group.startswith("Standout: "):
            variant_total += 1
            row["scan_status"] = "standout"
            family = group.removeprefix("Standout: ")
            add_evidence(row, facts=[("Progress Database", f"Hub catalogue: Standout · {family}. Standouts do not add a base-model scan."),
                                     ("Finding the base model", "Use the distinct base-model fiche for 100%; a themed variant does not add another slot.")],
                         sources=[ROSTER, COMPLETE])
        else:
            unresolved += 1
            row["scan_status"] = "unmatched"
            explanation = RECENT.get(slug, "A named base slot has not been independently matched to this fiche. Use the exact name in GTA VI’s Progress menu.")
            add_evidence(row, facts=[("Progress Database", "No confirmed match in the Hub base checklist."),
                                     ("Verification note", explanation)],
                         sources=[groups.get(group, {}).get("source", ROSTER)])

    assert all(len(groups[group]["matches"]) == groups[group]["total"] for group in SERVICE_GROUPS)
    assert total == 277 and len(seen) == 275 and variant_total == 281 and unresolved == 4
    source_rows = (
        (GUIDE, "GTA VI vehicle scan roadmap",
         "Track 275 individually matched base models towards the 200-vehicle goal. Standouts are separate.",
         [("100% requirement", "Register any 200 of 277 distinct base models. The 200 target is not the total number of vehicles."),
          ("Controls", METHOD),
          ("Where to check", "Open Progress → Vehicles. Cars, bikes, watercraft, aircraft and service vehicles each have a tab."),
          ("Tracked here", "275 named base models across 18 classes. The final Sports Cars and SUVs slots are not matched with enough evidence."),
          ("Outstanding slots", "; ".join(f"{n} {g}" for g, n in missing_by_group.items())),
          ("Standout count difference", "The published gameplay roster reports 280. The Hub has 281 catalogue fichas tagged Standout, including 17 Street Racer versus 16 listed in the Progress roster. None adds a base scan."),
          ("Local tracking", "Scanning, your collected vehicles and favourites are separate. The Hub does not read or modify your game save.")], [ROSTER, SCANS, COMPLETE, SERVICE_ROSTER, SEDAN, BIKE, *(source for _, source in WATERCRAFT_EVIDENCE.values())]),
        ("vehicle-scans-water-and-air", "Scan boats and aircraft",
         "Use the Watercraft and Aircraft tabs when road traffic is no longer giving you new models.",
         [("Eligible classes", "The game roster lists 28 base watercraft and 16 base aircraft. The Hub matches all 28 watercraft and all 16 aircraft to their roster slots."),
          ("Starting points", "Check Vice City’s harbour, the airport, smaller airstrips and rooftops marked with a helicopter pad. These are starting points, not fixed model spawns."),
          ("Controls", METHOD)],
         [groups["Watercraft"]["source"], groups["Aircraft"]["source"], SCANS, *(source for _, source in WATERCRAFT_EVIDENCE.values())]),
        ("vehicle-scans-service", "Scan service vehicles",
         "Truck, Utility, Emergency, Military, Industrial and Transport entries count separately.",
         [("Coverage", "All 47 service slots in the Hub now match existing dossiers: 11 Trucks, 9 Utility, 7 Emergency, 8 Military, 6 Industrial and 6 Transport."),
          ("Starting points", "Check construction sites, service areas and industrial districts for vehicles that rarely appear in ordinary car traffic."),
          ("Avoid double counting", "A themed Standout or an alternative spelling does not add a new base slot. Check the exact label under Progress → Vehicles → Service.")],
         [SERVICE_ROSTER, ROSTER, COMPLETE]),
        ("vehicle-scans-standouts", "Standout vehicles versus base models",
         "Collect themed cars for their own categories without inflating the 200 base-model goal.",
         [("Base models only", "Standouts are a separate part of the Progress Database. Their collection does not count towards the 200."),
          ("How availability differs", "Base vehicle frequency changes by area. Standouts are often tied to specific locations, quests or rewards."),
          ("Catalogue discrepancy", "The Hub preserves all 281 tagged fichas. The gameplay list reports 280 and one fewer Street Racer. Unresolved catalogue records are not deleted or treated as eligible base models.")],
         [ROSTER, COMPLETE]),
    )
    for slug, title, summary, facts, sources in source_rows:
        path = "/guides/" + slug
        assert not any(e["slug"] == slug or e["path"] == path for e in entries)
        row = record("guias", slug, title, summary, "car", "Vehicle progress", "community",
                     path=path, published=True, order=1110, vehicle_scan_link=True)
        add_evidence(row, facts=facts, sources=sources)
        entries.append(row)

    for slug, facts, sources in (
        ("trofeu-a-long-road", [("Vehicle requirement", "Any 200 distinct base models out of 277; Standouts do not count. Use the base-model checklist to track them separately.")], [COMPLETE, SCANS]),
        ("unwanted-attention", [("Vehicle scan context", "This is the WAiNK vehicle-scanning tutorial. Learning the feature is not the 200-model milestone.")], [ROOT+"unwanted-attention-go-see-cal-walkthrough/", SCANS]),
    ):
        row = active[slug]
        row["vehicle_scan_link"] = True
        add_evidence(row, facts=facts, sources=sources)
    return entries
