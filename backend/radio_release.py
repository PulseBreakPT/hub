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
    return enrich_music_editorials([*entries,article])


AWARDS_PERFORMANCE = "https://thegameawards.com/news/the-music-of-gtavi-a-special-one-night-only-performance"
AWARDS_WATCH = "https://thegameawards.com/watch"
AWARDS_STREAM = "https://www.youtube.com/watch?v=2BzzL39yxYU"
ORIGINAL_SCORE = "radio-original-score-justice"
SOUNDTRACK_ALBUM = "radio-gta-vi-the-album"

MUSIC_EDITORIALS = {
    ORIGINAL_SCORE: (
        "Justice composed the music that adapts to what Jason and Lucia are doing in the game. The score album collects that work into a fixed listening sequence; it is not the in-game radio library.",
        (("The live broadcast and the album are separate", "The Game Awards announced a one-night performance of GTA VI music during its December 10 show. The broadcast opens at 19:30 ET on December 10 (00:30 in mainland Portugal on December 11). That is the start of the broadcast, not a confirmed slot for the GTA VI performance. The organizer’s announcement does not name the performers or give a set list."),
         ("Where to watch", "Use The Game Awards’ official watch page or YouTube stream in the sources below. Justice’s credit as the composer of the game score does not confirm an appearance on the awards stage."),
         ("The score album is dated December 11", "Rockstar announced 30 tracks on the Original Score, with digital bonuses listed separately. It lists streaming, CD and vinyl for December 11. The singles on the official music page are previews, not the complete release.")),
        (SOUNDTRACK_ALBUM, RADIO),
        (AWARDS_PERFORMANCE, AWARDS_WATCH, AWARDS_STREAM),
    ),
    SOUNDTRACK_ALBUM: (
        "Pick this release for the artist-led soundtrack, not for the full adaptive score. The two albums share some music, but they are not interchangeable.",
        (("Why two Deluxe counts appear", "Rockstar’s November 23 announcement counted 23 bonus tracks. The current official music page shows 27 bonuses after the original 34 tracks, for 61 in all. Use the latter page for the current publisher tracklist; the older announcement records what was listed at launch."),
         ("Find the version you want", "The official music page separates the album’s streaming link from the Standard Edition shop. For Justice’s complete score or the compilation drawn from CircoLoco Records Radio, open the separate entries below.")),
        (ORIGINAL_SCORE, ARTICLE),
        (),
    ),
    RADIO: (
        "CircoLoco Records Radio is the house and techno station you tune into in Leonida. Its credited rotation is not the same list as the standalone compilation announced later.",
        (("Start with the station credits", "Use the tracklist here to identify music heard in the game. The publisher’s station page is the place to look for official listening options; the Hub’s list records the credit, not a hosted audio file."),
         ("One title links the two releases", "Larry Latenight’s Addicted is credited on this station and was named as the lead single for Vice City Dreamin’. That overlap does not make the entire game rotation the compilation tracklist.")),
        (ARTICLE, SOUNDTRACK_ALBUM),
        (),
    ),
    ARTICLE: (
        "Vice City Dreamin’ is a compilation drawn from CircoLoco Records Radio, announced for March 2027. It is not the December Justice score album or the Deluxe soundtrack release.",
        (("A first track to look up", "Rockstar named Larry Latenight’s Addicted when it announced the compilation. The same song already appears in the station’s game credits, so you can find it there without treating all of that station’s credits as the album."),
         ("What the announcement leaves open", "The publisher gave a month, not an exact release day or an ordered tracklist. Use the announcement for the release and the linked station for what is credited in the game.")),
        (RADIO, ORIGINAL_SCORE),
        (),
    ),
}


def enrich_music_editorials(entries):
    published = {entry["slug"]: entry for entry in entries if entry.get("published") and not entry.get("retired") and not entry.get("spoiler")}
    for slug, (lede, sections, refs, links) in MUSIC_EDITORIALS.items():
        row = published[slug]
        assert row["category"] == ("noticias" if slug == ARTICLE else "radio"), slug
        assert not row.get("editorial_article") and all(ref in published and ref != slug for ref in refs), slug
        row["editorial_article"] = {"lede": lede, "sections": [list(section) for section in sections]}
        row["setup_label"] = "Related music releases"
        row["setup_sections"] = [("Choose by what you heard", "Open the separate references for the soundtrack album, the score and the radio credits.")]
        row["setup_refs"] = list(dict.fromkeys([*row.get("setup_refs", ()), *refs]))
        row["sources"] = list(dict.fromkeys([*row["sources"], *links]))
        if slug == ORIGINAL_SCORE:
            row["radio_editorial_sources"] = [
                ("Game Awards performance announcement", AWARDS_PERFORMANCE),
                ("Official watch guide", AWARDS_WATCH),
                ("Official YouTube stream", AWARDS_STREAM),
            ]
        row["checked_at"] = "2026-12-09"
    return entries
