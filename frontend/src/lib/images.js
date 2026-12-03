import { OFFICIAL_STILLS } from '../data/officialStills.mjs';

const stillPath = name => `${process.env.PUBLIC_URL || ''}/gta-vi-stills/${name}`;
const defaultVariant = record => record.local.find(asset => asset.width>=640) || record.local.at(-1);
export const IMG = Object.fromEntries(Object.entries(OFFICIAL_STILLS).map(([key, record]) => [key, stillPath(defaultVariant(record).name)]));
export const still = key => OFFICIAL_STILLS[key] || OFFICIAL_STILLS.hero;
export const regionStill = region => ({
 'vice-city':'vice-city','leonida-keys':'map','port-gellhorn':'west-coast',
 grassrivers:'grassrivers',ambrosia:'ambrosia','mount-kalaga':'mount-kalaga'
})[region];
export const recordStill = record => ['mapa','districts'].includes(record.category)
 ? regionStill(record.region || record.slug) || record.image
 : record.kind==='weapons'?'weapons':record.image;

export const img = (key) => {
 if (typeof key === 'string' && /^vehicle-card:[a-z0-9-]+$/.test(key)) return `${process.env.PUBLIC_URL || ''}/vehicle-cards/${key.slice(13)}.png`;
 if (typeof key === 'string' && key.startsWith('https://tiles.gtatown.com/creators/graphics/')) return key;
 return IMG[key] || IMG.hero;
};

export function stillProps(key, sizes='(max-width: 700px) 100vw, 45vw') {
 const src=img(key);
 if (!src.includes('/gta-vi-stills/')) return {src};
 return {src,srcSet:still(key).local.map(({ name, width })=>`${stillPath(name)} ${width}w`).join(', '),sizes,decoding:'async'};
}
