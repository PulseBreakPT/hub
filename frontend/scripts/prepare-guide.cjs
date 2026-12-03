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
 const guide = path.join(build, 'cheats');
 fs.mkdirSync(guide, { recursive: true });
 fs.copyFileSync(path.join(build, 'index.html'), path.join(guide, 'index.html'));
}
