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


def apply_reference_fixes(entries):
    """Show the official fix on the relevant reference, without changing its game quota."""
    notes = {
        "stunt-roadmap": ("If a completed ramp jump did not register or its reward stayed locked on an older build, update first and compare the in-game Stunt Jumps count. Rockstar addressed incorrect registration in 930.087.001; the notes do not promise to restore earlier progress."),
        "diving-roadmap": ("Rockstar addressed an issue that drained oxygen even with scuba gear in 930.087.001. Check your installed version if your oxygen runs out despite having the equipment on."),
        "activity-scuba-diving": ("On older versions, equipped scuba gear could still leave you short of oxygen. Rockstar includes a fix for this in 930.087.001."),
        "wardrobe-and-outfits": ("If bought clothes disappeared from your wardrobe, check the installed version. Rockstar addressed that issue in 930.087.001. The notes do not say that every missing item will be restored."),
        "animal-study-roadmap": ("If an animal stays frozen or a fish floats above the water and then vanishes, check your game version before treating it as normal habitat behavior. Rockstar addressed these wildlife issues in 930.087.001."),
        "activity-fishing": ("If the character falls out of the fishing boat during the activity on an older build, update first. Rockstar addressed that issue in 930.087.001."),
        "street-food-and-drinks-map-guide": ("Rockstar addressed some bars and clubs being inaccessible or empty in 930.087.001. The fix is not a guarantee that every map marker has an enterable interior."),
        "activity-pool": ("Rockstar addressed inconsistent aiming during Pool in 930.087.001. Update first if aiming behaves unexpectedly on an older build."),
    }
    by_slug = {entry["slug"]: entry for entry in entries if entry.get("published")}
    for slug, note in notes.items():
        row = by_slug[slug]
        row["facts"] = [*row["facts"], ["Rockstar update · 930.087.001", note]]
        row["sources"] = list(dict.fromkeys([*row["sources"], NOV30]))
        row["checked_at"] = "2026-12-07"
    return entries
