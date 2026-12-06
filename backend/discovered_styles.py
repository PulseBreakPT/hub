"""One checklist row per evidenced style unlock, not one row per imported map pin."""
import json
from pathlib import Path
from mission_guides import add_evidence

ROOT = "https://www.powerpyx.com/gta-6-"
STYLES = ROOT+"all-styles-locations/"
PLAYLIST = ROOT+"all-unique-playlist-collectible-locations/"
PUSH = "https://www.pushsquare.com/guides/gta-6-unique-playlist-locations"
WATCHES = ROOT+"all-luxury-watches-locations/"
MAP_WATCHES = "https://www.gtabase.com/gta-6/map/?feature=luxury-watch"
COMPLETE = ROOT+"100-completion-checklist-guide/"
STYLE_GUIDE = "discovered-styles-roadmap"
PLAYLIST_GUIDE = "unique-playlists-roadmap"
SNIPER = "The Sniper of La Perle"
VAULT = "The Vault Radio"
OPEN_WAINK = "Hold D-pad Up to open WAiNK while near the item, then use the scan prompt."
# A key is (source guide group, one-based reference slot). Match reviewed titles
# and counties, not HTML order or the ordinal encoded in legacy marker IDs.
EXACT = {
    "Jason styles": {
        1:"styling-magazine-square-goatee-jason-key-lento",3:"styling-magazine-cowboy-horseshoe-mustache",
        4:"styling-magazine-mutton-chops-gtab-001",8:"styling-magazine-light-blonde-wavy-spikes",
        9:"styling-magazine-lumberjack-gtab-005",11:"styling-magazine-van-dyke",
    },
    "Lucia styles": {
        4:"styling-magazine-gothic-garnet",8:"styling-magazine-floral-bun-with-wavy-framing",
        9:"pout-tiger-eyes-makeup",10:"styling-magazine-pixie-cut-gtab-004",
        14:"styling-magazine-smokey-blue-make-up-gtab-003",
    },
    "Magazine tattoos": {
        1:"tattoo-magazine-the-freedom-raft",2:"tattoo-magazine-backyard-wrestling-belt-luchadora",
        7:"teed-off-dino-ambrosia",8:"tattoo-magazine-the-bridge-to-enlightenment",
        9:"tattoo-magazine-circles-of-hell-skull-port-gellhorn",11:"tattoo-magazine-hovercraft",
        12:"tattoo-magazine-beached-cargo",13:"tattoo-magazine-wandering-cowboy-cowgirl",
    },
    "Luxury watches": {
        1:"luxury-watch-key-lento-oluxurywatch038",3:"luxury-watch-watson-bay-airport-oluxurywatch021",
        4:"luxury-watch-capri-oluxurywatch035",5:"luxury-watch-capri-oluxurywatch009",
        7:"luxury-watch-capri-oluxurywatch027",11:"luxury-watch-vice-city-international-airport-oluxurywatch031",
        15:"luxury-watch-ocean-beach-south-oluxurywatch034",23:"luxury-watch-rialto-islands-oluxurywatch010",
        24:"luxury-watch-leaf-links-oluxurywatch024",25:"luxury-watch-ocean-beach-south-oluxurywatch017",
        26:"luxury-watch-ocean-beach-east-oluxurywatch030",27:"luxury-watch-waning-sands-oluxurywatch003",
        28:"luxury-watch-port-gellhorn-oluxurywatch006",
    },
}
TARGET = {
    "Jason styles": "Jason · hair and beard options at salons.",
    "Lucia styles": "Lucia · hair and makeup options at salons.",
    "Magazine tattoos": "Both characters · look for the matching design at a tattoo studio.",
    "Luxury watches": "Wardrobe → Accessories → Watches; character-specific editions are separate.",
}
TIPS = {
    ("Jason styles", 2): "Check the rooftop shown in the source’s map capture.",
    ("Jason styles", 7): "The hotel terrace is the level to check.",
    ("Jason styles", 12): "At the Emerald Hotel, use the lift that serves the pool.",
    ("Lucia styles", 10): "At the Albany Hotel, use the side entrance and climb up past the roof to the spa terrace.",
    ("Lucia styles", 11): "Use the hotel’s east lift for the penthouse.",
    ("Lucia styles", 12): "Look for the hotel’s supplier entrance on Thompson Avenue.",
    ("Magazine tattoos", 4): "Check beneath the bridge near the Neptune statue.",
    ("Magazine tattoos", 14): "Access follows the Pet Semetary secret. Follow the source if you want its solution.",
    ("Luxury watches", 26): "For this random encounter, look along the beach alone in the morning and listen for a dog.",
    ("Luxury watches", 12): "The walkthrough calls this Plutus; an imported Airport marker says Pluto. Its identity is not assumed.",
}
# Push Square's in-game poster numbering is verified by venue. PowerPyx orders the
# same venues differently. In Downtown only the red entrance poster is verified.
POSTERS = (
    (SNIPER,"Jack of Hearts","Crosstown","Check the crate in an upstairs recording room.","unique-playlist-crosstown-oplaylist004"),
    (SNIPER,"Aunt Zola’s Soul Food","La Perle","Look inside near the entrance and cashier.","unique-playlist-la-perle-oplaylist003"),
    (SNIPER,"TWA Ponya Tattoo","La Perle","Check the table beside the entrance.","unique-playlist-la-perle-oplaylist002"),
    (SNIPER,"Drip Drops","La Perle","Check the counter across from the entrance.","unique-playlist-la-perle-oplaylist001"),
    (VAULT,"The Vault nightclub","Downtown","At the entrance upstairs, scan the red poster with a gas mask.",None),
)


