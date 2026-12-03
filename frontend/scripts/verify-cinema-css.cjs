const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const dir = path.join(__dirname, '../build/static/css');
const css = fs.readdirSync(dir).filter(name => name.endsWith('.css')).map(name => fs.readFileSync(path.join(dir, name), 'utf8')).join('\n');
const timelines = [...css.matchAll(/([^{}]+)\{([^{}]*animation-timeline:\s*--hub-scene[^{}]*)\}/g)];
assert(timelines.length > 0, 'Missing the compiled artwork scroll timeline');
for (const [, selector, body] of timelines) {
 assert(/\.hub-scene\s*>\s*\.hub-scene-image/.test(selector), 'Keep timeline declarations in the more specific direct-child rule');
 assert(!/(?:^|;)\s*animation\s*:/.test(body), 'Animation shorthand would reset the scroll timeline');
 assert(/animation-range\s*:/.test(body), 'Missing the artwork scroll range');
}
console.log('Production CSS preserves both artwork scroll timelines.');
