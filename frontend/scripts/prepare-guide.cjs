const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const groups = require('../src/data/cheats.json');
const rows = groups.flatMap(group => group.records);
assert.equal(groups.length, 5);
assert.equal(rows.length, 61);
assert.equal(new Set(rows.map(row => row.id)).size, rows.length);
assert(rows.every(row => row.name && row.effect && row.requirement && /^[↑↓←→]{4,16}$/.test(row.code)));

if (process.env.REACT_APP_STATIC_CATALOGUE === 'true') {
 const build = path.resolve(__dirname, '../build');
 const entries = JSON.parse(fs.readFileSync(path.join(build, 'entries.json'), 'utf8'));
 const characterPaths = entries.filter(row => row.category === 'personagens').map(row => row.path);
 for (const route of ['/cheats', ...characterPaths]) {
  assert(/^\/(cheats|characters\/[a-z0-9-]+)$/.test(route), `Unexpected public guide route: ${route}`);
  const folder = path.join(build, route.slice(1));
  fs.mkdirSync(folder, { recursive: true });
  fs.copyFileSync(path.join(build, 'index.html'), path.join(folder, 'index.html'));
 }
}
