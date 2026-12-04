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

if (process.env.REACT_APP_STATIC_CATALOGUE === 'true') {
 const build = path.resolve(__dirname, '../build');
 const entries = JSON.parse(fs.readFileSync(path.join(build, 'entries.json'), 'utf8'));
 const dossierPaths = entries.filter(row => row.category === 'personagens' || row.kind === 'vehicles').map(row => row.path);
 for (const route of ['/cheats', '/characters', '/vehicles', '/media', '/media/artwork', '/media/screenshots', '/media/videos', '/map', '/map/3d', ...dossierPaths]) {
  assert(/^\/(cheats|media(?:\/(?:artwork|screenshots|videos))?|map(?:\/3d)?|(?:characters|vehicles)(?:\/[a-z0-9-]+)?)$/.test(route), `Unexpected public guide route: ${route}`);
  const folder = path.join(build, route.slice(1));
  fs.mkdirSync(folder, { recursive: true });
  fs.copyFileSync(path.join(build, 'index.html'), path.join(folder, 'index.html'));
 }
}
