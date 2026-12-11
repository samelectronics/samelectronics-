'use client';
// Real photos of the phone, tablet or watch (back and front together), cut from the model pictures supplied by the owner.
// A model without a photo yet keeps its drawn icon; nothing is ever shown stretched (the picture keeps its own proportions).
import React from 'react';
import photos from '@/content/modelPhotos.json';

const P = photos as unknown as Record<string, [number, number]>;
export const hasModelPhoto = (id: string) => !!P[id];
export default function ModelPhoto({ id, h = 56 }: { id: string; h?: number }) {
  const d = P[id]; if (!d) return null;
  return <img className="mdl-photo" src={'/assets/models/' + id + '.webp'} alt="" aria-hidden="true" height={h} width={Math.round((d[0] / d[1]) * h)} loading="lazy" decoding="async" />;
}

/* the three device-type choices (Find My Part, Add a device) show one real, recognisable model each, same photo set everywhere */
export const KIND_MODEL: Record<string, { id: string; h: number }> = {
  phone: { id: 'apple-iphone-16-pro-max', h: 1 },
  tablet: { id: 'apple-ipad-pro-13', h: 0.9 },
  watch: { id: 'apple-apple-watch-series-10-46mm-2024', h: 0.72 },
};
export function KindPhoto({ kind, h = 84 }: { kind: string; h?: number }) {
  const k = KIND_MODEL[kind]; if (!k || !P[k.id]) return null;
  return <ModelPhoto id={k.id} h={Math.round(h * k.h)} />;
}
