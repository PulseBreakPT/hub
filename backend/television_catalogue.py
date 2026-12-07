"""Cross-reference TV credits without conflating them with game progress."""
from mission_guides import add_evidence

CREDITS = "https://www.rockstargames.com/VI/credits"
MACCA = "https://www.rockstargames.com/newswire/article/9k2a49ook82o57/pre-order-the-goodtime-state-vice-city-collection-now-while-supplies-l"
GUIDE = "television-in-leonida"
CAST = {
    "Right Wing": "Dave Willis",
    "President Blunt": "Matt Thompson",
    "The Educated Woman": "Marianne McKenzie",
    "Flamer": "Carlos Spann",
    "Great Uncle Sam": "Alex Hyde-White",
    "Immigrantasma": "Christina Cusack Curbelo",
    "President Quinn": "Julie Dolan",
}
PREFIX = "Right Wing: America's Hero card: "
TARGET = "card-set-right-wing-americas-hero"


def enrich_television(entries, record):
    active = {row["slug"]: row for row in entries if row.get("published") and not row.get("retired")}

    def update(row, facts, sources=(CREDITS,)):
        add_evidence(row, facts=facts, sources=sources)
        row["checked_at"] = "2026-12-07"
        row["television_refs"] = [GUIDE]

    macca = active["macca-the-gator"]
    macca["summary"] = "Macca belongs to Leonida’s television line-up, not to the wildlife journal. Darius Marquis Johnson voices the character in Macca’s Magical Smoke Boat Tour, the title given in Rockstar’s credits."
    update(macca, [("Program", "Macca’s Magical Smoke Boat Tour"), ("Rockstar credit", "Macca")], (CREDITS, MACCA))

    update(active[TARGET], [
        ("Television connection", "Seven character names in this card set can be matched to roles credited for Right Wing. The television credits do not confirm card artwork, variants or locations."),
    ])
    hits = {name: 0 for name in CAST}
    for row in active.values():
        if row["category"] != "collectibles" or not row["slug"].startswith("right-wing-americas-hero-card-"):
            continue
        if not row["title"].startswith(PREFIX):
            continue
        role = row["title"][len(PREFIX):].split(" (", 1)[0]
        if role not in CAST:
            continue
        hits[role] += 1
        update(row, [("Voice in Right Wing", CAST[role]), ("Credit scope", "Performer credited for the matching TV role, not for the collectible card or its map location.")])
    assert all(hits.values()), hits

    update(active["reading-the-johnsons"], [
        ("Television counterpart", "Rockstar credits a program with the same title, featuring Greg Roman as Hugh and Mara Junot as Wanda. The TV credits do not verify the printed collectible or its location."),
    ])

    assert GUIDE not in {row["slug"] for row in entries}
    guide = record("guias", GUIDE, "Television in Leonida",
                   "A spoiler-free guide to the shows credited in GTA VI, with links to the Macca profile, the Right Wing card set and The Johnsons reading collectible. The credits identify performers; they do not establish channel schedules, episode counts or collectible locations.",
                   "guide", "World guides", "official", path="/guides/" + GUIDE, published=True,
                   spoiler=False, order=1392, checked_at="2026-12-07", sources=[CREDITS, MACCA],
                   facts=[
                       ("Macca’s Magical Smoke Boat Tour", "Darius Marquis Johnson voices Macca; Kyle Chapple is Chunkee and Jason Kaye is Fede."),
                       ("Right Wing", "Dave Willis is the voice of Right Wing. Matt Thompson and Julie Dolan are credited for President Blunt and President Quinn respectively."),
                       ("The Johnsons", "Greg Roman plays Hugh, Mara Junot plays Wanda, and Tim Heller plays Willy."),
                       ("Barnyard Blues", "Cassandra Lee Morris voices Jackie."),
                       ("El Destino Extiende Sus Alas", "Camila Moreno is credited as Marisol and J. Eddie Martinez as Jose Luis."),
                       ("The Doctor Will See You Now", "J.B. Smoove voices Dr. Ray DeAngelo Harris and Annie Ledermann is Nurse Cheryl."),
                       ("The Tyrone Show", "Tyrone Ewing performs the credited Tyrone role, separate from similarly named story characters."),
                       ("Where Does It Hurt?", "Camila Moreno voices Yarelis; Tony Chiroldes is Dr. Domingo Dominguez."),
                       ("Whose Dick’s Whose?", "Kelsey Scott is credited as host Rhonda Tuggle."),
                   ],
                   television_refs=["macca-the-gator", TARGET, "reading-the-johnsons"])
    entries.append(guide)
    return entries
