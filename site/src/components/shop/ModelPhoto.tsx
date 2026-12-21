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
  phone: { id: 'apple-iphone-16-pro-max', h: 1 },
  tablet: { id: 'apple-ipad-pro-13', h: 0.9 },
  watch: { id: 'apple-apple-watch-series-10-46mm-2024', h: 0.72 },
};
// R22 #1–2 (owner: "each brand's representative (phone, tablet, watch) must always be its LATEST model"; "today every
// brand shows the iPhone"): the newest model of each brand that has a real photo. Update this table when a newer
// model's photo arrives; a brand or device type missing here falls back to the newest photo in the catalogue order.
export const LATEST: Record<string, Partial<Record<'phone' | 'tablet' | 'watch', string>>> = {
  apple: { phone: 'apple-iphone-17-pro-max', tablet: 'apple-ipad-pro-13', watch: 'apple-apple-watch-series-10-46mm-2024' },
  samsung: { phone: 'samsung-s25-ultra-s938', tablet: 'samsung-galaxy-tab-a9-plus-x210-x215-x216' },
  xiaomi: { phone: 'xiaomi-xiaomi-14-pro-5g' },
  redmi: { phone: 'redmi-redmi-note-14-pro-plus' },
  poco: { phone: 'poco-poco-x7-pro' },
  huawei: { phone: 'huawei-huawei-p60-pro' },
  honor: { phone: 'honor-honor-x9c-5g' },
  oppo: { phone: 'oppo-reno-12-pro-5g' },
  realme: { phone: 'realme-realme-12-pro' },
  oneplus: { phone: 'oneplus-oneplus-12' },
  google: { phone: 'google-google-pixel-9-pro-xl' },
  nokia: { phone: 'nokia-nokia-x10-x20' },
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
  const k = KIND_MODEL[kind]; const use = id || (k && P[k.id] ? k.id : null); if (!use) return null;
  return <ModelPhoto id={use} h={Math.round(h * (k ? k.h : 1))} />;
}
