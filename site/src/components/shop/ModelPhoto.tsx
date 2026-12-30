'use client';
// Real photos of the phone, tablet or watch (back and front together), cut from the model pictures supplied by the owner.
// A model without a photo yet keeps its drawn icon; nothing is ever shown stretched (the picture keeps its own proportions).
import React from 'react';
import photos from '@/content/modelPhotos.json';
// R24 (owner: "confirm all models have pics"): a regional edition of a phone that has a photo (Vivo Y100 China, Redmi 4 China,
// POCO M4 5G India...) is the same device, so it shows that photo; built by matching names with only the region tag removed
import twins from '@/content/modelPhotoAlias.json';

const P = photos as unknown as Record<string, [number, number]>;
const TW = twins as Record<string, string>;
export const photoId = (id: string) => pid(id);
const pid = (id: string) => (P[id] ? id : TW[id] && P[TW[id]] ? TW[id] : '');
export const hasModelPhoto = (id: string) => !!pid(id);
/** the photo's [width, height] (back and front together), or null */
export const photoSize = (id: string): [number, number] | null => { const k = pid(id); return k ? P[k] : null; };
export const photoSrc = (id: string) => '/assets/models/' + pid(id) + '.webp';
export default function ModelPhoto({ id: id0, h = 56 }: { id: string; h?: number }) {
  const id = pid(id0); const d = P[id]; if (!d) return null;
  // R22 #45 (owner: "sharper, less glitchy when big"): large views also offer a 2x copy (upscaled, sharpened, smooth cut-out
  // edge); small thumbnails keep the light file
  return <img className="mdl-photo" src={'/assets/' + (h >= 150 ? 'models2x/' : 'models/') + id + '.webp'} srcSet={h >= 90 && h < 150 ? '/assets/models/' + id + '.webp 1x, /assets/models2x/' + id + '.webp 2x' : undefined} alt="" aria-hidden="true" height={h} width={Math.round((d[0] / d[1]) * h)} style={h >= 150 ? { height: h, width: 'auto', maxHeight: 'none' } : undefined} loading="lazy" decoding="async" />;
}

