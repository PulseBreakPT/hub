"""Rockstar's latest CircoLoco release announcement, separate from in-game credits."""
from mission_guides import add_evidence

NEWS = "https://www.rockstargames.com/newswire/article/o3953831k8932o/circoloco-records-presents-vice-city-dreamin"
STATION = "https://www.rockstargames.com/VI/music/circoloco"
CREDITS = "https://www.rockstargames.com/VI/credits"
ARTICLE = "vice-city-dreamin-circoloco"
RADIO = "circoloco-records-radio"

OFFICIAL_STATIONS = {
    'afrobank-fm': ('afrobank', 'AfroBank FM', 'Burna and Palmsy', 'Amapiano, 3-step and African music across several eras.'),
    'back-country-radio': ('back-country-radio', 'Back Country Radio', 'MW and Delta Dawne', 'Outlaw and renegade country.'),
    'cocoteo-fm': ('cocoteo-fm', 'Cocoteo FM', 'El Martillo and La Gata', 'Contemporary Latin music.'),
    'dirty-south-classics': ('dirty-south-classics', 'Dirty South Classics', 'Trick and Trina', 'Southern rap and hip-hop classics.'),
    'flash-fm': ('flash-fm', 'Flash FM', 'Robyn and Alex', 'Pop music.'),
    'radio-the-chamber-106-6': ('the-chamber', 'The Chamber 106.6', 'DJ Kerry and DJ Tom', 'Metal.'),
}

def enrich_radio_release(entries,record):
    rows = {e["slug"]:e for e in entries if e.get("published") and not e.get("retired") and not e.get("spoiler")}
    # These are publisher-identified marks, not representative station artwork.
    for slug, (key, title, hosts, focus) in OFFICIAL_STATIONS.items():
        row = rows[slug]
        assert row["category"] == "radio" and row["title"] == title and row["radio_tracks"]
        row["dossier_subject_still"] = key + "-publisher-logo"
        add_evidence(row, facts=[
            ("Rockstar station hosts", hosts),
            ("Rockstar station focus", focus),
        ], sources=["https://www.rockstargames.com/VI/music/" + key])

    station = rows[RADIO]
    assert len(station["radio_tracks"]) == 27 and any(t["title"]=="Addicted" and t["artist"]=="Larry Latenight" for t in station["radio_tracks"])
    path = "/news/" + ARTICLE
    station["radio_release_path"] = path
    add_evidence(station, facts=[
        ("Official station page","Rockstar supplies a dedicated page for this house and techno station."),
        ("Companion release","Vice City Dreamin’ is a separate compilation of this station's music, announced for March 2027."),
        ("Lead single","Addicted by Larry Latenight was named in Rockstar's December 4 announcement and is already listed in the in-game credits."),
        ("Tracklist scope","The 27 tracks listed here are game credits. The announcement did not give an exact release day or an ordered album tracklist."),
    ],sources=[STATION,NEWS])
    for key in ("radio-gta-vi-the-album","radio-original-score-justice"):
        rows[key]["radio_release_path"] = path
        add_evidence(rows[key],facts=[
            ("Separate release","Vice City Dreamin’ is the announced CircoLoco Records Radio compilation; it is not this release."),
        ],sources=[NEWS])
    assert ARTICLE not in {e["slug"] for e in entries}
    article=record("noticias", ARTICLE, "Vice City Dreamin’ brings CircoLoco Radio to an album",
        "Rockstar announced a March 2027 compilation of music heard on CircoLoco Records Radio. Larry Latenight’s Addicted is the first single named in the announcement.",
        "music","Music","official",path=path,published=True,spoiler=False,date="2026-12-04",order=1401,
        radio_release_station=RADIO)
    add_evidence(article,facts=[
        ("Announcement","4 December 2026, Rockstar Newswire."),
        ("Release window","March 2027. No specific day is given in the announcement."),
        ("Music source","The compilation covers the CircoLoco Records Radio station, not the complete GTA VI soundtrack."),
        ("Named single","Addicted by Larry Latenight."),
        ("Current tracklist","The Hub links to 27 in-game station credits, not an ordered album tracklist."),
    ],sources=[NEWS,STATION,CREDITS])
    return [*entries,article]
