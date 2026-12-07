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
