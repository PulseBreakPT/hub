"""Card-set progress keys anchored to distinct in-game variants, not pin counts."""
import re
from mission_guides import add_evidence

BASE = "https://www.powerpyx.com/gta-6-"
OVERVIEW = BASE+"all-collectible-card-sets-locations/"
COMPLETE = BASE+"100-completion-checklist-guide/"
GUIDE = "card-collection-roadmap"
DECK = "trofeu-don-t-touch-my-deck"
LONG = "trofeu-a-long-road"

# Imported set label (or aliases), in-game set name, total, gameplay walkthrough URL slug.
SETS = (
 ("Vice City Flamingos","Vice City Flamingos",24,"vice-city-flamingos"),
 ("Vice City Narcos","Vice City Narcos",24,"vice-city-narcos"),
 ("Vice City Manatees","Vice City Manatees",24,"vice-city-manatees"),
 ("Vice City Club De Futbol","Vice City Club De Fútbol",30,"vice-city-club-de-futbol"),
 ("Liberty City Swingers","Liberty City Swingers",24,"liberty-city-swingers"),
 ("Liberty City Penetrators","Liberty City Penetrators",24,"liberty-city-penetrators"),
 ("Liberty City Wrath","Liberty City Wrath",24,"liberty-city-wrath"),
 ("Los Santos Corkers","Los Santos Corkers",24,"los-santos-corkers"),
 ("Los Santos Panic","Los Santos Panic",24,"los-santos-panic"),
 ("Los Santos Pounders","Los Santos Pounders",24,"los-santos-pounders"),
 ("Backyard Wrestling","Backyard Wrestling",12,"backyard-wrestling"),
 ("Americas Next Top Hooker","America’s Next Top Hooker",24,"americas-next-top-hooker"),
 ("Delights|Delights Dancers","Delights Dancers",18,"delights-dancers"),
 ("Jack Of Hearts|Jack of Hearts Dancers","Jack of Hearts Dancers",36,"jack-of-hearts-dancers"),
 ("Nine1nine|Nine1Nine Dancers","Nine1Nine Dancers",36,"nine1nine-dancers"),
 ("Legends Of Ratface","The Legends of Ratface",36,"the-legends-of-ratface"),
 ("Right Wing","Right Wing: America’s Hero",36,"right-wing-americas-hero"),
 ("Ed Comics","Ed Comics Universe",36,"ed-comics-universe"),
)

