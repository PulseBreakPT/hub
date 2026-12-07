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
# Named role/performer pairs from "TV NEWS", not the unnamed Additional Cast.
TV_NEWS = (
    ("marissa-tercio", "Marissa Tercio", "Ali Hoffmann", "Rockstar credits Ali Hoffmann as Marissa Tercio in both the full cast and the TV News section."),
    ("jerry-turner", "Jerry Turner", "RJ Brown", "Jerry Turner appears in the TV News credits, where Rockstar names RJ Brown as the performer."),
    ("hannah-garcia", "Hannah Garcia", "Isabel Arraiza", "Isabel Arraiza performs Hannah Garcia, one of the named TV News roles in GTA VI."),
    ("mason-hughes", "Mason Hughes", "Jake Daehler", "GTA VI’s television news cast includes Mason Hughes, credited to Jake Daehler."),
    ("dave-ling", "Dave Ling", "Ted Guzman", "The performer behind the credited TV News character Dave Ling is Ted Guzman."),
    ("alejandro-modero", "Alejandro Modero", "Luis Carlos de la Lombana", "Rockstar names Luis Carlos de la Lombana for Alejandro Modero in its in-game TV News cast."),
    ("julia-pena", "Julia Peña", "Gisela Chípe", "Gisela Chípe is the credited performer for Julia Peña in the game’s television news."),
    ("liliana-saavedra", "Liliana Saavedra", "Ana Isabel Dow", "Rockstar pairs Liliana Saavedra with Ana Isabel Dow in the named TV News cast."),
    ("sebastian-nunez", "Sebastián Núñez", "Andrés Montejo", "Andrés Montejo plays Sebastián Núñez, a character Rockstar credits under TV News."),
)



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

    for i, (slug, name, actor, summary) in enumerate(TV_NEWS):
        if slug not in active:
            assert slug not in {row["slug"] for row in entries}
            assert name.casefold() not in {row["title"].casefold() for row in active.values() if row["category"] == "personagens"}
            row = record("personagens", slug, name, summary, "duo", "TV news", "official",
                         path="/characters/" + slug, published=True, spoiler=False, order=22410+i,
                         character_credit_group="TV News", character_missions=[])
            entries.append(row)
        else:
            row = active[slug]
            assert row["category"] == "personagens" and row["title"] == name and not row.get("spoiler")
            assert dict(row["facts"])["Voice actor"] == actor
            row.update(summary=summary, subtitle="TV news", sub_group="TV news")
        update(row, [("Voice actor", actor), ("Rockstar credit", name), ("Credit section", "TV News")], (CREDITS+"#cast", CREDITS))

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
                   television_refs=["macca-the-gator", TARGET, "reading-the-johnsons", *(news[0] for news in TV_NEWS)])
    add_evidence(guide, facts=[("TV News cast", "Nine named character roles are linked here. The credit does not establish a station for each role, a broadcast schedule, appearances in particular story scenes or a verified portrait.")])
    guide["checked_at"] = "2026-12-07"
    entries.append(guide)
    return entries
