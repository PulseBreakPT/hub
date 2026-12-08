const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const groups = require('../src/data/cheats.json');
const rows = groups.flatMap(group => group.records);
assert.equal(groups.length, 5);
assert.equal(rows.length, 61);
assert.equal(new Set(rows.map(row => row.id)).size, rows.length);
assert(rows.every(row => row.name && row.effect && row.requirement && /^[↑↓←→]{4,16}$/.test(row.code)));
assert(rows.every(row=>row.source_fields?.slug===row.id&&row.source===row.source_fields.url));

async function prepare() {
 if (process.env.REACT_APP_STATIC_CATALOGUE !== 'true') return;
 const {ALIASES,CANONICAL_PAGES}=await import('../src/lib/site.js');
 const {REDIRECTS}=await import('../src/lib/routeProfiles.mjs');
 const build=process.env.BUILD_PATH?path.resolve(__dirname,'..',process.env.BUILD_PATH):path.resolve(__dirname,'../build');
 const entries=JSON.parse(fs.readFileSync(path.join(build,'entries.json'),'utf8'));
 const {directoryCounts}=await import('../src/lib/directoryMenu.mjs');
 const counts={public:directoryCounts(entries,false,groups),full:directoryCounts(entries,true,groups)};
 fs.writeFileSync(path.join(build,'menu-counts.json'),JSON.stringify(counts));
 const routes=new Set([...CANONICAL_PAGES.map(page=>page.path),...entries.map(row=>row.path),...Object.keys(ALIASES),...Object.keys(REDIRECTS)]);
 for(const route of routes){
  if(route==='/')continue;
  assert(/^\/(?:[a-z0-9][a-z0-9_-]*)(?:\/[a-z0-9][a-z0-9_-]*)*$/.test(route),`Unexpected public guide route: ${route}`);
  const folder=path.join(build,route.slice(1));
  assert(folder.startsWith(build+path.sep),`Invalid public guide route: ${route}`);
  fs.mkdirSync(folder,{recursive:true});
  fs.copyFileSync(path.join(build,'index.html'),path.join(folder,'index.html'));
 }
 console.log(`Prepared ${routes.size} public Pages routes (canonical and direct aliases).`);
}
prepare().catch(error=>{console.error(error);process.exitCode=1;});