# Number in the in-game set. Keep market variants separate, even when the map name omits the color.
FLAMINGOS = """Sammy Woodsworth (White)|Port Gellhorn
Jude Flores (White)|Key Lento
Charlie Spears (White)|Little Cuba
Bill Norton (White)|Southside
Thunder Lee (White)|Belville
Julian Hall (White)|Balsero
Angel Cienfuegos (Silver)|Belville
Angel Cienfuegos (Pink)|Abismo Key
Angel Cienfuegos (Blue)|Buckskin Swamp
Elias Delgado (Silver)|Watson Bay
Elias Delgado (Pink)|Ocean Beach
Elias Delgado (Blue)|Emerald Springs
Harold Toye (Silver)|Grayson
Harold Toye (Pink)|Vinewood Beach
Harold Toye (Blue)|Peacock Bay
Julian Cruz (Bronze)|Port Gellhorn
Julian Cruz (Silver)|Watson Bay
Julian Cruz (Gold)|Little Cuba
Mateo Caballero (Bronze)|Frogswater
Mateo Caballero (Silver)|La Perle
Mateo Caballero (Gold)|Watson Bay
Ulysses Whitlock (Bronze)|Capri
Ulysses Whitlock (Silver)|Tequesta
Ulysses Whitlock (Gold)|Ambrosia"""
WRESTLING = """Chico Bonez|Hamlet
Judas Sterling|Gloriana Key
Axel Hughes|Ambrosia
Cherry O’Glade|Seabell Avenue
Katie K|Rockridge
Chrissy DeAngelo|Mount Kalaga National Park
Luke X|Mount Kalaga National Park
Shovel|Wild Hog Point
Blood Smith|Manifest Canyon
L. Heavy|Watson Bay
J.D. Wild|Grayson; a second copy is documented in Grassrivers
Danny McClean|Watson Bay"""
DELIGHTS = """Vicki|Starlet Motel, Gellhorn. The documented office location closes after Chapter 2.
Nicole|Hamlet
Harley|Delights, Port Gellhorn
Thelma|Badger R&D Tower, Key Lento
Amber|Draper Island; an alternate rooftop copy is documented in Ocean Beach
Kandi|Little Cuba
Crystal|Downtown
Tracy|Salton
Nevaeh|Bonanza
Perla|Northern Balsero
Cleo|Mount Kalaga Reservoir
Daisy|La Perle
Lucky|La Perle
Cyrus|Salton
Officer XXX (Jason)|Delights, Port Gellhorn, on the Chapter 3 return
Mario|Southside
Lance|Ocean Beach
Chip|Watson Bay"""
# In-game menu order, cross-checked against two independently documented playthroughs.
JACK_KEY = "jack-of-hearts-dancers"
JACK_WALKTHROUGH = "https://vifieldguide.com/collectibles/collectible-cards/jack-of-hearts/"
JACK_OF_HEARTS = """Kadisha (Red)|Breakwater Quarry: search the railcar on the south side.
Kadisha (Purple)|Gellhorn: check the garage window to the west of the Starlet Motel.
Kadisha (Pink)|Salton: look on a mattress in the house beneath the freeway.
Kelly (Red)|Port Gellhorn: check the bedroom drawers in the pink trailer.
Kelly (Purple)|Tequesta: climb onto the container stack near the freeway.
Kelly (Pink)|Belville: check the staff restroom at Xero.
Christel (Red)|La Perle: head up to the apartment roof and find the lawn chairs.
Christel (Purple)|Ocean Beach: at the Sixth & Harper Food Court, go up from parking level 4 to the roof.
Christel (Pink)|Salton: search the staff restroom at Ron Stop’n’Snack.
Brianna Blue (Red)|Western Pelican Valley, Grassrivers: search the shelf in the small island building.
Brianna Blue (Purple)|Capri: check the noticeboard in the staff area at the south-side Xero.
Brianna Blue (Pink)|North of Moreau: enter Outlaw’s Hut from the basement.
Malena (Red)|Belville: find the bedroom desk in the house with mannequins.
Malena (Purple)|Buckskin Swamp: follow the spiral stairs to the top of the eastern radio tower.
Malena (Pink)|Lummox County: climb to the top of the fire lookout tower.
Jemila (Red)|Rockridge: use the back stairs at Lisette’s Food Store to reach the roof.
Jemila (Purple)|Ocean Beach: use the outside stairs at Fairbanks Pharmacy to reach the rear room upstairs.
Jemila (Pink)|Peacock Bay: look beside the chair on the roof of the three-storey apartment block.
Zaria “RI RI” Luckett (Bronze)|Balsero: climb both ladders on the billboard.
Zaria “RI RI” Luckett (Silver)|Port Gellhorn: search the railway carriage to the north of Moses’s shop.
Zaria “RI RI” Luckett (Gold)|Little Hardin Island: check the beach at the southwest end.
MonaLi$a (Bronze)|Southern Kelly County: look inside the men’s roadside restroom.
MonaLi$a (Silver)|Featherstone Islands: get aboard the offshore wreck and climb above its control room.
MonaLi$a (Gold)|Off Abismo Key: look by the lounger on the small island to the south.
Lexi Campbell (Bronze)|Northern Leonard County: look on the mattress inside the bunker near the treehouse.
Lexi Campbell (Silver)|Buckskin Swamp: check the back office at the closed Cougar’s Cave store.
Lexi Campbell (Gold)|Port Gellhorn: the storage building by the drive-in holds the in-game safe with this card.
Vanessa (Bronze)|Northern Leonard County: check the shelf in the outhouse.
Vanessa (Silver)|Salton: check the apartment roof west of Tequesta. Use the ground-floor lift.
Vanessa (Gold)|Bayside: look in the back-office safe at Uncle Jack’s Liquor.
Pricilla Pace (Bronze)|Dawson Dam: find the back porch of the house north of the dam.
Pricilla Pace (Silver)|Permit Keys: search near the small pier on a central island.
Pricilla Pace (Gold)|Capri: climb the water tower behind the building north of Tortoise Lake.
Jada Watts (Bronze)|Western Port Gellhorn: check the bedroom side table in the alarmed house.
Jada Watts (Silver)|Bobcat Key: find the garden gnome on the southern beach.
Jada Watts (Gold)|Gellhorn: look on the uppermost platform of the radio tower south of the Starlet Motel."""
# The retained source calls these six variants Deep Red; the menu guides use Red.
# Resolve only these reviewed pins, not every future use of that color label.
JACK_RED_PINS = {
    "jack-of-hearts-card-kelly-deep-red-port-gellhorn",
    "jack-of-hearts-card-christel-deep-red-vice-city",
    "jack-of-hearts-card-brianna-blue-deep-red",
    "jack-of-hearts-card-malena-deep-red",
    "jack-of-hearts-dancers-04-jemila-rockridge",
    "jack-of-hearts-dancers-15-kadisha-breakwater-quarry",
}
NINE_KEY = "nine1nine-dancers"
NINE_FIELD_GUIDE = "https://vifieldguide.com/collectibles/collectible-cards/nine1nine-dancers/"
NINE_GAMEPLAY = "https://www.youtube.com/watch?v=OVaGLUysMXk"
NINE1NINE = """Aimie (Pink)|Key Lento: check the men’s restroom at The Rusty Anchor.
Aimie (Purple)|Capri: work around to the rear balcony of the painted house; the low wall gives access.
Aimie (Red)|Buckskin Swamp: look for the dock near the cluster of tents.
Braelynn (Pink)|Gellhorn Raceway: check the back of the Xero Gas sign by the track.
Braelynn (Purple)|Millport: head upstairs in the derelict building and find the mattress.
Braelynn (Red)|Hoffman Observatory: the outside platform leads into the building.
Chrissie (Pink)|Port Gellhorn: find the trailer on Baywood Road and search the armchair.
Chrissie (Purple)|Manifest Canyon: follow the cave passage and look by the rope.
Chrissie (Red)|MacAlister Gold Mine: find the towel beside the pool inside the mine.
Lavinia (Pink)|Millport: reach the hidden room behind the abandoned grocery store via the roof opening.
Lavinia (Purple)|Moreau: look inside the red railcar at the derailment. Planks block the opening.
Lavinia (Red)|Draper Refinery: check the desk in the Engineering Maintenance building.
Lenora (Pink)|Rockridge: find the table in the top-floor apartment of the three-storey building.
Lenora (Purple)|Tequesta: take the staircase by the Food & Pharmacy car park entrance.
Lenora (Red)|Tequesta Retreat: find the yellow sofa outside Saint Malo I.
Georgia (Pink)|La Perle: search the mattress in the rundown house opposite Zenon’s Pawn Shop.
Georgia (Purple)|Key Lento: enter the rear storage area of Steven Strachan Construction on Sunbelt Highway.
Georgia (Red)|Millport: check the deck attached to the trailer.
Jesenia (Bronze)|Balsero: climb the water tank and find the plastic chair at the top.
Jesenia (Silver)|Permit Keys: head north of the islands to the gathering on the water and look for the pink table.
Jesenia (Gold)|Vespucci Island: search the upstairs games room in the large house.
Clarissa (Bronze)|Little Cuba: use the apartment building lift to reach the rooftop loungers.
Clarissa (Silver)|Capri: check the shelf in the garage of the upscale house.
Clarissa (Gold)|Big Pine: climb the tower ladder at Leonida Industrial Services and look near the red chair.
Meghan (Bronze)|Crosstown: check the upper storage room at Vice City Pawn; the room has an alarm in the game.
Meghan (Silver)|Vinewood Beach: check near the mattress by the wharf at the southern end.
Meghan (Gold)|South Kelly County: look on top of the three-sided King Gator sign above the highway.
Serena (Bronze)|Kalaga Reservoir: look between the red barn and blue sofa.
Serena (Silver)|Grayson: check the chair beside a fridge on the beach west of Huck’s Pump N Go.
Serena (Gold)|Peacock Estates: open the garage of the gated house and check its shelf.
Louise (Bronze)|Salton: use the stairs and ladder to get onto the abandoned building’s roof.
Louise (Silver)|Lake Leonida: search the men’s room in the public restroom block.
Louise (Gold)|Balsero: go up to the roof of Merlin’s Palace Casino.
Julia (Bronze)|Wild Hog Airfield: the power room beside the control tower is the target.
Julia (Silver)|Peacock Bay: at Bounty Plaza Mall, the staff spiral staircase reaches the upper balcony.
Julia (Gold)|Ocean Beach Apartments: use the alley ladder and drop down to the patio."""
# The retained source sometimes uses a map index that differs from the in-game menu slot.
# A handful of original map area labels also differ from the documented gameplay location.
NINE_MAP_AREA_ALTERNATIVES = {5, 6, 8, 24, 32}
MANATEES_KEY = "vice-city-manatees"
MANATEES_FIELD_GUIDE = "https://vifieldguide.com/collectibles/collectible-cards/vice-city-manatees/"
MANATEES_MAP_ROSTER = "https://gtatown.com/collectibles/collectible-cards/vice-city-manatees"
MANATEES = """Jacob Schneeman|Rockridge: check the southwest corner of the car park roof beside Flecca Field.
Manniken Stills|West Vice-Dale: find the kitchen noticeboard in the building site's reception cabin.
Reggie Pierce|Rockridge: look under a bench on the covered link from Flecca Field to the railway station.
Ali Zeidan|La Perle: search the living room wall by the clock and calendar.
Gouwan Marcus|Capri: climb the painted water tower overlooking the playing field and check by the seats.
Delord Nathan Alford|Belville: find the abandoned laundromat south of The Thirsty Wolf. The roof hatch leads to a back room with the card on a shelf.
Tusi Taufua (Silver)|East Lummox County: check the noticeboard just inside Overkeel Boatyard & Marina.
Tusi Taufua (Green)|Grayson: check the shelf in the garage of the house.
Tusi Taufua (Dusty Pink)|Tequesta: cross the Grand Majestic Gym floor to the kitchen.
John Morgan (Silver)|Waning Sands: find the north-side patio of the third condo up the row.
John Morgan (Green)|Casanova Island: find the framed jersey in the mansion garage. The Dusty Pink variant is at the same spot.
John Morgan (Dusty Pink)|Casanova Island: check the framed jersey in the mansion garage for this and the Green variant.
Anthony Ross (Silver)|Crosstown: look on the fridge in apartment 108.
Anthony Ross (Green)|Pelican Valley: search the small fishing hut out in the marsh.
Anthony Ross (Dusty Pink)|Vespucci Island: look on the shelf in the mansion garage.
Georgie Macklerath (Bronze)|Off Corsair Key: on the upper deck of the large offshore platform, check under the chairs at its northwest corner.
Georgie Macklerath (Silver)|Key Lento: check the kitchen fridge at the yellow waterfront house.
Georgie Macklerath (Gold)|Ambrosia: find the calendar on the garage wall.
Dominic Brizzolato (Bronze)|Ocean Beach: check the in-game safe in the back room of the 24/7 store.
Dominic Brizzolato (Silver)|Northern Mariana County: look on the desk in the construction cabin.
Dominic Brizzolato (Gold)|Catalan Key: at the Oceanarium's round pool, look inside the shark-mouth display for the turtle.
Maleek Rivers (Bronze)|Ambrosia: find the back-room shelf in the house with football memorabilia.
Maleek Rivers (Silver)|Ambrosia: climb the radio tower and check the electrical box on top.
Maleek Rivers (Gold)|Ocean Beach: the in-game safe is on a filing cabinet in the garage behind the pallets."""
# Existing unique map records explicitly reconciled when a source omits the variant or uses a different label.
MANATEES_MATCHES = {
    1:"jacob-schneeman", 2:"manniken-stills-standard", 3:"reggie-pierce", 4:"ali-zeidan",
    5:"gouwan-marcus-port-gellhorn", 6:"delord-nathan-alford-card-vice-city-manatees-013",
    8:"junior-taufua-green", 9:"tusi-taufua",
    10:"john-morgan-silver", 11:"john-morgan-green",
    13:"anthony-ross-card-vice-city-manatees-011", 14:"anthony-ross", 15:"anthony-ross-dusty-pink",
    16:"georgie-macklerath", 17:"georgie-macklerath-key-lento", 18:"georgie-macklerath-gold",
    19:"dominic-brizzolato", 24:"maleek-rivers",
}
MANATEES_PRIMARY_AREA_DIFFERS = {6, 11, 15, 16}
RATFACE_KEY = "the-legends-of-ratface"
RATFACE_FIELD_GUIDE = "https://vifieldguide.com/collectibles/collectible-cards/ratface/"
RATFACE = """Ratface (Purple)|Lake Tallaloko: check the cat furniture behind the house with the cats.
Ratface (Maroon)|Northwest Capri: the backyard doghouse has a card on its roof.
Ratface (Blue)|West of Hamlet: check the animal exhibits at Marshland Animal Park.
Diddler (Purple)|Crosstown: take the ladder to the billboard catwalk behind Cell Phone Zone.
Diddler (Maroon)|North of the Nehrling River: climb the cornfield lookout and inspect its low wall.
Diddler (Blue)|Gloriana Key: look below the waterfront bleachers at the storage bay with the shutter up.
iFred (Purple)|Balsero: look on the shelf opposite the head of the trailer’s bed.
iFred (Maroon)|North Watson Bay: peer into the children’s play castle in the backyard.
iFred (Blue)|Downtown: at Vice Dock, take the back ladder onto the roof near the Ferris wheel.
Illuminaughty (Purple)|Northwest Belville: look at the pinboard in the garage of the house.
Illuminaughty (Maroon)|Stockyard: use the alley ladder by Dr Froogal and scan the wall on the neighboring roof.
Illuminaughty (Blue)|North of Hamlet: check the fridge in the westernmost two-storey apartment block.
Captain Kreuks (Purple)|La Perle: the house with an outdoor table-tennis table has this on its back step.
Captain Kreuks (Maroon)|Corsair Key: check above the soap dispenser in the roadside women’s restroom.
Captain Kreuks (Blue)|La Perle: go to the uppermost level of the unfinished parking structure near TWA Ponya Tattoo. Check the low perimeter wall.
Swallow (Purple)|West Port Gellhorn: go into the trailer and check by its TV.
Swallow (Maroon)|Salton: upstairs at the metro station, check the fire alarm beside the lift.
Swallow (Blue)|South Salton: search around the barbecue at Juliet Terrance Apartments.
The Ratster (Purple)|Buckskin Swamp: climb the central lookout and inspect the railing by the binoculars.
The Ratster (Maroon)|East of Lake Tallaloko: go up to the raised spot by the drainage outflow.
The Ratster (Blue)|Capri: head to the LTD Food Mart staff room and inspect the microwave.
Todd Lang (Purple)|Richard Barebone State Park: look beside the bench at the top of the tower south of the beach.
Todd Lang (Maroon)|Waning Sands: the pool house has it at floor level beside the sofa.
Todd Lang (Blue)|Tequesta: look in the far-left recess beyond the staff door at Xero Food Mart.
Wokester (Purple)|La Perle: check the pallets under the shelves at the back of Ruth & Tamar’s Market.
Wokester (Maroon)|Watson Bay: the open filing cabinet behind the public area of Randy’s Big Gas Mart holds this one.
Wokester (Blue)|Key Lento: follow the outside wall of The Wonder Whale to the white bench.
Death of Swallow (Purple)|Crosstown: look for drawers on the third floor of the block immediately north of the freeway.
Death of Swallow (Maroon)|Southside: the green house has it on the cabinet opposite the rear entrance. This location has an in-game alarm.
Death of Swallow (Blue)|East Key Lento: look on the beach-house floor by the fallen shelving. The house has an in-game alarm.
Disastrous Duo (Purple)|North of the Nehrling River: walk around Cabin 2 at the campsite and check its balcony.
Disastrous Duo (Maroon)|Capri Sound: look for the shoreline sofa north of Capri.
Disastrous Duo (Blue)|Ambrosia: the collectible sits above ground level, on the Spaceship House’s lunar lander.
Silver Age Betrayal (Purple)|East Watson Bay: inspect the top of the chest freezer in the house’s garage.
Silver Age Betrayal (Maroon)|North Bobcat Bight: check the women’s stall in the public beach restrooms.
Silver Age Betrayal (Blue)|Ocean Beach: look on the staff-room microwave at the LTD Food Mart. The similar pickup in Capri is another card."""
# Retain known pickup IDs; bare labels and unusual area names need explicit review.
# Gellhorn's uncolored Duo and Emerald Springs' uncolored Ratster are not exact matches.
RATFACE_MATCHES = {
    2:"legends-of-ratface-card-the-vermin-vigilante", 3:"the-legends-of-ratface-card-hamlet",
    6:"legends-of-ratface-card-the-diddler-gloriana-key", 8:"legends-of-ratface-card-ifred",
    10:"legends-of-ratface-card-illuminaughty", 12:"the-legends-of-ratface-card-illuminaughty-hamlet",
    13:"the-legends-of-ratface-card-captain-krueks-purple", 14:"the-legends-of-ratface-card-captain-kreuks",
    15:"legends-of-ratface-card-captain-kreuks-blue", 16:"the-legends-of-ratface-card-swallow-port-gellhorn",
    19:"legends-of-ratface-card-ratster", 20:"legends-of-ratface-card-ratster-card-legends-of-ratface-008",
    21:"legends-of-ratface-card-ratster-blue-capri",
    22:"legends-of-ratface-card-todd-lang-card-legends-of-ratface-020", 24:"legends-of-ratface-card-todd-lang",
    25:"legends-of-ratface-card-wokester-purple", 27:"the-legends-of-ratface-card-wokester-blue-key-lento",
    28:"legends-of-ratface-card-death-of-swallow", 30:"the-legends-of-ratface-card-death-of-swallow-key-lento",
    33:"legends-of-ratface-card-disastrous-duo-card-legends-of-ratface-018",
    34:"legends-of-ratface-card-silver-age-betrayal-purple", 35:"legends-of-ratface-card-silver-age-betrayal",
}
SWINGERS_KEY = "liberty-city-swingers"
SWINGERS_FIELD_GUIDE = "https://vifieldguide.com/collectibles/collectible-cards/liberty-city-swingers/"
SWINGERS = """Juan Carlos Garcia|Mariana County: the loose card is by the seat at a bus stop; confirm the stop against the source guide.
Garth Buxton|No confirmed repeatable position. PowerPyx reports a phone box behind Cellerica in Belville; VI Field Guide treats the find as random yellow-box loot. Retained map reports are leads, not guarantees.
Ricardo Zamudio|Balsero: look for the radio on the desk just inside the market.
Seo-Jun Kim|Ocean Beach: go to the park’s northwest baseball bleachers and take the long stairs.
Christian Delgado|Shoeless Keys: check the lockers at the Grassrivers Visitor Center.
Steven Kendricks|Ocean Beach: look inside the small tower on the roof.
Mario Rugama (Silver)|Millport: the table outside the service station.
Mario Rugama (Deep Red)|Washington Beach: go up to the roof and check by the chair.
Mario Rugama (Navy Blue)|Belville: search the garage, not the nearby outdoor tables.
Duke King (Silver)|Breakwater Quarry: use the smallest structure as the landmark.
Duke King (Deep Red)|Ambrosia: find the card in the garage rather than at the quarry or restaurant.
Duke King (Navy Blue)|Hamlet: climb Pollo Diablo and look by the roof seating and air conditioning unit.
Christian Freeman (Silver)|Port Gellhorn: go to the top of the Gellhorn sign.
Christian Freeman (Deep Red)|Downtown: at the top level of the metro station, look on the seating.
Christian Freeman (Navy Blue)|Watson Bay: take the lane at the rear of the houses.
Blake Balls (Bronze)|Tallaloko: check the base of the hoop in the front yard.
Blake Balls (Silver)|Capri: look along the shelving in the garage; the legacy Purple marker is not assigned to this variant.
Blake Balls (Gold)|Ambrosia: the blue house with Buddy Krever advertising; check its second bedroom on the right.
Lalo Velasco (Bronze)|Ambrosia: check beside the television.
Lalo Velasco (Silver)|Atlantis Hotel, Ocean Beach: the upper outdoor corridor by the low wall, reached from the back alley.
Lalo Velasco (Gold)|East of Capri’s beach: check the garage shelving at the first house.
Ichiro Yamada (Bronze)|Vespucci Island: look for the bag in the garage.
Ichiro Yamada (Silver)|Port Vice City: the table in the baggage building.
Ichiro Yamada (Gold)|Waning Sands: the couch in the garage."""
# Retain a coordinate only when the name/variant and the documented area agree.
SWINGERS_MATCHES = {
    4: "liberty-city-swingers-card-seo-jun-kim-capri",
    6: "liberty-city-swingers-card-steven-kendricks-card-liberty-city-swingers-016",
    7: "liberty-city-swingers-card-mario-rugama",
    11: "liberty-city-swingers-card-duke-king",
    13: "liberty-city-swingers-card-christian-freeman",
    18: "liberty-city-swingers-card-blake-balls",
    19: "liberty-city-swingers-card-lalo-velasco",
    21: "liberty-city-swingers-card-lalo-velasco-gold",
    23: "ichiro-yamada",
}
SWINGERS_GARTH_LEADS = (
    "garth-buxton", "liberty-city-swingers-card", "liberty-city-swingers-card-garth-buxton-card-liberty-city-swingers-019",
)

