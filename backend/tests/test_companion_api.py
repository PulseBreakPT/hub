# Regression tests for Leonida Companion public API (no auth)
import os
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL').rstrip('/')
API = f"{BASE_URL}/api"


@pytest.fixture(scope="module")
def s():
    return requests.Session()


@pytest.fixture(scope="module")
def entries(s):
    r = s.get(f"{API}/entries")
    assert r.status_code == 200
    return r.json()


# Health
def test_root(s):
    r = s.get(f"{API}/")
    assert r.status_code == 200 and "message" in r.json()


# Public listing hygiene
def test_entries_public_only(entries):
    assert len(entries) >= 150
    for e in entries:
        assert "_id" not in e
        assert e.get("published") is True
        assert not e.get("retired")
        assert e.get("verified") in ("official", "community", "editorial")
        assert e.get("path", "").startswith("/")
        assert e.get("checked_at")


def test_non_editorial_have_sources(entries):
    missing = [e["slug"] for e in entries if e["verified"] != "editorial" and not e.get("sources")]
    assert missing == []


def test_unique_slugs_paths(entries):
    assert len({e["slug"] for e in entries}) == len(entries)
    assert len({e["path"] for e in entries}) == len(entries)


# Categories / regions
def test_categories_counts(s, entries):
    cats = s.get(f"{API}/categories").json()
    aliases = {'vestuario': ['vestuario', 'style'], 'fauna': ['fauna', 'wildlife'], 'colecionaveis': ['colecionaveis', 'collectibles']}
    for c in cats:
        expected = sum(1 for e in entries if e["category"] in aliases.get(c["slug"], [c["slug"]]))
        assert c["count"] == expected, c["slug"]


def test_regions(s):
    r = s.get(f"{API}/regions").json()
    assert len(r) == 6
    assert all("counts" in x and "slug" in x for x in r)


# Filters
def test_filters(s, entries):
    v = s.get(f"{API}/entries", params={"category": "veiculos-armas", "kind": "vehicles"}).json()
    assert v and all(e["category"] == "veiculos-armas" and e["kind"] == "vehicles" for e in v)
    rg = s.get(f"{API}/entries", params={"region": "vice-city"}).json()
    assert all(e["region"] == "vice-city" for e in rg)
    assert s.get(f"{API}/entries", params={"category": "nope"}).json() == []


# Detail
def test_detail_and_404(s, entries):
    slug = entries[0]["slug"]
    r = s.get(f"{API}/entries/{slug}")
    assert r.status_code == 200 and r.json()["slug"] == slug and "_id" not in r.json()
    assert s.get(f"{API}/entries/TEST_does-not-exist").status_code == 404


def test_retired_detail_marked(s):
    r = s.get(f"{API}/entries/vapid-ganado")
    assert r.status_code == 200
    d = r.json()
    assert d["retired"] is True and d["published"] is False


# Batch
def test_batch_public_and_retired(s, entries):
    r = s.post(f"{API}/entries/batch", json={"slugs": [entries[0]["slug"], "vapid-ganado", "TEST_missing"]})
    assert r.status_code == 200
    slugs = {e["slug"] for e in r.json()}
    assert slugs == {entries[0]["slug"], "vapid-ganado"}
    assert s.post(f"{API}/entries/batch", json={"slugs": "x"}).status_code == 422


# Search
def test_search_rules(s):
    assert s.get(f"{API}/search", params={"q": " a "}).json() == []
    res = s.get(f"{API}/search", params={"q": "  vice  "}).json()
    assert res and len(res) <= 40
    assert all(e["published"] is True and not e.get("retired") for e in res)
    assert s.get(f"{API}/search", params={"q": ".*"}).json() == []
    assert s.get(f"{API}/search", params={"q": "(["}).status_code == 200
    assert s.get(f"{API}/search", params={"q": "x" * 81}).status_code == 422


def test_search_excludes_archived(s):
    res = s.get(f"{API}/search", params={"q": "Ganado"}).json()
    assert all(not e.get("retired") for e in res)


def test_cheats_are_not_public_dossiers(s, entries):
    assert not any(e["path"].startswith("/cheats/") for e in entries)
    for slug in ("cheat-1", "cheat-3", "cheat-drunk"):
        retired = s.get(f"{API}/entries/{slug}").json()
        assert retired["retired"] and not retired["published"]
        assert not retired.get("code")


def test_radio_catalogue(entries):
    radio = [e for e in entries if e["category"] == "radio"]
    assert len(radio) == 34
    assert sum(e["radio_group"] == "Stations" for e in radio) == 20
    assert all(e["radio_source"] in e["sources"] for e in radio)
    flash = next(e for e in radio if e["title"] == "Flash FM")
    assert len(flash["radio_tracks"]) == 80
    assert all(t["source"] == "https://www.rockstargames.com/VI/credits" for e in radio for t in e["radio_tracks"])
