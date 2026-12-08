import { sidebarOrder } from './sidebarOrder.mjs';
import { REDIRECTS, routeProfile, uniqueRecords, documentedFree, sectionFor } from './routeProfiles.mjs';

// Every public destination has a concrete page type and navigation group.
const definitions = [];
const add = (path, title, description, group, type, image, extra = {}) => definitions.push({ path, title, description, group, type, image, ...extra });

add('/explore', 'Only in Leonida.', 'Six regions. A thousand reasons to take the long way home.', 'Explore', 'hub', 'map');
add('/garage', 'Built for the getaway.', 'Your vehicle shortlist, weapon research and personal builds. All in one place.', 'Garage', 'hub', 'car');
add('/story', 'Two lives. One story.', 'Meet the people of Leonida and keep track of your own journey. Spoilers stay hidden until you choose.', 'Story', 'hub', 'duo');
add('/world', 'The goodtime state.', 'People, places and the culture that makes Leonida.', 'Explore', 'hub', 'boat');
add('/style', 'Make it yours.', 'Outfit inspiration, a personal wardrobe and a little Vice City attitude.', 'Style', 'hub', 'style');
add('/quiz', 'How Well Do You Know Leonida?', 'Play a GTA VI quiz with answers backed by Rockstar sources.', 'Guides', 'quiz', 'west-coast');
add('/tools', 'Your next move.', 'Practical planning tools, built for your second screen.', 'Guides', 'hub', 'guide');
add('/workspace', 'Your corner of Leonida.', 'Private notes, saved discoveries and plans. Stored on this device, not in an account.', 'You', 'hub', 'property');

