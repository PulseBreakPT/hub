from content import build_entries
from television_catalogue import CREDITS, GUIDE, TV_NEWS


def test_named_tv_news_cast_and_directory_links():
    rows = {r["slug"]: r for r in build_entries() if r.get("published") and not r.get("retired")}
    assert len(TV_NEWS) == 9
    assert len({name for (_, name, _, _) in TV_NEWS}) == 9
    for slug, title, actor, _ in TV_NEWS:
        row = rows[slug]
        assert row["path"] == "/characters/" + slug
        assert row["title"] == title and row["sub_group"] == "TV news"
        facts = dict(row["facts"])
        assert facts["Voice actor"] == actor and facts["Rockstar credit"] == title and facts["Credit section"] == "TV News"
        assert CREDITS in row["sources"] and row["television_refs"] == [GUIDE]
        assert slug in rows[GUIDE]["television_refs"]
        assert not row.get("character_photo") and not row.get("dossier_subject_still")
        assert not row.get("spoiler") and not row.get("character_missions")
