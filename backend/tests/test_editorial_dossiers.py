from content import build_entries
from editorial_dossiers import APPEARANCE_GUIDES, CHALLENGE_ARTICLES, CHALLENGE_SOURCE, DIVING_ARTICLES, EXPLORATION_GUIDES, MEDITATION_CORROBORATION, PLACE_ARTICLES, READING_RACK_PEERS


def test_editorial_pilot_is_original_and_preserves_structured_progress_inputs():
    rows = [e for e in build_entries() if e.get("published") and not e.get("retired")]
    written = [e for e in rows if e.get("editorial_article")]
    assert len(written) == 420
    assert sum(bool(e.get("fish_species")) for e in written) == 35
    assert sum(e.get("racing_kind") == "Gold challenges" for e in written) == 13
    assert sum(e.get("category") == "propriedades" for e in written) == 14
    assert sum(e["slug"].startswith("lure-") for e in written) == 6
    assert sum(e["slug"].startswith("top-fun-") for e in written) == 14
    assert sum(e.get("minigame_kind") == "Video games" for e in written) == 4
    assert sum(e.get("minigame_kind") == "Mini golf" for e in written) == 3
    for venue in (e for e in written if e["slug"].startswith("top-fun-")):
        assert len(venue["racing_references"]) == 5
        assert {"Stage 1", "Stage 2", "Stage 3"} <= dict(venue["facts"]).keys()
    assert any(e["slug"] == "activity-mini-golf" and e.get("minigame_references") for e in written)
    card_sets = [e for e in written if e.get("card_set_total")]
    assert len(card_sets) == 18 and sum(e["card_set_total"] for e in card_sets) == 480
    assert sum(bool(e.get("card_set_detailed")) for e in card_sets) == 10
    assert sum(bool(e.get("card_members")) for e in card_sets) == 10
    assert all(len(e["card_members"]) == e["card_set_total"] for e in card_sets if e.get("card_set_detailed"))
    blocks = [e["editorial_article"] for e in written]
    assert len({b["lede"] for b in blocks}) == len({b["sections"][0][1] for b in blocks}) == 420
    assert all("**" in b["lede"] and b["lede"].count("**") == 2 for b in blocks)
    from editorial_dossiers import WILDLIFE_SPOILERS
    assert {e["slug"] for e in written if e.get("spoiler")} == WILDLIFE_SPOILERS
    assert all(e.get("facts") and e.get("sources") for e in written)
    assert all(e.get("fishing_references") for e in written if e.get("fish_species") or e["slug"].startswith("lure-"))
    assert all(e.get("source_map") and e.get("racing_references") for e in written if e.get("racing_kind") == "Gold challenges")
    from garage_budget import PURCHASES
    index = {e["slug"]: e for e in written}
    for slug, price, discount in PURCHASES:
        row = index[slug]
        lede = row["editorial_article"]["lede"]
        assert f"${price:,}" in lede and f"${discount:,}" in lede
        assert dict(row["facts"])["Vehicle registration slots"] == "1"
        assert "garage-budget-and-little-boxes" in row["setup_refs"]
    assert not any(e["slug"] in ("mcclane-garage", "diablo-roofing-garage") for e in written)

    assert len(PLACE_ARTICLES) == 17
    places = [index[slug] for slug in PLACE_ARTICLES]
    assert sum(place["category"] == "mapa" for place in places) == 6
    assert sum(bool(place.get("source_map")) for place in places) == 10
    assert sum(bool(place.get("dossier_subject_still")) for place in places) == 7
    assert all(any("rockstargames.com/VI/" in url for url in place["sources"]) for place in places if place["slug"] != "mount-kalaga-national-park-visitor-center")
    assert index["official-leonida-map-parks"]["parks_directory"]
    canyon = index["manifest-canyon"]
    assert "top-fun-port-gellhorn" in canyon["racing_references"]
    assert any("powerpyx.com/" in url for url in canyon["sources"])

    assert len(DIVING_ARTICLES) == 17
    dives = [index[slug] for slug in DIVING_ARTICLES]
    dive_sets = [e for e in dives if e.get("diving_kind") == "Kenton sets"]
    discoveries = [e for e in dives if e.get("diving_kind") == "Underwater discoveries"]
    assert len(dive_sets) == 7 and len(discoveries) == 6
    assert sum(int(dict(e["facts"])["Items in this set"]) for e in dive_sets) == 41
    assert all(e.get("diving_refs") for e in dives)
    assert all(not e.get("source_map") for e in discoveries + dive_sets)
    for wreck in discoveries:
        links = [key for key in wreck["diving_refs"] if key.startswith("kenton-set-")]
        assert len(links) == (0 if wreck["slug"].endswith("-ocio") else 1)
        for link in links:
            assert wreck["slug"] in index[link]["diving_refs"]

    assert len(CHALLENGE_ARTICLES) == 25
    challenges = [index[slug] for slug in CHALLENGE_ARTICLES]
    assert all(row["category"] == "challenges" and row.get("challenge_mode") and CHALLENGE_SOURCE in row["sources"] for row in challenges)
    assert len(index["rail-tour"]["challenge_references"]) == 3
    assert "aviation-map-guide" in index["helipad-flyovers"]["challenge_references"]
    assert "diving-roadmap" in index["underwater-treasures"]["challenge_references"]
    assert "independently verified" in str(dict(index["catch-of-the-day"]["facts"])["Reported lure categories"])

    transit = [row for row in written if row.get("transport_kind")]
    assert len(transit) == 13
    assert sum(row["transport_kind"] == "Train stations" for row in transit) == 11
    assert all(row.get("source_map", {}).get("url") for row in transit)
    for row in (e for e in transit if e["transport_kind"] == "Ferry terminals"):
        assert index[row["transport_peer"]]["transport_peer"] == row["slug"]
        article = row["editorial_article"]
        assert "$50" in article["lede"] or "$50" in article["sections"][0][1]
    guide = index["public-transport-guide"]
    assert sum(len(row.get("transport_reference_only", ())) for row in written) == 14
    assert sum(group["total"] for group in guide["transport_coverage"]) == 27
    assert "$100" in guide["editorial_article"]["lede"]
    assert next(row for row in rows if row["slug"] == "taxi")["transport_guide"]

    appearances = [row for row in written if row.get("appearance_venue")]
    assert len(appearances) == 23 and sum(row["appearance_venue"] == "Tattoo studio" for row in appearances) == 9
    assert sum(row["appearance_ultimate"] for row in appearances) == 2
    assert all(row.get("source_map", {}).get("url") for row in appearances)
    assert APPEARANCE_GUIDES <= index.keys()
    guide = index["hair-and-tattoo-shop-guide"]
    assert sum(group["total"] for group in guide["appearance_coverage"]) == 29
    assert len(guide["appearance_references"]) == 6
    stock = index["stock-305"]
    assert stock["dossier_subject_still"] == "stock-305-rockstar"
    assert all(row["dossier_subject_still"] == stock["dossier_subject_still"]
               for row in rows if row["slug"] in ("locations-stock-305", "clothing-stockyard-oclothing001"))
    assert any(url.endswith("/gta-6-new-look-walkthrough")
               for url in index["barber-port-gellhorn-ohaircut017"]["sources"])

    assert EXPLORATION_GUIDES <= index.keys()
    reading = [row for row in written if row.get("reading_set")]
    medit = [row for row in written if row.get("meditation_slots")]
    assert len(reading) == 34 and sum(row["reading_set"] == "Book Swaps" for row in reading) == 7
    assert sum(bool(row.get("source_map")) for row in reading) == 7
    assert len(medit) == 10 and sum(len(row["meditation_slots"]) for row in medit) == 18
    assert all(MEDITATION_CORROBORATION in row["sources"] for row in medit)
    assert not index["meditation-red-rocks"].get("source_map")
    assert sum(map(len, READING_RACK_PEERS.values())) == 12
    for slug, peers in READING_RACK_PEERS.items():
        assert all(peer in index[slug]["exploration_refs"] and slug in index[peer]["exploration_refs"] for peer in peers)


