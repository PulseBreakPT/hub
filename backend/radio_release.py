"""Rockstar's latest CircoLoco release announcement, separate from in-game credits."""
from mission_guides import add_evidence

NEWS = "https://www.rockstargames.com/newswire/article/o3953831k8932o/circoloco-records-presents-vice-city-dreamin"
STATION = "https://www.rockstargames.com/VI/music/circoloco"
CREDITS = "https://www.rockstargames.com/VI/credits"
MUSIC = "https://www.rockstargames.com/VI/music"
SCORE_NEWS = "https://www.rockstargames.com/newswire/article/39ak8a12395591/grand-theft-auto-vi-original-score-by-justice"
ALBUM_NEWS = "https://www.rockstargames.com/newswire/article/k4a8955a93o747/grand-theft-auto-vi-the-album-now-available"
DELUXE_NEWS = "https://www.rockstargames.com/newswire/article/178ok8411a55o5/grand-theft-auto-vi-the-album-deluxe-edition"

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
    # Published album cuts do not enter the in-game station credit totals.
    score = rows["radio-original-score-justice"]
    score["dossier_subject_still"] = "justice-score-press-art"
    score["radio_commercial_release"] = {"label": "30 tracks on the score album", "tracks": 30, "date": "2026-12-11", "source": SCORE_NEWS}
    add_evidence(score, facts=[
        ("Announced release", "11 December 2026 on streaming, CD and vinyl."),
        ("Official album length", "30 base tracks; digital bonuses are listed separately by Rockstar."),
        ("Public singles", "Five singles appear in the official music preview; that is not the album length."),
    ], sources=[SCORE_NEWS,MUSIC])
    album = rows["radio-gta-vi-the-album"]
    album["dossier_subject_still"] = "gta-vi-album-deluxe-press-art"
    album["radio_commercial_release"] = {"label": "61 tracks on the Deluxe listing", "tracks": 61, "standard": 34, "bonus": 27, "announcement_bonus": 23, "source": DELUXE_NEWS}
    add_evidence(album, facts=[
        ("Standard edition", "34 tracks, per the original album announcement."),
        ("Deluxe launch announcement", "Rockstar's announcement dated 23 November lists 23 bonus tracks."),
        ("Current official Deluxe listing", "The Rockstar music page lists 61 tracks: 34 standard tracks and 27 bonuses."),
    ], sources=[ALBUM_NEWS,DELUXE_NEWS,MUSIC])
    assert not score["radio_tracks"] and not album["radio_tracks"]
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
