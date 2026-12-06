"""Small contextual notes keyed to existing Hub records, sourced to Rockstar Support."""
from collections import Counter

NOV23 = "https://support.rockstargames.com/articles/sN5pEdFYZdlvijKXd6xpJ/grand-theft-auto-vi-launch-updates-ps5-xbox-series-x-or-s"
NOV30 = "https://support.rockstargames.com/articles/2Xfk96a8GyQSMKFrogTzNL/gtavi-title-update-930-087-001-notes-ps5-xbox-series-x-or-s"


def contextual_updates(entries):
    by_id = {entry["slug"]: entry for entry in entries}
    def update(slug, *, summary=None, facts=(), items=(), sources=()):
        row = by_id[slug]
        if summary is not None:
            row["summary"] = summary
        row["facts"] = [*row["facts"], *facts]
        row["items"] = [*row["items"], *items]
        row["sources"] = list(dict.fromkeys([*row["sources"], *sources]))
        row["checked_at"] = "2026-12-06"
        return row

    row = update("patch-watch",
        summary="Rockstar’s November 30 title update addresses progression, autosave messages, character switching and several store and vehicle issues.",
        facts=(["Rockstar title update", "930.087.001"], ["Release notes date", "November 30, 2026"],
               ["Platforms", "PS5 and Xbox Series X|S"]),
        items=("Some optional and story missions no longer stall or disappear.",
               "Addresses an Xbox frame-rate problem after resuming the game.",
               "Corrects GPS guidance, erratic weather and some missing Ultimate Edition shop content."),
        sources=(NOV30, NOV23))
    row.update(verified="official", date="2026-11-30", title="November 30 title update")
    update("troubleshooting-checklist",
        summary="Check for the current console update first. Rockstar documents fixes for launch crashes and saves, and later for stalled missions and incorrect autosave warnings.",
        items=("Record the platform, installed build and exact point where the issue appears.",
               "If Fully Catered shows twice or cannot complete, close and restart the updated game as Rockstar recommends.",
               "Use Rockstar Support if the issue persists. Do not send account credentials to third-party fix sites."),
        sources=(NOV30,NOV23))
    for slug, note in (
        ("fully-catered", "If the mission appears twice and blocks completion, restart the updated game. Rockstar lists this workaround in its November 30 notes."),
        ("its-a-date", "Rockstar’s November 30 update addresses this mission marker going missing from the map."),
        ("get-lucias-clothes", "Rockstar’s November 30 update addresses Jason losing the bag with Lucia’s clothes."),
    ):
        update(slug, facts=(["Rockstar update note", note],), sources=(NOV30,))
    update("wanted-level", facts=(
        ["November 23", "Rockstar addressed a bug that prevented losing the Wanted Level."],
        ["November 30", "Rockstar corrected cases where the level was assigned or changed incorrectly."],
    ), sources=(NOV23,NOV30))
    update("activity-directory",
        summary="Explore documented leisure activities separately from story progression. Rockstar’s November 30 notes identify pool, mini golf, fishing and the shooting range as in-game activities.",
        facts=(["Patch context", "The November 30 update fixes aiming issues in pool and mini golf, reappearing range targets and falls from fishing boats."],),
        sources=(NOV30,))
    update("how-to-use-the-map",
        facts=(["Game GPS update", "Rockstar’s November 30 notes address mistimed directions, wrong destinations and a missing minimap route line. These fixes affect the game, not this companion map."],), sources=(NOV30,))
    update("money-planning",
        facts=(["BuckMe update", "Rockstar says the November 30 update addresses a bug blocking interest payments on BuckMe balances. This is not a guaranteed rate or payout."],), sources=(NOV30,))
    update("weapons-and-loadout",
        facts=(["Custom weapons in missions", "Rockstar’s November 30 notes address a bug that prevented players taking custom weapons into missions."],), sources=(NOV30,))
    count=Counter(e["sub_group"] for e in entries if e.get("published") and e["category"]=="collectibles" and e.get("source_map"))
    for slug, group, title in (
        ("hidden-stash-status","Stashes","Hidden stash markers"),
        ("card-directory-status","Cards","Collectible card markers"),
    ):
        if count[group]:
            row=update(slug,
                summary=f"The imported in-game map reference has {count[group]} records in the {group.lower()} group. This is the number of source-linked spots shown by this Hub, not a game-wide total or 100% quota.",
                facts=(["Source-linked spots", str(count[group])],),
                sources=("https://gtatown.com/collectibles",))
            row["title"]=title
    return entries
