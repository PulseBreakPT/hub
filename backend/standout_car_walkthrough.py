"""Link recorded GTA VI sightings to named Standout records without guessing variants."""
from mission_guides import add_evidence

GUIDE = "standout-car-sightings"
PATH = "/guides/" + GUIDE
VIDEO = "https://www.youtube.com/watch?v=RmuvXUffzPM"
CHAPTER_INDEX = "https://cutscenewire.com/games/gta-6/vehicles/gta-6-custom-car-locations-where-to-find-10-custom-cars/"
DATE = "2026-12-07"

SIGHTINGS = (
    ("cuban-hermes", 0, "00:00", "Draper Island docks: the quay guide points to the yellow SCOOP container by bays 25–26.",
     "https://www.gta6zoom.com/en/vehicles/gta-6-albany-cuban-hermes-location/"),
    ("revenant-gauntlet", 57, "00:57", "Compare the Revenant shown in the clip with the reported Ambrosia barn reference. It is not the base Gauntlet.",
     None),
    ("blue-drake-penumbra", 121, "02:01", "Check the fenced container area near Gellhorn Raceway, south of Port Gellhorn. The separate Penumbra FF in the same video is not this variant.",
     "https://gtalab.site/articles/gta-6-blue-drake-penumbra-gellhorn-container/"),
    ("seaspray-emerus", 168, "02:48", "The clip shows the Seaspray build. Use the existing garage reference, not a generic Emerus or another named paint scheme.",
     None),
    ("chameleon-elegy", 242, "04:02", "Look behind the Ocean Beach condos for the Chameleon. This is separate from the Pixel’s construction-site container.",
     "https://alcasthq.com/gta-6-pixel-elegy/"),
    ("dwnplys-schutzen", 364, "06:04", "Use the Stockyard reference for DWNPLY’s build; the clip is from later free roam and the exact first available mission is not verified.",
     None),
    ("pixel-elegy", 411, "06:51", "Find the yellow SCOOP container at the south Capri construction site beside Woodhatch. This is the pixel-livery Elegy, not the Chameleon.",
     "https://alcasthq.com/gta-6-pixel-elegy/"),
    ("apocalypse-stallion", 495, "08:15", "Compare the derby build shown in the clip with the Hub’s reported garage location. Do not use the standard Stallion fiche for this variant.",
     None),
    ("turbo-ruiner", 567, "09:27", "Use the Key Lento yard reference for the Turbo build. The footage is a sighting, not a promise that the car will be there on every visit.",
     None),
)


def add_standout_walkthrough(entries, record):
    public = {row["slug"]: row for row in entries if row.get("published") and not row.get("retired")}
    assert not any(row["slug"] == GUIDE or row["path"] == PATH for row in entries)
    chapters = []
    video_sources = []
    for slug, seconds, time, note, field_source in SIGHTINGS:
        row = public[slug]
        assert row.get("kind") == "vehicles" and row.get("scan_status") == "standout", slug
        timestamp = VIDEO if not seconds else f"{VIDEO}&t={seconds}s"
        sources = [timestamp, CHAPTER_INDEX, *([field_source] if field_source else [])]
        add_evidence(row, facts=[("Recorded sighting", f"CROWNED gameplay · {time}.")], sources=sources)
        row["vehicle_locations"].append({"description": note, "guide": PATH, "source": field_source or timestamp})
        row["checked_at"] = DATE
        chapters.append((f"{time} · {row['title']}", note))
        video_sources.append(timestamp)

    guide = record("guias", GUIDE, "Find nine Standout cars",
        "Match nine named Standouts to gameplay timestamps and existing Hub fichas without confusing them with base-model scans.",
        "car", "Vehicle progress", "community", path=PATH, published=True, order=1412, spoiler=False,
        setup_label="Recorded GTA VI sightings",
        setup_sections=[
            ("Find the exact model", "Use the label in the game and the linked ficha to compare the paint and build before marking it collected. A sighting is not a guaranteed spawn. These builds do not add to the 200 base-model goal."),
            *chapters,
            ("The separate Penumbra FF clip", "The video also has a section at 04:58 called Penumbra FF. The Hub has not matched that customized example to an exact Standout, so it is not included in the nine or assigned to the base Penumbra FF."),
        ],
        setup_refs=[*(row[0] for row in SIGHTINGS), "vehicle-scans-standouts"])
    add_evidence(guide, facts=[("Scope", "Nine exact variant labels. No new location pins, spawn schedules or registration guarantees.")],
                 sources=[VIDEO, CHAPTER_INDEX, *video_sources])
    guide["checked_at"] = DATE
    return [*entries, guide]
