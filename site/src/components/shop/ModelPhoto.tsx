'use client';
// Real photos of the phone, tablet or watch (back and front together), cut from the model pictures supplied by the owner.
// A model without a photo yet keeps its drawn icon; nothing is ever shown stretched (the picture keeps its own proportions).
import React from 'react';
import photos from '@/content/modelPhotos.json';

const P = photos as unknown as Record<string, [number, number]>;
export const hasModelPhoto = (id: string) => !!P[id];
export default function ModelPhoto({ id, h = 56 }: { id: string; h?: number }) {
  const d = P[id]; if (!d) return null;
  // R22 #45 (owner: "sharper, less glitchy when big"): large views also offer a 2x copy (upscaled, sharpened, smooth cut-out
  // edge); small thumbnails keep the light file
  return <img className="mdl-photo" src={'/assets/models/' + id + '.webp'} srcSet={h >= 90 ? '/assets/models/' + id + '.webp 1x, /assets/models2x/' + id + '.webp 2x' : undefined} alt="" aria-hidden="true" height={h} width={Math.round((d[0] / d[1]) * h)} loading="lazy" decoding="async" />;
}

/* the three device-type choices (Find My Part, Add a device) show one real, recognisable model each, same photo set everywhere */
export const KIND_MODEL: Record<string, { id: string; h: number }> = {
  phone: { id: 'apple-iphone-18-pro-max-x', h: 1 },
  tablet: { id: 'apple-ipad-pro-13', h: 0.9 },
  watch: { id: 'apple-apple-watch-ultra-3-x', h: 0.72 },
};
// R22 #1–2 (owner: "each brand's representative (phone, tablet, watch) must always be its LATEST model"; "today every
// brand shows the iPhone"): the newest model of each brand that has a real photo. Update this table when a newer
// model's photo arrives; a brand or device type missing here falls back to the newest photo in the catalogue order.
export const LATEST: Record<string, Partial<Record<'phone' | 'tablet' | 'watch', string>>> = {
  // R23 #22 (owner: "tablets and watches keep Apple's; show each brand's own"): every brand's newest phone, tablet and
  // watch that has a real photo (re-picked after the 2,291 photos from all the owner's ZIPs)
  apple: { phone: 'apple-iphone-18-pro-max-x', tablet: 'apple-ipad-pro-13', watch: 'apple-apple-watch-ultra-3-x' },
  samsung: { phone: 'samsung-galaxy-s26-ultra-x', tablet: 'samsung-galaxy-tab-s11-ultra-x', watch: 'samsung-galaxy-watch-ultra2-x' },
  xiaomi: { phone: 'xiaomi-xiaomi-17-ultra-x', tablet: 'xiaomi-xiaomi-pad-9-pro-x', watch: 'xiaomi-xiaomi-watch-s5-46mm-x' },
  redmi: { phone: 'redmi-redmi-note-15-pro-china-x', tablet: 'redmi-redmi-pad-2-pro-x', watch: 'redmi-redmi-watch-6-x' },
  poco: { phone: 'poco-poco-x8-pro-x', tablet: 'poco-poco-pad-x1-x' },
  huawei: { phone: 'huawei-huawei-mate-80-pro-max-x', tablet: 'huawei-huawei-matepad-pro-13-2-2025-x', watch: 'huawei-huawei-watch-gt-7-pro-x' },
  honor: { phone: 'honor-honor-magic7-pro-x', tablet: 'honor-honor-pad-x10-pro-max-x', watch: 'honor-honor-watch-6-pro-x' },
  oppo: { phone: 'oppo-oppo-find-x9-ultra-x', tablet: 'oppo-oppo-pad-5-pro-x', watch: 'oppo-oppo-watch-x3-x' },
  realme: { phone: 'realme-realme-gt-8-pro-x', tablet: 'realme-realme-pad-3-x', watch: 'realme-realme-watch-5-x' },
  oneplus: { phone: 'oneplus-oneplus-12' },
  google: { phone: 'google-google-pixel-11-pro-xl-x', watch: 'google-google-pixel-watch-5-x' },
  nokia: { phone: 'nokia-nokia-xr21-x' },
  vivo: { phone: 'vivo-vivo-x300-ultra-x', tablet: 'vivo-vivo-pad6-pro-x', watch: 'vivo-vivo-watch-5-x' },
  infinix: { phone: 'infinix-infinix-zero-6-pro-x' },
  tecno: { phone: 'tecno-tecno-phantom-v-fold2-x', tablet: 'tecno-tecno-megapad-2-x' },
};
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
