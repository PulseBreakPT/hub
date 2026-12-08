#!/usr/bin/env python3
"""Read-only GTA Town/HUB identity crosswalk. Returns aggregate counts only."""
import argparse
import json
import re
import sys
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import urlsplit

SUPPORTED = ("vehicles", "weapons", "cheats", "trophies", "missions", "challenges")
SCOPES = {
    "trophies": {"trofeus"},
    "missions": {"story-missions", "side-missions"},
    "challenges": {"challenges"},
}
SLUG = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
RECORD_PATH = re.compile(r"/(?:[a-z0-9]+(?:-[a-z0-9]+)*/)*[a-z0-9]+(?:-[a-z0-9]+)*")


def record_url(value):
    """Match only ordinary GTA Town paths, ignoring ref queries and fragments."""
    if not isinstance(value, str) or any(c.isspace() for c in value):
        return None
    try:
        parts = urlsplit(value)
    except ValueError:
        return None
    path = parts.path.removesuffix("/")
    if (parts.scheme == "https" and parts.netloc.lower() in {"gtatown.com", "www.gtatown.com"}
            and RECORD_PATH.fullmatch(path)):
        return path
    return None


def title_key(value):
    if not isinstance(value, str):
        return ""
    # Normalize Unicode, case and whitespace without discarding variant
    # numbers, edition qualifiers or punctuation.
    return " ".join(unicodedata.normalize("NFKC", value).casefold().split())


def scopes(row):
    declared = row.get("source_dataset")
    if row.get("kind") in ("vehicles", "weapons"):
        return {row["kind"]}
    if declared == "cheats":
        return {"cheats"}
    return {feed for feed, categories in SCOPES.items() if row.get("category") in categories}


def read_array(path):
    value = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(value, list) or not all(isinstance(row, dict) for row in value):
        raise ValueError(f"{path.name}: expected an array of objects")
    return value


def cheats_rows(groups):
    rows = []
    for group in groups:
        for record in group["records"]:
            snapshot = record.get("source_fields", {})
            rows.append({"published": True, "source_dataset": "cheats",
                         "slug": record["id"], "source_id": snapshot.get("slug"),
                         "gtatown_source": snapshot.get("url"),
                         "title": snapshot.get("name") or record.get("name")})
    return rows


def audit(catalogue, cheats, staged):
    by_url, by_id, by_weak, by_citation = (defaultdict(set) for _ in range(4))
    coverage = {name: Counter() for name in SUPPORTED}
    targets = catalogue + cheats_rows(cheats)
    for position, row in enumerate(targets):
        if row.get("published") is not True or row.get("retired") is True:
            continue
        for feed in scopes(row):
            coverage[feed]["hub_published"] += 1
            urls = [row.get(k) for k in ("gtatown_source", "vehicle_source", "weapon_source")]
            for value in urls:
                if isinstance(value, dict):
                    value = value.get("url")
                if key := record_url(value):
                    by_url[feed, key].add(position)
            for value in (row.get("sources") or []):
                if isinstance(value, dict):
                    value = value.get("url")
                if key := record_url(value):
                    by_citation[feed, key].add(position)
            source_id = row.get("source_id")
            if row.get("source_dataset") == feed and isinstance(source_id, str) and SLUG.fullmatch(source_id):
                by_id[feed, source_id].add(position)
            keys = (title_key(row.get("title")), title_key(row.get("slug")))
            for key in filter(None, keys):
                by_weak[feed, key].add(position)

    group = defaultdict(list)
    unscoped = 0
    for incoming in staged:
        feed = incoming.get("category")
        if not isinstance(feed, str) or feed not in coverage:
            unscoped += 1
            continue
        coverage[feed]["staged"] += 1
        path = record_url(incoming.get("source_url"))
        if not path or not isinstance(incoming.get("record"), dict):
            coverage[feed]["invalid_review"] += 1
            continue
        group[feed, path].append(incoming["record"])

    resolutions = defaultdict(list)
    for (feed, path), rows in group.items():
        counts = coverage[feed]
        if len(rows) != 1:
            counts["duplicate_source_review"] += len(rows)
            continue
        row = rows[0]
        source_id = row.get("slug")
        urls = by_url[feed, path]
        ids = by_id[feed, source_id] if isinstance(source_id, str) else set()
        strong = urls | ids
        if len(strong) > 1:
            counts["conflicting_identity_review"] += 1
        elif len(strong) == 1:
            resolutions[feed, next(iter(strong))].append(bool(urls))
        else:
            keys = [title_key(row.get(field)) for field in ("name", "title", "label", "displayName", "display_name", "slug")]
            weak = by_citation[feed, path] or any(by_weak[feed, k] for k in keys if k)
            counts["possible_existing_review" if weak else "unmatched_review"] += 1
    for (feed, _position), hits in resolutions.items():
        if len(hits) > 1:
            coverage[feed]["conflicting_identity_review"] += len(hits)
        else:
            coverage[feed]["exact_url" if hits[0] else "existing_source_id_review"] += 1

    return {"mode": "metadata-only; never imports or publishes",
            "unique_hub_scope_rows": sum(row.get("published") is True and row.get("retired") is not True and bool(scopes(row)) for row in targets),
            "unsupported_staged_rows": unscoped, "datasets": {name: dict(sorted(values.items())) for name, values in coverage.items()}}


def main():
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument("--staged", required=True, type=Path, help="Local private_candidates.json from the supplied research tool")
    parser.add_argument("--catalogue", type=Path, default=Path("frontend/public/entries.json"))
    parser.add_argument("--cheats", type=Path, default=Path("frontend/src/data/cheats.json"))
    args = parser.parse_args()
    try:
        report = audit(read_array(args.catalogue), read_array(args.cheats), read_array(args.staged))
    except (OSError, ValueError, KeyError, TypeError) as exc:
        # Some exceptions include record values. Only report the exception type.
        parser.exit(2, f"Could not reconcile inputs ({type(exc).__name__}); check file paths and schemas.\n")
    json.dump(report, sys.stdout, indent=2)
    print()


if __name__ == "__main__":
    main()
