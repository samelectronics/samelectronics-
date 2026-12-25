// The owner's part families and every named sub-part under them (Complete Comments pp.47-49), shared by Find My Part,
// the Shop tiles, search, Customize and the request sheet. Which sub-parts are in stock comes from the live catalogue;
// the others are "On request" and have a request flow instead of an empty list.
import { PARTS } from '@/content/catalog';
import { products, norm } from '@/lib/catalog';

export type SubFamily = { id: string; name: string; parts: string[]; soon?: string };
export const SUB_FAMILIES: SubFamily[] = [
  { id: 'display', name: 'Display', parts: ['p01', 'p02', 'p28', 'p27'] },
  { id: 'power', name: 'Power & charging', parts: ['p03', 'p07', 'p08', 'p09'] },
  { id: 'housing', name: 'Housing', parts: ['p04', 'p05', 'p06', 'p29', 'p26'] },
  { id: 'cameras', name: 'Cameras', parts: ['p10', 'p11', 'p12', 'p13', 'p14'] },
  { id: 'audio', name: 'Audio & sensors', parts: ['p15', 'p16', 'p17', 'p18', 'p21'] },
  { id: 'flex', name: 'Flex & small parts', parts: ['p19', 'p20', 'p22', 'p23', 'p24', 'p25'] },
  { id: 'accessories', name: 'Accessories', parts: ['p30'], soon: 'Covers and more accessories are coming.' },
];
export const partName = (id: string) => PARTS.find((x) => x.id === id)?.name || id;
export const familyOfPart = (id: string) => SUB_FAMILIES.find((f) => f.parts.includes(id));
/** parts in stock per sub-part id (counts the listed products) */
export function partStock(): Record<string, number> {
  const o: Record<string, number> = {};
  products().forEach((p) => { if (p.stock_qty > 0) o[p.part] = (o[p.part] || 0) + 1; });
  return o;
}
/** sub-parts whose name matches what was typed (every typed word appears in the name) */
export function matchSubParts(q: string) {
  const t = norm(q).split(' ').filter((w) => w.length > 1);
  if (!t.length) return [];
  const st = partStock();
  return SUB_FAMILIES.flatMap((f) => f.parts.map((id) => ({ id, name: partName(id), family: f.name, n: st[id] || 0 })))
    .filter((x) => { const nm = norm(x.name + ' ' + x.family); return t.every((w) => nm.includes(w) || (w.length > 3 && nm.includes(w.replace(/s$/, '')))); });
}
export const requestPart = (d: { part: string; model?: string; q?: string }) => window.dispatchEvent(new CustomEvent('se:request-part', { detail: d }));

// which rendered part stands for each sub-part (solo-<kind> in /assets/pose): the family's representative art, with their own for glass, pen and screws
const ART: Record<string, string> = { p01: 'scr', p02: 'scr', p28: 'scr', p27: 'glass', p30: 'glass', p03: 'bat', p04: 'bcv', p05: 'bcv', p06: 'bcv', p07: 'flx', p08: 'flx', p09: 'flx', p10: 'cam', p11: 'cam', p12: 'cam', p13: 'cam', p14: 'cam', p15: 'aud', p16: 'aud', p17: 'aud', p18: 'aud', p21: 'aud', p19: 'sml', p20: 'sml', p22: 'sml', p23: 'flx', p24: 'flx', p25: 'flx', p26: 'pen', p29: 'screws' };
// R25 #3: every sub-part now has its own render (subsolo-<id>); ART stays as the fallback for an unknown id
export const partArt = (id: string, w: 240 | 480 = 240) => (/^p\d\d$/.test(id) ? '/assets/pose/subsolo-' + id : '/assets/pose/solo-' + (ART[id] || 'sml')) + '-' + w + '.webp';