def test_aviation_articles_keep_hub_pins_separate_from_aircraft_and_flyovers():
    from aviation_catalogue import AIRCRAFT_LOCATIONS, GUIDE, MAP_PEERS, SOUTHWIND, WAYPOINT
    from editorial_dossiers import AVIATION_ARTICLES

    index = {e["slug"]: e for e in build_entries() if e.get("published") and not e.get("retired")}
    guide, challenge = index[GUIDE], index["helipad-flyovers"]
    assert guide["aviation_coverage"][0]["mapped"] == 50
    assert sum(row.get("aviation_kind") == "Helipads" for row in index.values()) == 50
    assert dict(challenge["facts"])["Target"] == "41" and challenge["challenge_mode"]
    assert len(challenge["editorial_article"]["sections"]) == 3
    assert "43 candidate pads" in challenge["editorial_article"]["lede"]
    assert len(AVIATION_ARTICLES) == 20
    assert all(index[slug]["editorial_article"] for slug in AVIATION_ARTICLES)
    assert SOUTHWIND in guide["aviation_refs"] and challenge["slug"] in guide["aviation_refs"]
    assert GUIDE in challenge["challenge_references"]
    for first,second in MAP_PEERS:
        a,b = index[first],index[second]
        assert a["source_map"] and b["source_map"] and a["source_map"] != b["source_map"]
        assert first in b["aviation_refs"] and second in a["aviation_refs"]
        assert a["aviation_kind"] == "Helipads" and GUIDE in a["aviation_refs"]
    assert {AIRCRAFT_LOCATIONS, WAYPOINT} <= set(index["maverick-helicopter"]["sources"])
    assert "isn't present every time" in index["maverick-helicopter"]["editorial_article"]["lede"]


