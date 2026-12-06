from content import build_entries


def test_fitness_venues_do_not_double_count_the_free_gym():
    entries = build_entries()
    venues = {e["slug"]: e for e in entries if e.get("fitness_venue")}
    assert len(venues) == 9
    assert {e["fitness_venue"] for e in venues.values()} == {"Free outdoor gym", "Membership"}
    assert sorted(e["fitness_membership"] for e in venues.values()) == [0,250,450,600,600,750,950,1200,1800]
    assert "gym-ocean-beach-east-v85fbb3b" not in venues
    challenges = [e for e in entries if e.get("fitness_challenge_kind")]
    assert len(challenges) == 10 and all(e["category"] == "challenges" for e in challenges)
    assert venues["muscle-sands"]["path"] == "/locations/muscle-sands"
