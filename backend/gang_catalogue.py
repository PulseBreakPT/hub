"""Source-attributed GTA VI faction catalogue, reviewed 2026-12-03.

Preserves all nine legacy identifiers and operation ordering. Bonus content
and narrative factions never add to the standard 39-operation checklist.
Community reports are not independent game tests.
"""
import json
from seed_data import GANGS

DATA = json.loads(r'''{
  "primary": [
    {
      "slug": "kingfishers",
      "title": "Kingfishers",
      "type": "Smuggling gang",
      "territory": "Grassrivers, Pelican Valley, Mariana County",
      "region": "grassrivers",
      "summary": "A rural smuggling crew associated with the wetlands, narcotics and illicit goods. Its three operations are spread across the southern swamps.",
      "facts": {
        "Activities": "Smuggling; drug trafficking; reported exotic-animal trade",
        "Appearance": "Rural clothing and camouflage (reported)",
        "Leadership": "Not documented",
        "Aliases": "Swamp People (community sources)",
        "Vehicles": "Airboat (reported)"
      },
      "story": {
        "Opponents": "Brian Heder's network; Donnie; Lori Heder",
        "Missions": "Gone Fishing; Hey Arnold!; Swamped"
      },
      "loot": [
        [
          "Fishing Shacks",
          "Kingfishers W-22",
          ""
        ],
        [
          "Sunrise RV Park",
          "Kingfishers Akulus",
          ""
        ],
        [
          "Manatee Motel",
          "Kingfishers Laird 350",
          ""
        ]
      ]
    },
    {
      "slug": "kolts-associates",
      "title": "Kolt & Associates",
      "type": "Criminal clan",
      "territory": "Port Gellhorn, Kelly County",
      "region": "port-gellhorn",
      "summary": "A family-linked crime ring with five sites in and around Port Gellhorn, associated with the illicit painkiller trade.",
      "facts": {
        "Aliases": "Kolts & Associates; Kolt and Associates",
        "Activities": "Painkillers and illicit distribution",
        "Leadership": "Barbara Kolt; Drew, Kasy and Ethan are reported associates; roles require further verification",
        "Vehicles": "Caracara and Dominator variants"
      },
      "story": {
        "Missions": "Girls' Trip; Slam Dunk; Kingpin Bowling",
        "Opponents": "Dunk; Vicki"
      },
      "loot": [
        [
          "Kingpin Bowling",
          "Gutterball Moreland 850",
          "",
          "Crowex Octane Orca (reported)"
        ],
        [
          "June Warehouse",
          "Kolt & Associates Vatra",
          "Truth & Justice Caracara"
        ],
        [
          "La Cascara Motel",
          "Scrapper VF5C",
          "Firebug Dominator"
        ],
        [
          "Brooks Boatworks",
          "Clunker 556",
          "Smuggler Caracara"
        ],
        [
          "Stash House",
          "Kolt & Associates 556",
          ""
        ]
      ]
    },
    {
      "slug": "m7",
      "title": "M7 (Marabunta Grande)",
      "type": "Street gang",
      "territory": "Hamlet and southern Leonida",
      "summary": "A Salvadoran street gang with two tracked operations. The community identifies M7 with Marabunta Grande, supported by its name on weapon variants and reported tattoos.",
      "facts": {
        "Activities": "Methamphetamine distribution; extortion",
        "Identity": "Blue clothing; facial tattoos (reported)",
        "Series connection": "Marabunta Grande appeared in GTA V; the precise continuity of its leadership is not documented"
      },
      "story": {
        "Members": "Terro (local boss); Viper (lieutenant); Bones (reported bodyguard)",
        "Missions": "Mami Knows Best; South Leonida Real Estate",
        "Conflict": "Lucia and Mia encounter the gang; Terro faces a takeover attempt by Viper."
      },
      "loot": [
        [
          "M7 Compound",
          "Marabunta Grande KZ-59 (reported)",
          "Teniente Manana"
        ],
        [
          "Weed Grow",
          "Marabunta Grande Type 9 (reported)",
          "Verdant Buccaneer"
        ]
      ]
    },
    {
      "slug": "la-polilla-negra",
      "title": "La Polilla Negra",
      "type": "Drug cartel",
      "territory": "Watson Bay, Mariana County",
      "summary": "A Colombian cartel with two tracked operations in Leonida. Its activities and financial network play a major role in the heist storyline.",
      "facts": {
        "Name meaning": "The Black Moth",
        "Activities": "International drug trafficking; money laundering",
        "Leadership": "Not documented",
        "Vehicles": "Kamacho"
      },
      "story": {
        "Associated business": "Sinfrontera National Bank",
        "Member": "Monty (Monterossa), a cartel enforcer",
        "Missions": "Security Expert; The Missing Link; The Cartel Heist",
        "Rivals": "Raul Bautista's crew; Perros Malos are mentioned in dialogue. A connection to the Guardia Brothers is reported but not independently established."
      },
      "loot": [
        [
          "Palmer Fishing Warehouse",
          "La Polilla Negra KZ-59",
          "",
          "Crowex Octane Elite (reported)"
        ],
        [
          "Watson Bay Safehouse",
          "La Polilla Negra VF-G1",
          "Black Moth Kamacho",
          "B&G Ark Royal Quantum (reported)"
        ]
      ],
      "extra": [
        "https://gta.exputer.com/gta-6/missions/the-missing-link/",
        "https://wikily.gg/gta-6/missions/the-missing-link"
      ]
    },
    {
      "slug": "final-chapter",
      "title": "Final Chapter MC",
      "type": "Motorcycle club",
      "territory": "Ambrosia and surrounding counties",
      "region": "ambrosia",
      "summary": "An outlaw motorcycle club tied to Ambrosia's underground economy. Its four tracked operations include garages, a hideout and a meth lab.",
      "facts": {
        "Founded": "1982 (reported patch inscription)",
        "Activities": "Methamphetamine trade; extortion",
        "Identity": "Motorcycle club patches and black clothing; red, orange and yellow accents reported",
        "Vehicles": "Avarus; Sovereign; Zombie Bobber",
        "Local context": "Allied Crystal is the town's major employer; the club is a distinct source of local influence."
      },
      "story": {
        "Opponents": "Brian Heder's network; Thrillbilly Mud Club",
        "Missions": "Afternoon Delight; Clear Skies; McKittrick Farm; Hometown Heroes"
      },
      "loot": [
        [
          "Farm Fix Meth Lab",
          "Throttler Verro",
          "Searing Zombie Bobber"
        ],
        [
          "Biker Hideout",
          "Ride Free H&L .38",
          "Monarch Avarus"
        ],
        [
          "Hog Stars Garage",
          "Final Chapter Shortstraw",
          "Devil's Rope Gauntlet"
        ],
        [
          "Irons Building Supply",
          "Final Chapter KVGA-12",
          ""
        ]
      ]
    },
    {
      "slug": "san4san",
      "title": "San4San",
      "type": "Street gang",
      "territory": "La Perle, Stockyard and Rockridge, Vice City",
      "region": "vice-city",
      "summary": "A Haitian street gang with five tracked operations and links to Vice City's music scene. Its name is also styled S4S.",
      "facts": {
        "Aliases": "S4S; San 4 San; Sanfos (reported)",
        "Activities": "Drug trade; illicit goods; street-level crime",
        "Identity": "S4S jewelry and streetwear; S4SLIFE mural and red, white and gold accents reported",
        "Leadership": "Not established"
      },
      "story": {
        "Associated characters": "Raymond; Ernesto (reported associate and informant)",
        "Mission": "Bricked Up",
        "Connections": "Boobie Ike; Captain Méndez's team",
        "Series context": "A Haitian gang also appeared in the original Vice City, but the HD continuity does not establish a direct connection."
      },
      "loot": [
        [
          "Sound4Sond Studio",
          "San4San K17",
          "Bourbon Windsor"
        ],
        [
          "La Perle Trap House",
          "Chromium W-10",
          "Charred Toros"
        ],
        [
          "Illegal Sneaker Trade",
          "",
          ""
        ],
        [
          "JanJak's Garage",
          "San4San KZ-59",
          "Pink Gin Tulip"
        ],
        [
          "Parlor Apartments",
          "San4San Gorse 425",
          ""
        ]
      ],
      "extra": [
        "https://gta6gang.com/wiki/san4san.html"
      ]
    },
    {
      "slug": "ptt-youngins",
      "title": "PTT Youngin$",
      "type": "Street gang",
      "territory": "Southside, Vice City",
      "region": "vice-city",
      "summary": "A young, highly visible Southside street gang. Two operations count toward standard progress; an additional compound raid is included in Ultimate Edition.",
      "facts": {
        "Identity": "Social media presence and graffiti-inspired styling; neon green, cyan and magenta reported",
        "Leadership": "Not documented",
        "Bonus operation": "Illegal Goods Store / Gang Compound (Ultimate Edition only; excluded from the standard 39)"
      },
      "loot": [
        [
          "Southside Trap House",
          "",
          "",
          "B&G Ark Royal Ashore (reported)"
        ],
        [
          "Kamar Devon Community Center",
          "PTT Youngin$ K17",
          "",
          "Novak Laurent Argonaut (reported)"
        ],
        [
          "Illegal Goods Store",
          "Eris Fresh DSG",
          "Tropical Manchez",
          "",
          true
        ]
      ],
      "extra": [
        "https://www.rockstargames.com/VI",
        "https://www.playstation.com/en-us/games/grand-theft-auto-vi/"
      ]
    },
    {
      "slug": "guardia-brothers",
      "title": "The Guardia Brothers",
      "type": "Crime family",
      "territory": "Little Cuba and Balsero, Vice City",
      "region": "vice-city",
      "summary": "A Cuban organized-crime family whose operations include a private residence and maritime freight sites. Its network is associated with political and economic influence.",
      "facts": {
        "Activities": "Organized crime; drugs; extortion; shipping interests",
        "Businesses": "Saber Shipping",
        "Leadership": "Full family hierarchy not documented",
        "Vehicles": "Schafter/Schafer spelling differs across guides; Chino"
      },
      "story": {
        "Associated character": "Yago",
        "Rival": "Raul Bautista's crew",
        "Missions": "Crosstown Traffic; Brother to Brother",
        "Reported affiliation": "La Polilla Negra; the details remain unclear."
      },
      "loot": [
        [
          "Saber Shipping Yard",
          "The Guardian ES18",
          "Cherry Bomb Chino"
        ],
        [
          "Casa Guardia",
          "Guardia Brothers FRA",
          "Nightlight Schafer",
          "Crowex Ambassador (reported)"
        ],
        [
          "Saber Shipping Facility",
          "Guardia Brothers VF5",
          "",
          "B&G Ark Royal Ashore (reported)"
        ]
      ],
      "extra": [
        "https://www.gtabase.com/gta-6/gangs/the-guardia-brothers"
      ]
    },
    {
      "slug": "outros-criminosos",
      "title": "Other Criminals",
      "type": "Independent criminals",
      "territory": "Across Leonida",
      "summary": "A progress-menu umbrella for thirteen independent criminal sites. It is not a single gang and no common leader or alliance should be inferred.",
      "facts": {
        "Activities": "Drug production; smuggling; illicit storage; criminal fronts",
        "Leadership": "Not applicable"
      },
      "loot": [
        [
          "Industrial Weed Grow",
          "Chronic Vatra",
          "Cultivator Sandking"
        ],
        [
          "Slator Towing Inc",
          "",
          "Bloodbath Phoenix"
        ],
        [
          "Leonida Carrier Warehouse",
          "GRX 556",
          "Gunrunner Kamacho",
          "Crowex Octane Midas (reported)"
        ],
        [
          "Chatfield Storage & Logistics",
          "Quarter Mile ES9",
          "Purple Drank Emerus"
        ],
        [
          "Vespucci Mansion",
          "Kingpin Heathen",
          "Royal Ruby Emerus"
        ],
        [
          "Mill Station Radar Base",
          "Hostile Super400",
          ""
        ],
        [
          "Ocean Beach Lab",
          "Zodiac Nipper .38",
          ""
        ]
      ]
    }
  ],
  "secondary": [
    [
      "brian-heder-network",
      "Brian Heder's smuggling network",
      "Story crews",
      "Leonida Keys",
      "Veteran drug runner Brian Heder operates through his marina and a network of associates.",
      {
        "Base": "Brian's Marina, Key Lento",
        "Leader": "Brian Heder"
      },
      {
        "Members and associates": "Lori Heder; Jason Duval; Cal Hampton; Donnie; Pilot Pete; Arnold",
        "Rivals": "Kingfishers; Final Chapter MC",
        "Ally": "Raul Bautista",
        "Missions": "Lab Fees; Pipework; Unwanted Attention; Gone Fishing; Clear Skies; Swamped; Meet the Heders; Company Property"
      },
      [
        "https://www.rockstargames.com/VI",
        "https://thegameswiki.com/gta6/wiki/gangs-and-factions"
      ],
      "leonida-keys"
    ],
    [
      "boobie-ike-empire",
      "Boobie Ike's empire",
      "Story crews",
      "Crosstown, Vice City",
      "Boobie Ike combines real estate, nightlife and music businesses with connections to the criminal world.",
      {
        "Leader": "Boobie Ike",
        "Businesses": "Jack of Hearts; Only Raw Records; real estate"
      },
      {
        "Associates": "Dre'Quan Priest; Jason; Lucia; Yasmani",
        "Connections": "San4San; Tyrone Russo",
        "Missions": "Welcome to Vice City; Dealer's Choice; Boobie Time; Bricked Up"
      },
      [
        "https://www.rockstargames.com/VI",
        "https://thegameswiki.com/gta6/wiki/gangs-and-factions"
      ],
      "vice-city"
    ],
    [
      "only-raw-records-crew",
      "Only Raw Records",
      "Story crews",
      "Vice City",
      "Music label with street connections; not itself a conventional street gang.",
      {
        "Executive": "Dre'Quan Priest",
        "Backer": "Boobie Ike",
        "Artists": "Real Dimez (Bae-Luxe and Roxy)"
      },
      {
        "Rival": "DWNPLY; Cash City",
        "Missions": "Top Billing; Ride or Die; Cooties; Photo Shoot"
      },
      [
        "https://www.rockstargames.com/VI",
        "https://thegameswiki.com/gta6/wiki/gangs-and-factions"
      ],
      "vice-city"
    ],
    [
      "cash-city",
      "Cash City",
      "Story crews",
      "Vice City",
      "Street group connected to the rivalry between DWNPLY and Only Raw Records.",
      {},
      {
        "Associates": "DWNPLY; Bush; Lavaughn (reported)",
        "Missions": "Ride or Die; Photo Shoot",
        "Conflict": "Dre'Quan Priest is kidnapped in the label's feud."
      },
      [
        "https://thegameswiki.com/gta6/wiki/gangs-and-factions",
        "https://thegta.wiki/wiki/credits-in-gta-vi/cast/"
      ],
      "vice-city"
    ],
    [
      "raul-bautista-crew",
      "Raul Bautista's heist crew",
      "Story crews",
      "Stockyard, Vice City",
      "A professional heist team led by an experienced bank robber.",
      {
        "Leader": "Raul Bautista",
        "Base": "Stockyard planning room"
      },
      {
        "Members": "Felipe (driver); Karim (technology); Andrea (comms); Nicole Park (bank security); Jason and Lucia",
        "Opponents": "Guardia Brothers; La Polilla Negra; Kordell Grant's crew",
        "Missions": "First Impressions; Credit Check; Crosstown Traffic; Security Expert; The Cartel Heist; Hidden Charges"
      },
      [
        "https://www.rockstargames.com/VI",
        "https://thegameswiki.com/gta6/wiki/gangs-and-factions"
      ],
      "vice-city"
    ],
    [
      "kordell-grant-crew",
      "Kordell Grant's crew",
      "Story crews",
      "Vice City",
      "Rival heist crew associated with bodybuilding and Ajax Gym.",
      {
        "Leader": "Kordell Grant"
      },
      {
        "Members": "Nate Bozer; Cisco Delgado; Raina Koleva; Arlo (reported)",
        "Rival": "Raul Bautista",
        "Mission": "Making Gainz"
      },
      [
        "https://thegameswiki.com/gta6/wiki/gangs-and-factions",
        "https://thegta.wiki/wiki/credits-in-gta-vi/cast/"
      ],
      "vice-city"
    ],
    [
      "albanian-mob",
      "Albanian Mob",
      "Story crews",
      "Liberty City; Leonida storyline",
      "An international criminal syndicate featured in the late story.",
      {
        "Series history": "GTA IV and Episodes from Liberty City; GTA VI appearance reported"
      },
      {
        "Associates": "Giorgio Gallo; Dardan; Bledar; Burim (reported)",
        "Niko Bellic": "Reported as a hired fixer/enforcer, not confirmed as the overall leader. His precise position differs between wiki accounts.",
        "Missions": "Bird in the Hand; Taking Liberties; Operation Savage Glory (reported)",
        "Plot": "Giorgio loses a cocaine shipment and is pressured by the syndicate to recover it."
      },
      [
        "https://thegta.wiki/wiki/albanian-mob/",
        "https://thegta.wiki/wiki/niko-bellic/infobox/",
        "https://thegta.wiki/wiki/giorgio-gallo/",
        "https://thegta.wiki/wiki/missions-in-grand-theft-auto-vi/"
      ],
      null,
      true
    ],
    [
      "giorgio-gallo-network",
      "Giorgio Gallo / Bilgeco",
      "Story crews",
      "Vice City",
      "Shipping magnate with reported connections to European organized crime.",
      {
        "Leader": "Giorgio Gallo",
        "Business": "Bilgeco"
      },
      {
        "Associates": "Mattia Tauro; Kevin Kueh; Liz Jackson; Vinny Capsik (reported)",
        "Connections": "Albanian Mob; 'Ndrangheta; Niko Bellic",
        "Story": "The late-game plot concerns a confiscated shipment."
      },
      [
        "https://thegta.wiki/wiki/giorgio-gallo/",
        "https://thegta.wiki/wiki/credits-in-gta-vi/cast/",
        "https://thegta.wiki/wiki/missions-in-grand-theft-auto-vi/"
      ],
      "vice-city",
      true
    ],
    [
      "ndrangheta-mob",
      "'Ndrangheta Mob",
      "Story crews",
      "Europe; Leonida storyline",
      "European crime syndicate referenced in the account of Giorgio Gallo's shipping activities.",
      {},
      {
        "Connection": "Giorgio Gallo and Bilgeco; specific leadership and Leonida operations are not established."
      },
      [
        "https://thegta.wiki/wiki/giorgio-gallo/"
      ],
      null,
      true
    ],
    [
      "tyrone-russo-network",
      "Tyrone Russo's gang",
      "Story crews",
      "Vice City",
      "A drug distribution crew that supplies Boobie Ike.",
      {
        "Leader": "Tyrone Russo"
      },
      {
        "Associates": "Dook; Roscoe (reported)",
        "Conflict": "Kitty Litter synthetic drug distribution (reported)",
        "Mission": "Dealer's Choice and Tyrone's optional questline"
      },
      [
        "https://thegta.wiki/wiki/tyrone-russo/",
        "https://thegta.wiki/wiki/missions-in-grand-theft-auto-vi/",
        "https://thegta.wiki/wiki/credits-in-gta-vi/cast/"
      ],
      "vice-city"
    ],
    [
      "devils-dozen",
      "Devil's Dozen",
      "Story crews",
      "Northwestern swamps / airstrip",
      "A small group connected to Donnie's smuggling contact.",
      {
        "Leadership": "Unknown",
        "Identity": "Name on clothing reported; independent motorcycle-club status not established"
      },
      {
        "Mission": "Clear Skies",
        "Connection": "Donnie's meeting is interrupted by Final Chapter bikers."
      },
      [
        "https://gtatracker.gg/vi/db/gangs/devils-dozen",
        "https://gta.exputer.com/gta-6/factions/devils-dozen/",
        "https://thegta.wiki/wiki/missions-in-grand-theft-auto-vi/"
      ],
      "grassrivers"
    ],
    [
      "aviators",
      "Aviators",
      "Story crews",
      "Key Lento (reported)",
      "A local crew listed by the community database. Its leadership and activities remain undocumented.",
      {},
      {},
      [
        "https://gtatracker.gg/vi/db/gangs"
      ],
      "leonida-keys"
    ],
    [
      "thrillbilly-mud-club",
      "Thrillbilly Mud Club",
      "Clubs & movements",
      "Kelly County",
      "A dirt-bike club connected to an optional mission chain. It is distinct from Final Chapter MC.",
      {},
      {
        "Members": "Billy; Ricky; Ian; Brittney (latter two reported)",
        "Rival": "Final Chapter MC",
        "Mission": "Hometown Heroes"
      },
      [
        "https://thegta.wiki/wiki/thrillbilly-mud-club/",
        "https://thegta.wiki/wiki/billy-gta-vi/",
        "https://thegameswiki.com/gta6/wiki/gangs-and-factions"
      ]
    ],
    [
      "perros-malos",
      "Perros Malos",
      "Story crews",
      "Vice City",
      "A group referenced in the dialogue of The Missing Link; its structure remains unknown.",
      {
        "Identity": "A social-media post with a three-dog engraving and tigers is described by Monty."
      },
      {
        "Mission": "The Missing Link",
        "Relationship": "Monty compares his cartel's publicity to Perros Malos. A direct alliance or rivalry is not established."
      },
      [
        "https://wikily.gg/gta-6/missions/the-missing-link"
      ],
      "vice-city"
    ],
    [
      "fuerzas-armadas-populares",
      "Fuerzas Armadas Populares (FAP)",
      "Paramilitary groups",
      "Colombia; Vice City",
      "A revolutionary group involved in the Megamundo storyline.",
      {},
      {
        "Reported member": "Gustavo Herrera",
        "Mission": "Party Hard",
        "Associated characters": "Andrés de León; Rafa",
        "Conflict": "Jason and Lucia"
      },
      [
        "https://thegameswiki.com/gta6/wiki/gangs-and-factions",
        "https://sixstarswanted.com/wiki/groups.html",
        "https://thegta.wiki/wiki/credits-in-gta-vi/cast/"
      ],
      "vice-city",
      true
    ],
    [
      "furverts",
      "The Furverts",
      "Clubs & movements",
      "Starfish Island, Vice Beach",
      "An underground network connected to the game's portrayal of restrictions on furries. It is not a conventional street gang.",
      {
        "Base": "Starfish Island mansion (reported)"
      },
      {
        "Reported members": "Alpha; Chase; Apex; Spirit; Shadow; Rune; Echo; Foxtrot",
        "Activities": "Clandestine gatherings and resistance; roles are not independently established."
      },
      [
        "https://thegta.wiki/wiki/furverts/",
        "https://gtadb.gg/factions/"
      ],
      "vice-city",
      true
    ],
    [
      "cellerica",
      "Cellerica",
      "Clubs & movements",
      "Belville, Leonard County (reported)",
      "A multi-level marketing company and cult associated with vaping products and an optional story.",
      {
        "Founder": "Cecilia Richardson (reported)",
        "Product": "Manifesticks (reported)",
        "Reported hierarchy": "Clouds; Pillars; Whispers; Tens / Tenders"
      },
      {
        "Members": "Cassie; Natalie; Bailey (Pillars); Jenna and Lauren (Whispers); Felix (reported)",
        "Practices": "Truth Exchange ceremonies; Peaches rule violations; rank-linked products (community report)",
        "Associated character": "Andy"
      },
      [
        "https://thegta.wiki/wiki/cellerica/",
        "https://thegta.wiki/wiki/credits-in-gta-vi/cast/"
      ],
      null,
      true
    ],
    [
      "the-dodos",
      "The Dodos",
      "Clubs & movements",
      "Leonida",
      "Animal-rights activist group connected to optional missions.",
      {},
      {
        "Reported members": "Mother Dodo Yvonne; Noah; Rosebud; Tyler; Steve; Jeremy",
        "Mission": "Dodos Rising"
      },
      [
        "https://thegta.wiki/wiki/credits-in-gta-vi/cast/",
        "https://thegta.wiki/wiki/missions-in-grand-theft-auto-vi/"
      ],
      null,
      true
    ],
    [
      "leonida-ecological-society",
      "Leonida Ecological Society",
      "Clubs & movements",
      "Kelly County forest",
      "A self-described ecological society encountered at an improvised shooting contest. Not a conventional gang.",
      {
        "Encounter": "Random event; target practice followed by an iguana contest",
        "Reported stakes": "$100–$250",
        "Reported reward": "Cash and increased maximum Focus; hostile outcomes possible"
      },
      {},
      [
        "https://leonidainsights.com/en/world/groups/ecologists/",
        "https://glorydays.gg/wiki/iguana-target-practice"
      ]
    ],
    [
      "hit-n-run-vc",
      "Hit 'n' Run VC",
      "Clubs & movements",
      "Vice City",
      "A reported street-racing network; exact membership and event counts should be checked against the game.",
      {},
      {
        "Reported associates": "Manuel; Yago Jiménez",
        "Reported unlock": "After Dealer's Choice in Chapter 3"
      },
      [
        "https://thegta.wiki/wiki/missions-in-grand-theft-auto-vi/",
        "https://thegta.wiki/wiki/credits-in-gta-vi/cast/"
      ],
      "vice-city",
      true
    ],
    [
      "mendez-team",
      "Captain Méndez's team",
      "Corrupt law enforcement",
      "Vice City",
      "A corrupt police squad that operates within the story, distinct from the ordinary police department.",
      {
        "Leader": "Captain Aldo Méndez",
        "Affiliation": "Vice City Police Department"
      },
      {
        "Missions": "Tourist Trap; Bricked Up",
        "Conflict": "Jason; Lucia; San4San"
      },
      [
        "https://thegameswiki.com/gta6/wiki/gangs-and-factions",
        "https://thegta.wiki/wiki/missions-in-grand-theft-auto-vi/"
      ],
      "vice-city",
      true
    ],
    [
      "high-rollerz-lifestyle",
      "High Rollerz Lifestyle",
      "Clubs & movements",
      "Vice City",
      "Automotive media brand and car-meet culture, not a criminal gang. Trailer footage and the magazine collectible establish its identity.",
      {
        "Collectible": "High Rollerz Issue 37 (reported)"
      },
      {},
      [
        "https://www.rockstargames.com/VI",
        "https://thegameswiki.com/gta6/wiki/gangs-and-factions"
      ],
      "vice-city"
    ],
    [
      "allied-crystal",
      "Allied Crystal",
      "Corporate factions",
      "Ambrosia",
      "Sugar corporation with major local economic and political influence; not a gang.",
      {
        "Business": "Sugar refinery",
        "Reported connection": "Erin Henshaw's mayoral campaign"
      },
      {},
      [
        "https://www.rockstargames.com/VI",
        "https://thegameswiki.com/gta6/wiki/gangs-and-factions"
      ],
      "ambrosia"
    ]
  ],
  "agencies": [
    [
      "vice-city-police-department",
      "Vice City Police Department",
      "Vice City",
      "vice-city"
    ],
    [
      "vice-beach-police-department",
      "Vice Beach Police Department",
      "Vice Beach",
      "vice-city"
    ],
    [
      "vice-dale-police-department",
      "Vice-Dale Police Department",
      "Vice-Dale County",
      "vice-city"
    ],
    [
      "port-gellhorn-police-department",
      "Port Gellhorn Police Department",
      "Port Gellhorn",
      "port-gellhorn"
    ],
    [
      "key-lento-police-department",
      "Key Lento Police Department",
      "Key Lento",
      "leonida-keys"
    ],
    [
      "ambrosia-police-department",
      "Ambrosia Police Department",
      "Ambrosia",
      "ambrosia"
    ],
    [
      "capri-police-department",
      "Capri Police Department",
      "Capri",
      "leonida-keys"
    ],
    [
      "waning-sands-police-department",
      "Waning Sands Police Department",
      "Waning Sands"
    ],
    [
      "ambrosia-county-sheriff",
      "Ambrosia County Sheriff",
      "Ambrosia County"
    ],
    [
      "leonard-county-sheriff",
      "Leonard County Sheriff's Office",
      "Leonard County"
    ],
    [
      "mariana-county-sheriff",
      "Mariana County Sheriff's Office",
      "Mariana County"
    ],
    [
      "leonida-highway-patrol",
      "Leonida Highway Patrol",
      "State highways"
    ],
    [
      "leonida-department-of-corrections",
      "Leonida Department of Corrections",
      "Prison system"
    ],
    [
      "national-coast-guard",
      "National Coast Guard",
      "Maritime jurisdiction"
    ],
    [
      "poach",
      "Protection of Animals & Controlled Hunting (POACH)",
      "Wildlife and hunting enforcement"
    ]
  ]
}''')
REVIEWED = "2026-12-03"
BASE_SOURCES = ["https://www.powerpyx.com/gta-6-all-illegal-gang-operations-locations","https://www.gtabase.com/gta-6/gangs/","https://mapheist.com/en/analysis/gta-6-gangs/","https://gta6.university/db/gangs/","https://thegameswiki.com/gta6/wiki/gangs-and-factions","https://www.gtavl.com/news/gta-6-illegal-operations/","https://wiki-gta6.com/guides/where-are-the-unique-weapons-cars-and-watches-in-gta-6-gang-hideouts-22"]
OPERATION_DETAILS = {
  "Fishing Shacks": [
    "Wetman Bay",
    "No code listed"
  ],
  "Sunrise RV Park": [
    "Gullet Marsh",
    "6769 (warehouse safe)"
  ],
  "Manatee Motel": [
    "Grassrivers",
    "On-site clue"
  ],
  "Kingpin Bowling": [
    "Port Gellhorn",
    "0300"
  ],
  "June Warehouse": [
    "Port Gellhorn",
    "On-site clue"
  ],
  "La Cascara Motel": [
    "Port Gellhorn",
    "6969"
  ],
  "Brooks Boatworks": [
    "Port Gellhorn",
    "6823 (main warehouse upstairs)"
  ],
  "Stash House": [
    "Port Gellhorn",
    "On-site clue"
  ],
  "M7 Compound": [
    "Hamlet / Nova Auto",
    "7777"
  ],
  "Weed Grow": [
    "Lake Tallaloko, East Lummox County",
    "Two safes; on-site clues"
  ],
  "Palmer Fishing Warehouse": [
    "Bobcat Key",
    "1887"
  ],
  "Watson Bay Safehouse": [
    "Watson Bay",
    "1819"
  ],
  "Farm Fix Meth Lab": [
    "Belville",
    "2121"
  ],
  "Biker Hideout": [
    "Belville / The Thirsty Wolf",
    "1982"
  ],
  "Hog Stars Garage": [
    "Ambrosia",
    "On-site clue"
  ],
  "Irons Building Supply": [
    "Ambrosia",
    "On-site clue"
  ],
  "Sound4Sond Studio": [
    "Stockyard",
    "On-site clue"
  ],
  "La Perle Trap House": [
    "La Perle",
    "No code listed"
  ],
  "Illegal Sneaker Trade": [
    "La Perle",
    "4124"
  ],
  "JanJak's Garage": [
    "La Perle",
    "4444"
  ],
  "Parlor Apartments": [
    "Rockridge",
    "On-site clue"
  ],
  "Southside Trap House": [
    "Southside",
    "No code listed"
  ],
  "Kamar Devon Community Center": [
    "Southside",
    "No code listed"
  ],
  "Illegal Goods Store": [
    "Southside",
    "On-site clue"
  ],
  "Saber Shipping Yard": [
    "Little Cuba",
    "8046"
  ],
  "Casa Guardia": [
    "Little Cuba",
    "1965"
  ],
  "Saber Shipping Facility": [
    "Balsero",
    "1965 or 1122 (conflicting reports)"
  ],
  "Exotic Animals Front": [
    "Key Lento",
    "On-site clue"
  ],
  "Mill Station Radar Base": [
    "North of Watson Bay",
    "On-site clue"
  ],
  "Industrial Weed Grow": [
    "North Mariana County",
    "On-site clue"
  ],
  "Slator Towing Inc": [
    "Salton",
    "On-site clue"
  ],
  "Leonida Carrier Warehouse": [
    "Balsero",
    "9256"
  ],
  "Cigar Import Front": [
    "La Perle",
    "1426 (front door)"
  ],
  "Chatfield Storage & Logistics": [
    "Waxman Island",
    "5800"
  ],
  "Ocean Beach Lab": [
    "Ocean Beach",
    "On-site clue"
  ],
  "Vespucci Mansion": [
    "Vespucci Island",
    "Two safes; on-site clues"
  ],
  "Gas Station Meth Front": [
    "Emerald Springs",
    "On-site clue"
  ],
  "Walker Farm": [
    "Frogswater",
    "On-site clue"
  ],
  "Backroom Weed Front": [
    "Port Gellhorn",
    "No keypad reported"
  ],
  "Carter Mining Boathouse": [
    "Bonanza",
    "On-site clue"
  ]
}
OPERATION_SOURCE = "https://leonidaplayers.com/guides/gta-6-illegal-operations-all-gang-hideout-locations-loot-safe-codes"
AGENCY_SOURCES = ["https://gtatracker.gg/vi/db/gangs","https://www.gtabase.com/gta-6/gangs/"]