def test_snapmatic_leads_do_not_duplicate_decks_study_slots_or_spoiler_records():
    from editorial_dossiers import DECK_ARTICLES, WILDLIFE_ARTICLES, WILDLIFE_SPOILERS
    from wildlife_activities import SNAPMATIC_ROSTER

    index = {e["slug"]: e for e in build_entries() if e.get("published") and not e.get("retired")}
    status = index["legendary-source-status"]
    lead = index["snapmatic-leaf-links-reptile"]
    assert len(SNAPMATIC_ROSTER) == len(set(SNAPMATIC_ROSTER)) == 9
    assert len(WILDLIFE_ARTICLES) == 28 and len(WILDLIFE_SPOILERS) == 13
    assert all(index[slug]["editorial_article"] for slug in WILDLIFE_ARTICLES)
    assert all(index[slug]["spoiler"] for slug in WILDLIFE_SPOILERS)
    assert set(SNAPMATIC_ROSTER) <= set(status["wildlife_references"])
    assert "Unique Panther" not in repr(status["editorial_article"]) + repr(status["facts"])
    assert lead["spoiler"] and not lead.get("study_tab") and not lead.get("source_map")
    assert len([row for row in index.values() if row.get("study_tab") == "Hunting"]) == 61
    assert len([row for row in index.values() if row.get("sub_group") == "Target decks" and row["slug"] in DECK_ARTICLES]) == 15
    for deck,subject in zip(DECK_ARTICLES[12:], SNAPMATIC_ROSTER[6:]):
        assert subject in index[deck]["wildlife_references"] and deck in index[subject]["wildlife_references"]
    assert dict(index["legendary-hunter"]["facts"])["Target"] == "8"
    assert dict(index["unique-crocodile"]["facts"])["In-game tab"] == "Hunting"


def test_pool_articles_preserve_the_seven_named_opponents_and_existing_venue_art():
    from minigame_catalogue import OPPONENTS, POOL, POOL_VENUES, SPORT

    rows = {r["slug"]: r for r in build_entries() if r.get("published")}
    pool = rows["activity-pool"]
    assert set(OPPONENTS) < set(pool["minigame_references"])
    assert "five different opponents" in pool["editorial_article"]["lede"]
    assert sum(r.get("minigame_kind") == "Pool opponents" for r in rows.values()) == 7
    practice = [r for r in rows.values() if r.get("minigame_kind") == "Practice pool"]
    assert len(practice) == 10 and all(not r.get("editorial_article") for r in practice)
    for table, venue in POOL_VENUES.items():
        assert venue in rows[table]["minigame_references"] and table in rows[venue]["minigame_references"]
        assert rows[table]["source_map"] and rows[table]["editorial_article"]
        assert not rows[table].get("dossier_subject_still")
    assert rows[POOL_VENUES["pool-table-key-lento-opool015"]]["dossier_subject_still"] == "rusty-anchor-rockstar"
    assert rows[POOL_VENUES["pool-table-port-gellhorn-opool005"]]["dossier_subject_still"] == "delights-exterior-rockstar"
    for slug in ("pool-streak", "triple-bank", "8-ball-break"):
        row = rows[slug]
        assert {SPORT, POOL} <= set(row["sources"])
        assert "activity-pool" in row["challenge_references"] and row["editorial_article"]


