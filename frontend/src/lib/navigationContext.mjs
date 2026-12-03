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
