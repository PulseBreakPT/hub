"""Produce a repeatable, read-only editorial audit from a public catalogue export."""
import argparse
import collections
import json
from pathlib import Path


def inventory(rows):
    categories = {}
    paths = collections.Counter()
    slugs = collections.Counter()
    missing_links = []
    queue = collections.defaultdict(list)
    known = {row["slug"] for row in rows}
    relation_fields = ("setup_refs", "aviation_refs", "television_refs", "fishing_refs", "setup_links")
    for row in rows:
        category = row["category"]
        tally = categories.setdefault(category, collections.Counter())
        tally["published"] += 1
        paths[row["path"]] += 1
        slugs[row["slug"]] += 1
        article = row.get("editorial_article")
        dedicated = bool(row.get("dossier_subject_still") or row.get("character_photo") or
                         (row.get("vehicle_photo") or {}).get("path") or
                         (row.get("weapon_photo") or {}).get("path"))
        tally["with_structured_article"] += bool(article)
        tally["with_named_image_reference"] += dedicated
        tally["with_sources"] += bool(row.get("sources"))
        links = [key for field in relation_fields for key in row.get(field, ()) if isinstance(key, str)]
        tally["with_record_relationships"] += bool(links)
        missing_links.extend({"slug": row["slug"], "target": link} for link in links if link not in known)
        if row.get("verified") == "official" and not row.get("sources"):
            queue["P0"].append(row["slug"])
        if category == "guias" and not article:
            queue["P3"].append(row["slug"])
        if not dedicated and category in {"personagens", "veiculos-armas", "propriedades", "wildlife"}:
            queue["P5"].append(row["slug"])
    return {
        "published": len(rows),
        "categories": categories,
        "queue": dict(queue),
        "duplicate_paths": [key for key, count in paths.items() if count > 1],
        "duplicate_slugs": [key for key, count in slugs.items() if count > 1],
        "unresolved_links": missing_links,
        "scope": "Flags only. Named image references do not establish reuse permission or exact subject; article flags do not measure other editorial renderers.",
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("export", type=Path)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    payload = json.loads(args.export.read_text(encoding="utf-8"))
    rows = payload["entries"] if isinstance(payload, dict) else payload
    public = [row for row in rows if row.get("published") is True and not row.get("retired")]
    result = inventory(public)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f'{result["published"]} records across {len(result["categories"])} categories; flags: ' +
          ", ".join(f"{key}={len(items)}" for key, items in result["queue"].items()))


if __name__ == "__main__":
    main()
