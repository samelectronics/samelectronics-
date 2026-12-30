'use client';
// Owner (R11): "they look broken and messy, not something I'd want to collect. Tech-inspired chips or tokens; the better
// it is, the better the colour and the details; premium and wow". Each achievement is a TOKEN: a round minted coin with a
// notched rim like a casino chip, an engraved circuit ring, the track's emblem raised in the centre, and its metal tells
// how hard it was to earn: bronze (easy), steel (medium), gold (hard), and platinum with our yellow LED ring (the rarest).
// A locked token is a dark blank with the emblem as a faint etch. Earned tokens catch a slow light.
// A BADGE (see Badge below) is the bigger thing: a heavy six-sided plate that lights up when every token of its track is yours.
import React from 'react';
import type { Tier } from '@/lib/achievements';

// R45 (owner, 30 Dec: "the achievement pop-up looks weak and cheap"): every token is now a real struck coin with its own emblem, path-traced
// (scripts/medals/struck.py): bronze, steel, brand yellow lacquer, and graphite with a yellow light ring. A locked one is the same coin in the dark.
const ANY: Record<Tier, string> = { bronze: 'visit-brands', silver: 'lesson-shop', gold: 'order', platinum: 'explorer' };
export default function Medal({ tier, on = true, size = 72, id }: { tier: Tier; on?: boolean; size?: number; glyph?: string; group?: string; id?: string }) {
  const f = '/assets/medals/t/' + (id || ANY[tier]);
  return (
    <span className={'md4 md4-' + tier + (on ? ' on' : ' off')} style={{ width: size, height: size }} aria-hidden="true">
      <img src={f + (size > 128 ? '-512.webp' : '-256.webp')} srcSet={size <= 64 ? `${f}-128.webp 1x, ${f}-256.webp 2x` : undefined} width={size} height={size} alt="" loading="lazy" decoding="async" draggable={false} />
    </span>
  );
}

/** a promotion rank: earned by finishing every token of a track (or of every track) */
export function Rank({ on, size = 56 }: { on: boolean; size?: number }) {
  return <Medal tier="platinum" on={on} size={size} id="rank" />;
}

/** a BADGE: a six-sided struck plate, one per track; its light comes on when every token of the track is earned */
export function Badge({ group, have, of, size = 120, label }: { group: string; have: number; of: number; size?: number; label?: string }) {
  const f = '/assets/medals/t/badge-' + group;
  return (
    <span className={'md4 md4-badge' + (have >= of && of > 0 ? ' on' : ' off')} style={{ width: size, height: size }} role="img" aria-label={label}>
      <img src={f + '-256.webp'} srcSet={`${f}-256.webp 1x, ${f}-512.webp 2x`} width={size} height={size} alt="" loading="lazy" decoding="async" draggable={false} />
    </span>
  );
}