PENETRATORS_KEY = "liberty-city-penetrators"
PENETRATORS_FIELD_GUIDE = "https://vifieldguide.com/collectibles/collectible-cards/liberty-city-penetrators/"
PENETRATORS = """Asher Rodriguez|Tequesta: Fleeca's parking deck.
Wenyen Deng|Watson Bay: behind the sports bar, below its sign.
D'Angelou Miles|Waning Sands: a chair on the third-floor balcony.
Lamont Berry|Little Cuba: the top of a fridge inside a house; entry is a break-in.
Dimitri Petrov|Belville: the bleachers beside the basketball court.
Taylor Blanc|Southside: the fuel station office.
Alexander Avain (Silver)|Crosstown: third floor west of Jack of Hearts, above the Kitty Litter lab.
Alexander Avain (Blue)|Hamlet: the back of LTD Food Mart.
Alexander Avain (Orange)|Ocean Beach: on the apartment complex’s second floor underneath the sofa outside room 16.
Remy Herbert (Silver)|Little Cuba: an accessible second-floor apartment east of Fast Cash.
Remy Herbert (Blue)|Capri: the garage fitted out as a gym.
Remy Herbert (Orange)|Key Lento: beside a bag near the corner of the enclosed basketball court.
Rion Yapa (Silver)|Crosstown: garage with shoe boxes beneath the highway, west of Down Town Pawn.
Rion Yapa (Blue)|Penmarch Isle: at the rear of the building by the staff entrance.
Rion Yapa (Orange)|Waning Sands: near the pavilion on the waterfront.
Lev Volkov (Bronze)|La Perle: the third apartment on the second floor; entry is a break-in.
Lev Volkov (Silver)|Capri: inside the garage.
Lev Volkov (Gold)|Leaf Links: on the basketball court.
Demario Richardson (Bronze)|Salton: on a shelf in the rightmost garage; entry is a break-in.
Demario Richardson (Silver)|Ocean Beach: the roof of Alpha Sports.
Demario Richardson (Gold)|Port Gellhorn: rear shelf inside Buck’s Jewelry & Pawn.
Noah Marcus (Bronze)|Vespucci Island: on a billiards table in a garage.
Noah Marcus (Silver)|Tequesta Retreat: a table inside the tent.
Noah Marcus (Gold)|Mariana County: the lookout tower at the radar-dome island, near Mile Zero Air Station."""
# Match the documented pickup location and variant, never the map index alone.
PENETRATORS_MATCHES = {
    1: "liberty-city-penetrators-card-asher-rodriguez-standard",
    2: "liberty-city-penetrators-card-wenyen-deng-standard",
    3: "liberty-city-penetrators-card-dangelou-miles-standard",
    5: "liberty-city-penetrators-card-dimitri-petrov-card-liberty-city-penetrators-014",
    6: "liberty-city-penetrators-card-taylor-blanc-card-liberty-city-penetrators-008",
    7: "liberty-city-penetrators-card-alexander-avain",
    8: "liberty-city-penetrators-card-alexander-avain-hamlet",
    10: "liberty-city-penetrators-card-remy-herbert-silver",
    11: "liberty-city-penetrators-card-remy-herbert-standard",
    12: "liberty-city-penetrators-card-remy-herbert-key-lento",
    13: "liberty-city-penetrators-card-rion-yapa",
    16: "liberty-city-penetrators-card-lev-volkov-card-liberty-city-penetrators-020",
    17: "liberty-city-penetrators-card-lev-volkov",
    18: "liberty-city-penetrators-card-lev-volkov-gold",
    21: "demario-richardson-signed-card-port-gellhorn",
    23: "liberty-city-penetrators-card-noah-marcus-card-liberty-city-penetrators-013",
}
PENETRATORS_LEADS = {
    4: "liberty-city-penetrators-card-lamont-berry",
    22: "liberty-city-penetrators-card-noah-marcus-card-liberty-city-penetrators-009",
    24: "liberty-city-penetrators-card-noah-marcus",
}

