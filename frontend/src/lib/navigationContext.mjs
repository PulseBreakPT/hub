// Resolve the nearest canonical page for catalogue entries and nested routes.
const destinations={
 Explore:['/explore','/map'], Garage:['/garage','/garage'], Story:['/story',null],
 Style:['/style','/style'], Progress:['/progress','/progress'], Guides:['/guides','/guides'],
 News:['/news',null], Media:['/media',null], You:['/workspace',null], About:['/about',null]
};
export function navigationContext(path,pages){
 if(path==='/')return {label:'Home',to:'/',tab:null};
 const page=pages.filter(p=>p.path!=='/'&&(path===p.path||path.startsWith(p.path+'/'))).sort((a,b)=>b.path.length-a.path.length)[0];
 const group=page?.group;
 const destination=destinations[group];
 return destination?{label:group,to:destination[0],tab:destination[1]}:{label:'Leonida',to:'/',tab:null};
}

// The header retains its group context; the player dock selects specific useful routes.
export function playerDockTab(path,pages){
 const under=root=>path===root||path.startsWith(root+'/');
 if(under('/vehicles')||under('/garage/free-cars')||under('/tier-lists/vehicles'))return '/vehicles';
 if(under('/weapons')||under('/tier-lists/weapons'))return '/weapons';
 if(under('/missions')||under('/side-missions')||under('/strangers-and-freaks')||under('/encounters'))return '/missions';
 const context=navigationContext(path,pages);
 if(context.label==='Progress')return '/progress';
 if(context.label==='Explore')return '/map';
 return null;
}

export function companionDockTab(path,pages){
 const under=root=>path===root||path.startsWith(root+'/');
 const context=navigationContext(path,pages);
 if(path==='/')return '/';
 if(under('/map')||under('/locations'))return '/map';
 if(context.label==='Progress'||under('/checklist'))return '/progress';
 if(context.label==='You'||under('/workspace'))return '/workspace';
 return '/explore';
}
