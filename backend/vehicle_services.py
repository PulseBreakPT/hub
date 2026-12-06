"""Reviewed Story Mode service branches; preserve all existing map identities."""
import json
from pathlib import Path
from mission_guides import add_evidence

MARIANA = "Mariana County"
VICE = "Vice-Dale County"
KELLY = "Kelly County"
LEONARD = "Leonard County"
LUMMOX = "Lummox County"
GUIDE = "vehicle-services-guide"
DIRECTORY = {
    "Mod shops": (
        "https://www.powerpyx.com/gta-6-all-mod-shops-locations/",
        "Fit performance or appearance upgrades; the options depend on the specialist and vehicle.",
        "Orange car icon → Mod Shops",
        [
            ("Coastal Auto Care", MARIANA, None, "Retro cars and period styling."),
            ("Capri Classic", MARIANA, "mod-shop-capri-ovehiclemodshop007", "American muscle cars."),
            ("Two Wheel Fury Motorsports", VICE, "mod-shop-southside-ovehiclemodshop008", "Sport bikes and track styling."),
            ("Euroform Automotive", VICE, "mod-shop-little-cuba-ovehiclemodshop005", "Luxury cars and upscale trim."),
            ("Vice Auto Customs", VICE, "mod-shop-balsero-ovehiclemodshop009", "Tuners and street-racing trim."),
            ("Lowballers Customs", VICE, "balsero-shop-l2396", "Lowriders; wheels and cabin trim for older sedans."),
            ("Rideout Customs", VICE, "rideout-customs", "Donks; custom wheels and interiors. Ultimate Edition."),
            ("Vice Vinyl", VICE, "mod-shop-stockyard-ovehiclemodshop011", "Vinyl wraps and liveries."),
            ("Stockyard Speedshop", VICE, "mod-shop-stockyard-ovehiclemodshop012", "Hot rods and vintage styling."),
            ("Whisler Motorsport", KELLY, None, "Track and race cars."),
            ("Dirt Merchants", KELLY, "mod-shop-gellhorn-ovehiclemodshop013", "Dirt bikes and all-terrain trim."),
            ("Wasteland Off-Road", KELLY, "mod-shop-port-gellhorn-ovehiclemodshop014", "Off-road cars and all-terrain trim."),
            ("One-Eyed Willie’s Auto Shop", LEONARD, "mod-shop-north-leonard-county-ovehiclemodshop015", "Off-road builds and hand-painted liveries. Ultimate Edition."),
            ("Ledford Motorcycle Workshop", LUMMOX, "mod-shop-grayson-ovehiclemodshop016", "Choppers and classic American motorcycles."),
        ],
    ),
    "Pay ’n’ Spray": (
        "https://www.powerpyx.com/gta-6-all-pay-n-spray-locations/",
        "Repair vehicle damage or change its colour. Repairing also cleans the vehicle.",
        "Orange spray-can icon → Pay ’n’ Sprays",
        [
            ("Southwind", MARIANA, "pay-n-spray-goose-key-opaynspray001", ""),
            ("Key Lento", MARIANA, "pay-n-spray-key-lento-opaynspray002", ""),
            ("Watson Bay", MARIANA, "pay-n-spray-watson-bay-opaynspray003", ""),
            ("Grassrivers", MARIANA, "pay-n-spray-east-capri-opaynspray004", ""),
            ("Hamlet", VICE, "pay-n-spray-hamlet-opaynspray005", ""),
            ("Salton", VICE, "pay-n-spray-southside-opaynspray006", ""),
            ("West Vice-Dale County", VICE, "pay-n-spray-west-vice-dale-county-cef77ca2", ""),
            ("Downtown", VICE, "pay-n-spray-downtown-c1b595fa", ""),
            ("Balsero", VICE, "pay-n-spray-balsero-c401cf0d", ""),
            ("La Perle", VICE, "pay-n-spray-la-perle-c7047db8", ""),
            ("Stockyard", VICE, "pay-n-spray-stockyard-cd0503f9", ""),
            ("Waxman Island", VICE, "pay-n-spray-waxman-island-cc7f876d", ""),
            ("Ocean Beach", VICE, "pay-n-spray-ocean-beach-east-opaynspray013", ""),
            ("Washington Beach", VICE, "pay-n-spray-washington-island-opaynspray014", ""),
            ("Waning Sands", LEONARD, "pay-n-spray-waning-sands-opaynspray015", ""),
            ("Port Gellhorn", KELLY, "port-gellhorn-building-l3652", ""),
            ("Ambrosia", KELLY, "pay-n-spray-ambrosia-ca839927", ""),
            ("Grayson", LUMMOX, "pay-n-spray-grayson-opaynspray018", ""),
            ("Millport", LUMMOX, "pay-n-spray-millport-ce7aab65", ""),
        ],
    ),
    "Car washes": (
        "https://www.powerpyx.com/gta-6-all-car-washes-locations/",
        "Remove cosmetic dirt through the drive-through. Washing is optional and is not damage repair.",
        "Blue car icon → Car Washes",
        [
            ("RON Car Wash · Salton", VICE, "car-wash-salton-ocarwash002", ""),
            ("Park N Glow", VICE, "car-wash-salton-ocarwash003", ""),
            ("RON Car Wash · Balsero", VICE, "car-wash-north-balsero-ocarwash004", ""),
            ("Xero Car Wash · Southside", VICE, "car-wash-southside-ocarwash005", ""),
            ("Xero Car Wash · La Perle", VICE, "car-wash-la-perle-ocarwash006", ""),
            ("RON Car Wash · Bayside", VICE, "car-wash-bayside-ocarwash008", ""),
        ],
    ),
}