/* the three device-type choices (Find My Part, Add a device) show one real, recognisable model each, same photo set everywhere */
export const KIND_MODEL: Record<string, { id: string; h: number }> = {
  phone: { id: 'apple-iphone-18-pro-max-x', h: 1 },
  tablet: { id: 'apple-ipad-pro-13', h: 0.9 },
  watch: { id: 'apple-apple-watch-ultra-3-x', h: 0.72 },
};
// R24 #8 (owner: "review every brand's phone, tablet and watch representative; always pick the LATEST model automatically"):
// no hand-kept table any more. For each brand and device type the newest generation of its top line is found from the
// photos themselves (Galaxy S26 beats S20, Find X10 beats X9), then the top variant of that generation (Ultra, Pro Max,
// Pro XL, Pro, plain; Lite/FE/fold/regional editions last). A newer model's photo arriving is picked up on its own.
const kindOfPhoto = (id: string): 'phone' | 'tablet' | 'watch' | null => {
  const s = id.split('-').slice(1).join('-');
  if (/buds|band-|-band\b/.test(s)) return null;
  if (/watch/.test(s)) return 'watch';
  if (/(^|-)(i?pad|matepad|megapad|xpad|tab)(-|\d|$)|tablet|nokia-t\d+/.test(s)) return 'tablet';
  return 'phone';
};
// each brand's top line per device type; the bracket is the generation number (newest = highest)
const TOP_LINE: Record<string, Partial<Record<'phone' | 'tablet' | 'watch', RegExp>>> = {
  apple: { phone: /iphone-(\d+)/, tablet: /ipad-pro-(1[13])/, watch: /watch-ultra-(\d+)/ },
  samsung: { phone: /galaxy-s(\d+)/, tablet: /tab-s(\d+)/, watch: /galaxy-watch-?(\d+)/ },
  xiaomi: { phone: /xiaomi-xiaomi-(\d+)/, tablet: /xiaomi-pad-(\d+)/, watch: /watch-s(\d+)/ },
  redmi: { phone: /note-(\d+)/, tablet: /pad-(\d+)/, watch: /watch-(\d+)/ },
  poco: { phone: /poco-[xf](\d+)/, tablet: /pad-x(\d+)/ },
  huawei: { phone: /mate-(\d+)/, tablet: /matepad-pro-.*?(20\d\d)/, watch: /watch-gt-(\d+)/ },
  honor: { phone: /magic(\d+)/, tablet: /pad-x?(\d+)-pro/, watch: /watch-(\d+)/ },
  oppo: { phone: /find-x(\d+)/, tablet: /pad-(\d+)/, watch: /watch-(\d+)/ },
  realme: { phone: /gt-(\d+)/, tablet: /pad-(\d+)/, watch: /watch-(\d+)/ },
  oneplus: { phone: /oneplus-oneplus-(\d+)/ },
  google: { phone: /pixel-(\d+)/, watch: /pixel-watch-(\d+)/ },
  nokia: { phone: /nokia-xr(\d+)/, tablet: /nokia-t(\d+)/ },
  vivo: { phone: /vivo-x(\d+)/, tablet: /vivo-pad(\d+)/, watch: /vivo-watch-(\d+)/ },
  infinix: { phone: /note-(\d+)/ },
  tecno: { phone: /camon-(\d+)/, tablet: /megapad/ },
};
const variantRank = (s: string) =>
  (/ultra/.test(s) ? 6 : /pro-max/.test(s) ? 5 : /pro-xl/.test(s) ? 4 : /pro-plus/.test(s) ? 3.5 : /-pro(-|$)/.test(s) ? 3 : /plus/.test(s) ? 2 : 1)
  - (/mini|lite|-fe(-|$)|-e-x$|neo|slim|fold|flip|china|india|4g|active|classic|-se-|turbo/.test(s) ? 2.5 : 0)
  + (/46mm|-13(-|$)/.test(s) ? 0.2 : 0) + (/-x$/.test(s) ? 0.1 : 0);
export const LATEST: Record<string, Partial<Record<'phone' | 'tablet' | 'watch', string>>> = (() => {
  const ids = Object.keys(P), out: Record<string, Partial<Record<'phone' | 'tablet' | 'watch', string>>> = {};
  for (const b of Object.keys(TOP_LINE)) for (const k of Object.keys(TOP_LINE[b]) as ('phone' | 'tablet' | 'watch')[]) {
    const re = TOP_LINE[b][k]!; const pool = ids.filter((i) => i.startsWith(b + '-') && kindOfPhoto(i) === k && re.test(i)); if (!pool.length) continue;
    const g = (i: string) => { const m = i.match(re); return m && m[1] ? +m[1] : -1; }; const top = Math.max(...pool.map(g));
    const same = pool.filter((i) => g(i) === top).sort((x, z) => variantRank(z) - variantRank(x)); // ties keep photo order (newest batch first)
    (out[b] = out[b] || {})[k] = same[0];
  }
  return out;
})();
/** the representative photo id of a brand's device type: the table above, else the newest photo among `ids` (catalogue order is oldest first) */
export function latestId(brand: string | null | undefined, kind: string, ids: string[] = []): string | null {
  const t = brand ? LATEST[brand]?.[kind as 'phone'] : undefined;
  if (t && P[t] && (!ids.length || ids.includes(t))) return t;
  const f = [...ids].reverse().find((x) => !!P[x]);
  return f || (brand ? null : KIND_MODEL[kind]?.id || null);
}
export function KindPhoto({ kind, h = 84, brand, ids }: { kind: string; h?: number; brand?: string | null; ids?: string[] }) {
  const id = brand ? latestId(brand, kind, ids) : null;
  const k = KIND_MODEL[kind]; const use = id || (!brand && k && P[k.id] ? k.id : null); if (!use) return null; /* R23 #22: a brand never borrows Apple's iPad or Watch; with no photo of its own the caller draws the device outline */
  return <ModelPhoto id={use} h={Math.round(h * (k ? k.h : 1))} />;
}
