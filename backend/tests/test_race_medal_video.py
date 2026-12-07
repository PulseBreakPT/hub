from content import build_entries
from racing_catalogue import GOLD_VIDEO, ROAD, TRIAL_VIDEO, TRIALS


def test_challenge_video_chapters_and_venue_links_have_existing_records():
    public = {row["slug"]: row for row in build_entries() if row.get("published") and not row.get("retired")}
    assert set(TRIAL_VIDEO) == set(TRIALS)
    assert public[ROAD]["racing_references"][:13] == list(TRIAL_VIDEO)
    assert sorted(t for t, _, _ in TRIAL_VIDEO.values()) == [0, 68, 204, 270, 501, 551, 650, 698, 742, 798, 979, 1018, 1070]
    for slug, (time, venue, vehicle) in TRIAL_VIDEO.items():
        trial = public[slug]
        assert trial["source_map"] and trial["racing_kind"] == "Gold challenges"
        assert dict(trial["facts"])["Gold target"]
        assert f"{GOLD_VIDEO}&t={time}s" in trial["sources"]
        assert ROAD in trial["racing_references"]
        if venue:
            assert slug in public[venue]["racing_references"]
            assert venue in trial["racing_references"]
        if vehicle:
            assert public[vehicle]["kind"] == "vehicles" and vehicle in trial["racing_references"]
    dragway = dict(public["race-challenge-gellhorn-orace026"]["facts"])
    assert "0:11" in dragway["Source comparison"] and "0:12" in dragway["Source comparison"]
    swamp = dict(public["race-challenge-frogswater-orace013"]["facts"])
    assert swamp["Gold target"] == "Finish first" and "on-foot" in swamp["Source comparison"]