const catalogue = [
 ['/characters','Characters','Browse the people of Leonida: credited performances, mission appearances and verified portrait references.','Story','duo',['personagens']],
 ['/vehicles','Vehicles','Browse the research garage. Compare records and build your personal collection.','Garage','car',['veiculos-armas'],{kind:'vehicles'}],
 ['/vehicles/scans','Vehicle scan checklist','Mark documented base models for the 200-vehicle goal. Standouts are tracked separately.','Garage','car',['veiculos-armas'],{kind:'vehicles',vehicleScans:true}],
 ['/weapons','Weapons','Browse the fictional GTA VI catalogue and compare documented game entries.','Garage','weapons',['veiculos-armas'],{kind:'weapons'}],
 ['/weapons/standard-issue','Standard Issue checklist','Track all 66 game entries eligible for the goal of 50.','Garage','weapons',['veiculos-armas'],{kind:'weapons',weaponProgress:'standard'}],
 ['/weapons/verified-variants','Documented Variants','Browse 87 verified GTA VI Variant matches separately from the Standard Issue checklist.','Garage','weapons',['veiculos-armas'],{kind:'weapons',weaponProgress:'variant'}],
 ['/locations','Locations','A region-by-region guide to the state. Map positions are illustrative.','Explore','map',['mapa']],
 ['/locations/official-map','Official map place names','Find the grid cells for place names read directly from Rockstar’s printable Leonida map. These are label positions, not pins.','Explore','map',['mapa','districts','locations'],{posterIndex:true}],
 ['/locations/parks','Parks and sports grounds','Separate the official park labels from community pins for visitor centres, local parks and tennis courts.','Explore','wild',['mapa','locations'],{parksCatalogue:true}],
 ['/locations/hotels','Hotels & motels','Find named hotel references, unnamed buildings and nearby map pins in Leonida. A pin is not evidence that a room can be booked.','Explore','property',['locations'],{groups:['Hotels'],lodgingCatalogue:true}],
 ['/properties','Properties','Homes, businesses and garages to add to your research shortlist.','Explore','property',['propriedades','style-stores']],
 ['/shops','Shops','Explore business records. Prices and shop inventories remain unverified.','Explore','shops',['propriedades','style-stores'],{groups:['Style stores']}],
 ['/shops/atms','ATMs and BuckMe','Find existing GTA VI Story Mode ATM pins by county. See how the in-game account and location finder work.','Explore','shops',['collectibles'],{atmCatalogue:true}],
 ['/shops/convenience','Convenience stores','Find GTA VI convenience stores by county, with verified branch references and a practical supply guide.','Explore','shops',['locations'],{convenienceCatalogue:true}],
 ['/shops/vehicle-services','Vehicle services','Compare GTA VI workshops, repair and repaint branches, car washes and fuel stations by county.','Explore','car',['locations'],{vehicleServiceCatalogue:true}],
 ['/shops/ev-chargers','EV chargers','Find mapped GTA VI electric vehicle charging points by county and landmark, separately from fuel stations.','Explore','car',['locations'],{evChargingCatalogue:true}],
 ['/shops/street-food-and-drinks','Street food, bars & drinks','Find food carts, bars and liquor shop markers without confusing map references with the Story Mode discovery counters.','Explore','shops',['locations'],{foodDrinkCatalogue:true}],
 ['/shops/dining','Fast food, cafés & takeout','Find GTA VI restaurant branches, separate map discovery counters and see which cafés are extras.','Explore','shops',['locations'],{diningCatalogue:true}],
 ['/locations/transport','Trains & ferries','Find GTA VI rail stations, both ferry terminals and the separate community bus stop map.','Explore','map',['locations'],{transportCatalogue:true}],
 ['/locations/transport/bridges-tunnels','Bridges and tunnels','Find GTA VI road and rail crossings, tunnel references and footbridges separately from stunts.','Explore','map',['locations'],{crossingCatalogue:true}],
 ['/locations/transport/waterfront','Marinas, piers and boat ramps','Find waterfront landmarks, docks, boat ramps and ferry terminals in GTA VI.','Explore','map',['locations'],{waterfrontCatalogue:true}],
 ['/locations/transport/aviation','Airfields and helipads','Find GTA VI helipad, airfield and airport facility pins by county. Map markers are not confirmed aircraft spawns.','Explore','map',['locations'],{aviationCatalogue:true}],
 ['/locations/transport/parking-rentals','Parking and vehicle rentals','Find parking markers and named rentals in GTA VI; keep property garage ownership separate.','Explore','car',['locations'],{parkingRentalCatalogue:true}],
 ['/locations/transport/bus-stops','Bus stops','Browse community map markers by street or county. Routes and timetables are not confirmed.','Explore','map',['locations'],{busStopCatalogue:true}],
 ['/gangs','Gangs & organizations','Track research objectives and read about the people behind them.','Story','crew',['gangues']],
 ['/side-missions','Side missions','A spoiler-aware place to organize optional story threads.','Story','guide',['side-missions']],
 ['/strangers-and-freaks','Strangers & freaks','The people you did not plan to meet. Research examples, not a verified mission list.','Story','crew',['side-missions','strangers-and-freaks']],
 ['/encounters','Random encounters','Keep a record of the unexpected. Add your own observations in Notes.','Story','guide',['side-missions','strangers-and-freaks']],
 ['/activities','Activities','Find source-backed GTA VI minigames, races and leisure activities.','Explore','boat',['activities']],
 ['/activities/fitness','Gyms and fitness','Compare Vice City’s nine named gyms, reported membership fees and free outdoor training.','Explore','guide',['locations'],{fitnessCatalogue:true}],
 ['/activities/racing','Racing','Track race wins, Race Challenge gold medals and Top Fun Drone trials in separate lists.','Explore','car',['locations','activities'],{racingCatalogue:true}],
 ['/activities/minigames','Minigames','Track basketball hoops, pool opponents, mini golf and playable games.','Explore','guide',['locations','activities','collectibles'],{minigameCatalogue:true}],
 ['/robberies','Story Mode venues','Track fictional bank, Payday Loan and Smash ’n’ Grab objectives from GTA VI’s Progress screen.','Story','crew',['robberies','collectibles'],{robberyCatalogue:true}],
 ['/collectibles','Collectibles','Keep every little discovery in one place. Research targets are labelled, not official.','Progress','boat',['colecionaveis','collectibles']],
 ['/collectibles/cards','Collectible cards','Your personal card-collection research tracker.','Progress','style',['colecionaveis','collectibles'],{groups:['Cards']}],
 ['/collectibles/cards/sets','Card sets','Track full card sets, distinct variants and the 15-set completion goal.','Progress','style',['collectibles'],{cardSetsCatalogue:true}],
 ['/collectibles/stashes','Hidden stashes','Keep a personal investigation list without relying on unverified coordinates.','Progress','boat',['collectibles'],{groups:['Stashes']}],
 ['/collectibles/waink','WAiNK scans','Track eligible scans for You WAiNKer! and 100% completion.','Progress','boat',['collectibles'],{wainkCatalogue:true}],
 ['/collectibles/ahol','Ahol Street Art','Browse the Hub’s mapped Geographies of Trash. This collection does not count towards WAiNK.','Progress','boat',['collectibles'],{wainkOther:'Ahol'}],
 ['/collectibles/murals','1010 Murals','Find the five optional murals and their missable Snapmatic trigger.','Progress','boat',['collectibles'],{wainkOther:'1010'}],
 ['/collectibles/reading','Magazines, books & comics','Track unique reading titles and seven Little Libraries towards the 30-title goal.','Progress','boat',['collectibles'],{readingCatalogue:true}],
 ['/collectibles/meditation','Meditation','Track meditation separately for Jason and Lucia, and see how to recover a missed introduction.','Progress','grassrivers',['collectibles'],{meditationCatalogue:true}],
 ['/collectibles/diving','Diving & Kenton','Track distinct underwater discoveries, Kenton set clears and individual treasures.','Progress','boat',['collectibles'],{divingCatalogue:true}],
 ['/collectibles/discovered-styles','Discovered Styles','Track confirmed scans and watches for the 70-style goal.','Progress','style',['collectibles'],{styleDiscovery:true}],
 ['/collectibles/playlists','Unique Playlists','Scan five confirmed posters to unlock two music selections.','Progress','music',['collectibles'],{playlistDiscovery:true}],
 ['/collectibles/flamingos','Flamingo figurines','Track 125 documented Story Mode figurines across five counties.','Progress','grassrivers',['collectibles'],{flamingoCatalogue:true}],
 ['/collectibles/stunts','Stunts','Track stunt jumps, bridge passes, knife flights and BASE jumps. Equipment pickups are listed separately.','Progress','car',['collectibles'],{sourceCategory:'Stunts',stuntCatalogue:true}],
];
// Remaining catalogue destinations use the same filtering contract, not blank stubs.
const moreCatalogue = [
 ['/secrets','Secrets','Investigate carefully. Separate what you observe from what you hear.','Explore','boat',['secrets']],
 ['/easter-eggs','Easter eggs','References, curiosities and your own research notes.','Explore','hero',['easter-eggs','secrets']],
 ['/wildlife','Wildlife','Slow down. There is more to Leonida than the city.','Explore','wild',['wildlife','fauna']],
 ['/wildlife/study','Animal studies','Track distinct animals for the 100-study goal across the eight game tabs.','Explore','wild',['wildlife'],{studyCatalogue:true,studyGuide:'animal-study-roadmap'}],
 ['/wildlife/mammals','Mammals','Browse the 18 entries in the in-game Mammals tab.','Explore','wild',['wildlife'],{studyTab:'Mammals',studyGuide:'study-mammals'}],
 ['/wildlife/cats-and-dogs','Cats & dogs','Find the 34 separately tracked cat and dog breeds.','Explore','wild',['wildlife'],{studyTab:'Cats & Dogs',studyGuide:'study-cats-and-dogs'}],
 ['/wildlife/birds','Birds','Study the 60 bird entries across Leonida’s wetlands, coast and inland habitats.','Explore','grassrivers',['wildlife'],{groups:['Birds'],studyGuide:'birdwatching-sources'}],
 ['/wildlife/aquatic','Aquatic wildlife','Track the 18 Aquatic studies, separate from fish catches.','Explore','boat',['wildlife'],{groups:['Aquatic'],studyGuide:'study-aquatic-wildlife'}],
 ['/wildlife/reptiles-amphibians','Reptiles & amphibians','Find the six entries in this Progress tab, from wetland frogs to sea turtles.','Explore','grassrivers',['wildlife'],{groups:['Reptiles & Amphibians'],studyGuide:'study-reptiles-amphibians'}],
 ['/wildlife/fishing','Fishing','Record observations and build your own fishing journal.','Explore','boat',['wildlife','fauna'],{groups:['Fishing']}],
 ['/wildlife/hunting','Hunting','Study the 61 Hunting entries independently of Bret’s target decks.','Explore','wild',['wildlife'],{studyTab:'Hunting',studyGuide:'study-hunting-tab'}],
 ['/wildlife/legendary','Legendary wildlife','Browse the unique Snapmatic animal targets documented for Bret’s final decks.','Explore','wild',['wildlife'],{groups:['Legendary']}],
 ['/wildlife/target-decks','Wildlife target decks','Bret’s 15 in-game wildlife requests and their required animals.','Explore','wild',['wildlife'],{groups:['Target decks']}],
 ['/style/outfits','Outfit ideas','Original concepts for your look book, clearly separated from verified game items.','Style','style',['vestuario','style'],{groups:['Clothing']}],
 ['/style/clothes','Clothing','Browse research clothing records and save your favorites.','Style','style',['vestuario','style'],{groups:['Clothing']}],
 ['/style/tattoos','Tattoos','A personal tattoo mood board. Availability in the game is not verified.','Style','tattoos',['style'],{groups:['Tattoos']}],
 ['/style/hairstyles','Hairstyles','Hair inspiration for your personal character look book.','Style','style',['style'],{groups:['Hairstyles']}],
 ['/style/hair-and-beauty','Hair & beauty','Hair, tattoos and appearance research in one place.','Style','style',['style','vestuario'],{groups:['Hairstyles','Tattoos','Appearance']}],
 ['/style/appearance-shops','Salons and tattoo studios','Find haircuts, beauty services and tattoo studios by county, including two Ultimate Edition venues.','Style','style',['locations'],{appearanceCatalogue:true}],
 ['/style/accessory-shops','Footwear and electronics','Find Story Mode shoe retailers, phone accessories and headphones across Leonida.','Style','shops',['locations'],{accessoryCatalogue:true}],
 ['/style/clothing-branches','Clothing store map','Find named clothing branches by type and area. Keep exact map pins separate from listings without a matched pin.','Style','shops',['locations'],{clothingCatalogue:true}],
 ['/style/stores','Clothing stores','Browse clothing chains by shop type and open their verified branch references.','Style','shops',['style-stores','brands'],{styleStoreCatalogue:true}],
 ['/style/brands','Style brands','Fashion research and music-culture references. No invented price lists.','Style','style',['brands'],{groups:['Fashion']}],
 ['/radio','Radio & music','Explore the stations, unlockable playlists, talk shows, podcasts and soundtrack.','Story','music',['radio']],
 ['/brands','Brands','Manufacturers, music businesses and the names around Leonida.','Story','property',['brands']],
 ['/cast','Cast & characters','Character profiles. Voice-actor credits are omitted where not independently verified.','Story','duo',['personagens']],
 ['/challenges','Challenges','Personal companion objectives, not claimed in-game achievement requirements.','Progress','car',['challenges']],
 ['/trophies','Trophies & achievements','Your personal tracker. The inherited trophy list is a labelled research example.','Progress','hero',['trofeus'],{layout:'checklist'}],
 ['/guides','Field guides.','Clear instructions for using your companion and organizing your next session.','Guides','guide',['guias'],{excludeGroups:['Cheats'],layout:'editorial'}],
 ['/news','The Leonida dispatch.','Source-linked references and editorial notes. This is not a live news feed.','News','hero',['noticias'],{layout:'editorial'}],
 ['/patches','Patches & updates','A source watch for official updates. No unverified version numbers or patch notes.','News','guide',['patches'],{layout:'editorial'}],
 ['/fixes','Official GTA VI fixes','Browse Rockstar’s PS5 and Xbox Series X|S release notes by date and game system.','News','guide',['fixes'],{layout:'editorial'}],
 ['/reviews','Reviews','Your own review notebook, without invented scores or aggregates.','News','duo',['reviews'],{layout:'editorial'}],
 ['/sales','Sales & records','Follow reliable source material. Unverified sales figures are not published here.','News','property',['sales'],{layout:'editorial'}],
 ['/news/community','Community dispatch','Editorial companion activities and player research ideas.','News','guide',['activities','reviews'],{layout:'editorial'}],
 ['/news/industry','Industry watch','Release references and financial-source research.','News','property',['sales','noticias'],{layout:'editorial'}],
 ['/news/guides','Guide updates','Companion guides and useful tool walkthroughs.','News','guide',['guias'],{excludeGroups:['Cheats'],layout:'editorial'}],
 ['/news/rumours','Rumour scoreboard','Research entries stay unverified until evidence supports them.','News','crew',['noticias'],{status:'example',layout:'editorial'}],
 ['/garage/free-cars','Free-car research','No verified free-spawn coordinates are available. Save vehicles and add your own discovery notes.','Garage','car',['veiculos-armas'],{kind:'vehicles'}],
 ['/garage/collections','Vehicle collections','Build your personal collection by class. Saved here, not connected to your game.','Garage','car',['veiculos-armas'],{kind:'vehicles',layout:'checklist'}],
];
[...catalogue,...moreCatalogue].forEach(([path,title,description,group,image,categories,extra]) => add(path,title,description,group,'catalogue',image,{categories,...extra}));