def enrich_discovered_styles(entries, record, slugify):
    rows = json.loads((Path(__file__).parent / "data/discovered_style_slots.json").read_text(encoding="utf-8"))
    by_slug = {e["slug"]:e for e in entries}
    paths = {e["path"] for e in entries}
    existing = tuple(entries)

    def update(row, facts, sources, refs=()):
        if refs:
            row["style_music_refs"] = list(dict.fromkeys((*row.get("style_music_refs", []), *refs)))
        add_evidence(row, facts=facts, sources=sources)

    def create(slug, title, summary, group, guide=False, **kw):
        path = ("/guides/" if guide else "/collectibles/") + slug
        assert slug not in by_slug and path not in paths, (slug, path)
        row = record("guias" if guide else "collectibles", slug, title, summary,
                     "music" if "playlist" in slug else "style", group, "community",
                     path=path, published=True, order=1190, **kw)
        by_slug[slug] = row
        paths.add(path)
        entries.append(row)
        return row

    matched = set()
    for group, info in rows.items():
        for num, (title, county) in enumerate(info["items"], 1):
            slug = EXACT.get(group, {}).get(num)
            spoiler = group=="Magazine tattoos" and num==14
            if slug:
                row = by_slug[slug]
                assert row.get("published") and not row.get("retired") and row["source_county"]==county, (slug, county)
                assert slug not in matched, slug
                matched.add(slug)
            else:
                token = "style-"+slugify(group)+"-"+slugify(title)
                if token in by_slug:
                    token += "-"+slugify(county)+"-"+str(num)
                safe_title = title
                if group == "Luxury watches" and sum(other[0]==title for other in info["items"])>1:
                    safe_title = f"{title} · {county}"
                row = create(token, safe_title, f"A documented {group.lower()} unlock in {county}.", group,
                             source_county=county, spoiler=spoiler)
            row.update(discovered_style=group, discovered_style_slot=num)
            facts = [("Unlock name",title),("Discovery group",group),("County in walkthrough",county),
                     ("Use after discovery",TARGET[group]),
                     ("Tracking","One roster slot. This does not also count as a reading title or a general WAiNK landmark.")]
            facts.append(("How to discover","Pick up the watch itself in GTA VI." if group=="Luxury watches" else OPEN_WAINK))
            if (group,num) in TIPS:
                facts.append(("Finding it in GTA VI",TIPS[group,num]))
            if not slug and not (group,num) in TIPS:
                facts.append(("Location evidence","The linked walkthrough has the map capture. No exact Hub marker has been assigned."))
            sources = [info["source"],STYLES]
            if group=="Luxury watches" and slug:
                sources.append(MAP_WATCHES)
            update(row, facts, sources, (STYLE_GUIDE,))
    assert len(matched)==32

    for row in existing:
        if not row.get("published") or row["slug"] in matched:
            continue
        slug = row["slug"]
        if slug.startswith(("styling-magazine-","tattoo-magazine-","luxury-watch-")):
            update(row,[("Discovered Styles checklist","Legacy map record; not counted as an extra unlock without a verified one-to-one match.")],
                   [WATCHES if slug.startswith("luxury-watch-") else STYLES],(STYLE_GUIDE,))

    for series, venue, area, clue, old in POSTERS:
        rs = [PLAYLIST,PUSH,COMPLETE]
        row = by_slug.get(old) if old else create("playlist-vault-entrance-poster","The Vault Radio · entrance poster",
              "One WAiNK scan at the Downtown nightclub unlocks the secret station.","Playlist posters",
              source_area=area,source_county="Vice-Dale County",spoiler=False)
        assert row and row.get("published") and row.get("source_area")==area
        row["playlist_scan"] = series
        update(row,[("Playlist",series),("Venue",venue),("Where inside",clue),("Scan",OPEN_WAINK),
                    ("Number required","Four venue scans for the mixtape." if series==SNIPER else "One confirmed entrance poster unlocks the station."),
                    ("Listen afterward","On Demand → The Sniper of La Perle." if series==SNIPER else "Radio → The Vault.")],
               rs,(PLAYLIST_GUIDE, "radio-the-vault-radio") if series==VAULT else (PLAYLIST_GUIDE,))
    for row in existing:
        if row["slug"].startswith("unique-playlist-downtown-"):
            update(row,[("Vault checklist","Imported Downtown reference. Only one entrance poster is required; this map pin has not been independently matched to that poster.")],
                   [PLAYLIST,PUSH],(PLAYLIST_GUIDE,"playlist-vault-entrance-poster"))
    for slug, facts, sources, links in (
        ("discover-new-styles",[("Game roster","13 Jason unlocks, 15 Lucia unlocks, 17 tattoo discoveries and 34 luxury watches. Any 70 count for 100%.")],[STYLES,COMPLETE],(STYLE_GUIDE,)),
        ("tattoo-directory",[("Scan discoveries","Seventeen tattoo-magazine scans belong to Discovered Styles. Use a studio to apply the unlocked designs.")],[STYLES],(STYLE_GUIDE,)),
        ("hairstyle-directory",[("Scan discoveries","Thirteen Jason and fifteen Lucia unlocks count separately; visit a salon to use the unlocked looks.")],[STYLES],(STYLE_GUIDE,)),
        ("wardrobe-and-outfits",[("Discovered watches","Watches are game collectibles. After picking one up, check Accessories in the home wardrobe.")],[WATCHES],(STYLE_GUIDE,)),
        ("radio-the-sniper-of-la-perle",[("Unlock","Scan four posters: Jack of Hearts, Aunt Zola’s Soul Food, TWA Ponya Tattoo and Drip Drops. Select the mixtape under On Demand.")],[PLAYLIST,PUSH],(PLAYLIST_GUIDE,)),
        ("radio-the-vault-radio",[("Unlock","Scan the red poster at The Vault’s Downtown entrance with WAiNK. One scan is enough; three map references do not mean three required posters.")],[PLAYLIST,PUSH],(PLAYLIST_GUIDE,"playlist-vault-entrance-poster")),
        ("trofeu-a-long-road",[("Discovered Styles","Any 70 of 79 distinct unlocks."),("Unique Playlists","Both playlists: four La Perle/Crosstown posters and one Vault poster.")],[COMPLETE,STYLES,PLAYLIST],(STYLE_GUIDE,PLAYLIST_GUIDE)),
        ):
        update(by_slug[slug],facts,sources,links)
    for slug, title, summary, facts, sources, link in (
        (STYLE_GUIDE,"Discovered Styles roadmap","Separate wardrobe inspiration from the 79 collectible unlocks in GTA VI.",
         [("Game goal","Any 70 of 79. Combine four categories to reach the goal."),
          ("What the Hub can track","45 named magazine unlocks and 29 individually documented watches. Five watch slots remain unverified; extra map pins do not fill them."),
          ("Using your unlocks","Use salons, tattoo studios, and your wardrobe for the corresponding categories."),
          ("No duplicate progress","Scanning a style does not count as reading a book or scanning an exploration landmark.")],[STYLES,WATCHES,COMPLETE],"styles"),
        (PLAYLIST_GUIDE,"Unique Playlists and the five posters","Unlock the two extra music selections through five confirmed WAiNK scans.",
         [("The Sniper of La Perle","Scan all four venues in La Perle and Crosstown. Then choose the mixtape under On Demand."),
          ("The Vault Radio","Scan the entrance poster at The Vault. Then choose the station under Radio."),
          ("100% goal","Both unlocks count separately. Track five confirmed posters, not seven imported pins."),
          ("Controls",OPEN_WAINK)],[PLAYLIST,PUSH,COMPLETE],"playlists"),
        ):
        row=create(slug,title,summary,"Progress guides",guide=True, style_music_link=link)
        update(row,facts,sources,())
    return entries