def test_golf_articles_separate_gameplay_formats_and_keep_existing_pins():
    from minigame_catalogue import (
        COURSES, FRONTIER, GOLF_CHALLENGES, GOLF_HELP, GOLF_KIOSK,
        KING, LEAF_CLUB, LEAF_COURSE, MINI, SHORELINE_GOLF,
    )

    rows = {r["slug"]: r for r in build_entries() if r.get("published")}
    assert {r["slug"] for r in rows.values() if r.get("minigame_kind") == "Mini golf"} == set(MINI)
    assert {r["slug"] for r in rows.values() if r.get("minigame_kind") == "Full golf"} == set(COURSES)
    assert rows[SHORELINE_GOLF]["minigame_kind"] == "Other golf marker"
    assert rows[SHORELINE_GOLF]["source_map"] and rows[SHORELINE_GOLF]["editorial_article"]
    assert KING in rows[SHORELINE_GOLF]["minigame_references"]
    assert LEAF_CLUB in rows[LEAF_COURSE]["minigame_references"] and LEAF_COURSE in rows[LEAF_CLUB]["minigame_references"]
    for slug in GOLF_CHALLENGES:
        assert {KING, FRONTIER} <= set(rows[slug]["challenge_references"])
        assert GOLF_HELP in rows[slug]["sources"]
    assert "30 minutes" in rows["golf-rookie"]["editorial_article"]["lede"]
    assert "$10" in rows[KING]["editorial_article"]["lede"] and GOLF_KIOSK in rows[KING]["sources"]
    assert "39" in rows[KING]["editorial_article"]["sections"][0][1]
    assert "forty" in rows[FRONTIER]["editorial_article"]["sections"][0][1]
    assert not any(rows[slug].get("dossier_subject_still") for slug in (*MINI, *COURSES))


def test_phone_articles_keep_the_camera_and_scanner_collections_separate():
    from editorial_dossiers import PHONE_ARTICLE_SOURCES
    entries = {row["slug"]: row for row in build_entries() if row.get("published")}
    targets = [entries[slug] for slug in PHONE_ARTICLE_SOURCES]
    assert len(targets) == 12
    assert all(PHONE_ARTICLE_SOURCES[row["slug"]] in row["sources"] for row in targets)
    murals = [row for row in targets if row.get("waink_other") == "1010"]
    assert len(murals) == 5
    assert all("1010-cheetah" in row["waink_links"] for row in murals)
    billboards = [row for row in targets if row["slug"].startswith("pee-wees-billboard-")]
    assert len(billboards) == 4
    assert all("peewees-belville" in row["waink_links"] for row in billboards)


def test_no_flusher_articles_keep_counts_pins_and_variants_distinct():
    from editorial_dossiers import NO_FLUSHER_ARTICLES, NO_FLUSHER_TAGS
    entries = {row["slug"]: row for row in build_entries() if row.get("published")}
    tags = {row["slug"] for row in entries.values() if row.get("waink_set") == "No Flusher Tags"}
    assert tags == set(NO_FLUSHER_TAGS)
    assert all(entries[slug].get("source_map") for slug in tags)
    guide = entries["waink-scan-roadmap"]
    assert tags <= set(guide["waink_links"])
    prize = entries["andrew-nodes-thrax"]
    assert prize.get("scan_status") == "standout" and prize.get("vehicle_photo")
    assert prize["slug"] in guide["waink_links"]
    assert all(set(sources) <= set(entries[slug]["sources"]) for slug, sources in NO_FLUSHER_ARTICLES.items())


def test_wyman_wreck_editorials_do_not_replace_pin_or_variant_identities():
    from editorial_dossiers import WYMAN_ARTICLES
    entries = {row["slug"]: row for row in build_entries() if row.get("published")}
    wrecks = [entries[slug] for slug in WYMAN_ARTICLES if slug.startswith("wyman-car-part-")]
    assert len(wrecks) == 15
    assert len({row["source_map"]["url"] for row in wrecks}) == 15
    assert all(not row.get("dossier_subject_still") for row in wrecks)
    models = {
        "axanthic-transgressor": "axanthic",
        "survivor-riata": "survivor",
        "endurance-mamba-gt": "endurance",
        "revival-kit-car": "revival",
        "born-free-deviant": "deviant",
    }
    assert all(entries[slug].get("dossier_subject_still") == "wyman-" + key for slug, key in models.items())
    assert all(entries[slug].get("scan_status") == "standout" for slug in models)
    assert not entries["reynolds-kit-car"].get("dossier_subject_still")
    assert all(entries[slug].get("editorial_article") and set(sources) <= set(entries[slug]["sources"]) for slug, sources in WYMAN_ARTICLES.items())
