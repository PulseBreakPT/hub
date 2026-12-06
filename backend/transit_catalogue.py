"""Cross-reference named GTA VI travel stops without sharing speculative station pins."""
import json
from pathlib import Path
from mission_guides import add_evidence

TRAIN = "https://www.powerpyx.com/gta-6-all-train-stations-locations/"
FERRY = "https://www.powerpyx.com/gta-6-all-ferry-terminals-locations/"
TAXI = "https://www.powerpyx.com/gta-6-how-to-fast-travel/"
GUIDE = "public-transport-guide"


def enrich_transit(entries, record):
    groups = json.loads((Path(__file__).parent / "data/transit_references.json").read_text(encoding="utf-8"))
    active = {e["slug"]: e for e in entries if e.get("published") and not e.get("retired")}
    matched, references, coverage = set(), [], []
    for group, records in groups.items():
        is_train = group == "Train stations"
        source = TRAIN if is_train else FERRY
        assert [x[0] for x in records] == list(range(1, (25 if is_train else 2) + 1))
        count = 0
        for index, county, name, line, slug, image in records:
            assert image.startswith("https://www.powerpyx.com/wp-content/uploads/gta-6-")
            if not slug:
                references.append({"county": county, "name": name, "kind": group, "line": line, "reference": image})
                continue
            row = active[slug]
            assert slug not in matched and row.get("category") == "locations"
            assert row.get("source_county") == county and row.get("source_map", {}).get("url")
            matched.add(slug)
            count += 1
            row.update(transport_kind=group, transport_line=line, transport_label=name)
            facts = [("Game map label", name), ("In-game line", line)]
            if is_train:
                facts.append(("Finding rail service", "Use Vehicles → Train Stations on the in-game map. At the platform, wait for the next arrival."))
            else:
                peer = next(x for x in records if x[0] != index)
                row["transport_peer"] = peer[4]
                facts.extend([
                    ("Ferry destination", peer[2]),
                    ("Fare", "$50 of in-game cash per crossing."),
                    ("Finding the ferry", "Use Vehicles → Transport and look for the white boat symbol."),
                    ("Boarding", "Use the in-game travel prompt near the ferry or interact with the terminal sign."),
                ])
                if index == 1:
                    facts.append(("Alternate map label", "The published Hub marker is labelled Ferry Island. The in-game terminal in the walkthrough is Waxman Island."))
            add_evidence(row, facts=facts, sources=[source, image])
        coverage.append({"kind": group, "total": len(records), "mapped": count, "source": source})
    assert len(matched) == 13 and len(references) == 14
    assert GUIDE not in {e["slug"] for e in entries}
    taxi = active["taxi"]
    taxi["transport_guide"] = True
    add_evidence(taxi, facts=[
        ("Story travel", "The taxi fast-travel prompt is reported to become available after Gone Fishing in Chapter 1."),
        ("Fast-travel fare", "$100 in the gameplay guide; this is the skip-ride fare, not a quoted real-world price."),
    ], sources=[TAXI])
    guide = record("guias", GUIDE, "Public transport & fast travel",
                   "Find GTA VI rail and ferry stops, distinguish four rail lines and see how taxis work in Story Mode.",
                   "map", "Travel guides", "community", path="/guides/" + GUIDE,
                   published=True, order=1393, spoiler=False,
                   transport_coverage=coverage, transport_reference_only=references)
    add_evidence(guide, facts=[
        ("Train stations", "Look under Vehicles → Train Stations for the blue trains. The gameplay source lists 25 stops, including line-only references that are not unique station names."),
        ("Rail lines shown", "Amloco Railway (9 references), Mule City Line (10), Mule Airport Line (3) and Central Line (3). These are map labels, not a stop sequence or a timetable."),
        ("Ferry route", "The two white boat markers connect Waxman Island and Dalton Island."),
        ("Ferry fare", "$50 in-game per crossing; interact at the ferry or at the terminal sign."),
        ("Taxi fast travel", "After the early Gone Fishing mission, set a destination marker; the gameplay guide shows a $100 skip-ride option."),
        ("Bus stops", "The Hub lists existing community map markers separately. A pin does not confirm a timetable, route number or that currently available service stops there."),
        ("Map precision", "13 named rail/ferry references use matching existing pins; 14 retain their documented line and county without an invented pin."),
    ], sources=[TRAIN, FERRY, TAXI])
    entries.append(guide)
    return entries
