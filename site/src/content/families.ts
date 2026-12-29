// R36 F1 (owner: "change a family once and it changes everywhere"): THE list of part families. The Shop tiles, the Home
// "What we offer" shelf, Find My Part, search, Customize and the request sheet all read this one list; nothing else names
// a family. Order, name, the catalogue categories behind it, its picture (public/assets/pose/<img>-*.webp), the Home button
// and its sub-parts (src/content/catalog PARTS ids) live here.
export type Family = {
  id: string; name: string; cats: string[]; img: string; shop: string; solo?: string /* the part on its own, for small tiles */;
  parts: string[]; soon?: 'req' | 'soon'; soonNote?: string; sub?: string;
};
export const FAMILIES: Family[] = [
  { id: 'display', solo: 'solo-scr', sub: 'display', name: 'Display', cats: ['SCR'], img: 'part-disp', shop: 'Shop displays', parts: ['p01', 'p02', 'p28', 'p27'] },
  { id: 'power', solo: 'solo-bat', sub: 'power', name: 'Power & charging', cats: ['BAT', 'FLX'], img: 'part-power', shop: 'Shop power parts', parts: ['p03', 'p07', 'p08', 'p09'] },
  { id: 'housing', solo: 'solo-bcv', sub: 'housing', name: 'Housing', cats: ['BCV', 'FRM'], img: 'part-hous', shop: 'Shop housings', parts: ['p04', 'p05', 'p06', 'p29', 'p26'] },
  { id: 'cameras', solo: 'solo-cam', sub: 'cameras', name: 'Cameras', cats: ['CAM'], img: 'part-cam', shop: 'Shop cameras', parts: ['p10', 'p11', 'p12', 'p13', 'p14'] },
  { id: 'audio', sub: 'audio', name: 'Audio & sensors', cats: [], img: 'part-aud', shop: 'Ask for a part', soon: 'req', parts: ['p15', 'p16', 'p17', 'p18', 'p21'] },
  { id: 'small', solo: 'solo-flx', sub: 'flex', name: 'Flex & small parts', cats: ['SML'], img: 'part-sml', shop: 'Shop small parts', parts: ['p19', 'p20', 'p22', 'p23', 'p24', 'p25'] },
  { id: 'acc', sub: 'accessories', name: 'Accessories', cats: [], img: 'part-acc', shop: 'Ask for a part', soon: 'req', parts: ['p30'], soonNote: 'Covers and more accessories are coming.' },
  { id: 'tools', name: 'Tools', cats: ['TLS'], img: 'part-tools', shop: 'Shop tools', soon: 'soon', parts: [] },
];
