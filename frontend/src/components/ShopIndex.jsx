import { Link } from 'react-router-dom';
import { ArrowUpRight, CarFront, Coffee, CreditCard, Scissors, Shirt, ShoppingBasket, Footprints, Store, Wine, Zap } from 'lucide-react';
import { PAGE_BY_PATH, selectEntries } from '../lib/site';
const SECTIONS=[
 ['/style/clothing-branches','Clothing stores','Clothing chains and individual branches',Shirt],
 ['/style/accessory-shops','Footwear and electronics','Shoes, headphones and accessories',Footprints],
 ['/style/appearance-shops','Salons and tattoo studios','Hair, beauty and body art',Scissors],
 ['/shops/convenience','Convenience stores','Supplies and local markets',ShoppingBasket],
 ['/shops/dining','Restaurants and cafés','Fast food, coffee and takeout',Coffee],
 ['/shops/street-food-and-drinks','Street food and drinks','Food carts, bars and liquor shops',Wine],
 ['/shops/vehicle-services','Vehicle services','Workshops, fuel and car washes',CarFront],
 ['/shops/ev-chargers','EV chargers','Electric charging locations',Zap],
 ['/shops/atms','ATMs and BuckMe','County listings and account help',CreditCard],
];
export default function ShopIndex({entries,spoilers}) {
 const groups=SECTIONS.filter(([path])=>PAGE_BY_PATH[path]).map(([path,label,summary,Icon])=>({path,label,summary,Icon,count:selectEntries(entries,PAGE_BY_PATH[path]).filter(e=>e.published&&!e.retired&&(spoilers||!e.spoiler)).length})).filter(x=>x.count>0);
 return <section className="article-intro-tools" aria-labelledby="shop-browse-title" data-testid="shop-group-index">
  <details className="article-switch">
   <summary><Store size={17}/><strong>Shops</strong><span>{groups.length} categories</span><small>Explore Leonida</small></summary>
   <ul><li><Link to="/map">Map</Link></li><li><Link to="/locations">Locations</Link></li><li><Link to="/properties">Properties</Link></li></ul>
  </details>
  <h2 id="shop-browse-title">Browse by shop type</h2>
  <ul className="shop-type-index">{groups.map(({path,label,summary,Icon,count})=><li key={path}><Link to={path}>
   <Icon size={20} aria-hidden="true"/><span><strong>{label}</strong><small>{summary}</small></span><b aria-label={`${count} catalogue records`}>{count}</b><ArrowUpRight size={14} aria-hidden="true"/>
  </Link></li>)}</ul>
 </section>;
}
