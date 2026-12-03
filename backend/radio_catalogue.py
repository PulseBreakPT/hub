"""Original directory structure with factual track credits from Rockstar.
GTA Town is cited for community-reported metadata. No third-party tracklist or audio files are mirrored.
"""
import json
from pathlib import Path

def publish_radio(result, record, slugify):
    data = json.loads((Path(__file__).parent / "data" / "radio_credits.json").read_text(encoding="utf-8"))
    for entry in result.values():
        if entry["category"] == "radio":
            entry.update(published=False, retired=True)
    for row in data["records"]:
        key = slugify(row["title"]) if row["legacy"] else "radio-" + row["slug"]
        if key in result and result[key]["category"] != "radio":
            raise ValueError(f"Radio ID collision: {key}")
        facts = [["Genre", row["genre"]]]
        if row["host"]:
            facts.append(["Reported host", row["host"]])
        if row["official_hosts"]:
            facts.append(["Official host credits", "; ".join(row["official_hosts"])])
        if row["reported_count"] is not None:
            facts.append(["Source-reported tracks", str(row["reported_count"])])
        if row["tracks"]:
            facts.append(["Imported credited tracks", str(len(row["tracks"]))])
        sources = [row["source"]]
        if row["tracks"] or row["official_hosts"]:
            sources.append(data["official_source"])
        if row["slug"] == "gta-vi-the-album":
            sources.append("https://www.rockstargames.com/newswire/article/o3982oa93a23k4/the-music-of-grand-theft-auto-vi-in-game-radio-stations")
        result[key] = record("radio", key, row["title"], f'{row["title"]} — {row["genre"]}. Browse the documented music credits and linked station reference.', "music", row["group"], "community", path="/radio/"+row["slug"], published=True, checked_at=data["checked_at"], sources=sources, facts=facts, radio_source=row["source"], radio_host=row["host"], radio_genre=row["genre"], radio_filter=row["filter"], radio_group=row["group"], radio_reported_count=row["reported_count"], radio_tracks=row["tracks"], radio_official_hosts=row["official_hosts"])
