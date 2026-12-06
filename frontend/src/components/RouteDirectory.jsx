import { ArrowUpRight, MapPin, Shirt, Store, Scissors, Wrench, Zap, Coffee, CupSoda, ShoppingBasket, Layers, Gamepad2, Flag, Dumbbell, PawPrint } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMemo } from 'react';
import { PAGE_BY_PATH, selectEntries } from '../lib/site';
import { COLLECTION_FAMILIES } from '../lib/catalogueSurfaces.mjs';
import './routeDirectory.css';

const SHOPS=[
 ['/style/clothing-branches',Shirt,'Clothing branches','Find a specific shop by neighbourhood.'],
 ['/style/accessory-shops',ShoppingBasket,'Footwear & electronics','Browse shoe shops, headphones and accessories.'],
 ['/style/appearance-shops',Scissors,'Salons & tattoo studios','Find hair, beauty and body art services.'],
 ['/shops/atms',MapPin,'ATMs & BuckMe','Find bank machines and in-game account guidance.'],
 ['/shops/convenience',Store,'Convenience stores','Find supplies and named branches.'],
 ['/shops/dining',Coffee,'Cafés & takeout','Find cafés, fast food and restaurant branches.'],
 ['/shops/street-food-and-drinks',CupSoda,'Street food & drinks','Find food stands, bars and liquor shop markers.'],
 ['/shops/vehicle-services',Wrench,'Vehicle services','Compare workshops, washes, fuel and repairs.'],
 ['/shops/ev-chargers',Zap,'EV chargers','Find mapped charging points by county.'],
 ['/style/stores',Shirt,'Brands & clothing chains','Browse retailer guides rather than individual branches.'],
];
const DIRECTORIES={
 '/shops':{title:'Find a shop by service', unit:'records', items:SHOPS, map:true},
 '/collectibles':{title:'Browse collection families',unit:'records',items:COLLECTION_FAMILIES.map(path=>[path,Layers])},
 '/activities':{title:'Find an activity',unit:'records',items:[
  ['/activities/racing',Flag,'Racing & drone trials','Find circuits, challenges and drone venues.'],
  ['/activities/minigames',Gamepad2,'Minigames','Browse sports, pool and playable games.'],
  ['/activities/fitness',Dumbbell,'Gyms & fitness','Compare memberships and the free outdoor gym.'],
 ]},
 '/wildlife':{title:'Explore wildlife by subject',unit:'records',items:['/wildlife/study','/wildlife/mammals','/wildlife/birds','/wildlife/aquatic','/wildlife/reptiles-amphibians','/wildlife/cats-and-dogs','/wildlife/fishing','/wildlife/hunting','/wildlife/target-decks'].map(path=>[path,PawPrint])},
};

export function RouteDirectory({path, entries, spoilers}) {
 const model=DIRECTORIES[path];
 const links=useMemo(()=>!model?[]:model.items.flatMap(([target,Icon,label,description])=>{
  const page=PAGE_BY_PATH[target]; if(!page)return [];
  const count=selectEntries(entries,page).filter(e=>spoilers||!e.spoiler).length;
  return [{target,Icon,label:label||page.title,description,count,unit:model.map&&target!=='/style/stores'?'map pins':model.unit}];
 }),[model,entries,spoilers]);
 if(!links.length)return null;
 return <nav className="route-directory" aria-label={model.title} data-testid="route-directory">
  <div className="route-directory-heading"><h2>{model.title}</h2>{model.map&&<Link to="/map" className="route-directory-map"><MapPin size={16} aria-hidden="true"/> Open Leonida map <ArrowUpRight size={14} aria-hidden="true"/></Link>}</div>
  <ul className={model.map?'route-directory-links with-notes':'route-directory-links'}>
   {links.map(({target,Icon,label,description,count,unit})=><li key={target}>
    <Link to={target}><Icon size={17} aria-hidden="true"/><span className="route-directory-label"><strong>{label}</strong>{description&&<small>{description}</small>}</span><span className="route-directory-count">{count.toLocaleString('en-US')}<small>{unit}</small></span><ArrowUpRight className="route-directory-arrow" size={14} aria-hidden="true"/></Link>
   </li>)}
  </ul>
 </nav>;
}
