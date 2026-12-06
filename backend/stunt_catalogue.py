"""Reconcile Hub stunt markers with game progression; keep pickup IDs separate."""
from collections import Counter
import json
from pathlib import Path
from mission_guides import add_evidence

PROGRESS = "https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"
TROPHY = "https://www.powerpyx.com/gta-6-grand-theft-auto-vi-trophy-guide-roadmap/"
DIRECTORY = "stunt-roadmap"
ACTIVITY = "activity-parachuting"
COUNTS = {"Stunt jump": 130, "Under the bridge": 202, "Knife flight": 40, "Base jump": 25}
TYPES = {
    "Stunt jump": ("Stunt Jumps", "stunt-jump", "Use the marked ramp and land the jump. You can skip the extra requirement shown on the map icon for basic completion."),
    "Under the bridge": ("Under the Bridges", "under-the-bridges", "Fly beneath the marked span in a plane or helicopter. Approach lined up with the opening and confirm the stunt registers after you clear it."),
    "Knife flight": ("Knife Flights", "knife-flight", "Roll a plane onto its side to pass through the gap between the buildings. A wings-level pass does not qualify."),
    "Base jump": ("Base Jumps", "base-jump", "Start the marked parachute challenge and guide your descent through its rings. A finished run counts without beating par time."),
}
REVIEWED = json.loads((Path(__file__).parent / "data" / "stunt_guide_matches.json").read_text(encoding="utf-8"))


def enrich_stunts(entries, record):
    by_slug = {e["slug"]: e for e in entries if e.get("published")}
    guide_slug = DIRECTORY
    assert guide_slug not in {e["slug"] for e in entries}
    road = record("guias", guide_slug, "GTA VI stunt roadmap",
                  "Plan your route through all four types of stunts. Track the 250-stunt trophy and the separate 300-stunt completion goal.",
                  "guide", "Progress guides", "community", path="/guides/stunt-roadmap", published=True,
                  spoiler=False, order=216,
                  items=["Start with bridges if you prefer to chain several markers in one aircraft trip. Confirm each success in the game log.",
                         "Switch to ramp jumps when exploring by road. Track Knife Flights separately from bridge passes.",
                         "Start a marked Base Jump challenge for parachuting progress. Picking up a parachute on the Hub map is not a stunt.",
                         "Open Progress → Activities → Stunts. The regional breakdown on the Stunt Jumps and Under the Bridges entries helps identify leftovers."],
                  stunt_links=True, stunt_references=[ACTIVITY, "trofeu-cunning-stunts", "trofeu-a-long-road"])
    add_evidence(road, facts=[("Cunning Stunts", "Any 250 of the 397 counted stunts"),
                              ("100% completion", "Any 300 stunts, across all four types"),
                              ("Game breakdown", "130 Stunt Jumps · 202 Under the Bridges · 40 Knife Flights · 25 Base Jumps"),
                              ("Optional extras", "You can leave 97 stunts unfinished for 100%; the map icon’s bonus objectives are distinct from basic stunt completion.")],
                 sources=[PROGRESS,TROPHY])
    entries.append(road)

    checked, counted, seen = Counter(), Counter(), set()
    pickups = 0
    for e in by_slug.values():
        if e.get("source_category") != "Stunts":
            continue
        assert e["category"] == "collectibles" and e.get("source_map"), e["slug"]
        group, slug = e["sub_group"], e["slug"]
        assert group in COUNTS
        if group == "Base jump" and "Number" not in dict(e["facts"]):
            assert e["title"].startswith("Parachute"), e["title"]
            pickups += 1
            e.update(stunt_kind="Parachute pickup", stunt_links=True, stunt_references=[ACTIVITY])
            add_evidence(e, facts=[("Type", "Parachute pickup / access marker"),
                                   ("Counts as a stunt", "No. Pickups are equipment markers, not one of the 25 timed Base Jump courses.")])
            continue

        menu, topic, method = TYPES[group]
        source = f"https://www.powerpyx.com/gta-6-all-{topic}-locations/"
        counted[group] += 1
        e.update(stunt_kind=group, stunt_counted=True, stunt_links=True, stunt_references=[DIRECTORY])
        if group == "Base jump":
            e["stunt_references"].append(ACTIVITY)
        facts = [("Game tracker", f"Progress → Activities → Stunts → {menu}"),
                 ("How to complete", method),
                 ("Progress rules", "One successful stunt contributes to both the 250-stunt trophy and the 300-stunt goal for 100%.")]
        if slug in REVIEWED:
            n, anchor = REVIEWED[slug]
            checked[group] += 1
            seen.add(slug)
            label = f"{'Entry #' + str(n) if n is not None else 'Same named bridge'} in the linked gameplay guide."
            facts.append(("Gameplay reference", label))
            source = f"{source}#{anchor}" if anchor else source
        else:
            facts.append(("Map reference", "Uses the original source marker. The second guide has a different label or county; no individual match is assigned."))
        add_evidence(e, facts=facts, sources=[source])
    assert counted == COUNTS, counted
    assert pickups == 11 and seen == REVIEWED.keys()
    assert checked == {"Stunt jump": 128, "Under the bridge": 182, "Knife flight": 40, "Base jump": 25}, checked

    targets = [
        (ACTIVITY, [("Counted courses", "25 Base Jumps, separate from the 11 Hub equipment and access markers"),
                    ("Basic completion", TYPES["Base jump"][2])], [PROGRESS, "https://www.powerpyx.com/gta-6-all-base-jump-locations/"]),
        ("trofeu-cunning-stunts", [("Stunt requirement", "Any 250 out of 397, combined across the four stunt types.")], [TROPHY, PROGRESS]),
        ("trofeu-a-long-road", [("Stunt requirement", "Any 300 out of 397, in addition to the other 100% requirements.")], [PROGRESS]),
    ]
    for slug, facts, sources in targets:
        e = by_slug[slug]
        e.update(stunt_links=True, stunt_references=[DIRECTORY])
        add_evidence(e, facts=facts, sources=sources)
    return entries