WRATH_KEY = "liberty-city-wrath"
WRATH_FIELD_GUIDE = "https://vifieldguide.com/collectibles/collectible-cards/liberty-city-wrath/"
WRATH_LEONIDA_GUIDE = "https://leonidaguide.com/guides/gta-6-liberty-city-wrath-card-locations"
WRATH_FOCUS = "https://gta6focus.com/en/guides/collectibles/cards-liberty-city-wrath"
WRATH = """Atonga Alaalatoa|Belville: uppermost rows of the field's stands.
Alvin Orlowski|La Perle: top-floor flat east of Drip Drops.
Dartanyon Pearson|Key Lento: living room of a house; guides place it on or around the shelf by the TV.
Armando Ibarra Jr.|Gloriana Key: lifeguard station desk.
Bruce Goosen|Port Vice City: station changing room.
Tayson Briggs|Salton: outdoor terrace; another guide describes the terrace using Little Cuba landmarks.
Christian Yee (Silver)|Bleachers: PowerPyx and VI Field Guide report Ocean Beach; GTA6 Focus and Leonida Guide identify Capri.
Christian Yee (Red)|Hamlet: board in the back of the 247 shop in multiple guides; PowerPyx lists an Ocean Beach grocer.
Christian Yee (Blue)|Ocean Beach: external steps off an alley; check the landing and the area below the next flight.
Anthony Poke II (Silver)|Washington Beach: inside the lifeguard hut.
Anthony Poke II (Red)|Oldby Island: upstairs noticeboard at Ajax Gym.
Anthony Poke II (Blue)|Peacock Bay: steps beside a driveway; another guide labels a similar stop Southside.
James Bowery (Silver)|Ocean Beach: upper level reached by stairs; look in the area by the glass door.
James Bowery (Deep Red)|Southside: at the bench in the park.
James Bowery (Navy Blue)|Waning Sands: on the garden hot tub.
B'ryan Barnett (Bronze)|Crosstown: chair on the upper roof.
B'ryan Barnett (Silver)|Bobcat area: around the food truck or trailer.
B'ryan Barnett (Gold)|Rockridge: top of the Alpha Sports sign.
Robbie Stine (Bronze)|Catalan Key: garage table; another walkthrough calls the area Peacock Bay.
Robbie Stine (Silver)|West Kalaga: ladder to the office in a building with a smokestack. The older Domed Hills marker is unverified for this exact stop.
Robbie Stine (Gold)|Crosstown: bedroom safe; read the in-game note near the kitchen. An alternative walkthrough uses a Bayside trailer.
Thien Trinh (Bronze)|Grayson: a grave near a football. The anonymous Grayson pin is an unverified lead.
Thien Trinh (Silver)|South Gellhorn: terrace; further walkthroughs describe a farmhouse porch.
Thien Trinh (Gold)|Watson Bay: the tower on the roof of The Bitehouse."""
WRATH_MATCHES = {
    1: "liberty-city-wrath-card-atonga-alaalatoa-standard",
    2: "liberty-city-wrath-card-alvin-orlowski",
    3: "liberty-city-wrath-card-dartanyon-pearson-key-lento",
    4: "liberty-city-wrath-card-armando-ibarra-jr-gloriana-key",
    5: "liberty-city-wrath-card-bruce-goosen",
    6: "liberty-city-wrath-card-tayson-briggs-standard",
    8: "liberty-city-wrath-card-christian-yee",
    11: "liberty-city-wrath-card-anthony-poke-ii",
    13: "liberty-city-wrath-card-james-bowery-silver",
    14: "liberty-city-wrath-card-james-bowery-deep-red",
    15: "liberty-city-wrath-card-james-bowery-navy-blue",
    16: "liberty-city-wrath-card-bryan-barnett-bronze",
    17: "liberty-city-wrath-card-bryan-barnett-silver",
    18: "liberty-city-wrath-card-bryan-barnett-gold",
    19: "liberty-city-wrath-card-robbie-stine",
    23: "liberty-city-wrath-card-thien-trinh-silver",
}
WRATH_LEADS = {
    20: "robbie-stine-silver",
    21: "liberty-city-wrath-card-robbie-stine-vice-city",
    22: "liberty-city-wrath-card",
}

