const B = "https://static.prod-images.emergentagent.com/jobs/58e4b375-57d5-440e-9b82-24d2c4214998/images/";

export const IMG = {
  hero: B + "e6b0be2ebb02a30c96af9310ad29011d72093b518d636ceb0ac6361abbba6826.jpeg",
  crew: B + "65eb9ca7eb6b7b89b6754671b89ef974cce1136fa56da9a13d73c1382935393d.jpeg",
  duo: B + "15c25cc4df5068f5a9466e60399c4f9ed333a149185c9e2170c38a49149aec50.jpeg",
  property: B + "a5b75a96f6e60342c75a55d2463085536014fe006a09398cac13d8ba8ede60f6.jpeg",
  guide: B + "4bb41c60222a3b1e271d1e322c8c5b304d6e89e61dd1fd5ab752056211175ed7.jpeg",
  car: B + "2267de4a9591291086ec6d3277ff76c3efcbc56782096e4447b36099c49fb8a2.jpeg",
  map: B + "38108fb5c0b2d01f72d98ab3c0faab5a74597bdbaa78b6282900a906a2e8e795.jpeg",
  boat: B + "fbddc62bee424add1496d3ff62b4f0ed72446d2993e7a4da76ccf9f7766b0703.jpeg",
  wild: B + "b43ff8c4791517ee8fe5508184f0149f646a1473dc5167058fa66886bb7afa20.jpeg",
  style: B + "48bf4a63e88e4f4f5ecc725c036533ca1b13594fde29d183516cfb7ce3219acd.jpeg",
};

export const img = (k) => {
  if (typeof k === 'string' && /^vehicle-card:[a-z0-9-]+$/.test(k)) return `${process.env.PUBLIC_URL || ''}/vehicle-cards/${k.slice(13)}.png`;
  if (typeof k === 'string' && k.startsWith('https://tiles.gtatown.com/creators/graphics/')) return k;
  return IMG[k] || IMG.hero;
};