FUEL_SOURCE = "https://www.powerpyx.com/gta-6-all-gas-stations-locations/"
FUEL_INDEX = "https://www.gtabase.com/gta-6/map/?feature=gas-station"
with (Path(__file__).parent / "data/fuel_references.json").open(encoding="utf-8") as file:
    FUEL_POINTS = json.load(file)
assert len(FUEL_POINTS) == 57
assert sum(bool(slug) for _, _, slug in FUEL_POINTS) == 39
DIRECTORY["Gas stations"] = (
    FUEL_SOURCE,
    "Refill vehicle fuel in GTA VI. Station prices and fuel types are not confirmed in the sources used here.",
    "Blue fuel icon → Gas Stations",
    [(name, county, slug, "") for county, name, slug in FUEL_POINTS],
)


def enrich_vehicle_services(entries, record):
    active = {e["slug"]: e for e in entries if e.get("published") and not e.get("retired")}
    assert not any(e["slug"] == GUIDE for e in entries)
    mapped, unresolved, coverage = set(), [], []
    for kind, (source, service, icon, branches) in DIRECTORY.items():
        coverage.append({"kind": kind, "total": len(branches), "mapped": sum(bool(b[2]) for b in branches), "source": source})
        for name, county, slug, specialty in branches:
            if slug is None:
                unresolved.append({"name": name, "county": county, "kind": kind, "note": specialty})
                continue
            row = active[slug]
            assert slug not in mapped and row["category"] == "locations"
            assert row["source_category"] == "Shops" and row["source_county"] == county
            assert row.get("source_map", {}).get("url") and not row.get("spoiler")
            mapped.add(slug)
            row.update(vehicle_service_kind=kind, summary=specialty or service)
            facts = [("In-game branch", name), ("In-game service", service), ("Map filter", "Vehicles → " + icon)]
            if specialty.endswith("Ultimate Edition."):
                facts.extend([("Workshop specialty", specialty.removesuffix(" Ultimate Edition.")), ("Edition access", "Ultimate Edition")])
            elif specialty:
                facts.append(("Workshop specialty", specialty))
            sources = [source]
            if kind == "Gas stations":
                sources.append(FUEL_INDEX)
            if kind == "Pay ’n’ Spray":
                sources.append(DIRECTORY["Car washes"][0])
            add_evidence(row, facts=facts, sources=sources)
    assert len(mapped) == 76 and len(unresolved) == 20
    guide = record("guias", GUIDE, "Vehicle service guide",
                   "Choose where to upgrade, repair, repaint, wash or refuel in GTA VI Story Mode.",
                   "shops", "Shopping guides", "community", path="/guides/" + GUIDE,
                   order=1392, published=True, spoiler=False,
                   vehicle_service_coverage=coverage, vehicle_service_reference_only=unresolved)
    add_evidence(guide, facts=[
        ("Upgrade or customise", "Compare each mod shop’s specialty before visiting. Vehicle and cosmetic options vary by workshop."),
        ("Repair and repaint", "Use a Pay ’n’ Spray for damage or a basic colour change. Repair also cleans the car."),
        ("Wash only", "Use a drive-through car wash for cosmetic dirt. Washing is not required for normal driving."),
        ("Refuel", "Fuel stations have their own map filter. Use the fuel indicator on the GTA VI HUD to see when your vehicle is running low. Prices are not listed here."),
        ("Edition availability", "Rideout Customs and One-Eyed Willie’s Auto Shop are listed as Ultimate Edition workshops."),
        ("Story Mode directory", "14 mod shops, 19 Pay ’n’ Sprays, 6 car washes and 57 fuel stations. 76 points match existing Hub pins; 20 named branches have no confirmed Hub pin."),
        ("How to find them", "Open the Vehicles category on GTA VI’s map and pick the relevant filter. Markers appear as the game map is uncovered."),
    ], sources=[*(data[0] for data in DIRECTORY.values()), FUEL_INDEX])
    return [*entries, guide]