# Only these explicitly corroborated imports count toward the numbered checklists.
PIN_MATCHES = {RATFACE_KEY:RATFACE_MATCHES,SWINGERS_KEY:SWINGERS_MATCHES,
               PENETRATORS_KEY:PENETRATORS_MATCHES,WRATH_KEY:WRATH_MATCHES}
LEGACY_LEADS = {PENETRATORS_KEY:PENETRATORS_LEADS,WRATH_KEY:WRATH_LEADS}

DETAILED = {"vice-city-flamingos":FLAMINGOS,"backyard-wrestling":WRESTLING,"delights-dancers":DELIGHTS,
            JACK_KEY:JACK_OF_HEARTS,NINE_KEY:NINE1NINE,MANATEES_KEY:MANATEES,RATFACE_KEY:RATFACE,SWINGERS_KEY:SWINGERS,
            PENETRATORS_KEY:PENETRATORS,WRATH_KEY:WRATH}
AREA_VARIANTS = {
 ("Angel Cienfuegos","Belville"):"Angel Cienfuegos (Silver)",
 ("Angel Cienfuegos","Abismo Key & Maroon Key"):"Angel Cienfuegos (Pink)",
 ("Elias Delgado","Emerald Springs"):"Elias Delgado (Blue)",
 ("Harold Toye","Vinewood Beach"):"Harold Toye (Pink)",
 ("Julian Cruz","Little Cuba"):"Julian Cruz (Gold)",
 ("Mateo Caballero","La Perle"):"Mateo Caballero (Silver)",
}
LABEL_FIXES = {"BAM Shovel":"Shovel","Jason":"Officer XXX (Jason)"}


