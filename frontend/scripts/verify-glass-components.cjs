const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const dir = path.join(__dirname, '../build/static/css');
const css = fs.readdirSync(dir).filter(n=>n.endsWith('.css')).map(n=>fs.readFileSync(path.join(dir,n),'utf8')).join('\n');
for(const selector of ['glass-navbar','glass-sidebar','glass-floating-dock','glass-breadcrumb','glass-tabs','glass-pagination','glass-command','glass-mega-menu','glass-context-menu','glass-stepper','glass-button','glass-icon-button','glass-input','glass-search','glass-select','glass-combobox','glass-checkbox','glass-radio','glass-switch','glass-slider','glass-card','glass-hero','glass-feature-card','glass-stat-card','glass-profile-card','glass-media-card','glass-list','glass-data-table','glass-accordion','glass-badge','glass-dialog','glass-alert-dialog','glass-drawer','glass-sheet','glass-popover','glass-tooltip','glass-dropdown','glass-toast','glass-hover-card','glass-lightbox','glass-progress','glass-circular-progress','glass-skeleton','glass-spinner','glass-empty-state','glass-alert','glass-chart','glass-date-picker','glass-filter-chip','glass-timeline']){
 assert(css.includes('.'+selector),'Missing compiled component style: '+selector);
}
assert(css.includes('prefers-reduced-transparency'),'Missing transparency preference fallback');
console.log('All 50 Glass 3.0 component style hooks are present in compiled CSS.');
