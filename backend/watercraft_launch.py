"""Gameplay-documented Story Mode launch guide, separate from vehicle map markers."""
from mission_guides import add_evidence

GUIDE = "launch-a-jet-ski-in-key-lento"
HOME = "jasons-safehouse"
MAP = "waterfront-map-guide"
SCAN = "vehicle-scans-water-and-air"
MARKER = "jet-ski-trailer"
RIDE = "seashark-hydroblast"
PICKUP = "vapid-ganado-70"
DEMO = "https://www.youtube.com/watch?v=DTj9qsKzkAY"
HITCH = "https://www.youtube.com/watch?v=BPFvxWTy-zQ"
CONTROLS = "https://support.rockstargames.com/articles/4jUHNdP22SmaKSF8DWqhXC/how-to-change-grand-theft-auto-vi-settings"
FIELD = "https://gta.guide/gta-6/guides/boats-and-jet-skis"
DATE = "2026-12-07"


def enrich_watercraft_launch(entries, record):
    public = {row["slug"]: row for row in entries if row.get("published") and not row.get("retired")}
    assert GUIDE not in {row["slug"] for row in entries}
    assert public[HOME].get("source_area") == "Key Lento"
    assert public[MARKER].get("source_area") == "Port Gellhorn"
    assert public[RIDE]["kind"] == public[PICKUP]["kind"] == "vehicles"

    guide = record(
        "guias", GUIDE, "Launch Jason’s jet ski in Key Lento",
        "Get the Story Mode jet ski from Jason’s driveway into the water. Start at the Key Lento safehouse and use a pickup with a tow hitch.",
        "map", "Transport guides", "community", path="/guides/" + GUIDE, order=1404, published=True, spoiler=False,
        setup_label="From driveway to water",
        setup_sections=[
            ("Find the trailer at the safehouse",
             "In Chapter 1, check beside the driveway at Jason’s Key Lento home. The personal watercraft is already on a trailer. The Hub’s separate Jet Ski (trailer) map marker is in Port Gellhorn, not at this house."),
            ("Hitch with the pickup",
             "Use Jason’s Vapid Ganado with a tow hitch. Line up the rear of the pickup with the trailer tongue and reverse slowly until the game attaches it. If nothing connects, pull forward, straighten both and check that the pickup has a hitch."),
            ("Launch at the ramp",
             "Tow the trailer down to the local ramp. Reverse straight into the shallows until the jet ski floats, then get out and board it. Follow the prompts on your screen if you need to detach the trailer; backing in straight makes it easier to correct your line."),
            ("Plan the return",
             "Keep an eye on the fuel indicator during longer trips. The gameplay guides report that powered watercraft can run out; a marina pin or a road fuel-station marker is not evidence that you can refuel there. Check Land & Water Vehicles in Settings if the on-screen controls don't match your setup."),
            ("Check the game’s scan log separately",
             "After riding, check Progress for the base watercraft model before marking the Hub checklist. A trailer marker documents a pickup location, not another model or a guaranteed scan."),
        ],
        setup_refs=[HOME, RIDE, PICKUP, MAP, SCAN],
    )
    add_evidence(guide, facts=[
        ("Mode", "Story Mode, starting in Chapter 1"),
        ("Start", "Jason’s Key Lento safehouse driveway, not the Port Gellhorn marker"),
        ("Demonstrated watercraft", "Seashark Hydroblast"),
    ], sources=[DEMO, HITCH, CONTROLS, FIELD])
    guide["checked_at"] = DATE

    for slug, label, title, copy, sources in (
        (HOME, "At the driveway", "Launch the trailer jet ski",
         "The driveway trailer is a different starting point from the boat moored at the dock. The launch guide follows the Key Lento pickup shown in gameplay.", [DEMO, HITCH]),
        (MAP, "Put a boat ramp to use", "Map pins are not boat spawns",
         "Use the ramp layer to find ways onto the water. If you are starting near Jason’s house, the launch guide shows how the trailer works without treating every waterfront marker as a spawn or fuel stop.", [DEMO, FIELD]),
        (SCAN, "Riding versus recording", "Look for the base model in Progress",
         "The trailer ride gives you access to the Hydroblast shown in the launch demonstration. Check that the exact base model appears in Progress before ticking it off in the Hub.", [DEMO]),
        (MARKER, "Which trailer is this?", "Port Gellhorn map reference",
         "This pin records a separate trailer in Kelly County. Jason’s Chapter 1 launch starts by his driveway in Key Lento in Mariana County.", [DEMO]),
    ):
        row = public[slug]
        row.update(setup_label=label, setup_sections=[(title, copy)], setup_refs=[GUIDE])
        add_evidence(row, sources=sources)
        row["checked_at"] = DATE
    return [*entries, guide]