def enrich_cards(entries, record, slugify):
    known={e["slug"]:e for e in entries}
    paths={e["path"] for e in entries}
    public={k:e for k,e in known.items() if e.get("published") and not e.get("retired")}

    def update(e,facts,sources,refs=(),**kw):
        e.update(kw)
        e["card_refs"]=list(dict.fromkeys(k for k in (GUIDE,*refs) if k and k!=e["slug"]))
        add_evidence(e,facts=facts,sources=sources)

    def create(category,slug,title,summary,group,**kw):
        path=("/guides/" if category=="guias" else "/collectibles/")+slug
        assert slug not in known and path not in paths,(slug,path)
        e=record(category,slug,title,summary,"style",group,"community",path=path,published=True,
                 spoiler=False,order=920,**kw)
        entries.append(e)
        known[slug]=public[slug]=e
        paths.add(path)
        return e

    def norm(s):
        return re.sub(r"[^a-z0-9]+","",s.lower().replace("’","'"))

    markers=[e for e in public.values() if e.get("sub_group")=="Cards" and e.get("source_type")=="Collectible card"]
    totals={}
    for aliases,name,total,key in SETS:
        slug="card-set-"+key
        local=[e for e in markers if (e.get("source_set") or "").lower() in aliases.lower().split("|")]
        detailed=key in DETAILED
        source=BASE+key+"-collectible-card-set-locations/" if detailed else OVERVIEW
        evidence=[source,JACK_WALKTHROUGH] if key==JACK_KEY else [source]
        if key==NINE_KEY: evidence=[source,NINE_FIELD_GUIDE,NINE_GAMEPLAY]
        if key==MANATEES_KEY: evidence=[source,MANATEES_FIELD_GUIDE,MANATEES_MAP_ROSTER]
        if key==RATFACE_KEY: evidence=[source,RATFACE_FIELD_GUIDE]
        if key==SWINGERS_KEY: evidence=[source,SWINGERS_FIELD_GUIDE]
        if key==PENETRATORS_KEY: evidence=[source,PENETRATORS_FIELD_GUIDE]
        if key==WRATH_KEY: evidence=[source,WRATH_FIELD_GUIDE,WRATH_LEONIDA_GUIDE,WRATH_FOCUS]
        e=create("collectibles",slug,name,f"{total} distinct cards in the game. Confirm completion in the game’s Collectible Cards menu.",
                 "Card sets",card_set_total=total,card_set_detailed=detailed)
        for pin in local:
            update(pin,[("Card set",name),("Map versus collection","This is a map record; separate copies do not increase the set’s total.")],
                   evidence,[slug],card_collection=name,card_set_slug=slug)

        used=set()
        members=[]
        for number,line in enumerate(DETAILED.get(key,"").splitlines(),1):
            label,where=line.split("|")
            same=[]
            base_label=re.sub(r" \(White\)$","",label) if key=="vice-city-flamingos" else label
            for pin in local:
                if key in PIN_MATCHES:
                    if pin["slug"]==PIN_MATCHES[key].get(number):
                        same.append(pin)
                    continue
                raw=re.split(r"\bcard(?: #\d+)?:\s*",pin["title"],maxsplit=1,flags=re.I)
                if len(raw)<2: continue
                tag=re.sub(r" \(Standard\)$","",raw[1],flags=re.I)
                if key=="vice-city-flamingos":
                    tag=AREA_VARIANTS.get((tag,pin.get("source_area")),tag)
                    tag=re.sub(r" \(White\)$","",tag,flags=re.I)
                elif key=="delights-dancers":
                    tag=LABEL_FIXES.get(tag,tag)
                elif key==JACK_KEY and pin["slug"] in JACK_RED_PINS:
                    tag=re.sub(r" \(Deep Red\)$"," (Red)",tag,flags=re.I)
                elif key==NINE_KEY:
                    tag=re.sub(r" \(Deep Red\)$"," (Red)",tag,flags=re.I)
                    tag=re.sub(r"^Amie (?=\()","Aimie ",tag,flags=re.I)
                elif tag=="BAM Shovel":
                    tag="Shovel"
                elif tag=="Danny McLean" and pin.get("source_area")=="Watson Bay":
                    tag="Danny McClean"
                manual_id=MANATEES_MATCHES.get(number) if key==MANATEES_KEY else None
                if manual_id:
                    if pin["slug"]==MANATEES_KEY+"-card-"+manual_id:
                        same.append(pin)
                    continue
                if norm(tag)==norm(base_label):
                    same.append(pin)
            new="collectible-card-"+key+"-"+str(number)
            assert len(same)<=1,(key,label,[p["slug"] for p in same])
            if key==MANATEES_KEY and number in MANATEES_MATCHES: assert same,(key,number)
            if number in PIN_MATCHES.get(key,{}): assert same,(key,number)
            p=same[0] if same else create("collectibles",new,label,
                 f"Unique card from {name}. The source describes its location; the Hub does not infer a map pin.","Cards")
            assert p["slug"] not in used
            used.add(p["slug"])
            members.append(p["slug"])
            facts=[("Variant in progress",label),("In-game card number",str(number)),("Gameplay location",where)]
            if p.get("source_map") and p.get("source_area"):
                facts.append(("Location note","The imported pin is retained. Where area labels differ, compare the gameplay location with the in-game map."))
            if key==MANATEES_KEY:
                if number in MANATEES_PRIMARY_AREA_DIFFERS:
                    facts.append(("Location note","The imported map uses a different area label. Follow the gameplay location; the existing pin was not repositioned."))
                if number==3:
                    facts.append(("Alternate report","Port Gellhorn has a second reference for Reggie Pierce. It is not a second slot in the game collection."))
                if number==8:
                    facts.append(("Name note","The imported Grayson pin says Junior Taufua. The collection guides identify its green variant as Tusi Taufua."))
            if key==RATFACE_KEY:
                if number==3:
                    facts.append(("Area note","The imported map says Hamlet; the documented pickup is at the park in Gullet Marsh, west of town."))
                if number in (13,15):
                    facts.append(("Variant note","Two different Captain Kreuks cards are in La Perle. The purple pickup is at a house; the blue pickup is on an upper level."))
                if number==35:
                    facts.append(("Area note","Bobcat Key is the imported map label. The walkthroughs describe the northern restroom as Bobcat Bight."))
            if key==NINE_KEY:
                source_number=next((x for k,x in p.get("facts",()) if k=="Number"),None)
                if source_number and str(source_number)!=str(number):
                    facts.append(("Numbering note","Use the in-game card number above. The Number field is the imported map index."))
                if number in NINE_MAP_AREA_ALTERNATIVES:
                    facts.append(("Location note","The imported map uses a different area label. Use the gameplay location above; the existing pin was not repositioned."))
                if number==17:
                    facts.append(("Name note","Listed as Georgia in the gameplay recording; the PowerPyx walkthrough labels the same pickup Georgina."))
            if key==JACK_KEY and p["slug"] in JACK_RED_PINS:
                facts.append(("Source label","Deep Red on the imported map; Red in the in-game checklist guides."))
            refs=[slug]
            if key==SWINGERS_KEY:
                if number in {8,9,11,12,14,15}:
                    facts.append(("Colour labels", "The two guides use Red/Deep Red and Blue/Navy Blue for the same numbered variants."))
                if number==2:
                    refs.extend(SWINGERS_GARTH_LEADS)
                if number==17:
                    refs.append("liberty-city-swingers-card-blake-balls-purple")
            if number in LEGACY_LEADS.get(key,{}):
                refs.append(LEGACY_LEADS[key][number])
            if key==PENETRATORS_KEY:
                if number==6:
                    facts.append(("Area labels", "Both walkthroughs identify the Southside station office; the county labels differ."))
                if number==11:
                    facts.append(("Colour labels", "The retained Capri pin says Navy Blue. The same gym garage is listed as Blue."))
            if key==WRATH_KEY:
                if number==7:
                    facts.append(("Area disagreement","PowerPyx and VI Field Guide give Ocean Beach; Leonida Guide and GTA6 Focus report Capri."))
                if number==8:
                    facts.append(("Area disagreement","Three guides place the board in Hamlet, agreeing with the imported marker; PowerPyx gives Ocean Beach."))
                if number in {14,15,17}:
                    facts.append(("Source label","The source may use a shorter colour name or a neighbouring area label for this same pickup."))
            update(p,facts,evidence,refs,card_collection=name,card_set_slug=slug,card_unique=True)
            if key in (JACK_KEY,NINE_KEY,MANATEES_KEY,RATFACE_KEY,SWINGERS_KEY,PENETRATORS_KEY,WRATH_KEY): p["checked_at"]="2026-12-07"
        assert not detailed or len(members)==total,(key,members)
        update(e,[("Game total",str(total)),("Hub map records",str(len(local))),
                  ("Progress","This set supports individually matched cards and a manual in-game confirmation." if detailed else
                   "Confirm this set manually after checking the game. Map records are not a complete list of distinct variants.")],
               [*evidence,OVERVIEW],[DECK,LONG],card_members=members)
        if key==SWINGERS_KEY:
            for lead in (*SWINGERS_GARTH_LEADS, "liberty-city-swingers-card-blake-balls-purple"):
                pin=public[lead]
                assert pin in local and lead not in members
                number=17 if lead.endswith("-purple") else 2
                reason="The Capri pin is labelled Purple; two gameplay sources identify the menu slot as Silver. The map label is not a second slot." if number==17 else "A reported Garth Buxton pickup; sources differ on repeatability. Do not count this map report as a second slot."
                update(pin,[("Progress scope",reason)],evidence,[slug,members[number-1]])
        if key in LEGACY_LEADS:
            for number,lead in LEGACY_LEADS[key].items():
                pin=public[lead]
                assert pin in local and lead not in members
                update(pin,[("Progress scope","Older map report. The location or colour does not establish a match to the documented pickup.")],
                       evidence,[slug,members[number-1]])
        if key==MANATEES_KEY:
            alternate=next(pin for pin in local if pin["slug"]==MANATEES_KEY+"-card-reggie-pierce-card-vice-city-manatees-020")
            update(alternate,[("Progress scope","An alternate report for Reggie Pierce, not an additional card slot.")],
                   evidence,[slug,MANATEES_KEY+"-card-reggie-pierce"])
            alternate["checked_at"]="2026-12-07"
        if key==NINE_KEY and "nine1nine" in public:
            e["card_refs"].append("nine1nine")
            add_evidence(e,facts=[("Venue connection","The series is named for the nightclub; use the individual fichas for pickups across Leonida.")])
        if key in (JACK_KEY,NINE_KEY,MANATEES_KEY,RATFACE_KEY,SWINGERS_KEY,PENETRATORS_KEY,WRATH_KEY): e["checked_at"]="2026-12-07"
        totals[key]=total
    assert len(totals)==18 and sum(totals.values())==480
    for p in markers:
        if not p.get("card_collection"):
            update(p,[("Progress scope","The map records a card pickup but does not establish a unique set and variant. Do not count it as another card.")],[OVERVIEW])
    for key,facts in (
        ("card-directory-status",[("Game total","480 different cards across 18 sets."),("Count distinction","Imported map records are pickup spots, not a count of unique cards.")]),
        (DECK,[("Set goal","Complete any three full sets, not three individual cards.")]),
        (LONG,[("Card-set requirement","Finish any 15 of 18 full sets; additional copies do not count twice.")]),
    ):
        update(public[key],facts,[OVERVIEW,COMPLETE])
    e=create("guias",GUIDE,"Collectible card roadmap",
             "Count distinct cards and full sets separately, with a checklist that preserves your existing local marks.","Progress guides")
    update(e,[("Game roster","480 unique cards across 18 sets."),("Trophies","Three complete sets for Don’t Touch My Deck; 15 complete sets for the card requirement of A Long Road."),
              ("Variant rule","Different colors count separately; two copies of the exact same version count once."),
              ("Sale rule","Selling a card does not erase it from your collection."),
              ("Hub coverage","Flamingos, Backyard Wrestling, Delights, Jack of Hearts, Nine1Nine, Vice City Manatees, The Legends of Ratface, Liberty City Swingers, Liberty City Penetrators and Liberty City Wrath have individual checklists. Confirm the other sets after checking the in-game menu.")],
           [OVERVIEW,COMPLETE,JACK_WALKTHROUGH,NINE_FIELD_GUIDE,MANATEES_FIELD_GUIDE,RATFACE_FIELD_GUIDE,SWINGERS_FIELD_GUIDE,PENETRATORS_FIELD_GUIDE,WRATH_FIELD_GUIDE],[DECK,LONG,"card-set-"+JACK_KEY,"card-set-"+NINE_KEY,"card-set-"+MANATEES_KEY,"card-set-"+RATFACE_KEY,"card-set-"+SWINGERS_KEY,"card-set-"+PENETRATORS_KEY,"card-set-"+WRATH_KEY])
    e["checked_at"]="2026-12-07"
    return entries
