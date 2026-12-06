export const vaultProgressKey = entry => 'vault-progress:'+entry.slug;
export const vaultMarked = (entry,checks) => !!entry.robbery_vault&&(!!checks[entry.slug]||!!checks[vaultProgressKey(entry)]);
const venueMilestones = new Map([['Bank jobs','banks'],['Payday Loan jobs','payday'],['Smash ’n’ Grabs','smash']]);
export const robberyMilestone = group => venueMilestones.get(group);
export const standardIssueKey = entry => 'standard-issue:'+entry.slug;
export const vehicleScanKey = entry => 'vehicle-scan:'+entry.slug;
export const wildlifeStudyKey = entry => entry.fish_species || entry.study_tab==='Hunting' ? 'study:'+entry.slug : entry.slug;
export const meditationKey = (entry,slot) => `meditation:${entry.slug}:${slot.toLowerCase()}`;
export const fullCardSetMarked = (entry,checks) => !!checks[entry.slug] || (entry.card_members?.length===entry.card_set_total && entry.card_members.every(slug=>checks[slug]));
export const gangOperationsMarked = (entry,checks) => (entry.items||[]).filter((_,i)=>checks[`${entry.slug}:${i}`]).length;

const race = {'Unique races':'races','Gold challenges':'race-golds','Drone time trials':'drones'};
const mini = {'Basketball hoops':'hoops','Pool opponents':'pool','Mini golf':'mini-golf','Video games':'video-games'};

// Only exact checklist keys. Do not treat favouriting, collection marks or generic map pins as progress.
export function linkedCompletionCounts(entries, checks, spoilers) {
 const result = {};
 const playlists = new Map();
 const add=(id,n=1)=>{result[id]=(result[id]||0)+n;};
 for (const e of entries) {
  if(e.published===false||e.retired||(e.spoiler&&!spoilers))continue;
  if(vaultMarked(e,checks))add('vaults');
  const venue=e.robbery_set&&robberyMilestone(e.robbery_set);
  if(venue&&checks[e.slug])add(venue);
  if(e.category==='gangues'&&Number.isInteger(e.gang_standard_operations))add('gangs',gangOperationsMarked(e,checks));
  if(e.card_set_total&&fullCardSetMarked(e,checks))add('card-sets');
  if(e.meditation_slots?.length)add('meditation',e.meditation_slots.filter(slot=>checks[meditationKey(e,slot)]).length);
  if(e.weapon_progress_type==='standard'&&e.kind==='weapons'&&checks[standardIssueKey(e)])add('weapons');
  if(e.scan_status==='base'&&e.kind==='vehicles'&&checks[vehicleScanKey(e)])add('vehicles');
  if(e.study_tab&&e.category==='wildlife'&&checks[wildlifeStudyKey(e)])add('animals');
  if(e.playlist_scan){
   const info=playlists.get(e.playlist_scan)||{total:0,done:0};
   info.total++; if(checks[e.slug])info.done++;
   playlists.set(e.playlist_scan,info);
  }
  if(!checks[e.slug])continue;
  if(e.diving_kind==='Kenton sets')add('kenton');
  if(e.diving_kind==='Underwater discoveries')add('underwater');
  if(e.waink_set)add('waink');
  if(e.reading_set)add('reading');
  if(e.flamingo_slot)add('flamingos');
  if(e.discovered_style)add('styles');
  if(e.stunt_counted)add('stunts');
  if(e.source_dataset==='challenges'&&e.category==='challenges')add('challenges');
  if(e.category==='wildlife'&&/^bret-target-deck-(?:[1-9]|1[0-5])$/.test(e.slug))add('decks');
  if(Object.hasOwn(race,e.racing_kind))add(race[e.racing_kind]);
  if(Object.hasOwn(mini,e.minigame_kind))add(mini[e.minigame_kind]);
 }
 for(const [name,n] of [['The Sniper of La Perle',4],['The Vault Radio',1]]) {
  const info=playlists.get(name);
  if(info?.total===n&&info.done===n)add('playlists');
 }
 return result;
}