def extend_gangs(entries, record):
    by_slug = {entry["slug"]: entry for entry in entries}
    original_operations = {slug: operations for slug, _, operations in GANGS}
    additions = []

    def make(slug, title, group, territory, summary, facts, story, sources, region=None, spoiler=False, operations=None, loot=None):
        route_slug = slug
        previous = by_slug.get(slug, {})
        if previous and previous.get("category") != "gangues":
            slug = "faction-" + slug
            previous = by_slug.get(slug, {})
        facts = [["Territory / jurisdiction", territory]] + [[key, value] for key, value in facts.items()]
        if operations is not None:
            facts.insert(1, ["Standard operations", str(len(operations))])
        entry = record("gangues", slug, title, summary, "crew", group, "community",
                       path="/gangs/" + route_slug, published=True, retired=False,
                       checked_at=REVIEWED, sources=list(dict.fromkeys(sources)),
                       order=previous.get("order", len(entries) + len(additions)),
                       facts=facts, spoiler=spoiler,
                       gang_story=[[key, value] for key, value in story.items()],
                       items=list(operations or []))
        if region:
            entry["region"] = region
        if operations is not None:
            entry["sources"].append(OPERATION_SOURCE)
            entry.update(gang_standard_operations=len(operations), gang_loot=loot or [],
                         gang_operation_details={item[0]: OPERATION_DETAILS[item[0]] for item in loot or []},
                         subtitle=f"{group} · {len(operations)} operations")
        additions.append(entry)
        return entry

    for row in DATA["primary"]:
        operations = original_operations[row["slug"]]
        group = row["type"]
        loot_by_site = {loot[0]: loot for loot in row.get("loot", [])}
        loot = [loot_by_site.get(site, [site, "", ""]) for site in operations]
        loot += [item for item in row.get("loot", []) if len(item) > 4 and item[4] is True]
        make(row["slug"], row["title"], group, row["territory"], row["summary"],
             row.get("facts", {}), row.get("story", {}), BASE_SOURCES + row.get("extra", []),
             row.get("region"), operations=operations, loot=loot)

    for row in DATA["secondary"]:
        slug, title, group, territory, summary, facts, story, sources, *flags = row
        # The existing brand/character records keep their own identifiers and routes.
        make(slug, title, group, territory, summary, facts, story, sources,
             flags[0] if flags else None, flags[1] if len(flags) > 1 else False)

    for slug, title, territory, *region in DATA["agencies"]:
        make(slug, title, "Law enforcement", territory,
             "A law-enforcement agency identified in the community faction directory. Exact staffing, leadership and gameplay jurisdictions are not independently established.",
             {}, {}, AGENCY_SOURCES, region[0] if region else None)

    make("gang-research-notes", "Gang operations and evidence guide", "Research guide", "Leonida",
         "Eight named gangs and one independent-criminal category have 39 standard operations. The Ultimate Edition adds one PTT Youngin$ site outside this total.",
         {"In-game progress": "Progress > Gangs; map index > Robberies > Illegal Operations",
          "Pest Control": "Rob one operation from each of the nine tracked groups (community guide).",
          "Completion": "Collect every key valuable at a site. The community guides report all 39 standard operations are required for 100%.",
          "Loot": "Cash, watches, unique weapon variants, standout vehicles and contraband may be present; specific rewards vary.",
          "Mechanics": "Respawns and retaliatory encounters are reported. Recruitment, faction membership and territorial conquest are not established.",
          "Series continuity": "Classic Vice City organizations and GTA V gangs are not automatically present in GTA VI.",
          "Power rankings": "There is no official gang power tier list. International reach, local influence and operation counts are different measures.",
          "Unresolved groups": "Mount Kalaga radicals and mystics, unnamed lowrider and bike groups, and possible returning gangs are not catalogued as identified criminal organizations."},
         {}, BASE_SOURCES + ["https://www.rockstargames.com/VI", "https://gtatracker.gg/vi/db/gangs"])
    # Existing overview remains a valid bookmark but is not a duplicate faction.
    old = by_slug.get("crew-background")
    if old:
        old.update(summary="Overview of Rockstar's character material. Browse the faction directory for source-attributed individual organizations and the operations guide.",
                   items=[], facts=[])
    replacements = {entry["slug"]: entry for entry in additions}
    assert len(replacements) == len(additions), "Duplicate faction identifiers"
    assert sum(entry.get("gang_standard_operations", 0) for entry in additions) == 39
    assert sum("gang_standard_operations" in entry for entry in additions) == 9
    assert sum(bool(row[4]) for entry in additions for row in entry.get("gang_loot", []) if len(row) > 4) == 1
    assert sum(len(entry.get("gang_loot", [])) for entry in additions) == 40
    assert len(OPERATION_DETAILS) == 40
    assert all(entry["sources"] for entry in additions)
    assert all(len(entry["items"]) == entry["gang_standard_operations"] for entry in additions if "gang_standard_operations" in entry)
    assert all(not entry["items"] for entry in additions if "gang_standard_operations" not in entry)
    assert all(row[0] in entry["items"] or (len(row) > 4 and row[4] is True) for entry in additions for row in entry.get("gang_loot", []))
    result = [replacements.pop(entry["slug"], entry) for entry in entries]
    return result + list(replacements.values())