add('/cheats','GTA VI Cheats','Story Mode codes, unlock requirements and effects for PS5 and Xbox Series X|S.','Guides','cheats','guide');
add('/missions','The story so far.','Chapter outlines, mission records and your own progress. Research entries contain unverified story information.','Story','chapters','crew',{categories:['missoes']});
add('/walkthrough','One chapter at a time.','A spoiler-aware chapter notebook. Detailed game objectives are not invented where evidence is missing.','Story','chapters','duo',{categories:['missoes']});
for(let n=1;n<=5;n++) {
 add(`/walkthrough/chapter-${n}`,`Chapter ${n}`, 'A chapter research notebook. Reveal the outline only when you are ready.', 'Story','chapter','crew',{chapter:n});
 add(`/missions/chapter-${n}`,`Chapter ${n}`, 'A chapter research notebook with locally saved progress.', 'Story','chapter','crew',{chapter:n});
}
add('/map','Leonida, unfolded.','Browse an approximate region grid and place your own pins. The official screenshot is a backdrop, not a map.','Explore','map','map');
add('/map/3d','A different perspective.','Tilt and rotate the atlas grid. This is a perspective view, not reconstructed game terrain.','Explore','map','map',{perspective:true});
add('/progress','Every discovery counts.','Your personal completion dashboard. Not the official in-game percentage.','Progress','progress','hero');
add('/progress/100-percent','GTA VI 100% checklist','Follow the 35 Story Mode milestones, with dedicated checklist links and local progress.','Progress','game-completion','hero');
add('/checklist','The master checklist.','Filter your objectives, check them off and pick up where you left off.','Progress','checklist','hero');
add('/favorites','Worth coming back to.','Your saved dossiers, grouped by category and stored in this browser.','You','favorites','duo');
add('/notes','Field notes.','Your ideas, your observations, your next move. Private on this device.','You','notes','guide');
add('/pins','Places to remember.','Named waypoints on the illustrated atlas. Coordinates are percentages of the atlas grid, not GPS.','You','pins','map');
add('/search','Find your next story.','Search every page and record in the companion.','You','search','guide');
add('/sitemap','All roads lead somewhere.','The complete page directory. Every section, in one place.','You','sitemap','map');
add('/garage/compare','Side by side.','Compare up to four vehicles or two weapons. Missing specifications remain unknown, never zero.','Garage','compare','car');
add('/garage/builds','Your garage builds.','Save personal build concepts. No public submissions or in-game modifications.','Garage','builds','garage');
add('/weapons/loadout','Pack for the plan.','Choose up to four research items for a personal loadout. This does not enforce game inventory rules.','Garage','loadout','crew');
add('/style/wardrobe','Your wardrobe.','Tick the looks you want to collect. This is a personal list, not your game inventory.','Style','wardrobe','style');
add('/style/create','Your next look.','Save an outfit idea with a character, title and pieces. Private on this device.','Style','outfits','style');
add('/style/challenges','Style challenges','Try an original weekly styling prompt and save your interpretation locally.','Style','style-challenge','style');
add('/style/creators','Your look book','Your saved outfit concepts. There is no public creator ranking or fabricated popularity.','Style','outfits','style');
add('/tier-lists','Your rules. Your rankings.','Make a personal S-to-D tier list. Rankings are opinions, not verified performance statistics.','Guides','tiers','car');
for(const topic of ['vehicles','weapons','characters']) add(`/tier-lists/${topic}`,`${topic[0].toUpperCase()+topic.slice(1)} tier list`,'Source-backed performance tiers where available, plus personal rankings saved on this device.','Guides','tiers','car',{topic});
for(const topic of ['sports','off-road','motorcycle','boat']) add(`/vehicles/best/${topic}`,`Best ${topic.replace('-',' ')}: your picks`,'Rank the available research records for this class. No unsupported performance claims.','Garage','tiers','car',{topic:'vehicles',classFilter:topic});
for(const topic of ['pistol','revolver','melee','firearm']) add(`/weapons/best/${topic}`,`Best ${topic}: your picks`,'Rank your preferred research entries, not invented damage or accuracy numbers.','Garage','tiers','crew',{topic:'weapons',classFilter:topic});
add('/garage/best-car-for','The right car for you.','Choose a use case, review the matching research classes and build a shortlist.','Garage','car-finder','car');
add('/money','Make a plan.','Plan savings and the cost of a vehicle swap with your own in-game amounts.','Guides','money','property');
add('/answers','Good questions. Clear answers.','What this companion does, what it knows and what it does not.','Guides','answers','guide',{categories:['answers']});
add('/editions','Know what you are buying.','A purchase-research checklist. Edition names, regional prices and bonuses require an official store check.','Guides','editions','duo');
add('/online','Online, without the guesswork.','Official-service links and a clear separation between confirmed information and speculation.','News','status','hero',{statusKind:'online'});
add('/pc','PC release watch.','Check official platform announcements. We do not invent a release date or system requirements.','News','status','car',{statusKind:'pc'});
add('/status','Service status.','This companion does not monitor Rockstar servers. Open the official status page for live information.','News','status','guide',{statusKind:'status'});
add('/media','A state of mind.','A curated selection of official GTA VI screenshots and links to Rockstar’s media.','Explore','media','hero');
for(const section of ['artwork','screenshots','videos']) add(`/media/${section}`,section==='artwork'?'Featured images':`Official ${section} references`,'See official GTA VI imagery, with links to the source for downloads and video.','Explore','media','hero',{mediaTab:section});
add('/creators','Made to share carefully.','A creator reference desk: attribution, spoiler etiquette and original companion media.','Guides','info','style');
add('/creators/guide','A responsible creator guide','Plan your material, attribute sources and keep spoilers out of thumbnails.','Guides','info','guide');
add('/developers/api','Public data reference','Read-only catalogue endpoints used by this companion. Personal progress never goes to this API.','Guides','info','guide');
const info = [
 ['about','About Leonida Companion','An independent fan project for an international community.'],
 ['contact','Get in touch','Prepare a contact draft. No message is sent and no contact address is invented.'],
 ['editorial-policy','Our editorial policy','Clear labels, responsible sourcing and no invented verification.'],
 ['methodology','How we organize information','Source-linked records, original editorial guidance and clearly labelled research examples.'],
 ['corrections','Corrections','Prepare a correction report with the page, issue and supporting source.'],
 ['credits','Credits & attribution','GTA VI screenshot credits, reference sites and the people behind the game.'],
 ['press','Press & project information','A concise, downloadable description of this independent project.'],
 ['privacy','Privacy & local data','Understand what stays in your browser and what is requested from the catalogue.'],
 ['terms','Terms & disclaimer','An unofficial reference tool, not a game service or a Rockstar product.'],
];
info.forEach(([slug,title,description])=>add('/'+slug,title,description,'About',['contact','corrections'].includes(slug)?'contact':'info','guide'));
export const PAGES = definitions;
const sourceCopy = {
 '/vehicles':'Source-linked vehicles, documented classes and attributed ratings. Build your personal shortlist.',
 '/weapons':'Weapon records and ratings attributed to the checked community database.',
 '/side-missions':'Side-story records attributed to GTA Town. Spoilers stay hidden until you choose.',
 '/strangers-and-freaks':'Meet the people behind optional stories, with source links and spoiler protection.',
 '/collectibles':'Collectible reference desks and personal tracking. Missing counts are not invented.',
 '/trophies':'Source-attributed trophy requirements and a private completion checklist.',
 '/missions':'Five source-listed chapters. Track your own progress without spoiling the next turn.',
 '/style/outfits':'Documented clothing pieces and your own outfit ideas, kept clearly separate.',
 '/style/clothes':'Source-listed clothing and reported price ranges. Save pieces to your personal wardrobe.',
 '/style/tattoos':'What the checked style directory establishes about tattoos, and what is not documented.',
 '/style/hairstyles':'Hair and appearance references, with missing item-level details clearly stated.',
 '/style/brands':'Fashion brands listed by the source directory, without invented inventories.',
 '/style/challenges':'Try an original styling prompt and save your interpretation locally.',
 '/radio':'Find radio stations, music credits and official listening links.',
 '/editions':'Standard and Ultimate editions on the US PlayStation page, with dated prices and purchase checks.',
 '/methodology':'Official sources, attributed community reports and original companion guidance.',
 '/activities':'Activities in the source directory, separated from invented objectives or rewards.',
 '/wildlife/target-decks':'Follow Bret’s 15 requests in order, from first unlock to the unique Snapmatic targets.',
 '/cast':'Browse the cast and see the voice performances attributed in Rockstar’s official credits.',
 '/news/rumours':'Separate evidence from speculation. No unsupported rumour is published as a game fact.',
 '/garage/free-cars':'Review documented vehicles and record your own findings. No unsourced free-spawn claims.',
};
for(const p of definitions) if(sourceCopy[p.path]) p.description=sourceCopy[p.path];
const rumours=definitions.find(p=>p.path==='/news/rumours');delete rumours.status;rumours.categories=['noticias'];
add('/locations/vice-dale','Vice-Dale districts','Community-source district records around Vice City. Boundaries are not reconstructed on the illustrated atlas.','Explore','catalogue','map',{categories:['districts'],regionFilter:'vice-city'});
add('/locations/mariana','Mariana locations','Community-source locations around the Keys and southern wetlands.','Explore','catalogue','boat',{categories:['districts'],regionFilter:'leonida-keys'});
add('/weapons/best/sniper','Sniper rifles: your picks','Rank source-listed sniper records. Your personal order is not an official performance ranking.','Garage','tiers','crew',{topic:'weapons',classFilter:'sniper'});
// Distinct subjects only: preserve legacy record paths and saved IDs.
const override=(path,patch)=>Object.assign(definitions.find(p=>p.path===path),patch);
override('/locations',{categories:['mapa','locations','districts'],description:'Browse source-linked locations, counties and map points.'});
override('/locations/vice-dale',{categories:['locations','districts'],regionFilter:undefined,countyFilter:'Vice-Dale County'});
override('/locations/mariana',{categories:['locations','districts'],regionFilter:undefined,countyFilter:'Mariana County'});
override('/collectibles',{categories:['colecionaveis','collectibles'],description:'Browse source-listed discoveries, pickups, stunts and map markers.'});
override('/trophies',{description:'Source-listed trophies, gamerscore, hidden and missable flags.'});
override('/challenges',{description:'Source-listed challenges, requirements, targets and completion tracking.'});
add('/missions/all','All missions','Every source-listed story mission, story task and side mission.','Story','catalogue','crew',{categories:['story-missions','side-missions'],layout:'checklist'});
override('/properties',{categories:['propriedades'],excludeGroups:['Style stores']});
override('/shops',{categories:['propriedades','style-stores','locations'],groups:['Style stores','Shops']});
override('/strangers-and-freaks',{categories:['strangers-and-freaks']});
override('/encounters',{categories:['encounters']});
override('/secrets',{categories:['secrets','collectibles'],sourceCategory:'Secrets',excludeGroups:['Easter eggs','Easter egg']});
override('/easter-eggs',{categories:['easter-eggs','secrets','collectibles'],recordFilter:'easter-eggs'});
override('/style/outfits',{categories:['outfits']});
override('/news/guides',{categories:['guide-updates']});
override('/news/community',{categories:['community-news']});
override('/news/industry',{categories:['industry-news']});
override('/news/rumours',{categories:['rumours']});
override('/style/hair-and-beauty',{type:'hub'});
override('/garage/free-cars',{freeOnly:true,layout:'list'});
override('/cast',{type:'cast',layout:'list'});
override('/tier-lists',{type:'hub'});
override('/workspace',{type:'dashboard'});
for(const p of definitions) { p.group=sectionFor(p); p.presentation=routeProfile(p); }
export const PAGE_BY_PATH = Object.fromEntries(PAGES.map(p=>[p.path,p]));
export const CANONICAL_PAGES=PAGES.filter(p=>!REDIRECTS[p.path]);
export const GROUPS = ['Explore','Garage','Story','Style','Progress','Guides','News','Media','You','About'];
const alphabetical = new Intl.Collator('en', { sensitivity: 'base', numeric: true });
export const byLabel = (a,b) => alphabetical.compare(a.label,b.label) || alphabetical.compare(a.to || '',b.to || '');
export const pageLabel = ({ path }) => {
 const label = path.split('/').pop().replace(/-/g, ' ');
 if (['/explore','/garage','/story','/style'].includes(path)) return label + ' hub';
 if(path==='/missions/all')return 'all missions';
 if (path.startsWith('/missions/chapter-')) return 'missions ' + label;
 if (path.startsWith('/walkthrough/chapter-')) return 'walkthrough ' + label;
 if (path.startsWith('/vehicles/best/')) return 'best ' + label + ' vehicles';
 if (path.startsWith('/weapons/best/')) return 'best ' + label + ' weapons';
 if (path.startsWith('/tier-lists/')) return label + ' tier list';
 if (path === '/quiz') return 'Quiz';
 if (path === '/map/3d') return '3D map';
 return label;
};
// Keep presentation priority separate from the shared catalogue groups and routes.
export const SIDEBAR_GROUPS = Object.keys(sidebarOrder).filter(g=>g!=='About');
export const groupLinks = group => {
 const order = new Map((sidebarOrder[group] || []).map((path, index) => [path, index]));
 return CANONICAL_PAGES.filter(p => p.group === group && p.path !== '/sitemap' && order.has(p.path))
  .map(p => ({ to: p.path, label: pageLabel(p) }))
  .sort((a,b) => (order.get(a.to) ?? Number.MAX_SAFE_INTEGER) - (order.get(b.to) ?? Number.MAX_SAFE_INTEGER) || byLabel(a,b));
};
export const SIDEBAR_NAV = [
 { to: '/', label: 'Home' },
 ...SIDEBAR_GROUPS.map(label => ({ label, children: groupLinks(label) })),
 { to: '/sitemap', label: 'All pages' },
];
export const ALIASES = {
 '/mapa':'/map','/3d':'/map/3d','/personagens':'/characters','/veiculos-armas':'/garage','/missoes':'/missions','/propriedades':'/properties','/vestuario':'/style','/gangues':'/gangs','/fauna':'/wildlife','/colecionaveis':'/collectibles','/trofeus':'/trophies','/guias':'/guides','/noticias':'/news','/progresso':'/progress','/favoritos':'/favorites','/pesquisa':'/search',
 '/track':'/checklist','/track/missions':'/missions','/track/side-missions':'/side-missions','/track/random-encounters':'/encounters','/track/trophies':'/trophies','/track/challenges':'/challenges','/garage/vehicles':'/vehicles','/garage/weapons':'/weapons','/garage/weapons/loadout':'/weapons/loadout','/garage/tier-lists':'/tier-lists/vehicles','/garage/best-cars':'/tier-lists/vehicles','/garage/fastest-cars':'/tier-lists/vehicles','/garage/best-weapons':'/tier-lists/weapons','/style/looks':'/style/outfits','/workspace/favorites':'/favorites','/workspace/pins':'/pins','/workspace/notes':'/notes',
 '/world/characters':'/characters','/world/wildlife':'/wildlife','/world/radio':'/radio','/world/brands':'/brands','/world/properties':'/properties',
};
export function canonicalPath(path) {
 if (/^\/(?:cheats\/|(?:archive|guias|guides)\/cheats(?:\/|$)|(?:archive|guias|guides)\/cheat-)/.test(path)) return '/cheats';
 if(REDIRECTS[path]) return REDIRECTS[path];
 if(ALIASES[path]) return REDIRECTS[ALIASES[path]] || ALIASES[path];
 const prefix=Object.keys(ALIASES).sort((a,b)=>b.length-a.length).find(k=>path.startsWith(k+'/'));
 return prefix ? ALIASES[prefix]+path.slice(prefix.length) : path;
}
export const pathId = path => path.replace(/^\//,'').replace(/\//g,'-') || 'home';
export { vehicleScanKey, wildlifeStudyKey } from './completionProgress.mjs';
export function selectEntries(entries, page) {
 return uniqueRecords(entries).filter(e=>(!page.posterIndex||e.poster_grid)&&(!page.parksCatalogue||e.parks_kind)&&(!page.atmCatalogue||e.atm_marker)&&(!page.clothingCatalogue||e.clothing_branch)&&(!page.fitnessCatalogue||e.fitness_venue)&&(!page.accessoryCatalogue||e.accessory_shop)&&(!page.foodDrinkCatalogue||e.food_drink_kind)&&(!page.appearanceCatalogue||e.appearance_venue)&&(!page.crossingCatalogue||e.crossing_kind)&&(!page.waterfrontCatalogue||e.waterfront_kind)&&(!page.aviationCatalogue||e.aviation_kind)&&(!page.parkingRentalCatalogue||e.parking_rental_kind)&&(!page.evChargingCatalogue||e.ev_charger)&&(!page.styleStoreCatalogue||e.category==='style-stores'||e.category==='brands'&&e.facts?.some(([key])=>key==='Named Hub map pins'))&&(!page.vehicleServiceCatalogue||e.vehicle_service_kind)&&(!page.transportCatalogue||e.transport_kind)&&(!page.busStopCatalogue||e.source_category==='Transport'&&e.title.startsWith('Bus stop · '))&&(!page.diningCatalogue||e.dining_kind)&&(!page.convenienceCatalogue||e.convenience_store)&&(!page.robberyCatalogue||e.robbery_set||e.category==='robberies')&&(!page.weaponProgress||e.weapon_progress_type===page.weaponProgress)&&(!page.flamingoCatalogue||e.flamingo_slot)&&(!page.styleDiscovery||e.discovered_style)&&(!page.playlistDiscovery||e.playlist_scan)&&(!page.vehicleScans||e.scan_status==='base')&&(!page.studyCatalogue||e.study_tab)&&(!page.studyTab||e.study_tab===page.studyTab)&&(!page.cardSetsCatalogue||e.card_set_total)&&(!page.divingCatalogue||e.diving_kind)&&(!page.readingCatalogue||e.reading_set)&&(!page.meditationCatalogue||e.meditation_slots?.length)&&(!page.wainkCatalogue||e.waink_set)&&(!page.wainkOther||e.waink_other===page.wainkOther)&&(!page.minigameCatalogue||e.minigame_kind)&&(!page.racingCatalogue||e.racing_kind)&&(!page.freeOnly||documentedFree(e))&&(!page.recordFilter||page.recordFilter==='easter-eggs'&&(e.category==='easter-eggs'||e.sub_group==='Easter eggs'||e.source_type==='Easter egg'))&&(!page.categories||page.categories.includes(e.category))&&(!page.regionFilter||e.region===page.regionFilter)&&(!page.countyFilter||e.source_county===page.countyFilter||e.category==='districts'&&(page.countyFilter==='Vice-Dale County'?e.region==='vice-city':e.region==='leonida-keys'))&&(!page.sourceCategory||e.source_category===page.sourceCategory||e.category==='secrets')&&(!page.kind||e.kind===page.kind)&&(!page.groups||page.groups.includes(e.sub_group))&&(!page.excludeGroups||!page.excludeGroups.includes(e.sub_group))&&(!page.slugs||page.slugs.includes(e.slug))&&(!page.status||e.verified===page.status));
}
export const LABELS = Object.fromEntries([
 ['personagens','Characters'],['veiculos-armas','Garage'],['missoes','Chapters'],['story-missions','Missions'],['propriedades','Properties'],['vestuario','Style'],['gangues','Gangs'],['fauna','Wildlife'],['colecionaveis','Collectibles'],['trofeus','Trophies'],['guias','Guides'],['noticias','News'],['mapa','Locations'],['locations','Locations'],['districts','Districts'],['collectibles','Collectibles'],['style-stores','Style stores'],
 ...['wildlife','style','radio','brands','activities','challenges','patches','fixes','reviews','sales','secrets','easter-eggs','side-missions','strangers-and-freaks','answers','robberies'].map(s=>[s,s.replace(/-/g,' ').replace(/\b\w/g,l=>l.toUpperCase())])
]);
