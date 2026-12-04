"""Export the canonical Python catalogue for a read-only GitHub Pages build."""
import json
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))
from content import CATEGORIES, REGIONS, build_entries
from character_catalogue import reviewed_characters

def main():
    entries = sorted(build_entries(), key=lambda e: e.get("order", 0))
    public = [e for e in entries if e.get("published") is True]
    from gtatown_csv import assert_coverage
    print("Uploaded CSV dossier coverage:", dict(assert_coverage(public)))
    from gtatown_csv import read_source
    cheats=json.loads((ROOT / "frontend/src/data/cheats.json").read_text(encoding="utf-8"))
    cheat_rows=[row for group in cheats for row in group["records"]]
    actual={row["id"]:row["source_fields"] for row in cheat_rows}
    expected={row["slug"]:row for row in read_source("cheats")}
    assert len(cheat_rows)==len(actual)==61 and actual==expected, "Missing, duplicate or altered cheat CSV row"
    print("Cheat CSV coverage:",len(actual))
    print("Exact equipment-map relationships:",sum(bool(e.get("related_equipment_path")) for e in public))
    assert len(public) >= 150, "Unexpectedly small public catalogue"
    assert len({e["slug"] for e in entries}) == len(entries), "Duplicate slug"
    assert len({e["path"] for e in public}) == len(public), "Duplicate public path"
    assert all(not e.get("retired") and e.get("checked_at") and e["path"].startswith("/") for e in public)
    assert all(e.get("verified") == "editorial" or e.get("sources") for e in public)
    factions = [e for e in public if e["category"] == "gangues"]
    operations = [i for e in factions for i in e.get("gang_operation_intel", {}).values()]
    standard = [i for i in operations if i["edition"] == "Standard"]
    assert len(operations) == 40 and len(standard) == 39
    assert len({i["map_url"] for i in operations}) == 40
    assert sum(i["type"] == "Front" for i in standard) == 6
    assert any(e["slug"] == "drumboyz" for e in factions)
    assert all(c["path"] in {e["path"] for e in public} for f in factions for c in f.get("gang_connections", []))
    print("Faction dossiers:", len(factions), "operation markers:", len(operations))
    radio = [e for e in public if e["category"] == "radio"]
    assert len(radio) == 34, "Incomplete radio directory"
    assert sum(e["radio_group"] == "Stations" for e in radio) == 20
    assert sum(len(e["radio_tracks"]) for e in radio) >= 750, "Missing official music credits"
    assert all(e["radio_source"] in e["sources"] for e in radio)
    assert all(len({(t["title"].casefold(), (t["artist"] or "").casefold()) for t in e["radio_tracks"]}) == len(e["radio_tracks"]) for e in radio)
    print("Radio entries:", len(radio), "credited track rows:", sum(len(e["radio_tracks"]) for e in radio))
    characters = [e for e in public if e["category"] == "personagens"]
    print("Character dossiers exported:", len(characters), "portraits:", sum(bool(e.get("character_photo")) for e in characters), "facts:", sum(len(e.get("facts", [])) for e in characters))
    reviewed = reviewed_characters()
    by_slug = {e["slug"]: e for e in characters}
    assert len(reviewed["rockstarRoles"]) >= 202, "Official cast snapshot unexpectedly incomplete"
    assert len(set(reviewed["rockstarRoles"].values())) == len(reviewed["rockstarRoles"]), "Merged official roles unexpectedly"
    for role, slug in reviewed["rockstarRoles"].items():
        facts = dict(by_slug[slug]["facts"])
        assert facts.get("Rockstar credit") == role and facts.get("Voice actor"), f"Missing official cast credit: {role}"
    assert len(reviewed["characters"]) == len({row["slug"] for row in reviewed["characters"]}), "Duplicate reviewed character"
    assert len({row["character_photo"] for row in reviewed["characters"] if row.get("character_photo")}) == sum(bool(row.get("character_photo")) for row in reviewed["characters"]), "Reused portrait across characters"
    for record in reviewed["characters"]:
        assert by_slug[record["slug"]]["path"] == record["path"], "Reviewed dossier route changed"
    character_sources = [e["character_source"] for e in characters if e.get("character_source")]
    assert len(set(character_sources)) == len(character_sources), "Duplicate character identity"
    assert not any(e["path"].startswith("/cheats/") for e in public), "Cheats must not export as dossiers"
    vehicles = [e for e in public if e.get("kind") == "vehicles"]
    assert len(vehicles) == len({row["vehicle_source_slug"] for row in vehicles}), "Duplicate vehicle source identity"
    assert all(0 <= score <= 10 for e in vehicles for score in e["stats"].values()), "Bad vehicle rating"
    assert all(e["vehicle_source"] in e["sources"] for e in vehicles), "Missing vehicle data attribution"
    assert all(spot.get("map", "").startswith("https://gtatown.com/map?m=") for e in vehicles for spot in e["vehicle_locations"] if spot.get("map")), "Unexpected map link"
    source_snapshot=json.loads((ROOT / "backend/data/gtatown_vehicles.json").read_text(encoding="utf-8"))
    expected={row["slug"] for row in source_snapshot["vehicles"]}
    by_source={row["vehicle_source_slug"]:row for row in vehicles}
    assert expected <= by_source.keys(), "Missing licensed vehicle identities: "+str(sorted(expected-by_source.keys()))
    assert sum(row.get("free_spawn") is True for row in source_snapshot["vehicles"]) == source_snapshot["free_spawn_count"], "Source free-spawn count mismatch"
    assert all(by_source[row["slug"]].get("vehicle_free_spawn") == row.get("free_spawn") for row in source_snapshot["vehicles"]), "Free-spawn source classification lost"
    print("Vehicle dossiers exported:", len(vehicles), "photos:", sum(bool(row.get("vehicle_photo")) for row in vehicles), "ratings:", sum(bool(row["stats"]) for row in vehicles), "acquisition:", sum(bool(row["vehicle_locations"]) for row in vehicles))
    counts = Counter(e["category"] for e in public)
    aliases = {"vestuario": ["vestuario", "style"], "fauna": ["fauna", "wildlife"], "colecionaveis": ["colecionaveis", "collectibles"]}
    categories = [{**c, "count": sum(counts[k] for k in aliases.get(c["slug"], [c["slug"]]))} for c in CATEGORIES]
    regions = [{**r, "counts": dict(Counter(e["category"] for e in public if e.get("region") == r["slug"]))} for r in REGIONS]
    destination = ROOT / "frontend" / "public"
    for filename, payload in (("catalogue.json", {"entries": entries, "categories": categories, "regions": regions}), ("entries.json", public)):
        (destination / filename).write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":"), allow_nan=False), encoding="utf-8")
    print(f"Exported {len(public)} public records across {len(categories)} categories")

if __name__ == "__main__":
    main()
