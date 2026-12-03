import {CANONICAL_PAGES} from '../src/lib/site.js';
console.log(JSON.stringify([{path:'/',type:'home'},...CANONICAL_PAGES.filter(p=>p.path!=='/').map(p=>({path:p.path,type:p.type}))]));
